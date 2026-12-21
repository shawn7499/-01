'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import useSiteLanguage from '@/components/useSiteLanguage'
import SiteHeader from '@/components/SiteHeader'
import SupplierInquiry from './SupplierInquiry'
import TradeTabs from './TradeTabs'
import { contactEmail } from '@/lib/contact'
import { exportLines, exportSources, exportYears } from '@/lib/china-export-reference'
import { comtradeSource, exportTop50, top50Report } from '@/lib/china-export-top50'
import { categories, factorySuppliers, filters, findFactorySuppliers, industries, places, type Industry, type Place, type ProductCategory } from '@/lib/factory-suppliers'
import { exportDestinations, supplierSites, type SupplierMapSelection } from '@/lib/supplier-map-evidence'
import { hasStreetAddress } from '@/lib/supplier-street-addresses'
import PowerSupplierIcon from './PowerSupplierIcon'
import PowerSupplierMap, { supplierAddressUrl } from './PowerSupplierMap'
import styles from './PowerSupplierDirectory.module.css'

const allCities = new Set(factorySuppliers.map(supplier => supplier.place).filter(place => place !== 'unlocated')).size
const hairCount = factorySuppliers.filter(supplier => supplier.industry === 'hair').length
const checkedOn = '2026-12-11'
const pageSize = 8
const streetIds = new Set(factorySuppliers.filter(supplier => {
  const site = supplierSites[supplier.id]
  return !!supplier.streetAddress || (!!site && hasStreetAddress(site.address.zh))
    || (!supplier.addressPrecision && hasStreetAddress(supplier.address.zh))
}).map(supplier => supplier.id))
const siteCount = Object.keys(supplierSites).length
const exportCount = Object.keys(exportDestinations).length
type ContactFilter = 'all' | 'listed'
type EvidenceFilter = 'all' | 'address' | 'sites' | 'exports'
const industryOptions = Object.keys(industries) as Industry[]
const addressLabels = {
  office: { zh: '总部 / 办公地址', en: 'Head office / business address' },
  base: { zh: '生产基地', en: 'Manufacturing site' },
  public: { zh: '公开联络地址', en: 'Published contact address' },
  region: { zh: '公开区域（厂址待核）', en: 'Published area (plant address unconfirmed)' },
  name: { zh: '名称所示城市（厂址待核）', en: 'City indicated by name (plant address unconfirmed)' },
  unknown: { zh: '所在地', en: 'Location' },
}
const contactLabels = {
  sales: { zh: '销售 / 业务咨询', en: 'Sales / business inquiries' },
  service: { zh: '客服 / 技术支持', en: 'Customer / technical support' },
  general: { zh: '企业联系', en: 'Company contact' },
  disclosure: { zh: '公示联系（非销售专线）', en: 'Corporate disclosure contact' },
  unlisted: { zh: '业务联系', en: 'Business contact' },
}

