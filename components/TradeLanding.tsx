'use client'

import SiteHeader from './SiteHeader'
import TradeTabs from './TradeTabs'
import ProjectMark from './ProjectMark'
import useSiteLanguage from './useSiteLanguage'
import styles from './Trade.module.css'

export default function TradeLanding() {
  const [lang, setLang] = useSiteLanguage()
  const zh = lang === 'zh'
  return <div className={styles.page}>
    <SiteHeader lang={lang} onLanguageChange={setLang} active="power-suppliers" />
    <main className={styles.main}>
      <TradeTabs lang={lang} active="trade" />
      <section className={styles.landHero}>
        <div className="section-kicker">{zh ? '全球供需地图' : 'Global supply & demand'}</div>
        <h1>{zh ? '你想找供应商，还是发布采购需求？' : 'Find suppliers or post a buying request?'}</h1>
        <p>{zh ? '在地图上找工厂、看采购公告。没找到合适的供应商，也可以提交你要采购的产品。'
          : 'Find manufacturers or browse public procurement notices. If you need something specific, submit a buying request for review.'}</p>
      </section>
      <div className={styles.choices}>
        <section>
          <ProjectMark index={1} />
          <div className="section-kicker">01 / {zh ? '供应' : 'Supply'}</div>
          <h2>{zh ? '找供应商' : 'Find suppliers'}</h2>
          <p>{zh ? '查中国和美国制造商的产品、公开厂址和联系方式。自行联系免费，需要中文代联时也可以向 Shawn 询价。'
            : 'Browse Chinese and U.S. manufacturers and their public contacts for free, or ask Shawn for a quote for outreach in Chinese.'}</p>
          <div className={styles.actions}>
            <a className={styles.primary} href="/power-suppliers">{zh ? '中国厂商' : 'China suppliers'} ↗</a>
            <a className={styles.secondary} href="/supply">{zh ? '美国与国际厂商' : 'U.S. & international'} ↗</a>
          </div>
        </section>
        <section>
          <ProjectMark index={2} />
          <div className="section-kicker">02 / {zh ? '需求' : 'Demand'}</div>
          <h2>{zh ? '发布或查找采购需求' : 'Post or find buying requests'}</h2>
          <p>{zh ? '企业和个人可以提交需求待审核。供应商可以浏览中国河南和美国联邦公开招标公告。'
            : 'Businesses and individuals can submit requests for review. Suppliers can browse public tenders from Henan, China and U.S. federal agencies.'}</p>
          <div className={styles.actions}>
            <a className={styles.primary} href="/demand?post=1">{zh ? '提交采购需求' : 'Submit a request'}</a>
            <a className={styles.secondary} href="/demand">{zh ? '浏览采购公告' : 'Browse tenders'} <span aria-hidden="true">↗</span></a>
          </div>
        </section>
      </div>
    </main>
  </div>
}
