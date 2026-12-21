'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef, useState } from 'react'
import { contactEmail } from '@/lib/contact'
import { deadlinePassed, findNotices, type Notice, type Snapshot } from '@/lib/demand/model'
import type { RegionPoint } from './DemandMap'
import { streetSearch } from '@/lib/trade/streets'
import DemandSubmission from './DemandSubmission'
import SiteHeader from './SiteHeader'
import TradeTabs from './TradeTabs'
import useSiteLanguage from './useSiteLanguage'
import styles from './Trade.module.css'

const DemandMap = dynamic(() => import('./DemandMap'), { ssr: false, loading: () => <div className={styles.mapStage} /> })
const perPage = 12
const regionKey = (n: Notice) => n.streetPoint ? 'street:' + n.streetPoint.join(',') : n.point ? n.country + ':' + n.point.join(',') : ''
type Feed = { sources: Snapshot[]; community: Notice[] }

export default function DemandBoard() {
  const [lang, setLang] = useSiteLanguage()
  const [feed, setFeed] = useState<Feed>()
  const [failed, setFailed] = useState(false)
  const [reload, setReload] = useState(0)
  const [post, setPost] = useState(false)
  const [country, setCountry] = useState('all')
  const [kind, setKind] = useState<Notice['kind'] | 'all'>('all')
  const [region, setRegion] = useState('')
  const [target, setTarget] = useState<RegionPoint>()
  const [query, setQuery] = useState('')
  const [closed, setClosed] = useState(false)
  const [hasAddress, setHasAddress] = useState(false)
  const [page, setPage] = useState(1)
  const [now, setNow] = useState(0)
  const list = useRef<HTMLHeadingElement>(null)
  const mapPanel = useRef<HTMLElement>(null)
  const zh = lang === 'zh'
  const tr = (cn: string, en: string) => zh ? cn : en

  useEffect(() => {
    if (new URLSearchParams(location.search).get('post') === '1') setPost(true)
  }, [])
  useEffect(() => {
    const controller = new AbortController()
    let busy = false
    async function load() {
      if (busy) return
      busy = true
      try {
        const response = await fetch('/api/demand', { signal: controller.signal })
        if (!response.ok) throw new Error('feed unavailable')
        const data = await response.json() as Feed
        if (controller.signal.aborted) return
        setFeed(data)
        setFailed(false)
        setNow(Date.now())
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      } finally { busy = false }
    }
    void load()
    const timer = window.setInterval(() => { if (!document.hidden) void load() }, 300_000)
    return () => { controller.abort(); clearInterval(timer) }
  }, [reload])

  const matches = useMemo(() => {
    if (!feed) return []
    const notices = [...feed.sources.flatMap(s => s.notices), ...feed.community].filter(n =>
      (country === 'all' || n.country === country) && (kind === 'all' || n.kind === kind) &&
      (closed || !deadlinePassed(n.deadline, now)) && (!hasAddress || !!n.address)
    ).sort((a, b) => Date.parse(b.posted) - Date.parse(a.posted))
    return findNotices(notices, query)
  }, [feed, query, country, kind, closed, hasAddress, now])

  const points = useMemo(() => {
    const groups = new Map<string, RegionPoint>()
    for (const notice of matches) {
      const position = notice.streetPoint || notice.point
      if (!position) continue
      const key = regionKey(notice)
      const group = groups.get(key)
      if (group) group.count++
      else groups.set(key, { key, label: notice.streetPoint ? notice.address || notice.title : notice.country === 'US' ? notice.region : (notice.city || notice.region),
        position, count: 1, country: notice.country, street: !!notice.streetPoint })
    }
    return Array.from(groups.values())
  }, [matches])

  const filtered = region ? matches.filter(n => regionKey(n) === region) : matches
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const current = Math.min(page, totalPages)
  const selectedRegion = points.find(point => point.key === region)?.label
  const countries = Array.from(new Set(['CN', 'US', ...(feed?.community.map(item => item.country) || [])]))
  const countryName = new Intl.DisplayNames([zh ? 'zh-CN' : 'en'], { type: 'region' })
  const kindNames = { government: tr('政府公告', 'Government'), business: tr('企业需求', 'Business'), personal: tr('个人需求', 'Individual') }
  const date = (value: string) => value.length === 10 ? value : new Date(value).toLocaleString(zh ? 'zh-CN' : 'en-US', {
    dateStyle: 'medium', timeStyle: 'short', timeZoneName: undefined,
  })
  function resetRegion() { setPage(1); setRegion(''); setTarget(undefined) }
  function jump(value: number) {
    setPage(value)
    list.current?.focus({ preventScroll: true })
    list.current?.scrollIntoView({ block: 'start' })
  }

  return <div className={styles.page}>
    <SiteHeader lang={lang} onLanguageChange={setLang} active="power-suppliers" />
    <main className={styles.main}>
      <TradeTabs lang={lang} active="demand" />
      <header className={styles.boardHero}>
        <div>
          <div className="section-kicker">{tr('全球供需地图 / 需求', 'Global trade map / Demand')}</div>
          <h1>{tr('采购需求地图', 'Procurement map')}</h1>
          <p>{tr('查找中国河南与美国联邦公开招标。企业和个人也可以提交需求，审核后展示。',
            'Browse public tenders from Henan, China and U.S. federal agencies. Businesses and individuals can also submit buying requests for review.')}</p>
        </div>
        <div className={styles.actions}>
          <button type="button" onClick={() => setPost(v => !v)} className={styles.primary}
            aria-expanded={post} aria-controls="demand-form">{post ? tr('收起表单', 'Hide form') : tr('提交采购需求', 'Submit a request')}</button>
          <a className={styles.secondary} href="/listing-editor?mode=demand">{tr('企业发布 / 编辑', 'Business editor')} ↗</a>
          <a className={styles.secondary} href="/trade">{tr('切到供应页', 'Find suppliers')} ↗</a>
        </div>
      </header>
      <div id="demand-form" hidden={!post}><DemandSubmission lang={lang} /></div>
      <div className={styles.sourceRow}>
        {[
          { country: 'CN', title: tr('中国 · 河南政府采购网', 'China · Henan Government Procurement'), url: 'https://zfcg.henan.gov.cn/henan/' },
          { country: 'US', title: tr('美国 · SAM.gov 联邦招标', 'United States · SAM.gov Federal'), url: 'https://sam.gov/opportunities' },
        ].map(item => {
          const source = feed?.sources.find(s => s.country === item.country)
          const updated = source?.published || source?.updated
          const stale = source?.updated && now - Date.parse(source.updated) > (item.country === 'CN' ? 4 : 40) * 3600_000
          return <div key={item.country} className={styles.source}>
            <a href={item.url} target="_blank" rel="noreferrer">{item.title} ↗</a>
            <span>{source?.notices.length ?? 0} {tr('条', 'notices')} · {updated ? date(updated) : tr('尚无快照', 'No snapshot yet')}
              {stale && tr(' · 当前为较早快照', ' · Older snapshot')}
              {source?.partial && updated && tr(' · 部分来源', ' · Partial')}</span>
          </div>
        })}
      </div>
      <div className={styles.filters} role="search">
        <label>{tr('按产品、采购方或地区搜索', 'Search product, buyer or region')}
          <input type="search" value={query} maxLength={100} onChange={event => { setQuery(event.target.value); resetRegion() }}
            placeholder={tr('例如：配电设备、河南、water', 'e.g. power equipment, Henan, water')} />
        </label>
        <label>{tr('国家', 'Country')}
          <select aria-label={tr('国家', 'Country')} value={country} onChange={event => { setCountry(event.target.value); resetRegion() }}>
            <option value="all">{tr('全部国家', 'All countries')}</option>
            {countries.map(code => <option value={code} key={code}>{countryName.of(code) || code}</option>)}
          </select>
        </label>
        <label>{tr('需求类型', 'Request type')}
          <select aria-label={tr('需求类型', 'Request type')} value={kind} onChange={event => { setKind(event.target.value as typeof kind); resetRegion() }}>
            <option value="all">{tr('全部类型', 'All types')}</option>
            {Object.entries(kindNames).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
          </select>
        </label>
        <div>
          <label className={styles.checkbox}><input type="checkbox" checked={hasAddress} onChange={event => { setHasAddress(event.target.checked); resetRegion() }} />
            {tr('有公开街道地址', 'With published address')}</label>
          <label className={styles.checkbox}><input type="checkbox" checked={closed} onChange={event => { setClosed(event.target.checked); resetRegion() }} />
            {tr('显示已截止', 'Include past deadlines')}</label>
        </div>
      </div>
      {failed && <p role="alert" className={styles.warning}>{tr('无法读取最新快照。', 'Unable to load the latest snapshot.')} <button onClick={() => setReload(value => value + 1)}>{tr('重试', 'Retry')}</button></p>}
      <div className={styles.board}>
        <section ref={mapPanel} className={styles.mapPanel} aria-label={tr('需求地图', 'Demand map')}>
          <DemandMap points={points} selected={region} country={country} lang={lang} target={target}
            title={tr('需求分布', 'Demand map')} jumpTo={{ id: 'demand-results', label: tr('查看公告', 'View notices') }}
            select={key => {
              setRegion(prev => prev === key ? '' : key)
              jump(1)
            }} />
          <p className={styles.mapLegend}>
            {tr('小实心点为已匹配的街道地址（不代表建筑入口）。数字为采购人地区或履约州聚合。未匹配坐标的公开街道地址仍可单独查询。',
              'Small solid dots are matched street addresses, not building entrances. Numbered dots are buyer areas or performance states. Published addresses without a point can still be opened in an address search.')}
          </p>
        </section>
        <section className={styles.list} aria-labelledby="demand-results">
          <div className={styles.listHead}>
            <h2 id="demand-results" ref={list} tabIndex={-1}>{selectedRegion || tr('采购公告', 'Procurement notices')}</h2>
            <p aria-live="polite">{filtered.length} {tr('条结果', 'results')}</p>
            {points.length > 0 && <select aria-label={tr('按地图地区筛选', 'Filter by map region')} value={region}
              onChange={event => { setRegion(event.target.value); setPage(1) }}>
              <option value="">{tr('全部地区', 'All regions')}</option>
              {points.map(point => <option key={point.key} value={point.key}>{point.label} · {point.count}</option>)}
            </select>}
            {region && <button onClick={resetRegion}>{tr('清除地区筛选', 'Clear region')}</button>}
          </div>
          {!feed && !failed ? <p className={styles.empty} role="status">{tr('正在读取公开公告…', 'Loading public notices…')}</p>
            : !filtered.length && <p className={styles.empty}>{tr('暂无匹配公告，可调整筛选或提交采购需求。', 'No matching notices. Adjust the filters or submit a buying request.')}</p>}
          <div className={styles.noticeGrid}>{filtered.slice((current - 1) * perPage, current * perPage).map(notice =>
            <article className={styles.notice} key={notice.id}>
              <div className={styles.noticeMeta}><span>{countryName.of(notice.country)} / {kindNames[notice.kind]}</span>
                <time dateTime={notice.posted}>{date(notice.posted)}</time></div>
              <h3 lang={notice.kind === 'government' ? (notice.country === 'CN' ? 'zh-CN' : 'en') : undefined}>{notice.title}</h3>
              {notice.buyer && <p>{notice.buyer}</p>}
              {notice.company && <p>{notice.company}{notice.contactName ? ' · ' + notice.contactName : ''}</p>}
              {notice.summary && <p>{notice.summary}</p>}
              <p>{[notice.city, notice.region].filter(Boolean).join(', ') || tr('地区未注明', 'Location not specified')}
                {notice.address && ' · ' + (notice.area === 'buyer' ? tr('采购人地址：', 'Buyer address: ') : tr('履约／交付地址：', 'Performance / delivery address: ')) + notice.address}
                {notice.zip && ' ' + notice.zip}</p>
              <p>{notice.deadline ? tr('截止：', 'Deadline: ') + date(notice.deadline) : tr('截止及资格以原文为准', 'Check original for deadline and eligibility')}
                {deadlinePassed(notice.deadline, now) && tr('（已过所列日期）', ' (listed date passed)')}
                {notice.amount && ' · ' + tr('预算：', 'Listed budget: ') + notice.amount}</p>
              <div className={styles.noticeActions}>
                {notice.url ? <a target="_blank" rel="noreferrer" href={notice.url}>{tr('查看官方原文', 'Read official notice')} ↗</a>
                  : <a href={'mailto:' + (notice.businessEmail || contactEmail) + '?subject=' + encodeURIComponent(notice.title)}>
                    {notice.businessEmail || tr('联系 Shawn 询问该需求', 'Ask Shawn about this request')}</a>}
                {notice.businessPhone && <a href={'tel:' + notice.businessPhone.replace(/[^+\d]/g, '')}>{notice.businessPhone}</a>}
                {notice.address && <a href={streetSearch(notice.country === 'CN' ?
                  (notice.city && !notice.address.includes(notice.city) ? notice.city + notice.address : notice.address) :
                  [notice.address, notice.city, notice.region, notice.zip, countryName.of(notice.country)].filter(Boolean).join(', '), notice.country)}
                  target="_blank" rel="noreferrer">{tr('在地图查询地址', 'Search street address')} ↗</a>}
                {notice.streetPoint && <button type="button" onClick={() => {
                  setTarget({ key: regionKey(notice), label: notice.title, position: notice.streetPoint!, street: true, country: notice.country, count: 1 })
                  mapPanel.current?.scrollIntoView({ block: 'start' })
                }}>{tr('站内街道定位', 'Zoom to street')}</button>}
                {notice.locationSource && <a href={notice.locationSource} target="_blank" rel="noreferrer">{tr('坐标出处', 'Location source')} ↗</a>}
                {notice.company && <a href={'/listing-editor?mode=demand&ref=' + encodeURIComponent(notice.id.replace(/^community-/, ''))}>
                  {tr('申请更正', 'Request an edit')}</a>}
              </div>
            </article>)}</div>
          {totalPages > 1 && <nav className={styles.pager} aria-label={tr('公告分页', 'Notices pagination')}>
            <button onClick={() => jump(current - 1)} disabled={current === 1}>{tr('上一页', 'Previous')}</button>
            <span>{current} / {totalPages}</span>
            <button onClick={() => jump(current + 1)} disabled={current === totalPages}>{tr('下一页', 'Next')}</button>
          </nav>}
        </section>
      </div>
      <p className={styles.mapLegend}>{tr('本站展示近期公开公告的部分索引，不负责招标。公告更新、投标资格和截止时间以原发布方为准。',
        'This is a partial index of recent public notices, not a bidding service. Check amendments, eligibility and deadlines with the issuer.')}</p>
    </main>
  </div>
}
