import { setTimeout as sleep } from 'node:timers/promises';
import { imageGraph, models, videoGraph } from './graphs.mjs';

const candidates = process.env.STUDIO_COMFY_PORT ? [Number(process.env.STUDIO_COMFY_PORT)] : [8194, 8188];
let comfy;
const limit = 8 * 1024 * 1024;
const ollama = 'http://127.0.0.1:11434';
export const textModel = process.env.STUDIO_TEXT_MODEL || 'qwen2.5:1.5b';

export class RequestError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export async function upstream(base, pathname, options = {}, timeout = 8_000) {
  const res = await fetch(base + pathname, { ...options, redirect: 'error', signal: AbortSignal.timeout(timeout) });
  if (!res.ok) {
    const detail = await res.json().catch(() => null);
    const reason = detail?.error?.message || detail?.error;
    throw new RequestError(502, typeof reason === 'string' ? reason.slice(0, 250) : `Local engine returned HTTP ${res.status}.`);
  }
  return res;
}

export function postJson(body) {
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

export async function engineStatus() {
  let gpu;
  let ready = { image: false, video: false };
  for (const port of candidates) {
    if (!Number.isInteger(port) || port < 1 || port > 65535) continue;
    const base = `http://127.0.0.1:${port}`;
    try {
      const [stats, unets, encoders, vaes] = await Promise.all(
        ['/system_stats', '/models/diffusion_models', '/models/text_encoders', '/models/vae'].map(async path => (await upstream(base, path, {}, 3000)).json()),
      );
      const device = stats.devices?.find(item => item.type === 'cuda');
      if (!device) continue;
      const supported = kind => [unets, encoders, vaes].every((list, idx) =>
        Array.isArray(list) && list.includes([models[kind].unet, models[kind].clip, models[kind].vae][idx]),
      );
      gpu = {
        name: device.name.replace(/^cuda:\d+\s+/, '').split(' : ')[0],
        totalMiB: Math.round(device.vram_total / 1048576),
        freeMiB: Math.round(device.vram_free / 1048576),
      };
      ready = { image: supported('image'), video: supported('video') };
      comfy = base;
      if (ready.image || ready.video) break;
    } catch { /* This local ComfyUI port is not ready. */ }
  }
  return { gpu, ready };
}

export async function chatAvailable() {
  const result = await upstream(ollama, '/api/tags', {}, 3000).then(r => r.json()).catch(() => null);
  return result?.models?.some(item => item.name === textModel) === true;
}

export function openChat(messages) {
  return upstream(ollama, '/api/chat', postJson({
    model: textModel, messages, stream: true, keep_alive: 0,
    options: { num_ctx: 4096, num_predict: 700 },
  }), 240_000);
}

export async function readBytes(req, max) {
  const declared = Number(req.headers['content-length']);
  if (declared > max) throw new RequestError(413, 'Payload is too large.');
  let size = 0;
  const chunks = [];
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > max) throw new RequestError(413, 'Payload is too large.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size);
}

export async function readJson(req, max = 12 * 1024 * 1024) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw new RequestError(415, 'Use application/json.');
  const bytes = await readBytes(req, max);
  try { return JSON.parse(bytes.toString('utf8')); }
  catch { throw new RequestError(400, 'Invalid JSON.'); }
}

export function imageBytes(value) {
  if (typeof value !== 'string' || value.length > Math.ceil(limit / 3) * 4) {
    throw new RequestError(400, 'Choose a PNG or JPEG under 8 MB.');
  }
  const bytes = Buffer.from(value, 'base64');
  if (bytes.length > limit) throw new RequestError(413, 'Image is too large.');
  if (bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return { bytes, mime: 'image/png', ext: 'png' };
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { bytes, mime: 'image/jpeg', ext: 'jpg' };
  throw new RequestError(400, 'Choose a PNG or JPEG under 8 MB.');
}

export function readInput(body) {
  if (!body || !['image', 'video'].includes(body.kind)) throw new RequestError(400, 'Choose a generation mode.');
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt || prompt.length > 3000) throw new RequestError(400, 'Enter a prompt of 1 to 3000 characters.');
  const aspect = body.aspect || 'square';
  if (!['square', 'landscape', 'portrait'].includes(aspect)) throw new RequestError(400, 'Choose a supported aspect ratio.');
  if (body.kind === 'video') imageBytes(body.image);
  return { kind: body.kind, prompt, aspect, image: body.kind === 'video' ? body.image : undefined };
}

async function comfyJson(path, options, timeout) {
  return (await upstream(comfy, path, options, timeout)).json();
}

export async function render(jobId, input) {
  if (!comfy) await engineStatus();
  if (!comfy) throw new RequestError(503, 'Start ComfyUI on this machine.');
  const queue = await comfyJson('/queue');
  if (queue.queue_running?.length || queue.queue_pending?.length) throw new RequestError(409, 'ComfyUI already has work queued. Try again after it finishes.');
  let graph;
  let output;
  if (input.kind === 'video') {
    const source = imageBytes(input.image);
    const form = new FormData();
    form.append('image', new Blob([source.bytes], { type: source.mime }), `${jobId}.${source.ext}`);
    form.append('subfolder', 'wick-studio');
    form.append('overwrite', 'true');
    const upload = await comfyJson('/upload/image', { method: 'POST', body: form }, 30_000);
    if (upload.name !== `${jobId}.${source.ext}`) throw new Error('Unexpected input filename.');
    const [width, height] = { landscape: [448, 256], portrait: [256, 448], square: [320, 320] }[input.aspect];
    if (upload.subfolder !== 'wick-studio' || upload.type !== 'input') throw new Error('Unexpected image upload location.');
    graph = videoGraph(jobId, input.prompt, `wick-studio/${upload.name}`, width, height);
    output = '14';
  } else {
    const [width, height] = { landscape: [640, 384], portrait: [384, 640], square: [512, 512] }[input.aspect];
    graph = imageGraph(jobId, input.prompt, width, height);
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
      typeof file.filename === 'string' && file.filename.startsWith(jobId) &&
      (input.kind === 'image' ? /\.png$/i : /\.mp4$/i).test(file.filename),
    );
    if (!result) throw new Error('ComfyUI finished without a usable output.');
    const file = await upstream(comfy, '/view?' + new URLSearchParams({ filename: result.filename, subfolder: result.subfolder, type: 'output' }), {}, 120_000);
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.length > 64 * 1024 * 1024) throw new Error('Output exceeds the 64 MiB limit.');
    return bytes;
  }
  throw new Error('The wait timed out. Check the ComfyUI queue before submitting another job.');
}

export async function comfyBusy() {
  if (!comfy) return false;
  const queue = await comfyJson('/queue').catch(() => null);
  return Boolean(queue?.queue_running?.length || queue?.queue_pending?.length);
}
