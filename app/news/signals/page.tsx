'use client'

import { useState } from 'react'

import { useNewsFeed } from '../useNewsFeed'
import useSiteLanguage from '@/components/useSiteLanguage'
import SiteHeader from '@/components/SiteHeader'
import type { NewsSignal } from '@/lib/news-signals'

type FilterKey = 'all' | 'high' | 'bullish' | 'watch' | 'bearish'

const translations = {
  en: {
    pageTitle: 'Crypto Intelligence Agent',
    pageSubtitle:
      'An Odaily and BlockBeats monitor that turns fresh headlines into market intelligence, risk notes, and next actions.',
    back: 'Back to News',
    refresh: 'Refresh',
    refreshing: 'Refreshing...',
    generatedAt: 'Updated',
    scanned: 'Headlines scanned',
    cards: 'Intel cards',
    sources: 'Sources',
    filters: {
      all: 'All',
      high: 'High Priority',
      bullish: 'Opportunity',
      watch: 'Watch',
      bearish: 'Risk',
    },
    levels: {
      high: 'High',
      medium: 'Medium',
      low: 'Low',
    },
    directions: {
      bullish: 'Opportunity',
      watch: 'Watch',
      bearish: 'Risk',
    },
    windows: {
      immediate: 'Immediate',
      same_day: 'Same day',
      swing: 'Swing',
      research: 'Research',
    },
    sections: {
      thesis: 'Intelligence',
      action: 'Next Action',
      execution: 'Checklist',
      risks: 'Risks',
      trigger: 'Trigger',
      window: 'Window',
      assets: 'Assets',
    },
    loading: 'Building intelligence cards...',
    empty: 'No intelligence cards match this filter right now.',
    note:
      'This is a decision-support agent. It helps you prioritize research, not guarantee trades.',
  },
  zh: {
    pageTitle: '加密情报智能体',
    pageSubtitle:
      '监控 Odaily 和 BlockBeats，把最新消息整理成市场情报、风险提示和下一步行动建议。',
    back: '返回新闻页',
    refresh: '刷新',
    refreshing: '刷新中...',
    generatedAt: '更新时间',
    scanned: '扫描新闻',
    cards: '情报卡片',
    sources: '来源',
    filters: {
      all: '全部',
      high: '高优先级',
      bullish: '机会',
      watch: '观察',
      bearish: '风险',
    },
    levels: {
      high: '高',
      medium: '中',
      low: '低',
    },
    directions: {
      bullish: '机会',
      watch: '观察',
      bearish: '风险',
    },
    windows: {
      immediate: '即时',
      same_day: '日内',
      swing: '波段',
      research: '先研究',
    },
    sections: {
      thesis: '情报判断',
      action: '下一步动作',
      execution: '执行清单',
      risks: '风险提示',
      trigger: '触发类型',
      window: '时间窗口',
      assets: '影响对象',
    },
    loading: '正在生成情报卡片...',
    empty: '当前筛选下没有匹配的情报。',
    note: '这是辅助决策智能体，用来帮你排序研究优先级，不代表确定收益或直接买卖建议。',
  },
} as const

type Feed = { signals: NewsSignal[]; generatedAt: string; scanned: number; sources: string[] }

