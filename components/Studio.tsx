'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import SiteHeader from '@/components/SiteHeader'
import StudioArtifact from '@/components/StudioArtifact'
import StudioChat from '@/components/StudioChat'
import { imageBase64, studioJson, studioPost, workerUrl, type Artifact, type Aspect, type Lang, type Mode } from '@/lib/studio-api'

type Health = {
  version: number
  gpu?: { name: string; totalMiB: number }
  nodes: { id: string; name: string; gpu: string; busy: boolean; ready: Record<Mode, boolean> }[]
  pool: boolean
  waiting: number
  modes: Record<Mode | 'text', { model: string; ready: boolean }>
}
type Job = { id: string; kind: Mode; state: 'queued' | 'running' | 'done' | 'failed'; node?: string; error?: string; record?: Artifact }
type Gallery = { entries: Artifact[]; total: number }

const modeNames = {
  zh: { image: '文生图', video: '图生视频' },
  en: { image: 'Text to image', video: 'Image to video' },
}
const aspects = {
  zh: { square: '方形', landscape: '横屏', portrait: '竖屏' },
  en: { square: 'Square', landscape: 'Landscape', portrait: 'Portrait' },
}

export default function Studio() {
  const [lang, setLang] = useState<Lang>('zh')
  const [mode, setMode] = useState<Mode>('image')
  const [chatOpen, setChatOpen] = useState(false)
  const [prompts, setPrompts] = useState({ image: '', video: '' })
  const [aspect, setAspect] = useState<Aspect>('square')
  const [input, setInput] = useState<Blob | null>(null)
  const [inputName, setInputName] = useState('')
  const [draftCode, setDraftCode] = useState('')
  const [code, setCode] = useState('')
  const [health, setHealth] = useState<Health>()
  const [connecting, setConnecting] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [active, setActive] = useState<Job[]>([])
  const [error, setError] = useState('')
  const [entries, setEntries] = useState<Artifact[]>([])
  const [total, setTotal] = useState(0)
  const [offset, setOffset] = useState(0)
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [selected, setSelected] = useState<Artifact[]>([])
  const [latest, setLatest] = useState<Artifact>()
  const submitLock = useRef(false)
  const zh = lang === 'zh'
  const tr = (cn: string, en: string) => zh ? cn : en

  useEffect(() => {
    try {
      const saved = localStorage.getItem('wick-language')
      if (saved === 'en' || saved === 'zh') setLang(saved)
    } catch { /* Optional preference. */ }
    if (!navigator.language.startsWith('zh')) {
      try { if (!localStorage.getItem('wick-language')) setLang('en') } catch { setLang('en') }
    }
  }, [])
  useEffect(() => { document.documentElement.lang = zh ? 'zh-CN' : 'en' }, [zh])

  useEffect(() => {
    if (!code) return
    const controller = new AbortController()
    let checking = false
    const check = async () => {
      if (checking) return
      checking = true
      try {
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(8000)])
        const status = await studioJson<Health>('/v1/status', code, { signal })
        if (!controller.signal.aborted) setHealth(status.version === 2 ? status : undefined)
      } catch {
        if (!controller.signal.aborted) setHealth(undefined)
      } finally { checking = false }
    }
    const timer = window.setInterval(() => { if (!document.hidden) void check() }, 5000)
    return () => { controller.abort(); clearInterval(timer) }
  }, [code])

  useEffect(() => {
    if (!code) return
    const controller = new AbortController()
    setLoadingHistory(true)
    studioJson<Gallery>('/v1/history?offset=' + offset, code, { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) { setEntries(data.entries); setTotal(data.total) } })
      .catch(err => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Could not read local history.') })
      .finally(() => { if (!controller.signal.aborted) setLoadingHistory(false) })
    return () => controller.abort()
  }, [code, offset, latest?.id])

  useEffect(() => {
    if (!code || !active.length) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      const results = await Promise.allSettled(active.map(item => studioJson<Job>('/v1/jobs/' + item.id, code, { signal: controller.signal })))
      if (controller.signal.aborted) return
      const changes = new Map(results.flatMap(result => result.status === 'fulfilled' ? [[result.value.id, result.value] as const] : []))
      const updated = Array.from(changes.values())
      const completed = updated.find(item => item.state === 'done' && item.record)
      const failed = updated.find(item => item.state === 'failed')
      if (completed) { setLatest(completed.record); setOffset(0) }
      if (failed?.error) setError(failed.error)
      setActive(current => current.map(item => changes.get(item.id) || item).filter(item => item.state === 'queued' || item.state === 'running'))
    }, 1700)
    return () => { controller.abort(); clearTimeout(timer) }
  }, [active, code])

  async function connect(event: FormEvent) {
    event.preventDefault()
    const candidate = draftCode.trim()
    if (!candidate || connecting) return
    setConnecting(true)
    setError('')
    try {
      const status = await studioJson<Health>('/v1/status', candidate, { signal: AbortSignal.timeout(10000) })
      if (status.version !== 2) throw new Error(tr('本机后台需要重启以使用新版。', 'Restart the updated local worker.'))
      setCode(candidate)
      setHealth(status)
      setDraftCode('')
    } catch (e) {
      setError(e instanceof Error && !(e instanceof TypeError) ? e.message : tr('无法连接，请确认已启动本机服务，并允许浏览器访问本地网络。', 'Start the local worker and allow local network access in your browser.'))
    } finally { setConnecting(false) }
  }

  function disconnect() {
    setCode('')
    setHealth(undefined)
    setEntries([])
    setSelected([])
    setLatest(undefined)
    setActive([])
    setTotal(0)
    setOffset(0)
    setError('')
  }

  async function generate(event: FormEvent) {
    event.preventDefault()
    if (!code || !prompts[mode].trim() || submitLock.current) return
    submitLock.current = true
    setSubmitting(true)
    setError('')
    try {
      const inputBase64 = mode === 'video' && input ? await imageBase64(input) : undefined
      const job = await studioJson<Job>('/v1/jobs', code, studioPost({
        kind: mode, prompt: prompts[mode], aspect, image: inputBase64,
      }, AbortSignal.timeout(30_000)))
      setActive(current => [...current, job])
    } catch (e) {
      setError(e instanceof Error ? e.message : tr('提交失败。', 'Submission failed.'))
    } finally { submitLock.current = false; setSubmitting(false) }
  }

  function animate(blob: Blob) {
    setInput(blob)
    setInputName(tr('由生成历史带入', 'Loaded from your history'))
    setMode('video')
    document.getElementById('studio-create')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function selectFile(file?: File) {
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      setError(tr('请选择不超过 8 MB 的 PNG 或 JPEG。', 'Choose a PNG or JPEG under 8 MB.'))
      return
    }
    setError('')
    setInput(file)
    setInputName(file.name)
  }

  function toggleCompare(item: Artifact) {
    setSelected(current => current.some(x => x.id === item.id)
      ? current.filter(x => x.id !== item.id)
      : [...current.slice(0, 1), item])
  }

  const media = selected.length > 0 ? selected : latest ? [latest] : []
  const nodes = health?.nodes || []
  const modeLabels = modeNames[lang]
  return (
    <div className="relative isolate min-h-screen bg-black text-white [&_button]:transition-colors [&_textarea]:rounded-2xl [&_textarea]:outline-offset-4 [&_input]:rounded-xl [&_select]:rounded-full">
      <SiteHeader lang={lang} onLanguageChange={next => { setLang(next); try { localStorage.setItem('wick-language', next) } catch {} }} active="studio" />
      <div aria-hidden className="hero-cover hero-vignette pointer-events-none absolute inset-x-0 top-0 -z-10 h-[48rem] [mask-image:linear-gradient(black,transparent)]" />
      <div className={chatOpen ? 'xl:pr-[24.5rem]' : ''}>
        <main className="relative mx-auto max-w-6xl px-4 pb-28 pt-36 sm:px-8 lg:pt-32">
          <section className="relative mb-8 grid items-center gap-6 lg:grid-cols-[1fr_minmax(18rem,21rem)]">
            <div>
              <div aria-hidden className="mb-5 h-1.5 w-16 rounded-full bg-white" />
              <h1 className="text-4xl font-black tracking-tight sm:text-6xl xl:text-7xl">{tr('本地 AI 工作台', 'Local AI Studio')}</h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/65">{tr('创作图片和视频。让局域网 GPU 分担任务，在同一处回看和对比结果。', 'Create images and video. Let your private GPU nodes share the work and compare the results here.')}</p>
            </div>
            <div className="rounded-[1.6rem] border border-white/15 bg-black/45 p-5 backdrop-blur-xl">
              {!code ? (
                <>
                  <a href={workerUrl + '/'} target="_blank" rel="noreferrer" className="text-sm text-white underline underline-offset-4">{tr('打开本机配对页', 'Open local pairing')}</a>
                  <details className="mt-2 text-xs leading-5 text-white/65">
                    <summary className="cursor-pointer">{tr('如何连接我的显卡？', 'How do I connect my GPU?')}</summary>
                    <p>{tr('在主机的项目目录执行以下命令，再打开上方配对页获取配对码。', 'From the project folder on the host, run this command and open the pairing page above.')}</p>
                    <code className="block break-all py-1 text-white">pwsh -File scripts/ai-studio/start.ps1</code>
                  </details>
                  <form onSubmit={connect} className="mt-3 flex flex-wrap gap-2">
                    <input aria-label={tr('本机配对码', 'Local pairing code')} autoComplete="off" type="password" value={draftCode} onChange={e => setDraftCode(e.target.value)} placeholder={tr('本机配对码', 'Local pairing code')} maxLength={64} className="min-w-[9rem] flex-1 border border-white/15 bg-black/25 px-3 py-2 text-sm" />
                    <button type="submit" disabled={!draftCode.trim() || connecting} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black disabled:opacity-50">{connecting ? tr('连接中', 'Pairing') : tr('连接', 'Connect')}</button>
                  </form>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-white">{health ? tr('主机已连接', 'Host connected') : tr('主机离线，正在重连…', 'Offline. Reconnecting…')}</span>
                    <button type="button" onClick={disconnect} disabled={submitting} className="text-xs text-white/55 underline underline-offset-4">{tr('断开', 'Disconnect')}</button>
                  </div>
                  <p className="mt-2 text-xs text-white/65">{health?.gpu?.name || tr('主机 GPU 未就绪', 'Host GPU unavailable')}</p>
                  <p className="mt-2 text-xs text-white/55">{tr('远程节点', 'Remote nodes')} {nodes.length} · {tr('排队', 'Queued')} {health?.waiting ?? 0}</p>
                  {nodes.length > 0 && <ul className="mt-2 space-y-1 text-xs text-white/60">
                    {nodes.map(node => <li key={node.id} className="break-words">{node.name} · {node.gpu || tr('无 GPU', 'No GPU')} · {node.busy ? tr('工作中', 'Busy') : node.ready.image || node.ready.video ? tr('就绪', 'Ready') : tr('模型未就绪', 'Models unavailable')}</li>)}
                  </ul>}
                  {health?.pool && <a href={workerUrl + '/'} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-white underline underline-offset-4">{tr('查看节点邀请码', 'Get GPU node invitation')}</a>}
                </>
              )}
            </div>
          </section>

          <section id="studio-create" className="relative scroll-mt-36 rounded-[2rem] border border-white/15 bg-white/[0.055] p-4 shadow-2xl backdrop-blur-xl sm:p-7">
            <div className="grid w-fit max-w-full grid-cols-2 rounded-full border border-white/10 bg-black/50 p-1" aria-label={tr('生成模式', 'Generation modes')}>
              {(['image', 'video'] as const).map(kind => (
                <button key={kind} type="button" aria-pressed={mode === kind} onClick={() => setMode(kind)}
                  className={'rounded-full px-3 py-2 text-sm font-semibold sm:px-6 ' + (mode === kind ? 'bg-white text-black' : 'text-white/65 hover:text-white')}>
                  {modeLabels[kind]}
                </button>
              ))}
            </div>
            <form onSubmit={generate} className="mt-6 space-y-5">
              <div className="flex justify-between gap-3 text-xs text-white/55">
                <span>{health?.modes[mode].model || tr('本地渲染', 'Local rendering')}</span>
                {health && <span className={health.modes[mode].ready ? 'text-white' : 'text-amber-200'}>{health.modes[mode].ready ? tr('可提交', 'Ready') : tr('没有就绪节点', 'No ready node')}</span>}
              </div>
              {mode === 'video' && <label className="block border border-dashed border-white/20 p-3 text-sm">
                <span className="mb-2 block">{inputName || tr('首帧图片（PNG 或 JPEG，最大 8 MB）', 'First frame (PNG or JPEG, up to 8 MB)')}</span>
                <input type="file" accept="image/png,image/jpeg" onChange={e => selectFile(e.target.files?.[0])} className="block w-full text-xs text-white/65 file:rounded-full file:mr-2 file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-white" />
              </label>}
              <label className="block text-sm">
                {mode === 'image' ? tr('描述画面', 'Describe the scene') : tr('描述镜头和动作', 'Describe camera and motion')}
                <textarea required rows={4} maxLength={3000} value={prompts[mode]}
                  placeholder={mode === 'image' ? tr('一艘橙色飞船掠过蓝色行星，电影远景。', 'An orange ship passes a blue planet, cinematic wide shot.') : tr('镜头缓慢推进，飞船平稳前行。', 'Slow camera push as the ship moves forward.')}
                  onChange={e => setPrompts(current => ({ ...current, [mode]: e.target.value }))}
                  className="mt-2 block w-full resize-y border border-white/15 bg-black/30 p-3 text-sm leading-6 placeholder:text-white/35" />
              </label>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-3 text-sm">
                  {tr('画面比例', 'Frame shape')}
                  <select value={aspect} onChange={e => setAspect(e.target.value as Aspect)} className="border border-white/20 bg-neutral-900 px-3 py-2">
                    {(['square', 'landscape', 'portrait'] as const).map(ratio => <option key={ratio} value={ratio}>{aspects[lang][ratio]}</option>)}
                  </select>
                </label>
                <button type="submit" disabled={submitting || !health?.modes[mode].ready || !prompts[mode].trim() || (mode === 'video' && !input)}
                  className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black hover:bg-neutral-200 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/60">
                  {submitting ? tr('提交中…', 'Submitting…') : tr('提交生成任务', 'Queue generation')}
                </button>
              </div>
              {error && <p role="alert" className="border-l-2 border-amber-200 pl-3 text-sm text-amber-100">{error}</p>}
              {active.length > 0 && <ul className="space-y-1 border-t border-white/10 pt-3 text-sm text-white/80" aria-live="polite">
                {active.map(job => <li key={job.id}>{modeLabels[job.kind]} · {job.state === 'running' ? tr('生成中', 'Rendering') : tr('排队中', 'Queued')}{job.node ? ' · ' + job.node : ''}</li>)}
              </ul>}
            </form>
          </section>

          <section id="studio-preview" className="relative mt-8 scroll-mt-36 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl font-bold tracking-tight">{selected.length === 2 ? tr('作品对比', 'Compare outputs') : tr('作品预览', 'Output preview')}</h2>
              {selected.length > 0 && <button type="button" onClick={() => setSelected([])} className="text-xs text-white/60 underline underline-offset-4">{tr('清空选择', 'Clear selection')}</button>}
            </div>
            {media.length && code ? (
              <div className={'grid gap-3 ' + (media.length === 2 ? 'md:grid-cols-2' : '')}>
                {media.map(item => <StudioArtifact key={item.id} code={code} item={item} lang={lang} onAnimate={animate} />)}
              </div>
            ) : <p className="rounded-[1.6rem] border border-dashed border-white/15 bg-white/[0.025] px-5 py-10 text-center text-sm text-white/50">{tr('从历史中选作品，或者先生成一张图片。', 'Select an output from history, or generate one to start.')}</p>}
          </section>

          <section className="relative mt-9 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
              <h2 className="text-2xl font-bold tracking-tight">{tr('生成历史', 'Generation history')}{code ? ' · ' + total : ''}</h2>
              <p className="mt-2 text-sm text-white/55">{tr('记录保存在主机。选两项可并排看图或播放视频。', 'Results stay on the host. Select two items to view or play side by side.')}</p>
              </div>
              {selected.length > 0 && <a href="#studio-preview" className="rounded-full border border-white/25 px-3 py-2 text-xs text-white">{tr('查看已选', 'View selected')} {selected.length}/2</a>}
            </div>
            {(!entries.length || !code) && <p className="text-sm text-white/45">{loadingHistory && code ? tr('正在加载…', 'Loading…') : code ? tr('还没有作品。', 'No outputs yet.') : tr('连接主机后查看记录。', 'Connect the host to view history.')}</p>}
            <div className="grid gap-2 md:grid-cols-2">
              {code && entries.map(item => {
                const checked = selected.some(x => x.id === item.id)
                return (
                  <div key={item.id} className={'flex min-w-0 items-stretch overflow-hidden rounded-2xl border bg-white/[0.04] ' + (checked ? 'border-white/45' : 'border-white/12')}>
                    <button type="button" onClick={() => setSelected([item])} className="min-w-0 flex-1 p-3 text-left hover:bg-white/[0.04]">
                      <span className="block text-xs text-white/55">{modeLabels[item.kind]} · {new Date(item.completedAt).toLocaleString(zh ? 'zh-CN' : 'en-US')}</span>
                      <span className="mt-1 block truncate text-sm">{item.prompt}</span>
                    </button>
                    <button type="button" aria-pressed={checked} onClick={() => toggleCompare(item)} className="shrink-0 border-l border-white/10 px-3 text-xs text-white">
                      {checked ? tr('已选', 'Selected') : tr('对比', 'Compare')}
                    </button>
                  </div>
                )
              })}
            </div>
            {code && total > 24 && <div className="flex flex-wrap items-center gap-4 text-xs">
              <button type="button" disabled={offset === 0 || loadingHistory} onClick={() => setOffset(n => Math.max(0, n - 24))} className="border border-white/15 px-3 py-2 disabled:opacity-35">{tr('上一页', 'Previous')}</button>
              <span>{Math.floor(offset / 24) + 1} / {Math.ceil(total / 24)}</span>
              <button type="button" disabled={offset + 24 >= total || loadingHistory} onClick={() => setOffset(n => n + 24)} className="border border-white/15 px-3 py-2 disabled:opacity-35">{tr('下一页', 'Next')}</button>
            </div>}
          </section>
        </main>
      </div>
      <StudioChat key={code || 'offline'} code={code} ready={health?.modes.text.ready === true} model={health?.modes.text.model} lang={lang}
        open={chatOpen} toggle={() => setChatOpen(open => !open)} onPrompt={text => {
          setPrompts(current => ({ ...current, [mode]: text.slice(0, 3000) }))
          if (!window.matchMedia('(min-width: 1280px)').matches) setChatOpen(false)
          document.getElementById('studio-create')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }} />
    </div>
  )
}
