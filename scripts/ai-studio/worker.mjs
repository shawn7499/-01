import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, readdir, rename, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createServer as httpsServer } from 'node:https';
import { homedir, hostname } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { chatAvailable, comfyBusy, engineStatus, openChat, readBytes, readInput, readJson, render, RequestError, textModel } from './engine.mjs';
import { models } from './graphs.mjs';

const host = '127.0.0.1';
const port = Number(process.env.STUDIO_PORT || 8796);
const loopback = 'http://' + host + ':' + port;
const code = randomBytes(24).toString('base64url');
const origins = new Set([
  'https://www.shawnwick.com', 'https://shawnwick.com',
  'http://127.0.0.1:3017', 'http://127.0.0.1:3000', 'http://localhost:3000',
]);
const dataDir = process.env.STUDIO_STATE_DIR || join(process.env.LOCALAPPDATA || homedir(), 'WickAIStudio');
const gallery = join(dataDir, 'history');
await mkdir(gallery, { recursive: true });
const jobs = new Map();
const records = new Map();
const nodes = new Map();
const validId = /^[0-9a-f-]{36}$/;
const payloadLimit = 64 * 1024 * 1024;
const remoteStale = 30_000;
let localJob;
let chatActive = false;
let localStatus = { ready: { image: false, video: false } };
let textReady = false;
let refreshing = false;
let invitation = '';
const startedAt = new Date().toISOString();

function equal(left, right) {
  const a = Buffer.from(left || '');
  const b = Buffer.from(right || '');
  return a.length === b.length && timingSafeEqual(a, b);
}

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

function respondError(res, error) {
  if (res.headersSent) return res.destroy();
  const status = error instanceof RequestError ? error.code : 502;
  json(res, status, { error: (error instanceof Error ? error.message : 'Request failed.').slice(0, 300) });
}

const suffix = kind => kind === 'image' ? '.png' : '.mp4';
const artifactPath = record => join(gallery, record.id + suffix(record.kind));

for (const filename of await readdir(gallery)) {
  if (!filename.endsWith('.json') || !validId.test(filename.slice(0, -5))) continue;
  try {
    const record = JSON.parse(await readFile(join(gallery, filename), 'utf8'));
    if (record.id + '.json' === filename && ['image', 'video'].includes(record.kind)) records.set(record.id, record);
  } catch { /* Keep other records readable if a file is damaged. */ }
}

async function saveResult(job, bytes) {
  const png = bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'));
  const mp4 = bytes.subarray(4, 8).toString('ascii') === 'ftyp';
  if (bytes.length < 64 || bytes.length > payloadLimit || (job.kind === 'image' ? !png : !mp4)) {
    throw new RequestError(422, 'Invalid rendered file.');
  }
  const entry = {
    id: job.id, kind: job.kind, prompt: job.input.prompt, aspect: job.input.aspect,
    model: models[job.kind].name, node: job.node, createdAt: job.createdAt,
    completedAt: new Date().toISOString(),
  };
  await writeFile(artifactPath(entry), bytes);
  const temp = join(gallery, entry.id + '.json.tmp');
  await writeFile(temp, JSON.stringify(entry), 'utf8');
  await rename(temp, join(gallery, entry.id + '.json'));
  records.set(entry.id, entry);
  Object.assign(job, { state: 'done', finishedAt: Date.now(), input: undefined, record: entry });
}

function failed(job, error) {
  Object.assign(job, {
    state: 'failed', finishedAt: Date.now(), input: undefined,
    error: (error instanceof Error ? error.message : String(error)).slice(0, 300),
  });
}

function visibleJob(job) {
  const { id, kind, state, error, record, node } = job;
  return { id, kind, state, error, record, node };
}

function onlineNodes(now = Date.now()) {
  return [...nodes.values()].filter(item => now - item.lastSeen < remoteStale);
}

function statusValue() {
  const remote = onlineNodes();
  return {
    version: 2,
    gpu: localStatus.gpu,
    startedAt,
    pool: Boolean(invitation),
    waiting: [...jobs.values()].filter(job => job.state === 'queued').length,
    nodes: remote.map(n => ({ id: n.id, name: n.name, gpu: n.gpu, busy: n.busy, ready: n.ready })),
    modes: {
      image: { model: models.image.name, ready: localStatus.ready.image || remote.some(n => n.ready.image) },
      video: { model: models.video.name, ready: localStatus.ready.video || remote.some(n => n.ready.video) },
      text: { model: textModel, ready: textReady },
    },
  };
}

async function refresh() {
  if (refreshing) return;
  refreshing = true;
  try { [localStatus, textReady] = await Promise.all([engineStatus(), chatAvailable()]); }
  finally { refreshing = false; }
}

function nextJob(ready, now = Date.now(), giveRemoteFirst = false) {
  return [...jobs.values()].find(job => {
    if (job.state !== 'queued' || !ready[job.kind]) return false;
    return !giveRemoteFirst || now - job.queuedAt > 3500 ||
      !onlineNodes(now).some(node => !node.busy && node.ready[job.kind]);
  });
}

