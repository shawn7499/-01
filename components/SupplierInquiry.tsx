'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { contactEmail } from '@/lib/contact'
import type { DirectoryLanguage } from '@/lib/power-suppliers'
import type { SupplierMapSelection } from '@/lib/supplier-map-evidence'
import PowerSupplierIcon from './PowerSupplierIcon'
import styles from './SupplierInquiry.module.css'

type Props = {
  lang: DirectoryLanguage
  supplier?: SupplierMapSelection['name']
  onClose: () => void
}

export default function SupplierInquiry({ lang, supplier, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const fallback = useRef<HTMLTextAreaElement>(null)
  const [manualDraft, setManualDraft] = useState('')
  const [notice, setNotice] = useState('')
  const tr = (cn: string, en: string) => lang === 'zh' ? cn : en

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  useEffect(() => {
    if (manualDraft) {
      fallback.current?.focus()
      fallback.current?.select()
    }
  }, [manualDraft])

  function clearFeedback() {
    setManualDraft('')
    setNotice('')
  }

  async function prepareInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const read = (name: string) => String(fields.get(name) || '').trim()
    const subject = tr('厂商代联服务询价', 'Supplier outreach quote') + (supplier ? ' - ' + supplier[lang] : '')
    const company = supplier ? [supplier.en, supplier.zh].join(' / ') : read('company')
    const requirements = [
      tr('目标厂商：', 'Supplier: ') + (company || tr('尚未选定', 'Not yet selected')),
      tr('产品：', 'Product: ') + read('product'),
      read('quantity') && tr('采购数量：', 'Quantity: ') + read('quantity'),
      read('destination') && tr('目的地：', 'Destination: ') + read('destination'),
      read('details') && tr('具体需求：', 'Details: ') + read('details'),
    ].filter(Boolean)
    const body = [
      tr('Shawn，你好！', 'Hi Shawn,'),
      tr('我想了解代联中国厂商的服务，请先告知服务范围和费用。', 'Please quote your fee and scope for contacting Chinese suppliers on my behalf.'),
      '',
      ...requirements,
    ].join('\r\n')
    const mailto = 'mailto:' + contactEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
    const copy = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'copy'
    clearFeedback()
    // Long encoded messages can be truncated by mail handlers. Keep the full text available.
    if (!copy && mailto.length <= 1800) {
      window.location.href = mailto
      setNotice(tr('请在邮箱中确认并发送。如果没有打开邮箱，请复制询价内容。', 'Send the draft in your email app. If nothing opens, use Copy request.'))
      return
    }
    const draft = subject + '\r\n\r\n' + body
    if (copy) {
      try {
        await navigator.clipboard.writeText(draft)
        setNotice(tr('已复制，请粘贴到邮件并发送至 ', 'Copied. Paste into an email and send to ') + contactEmail)
        return
      } catch { /* Let the buyer select the draft manually. */ }
    }
    setNotice(tr('请复制以下完整内容，发送至 ', 'Copy the full request below and email it to ') + contactEmail)
    setManualDraft(draft)
  }

  return (
    <dialog ref={dialog} onClose={onClose} className={styles.dialog} aria-labelledby="inquiry-title" aria-describedby="inquiry-description">
      <div className={styles.head}>
        <span>{tr('付费代联服务', 'Paid outreach service')}</span>
        <button type="button" onClick={() => dialog.current?.close()} aria-label={tr('关闭', 'Close')}>
          <PowerSupplierIcon name="close" />
        </button>
      </div>
      <h2 id="inquiry-title">{tr('委托 Shawn 联系厂商', 'Ask Shawn to contact suppliers')}</h2>
      <p id="inquiry-description">
        {tr('我可以用中文向厂商询问报价、起订量和交期，并把回复整理给你。询价免费，双方确认服务范围和费用后才开始代联。',
          'I can ask suppliers about pricing, minimum orders and lead times in Chinese and summarize their replies in English. Requesting a quote is free. Work starts only after we agree on the scope and fee.')}
      </p>
      <a href={'mailto:' + contactEmail} className={styles.recipient}><PowerSupplierIcon name="contact" />{contactEmail}</a>
      <form onSubmit={prepareInquiry} onChange={clearFeedback}>
        {supplier ? (
          <div className={styles.company}>
            <strong>{supplier[lang]}</strong>
            <span lang={lang === 'zh' ? 'en' : 'zh-CN'}>{lang === 'zh' ? supplier.en : supplier.zh}</span>
          </div>
        ) : (
          <label>{tr('目标厂商（选填）', 'Supplier (optional)')}
            <input name="company" maxLength={120} placeholder={tr('尚未选定可留空', 'Leave blank if undecided')} />
          </label>
        )}
        <label>{tr('想采购什么产品？（必填）', 'What product do you need? (required)')}
          <input name="product" required pattern=".*\S.*" maxLength={160} placeholder={tr('产品名称、型号或规格', 'Product name, model or specifications')} />
        </label>
        <div className={styles.pair}>
          <label>{tr('预计数量', 'Quantity')}
            <input name="quantity" maxLength={60} placeholder={tr('如 500 件', 'e.g. 500 units')} />
          </label>
          <label>{tr('收货国家或地区', 'Ship to')}
            <input name="destination" maxLength={80} placeholder={tr('国家或地区', 'Country or region')} />
          </label>
        </div>
        <label>{tr('需要我帮你确认什么？', 'What should I ask the supplier?')}
          <textarea name="details" rows={3} maxLength={1200} placeholder={tr('样品、交期、定制要求等', 'Samples, lead time, customization…')} />
        </label>
        <div className={styles.actions}>
          <button type="submit" value="email"><PowerSupplierIcon name="contact" />{tr('打开邮件草稿', 'Open email draft')}</button>
          <button type="submit" value="copy">{tr('复制询价内容', 'Copy request')}</button>
        </div>
        <p role="status">{notice || tr('网站不会自动发送邮件。可在邮件中附上图纸或参考图片。', 'Nothing is sent automatically. Attach drawings or reference images in your email.')}</p>
        {manualDraft && <textarea ref={fallback} readOnly aria-label={tr('完整询价内容', 'Full request')} rows={5} value={manualDraft} />}
      </form>
    </dialog>
  )
}
