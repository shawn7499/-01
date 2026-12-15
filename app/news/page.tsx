'use client'

import { useEffect, useRef, useState } from 'react'

import { useNewsFeed } from './useNewsFeed'
import useSiteLanguage from '@/components/useSiteLanguage'
import SiteHeader from '@/components/SiteHeader'

interface NewsArticle {
  id: string
  title: string
  link: string
  description: string
  published: string
  source: string
  category: string
  translatedTitle?: string
  translatedDescription?: string
}

interface TranslationCacheEntry {
  translatedTitle?: string
  translatedDescription?: string
}


const PAGE_SIZE = 100
const MAX_PAGES = 10

const translations = {
  en: {
    title: 'Crypto News',
    subtitle:
      'Review up to 1,000 cached headlines, organized into 10 analysis-friendly pages with source and category filters.',
    category: 'Category',
    source: 'Source',
    loading: 'Loading...',
    noNews: 'No news available',
    showing: 'Showing',
    rangeJoin: '-',
    of: 'of',
    filtered: 'filtered articles',
    cachedPool: 'Cached:',
    page: 'Page',
    prev: 'Prev',
    next: 'Next',
    signalBadge: 'Intelligence Agent',
    signalTitle: 'Turn headlines into intelligence cards',
    signalDescription:
      'Open the intelligence agent to monitor Odaily and BlockBeats, then receive market context, affected assets, risks, and next actions.',
    signalCta: 'Open Agent',
    categories: {
      All: 'All',
      Bitcoin: 'Bitcoin',
      Ethereum: 'Ethereum',
      DeFi: 'DeFi',
      NFT: 'NFT',
      Regulation: 'Regulation',
      General: 'General',
    },
    sources: {
      All: 'All',
      Odaily: 'Odaily',
      BlockBeats: 'BlockBeats',
      CoinDesk: 'CoinDesk',
      'Foresight News': 'Foresight News',
      PANews: 'PANews',
    },
  },
  zh: {
    title: '加密新闻',
    subtitle: '最多保留 1000 条新闻缓存，并按每页 100 条拆成 10 页，方便你做回看和分析。',
    category: '分类',
    source: '来源',
    loading: '加载中...',
    noNews: '暂无新闻',
    showing: '当前显示',
    rangeJoin: '-',
    of: '/',
    filtered: '条筛选结果',
    cachedPool: '已缓存：',
    page: '第',
    prev: '上一页',
    next: '下一页',
    signalBadge: '情报智能体',
    signalTitle: '把新闻整理成情报卡片',
    signalDescription:
      '打开智能体后，你可以直接查看 Odaily 和 BlockBeats 被整理成的市场情报、影响对象、风险提示和下一步动作。',
    signalCta: '打开智能体',
    categories: {
      All: '全部',
      Bitcoin: '比特币',
      Ethereum: '以太坊',
      DeFi: 'DeFi',
      NFT: 'NFT',
      Regulation: '监管',
      General: '综合',
    },
    sources: {
      All: '全部',
      Odaily: 'Odaily',
      BlockBeats: 'BlockBeats',
      CoinDesk: 'CoinDesk',
      'Foresight News': 'Foresight News',
      PANews: 'PANews',
    },
  },
} as const

type NewsPageData = { articles: NewsArticle[]; total: number; cachedTotal: number; sources?: string[] }
const emptyArticles: NewsArticle[] = []

