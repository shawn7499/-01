'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import SiteHeader from '@/components/SiteHeader'
import ProjectMark from '@/components/ProjectMark'
import useSiteLanguage from '@/components/useSiteLanguage'
import { contactEmail } from '@/lib/contact'
import { incubatingHomeCopy, incubatingProjects } from '@/lib/incubating-projects'
import { translations } from '@/lib/translations'
import styles from './home.module.css'

const AbstractBackground = dynamic(() => import('@/components/AbstractBackground'), { ssr: false })

export default function Home() {
  const [lang, changeLanguage] = useSiteLanguage()
  const [ideasMenuOpen, setIdeasMenuOpen] = useState(false)
  const t = translations[lang]
  const ideasCopy = incubatingHomeCopy[lang]

  const contactItems = [
    { name: 'X', link: 'https://x.com/shawnwick960' },
    { name: 'Telegram', link: 'https://t.me/shawick' },
    { name: 'Email', link: 'mailto:' + contactEmail },
    { name: 'GitHub', link: 'https://github.com/shawn7499' },
    { name: 'WeChat', wechat: 'shawnwick' },
  ]

  return (
    <div id="top">
      <SiteHeader lang={lang} onLanguageChange={changeLanguage} active="home" />
      <main className={styles.home}>
        <section className={`hero-cover hero-vignette ${styles.hero}`}>
          <AbstractBackground type="orbital" />
          <div className={styles.intro}>
            <h1>{t.hero.title}</h1>
            <h2>{t.hero.subtitle}</h2>
            <p>{t.hero.description}</p>
            <div className={styles.actions}>
              <a href="#projects" className={styles.primary}>{t.hero.btnProjects}<span aria-hidden="true">↗</span></a>
              <a href="#about">{t.hero.btnLearn}</a>
            </div>
          </div>
          <a className={styles.scroll} href="#about" aria-label={t.about.title}>
            <svg width="22" height="32" viewBox="0 0 22 32" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="M11 2v26m-7-7 7 7 7-7" />
            </svg>
          </a>
        </section>

        <section id="about" className="section-ambient">
          <AbstractBackground type="waves" />
          <div className={styles.inner}>
            <div className={styles.heading}>
              <h2>{t.about.title}</h2>
              <p>{t.about.description}</p>
            </div>
            <div className={styles.skills}>
              {t.about.skills.map((item, i) => (
                <div key={item.title}>
                  <span aria-hidden="true">0{i+1}</span>
                  <div><h3>{item.title}</h3><p>{item.desc}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="projects" className="section-ambient">
          <AbstractBackground type="particles" />
          <div className={styles.inner}>
            <div className={styles.heading}>
              <h2>{t.projects.title}</h2>
              <p>{t.projects.description}</p>
            </div>
            <div className={styles.projects}>
              {t.projects.items.map((project, i) => (
                <article key={project.title}>
                  <div className={styles.caption}>
                    <h3>{project.title}</h3>
                    <ProjectMark index={i} />
                  </div>
                  <p>{project.desc}</p>
                  <ul>{project.stats.map(stat => <li key={stat}>{stat}</li>)}</ul>
                  <a href={project.href || '#contact'}>
                    {project.btnText || t.contact.message}<span aria-hidden="true">↗</span>
                  </a>
                </article>
              ))}
            </div>

            <div className={styles.atlas}
              onPointerEnter={event => { if (event.pointerType === 'mouse') setIdeasMenuOpen(true) }}
              onPointerLeave={event => {
                if (event.pointerType === 'mouse' && !event.currentTarget.contains(document.activeElement)) setIdeasMenuOpen(false)
              }}
              onKeyDown={event => {
                if (event.key === 'Escape') {
                  event.currentTarget.querySelector('button')?.focus()
                  setIdeasMenuOpen(false)
                }
              }}>
              <div className={styles.summary}>
                <div>
                  <span>{ideasCopy.eyebrow}</span>
                  <h3>{ideasCopy.title}</h3>
                  <p>{ideasCopy.description}</p>
                </div>
                <div className={styles.actions}>
                  <button type="button" onClick={() => setIdeasMenuOpen(!ideasMenuOpen)}
                    aria-expanded={ideasMenuOpen} aria-controls="incubating-project-menu">
                    {ideasCopy.browseTracks}<span aria-hidden="true">{ideasMenuOpen ? '−' : '+'}</span>
                  </button>
                  <a href="/incubating">{ideasCopy.openPage}</a>
                </div>
              </div>
              <div id="incubating-project-menu" hidden={!ideasMenuOpen}>
                <div className={styles.tracks}>
                  {incubatingProjects.map(project => (
                    <a key={project.id} href={`/incubating#${project.id}`}>
                      <span>{project.stage[lang]}</span>
                      <h4>{project.title[lang]} ↗</h4>
                      <p>{project.summary[lang]}</p>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="roadmap" className="section-ambient">
          <AbstractBackground type="geometric" />
          <div className={styles.inner}>
            <div className={styles.heading}>
              <h2>{t.roadmap.title}</h2>
              <p>{t.roadmap.description}</p>
            </div>
            <div className={styles.timeline}>
              {t.roadmap.phases.map(phase => (
                <article key={phase.number}>
                  <span>{phase.number} / {phase.period}</span>
                  <h3>{phase.phase}</h3>
                  <ul>{phase.items.map(item => <li key={item}>{item}</li>)}</ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className={`hero-cover hero-vignette ${styles.contact}`}>
          <div className={styles.inner}>
            <h2>{t.contact.title}</h2>
            <p>{t.contact.description}</p>
            <div className={styles.actions}>
              <a href={'mailto:' + contactEmail} className={styles.primary}>{t.contact.message} ↗</a>
            </div>
            <div className={styles.links}>
              {contactItems.map(item => item.link ?
                <a key={item.name} href={item.link} target="_blank" rel="noopener noreferrer">{item.name} ↗</a> :
                <span key={item.name}>{item.name}: {item.wechat}</span>
              )}
            </div>
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <a href="#top">{t.footer.title} ↑</a>
        <p>{t.footer.description}</p>
        <p>{t.footer.copyright}</p>
      </footer>
    </div>
  )
}
