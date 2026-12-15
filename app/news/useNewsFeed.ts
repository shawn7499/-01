'use client'

import { useEffect, useState } from 'react'

export function useNewsFeed<T>(url: string) {
  const [result, setResult] = useState<{ url: string; data: T }>()
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    let busy = false
    async function load() {
      if (busy) return
      busy = true
      setLoading(true)
      try {
        const response = await fetch(url, { cache: 'no-store', signal })
        if (!response.ok) throw new Error('Feed unavailable')
        const data: T = await response.json()
        if (!signal.aborted) {
          setResult({ url, data })
          setFailed(false)
        }
      } catch {
        if (!signal.aborted) setFailed(true)
      } finally {
        busy = false
        if (!signal.aborted) setLoading(false)
      }
    }

    setFailed(false)
    void load()
    const timer = window.setInterval(() => {
      if (!document.hidden) void load()
    }, 60_000)
    return () => {
      controller.abort()
      window.clearInterval(timer)
    }
  }, [url, attempt])

  return {
    data: result?.url === url ? result.data : undefined,
    failed,
    loading,
    refresh: () => setAttempt(n => n + 1),
  }
}
