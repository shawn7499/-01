# Wick GPU 节点

1. 在需要加入的 Windows x64 电脑上解压本包。包里已经有 Node.js，应用本身无需安装。
2. 启动这台机器的 ComfyUI，让 API 监听本机 127.0.0.1。程序会尝试 8194 和 8188，可在启动前用 `STUDIO_COMFY_PORT` 指定其它端口。
3. 双击 `Start-GPU-Node.cmd`。从调度主机的配对页复制「GPU 节点邀请码」，粘贴后回车。网页的本机配对码不能用来连接节点。
4. 当窗口显示 Connected + ready，主机网页便可以将相应模式的任务派给这台机器。关闭窗口会停止领取任务。首次配对保存在当前 Windows 用户目录里，下次直接双击即可。

## 模型

需要近期 ComfyUI 版本中的 Qwen Image 2.1 / MiniMax H3 原生节点。节点可以只安装生图或视频的一套权重。模型较大，请从已经可用的机器复制对应文件，或从模型发布方获取。

| 模式 | ComfyUI 模型目录 | 文件 |
| --- | --- | --- |
| 生图 | diffusion_models | qwen_image_2.1_int8_convrot.safetensors |
| 生图 | text_encoders | qwen3vl_8b_int8_convrot.safetensors |
| 生图 | vae | qwen_image_2.1_vae_bf16.safetensors |
| 视频 | diffusion_models | minimax_h3_fl2va_pruned_int8_convrot.safetensors |
| 视频 | text_encoders | qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors |
| 视频 | vae | minimax_h3_video_vae_int8_convrot.safetensors |

不同机器要能通过同一局域网或私有组网访问调度主机的 TCP 8797。无需给节点开放入站端口。重配节点可运行 `Start-GPU-Node.cmd --pair`。一台机器多张卡时，可以给每张卡启动独立 ComfyUI 实例和端口，再用 `STUDIO_COMFY_PORT` 和 `STUDIO_NODE_NAME` 分别启动节点。
