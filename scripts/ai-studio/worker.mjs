import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { imageGraph, models, videoGraph } from './graphs.mjs';

const host = '127.0.0.1';
const port = 8796;
const loopback = `http://${host}:${port}`;
const comfy = `http://${host}:${Number(process.env.STUDIO_COMFY_PORT || 8194)}`;
const ollama = `http://${host}:11434`;
const textModel = process.env.STUDIO_TEXT_MODEL || 'qwen2.5:1.5b';
const token = randomBytes(24).toString('base64url');
const origins = new Set([
  'https://www.shawnwick.com', 'https://shawnwick.com',
  'http://127.0.0.1:3017', 'http://127.0.0.1:3000', 'http://localhost:3000',
]);
const jobs = new Map();
const limit = 8 * 1024 * 1024;
let activeJob;
let status;

class RequestError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

function json(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function upstream(base, pathname, options = {}, timeout = 8_000) {
  const res = await fetch(base + pathname, { ...options, redirect: 'error', signal: AbortSignal.timeout(timeout) });
  if (!res.ok) {
    const detail = await res.json().catch(() => null);
    const reason = detail?.error?.message || detail?.error;
    throw new RequestError(502, typeof reason === 'string' ? reason.slice(0, 250) : `Local engine returned HTTP ${res.status}.`);
  }
  return res;
}

function postJson(body) {
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

async function fetchStatus() {
  const [comfyResult, textResult] = await Promise.allSettled([
    Promise.all(['/system_stats', '/models/diffusion_models', '/models/text_encoders', '/models/vae'].map(async path => (await upstream(comfy, path)).json())),
    upstream(ollama, '/api/tags').then(res => res.json()),
  ]);
  let gpu;
  let loaded = [];
  if (comfyResult.status === 'fulfilled') {
    const [stats, unets, encoders, vaes] = comfyResult.value;
    const device = stats.devices?.find(item => item.type === 'cuda');
    if (device) {
      gpu = {
        name: device.name.replace(/^cuda:\d+\s+/, '').split(' : ')[0],
        totalMiB: Math.round(device.vram_total / 1048576),
        freeMiB: Math.round(device.vram_free / 1048576),
      };
    }
    loaded = [unets, encoders, vaes];
  }
  const available = kind => Boolean(gpu && loaded.every((list, idx) => list.includes(
    [models[kind].unet, models[kind].clip, models[kind].vae][idx],
  )));
  return {
    gpu,
    modes: {
      text: { model: textModel, ready: textResult.status === 'fulfilled' && textResult.value.models?.some(item => item.name === textModel) === true },
      image: { model: models.image.name, ready: available('image') },
      video: { model: models.video.name, ready: available('video') },
    },
  };
}

function studioStatus() {
  if (!status || Date.now() > status.expires) status = { expires: Date.now() + 2500, value: fetchStatus() };
  return status.value;
}

async function readJson(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
    throw new RequestError(415, 'Use application/json.');
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 12 * 1024 * 1024) throw new RequestError(413, 'Image is too large.');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new RequestError(400, 'Invalid JSON.'); }
}

function imageBytes(value) {
  if (typeof value !== 'string' || value.length > Math.ceil(limit / 3) * 4) {
    throw new RequestError(400, 'Choose a PNG or JPEG under 8 MB.');
  }
  const bytes = Buffer.from(value, 'base64');
  if (bytes.length > limit) throw new RequestError(413, 'Image is too large.');
  if (bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return { bytes, mime: 'image/png', ext: 'png' };
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { bytes, mime: 'image/jpeg', ext: 'jpg' };
  throw new RequestError(400, 'Choose a PNG or JPEG under 8 MB.');
}

function readInput(body) {
  if (!body || !['text', 'image', 'video'].includes(body.kind)) throw new RequestError(400, 'Choose a generation mode.');
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt || prompt.length > 3000) throw new RequestError(400, 'Enter a prompt of 1 to 3000 characters.');
  const aspect = body.aspect || 'square';
  if (!['square', 'landscape', 'portrait'].includes(aspect)) throw new RequestError(400, 'Choose a supported aspect ratio.');
  return { kind: body.kind, prompt, aspect, image: body.kind === 'video' ? imageBytes(body.image) : undefined };
}

async function comfyJson(path, options, timeout) {
  return (await upstream(comfy, path, options, timeout)).json();
}

async function mediaJob(job, input) {
  const queue = await comfyJson('/queue');
  if (queue.queue_running?.length || queue.queue_pending?.length) throw new RequestError(409, 'ComfyUI already has work queued. Try again after it finishes.');
  let graph;
  let output;
  if (job.kind === 'video') {
    const form = new FormData();
    form.append('image', new Blob([input.image.bytes], { type: input.image.mime }), `${job.id}.${input.image.ext}`);
    form.append('subfolder', 'wick-studio');
    const upload = await comfyJson('/upload/image', { method: 'POST', body: form }, 30_000);
    if (upload.name !== `${job.id}.${input.image.ext}`) throw new Error('Unexpected input filename.');
    const [width, height] = { landscape: [448, 256], portrait: [256, 448], square: [320, 320] }[input.aspect];
    graph = videoGraph(job.id, input.prompt, `wick-studio/${upload.name}`, width, height);
    output = '14';
  } else {
    const [width, height] = { landscape: [640, 384], portrait: [384, 640], square: [512, 512] }[input.aspect];
    graph = imageGraph(job.id, input.prompt, width, height);
    output = '9';
  }
  const { prompt_id: id } = await comfyJson('/prompt', postJson({ prompt: graph }), 30_000);
  if (typeof id !== 'string') throw new Error('ComfyUI did not return a job ID.');
  const until = Date.now() + 40 * 60_000;
  while (Date.now() < until) {
    await sleep(2200);
    const history = await comfyJson(`/history/${encodeURIComponent(id)}`).catch(() => null);
    const entry = history?.[id];
    if (!entry) continue;
    if (entry.status?.status_str === 'error') {
      const error = entry.status.messages?.find(([event]) => event === 'execution_error')?.[1]?.exception_message;
      throw new Error(typeof error === 'string' ? error.slice(0, 300) : 'ComfyUI generation failed.');
    }
    const result = Object.values(entry.outputs?.[output] || {}).flat().find(file =>
      file?.type === 'output' && file.subfolder === 'wick-studio' &&
      typeof file.filename === 'string' && file.filename.startsWith(job.id) &&
      (job.kind === 'image' ? /\.png$/i : /\.mp4$/i).test(file.filename),
    );
    if (!result) throw new Error('ComfyUI finished without a usable output.');
    return result;
  }
  throw new Error('The wait timed out. Check the ComfyUI queue before submitting another job.');
}

