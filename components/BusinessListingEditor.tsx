'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { contactEmail } from '@/lib/contact'
import { publicURL } from '@/lib/trade/listings'
import type { SupplyListing } from '@/lib/trade/listings'
import type { Notice } from '@/lib/demand/model'
import SiteHeader from './SiteHeader'
import TradeTabs from './TradeTabs'
import useSiteLanguage from './useSiteLanguage'
import styles from './Trade.module.css'

const initial = {
  company: '', country: 'CN', region: '', city: '', address: '', siteKind: 'plant',
  website: '', mapReference: '', products: [''], title: '', requirements: '', deadline: '',
  contactName: '', businessEmail: '', businessPhone: '', reviewEmail: '',
  publishAddress: false, publishContact: false, authority: false,
}

type Draft = typeof initial
type Mode = 'supply' | 'demand'

export default function BusinessListingEditor() {
  const [lang, setLang] = useSiteLanguage()
  const [mode, setMode] = useState<Mode>('supply')
  const [refId, setRefId] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [draft, setDraft] = useState<Draft>(initial)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [packet, setPacket] = useState('')
  const touched = useRef(false)
  const tr = (cn: string, en: string) => lang === 'zh' ? cn : en
  const supply = mode === 'supply'
  const storage = 'wick-business-listing:' + mode + ':' + (refId || 'new')

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const current = params.get('mode') === 'demand' ? 'demand' : 'supply'
    const listing = (params.get('ref') || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80)
    setMode(current)
    setRefId(listing)
    const controller = new AbortController()
    let saved = false
    try {
      const raw = localStorage.getItem('wick-business-listing:' + current + ':' + (listing || 'new'))
      if (raw) {
        const cached = JSON.parse(raw)
        setDraft({ ...initial, ...cached, reviewEmail: '', authority: false,
          products: Array.isArray(cached.products) ? cached.products.filter((x: unknown) => typeof x === 'string').slice(0, 15) : [''] })
        saved = true
      }
    } catch { /* New blank draft if browser storage is unavailable. */ }
    if (listing && !saved) {
      const endpoint = current === 'supply' ? '/api/suppliers' : '/api/demand'
      void fetch(endpoint, { signal: controller.signal }).then(res => res.ok ? res.json() : null).then(data => {
        if (touched.current || controller.signal.aborted) return
        if (current === 'supply') {
          const row = (data?.suppliers as SupplyListing[] | undefined)?.find(x => x.id === listing || x.id === 'business-' + listing)
          if (row) setDraft({ ...initial, company: row.company, country: row.country, region: row.region, city: row.city,
            address: row.address, products: row.products, website: row.website || '', siteKind: row.siteKind || 'plant',
            contactName: row.contactName || '', businessEmail: row.businessEmail || '', businessPhone: row.businessPhone || '' })
        } else {
          const row = (data?.community as Notice[] | undefined)?.find(x => x.kind === 'business' && x.id === 'community-' + listing)
          if (row?.company) setDraft({ ...initial, company: row.company, country: row.country, region: row.region, city: row.city || '',
            address: row.address || '', title: row.title, requirements: row.summary || '', deadline: row.deadline?.slice(0, 10) || '',
            contactName: row.contactName || '', businessEmail: row.businessEmail || '', businessPhone: row.businessPhone || '' })
        }
      }).catch(() => { /* The editor remains usable without prefilling. */ })
    }
    setLoaded(true)
    return () => controller.abort()
  }, [])

  function change<K extends keyof Draft>(key: K, value: Draft[K]) {
    touched.current = true
    setDraft(current => ({ ...current, [key]: value }))
    setPacket('')
    setMessage('')
    setError('')
  }

  function save() {
    try {
      const { reviewEmail, authority, ...saved } = draft
      localStorage.setItem(storage, JSON.stringify(saved))
      setMessage(tr('草稿已保存到此浏览器，审核邮箱未保存。', 'Draft saved in this browser. Review email was not saved.'))
    } catch {
      setMessage(tr('浏览器无法保存草稿。', 'Browser storage is unavailable.'))
    }
  }

  function clear() {
    touched.current = true
    try { localStorage.removeItem(storage) } catch { /* Reset the visible draft anyway. */ }
    setDraft(initial)
    setPacket('')
    setError('')
    setMessage(tr('草稿已清除。', 'Draft cleared.'))
  }

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const products = draft.products.map(product => product.trim()).filter(Boolean)
    if (supply && !products.length || !supply && !draft.requirements.trim()) {
      setError(tr('请填写至少一个产品或有效采购要求。', 'Enter at least one product or valid purchasing requirements.'))
      return
    }
    const country = draft.country.toUpperCase()
    if (!/^[A-Z]{2}$/.test(country)) {
      setError(tr('请输入两位国家代码，例如 CN 或 US。', 'Enter a two-letter country code, e.g. CN or US.'))
      return
    }
    if ((draft.website && !publicURL(draft.website)) || (draft.mapReference && !publicURL(draft.mapReference))) {
      setError(tr('官网和地图参考必须是 HTTPS 链接。', 'Company and map reference URLs must use HTTPS.'))
      return
    }
    if (draft.publishAddress && !draft.address.trim()) {
      setError(tr('选择公开地址时，必须填写街道地址。', 'Enter the street address before choosing to publish it.'))
      return
    }
    if (draft.publishContact && !draft.businessEmail && !draft.businessPhone) {
      setError(tr('选择公开联系人时，请填写商务邮箱或电话。', 'Enter a business email or phone before opting to publish contact details.'))
      return
    }
    const proposal = {
      mode, action: refId ? 'edit' : 'new', ...(refId ? { id: refId } : {}),
      company: draft.company.trim(), country, region: draft.region.trim(), city: draft.city.trim(),
      address: draft.address.trim(), publishAddress: draft.publishAddress,
      ...(supply ? { products, siteKind: draft.siteKind } :
        { title: draft.title.trim(), summary: draft.requirements.trim(), deadline: draft.deadline || null, kind: 'business' }),
      website: draft.website.trim(), mapReference: draft.mapReference.trim(),
      contactName: draft.contactName.trim(), businessEmail: draft.businessEmail.trim(),
      businessPhone: draft.businessPhone.trim(), publishContact: draft.publishContact,
      reviewEmail: draft.reviewEmail.trim(), authority: true,
    }
    setMessage('')
    setError('')
    setPacket(JSON.stringify(proposal, null, 2))
  }

  const subject = (supply ? tr('供应目录', 'Supplier listing') : tr('企业采购需求', 'Business demand')) +
    (refId ? tr('更正申请', ' update request') : tr('上图申请', ' publication request'))
  const mailto = 'mailto:' + contactEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(packet)

  return <div className={styles.page}>
    <SiteHeader lang={lang} onLanguageChange={setLang} active="power-suppliers" />
    <main className={styles.main}>
      <TradeTabs lang={lang} active={supply ? 'intl' : 'demand'} />
      <header className={styles.boardHero}>
        <div>
          <p className="section-kicker">{tr('企业自助编辑 / 审核发布', 'Business editor / Reviewed publication')}</p>
          <h1>{supply ? tr('编辑供应目录', 'Edit a supplier listing') : tr('编辑企业采购需求', 'Edit a business buying request')}</h1>
          <p>{tr('企业可编辑草稿后提交审核。已上图的记录请从卡片点「申请更正」，由 Shawn 核对企业身份后更新；这里不会直接覆盖公开记录。',
            'Edit a draft and send it for review. To update a published listing, choose Request an edit on its card. Shawn verifies ownership before publishing any changes.')}</p>
          {refId && <p>{tr('申请更正的记录：', 'Listing to update: ')} <code>{refId}</code></p>}
        </div>
        <a className={styles.secondary} href={'/listing-editor?mode=' + (supply ? 'demand' : 'supply')}>
          {supply ? tr('切到需求编辑', 'Edit demand instead') : tr('切到供应编辑', 'Edit supply instead')} ↗
        </a>
      </header>
      <form className={styles.editor} onSubmit={prepare}>
        <fieldset>
          <legend>{tr('企业与地址', 'Company and location')}</legend>
          <label className={styles.full}>{tr('公司全称', 'Company name')}
            <input required pattern=".*\S.*" maxLength={150} value={draft.company} onChange={event => change('company', event.target.value)} />
          </label>
          <label>{tr('国家代码（CN、US 等）', 'Country code (CN, US, etc.)')}
            <input required pattern="[A-Za-z]{2}" maxLength={2} value={draft.country} onChange={event => change('country', event.target.value.toUpperCase())} />
          </label>
          <label>{tr('省 / 州', 'Province / state')}
            <input maxLength={80} value={draft.region} onChange={event => change('region', event.target.value)} />
          </label>
          <label>{tr('城市', 'City')}
            <input required pattern=".*\S.*" maxLength={70} value={draft.city} onChange={event => change('city', event.target.value)} />
          </label>
          {supply && <label>{tr('地址用途', 'Address type')}
            <select value={draft.siteKind} onChange={event => change('siteKind', event.target.value)}>
              <option value="plant">{tr('生产基地', 'Manufacturing site')}</option>
              <option value="warehouse">{tr('仓库 / 发货点', 'Warehouse / dispatch')}</option>
              <option value="office">{tr('办公室 / 联络点', 'Business office')}</option>
            </select>
          </label>}
          <label className={styles.full}>{supply ? tr('街道及门牌（可填写详细商务地址）', 'Street and number (business address)') :
            tr('交付街道及门牌（选填，仅填商务地址）', 'Delivery street and number (optional, business address only)')}
            <input value={draft.address} maxLength={240} required={supply} pattern=".*\S.*"
              onChange={event => change('address', event.target.value)} placeholder={tr('街道、门牌或厂区、邮编', 'Street, number or industrial park, postal code')} />
          </label>
          <label>{tr('企业官网（选填）', 'Company website (optional)')}
            <input type="url" maxLength={240} value={draft.website} onChange={event => change('website', event.target.value)} placeholder="https://" />
          </label>
          <label>{tr('公开地图或地址出处链接（选填）', 'Public map or address evidence (optional)')}
            <input type="url" maxLength={300} value={draft.mapReference} onChange={event => change('mapReference', event.target.value)} placeholder="https://" />
          </label>
          <label className={styles.checkRow}><input type="checkbox" checked={draft.publishAddress}
            onChange={event => change('publishAddress', event.target.checked)} />
            {tr('授权公开此商务地址并上图（不填或不勾选则仅公开城市）', 'Allow publication and mapping of this business address. Otherwise only the city is public.')}</label>
        </fieldset>
        <fieldset>
          <legend>{supply ? tr('供应产品目录', 'Product directory') : tr('采购要求', 'Buying requirements')}</legend>
          {supply ? <>
            {draft.products.map((product, index) => <div className={styles.productLine} key={index}>
              <label>{tr('产品 ', 'Product ') + (index + 1)}
                <input maxLength={120} value={product} onChange={event =>
                  change('products', draft.products.map((value, i) => i === index ? event.target.value : value))}
                  placeholder={tr('名称、型号、规格或工艺', 'Name, model, specification or capability')} />
              </label>
              {draft.products.length > 1 && <button className={styles.secondary} type="button" onClick={() =>
                change('products', draft.products.filter((_, i) => i !== index))}>{tr('删除', 'Remove')}</button>}
            </div>)}
            <div className={styles.full}><button className={styles.secondary} type="button" disabled={draft.products.length >= 15}
              onClick={() => change('products', [...draft.products, ''])}>{tr('添加产品', 'Add a product')} +</button></div>
          </> : <>
            <label>{tr('采购标题', 'Request title')}
              <input required maxLength={120} pattern=".*\S.*" value={draft.title} onChange={event => change('title', event.target.value)} />
            </label>
            <label>{tr('报价截止日期（选填）', 'Quote deadline (optional)')}
              <input type="date" value={draft.deadline} onChange={event => change('deadline', event.target.value)} />
            </label>
            <label className={styles.full}>{tr('规格、数量、预算及交期', 'Specification, quantity, budget and lead time')}
              <textarea required maxLength={650} rows={4} value={draft.requirements} onChange={event => change('requirements', event.target.value)} />
            </label>
          </>}
        </fieldset>
        <fieldset>
          <legend>{tr('企业负责人和联系方式', 'Business contact information')}</legend>
          <label>{tr('业务负责人姓名（选填）', 'Business contact name (optional)')}
            <input maxLength={90} value={draft.contactName} onChange={event => change('contactName', event.target.value)} />
          </label>
          <label>{tr('业务邮箱（选填）', 'Business email (optional)')}
            <input type="email" maxLength={100} value={draft.businessEmail} onChange={event => change('businessEmail', event.target.value)} />
          </label>
          <label>{tr('业务电话（选填）', 'Business phone (optional)')}
            <input type="tel" maxLength={35} value={draft.businessPhone} onChange={event => change('businessPhone', event.target.value)} />
          </label>
          <label>{tr('审核回复邮箱（不会公开）', 'Review reply email (never public)')}
            <input type="email" required maxLength={100} value={draft.reviewEmail} onChange={event => change('reviewEmail', event.target.value)} />
          </label>
          <label className={styles.checkRow}><input type="checkbox" checked={draft.publishContact}
            onChange={event => change('publishContact', event.target.checked)} />
            {tr('授权公开以上商务联系人及联系方式（请勿填写私人联系方式）', 'Allow publication of the business contact above. Do not submit private contacts for publication.')}</label>
          <label className={styles.checkRow}><input type="checkbox" required checked={draft.authority}
            onChange={event => change('authority', event.target.checked)} />
            {tr('我是企业授权代表，允许 Shawn 联系我核实信息。', 'I am authorized to represent the company and can be contacted to verify the listing.')}</label>
        </fieldset>
        <div className={styles.actions}>
          <button className={styles.primary} type="submit" disabled={!loaded}>{tr('生成审核申请', 'Prepare review request')}</button>
          <button className={styles.secondary} type="button" onClick={save} disabled={!loaded}>{tr('保存本机草稿', 'Save local draft')}</button>
          <button className={styles.secondary} type="button" onClick={clear} disabled={!loaded}>{tr('清除草稿', 'Clear draft')}</button>
        </div>
        {error && <p role="alert" className={styles.warning}>{error}</p>}
        <p role="status" className={styles.editorHint}>{message}</p>
        {packet && <section className={styles.submissionDraft}>
          <h2>{tr('发送给 Shawn 审核', 'Send to Shawn for review')}</h2>
          <p className={styles.editorHint}>{tr('以下包含审核用的非公开信息，请只发送到 ', 'The submission contains private review details. Send it only to ')}{contactEmail}。</p>
          <label>{tr('完整申请内容', 'Complete review request')}<textarea readOnly value={packet} rows={9} /></label>
          <div className={styles.actions}>
            {mailto.length < 1800 && <a className={styles.primary} href={mailto}>{tr('打开邮件', 'Open email')}</a>}
            <button type="button" className={styles.secondary} onClick={async () => {
              try { await navigator.clipboard.writeText(packet); setMessage(tr('已复制申请。', 'Request copied.')) }
              catch { setMessage(tr('无法自动复制，请在文本框中手动复制。', 'Clipboard unavailable. Select and copy the text manually.')) }
            }}>{tr('复制完整申请', 'Copy request')}</button>
            <a className={styles.secondary} href={'mailto:' + contactEmail + '?subject=' + encodeURIComponent(subject)}>{contactEmail}</a>
          </div>
        </section>}
      </form>
    </main>
  </div>
}
