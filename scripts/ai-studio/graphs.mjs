import { randomInt } from 'node:crypto';

export const models = {
  image: {
    name: 'Qwen Image 2.1',
    unet: 'qwen_image_2.1_int8_convrot.safetensors',
    clip: 'qwen3vl_8b_int8_convrot.safetensors',
    vae: 'qwen_image_2.1_vae_bf16.safetensors',
  },
  video: {
    name: 'MiniMax H3',
    unet: 'minimax_h3_fl2va_pruned_int8_convrot.safetensors',
    clip: 'qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors',
    vae: 'minimax_h3_video_vae_int8_convrot.safetensors',
  },
};

const node = (class_type, inputs) => ({ class_type, inputs });
const seed = () => randomInt(2 ** 32);

export function imageGraph(id, prompt, width, height) {
  const model = models.image;
  return {
    1: node('UNETLoader', { unet_name: model.unet, weight_dtype: 'default' }),
    2: node('CLIPLoader', { clip_name: model.clip, type: 'qwen_image' }),
    3: node('VAELoader', { vae_name: model.vae }),
    4: node('TextEncodeQwenImage21', { clip: ['2', 0], prompt, negative_prompt: '', resolution: 512 }),
    5: node('EmptyLatentImage', { width, height, batch_size: 1 }),
    6: node('QwenImage21Cache', { model: ['1', 0], device: 'auto', dtype: 'int8' }),
    7: node('KSampler', {
      model: ['6', 0], positive: ['4', 0], negative: ['4', 1], latent_image: ['5', 0],
      seed: seed(), steps: 14, cfg: 1, sampler_name: 'euler', scheduler: 'simple', denoise: 1,
    }),
    8: node('VAEDecode', { samples: ['7', 0], vae: ['3', 0] }),
    9: node('SaveImage', { images: ['8', 0], filename_prefix: `wick-studio/${id}` }),
  };
}

export function videoGraph(id, prompt, input, width, height) {
  const model = models.video;
  return {
    1: node('UNETLoader', { unet_name: model.unet, weight_dtype: 'default' }),
    2: node('CLIPLoader', { clip_name: model.clip, type: 'minimax' }),
    3: node('VAELoader', { vae_name: model.vae }),
    4: node('LoadImage', { image: input }),
    5: node('ImageScale', { image: ['4', 0], upscale_method: 'lanczos', width, height, crop: 'center' }),
    6: node('MiniMaxH3ImageToVideo', {
      clip: ['2', 0], vae: ['3', 0], first_frame: ['5', 0], prompt, width, height, length: 56,
    }),
    7: node('BasicGuider', { model: ['1', 0], conditioning: ['6', 0] }),
    8: node('KSamplerSelect', { sampler_name: 'res_multistep' }),
    9: node('BasicScheduler', { model: ['1', 0], scheduler: 'simple', steps: 14, denoise: 1 }),
    10: node('RandomNoise', { noise_seed: seed() }),
    11: node('SamplerCustomAdvanced', {
      noise: ['10', 0], guider: ['7', 0], sampler: ['8', 0], sigmas: ['9', 0], latent_image: ['6', 1],
    }),
    12: node('VAEDecode', { samples: ['11', 0], vae: ['3', 0] }),
    13: node('CreateVideo', { images: ['12', 0], fps: 24, bit_depth: 'auto' }),
    14: node('SaveVideo', { video: ['13', 0], filename_prefix: `wick-studio/${id}`, format: 'auto' }),
  };
}