async function run(job, input) {
  try {
    if (job.kind === 'text') {
      const queue = await comfyJson('/queue').catch(() => null);
      if (queue?.queue_running?.length || queue?.queue_pending?.length) throw new RequestError(409, 'ComfyUI is busy. Try again after it finishes.');
      const result = await (await upstream(ollama, '/api/generate', postJson({
        model: textModel, prompt: input.prompt, stream: false, keep_alive: 0,
        options: { num_ctx: 2048, num_predict: 480 },
      }), 180_000)).json();
      if (!result.response?.trim()) throw new Error('The text engine returned an empty result.');
      job.text = result.response;
    } else {
      job.output = await mediaJob(job, input);
    }
    job.state = 'done';
  } catch (error) {
    job.state = 'failed';
    job.error = (error instanceof Error ? error.message : 'Generation failed.').slice(0, 300);
  } finally {
    activeJob = undefined;
  }
}

function publicJob(job) {
  const { id, kind, state, text, error } = job;
  return { id, kind, state, text, error };
}

async function sendOutput(res, job) {
  if (!job.output) throw new RequestError(404, 'Output is not ready.');
  const { filename, subfolder } = job.output;
  const file = await upstream(comfy, '/view?' + new URLSearchParams({ filename, subfolder, type: 'output' }), {}, 120_000);
  res.writeHead(200, {
    'Content-Type': job.kind === 'video' ? 'video/mp4' : 'image/png',
    'Content-Disposition': `inline; filename="${job.id}.${job.kind === 'video' ? 'mp4' : 'png'}"`,
  });
  await pipeline(Readable.fromWeb(file.body), res);
}

const server = createServer({ requestTimeout: 30_000 }, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Vary', 'Origin');
  const origin = req.headers.origin;
  if (req.headers.host !== `${host}:${port}` || (origin && !origins.has(origin))) return json(res, 403, { error: 'Origin not allowed.' });
  const path = new URL(req.url, loopback).pathname;

  if (req.method === 'GET' && path === '/' && !origin) {
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AI Studio pairing</title><style>body{color:#edfef8;background:#101714;font:18px sans-serif;max-width:36rem;margin:12vh auto;padding:1.4rem}code{display:block;padding:1rem;border:1px solid #6ccfaf;overflow-wrap:anywhere;color:#b5ffda}a{color:#9fffc7}</style><h1>AI 工作台配对</h1><p>将此配对码粘贴到 AI 工作台。关闭后台服务后配对码失效。</p><code id="pairing-code">${token}</code><p><a href="https://www.shawnwick.com/ai-studio">打开网站工作台</a> · <a href="http://127.0.0.1:3017/ai-studio">本地预览</a></p></html>`);
  }
  if (origin) res.setHeader('Access-Control-Allow-Origin', origin);
  if (req.method === 'OPTIONS' && origin) {
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Private-Network', 'true');
    return res.writeHead(204).end();
  }
  const expected = Buffer.from(`Bearer ${token}`);
  const received = Buffer.from(req.headers.authorization || '');
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return json(res, 401, { error: 'Check the local pairing code.' });

  try {
    if (req.method === 'GET' && path === '/v1/status') return json(res, 200, { ...await studioStatus(), busy: Boolean(activeJob) });
    if (req.method === 'POST' && path === '/v1/jobs') {
      const input = readInput(await readJson(req));
      const available = await studioStatus();
      if (!available.modes[input.kind].ready) throw new RequestError(503, 'The local engine or model is unavailable.');
      if (activeJob) throw new RequestError(409, 'A generation job is already running.');
      const job = { id: randomUUID(), kind: input.kind, state: 'running' };
      activeJob = job.id;
      jobs.set(job.id, job);
      if (jobs.size > 24) jobs.delete(jobs.keys().next().value);
      void run(job, input);
      return json(res, 202, publicJob(job));
    }
    const match = /^\/v1\/jobs\/([0-9a-f-]{36})(\/output)?$/.exec(path);
    if (req.method === 'GET' && match && jobs.has(match[1])) {
      const job = jobs.get(match[1]);
      if (match[2]) return await sendOutput(res, job);
      return json(res, 200, publicJob(job));
    }
    return json(res, 404, { error: 'Endpoint or job not found.' });
  } catch (error) {
    if (!res.headersSent) json(res, error.code >= 400 && error.code <= 599 ? error.code : 502, {
      error: error instanceof Error ? error.message.slice(0, 300) : 'Local request failed.',
    });
    else res.destroy();
  }
});

server.listen(port, host, () => console.log(`AI Studio pairing: ${loopback}/`));