export default function NewsSignalsPage() {
  const [lang, changeLanguage] = useSiteLanguage()
  const [filter, setFilter] = useState<FilterKey>('all')
  const { data, loading, failed, refresh } = useNewsFeed<Feed>('/api/news/signals?limit=40')
  const { signals = [], generatedAt = '', scanned = 0, sources = [] } = data || {}
  const t = translations[lang]
  const groups = {
    all: signals,
    high: signals.filter(signal => signal.opportunityLevel === 'high'),
    bullish: signals.filter(signal => signal.direction === 'bullish'),
    watch: signals.filter(signal => signal.direction === 'watch'),
    bearish: signals.filter(signal => signal.direction === 'bearish'),
  }
  const filteredSignals = groups[filter]

  function formatTimestamp(value: string) {
    if (!value) return '--'
    return new Date(value).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  function getLevelClasses(level: NewsSignal['opportunityLevel']) {
    if (level === 'high') return 'border-emerald-400/60 bg-emerald-500/10 text-emerald-200'
    if (level === 'medium') return 'border-amber-400/60 bg-amber-500/10 text-amber-100'
    return 'border-white/15 bg-white/5 text-slate-300'
  }

  function getDirectionClasses(direction: NewsSignal['direction']) {
    if (direction === 'bullish') return 'border-cyan-400/40 bg-cyan-400/10 text-cyan-200'
    if (direction === 'bearish') return 'border-rose-400/40 bg-rose-500/10 text-rose-200'
    return 'border-white/15 bg-white/5 text-slate-300'
  }

  return (
    <div className="page-shell">
      <SiteHeader lang={lang} onLanguageChange={changeLanguage} active="intelligence" />

      <main className="page-content">
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <a href="/news" className="text-sm text-teal-200 hover:text-white">← {t.back}</a>
            <button onClick={refresh} disabled={loading}
              className="rounded-full border border-white/20 px-4 py-2 text-sm hover:bg-white/10 disabled:opacity-60">
              {loading ? t.refreshing : t.refresh}
            </button>
          </div>
          <h1 className="page-title">{t.pageTitle}</h1>
          <p className="page-lead">{t.pageSubtitle}</p>
          {data && <dl className="feed-summary">
            <SummaryItem label={t.generatedAt} value={formatTimestamp(generatedAt)} />
            <SummaryItem label={t.scanned} value={String(scanned)} />
            <SummaryItem label={t.cards} value={String(signals.length)} />
            <SummaryItem label={t.sources} value={sources.join(' / ') || '--'} />
          </dl>}
        </section>

        <div className="feed-tabs">
          {(Object.keys(groups) as FilterKey[]).map(item => (
            <button key={item} onClick={() => setFilter(item)} aria-pressed={filter === item}>
              {t.filters[item]} <span>{groups[item].length}</span>
            </button>
          ))}
        </div>
        <p className="mb-5 border-l-2 border-amber-300/60 pl-3 text-sm leading-6 text-amber-100/90">{t.note}</p>
        {failed && <p role="alert" className="feed-error">
          {lang === 'zh' ? '情报更新失败，请稍后刷新。' : 'Unable to refresh intelligence. Please retry.'}
        </p>}

        {!data && loading ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-8 py-20 text-center text-white/65">
            <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-white/10 border-t-cyan-300" />
            <p>{t.loading}</p>
          </div>
        ) : !data ? null : filteredSignals.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-8 py-20 text-center text-white/65">
            <p>{t.empty}</p>
          </div>
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-2">
            {filteredSignals.map(signal => (
              <article
                key={signal.id}
                className="feed-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${getLevelClasses(signal.opportunityLevel)}`}>
                      {t.levels[signal.opportunityLevel]}
                    </span>
                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${getDirectionClasses(signal.direction)}`}>
                      {t.directions[signal.direction]}
                    </span>
                  </div>
                  <div className="text-right text-xs text-slate-400">
                    <div>{signal.source}</div>
                    <div>{formatTimestamp(signal.published)}</div>
                  </div>
                </div>

                <a
                  href={signal.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 block text-xl font-bold leading-snug transition hover:text-cyan-200"
                >
                  {signal.title}
                </a>

                {signal.description ? (
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-400">
                    {signal.description}
                  </p>
                ) : null}

                <div className="mt-5 grid grid-cols-3 gap-2">
                  <SignalMetric label={t.sections.trigger} value={signal.triggerType} />
                  <SignalMetric label={lang === 'zh' ? '评分' : 'Score'} value={`${signal.score}/100`} />
                  <SignalMetric label={t.sections.window} value={t.windows[signal.timeWindow]} />
                </div>

                <div className="mt-5 space-y-4">
                  <SignalBlock title={t.sections.thesis}>{signal.thesis}</SignalBlock>
                  <SignalBlock title={t.sections.action}>{signal.actionPlan}</SignalBlock>
                  <ListBlock title={t.sections.risks} items={signal.risks} />
                  <details>
                    <summary className="cursor-pointer py-2 text-sm font-semibold text-teal-200">{t.sections.execution}</summary>
                    <BulletList items={signal.execution} />
                  </details>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {(signal.detectedAssets.length ? signal.detectedAssets : [signal.category]).map((asset) => (
                    <span
                      key={asset}
                      className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs text-white/70"
                    >
                      {asset}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return <div><dt>{label}</dt><dd>{value}</dd></div>
}

function SignalMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/5 p-2 sm:p-3">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-1 text-sm font-semibold">{value}</div>
    </div>
  )
}

function SignalBlock({ title, children }: { title: string; children: string }) {
  return (
    <section>
      <h2 className="text-sm font-semibold text-teal-100">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-300">{children}</p>
    </section>
  )
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="border-t border-white/10 pt-4">
      <h2 className="text-sm font-semibold text-rose-200">{title}</h2>
      <BulletList items={items} />
    </section>
  )
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 list-disc space-y-2 pl-4 text-sm leading-6 text-slate-300 marker:text-slate-500">
      {items.map(item => <li key={item}>{item}</li>)}
    </ul>
  )
}
