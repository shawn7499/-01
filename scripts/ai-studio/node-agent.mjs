import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { request } from 'node:https';
import { homedir, hostname } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { comfyBusy, engineStatus, render } from './engine.mjs';

const folder = process.env.STUDIO_NODE_STATE_DIR || join(process.env.LOCALAPPDATA || homedir(), 'WickGPUNode');
const configFile = join(folder, 'node-' + (process.env.STUDIO_COMFY_PORT || 'auto') + '.json');
const name = (process.env.STUDIO_NODE_NAME || hostname()).slice(0, 64);
await mkdir(folder, { recursive: true });
let config;
if (!process.argv.includes('--pair')) {
  try { config = JSON.parse(await readFile(configFile, 'utf8')); }
  catch { /* First run. */ }
}
if (!config) {
  const cli = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const invite = await cli.question('Paste the GPU node invitation from the main computer: ');
    config = { id: randomUUID(), ...JSON.parse(Buffer.from(invite.trim(), 'base64url').toString('utf8')) };
  } catch { throw new Error('Invalid invitation. Copy the GPU node invitation, not the website pairing code.'); }
  finally { cli.close(); }
}

const base = new URL(config.url);
const octets = base.hostname.split('.').map(Number);
const [a, b] = octets;
const privateAddress = octets.length === 4 && octets.every(n => Number.isInteger(n) && n >= 0 && n <= 255) &&
  (a === 10 || a === 127 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31) || (a === 100 && b >= 64 && b <= 127));
if (!privateAddress || base.protocol !== 'https:' || base.port !== '8797' || base.username || base.password ||
    base.pathname !== '/' || base.search || base.hash || !/^[a-f0-9-]{36}$/.test(config.id || '') ||
    typeof config.secret !== 'string' || config.secret.length < 32 ||
    typeof config.cert !== 'string' || !config.cert.startsWith('-----BEGIN CERTIFICATE-----')) {
  throw new Error('The invitation does not describe a private Wick GPU coordinator.');
}
await writeFile(configFile, JSON.stringify(config), { mode: 0o600 });
console.log('GPU node ' + name + ' -> ' + base.host + '. Keep this window open.');

function send(path, body, job) {
  const data = Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body));
  return new Promise((resolve, reject) => {
    const req = request(new URL(path, base), {
      method: 'POST', ca: config.cert, servername: 'wick-studio', timeout: 60_000,
      headers: {
        Authorization: 'Bearer ' + config.secret, 'Content-Length': data.length,
        'Content-Type': Buffer.isBuffer(body) ? 'application/octet-stream' : 'application/json',
        ...(job ? { 'X-Studio-Node': config.id, 'X-Studio-Lease': job.lease } : {}),
      },
    }, res => {
      const chunks = [];
      res.on('error', reject);
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        try {
          const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          if (res.statusCode < 200 || res.statusCode >= 300) {
            reject(Object.assign(new Error(value.error || 'Coordinator HTTP ' + res.statusCode), { status: res.statusCode }));
          } else resolve(value);
        } catch (error) { reject(error); }
      });
    });
    req.on('timeout', () => req.destroy(new Error('Coordinator timed out.')));
    req.on('error', reject);
    req.end(data);
  });
}

let current;
let status;
let lastCheck = 0;
let lastLog = '';

async function report(job, kind, payload) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      await send('/pool/jobs/' + job.id + '/' + kind, payload, job);
      return;
    } catch (error) {
      if (error.status === 409 || (error.status && error.status < 500) || attempt === 3) throw error;
      await sleep(2000);
    }
  }
}

async function processJob(job) {
  try {
    let output;
    try { output = await render(job.id, job.input); }
    catch (error) {
      await report(job, 'fail', { error: String(error.message || error).slice(0, 300) });
      console.error('Generation failed: ' + error.message);
      return;
    }
    await report(job, 'result', output);
    console.log('Returned ' + job.input.kind + ' ' + job.id);
  } catch (error) { console.error('Result delivery failed: ' + error.message); }
  finally { current = undefined; }
}

while (true) {
  try {
    if (!status || (!current && Date.now() - lastCheck > 12_000)) {
      status = await engineStatus();
      lastCheck = Date.now();
    }
    const { job } = await send('/pool/poll', {
      id: config.id, name, gpu: status.gpu?.name, ready: status.ready,
      busy: Boolean(current || await comfyBusy()), lease: current?.lease,
    });
    const message = status.ready.image || status.ready.video
      ? 'Connected. Image: ' + (status.ready.image ? 'ready' : 'unavailable') + ', video: ' + (status.ready.video ? 'ready' : 'unavailable')
      : 'Connected. Waiting for ComfyUI with compatible models on port 8194 or 8188.';
    if (lastLog !== message) console.log(message);
    lastLog = message;
    if (job && !current) {
      current = job;
      console.log('Rendering ' + job.input.kind + ' ' + job.id);
      void processJob(job);
    }
  } catch (error) {
    const message = 'Coordinator connection: ' + error.message;
    if (lastLog !== message) console.error(message);
    lastLog = message;
  }
  await sleep(2500);
}
