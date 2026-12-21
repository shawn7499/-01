'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef, useState } from 'react'
import { usManufacturers } from '@/lib/trade/us-manufacturers'
import { pointFrom, type SupplyListing } from '@/lib/trade/listings'
import placeAnchors from '@/scripts/demand/places.json'
import { streetSearch } from '@/lib/trade/streets'
import SiteHeader from './SiteHeader'
import TradeTabs from './TradeTabs'
import useSiteLanguage from './useSiteLanguage'
import type { RegionPoint } from './DemandMap'
import styles from './Trade.module.css'

const SupplyMap = dynamic(() => import('./DemandMap'), { ssr: false, loading: () => <div className={styles.mapStage} /> })
const anchors: Record<string, Record<string, number[]>> = placeAnchors
const keyFor = (supplier: SupplyListing) => supplier.streetPoint ? supplier.id : supplier.country + ':' + supplier.region

export default function InternationalSuppliers() {
  const [lang, setLang] = useSiteLanguage()
  const [suppliers, setSuppliers] = useState(usManufacturers)
  const [country, setCountry] = useState('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState('')
  const [target, setTarget] = useState<RegionPoint>()
  const [streetOnly, setStreetOnly] = useState(false)
  const map = useRef<HTMLElement>(null)
  const results = useRef<HTMLHeadingElement>(null)
  const tr = (cn: string, en: string) => lang === 'zh' ? cn : en
  const names = new Intl.DisplayNames([lang === 'zh' ? 'zh-CN' : 'en'], { type: 'region' })

  useEffect(() => {
    const controller = new AbortController()
    void fetch('/api/suppliers', { signal: controller.signal }).then(response => {
      if (!response.ok) return null
      return response.json()
    }).then(data => {
      if (Array.isArray(data?.suppliers)) setSuppliers(data.suppliers)
    }).catch(() => { /* The verified U.S. directory remains available offline. */ })
    return () => controller.abort()
  }, [])

  const matches = useMemo(() => {
    const terms = query.normalize('NFKC').toLowerCase().split(/[\s，,]+/).filter(Boolean)
    return suppliers.filter(row => (
      (country === 'all' || row.country === country) && (!streetOnly || !!row.streetPoint) &&
      terms.every(word => [row.company, row.nameZh, row.city, row.region, row.address, ...row.products]
        .join(' ').normalize('NFKC').toLowerCase().includes(word))
    ))
  }, [suppliers, query, country, streetOnly])

  const points = useMemo(() => {
    const groups = new Map<string, RegionPoint>()
    for (const row of matches) {
      const position = row.streetPoint || pointFrom(anchors[row.country]?.[row.region])
      if (!position) continue
      const key = keyFor(row)
      const previous = groups.get(key)
      if (previous) previous.count++
      else groups.set(key, { key, position, label: row.streetPoint ? row.address : row.region, count: 1,
        country: row.country, street: !!row.streetPoint })
    }
    return [...Array.from(groups.values())]
  }, [matches])
  const shown = selected ? matches.filter(row => keyFor(row) === selected) : matches
  function reset() { setSelected(''); setTarget(undefined) }
  function locate(row: SupplyListing) {
    if (!row.streetPoint) return
    setSelected(row.id)
    setTarget({ key: row.id, label: row.company, country: row.country, count: 1, street: true, position: row.streetPoint })
    map.current?.scrollIntoView({ block: 'start' })
  }

  return <div className={styles.page}>
    <SiteHeader active="power-suppliers" lang={lang} onLanguageChange={setLang} />
    <main className={styles.main}>
      <TradeTabs lang={lang} active="intl" />
      <header className={styles.boardHero}>
        <div>
          <p className="section-kicker">{tr('供应目录 / 国际', 'Supplier directory / International')}</p>
          <h1>{tr('美国工厂与国际供应商', 'U.S. & international manufacturers')}</h1>
          <p>{tr('查看美国制造基地和审核通过的企业目录。公开厂址、产品和商务联系方式可免费查看。',
            'Browse U.S. manufacturing sites and reviewed company listings. Published factory addresses, products and business contacts are free to view.')}</p>
        </div>
        <a className={styles.primary} href="/listing-editor?mode=supply">{tr('企业添加 / 编辑供应', 'Add or edit a supplier listing')} ↗</a>
      </header>
      <div className={styles.filters} role="search">
        <label>{tr('搜索企业、产品、城市或街道', 'Search company, product, city or street')}
          <input type="search" value={query} maxLength={120} onChange={event => { setQuery(event.target.value); reset() }}
            placeholder={tr('例如：配电、Waterloo、Donald St', 'e.g. electrical, Waterloo, Donald St')} />
        </label>
        <label>{tr('国家', 'Country')}
          <select aria-label={tr('国家', 'Country')} value={country} onChange={event => { setCountry(event.target.value); reset() }}>
            <option value="all">{tr('全部国家', 'All countries')}</option>
            {Array.from(new Set(suppliers.map(row => row.country))).map(code =>
              <option key={code} value={code}>{names.of(code) || code}</option>)}
          </select>
        </label>
        <label className={styles.checkbox}><input type="checkbox" checked={streetOnly}
          onChange={event => { setStreetOnly(event.target.checked); reset() }} />{tr('仅显示可街道定位', 'Street pin available')}</label>
      </div>
      <div className={styles.board}>
        <section className={styles.mapPanel} ref={map}>
          <SupplyMap lang={lang} country={country === 'all' && suppliers.every(row => row.country === 'US') ? 'US' : country}
            points={points} selected={selected} target={target} title={tr('厂商分布', 'Supplier map')}
            jumpTo={{ id: 'intl-list', label: tr('查看厂商', 'View suppliers') }}
            select={key => { setSelected(prev => key === prev ? '' : key); results.current?.scrollIntoView({ block: 'start' }) }} />
          <p className={styles.mapLegend}>{tr('小实心点来自公开坐标资料；数字是州或地区聚合。地图点位不代表对外接单、门户或访客入口。',
            'Small solid dots use published location evidence. Numbered dots group listings by state or area. Coordinates do not establish order availability or a visitor entrance.')}</p>
        </section>
        <section aria-labelledby="intl-list">
          <div className={styles.listHead}>
            <h2 id="intl-list" ref={results} tabIndex={-1}>{tr('企业目录', 'Manufacturers')}</h2>
            <p aria-live="polite">{shown.length} {tr('处厂商记录', 'supplier sites')}</p>
            {selected && <button type="button" onClick={reset}>{tr('清除地图筛选', 'Clear map filter')}</button>}
          </div>
          {!shown.length && <p className={styles.empty}>{tr('没有匹配的厂商。', 'No matching suppliers.')}</p>}
          <div className={styles.noticeGrid}>
            {shown.map(row => <article className={styles.notice} key={row.id}>
              <div className={styles.noticeMeta}>
                <span>{names.of(row.country)} · {[row.city, row.region].filter(Boolean).join(', ')}</span>
                <span>{row.reviewed ? tr('企业提交', 'Company-submitted') : tr('公开厂址', 'Published site')}</span>
              </div>
              <h3>{lang === 'zh' && row.nameZh ? row.nameZh : row.company}</h3>
              {lang === 'zh' && row.nameZh && <p lang="en">{row.company}</p>}
              <p>{row.products.join(' · ')}</p>
              <p>{row.siteKind && {
                plant: tr('生产基地：', 'Manufacturing site: '), warehouse: tr('仓库 / 发货点：', 'Warehouse: '),
                office: tr('办公室：', 'Business office: '),
              }[row.siteKind]}{row.address || tr('街道地址未公开', 'Street address not public')}</p>
              {row.contactName && <p>{tr('业务负责人：', 'Business contact: ')}{row.contactName}</p>}
              <div className={styles.noticeActions}>
                {row.businessEmail && <a href={'mailto:' + row.businessEmail}>{row.businessEmail}</a>}
                {row.businessPhone && <a href={'tel:' + row.businessPhone.replace(/[^+\d]/g, '')}>{row.businessPhone}</a>}
                {row.website && <a href={row.website} target="_blank" rel="noreferrer">{tr('企业联系渠道', 'Company contact')} ↗</a>}
                {row.source && <a href={row.source} target="_blank" rel="noreferrer">{tr('资料出处', 'Source')} ↗</a>}
                {row.locationSource && <a href={row.locationSource} target="_blank" rel="noreferrer">{tr('点位出处', 'Location source')} ↗</a>}
                {row.address && <a href={streetSearch(row.address, row.country)} target="_blank" rel="noreferrer">{tr('查询街道地址', 'Search address')} ↗</a>}
                {row.streetPoint && <button type="button" onClick={() => locate(row)}>{tr('站内街道定位', 'Zoom to street')}</button>}
                <a href={'/listing-editor?mode=supply&ref=' + encodeURIComponent(row.id.replace(/^business-/, ''))}>{tr('申请更正', 'Request an edit')}</a>
              </div>
            </article>)}
          </div>
          <p className={styles.mapLegend}>{tr('本页是初始样本及审核目录，不是美国全部工厂。请通过企业官方渠道确认厂址、在产产品和接单条件。',
            'This is a starter directory and reviewed listings, not a census of U.S. factories. Confirm the address, production and ordering terms directly with the company.')}</p>
        </section>
      </div>
    </main>
  </div>
}
