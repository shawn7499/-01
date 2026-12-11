'use client'

import { useEffect, useState } from 'react'
import { studioFetch, type Artifact, type Lang } from '@/lib/studio-api'

export default function StudioArtifact({ code, item, lang, onAnimate }: {
  code: string; item: Artifact; lang: Lang; onAnimate: (blob: Blob) => void
}) {
  const [media, setMedia] = useState<{ url: string; blob: Blob }>()
  const [failed, setFailed] = useState(false)
  const zh = lang === 'zh'

  useEffect(() => {
    const controller = new AbortController()
    let url: string | undefined
    setFailed(false)
    setMedia(undefined)
    studioFetch('/v1/jobs/' + item.id + '/output', code, { signal: controller.signal })
      .then(res => res.blob())
      .then(blob => {
        if (controller.signal.aborted) return
        url = URL.createObjectURL(blob)
        setMedia({ url, blob })
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => { controller.abort(); if (url) URL.revokeObjectURL(url) }
  }, [code, item.id])

  return (
    <article className="min-w-0 border border-white/12 overflow-hidden rounded-[1.6rem] bg-white/[0.045]">
      <div className="flex min-h-36 items-center justify-center bg-black/40 p-2">
        {media && (item.kind === 'video'
          ? <video src={media.url} controls playsInline preload="metadata" className="max-h-[24rem] w-full" />
          // eslint-disable-next-line @next/next/no-img-element
          : <img src={media.url} alt={item.prompt} className="max-h-[24rem] w-full object-contain" />)}
        {!media && <p role="status" className="p-4 text-center text-sm text-white/50">
          {failed ? (zh ? '无法读取本机文件。' : 'The local file could not be read.') : (zh ? '加载作品…' : 'Loading output…')}
        </p>}
      </div>
      <div className="space-y-3 p-3 text-sm">
        <p className="break-words whitespace-pre-wrap text-white/85">{item.prompt}</p>
        <p className="text-xs text-white/50">{item.model} · {item.node} · {item.aspect}</p>
        {media && <div className="flex flex-wrap gap-2">
          <a href={media.url} download={item.id + (item.kind === 'image' ? '.png' : '.mp4')} className="rounded-full border border-white/15 px-3 py-2">{zh ? '下载' : 'Download'}</a>
          {item.kind === 'image' && <button type="button" onClick={() => onAnimate(media.blob)} className="rounded-full border border-white/25 px-3 py-2 text-white">{zh ? '用于图生视频' : 'Animate this image'}</button>}
        </div>}
      </div>
    </article>
  )
}
