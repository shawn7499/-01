# AI Studio

`/ai-studio` is the private browser UI. The owner opens it on the coordinator PC and pairs it using the code at `http://127.0.0.1:8796/`. Rendering and chat remain off Vercel. The site can queue image and video jobs while the docked Ollama chat streams responses.

## Coordinator

```powershell
pwsh -NoProfile -File scripts/ai-studio/start.ps1
pwsh -NoProfile -File scripts/ai-studio/start.ps1 -PoolIp <coordinator-private-IPv4>
```

The second command enables TCP 8797 on the chosen private interface, generates a node invitation, and restarts the browser worker. A later run reuses the setting. Use `-LocalOnly` to stop accepting nodes. No firewall or router configuration is altered. The private LAN or mesh must let the node reach port 8797 on the coordinator. Use a scoped firewall rule if needed and avoid router port forwarding.

The invitation is separate from the website pairing code. It includes the coordinator certificate used to authenticate TLS, and a secret that is not included in the generic worker ZIP. Share invitations privately. If the coordinator address changes, restart with the new address and run the node launcher with `--pair`.

The local engine tries ports 8194 and 8188. Start ComfyUI and Ollama first if the existing local launchers are unavailable. See `node-setup.md` for required image and video model files. For chat, run `ollama pull qwen2.5:1.5b` if Ollama is missing that model. `STUDIO_COMFY_PORT` and `STUDIO_TEXT_MODEL` can override defaults. Chat and image/video rendering take turns on the coordinator's single GPU. Each remote node accepts one render at a time.

## Windows node package

```powershell
pwsh -NoProfile -File scripts/ai-studio/package-node.ps1 -OutputFile C:/Temp/Wick-GPU-Node-Windows-x64.zip
```

The ZIP contains the portable Node runtime and node launcher. See the included `node-setup.md` for pairing and ComfyUI preparation.

Completed artifacts and metadata are saved in `%LOCALAPPDATA%/WickAIStudio/history` on the coordinator. Browser reloads and worker restarts do not delete completed history. In-flight jobs are reset by coordinator restarts. Only the owner-facing Loopback API exposes gallery data.