function assign(job, node, remote) {
  Object.assign(job, {
    state: 'running', node, remote, assignedAt: Date.now(),
    lastSeen: Date.now(), attempts: job.attempts + 1,
    lease: randomBytes(18).toString('base64url'),
  });
}

function maintain() {
  const now = Date.now();
  for (const [id, n] of nodes) if (now - n.lastSeen > remoteStale * 5) nodes.delete(id);
  for (const [id, job] of jobs) {
    if (job.finishedAt && now - job.finishedAt > 60 * 60_000) jobs.delete(id);
    if (job.state === 'queued' && now - Date.parse(job.createdAt) > 45 * 60_000) failed(job, 'Queue timed out.');
    if (job.state !== 'running' || !job.remote || job.settling) continue;
    if (now - job.lastSeen <= remoteStale && now - job.assignedAt <= 42 * 60_000) continue;
    if (job.attempts >= 2) failed(job, 'GPU node disconnected before the output arrived.');
    else Object.assign(job, { state: 'queued', remote: undefined, lease: undefined, queuedAt: now });
  }
  if (chatActive || localJob) return;
  const job = nextJob(localStatus.ready, now, true);
  if (!job) return;
  assign(job, hostname(), undefined);
  localJob = job.id;
  void render(job.id, job.input)
    .then(bytes => saveResult(job, bytes))
    .catch(error => failed(job, error))
    .finally(() => { localJob = undefined; });
}

await refresh();
setInterval(() => void refresh().catch(() => {}), 10_000).unref();
setInterval(maintain, 700).unref();

async function serveChat(req, res) {
  const body = await readJson(req, 64 * 1024);
  if (!Array.isArray(body?.messages) || !body.messages.length || body.messages.length > 21 ||
    body.messages.some(m => !m || !['user', 'assistant'].includes(m.role) ||
      typeof m.content !== 'string' || !m.content.trim() || m.content.length > 4500) ||
    body.messages.at(-1).role !== 'user') {
    throw new RequestError(400, 'A conversation ending in a user message is required.');
  }
  if (!textReady) throw new RequestError(503, 'The local chat model is unavailable.');
  if (chatActive || localJob) throw new RequestError(409, 'This GPU is busy. Try again when the local job finishes.');
  chatActive = true;
  try {
    if (await comfyBusy()) throw new RequestError(409, 'ComfyUI is busy on the main computer.');
    const system = { role: 'system', content: 'You are a concise creative assistant. Reply in the user language. Help with questions about writing, image prompts and motion direction.' };
    const upstream = await openChat([system, ...body.messages.map(({ role, content }) => ({ role, content }))]);
    res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' });
    await pipeline(Readable.fromWeb(upstream.body), res);
  } finally { chatActive = false; }
}

async function serveFile(res, entry) {
  const path = artifactPath(entry);
  const stats = await stat(path).catch(() => null);
  if (!stats?.isFile()) throw new RequestError(404, 'The generated file is no longer on this computer.');
  res.writeHead(200, {
    'Content-Type': entry.kind === 'image' ? 'image/png' : 'video/mp4',
    'Content-Length': stats.size,
    'Content-Disposition': 'inline; filename="' + entry.id + suffix(entry.kind) + '"',
  });
  await pipeline(createReadStream(path), res);
}

function pairingPage() {
  const poolInfo = invitation
    ? '<p>在另一台电脑运行 GPU 节点程序并粘贴此邀请码。</p><code id="node-invite">' + invitation + '</code>'
    : '<p>局域网调度未启用。运行启动脚本并指定本机内网地址即可生成节点邀请码。</p>';
  return '<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AI Studio pairing</title><style>body{color:#edfef8;background:#101714;font:18px sans-serif;max-width:44rem;margin:9vh auto;padding:1.4rem}code{display:block;padding:1rem;border:1px solid #6ccfaf;overflow-wrap:anywhere;color:#b5ffda;user-select:all}a{color:#9fffc7}</style><h1>AI 工作台配对</h1><p>将配对码粘贴到网站。重启主机后台后，网页配对码会更新。</p><code id="pairing-code">' + code
    + '</code><p><a href="https://www.shawnwick.com/ai-studio">打开线上工作台</a> · <a href="http://127.0.0.1:3017/ai-studio">本地预览</a></p><h2>加入 GPU 节点</h2>' + poolInfo + '</html>';
}

