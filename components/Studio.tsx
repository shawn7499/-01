'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import SiteHeader from '@/components/SiteHeader'

const worker = 'http://127.0.0.1:8796'
const modes = ['text', 'image', 'video'] as const
type Mode = (typeof modes)[number]
type Lang = 'zh' | 'en'
type Aspect = 'square' | 'landscape' | 'portrait'
type Health = {
  gpu?: { name: string; totalMiB: number; freeMiB: number }
  modes: Record<Mode, { model: string; ready: boolean }>
  busy: boolean
}
type Job = { id: string; state: 'running' | 'done' | 'failed'; text?: string; error?: string }
type Output = { url: string; blob: Blob; id: string }

const ui = {
  zh: {
    title: '本地 AI 工作台',
    intro: '从文字到图片，再到视频。使用这台电脑的模型和显卡生成，素材和结果留在本机。',
    disconnected: '本机未连接',
    connected: '本机已连接',
    gpu: '显卡',
    local: '本地渲染',
    prepare: '打开配对页',
    code: '本机配对码',
    connect: '连接',
    disconnect: '断开',
    check: '检查模型状态',
    hint: '先启动本机工作台，再打开配对页获取配对码。Chrome 或 Edge 提示时允许访问本机服务。',
    connectionError: '连接失败，请确认后台已启动、配对码正确，并允许浏览器访问本机。',
    mode: { text: '生成文字', image: '文生图', video: '图生视频' },
    desc: { text: '从主题生成文案、脚本或提示词。', image: '用画面描述生成一张图片。', video: '让一张图动起来，输出短 MP4。' },
    prompt: { text: '输入写作需求', image: '描述要生成的画面', video: '描述镜头和动作' },
    examples: { text: '给一支深空探索短片写三句开场旁白。', image: '一艘橙色飞船缓缓掠过蓝色行星，电影感，远景构图。', video: '镜头缓慢推进，飞船平稳前行，背景不抖动。' },
    source: '首帧图片',
    sourceHint: '选择 PNG 或 JPEG，最大 8 MB',
    generated: '使用刚生成的图片',
    changeImage: '改用其他图片',
    aspect: '画面比例',
    aspectNames: { square: '方形', landscape: '横屏', portrait: '竖屏' },
    submit: { text: '生成文案', image: '生成图片', video: '生成视频' },
    running: '本机正在生成',
    busy: '本机已有任务运行',
    ready: '就绪',
    offline: '未就绪',
    output: '生成结果',
    empty: '生成完成后，结果会出现在这里。',
    toImage: '用作生图提示词',
    toVideo: '用于图生视频',
    download: '下载',
    copy: '复制文字',
    copied: '已复制',
    time: '视频初次加载可能需要几分钟。当前一次处理一个任务。',
    uploadError: '请选择不超过 8 MB 的 PNG 或 JPEG 图片。',
    failed: '生成未完成',
  },
  en: {
    title: 'Local AI Studio',
    intro: 'Go from text to image to video. Your models and GPU run on this computer, with inputs and results kept locally.',
    disconnected: 'Local worker offline',
    connected: 'Local worker connected',
    gpu: 'GPU',
    local: 'Local rendering',
    prepare: 'Open pairing page',
    code: 'Local pairing code',
    connect: 'Connect',
    disconnect: 'Disconnect',
    check: 'Check model status',
    hint: 'Start the local worker and retrieve its pairing code. Allow local access if Chrome or Edge asks.',
    connectionError: 'Could not connect. Check that the worker is running, the pairing code is correct, and local access is allowed.',
    mode: { text: 'Write text', image: 'Text to image', video: 'Image to video' },
    desc: { text: 'Draft copy, scripts, or prompts.', image: 'Generate an image from a description.', video: 'Animate a still image into a short MP4.' },
    prompt: { text: 'Writing brief', image: 'Describe the scene', video: 'Describe the camera and movement' },
    examples: { text: 'Write three short lines for the opening of a film about deep-space exploration.', image: 'A small orange spacecraft glides past a blue planet, cinematic wide shot.', video: 'Slow camera push. The spacecraft drifts forward with steady perspective.' },
    source: 'First frame',
    sourceHint: 'PNG or JPEG, up to 8 MB',
    generated: 'Using your generated image',
    changeImage: 'Choose another image',
    aspect: 'Frame shape',
    aspectNames: { square: 'Square', landscape: 'Landscape', portrait: 'Portrait' },
    submit: { text: 'Generate text', image: 'Generate image', video: 'Generate video' },
    running: 'Generating locally',
    busy: 'Another local job is running',
    ready: 'Ready',
    offline: 'Unavailable',
    output: 'Result',
    empty: 'Your result will appear here when generation completes.',
    toImage: 'Use as image prompt',
    toVideo: 'Animate this image',
    download: 'Download',
    copy: 'Copy text',
    copied: 'Copied',
    time: 'Video can take a few minutes to load its models. One job runs at a time.',
    uploadError: 'Choose a PNG or JPEG file smaller than 8 MB.',
    failed: 'Generation did not finish',
  },
}

