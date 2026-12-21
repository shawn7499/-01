'use client'

import { useState, type FormEvent } from 'react'
import { contactEmail } from '@/lib/contact'
import type { NavLang } from '@/lib/navigation'
import styles from './Trade.module.css'

export default function DemandSubmission({ lang }: { lang: NavLang }) {
  const zh = lang === 'zh'
  const [draft, setDraft] = useState('')
  const [copied, setCopied] = useState(false)
  const subject = zh ? '采购需求发布申请' : 'Request to publish a buying notice'
  const tr = (cn: string, en: string) => zh ? cn : en

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const fields = [
      [tr('发布方', 'Buyer type'), form.get('kind') === 'business' ? tr('企业', 'Business') : tr('个人', 'Individual')],
      [tr('采购标题', 'Request title'), form.get('title')],
      [tr('交付地区', 'Delivery area'), form.get('place')],
      [tr('采购数量', 'Quantity'), form.get('quantity')],
      [tr('希望收到报价的日期', 'Requested quote date'), form.get('due')],
      [tr('采购要求', 'Requirements'), form.get('requirements')],
    ]
    setCopied(false)
    setDraft(fields.filter(([, value]) => String(value || '').trim()).map(([name, value]) => name + ': ' + String(value).trim()).join('\n'))
  }

  const mail = 'mailto:' + contactEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(draft)
  return <section id="post-demand" className={styles.submitPanel} aria-labelledby="submit-title">
    <div>
      <p className="section-kicker">{tr('采购需求 · 审核发布', 'Buyer requests · Reviewed')}</p>
      <h2 id="submit-title">{tr('提交采购需求', 'Submit a buying request')}</h2>
      <p>{tr('填写采购要求后，通过邮件发给 Shawn。核实并经你同意后才会上图；只展示交付城市或地区，不公开私人联系方式或详细住址。',
        'Email your request to Shawn. It can appear on the map after review and your approval. Only a delivery city or region is displayed, never private contact details or a home address.')}</p>
      <a href={'mailto:' + contactEmail}>{contactEmail}</a>
    </div>
    <form onSubmit={prepare} onChange={() => { setDraft(''); setCopied(false) }}>
      <label>{tr('发布方', 'Buyer type')}
        <select name="kind"><option value="business">{tr('企业', 'Business')}</option><option value="personal">{tr('个人', 'Individual')}</option></select>
      </label>
      <label>{tr('交付国家、城市', 'Delivery country and city')}
        <input name="place" maxLength={90} required pattern=".*\S.*" placeholder={tr('例如：中国，许昌', 'e.g. China, Xuchang')} />
      </label>
      <label className={styles.full}>{tr('采购标题', 'Request title')}
        <input name="title" required maxLength={120} pattern=".*\S.*" placeholder={tr('例如：采购定制展柜', 'e.g. Custom retail displays')} />
      </label>
      <label>{tr('数量（选填）', 'Quantity (optional)')}<input name="quantity" maxLength={50} /></label>
      <label>{tr('期望报价日期（选填）', 'Quote by (optional)')}<input name="due" type="date" /></label>
      <label className={styles.full}>{tr('采购要求（不要填写私人地址或联系方式）', 'Requirements (no private contact details or address)')}
        <textarea name="requirements" required maxLength={600} rows={4} />
      </label>
      <div className={styles.full}>
        <button type="submit" className={styles.primary}>{tr('生成审核邮件', 'Prepare review email')}</button>
      </div>
    </form>
    {draft && <div className={styles.submissionDraft}>
      <label>{tr('请确认内容后发送。网站不会自动发布或发送。', 'Review the draft, then send it yourself. Nothing is emailed or published automatically.')}
        <textarea readOnly value={subject + '\n\n' + draft} rows={7} />
      </label>
      <div className={styles.actions}>
        {mail.length <= 1800 && <a className={styles.primary} href={mail}>{tr('打开邮件草稿', 'Open email draft')}</a>}
        <button type="button" className={styles.secondary} onClick={async () => {
          try { await navigator.clipboard.writeText(subject + '\n\n' + draft); setCopied(true) } catch { setCopied(false) }
        }}>{tr('复制邮件内容', 'Copy email text')}</button>
      </div>
      <p role="status">{copied ? tr('已复制，发送至 ', 'Copied. Send to ') + contactEmail :
        tr('如果没有打开邮箱，复制以上内容发送至 ', 'If no mail app opens, copy the text and email ') + contactEmail}</p>
    </div>}
  </section>
}
