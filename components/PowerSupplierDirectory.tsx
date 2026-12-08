'use client'

import { useEffect, useState } from 'react'
import SiteHeader from '@/components/SiteHeader'
import { checkedOn, equipment, findPowerSuppliers, places, powerSuppliers, type DirectoryLanguage, type Equipment, type Place } from '@/lib/power-suppliers'
import styles from './PowerSupplierDirectory.module.css'

const allCities = Array.from(new Set(powerSuppliers.map(supplier => supplier.place)))
const mapSource = 'https://bzdt.ch.mnr.gov.cn/browse.html?picId=4o28b0625501ad13015501ad2bfc2187'
const categories = Object.entries(equipment) as [Equipment, (typeof equipment)[Equipment]][]
const addressLabels = {
  office: { zh: '总部 / 办公地址', en: 'Head office / business address' },
  base: { zh: '生产基地', en: 'Manufacturing site' },
  public: { zh: '公开联络地址', en: 'Published contact address' },
}
const contactLabels = {
  sales: { zh: '销售 / 业务咨询', en: 'Sales / business inquiries' },
  service: { zh: '客服 / 技术支持', en: 'Customer / technical support' },
  general: { zh: '企业联系', en: 'Company contact' },
  disclosure: { zh: '公示联系（非销售专线）', en: 'Corporate disclosure contact' },
}