export default function PowerSupplierDirectory() {
  const [lang, changeLanguage] = useSiteLanguage()
  const [query, setQuery] = useState('')
  const [industry, setIndustry] = useState<Industry | 'all'>('all')
  const [category, setCategory] = useState<ProductCategory | 'all'>('all')
  const [exportRank, setExportRank] = useState<number | null>(null)
  const [city, setCity] = useState<Place | 'all'>('all')
  const [contactFilter, setContactFilter] = useState<ContactFilter>('all')
  const [evidenceFilter, setEvidenceFilter] = useState<EvidenceFilter>('all')
  const [mapSelection, setMapSelection] = useState<SupplierMapSelection | null>(null)
  const [inquiry, setInquiry] = useState<{ supplier?: SupplierMapSelection['name'] } | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const mapHeading = useRef<HTMLHeadingElement>(null)
  const listHeading = useRef<HTMLHeadingElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const rankPanel = useRef<HTMLDetailsElement>(null)
  const zh = lang === 'zh'
  const tr = (cn: string, en: string) => zh ? cn : en
  const heading = exportTop50.find(item => item.rank === exportRank)
  const { matching, cityCounts } = useMemo(() => {
    const matching = findFactorySuppliers(query, industry, category).filter(supplier =>
      (!heading || heading.suppliers.includes(supplier.id)) &&
      (evidenceFilter !== 'address' || streetIds.has(supplier.id)) &&
      (evidenceFilter !== 'sites' || !!supplierSites[supplier.id]) &&
      (evidenceFilter !== 'exports' || !!exportDestinations[supplier.id]) &&
      (contactFilter === 'all' || !!(supplier.contact.phone || supplier.contact.email || supplier.contact.url)))
    const cityCounts = new Map<Place, number>()
    for (const supplier of matching) cityCounts.set(supplier.place, (cityCounts.get(supplier.place) || 0) + 1)
    return { matching, cityCounts }
  }, [query, industry, category, heading, contactFilter, evidenceFilter])
  const results = useMemo(() => city === 'all' ? matching : matching.filter(supplier => supplier.place === city), [matching, city])
  const pins = useMemo(() => results.flatMap(supplier => {
    const site = supplierSites[supplier.id]
    return site ? [{ name: supplier.name, place: supplier.place, site }] : []
  }), [results])
  const pageCount = Math.ceil(results.length / pageSize)
  const start = (page - 1) * pageSize
  const resultsLink = zh ? `查看 ${results.length} 家厂商` : `View ${results.length} ${results.length === 1 ? 'supplier' : 'suppliers'}`

  useEffect(() => {
    const selected = new URLSearchParams(window.location.search).get('industry')
    if (selected && Object.hasOwn(industries, selected)) setIndustry(selected as Industry)
  }, [])
  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest('input, select, textarea, dialog'))) return
      event.preventDefault()
      search.current?.focus()
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

  function reset() {
    setQuery('')
    changeIndustry('all')
    setContactFilter('all')
    setEvidenceFilter('all')
  }

  function changeQuery(value: string) {
    setQuery(value)
    changeCity('all')
  }

  function changeIndustry(value: Industry | 'all') {
    const url = new URL(window.location.href)
    if (value === 'all') url.searchParams.delete('industry')
    else url.searchParams.set('industry', value)
    window.history.replaceState(window.history.state, '', url)
    setIndustry(value)
    setCategory('all')
    setExportRank(null)
    changeCity('all')
  }

  function changeCategory(value: ProductCategory | 'all') {
    setCategory(value)
    changeCity('all')
  }

  function changeCity(value: Place | 'all') {
    setCity(value)
    setPage(1)
    setMapSelection(null)
  }

  function inspectMap(selection: SupplierMapSelection) {
    setMapSelection(selection)
    mapHeading.current?.focus({ preventScroll: true })
    mapHeading.current?.scrollIntoView({ block: 'start' })
  }

  function changePage(value: number) {
    setPage(value)
    setExpanded(null)
    listHeading.current?.focus({ preventScroll: true })
    listHeading.current?.scrollIntoView({ block: 'start' })
  }

  function showRank(rank: number) {
    reset()
    setExportRank(rank)
    mapHeading.current?.focus({ preventScroll: true })
    mapHeading.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className={styles.page}>
      <SiteHeader lang={lang} onLanguageChange={changeLanguage} active="power-suppliers" />
      <main className={styles.container}>
        <TradeTabs lang={lang} active="supply" />
        <header className={styles.hero}>
          <svg className={styles.heroArt} aria-hidden="true" viewBox="0 0 780 160" fill="none" preserveAspectRatio="none">
            <defs>
              <linearGradient id="atlas-thread" x1="0" x2="1">
                <stop stopColor="#277e91" stopOpacity="0" /><stop offset=".32" stopColor="#60dacc" />
                <stop offset=".68" stopColor="#6bb2d8" /><stop offset="1" stopColor="#436c8a" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g stroke="url(#atlas-thread)" strokeWidth=".75">
              {Array.from({ length: 32 }, (_, i) =>
                <path key={i} d={`M0 ${95 + i} C150 ${205 - i * 4},210 ${-48 + i * 5},350 ${57 + i * 2} S520 ${-25 + i * 3},662 ${48 + i * 2} Q720 ${87 + i},780 ${61 + i * 2}`} />)}
            </g>
            <path className={styles.trace} d="M0 95C150 205 210 -48 350 57S520 -25 662 48Q720 87 780 61" />
          </svg>
          <div>
            <p className={styles.kicker}><span aria-hidden="true" />{tr('免费厂商目录', 'Free supplier directory')}<i aria-hidden="true" />CN</p>
            <h1>{tr('中国制造厂商地图', 'China Manufacturing Map')}</h1>
            <div className={styles.metrics}>
              <div><strong>{factorySuppliers.length.toLocaleString('en-US')}</strong><span>{tr('收录厂商', 'Manufacturers')}</span></div>
              <div><strong>{allCities}</strong><span>{tr('已覆盖城市', 'Cities')}</span></div>
            </div>
          </div>
          <aside className={styles.assistance}>
            <p>{tr('自行联系免费，也可付费委托 Shawn 用中文向厂商询价、确认起订量和交期。',
              'Contact suppliers directly for free, or hire Shawn to ask about prices, minimum orders and lead times in Chinese.')}</p>
            <div>
              <button type="button" aria-haspopup="dialog" onClick={() => setInquiry({})}>
                {tr('委托代联 · 询价', 'Get a service quote')} <PowerSupplierIcon name="external" />
              </button>
              <a href="/listing-editor?mode=supply">{tr('企业发布 / 编辑', 'Business editor')} <PowerSupplierIcon name="external" /></a>
              <a href={'mailto:' + contactEmail}><PowerSupplierIcon name="contact" />{contactEmail}</a>
            </div>
          </aside>
        </header>

        <div className={styles.controls} role="search">
          <label htmlFor="supplier-search" className="sr-only">{tr('搜索厂商、产品或地址', 'Search company, product, or address')}</label>
          <div className={styles.searchField}>
            <PowerSupplierIcon name="search" />
            <input ref={search} id="supplier-search" type="search" value={query} maxLength={160} autoComplete="off" aria-keyshortcuts="/"
              placeholder={tr('搜索厂商、产品或地址', 'Search company, product, or address')}
              onChange={event => changeQuery(event.target.value)} />
            {query ? <button type="button" aria-label={tr('清空搜索', 'Clear search')} onClick={() => { changeQuery(''); search.current?.focus() }}><PowerSupplierIcon name="close" /></button> : <kbd aria-hidden="true">/</kbd>}
          </div>
          <label className={styles.selectLabel}>
            <PowerSupplierIcon name="catalog" />
            <span className="sr-only">{tr('按行业筛选', 'Filter by industry')}</span>
            <select value={industry} onChange={event => changeIndustry(event.target.value as Industry | 'all')}>
              <option value="all">{tr('全部行业', 'All industries')}</option>
              {industryOptions.map(key => <option key={key} value={key}>{industries[key][lang]}</option>)}
            </select>
          </label>
          <label className={styles.selectLabel}>
            <PowerSupplierIcon name="pin" />
            <span className="sr-only">{tr('选择城市', 'Select a city')}</span>
            <select value={city} onChange={event => changeCity(event.target.value as Place | 'all')}>
              <option value="all">{tr('全部城市', 'All cities')}</option>
              {Array.from(cityCounts.keys()).filter(id => id !== 'unlocated').sort((a, b) => places[a][lang].localeCompare(places[b][lang], lang)).map(id =>
                <option key={id} value={id}>{places[id][lang]}{lang === 'en' && (id === 'taizhou' || id === 'taizhouJS') ? ' · ' + places[id].region : ''} ({cityCounts.get(id)})</option>)}
              {cityCounts.has('unlocated') && <option value="unlocated">{places.unlocated[lang]} ({cityCounts.get('unlocated')})</option>}
            </select>
          </label>
          <label className={styles.contactToggle}>
            <input type="checkbox" checked={contactFilter === 'listed'} onChange={event => {
              setContactFilter(event.target.checked ? 'listed' : 'all')
              changeCity('all')
            }} aria-label={tr('仅显示有公开联络方式的厂商', 'Only show suppliers with public contact details')} />
            {tr('有联系方式', 'With contacts')}
          </label>
          <button className={styles.hairShortcut} type="button" aria-pressed={industry === 'hair'} onClick={() => {
            changeQuery('')
            changeIndustry(industry === 'hair' ? 'all' : 'hair')
          }}>
            <PowerSupplierIcon name="hair" />{tr('假发工厂', 'Wig factories')}<span>{hairCount}</span>
          </button>
          <div className={styles.evidenceFilters} role="group" aria-label={tr('按资料完整度筛选', 'Filter by available evidence')}>
            <button type="button" aria-pressed={evidenceFilter === 'address'} onClick={() => {
              setEvidenceFilter(evidenceFilter === 'address' ? 'all' : 'address')
              changeCity('all')
            }}>{tr('街道／门牌地址', 'Street address')} · {streetIds.size}</button>
            <button type="button" aria-pressed={evidenceFilter === 'sites'} onClick={() => {
              setEvidenceFilter(evidenceFilter === 'sites' ? 'all' : 'sites')
              changeCity('all')
            }}>{tr('可在地图定位', 'Mappable sites')} · {siteCount}</button>
            <button type="button" aria-pressed={evidenceFilter === 'exports'} onClick={() => {
              setEvidenceFilter(evidenceFilter === 'exports' ? 'all' : 'exports')
              changeCity('all')
            }}>{tr('有出口排名数据', 'Export data available')} · {exportCount}</button>
          </div>
          {industry !== 'all' && <div key={industry} className={styles.filters} role="group" aria-label={tr('产品与服务类别', 'Product and service categories')}>
            <button type="button" aria-pressed={category === 'all'} onClick={() => changeCategory('all')}>{tr('全部产品', 'All products')}</button>
            {filters[industry].map(key => (
              <button key={key} type="button" aria-pressed={category === key} onClick={() => changeCategory(key)}>{categories[key][lang]}</button>
            ))}
          </div>}
          {heading && <div className={styles.rankFilter}>
            <span>{tr('出口榜', 'Export rank')} #{heading.rank} · {heading[lang]}{heading.code && ` · HS ${heading.code}`}</span>
            <button className={styles.utility} type="button" onClick={reset}>{tr('取消品类筛选', 'Clear export filter')}</button>
          </div>}
        </div>

        <div className={styles.atlas}>
          <section className={styles.map} aria-labelledby="map-heading">
            <div className={styles.mapHeading}>
              <h2 id="map-heading" ref={mapHeading} tabIndex={-1}><PowerSupplierIcon name="focus" />{tr('厂商分布', 'Supplier map')}</h2>
              <a className={styles.jumpInline} href="#listing-heading">{resultsLink} <PowerSupplierIcon name="down" /></a>
              <a className={styles.rankJump} href="#top-exports" onClick={() => { if (rankPanel.current) rankPanel.current.open = true }}>{tr('出口前 50', 'Top 50 exports')}</a>
            </div>
            <PowerSupplierMap lang={lang} city={city} counts={cityCounts} selection={mapSelection} pins={pins}
              onInquire={supplier => setInquiry({ supplier })}
              onLocate={setMapSelection} onClear={() => setMapSelection(null)} onSelect={id => changeCity(city === id ? 'all' : id)} />
            <a className={styles.jump} href="#listing-heading">{resultsLink} <PowerSupplierIcon name="down" /></a>
          </section>

          <section className={styles.results} aria-labelledby="listing-heading">
            <div className={styles.resultsHeading}>
              <div>
                <h2 id="listing-heading" ref={listHeading} tabIndex={-1}>{city === 'all' ? tr('厂商目录', 'Manufacturers') : places[city][lang]}</h2>
                <p role="status" className={styles.resultCount}>{zh ? `找到 ${results.length} 家厂商` : `${results.length} found`}{pageCount > 1 && tr(` · 第 ${page}/${pageCount} 页`, ` · Page ${page}/${pageCount}`)}</p>
              </div>
              {(query || city !== 'all' || industry !== 'all' || contactFilter !== 'all' || evidenceFilter !== 'all' || heading) && <button className={styles.utility} onClick={reset} type="button">{tr('清除筛选', 'Clear filters')}</button>}
            </div>
            {results.length === 0 && <div className={styles.empty}><PowerSupplierIcon name="search" /><strong>{tr('没有匹配的厂商', 'No matching suppliers')}</strong><p>{tr('试试更短的产品名或英文缩写。', 'Try a shorter product name or abbreviation.')}</p></div>}
            <div className={styles.records}>
              {results.slice(start, start + pageSize).map(supplier => {
                const place = places[supplier.place]
                const isOpen = expanded === supplier.id
                const approximate = !!supplier.addressPrecision
                const site = supplierSites[supplier.id]
                const streetAddress = supplier.streetAddress
                const lookupAddress = streetAddress?.address.zh ?? site?.address.zh ?? (approximate ? supplier.name.zh : supplier.address.zh)
                const destination = exportDestinations[supplier.id]
                const { phone, email, url, type } = supplier.contact
                return (
                  <article className={styles.card} key={supplier.id}>
                    <div className={styles.cardMeta}>
                      {supplier.place === 'unlocated' ? <span>{place[lang]}</span> : <button type="button" className={styles.cardLocation}
                      aria-label={tr('在地图上看城市', 'View city on map') + ': ' + place[lang]}
                      onClick={() => {
                        changeCity(supplier.place)
                        mapHeading.current?.focus({ preventScroll: true })
                        mapHeading.current?.scrollIntoView({ block: 'start' })
                      }}><PowerSupplierIcon name="pin" />{place[lang]}{place.zh !== place.province && ' · ' + (zh ? place.province : place.region)}</button>}
                      <span>{industries[supplier.industry][lang]}</span>
                    </div>
                    <h3>{supplier.name[lang]}</h3>
                    {!zh && <p className={styles.legalName}><span lang="zh-CN">{supplier.name.zh}</span>{supplier.englishNameRendered && <small>English rendering, not a registered name</small>}</p>}
                    <p className={styles.about}>{supplier.about[lang]}</p>
                    <ul className={styles.products} aria-label={supplier.publicRoster ? tr('公示类别', 'Published categories') : tr('主要产品', 'Main products')}>
                      {supplier.products.map(product => <li key={product.zh}>{product[lang]}</li>)}
                    </ul>
                    <dl className={styles.details}>
                      <div>
                        <dt><PowerSupplierIcon name="pin" />{site
                          ? (hasStreetAddress(site.address.zh) ? tr('街道级点位', 'Street-level location') : tr('园区／村级点位', 'Park / village location'))
                          : streetAddress?.registration ? tr('企业登记地址（非厂址核验）', 'Registered address (not a verified plant)')
                          : streetAddress?.role === 'public' ? tr('企业公示地址（厂址待核）', 'Published company address (plant unconfirmed)')
                          : addressLabels[streetAddress?.role ?? supplier.addressType][lang]}</dt>
                        <dd>{(site?.address ?? streetAddress?.address ?? supplier.address)[lang]}
                          {!zh && streetAddress && <small lang="zh-CN" className={styles.addressFinePrint}>{streetAddress.address.zh}</small>}
                          {!site && streetAddress?.registration && <small className={styles.addressFinePrint}>
                            {tr('LEI 登记记录更新于', 'LEI record last updated')} {streetAddress.registration.updated}
                            {streetAddress.registration.status === 'lapsed' && tr(' · 未续期，到访前请确认', ' · Not renewed; confirm before visiting')}
                          </small>}
                          {site && <a href={site.source} target="_blank" rel="noreferrer">{tr('点位出处', 'Location source')} ↗</a>}
                          {!site && streetAddress && <a href={streetAddress.source} target="_blank" rel="noreferrer">{tr('街道地址出处', 'Street address source')} ↗</a>}
                        </dd>
                      </div>
                      {site && !streetAddress && !approximate && site.address.zh !== supplier.address.zh && <div>
                        <dt>{addressLabels[supplier.addressType][lang]}</dt><dd>{supplier.address[lang]}</dd>
                      </div>}
                      <div><dt><PowerSupplierIcon name="contact" />{type !== 'unlisted' && tr('免费直联 · ', 'Free direct contact · ')}{contactLabels[type][lang]}</dt><dd>
                        {phone && (phone.startsWith('400') && !zh
                          ? <span>{phone} (China hotline)</span>
                          : <a href={'tel:' + phone.replace(/[\s-]/g, '')}>{phone}</a>)}
                        {email && <a href={'mailto:' + email}>{email}</a>}
                        {url && <a href={url} target="_blank" rel="noreferrer">{tr('官方咨询渠道', 'Official inquiries')}</a>}
                        {type === 'unlisted' && <span>{tr('未核实公开业务联系方式', 'No public business contact verified')}</span>}
                      </dd></div>
                    </dl>
                    <button type="button" className={styles.outreach} aria-haspopup="dialog"
                      aria-label={tr('委托 Shawn 代联（付费）', 'Hire Shawn to contact this supplier') + ': ' + supplier.name[lang]}
                      onClick={() => setInquiry({ supplier: supplier.name })}>
                      <PowerSupplierIcon name="contact" />
                      {tr('委托 Shawn 代联', 'Ask Shawn to reach out')}
                      <span>{tr('付费', 'Paid')}</span>
                    </button>
                    {destination && <div className={styles.tradeData}>
                      <strong>{tr('该时段出口量第一', 'Top export destination')} · {destination.country[lang]}</strong>
                      <span>{destination.product[lang]} · {destination.period[lang]} · {destination.volume[lang]}</span>
                      <a href={destination.source} target="_blank" rel="noreferrer">{tr('出口统计出处', 'Export data source')} ↗</a>
                      <button type="button" onClick={() => inspectMap({ name: supplier.name, place: supplier.place, site, destination })}>{tr('显示出口连线', 'Show export link')} ↗</button>
                    </div>}
                    <div className={styles.actions}>
                      <a href={'/listing-editor?mode=supply&ref=' + encodeURIComponent(supplier.id)}>{tr('申请更正', 'Request an edit')}</a>
                      {site && <button type="button" className={styles.addressAction} onClick={() => inspectMap({ name: supplier.name, site, place: supplier.place })}>
                        {tr('地图定位', 'Locate on map')} <PowerSupplierIcon name="pin" />
                      </button>}
                      <a className={styles.addressAction} href={supplierAddressUrl(lookupAddress, supplier.place)} target="_blank" rel="noreferrer"
                        title={tr('在高德地图中搜索', 'Search on Amap')}>{streetIds.has(supplier.id) ? tr('在高德查此地址', 'Open address in Amap') : tr('在高德地图搜索', 'Search in Amap')} <PowerSupplierIcon name="external" /></a>
                      {supplier.sourceUnavailable
                        ? <span className={styles.unavailable}>{new URL(supplier.sources[0]).hostname} · {tr('来源暂不可访问', 'Source unavailable')}</span>
                        : <a href={supplier.sources[0]} target="_blank" rel="noreferrer">{supplier.publicRoster ? tr('查看原始公示', 'View public listing') : tr('查看资料来源', 'View source')} <PowerSupplierIcon name="external" /></a>}
                      {supplier.sources.length > 1 && <button type="button" aria-expanded={isOpen} aria-controls={`sources-${supplier.id}`} onClick={() => setExpanded(isOpen ? null : supplier.id)}>{tr('更多出处', 'More sources')} <PowerSupplierIcon name="chevron" /></button>}
                    </div>
                    {supplier.sources.length > 1 && <ul id={`sources-${supplier.id}`} hidden={!isOpen} className={styles.sources}>
                      {supplier.sources.slice(1).map(url => <li key={url}><a href={url} target="_blank" rel="noreferrer">{new URL(url).hostname} ↗</a></li>)}
                    </ul>}
                  </article>
                )
              })}
            </div>
            {pageCount > 1 && <nav className={styles.pagination} aria-label={tr('厂商结果分页', 'Manufacturer result pages')}>
              <button type="button" disabled={page <= 1} onClick={() => changePage(page - 1)}>{tr('上一页', 'Previous')}</button>
              <span>{start + 1}–{Math.min(start + pageSize, results.length)} / {results.length}</span>
              <button type="button" disabled={page >= pageCount} onClick={() => changePage(page + 1)}>{tr('下一页', 'Next')}</button>
            </nav>}
          </section>
        </div>
        <details id="top-exports" ref={rankPanel} className={styles.exportSummary}>
          <summary>{tr('2025 年中国出口前 50 · 按商品查看厂商', 'Top 50 China exports in 2025 · View suppliers by commodity')}</summary>
          <p>{tr('沿用报告的 2025 年美元出口额排名；不同商品的实物单位不可直接比较。厂商按公开主营产品匹配，不表示其按该 HS 编码出口。未分类或待核项不分配厂商。', 'Ranks follow the report’s 2025 export values in USD. Physical units vary by commodity. Matches use published product lines and do not certify a supplier’s customs codes. Unspecified and unverified categories have no matches.')}</p>
          <ol className={styles.rankList}>
            {exportTop50.map(item => <li key={item.rank}>
              <span className={styles.rankIndex}>{item.rank}</span>
              <span className={styles.rankName}>{item[lang]}{item.code && <small>HS {item.code}</small>}</span>
              {item.suppliers.length > 0
                ? <button type="button" aria-label={`${item[lang]} · ${tr('查看厂商', 'View suppliers')}`} onClick={() => showRank(item.rank)}>{zh ? `${item.suppliers.length} 家` : String(item.suppliers.length)} <PowerSupplierIcon name="external" /></button>
                : <span className={styles.rankPending}>{item.code === '9999' ? tr('不匹配', 'Not applicable') : tr('待核对', 'Pending')}</span>}
            </li>)}
          </ol>
          <p className={styles.exportSources}>
            <a href={top50Report} target="_blank" rel="noreferrer">{tr('2025 排名出处（报告第 109 页）', '2025 ranking source (report p. 109)')}</a>
            <a href={comtradeSource} target="_blank" rel="noreferrer">UN Comtrade</a>
          </p>
        </details>
        <details className={styles.exportSummary}>
          <summary>{tr('为什么收录这些品类？查看近三年出口数据', 'Why these industries? View three years of export data')}</summary>
          <p>{tr('选取出口额较大的代表性商品，不是完整排名。不同品类按台、吨或件统计，以下统一按出口额比较。全国数据并不代表单个厂商的出口额或接单能力。', 'These are selected high-value export lines, not a complete ranking. Products have different units, so the comparison uses value. National totals do not establish a listed supplier’s exports or order capacity.')}</p>
          <table>
            <caption>{tr('中国主要商品出口额（亿元人民币）', 'China export value by commodity (CNY 100 million)')}</caption>
            <thead><tr><th scope="col">{tr('品类', 'Commodity')}</th>{exportYears.map(year => <th key={year} scope="col">{year}</th>)}</tr></thead>
            <tbody>{exportLines.map(line => <tr key={line.en}><th scope="row">{line[lang]}</th>{line.amounts.map((amount, i) => <td key={exportYears[i]}>{amount.toLocaleString('en-US')}</td>)}</tr>)}</tbody>
          </table>
          <p className={styles.exportSources}>{exportSources.map(source => <a key={source.href} href={source.href} target="_blank" rel="noreferrer">{source[lang]}</a>)}</p>
        </details>
        <footer className={styles.footer}>
          <p>{tr('目录依据公开资料整理，不是全国全量名录或出口额排名。地址可能是总部或业务联络点，采购或到访前请核实厂址和接单能力。', 'This public directory is neither a census nor an export ranking. Listed locations may be offices. Confirm production sites and availability before purchasing or visiting.')}</p>
          <p>{tr('资料查阅日期', 'Sources reviewed')} · <time dateTime={checkedOn}>{checkedOn}</time></p>
          <p>{tr('街道地址包含企业公开登记地址，不代表生产厂址。仅公示厂区或项目坐标的记录可在站内单独定位。', 'Street results include published registration addresses, not necessarily plants. Only records with published site coordinates can be pinned.')}</p>
          <p>{tr('未标注出口国的企业没有可核对的同口径排名。连线仅表示出口目的国，不是物流路线。', 'No country is shown where comparable export rankings are unavailable. Links indicate destination countries, not shipping routes.')}</p>
        </footer>
        {inquiry && <SupplierInquiry lang={lang} supplier={inquiry.supplier} onClose={() => setInquiry(null)} />}
      </main>
    </div>
  )
}