const browser = createServer({ requestTimeout: 30_000 }, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Vary', 'Origin');
  const origin = req.headers.origin;
  if (req.headers.host !== host + ':' + port || (origin && !origins.has(origin))) return json(res, 403, { error: 'Origin not allowed.' });
  const url = new URL(req.url, loopback);

  if (req.method === 'GET' && url.pathname === '/' && !origin) {
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Referrer-Policy': 'no-referrer' });
    return res.end(pairingPage());
  }
  if (origin) res.setHeader('Access-Control-Allow-Origin', origin);
  if (req.method === 'OPTIONS' && origin) {
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Private-Network', 'true');
    return res.writeHead(204).end();
  }
  if (!equal(req.headers.authorization, 'Bearer ' + code)) return json(res, 401, { error: 'Check the local pairing code.' });
  try {
    const path = url.pathname;
    if (req.method === 'GET' && path === '/v1/status') return json(res, 200, statusValue());
    if (req.method === 'GET' && path === '/v1/history') {
      const offset = Math.min(100_000, Math.max(0, Number(url.searchParams.get('offset')) || 0));
      const sorted = [...records.values()].sort((a, b) => b.completedAt.localeCompare(a.completedAt));
      return json(res, 200, { entries: sorted.slice(offset, offset + 24), total: sorted.length });
    }
    if (req.method === 'POST' && path === '/v1/chat') return await serveChat(req, res);
    if (req.method === 'POST' && path === '/v1/jobs') {
      const input = readInput(await readJson(req));
      if (!statusValue().modes[input.kind].ready) throw new RequestError(503, 'No GPU node is ready for this mode.');
      if ([...jobs.values()].filter(job => !job.finishedAt).length >= 20) throw new RequestError(409, 'The generation queue is full.');
      const job = {
        id: randomUUID(), kind: input.kind, input, state: 'queued',
        createdAt: new Date().toISOString(), queuedAt: Date.now(), attempts: 0,
      };
      jobs.set(job.id, job);
      maintain();
      return json(res, 202, visibleJob(job));
    }
    const match = /^\/v1\/jobs\/([0-9a-f-]{36})(\/output)?$/.exec(path);
    if (req.method === 'GET' && match) {
      const entry = records.get(match[1]);
      if (match[2] && entry) return await serveFile(res, entry);
      const job = jobs.get(match[1]);
      if (!match[2] && job) return json(res, 200, visibleJob(job));
      if (!match[2] && entry) return json(res, 200, { id: entry.id, kind: entry.kind, state: 'done', record: entry });
    }
    return json(res, 404, { error: 'Endpoint or job not found.' });
  } catch (error) { respondError(res, error); }
});

browser.listen(port, host, () => console.log('AI Studio pairing: ' + loopback + '/'));

if (process.env.STUDIO_POOL_CONFIG) {
  const cfg = JSON.parse(await readFile(process.env.STUDIO_POOL_CONFIG, 'utf8').then(x => x.replace(/^\uFEFF/, '')));
  const cert = await readFile(join(dataDir, 'pool-cert.pem'), 'utf8');
  const key = await readFile(join(dataDir, 'pool-key.pem'), 'utf8');
  const agentOnly = httpsServer({ cert, key, minVersion: 'TLSv1.2', requestTimeout: 120_000 }, async (req, res) => {
    if (req.headers.origin || !equal(req.headers.authorization, 'Bearer ' + cfg.secret)) return json(res, 401, { error: 'Node invitation required.' });
    try {
      if (req.method === 'POST' && req.url === '/pool/poll') {
        const body = await readJson(req, 4096);
        if (!validId.test(body?.id || '') || typeof body.name !== 'string') throw new RequestError(400, 'Invalid node identity.');
        if (nodes.size >= 32 && !nodes.has(body.id)) throw new RequestError(429, 'Node limit reached.');
        const held = [...jobs.values()].find(job => job.remote === body.id && job.state === 'running');
        if (held && equal(body.lease, held.lease)) held.lastSeen = Date.now();
        const node = {
          id: body.id, name: body.name.slice(0, 64), gpu: typeof body.gpu === 'string' ? body.gpu.slice(0, 84) : '',
          ready: { image: body.ready?.image === true, video: body.ready?.video === true },
          lastSeen: Date.now(), busy: Boolean(held || body.busy),
        };
        nodes.set(node.id, node);
        const job = !node.busy && nextJob(node.ready);
        if (!job) return json(res, 200, { job: null });
        assign(job, node.name, node.id);
        node.busy = true;
        return json(res, 200, { job: { id: job.id, lease: job.lease, input: job.input } });
      }
      const match = /^\/pool\/jobs\/([0-9a-f-]{36})\/(result|fail)$/.exec(req.url);
      if (req.method === 'POST' && match) {
        const job = jobs.get(match[1]);
        if (!job?.remote || job.remote !== req.headers['x-studio-node'] || job.state !== 'running' ||
          job.settling || !equal(req.headers['x-studio-lease'], job.lease)) {
          throw new RequestError(409, 'Job lease is no longer active.');
        }
        job.settling = true;
        try {
          if (match[2] === 'result') await saveResult(job, await readBytes(req, payloadLimit));
          else failed(job, (await readJson(req, 4096)).error || 'Remote generation failed.');
        } finally { job.settling = false; }
        return json(res, 200, { ok: true });
      }
      return json(res, 404, { error: 'Node endpoint not found.' });
    } catch (error) { return respondError(res, error); }
  });
  agentOnly.on('error', e => console.error('GPU listener: ' + e.message));
  agentOnly.listen(cfg.port, cfg.host, () => {
    invitation = Buffer.from(JSON.stringify({ url: 'https://' + cfg.host + ':' + cfg.port, secret: cfg.secret, cert })).toString('base64url');
    console.log('Private GPU listener: ' + cfg.host + ':' + cfg.port);
  });
}