export default function PowerSupplierDirectory() {
  const [lang, setLang] = useState<DirectoryLanguage>('zh')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Equipment | 'all'>('all')
  const [city, setCity] = useState<Place | 'all'>('all')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [limit, setLimit] = useState(8)
  const zh = lang === 'zh'
  const tr = (cn: string, en: string) => zh ? cn : en
  const matching = findPowerSuppliers(query, category, 'all')
  const results = city === 'all' ? matching : matching.filter(supplier => supplier.place === city)
  const cityCounts = new Map<Place, number>()
  for (const supplier of matching) cityCounts.set(supplier.place, (cityCounts.get(supplier.place) || 0) + 1)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('wick-language')
      if (saved === 'zh' || saved === 'en') setLang(saved)
      else if (!navigator.language.toLowerCase().startsWith('zh')) setLang('en')
    } catch { /* Directory remains usable without browser storage. */ }
  }, [])
  useEffect(() => { document.documentElement.lang = zh ? 'zh-CN' : 'en' }, [zh])

  function changeLanguage(next: DirectoryLanguage) {
    setLang(next)
    try { localStorage.setItem('wick-language', next) } catch { /* Optional preference. */ }
  }

  function reset() {
    setQuery('')
    setCategory('all')
    setCity('all')
    setLimit(8)
  }

  return (
    <div className={styles.page}>
      <SiteHeader lang={lang} onLanguageChange={changeLanguage} active="power-suppliers" />
      <main className={styles.container}>
        <header className={styles.hero}>
          <div>
            <h1>{tr('中国电力设备厂商地图', 'China Power Equipment Map')}</h1>
            <p>{tr('按产品和城市寻找制造商，查看公开资料，直接联系工厂。', 'Find Chinese manufacturers by product and city, then contact them directly.')}</p>
          </div>
          <div className={styles.metrics}>
            <div><strong>{powerSuppliers.length}</strong><span>{tr('已收录厂商', 'Manufacturers')}</span></div>
            <div><strong>{allCities.length}</strong><span>{tr('已覆盖城市', 'Cities')}</span></div>
          </div>
        </header>

        <div className={styles.controls}>
          <label htmlFor="supplier-search">{tr('搜索厂商、产品或城市', 'Search company, product, or city')}</label>
          <input id="supplier-search" type="search" value={query} maxLength={160} autoComplete="off"
            placeholder={tr('试试：变压器、GIS、许继电气', 'Try: transformers, GIS, or XJ Electric')}
            onChange={event => { setQuery(event.target.value); setCity('all'); setLimit(8) }} />
          <div className={styles.filters} aria-label={tr('设备类别', 'Equipment categories')}>
            <button type="button" aria-pressed={category === 'all'} onClick={() => { setCategory('all'); setCity('all'); setLimit(8) }}>{tr('全部', 'All equipment')}</button>
            {categories.map(([key, label]) => (
              <button key={key} type="button" aria-pressed={category === key} onClick={() => { setCategory(key); setCity('all'); setLimit(8) }}>{label[lang]}</button>
            ))}
          </div>
        </div>

        <div className={styles.split}>
          <section className={styles.map} aria-labelledby="map-heading">
            <div className={styles.mapHeading}>
              <h2 id="map-heading">{tr('按城市浏览', 'Browse by city')}</h2>
              <label className={styles.selectLabel}>
                <span className="sr-only">{tr('选择城市', 'Select a city')}</span>
                <select value={city} onChange={event => { setCity(event.target.value as Place | 'all'); setLimit(8) }}>
                  <option value="all">{tr('全部城市', 'All cities')}</option>
                  {Array.from(cityCounts.keys()).sort((a, b) => places[a][lang].localeCompare(places[b][lang], lang)).map(id =>
                    <option key={id} value={id}>{places[id][lang]} ({cityCounts.get(id)})</option>)}
                </select>
              </label>
            </div>
            <div className={styles.mapCanvas}>
              {/* Display the sourced map without altering its boundary or map data. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/china-standard-map.jpg" width={220} height={220} alt={tr('自然资源部中国标准地图', 'China standard map from the Ministry of Natural Resources')} />
              {Array.from(cityCounts, ([id, count]) => {
                const point = places[id]
                return (
                  <button key={id} type="button" aria-pressed={city === id}
                    title={point[lang] + ' · ' + count}
                    aria-label={zh ? point.zh + '，' + count + ' 家厂商' : point.en + ', ' + count + ' manufacturers'}
                    style={{ left: point.x + '%', top: point.y + '%' }}
                    onClick={() => { setCity(city === id ? 'all' : id); setLimit(8) }}>
                    {count > 1 ? count : <span aria-hidden="true" />}
                  </button>
                )
              })}
            </div>
            <div className={styles.mapCaption}>
              <span>{tr('点位为城市示意，具体联络地址见厂商卡片。', 'Markers are approximate city locations. See the directory for business addresses.')}</span>
              <a href={mapSource} target="_blank" rel="noreferrer">{tr('自然资源部标准地图', 'MNR standard map')} · GS(2023)2767</a>
            </div>
          </section>

          <section className={styles.results} aria-labelledby="listing-heading">
            <div className={styles.resultsHeading}>
              <div>
                <h2 id="listing-heading">{city === 'all' ? tr('厂商目录', 'Manufacturer directory') : places[city][lang]}</h2>
                <p role="status">{zh ? `找到 ${results.length} 家厂商` : `${results.length} manufacturers found`}</p>
              </div>
              {(query || city !== 'all' || category !== 'all') && <button className={styles.utility} onClick={reset} type="button">{tr('清除筛选', 'Clear filters')}</button>}
            </div>
            {results.length === 0 && <p className={styles.empty}>{tr('暂无匹配记录，试试更短的产品名或英文缩写。', 'No matches yet. Try a shorter product name or an abbreviation.')}</p>}
            <div className={styles.records}>
              {results.slice(0, limit).map(supplier => {
                const place = places[supplier.place]
                const isOpen = expanded === supplier.id
                const { phone, email, type } = supplier.contact
                return (
                  <article className={styles.card} key={supplier.id}>
                    <div className={styles.cardLocation}>
                      {zh ? place.province : place.region}{place.zh !== place.province && ' / ' + place[lang]}
                    </div>
                    <h3>{supplier.name[lang]}</h3>
                    <p className={styles.about}>{supplier.about[lang]}</p>
                    <ul className={styles.products} aria-label={tr('主要产品', 'Main products')}>
                      {supplier.products.map(product => <li key={product.en}>{product[lang]}</li>)}
                    </ul>
                    <dl className={styles.details}>
                      <div><dt>{addressLabels[supplier.addressType][lang]}</dt><dd>{supplier.address[lang]}</dd></div>
                      <div><dt>{contactLabels[type][lang]}</dt><dd>
                        {phone && (phone.startsWith('400') && !zh
                          ? <span>{phone} (China hotline)</span>
                          : <a href={'tel:' + phone.replace(/[\s-]/g, '')}>{phone}</a>)}
                        {email && <a href={'mailto:' + email}>{email}</a>}
                      </dd></div>
                    </dl>
                    <div className={styles.actions}>
                      <a href={supplier.sources[0]} target="_blank" rel="noreferrer">{tr('联系与出处', 'Contact & source')} <span aria-hidden="true">↗</span></a>
                      {supplier.sources.length > 1 && <button type="button" aria-expanded={isOpen} aria-controls={`sources-${supplier.id}`} onClick={() => setExpanded(isOpen ? null : supplier.id)}>{tr('更多出处', 'More sources')}</button>}
                    </div>
                    {supplier.sources.length > 1 && <ul id={`sources-${supplier.id}`} hidden={!isOpen} className={styles.sources}>
                      {supplier.sources.slice(1).map(url => <li key={url}><a href={url} target="_blank" rel="noreferrer">{new URL(url).hostname} ↗</a></li>)}
                    </ul>}
                  </article>
                )
              })}
            </div>
            {limit < results.length && <button type="button" className={styles.more} onClick={() => setLimit(n => n + 8)}>{tr('显示更多厂商', 'Show more manufacturers')} <span>{Math.min(limit, results.length)}/{results.length}</span></button>}
          </section>
        </div>
        <footer className={styles.footer}>
          <p>{tr('这是按公开资料整理的首批目录。联系方式与办公地点可能变更，采购或到访前请向厂商确认。', 'This initial directory uses public sources. Confirm contact details and the production location with each supplier before purchasing or visiting.')}</p>
          <p>{tr('资料查阅日期', 'Sources reviewed')} · <time dateTime={checkedOn}>{checkedOn}</time></p>
        </footer>
      </main>
    </div>
  )
}
