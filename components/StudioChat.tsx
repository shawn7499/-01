'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { studioFetch, studioPost, type Lang } from '@/lib/studio-api'

type Message = { role: 'user' | 'assistant'; content: string }
type ChatProps = {
  lang: Lang
  open: boolean
  toggle: () => void
  code: string
  model?: string
  ready: boolean
  onPrompt: (text: string) => void
}

export default function StudioChat({ lang, open, toggle, code, model, ready, onPrompt }: ChatProps) {
  const zh = lang === 'zh'
  const [messages, setMessages] = useState<Message[]>([])
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const view = useRef<HTMLDivElement>(null)
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  useEffect(() => { if (view.current) view.current.scrollTop = view.current.scrollHeight }, [messages, open])

  async function send(event: FormEvent) {
    event.preventDefault()
    if (!value.trim() || !code || !ready || controller.current) return
    const request = new AbortController()
    controller.current = request
    const question: Message = { role: 'user', content: value.trim() }
    const next = [...messages.filter(item => item.content.trim()), question]
    const history = next.slice(-9).map(m => ({ ...m, content: m.content.slice(0, 1400) }))
    const readerBase = [...next, { role: 'assistant' as const, content: '' }]
    setMessages(readerBase)
    setBusy(true)
    setError('')
    setValue('')
    let reply = ''
    try {
      const res = await studioFetch('/v1/chat', code, studioPost({ messages: history }, request.signal))
      if (!res.body) throw new Error(zh ? '模型未返回内容。' : 'No response from model.')
      const decoder = new TextDecoder()
      const reader = res.body.getReader()
      let pending = ''
      let finished = false
      while (true) {
        const { value: chunk, done } = await reader.read()
        pending += decoder.decode(chunk, { stream: !done })
        const lines = pending.split('\n')
        pending = done ? '' : (lines.pop() || '')
        for (const line of lines) {
          if (!line.trim()) continue
          const part = JSON.parse(line)
          if (part.error) throw new Error(part.error)
          if (part.done) finished = true
          reply += part.message?.content || ''
        }
        setMessages([...next, { role: 'assistant', content: reply }])
        if (done) break
      }
      if (!finished) throw new Error(zh ? '模型连接中断，可以继续追问。' : 'The model connection ended early.')
    } catch (e) {
      if (!request.signal.aborted) setError(e instanceof Error ? e.message : 'Chat failed.')
      if (!reply) {
        setMessages(next.slice(0, -1))
        setValue(question.content)
      }
    } finally {
      controller.current = null
      setBusy(false)
    }
  }

  if (!open) {
    return <button type="button" onClick={toggle} className="hidden xl:block fixed bottom-5 right-4 z-40 border border-white/35 rounded-full bg-white/95 backdrop-blur text-black px-4 py-3 text-sm font-semibold shadow-xl sm:right-6">
      {zh ? '打开 AI 对话' : 'Open AI chat'}
    </button>
  }

  return (
    <aside aria-label={zh ? 'AI 对话' : 'AI chat'} className="fixed bottom-4 right-3 z-40 flex h-[min(75dvh,46rem)] w-[min(23rem,calc(100%-1.5rem))] flex-col border border-white/20 overflow-hidden rounded-[1.6rem] bg-neutral-950/95 backdrop-blur-xl shadow-2xl sm:bottom-5 sm:right-5">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 p-3 pl-4">
        <div>
          <h2 className="text-sm font-semibold text-white">{zh ? 'AI 对话' : 'AI chat'}</h2>
          <p className="mt-1 text-xs text-white/45">{model || (zh ? '本机模型' : 'Local model')}</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-white/65">
          <button type="button" disabled={busy || !messages.length} onClick={() => { setMessages([]); setError('') }} className="hover:text-white disabled:opacity-40">{zh ? '新对话' : 'New chat'}</button>
          <button type="button" onClick={toggle} className="rounded-full border border-white/15 px-2 py-1 hover:text-white">{zh ? '收起' : 'Minimize'}</button>
        </div>
      </div>
      <div ref={view} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-4 text-sm" aria-live={busy ? 'off' : 'polite'}>
        {!messages.length && <p className="px-1 leading-6 text-white/60">{zh ? '可以讨论画面、镜头和创意。对话会记住本轮上下文。' : 'Ask about a scene, camera motion, or an idea. Follow-up questions keep the conversation context.'}</p>}
        {messages.map((item, index) => (
          <div key={index} className={`min-w-0 rounded-2xl whitespace-pre-wrap break-words px-3 py-2 leading-6 ${item.role === 'user' ? 'ml-8 bg-white/12' : 'mr-2 bg-white/[0.04]'}`}>
            {item.content || (zh ? '正在回答…' : 'Responding…')}
            {item.role === 'assistant' && item.content && index === messages.length - 1 && !busy &&
              <button type="button" onClick={() => onPrompt(item.content)} className="mt-2 block text-xs text-white underline underline-offset-4">{zh ? '带入当前提示词' : 'Use in current prompt'}</button>}
          </div>
        ))}
      </div>
      <form onSubmit={send} className="space-y-2 border-t border-white/10 bg-black/15 p-3">
        {error && <p role="alert" className="break-words text-xs text-amber-200">{error}</p>}
        <textarea aria-label={zh ? '输入问题' : 'Your question'} rows={2} value={value} maxLength={1400} onChange={e => setValue(e.target.value)}
          placeholder={!code ? (zh ? '先连接工作台' : 'Connect the studio first') : zh ? '问问模型…' : 'Ask the model…'}
          className="w-full resize-y border border-white/15 bg-black/25 px-3 py-2 text-sm placeholder:text-white/40" />
        <div className="flex items-center justify-between text-xs text-white/50">
          <span>{code && !ready ? (zh ? '本机对话模型暂不可用' : 'Chat model is offline') : ''}</span>
          {busy ? <button type="button" onClick={() => controller.current?.abort()} className="rounded-full border border-white/20 px-3 py-2">{zh ? '停止' : 'Stop'}</button> :
            <button type="submit" disabled={!ready || !code || !value.trim()} className="rounded-full bg-white px-4 py-2 font-semibold text-black disabled:opacity-40">{zh ? '发送' : 'Send'}</button>}
        </div>
      </form>
    </aside>
  )
}