function useTranslations(articles: NewsArticle[], enabled: boolean) {
  const cache = useRef(new Map<string, TranslationCacheEntry>())
  const [translated, setTranslated] = useState<Record<string, TranslationCacheEntry>>({})

  useEffect(() => {
    if (!enabled || !articles.length) return
    const controller = new AbortController()
    const { signal } = controller
    const queue = articles.filter(article => !cache.current.has(article.id) && !article.translatedTitle)
    setTranslated(Object.fromEntries(articles.map(article => [article.id, cache.current.get(article.id) || {}])))

    async function translate(text: string) {
      if (!text || /[\u3400-\u9fff]/.test(text) || !/[a-z]/i.test(text)) return text
      const response = await fetch('/api/translate', {
        method: 'POST', signal, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, targetLang: 'zh-CN' }),
      })
      if (!response.ok) throw new Error('Translation unavailable')
      return (await response.json()).translated || text
    }

    // A full page can contain 100 articles. Keep the original text visible as translations arrive.
    async function worker() {
      while (!signal.aborted && queue.length) {
        const article = queue.shift()!
        try {
          const translatedTitle = await translate(article.title)
          const translatedDescription = await translate(article.description)
          if (signal.aborted) return
          const entry = { translatedTitle, translatedDescription }
          cache.current.set(article.id, entry)
          if (cache.current.size > PAGE_SIZE * MAX_PAGES) cache.current.delete(cache.current.keys().next().value!)
          if (translatedTitle !== article.title || translatedDescription !== article.description) {
            setTranslated(prev => ({ ...prev, [article.id]: entry }))
          }
        } catch { /* An unavailable translator must not block reading the feed. */ }
      }
    }
    for (let i = 0; i < 3; i++) void worker()
    return () => controller.abort()
  }, [articles, enabled])

  return translated
}

