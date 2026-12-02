# AI Studio

The website at `/ai-studio` is the UI. The Windows worker listens on loopback port 8796 and calls the existing ComfyUI instance on 8194 and Ollama on 11434. With the worker running, the owner can use the published page from the same computer. The GPU, prompts and media do not go through Vercel.

Run the launcher from the repository:

```powershell
pwsh -NoProfile -File scripts/ai-studio/start.ps1
```

Use the code shown at `http://127.0.0.1:8796/` to pair the studio. On the website, accept the normal local access prompt if shown by Chrome or Edge. For a local site preview:

```powershell
npm run dev -- --hostname 127.0.0.1 --port 3017
```

The current image and video graphs use the locally installed Qwen Image 2.1 and MiniMax H3 weights. For text, run `ollama pull qwen2.5:1.5b` if the model is missing. `STUDIO_COMFY_PORT` and `STUDIO_TEXT_MODEL` can override the worker defaults when launched directly with Node. Jobs run one at a time. Images and MP4 files are written to the configured ComfyUI output directory in the `wick-studio` subfolder. The worker pairing code and job references are reset when the worker restarts.