async function request<T>(path: string, code: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers)
  headers.set('Authorization', `Bearer ${code}`)
  const response = await fetch(worker + path, { ...options, headers, cache: 'no-store', credentials: 'omit' })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`)
  return data as T
}

function asBase64(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1])
    reader.onerror = () => reject(new Error('Could not read the selected file.'))
    reader.readAsDataURL(file)
  })
}

export default function Studio() {
  const [lang, setLang] = useState<Lang>('zh')
  const [mode, setMode] = useState<Mode>('text')
  const [prompts, setPrompts] = useState({ text: '', image: '', video: '' })
  const [aspect, setAspect] = useState<Aspect>('square')
  const [input, setInput] = useState<Blob | null>(null)
  const [inputName, setInputName] = useState('')
  const [code, setCode] = useState('')
  const [health, setHealth] = useState<Health>()
  const [connecting, setConnecting] = useState(false)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const [outputs, setOutputs] = useState<Partial<Record<'image' | 'video', Output>>>({})
  const auth = useRef('')
  const outputUrls = useRef(new Set<string>())
  const generating = useRef(false)
  const requestController = useRef<AbortController | null>(null)
  const t = ui[lang]

  useEffect(() => {
    const urls = outputUrls.current
    try {
      const saved = localStorage.getItem('wick-language')
      if (saved === 'en' || saved === 'zh') setLang(saved)
    } catch { /* The preference is optional. */ }
    return () => {
      requestController.current?.abort()
      urls.forEach(url => URL.revokeObjectURL(url))
    }
  }, [])
  useEffect(() => { document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en' }, [lang])

  function changeLanguage(next: Lang) {
    setLang(next)
    try { localStorage.setItem('wick-language', next) } catch { /* In-memory preference remains active. */ }
  }

  async function connect(event?: FormEvent) {
    event?.preventDefault()
    const candidate = auth.current || code.trim()
    if (!candidate || connecting) return
    setConnecting(true)
    setError('')
    try {
      const next = await request<Health>('/v1/status', candidate, { signal: AbortSignal.timeout(15_000) })
      auth.current = candidate
      setCode('')
      setHealth(next)
    } catch {
      auth.current = ''
      setHealth(undefined)
      setError(t.connectionError)
    } finally { setConnecting(false) }
  }

  function selectFile(file?: File) {
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      setError(t.uploadError)
      return
    }
    setError('')
    setInput(file)
    setInputName(file.name)
  }

  async function generate(event: FormEvent) {
    event.preventDefault()
    const key = auth.current
    if (!key || generating.current || !prompts[mode].trim()) return
    const controller = new AbortController()
    requestController.current = controller
    generating.current = true
    setRunning(true)
    setError('')
    setCopied(false)
    try {
      const job = await request<Job>('/v1/jobs', key, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
        body: JSON.stringify({ kind: mode, prompt: prompts[mode], aspect, image: mode === 'video' && input ? await asBase64(input) : undefined }),
      })
      let result = job
      let retryCount = 0
      const until = Date.now() + 41 * 60_000
      while (result.state === 'running' && !controller.signal.aborted && Date.now() < until) {
        await new Promise(resolve => setTimeout(resolve, 1700))
        try {
          result = await request<Job>(`/v1/jobs/${job.id}`, key, { signal: controller.signal })
          retryCount = 0
        } catch (error) {
          if (controller.signal.aborted || ++retryCount >= 4) throw error
        }
      }
      if (result.state !== 'done') throw new Error(result.error || t.failed)
      if (mode === 'text') {
        setText(result.text || '')
      } else {
        const response = await fetch(`${worker}/v1/jobs/${job.id}/output`, {
          headers: { Authorization: `Bearer ${key}` }, credentials: 'omit', signal: controller.signal,
        })
        if (!response.ok) throw new Error('Could not read the local output.')
        const blob = await response.blob()
        if (controller.signal.aborted) return
        const url = URL.createObjectURL(blob)
        outputUrls.current.add(url)
        const previous = outputs[mode]?.url
        if (previous) { URL.revokeObjectURL(previous); outputUrls.current.delete(previous) }
        setOutputs(current => ({ ...current, [mode]: { url, blob, id: job.id } }))
      }
    } catch (error) {
      if (!controller.signal.aborted) setError(error instanceof Error ? error.message : t.failed)
    } finally {
      generating.current = false
      if (!controller.signal.aborted) {
        setRunning(false)
        setHealth(current => current ? { ...current, busy: false } : current)
      }
    }
  }

  const output = mode !== 'text' ? outputs[mode] : undefined
  const hasOutput = mode === 'text' ? Boolean(text) : Boolean(output)
  return (
    <div className="min-h-screen bg-[#080d0b] text-[#ecf3ee]">
      <SiteHeader lang={lang} onLanguageChange={changeLanguage} active="studio" />
      <main className="relative mx-auto max-w-7xl px-4 pb-20 pt-36 sm:px-8">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_15%_0%,rgba(56,111,89,0.29),transparent_65%)]" />
        <section className="relative mb-10 grid items-end gap-7 lg:grid-cols-[1fr_21rem]">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">{t.title}</h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/65 sm:text-base">{t.intro}</p>
          </div>
          <div className="border border-[#9de7c7]/15 bg-[#0e1813] p-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <span className={health ? 'text-emerald-200' : 'text-amber-200'}>{health ? t.connected : t.disconnected}</span>
              {health?.gpu && <span className="text-white/70">{health.gpu.name} · {(health.gpu.totalMiB / 1024).toFixed(0)} GB</span>}
            </div>
            {health ? (
              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                <button type="button" onClick={() => void connect()} disabled={connecting || running} className="text-emerald-200 underline underline-offset-4 disabled:opacity-50">{t.check}</button>
                <button type="button" disabled={connecting || running} onClick={() => { auth.current = ''; setHealth(undefined); setError('') }} className="text-white/60 underline underline-offset-4 disabled:opacity-50">{t.disconnect}</button>
              </div>
            ) : (
              <>
                <a href={worker + '/'} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-emerald-200 underline underline-offset-4">{t.prepare}</a>
                <form onSubmit={connect} className="mt-3 flex flex-wrap gap-2">
                  <input aria-label={t.code} autoComplete="off" type="password" value={code} onChange={e => setCode(e.target.value)} placeholder={t.code} maxLength={64} className="min-w-[9rem] flex-1 border border-white/15 bg-black/25 px-3 py-2 text-sm" />
                  <button type="submit" disabled={!code.trim() || connecting} className="border border-emerald-200/30 px-3 py-2 text-sm text-emerald-100 disabled:opacity-50">{t.connect}</button>
                </form>
                <p className="mt-3 text-xs leading-5 text-white/50">{t.hint}</p>
              </>
            )}
          </div>
        </section>

        <div className="relative grid grid-cols-3 border border-white/15" aria-label={lang === 'zh' ? '生成模式' : 'Generation modes'}>
          {modes.map(kind => (
            <button key={kind} type="button" aria-pressed={mode === kind} disabled={running} onClick={() => { setMode(kind); setError('') }}
              className={`border-b-2 px-2 py-4 text-left sm:px-5 ${mode === kind ? 'border-emerald-300 bg-[#183126] text-white' : 'border-transparent bg-[#111915] text-white/65 hover:bg-[#18241c]'}`}>
              <span className="block text-sm font-semibold sm:text-base">{t.mode[kind]}</span>
              <span className="mt-1 hidden text-xs text-white/50 sm:block">{t.desc[kind]}</span>
            </button>
          ))}
        </div>

        <div className="relative grid border-x border-b border-white/15 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)]">
          <form onSubmit={generate} className="flex flex-col gap-5 border-b border-white/10 bg-[#111915] p-4 sm:p-6 lg:border-b-0 lg:border-r">
            <div className="flex flex-wrap justify-between gap-2 text-xs text-white/60">
              <span>{health?.modes[mode].model || t.local}</span>
              {health && <span className={health.modes[mode].ready ? 'text-emerald-200' : 'text-amber-200'}>{health.modes[mode].ready ? t.ready : t.offline}</span>}
            </div>
            {mode === 'video' && (
              <label className="block border border-dashed border-white/20 px-4 py-4 text-sm">
                <span className="mb-2 block font-medium">{t.source}</span>
                {inputName && <span className="mb-2 block break-words text-emerald-200">{inputName}</span>}
                <span className="mb-2 block text-xs text-white/55">{inputName ? t.changeImage : t.sourceHint}</span>
                <input type="file" accept="image/png,image/jpeg" disabled={running} onChange={e => selectFile(e.target.files?.[0])} className="block w-full text-xs text-white/65 file:mr-2 file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-white" />
              </label>
            )}
            <label className="text-sm font-medium">
              {t.prompt[mode]}
              <textarea required maxLength={3000} rows={6} disabled={running} value={prompts[mode]} placeholder={t.examples[mode]}
                onChange={e => setPrompts(current => ({ ...current, [mode]: e.target.value }))}
                className="mt-2 block w-full resize-y border border-white/15 bg-black/30 px-3 py-3 text-sm leading-6 placeholder:text-white/35" />
            </label>
            {mode !== 'text' && (
              <label className="flex flex-wrap items-center justify-between gap-2 text-sm">
                {t.aspect}
                <select value={aspect} disabled={running} onChange={e => setAspect(e.target.value as Aspect)} className="bg-[#111915] border border-white/20 px-3 py-2 text-white">
                  {(['square', 'landscape', 'portrait'] as const).map(ratio => <option key={ratio} value={ratio}>{t.aspectNames[ratio]}</option>)}
                </select>
              </label>
            )}
            <button type="submit" disabled={!health?.modes[mode].ready || !prompts[mode].trim() || running || health.busy || (mode === 'video' && !input)}
              className="mt-auto bg-emerald-200 px-4 py-3 text-sm font-semibold text-[#092116] transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:bg-[#283c33] disabled:text-white/55">
              {running ? t.running : health?.busy ? t.busy : t.submit[mode]}
            </button>
            {mode === 'video' && <p className="text-xs leading-5 text-white/55">{t.time}</p>}
            {error && <p role="alert" className="break-words border-l-2 border-amber-200 pl-3 text-sm text-amber-100">{error}</p>}
          </form>

          <section className="flex min-h-[20rem] flex-col bg-[#0a100d] p-4 sm:p-6" aria-label={t.output} aria-busy={running}>
            <h2 className="text-sm font-medium text-white/75">{t.output}</h2>
            {hasOutput ? (
              <div className="mt-4 flex min-w-0 flex-1 flex-col gap-4">
                {mode === 'text' && <pre className="max-h-[28rem] overflow-y-auto whitespace-pre-wrap break-words border border-white/10 bg-white/[0.03] p-4 font-sans text-sm leading-7">{text}</pre>}
                {mode === 'image' && output && (
                  // Generated content is a local object URL.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img alt={t.output} src={output.url} className="max-h-[28rem] w-full object-contain" />
                )}
                {mode === 'video' && output && <video controls playsInline preload="metadata" src={output.url} className="max-h-[28rem] w-full" />}
                <div className="flex flex-wrap gap-2 text-sm">
                  {mode === 'text' && <button type="button" disabled={running} onClick={() => { setPrompts(value => ({ ...value, image: text.slice(0, 3000) })); setMode('image') }} className="border border-emerald-200/25 px-3 py-2 text-emerald-100">{t.toImage}</button>}
                  {mode === 'text' && <button type="button" onClick={() => { void navigator.clipboard.writeText(text).then(() => setCopied(true)).catch(() => setError(t.failed)) }} className="border border-white/15 px-3 py-2">{copied ? t.copied : t.copy}</button>}
                  {mode === 'image' && output && <button type="button" disabled={running} onClick={() => { setInput(output.blob); setInputName(t.generated); setMode('video') }} className="border border-emerald-200/25 px-3 py-2 text-emerald-100">{t.toVideo}</button>}
                  {output && <a href={output.url} download={`wick-${output.id}.${mode === 'video' ? 'mp4' : 'png'}`} className="border border-white/15 px-3 py-2">{t.download}</a>}
                </div>
              </div>
            ) : <div role="status" className="mt-4 flex flex-1 items-center justify-center border border-dashed border-white/15 bg-[radial-gradient(ellipse_at_center,rgba(39,78,59,.2),transparent_65%)] px-4 text-center text-sm text-white/55">{running ? t.running : t.empty}</div>}
          </section>
        </div>
      </main>
    </div>
  )
}