export default function NewsPage() {
  const [lang, changeLanguage] = useSiteLanguage()
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedSource, setSelectedSource] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const t = translations[lang]
  const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String((currentPage - 1) * PAGE_SIZE) })
  if (selectedCategory !== 'All') params.set('category', selectedCategory)
  if (selectedSource !== 'All') params.set('source', selectedSource)
  const { data, loading, failed, refresh } = useNewsFeed<NewsPageData>('/api/news?' + params)
  const articles = data?.articles ?? emptyArticles
  const sourceOffline = selectedSource !== 'All' && data?.sources && !data.sources.includes(selectedSource)
  const translated = useTranslations(articles, lang === 'zh')
  const totalArticles = data?.total ?? 0
  const totalPages = Math.max(1, Math.min(MAX_PAGES, Math.ceil(totalArticles / PAGE_SIZE)))
  const visibleStart = totalArticles === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const visibleEnd = Math.min(currentPage * PAGE_SIZE, totalArticles)

  useEffect(() => {
    if (data && currentPage > totalPages) setCurrentPage(totalPages)
  }, [data, currentPage, totalPages])

  function resetFilters(nextCategory: string, nextSource: string) {
    if (nextCategory === selectedCategory && nextSource === selectedSource) return
    setSelectedCategory(nextCategory)
    setSelectedSource(nextSource)
    setCurrentPage(1)
  }

  function goToPage(page: number) {
    setCurrentPage(page)
    document.getElementById('news-filters')?.scrollIntoView()
  }

  function formatDate(dateString: string) {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 60) {
      return lang === 'zh' ? `${Math.max(minutes, 1)} 分钟前` : `${Math.max(minutes, 1)} min ago`
    }
    if (hours < 24) {
      return lang === 'zh' ? `${hours} 小时前` : `${hours}h ago`
    }
    if (days < 7) {
      return lang === 'zh' ? `${days} 天前` : `${days}d ago`
    }

    return date.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US')
  }

  function getCategoryColor(category: string) {
    const colors: Record<string, string> = {
      Bitcoin: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
      Ethereum: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      DeFi: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      NFT: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
      Regulation: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      General: 'bg-white/10 text-white/70 border-white/15',
    }

    return colors[category] || colors.General
  }

  return (
    <div className="page-shell">
      <SiteHeader lang={lang} onLanguageChange={changeLanguage} active="news" />

      <main className="page-content">
        <section className="news-intro">
          <div>
            <p className="section-kicker">News</p>
            <h1 className="page-title">{t.title}</h1>
            <p className="page-lead">{t.subtitle}</p>
          </div>
          <aside>
            <p className="text-xs tracking-widest text-teal-200">{t.signalBadge}</p>
            <h2 className="mt-2 text-xl font-semibold">{t.signalTitle}</h2>
            <p className="my-2 text-sm leading-6 text-slate-300">{t.signalDescription}</p>
            <a href="/news/signals" className="text-sm font-semibold text-teal-200 hover:text-white">{t.signalCta} ↗</a>
          </aside>
        </section>

        <div id="news-filters" className="news-filters">
          {[
            { title: t.category, value: selectedCategory, options: t.categories,
              change: (value: string) => resetFilters(value, selectedSource) },
            { title: t.source, value: selectedSource, options: t.sources,
              change: (value: string) => resetFilters(selectedCategory, value) },
          ].map(({ title, value, options, change }) => (
            <div key={title} className="news-filter">
              <label>
                {title}
                <select value={value} onChange={event => change(event.target.value)}>
                  {Object.entries(options).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
              </label>
              <div role="group" aria-label={title}>
                {Object.entries(options).map(([key, label]) => (
                  <button key={key} aria-pressed={value === key} onClick={() => change(key)}>{label}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {data && <p className="mb-4 text-sm text-slate-400" aria-live="polite">
          {t.showing} {visibleStart}{t.rangeJoin}{visibleEnd} {t.of} {totalArticles} {t.filtered}
          <span className="ml-3">{t.cachedPool} {data.cachedTotal}</span>
          {data.sources && selectedSource === 'All' && (
            <span className="ml-3 inline-block">
              {lang === 'zh' ? '本轮来源：' : 'Feeds received: '}{data.sources.join(' / ') || (lang === 'zh' ? '仅缓存' : 'Cache only')}
            </span>
          )}
        </p>}
        {sourceOffline && <p role="status" className="mb-4 text-sm text-amber-200">
          {selectedSource}{lang === 'zh' ? ' 本轮未返回数据，仅显示已有缓存。' : ' did not respond with articles. Showing cached results only.'}
        </p>}
        {failed && <div className="feed-error" role="alert">
          {lang === 'zh' ? '新闻更新失败，请稍后重试。' : 'Unable to refresh the news feed.'}
          <button onClick={refresh} disabled={loading}>{lang === 'zh' ? '重试' : 'Retry'}</button>
        </div>}

        {!data && loading ? (
          <div className="py-12 text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-white" />
            <p className="mt-4 text-gray-400">{t.loading}</p>
          </div>
        ) : failed && !data ? null : articles.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-gray-400">{t.noNews}</p>
          </div>
        ) : (
          <>
            <div className="news-list">
              {articles.map(article => (
                <a
                  key={article.id}
                  href={article.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <h2 className="mb-2 text-lg font-semibold leading-snug transition-colors group-hover:text-teal-100 sm:text-xl">
                        {lang === 'zh' ? translated[article.id]?.translatedTitle || article.translatedTitle || article.title : article.title}
                      </h2>

                      {article.description ? (
                        <p className="mb-3 line-clamp-2 text-sm leading-6 text-slate-400">
                          {lang === 'zh' ? translated[article.id]?.translatedDescription || article.translatedDescription || article.description : article.description}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-3 text-sm">
                        <span className={`rounded-full border px-2.5 py-1 ${getCategoryColor(article.category)}`}>
                          {t.categories[article.category as keyof typeof t.categories] || article.category}
                        </span>
                        <span className="text-slate-400">
                          {t.sources[article.source as keyof typeof t.sources] || article.source}
                        </span>
                        <span className="text-slate-400">{formatDate(article.published)}</span>
                      </div>
                    </div>

                    <svg
                      className="h-5 w-5 flex-shrink-0 text-gray-400 transition-colors hover:text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                  </div>
                </a>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-white/55">
                {lang === 'zh'
                  ? `第 ${currentPage} / ${totalPages} 页`
                  : `${t.page} ${currentPage} / ${totalPages}`}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t.prev}
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                  <button
                    key={page}
                    aria-current={currentPage === page ? 'page' : undefined}
                    onClick={() => goToPage(page)}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                      currentPage === page
                        ? 'border-white bg-white text-black'
                        : 'border-white/15 bg-white/[0.05] text-white hover:bg-white/[0.1]'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t.next}
                </button>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
