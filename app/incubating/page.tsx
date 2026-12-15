'use client'

import useSiteLanguage from '@/components/useSiteLanguage'
import SiteHeader from '@/components/SiteHeader'
import {
  incubatingPageCopy,
  incubatingProjects,
} from '@/lib/incubating-projects'

export default function IncubatingPage() {
  const [lang, changeLanguage] = useSiteLanguage()
  const copy = incubatingPageCopy[lang]

  return (
    <div className="page-shell">
      <SiteHeader lang={lang} onLanguageChange={changeLanguage} active="incubating" />

      <main id="top" className="page-content">
        <section>
          <div className="max-w-4xl">
            <p className="section-kicker">{copy.badge}</p>
            <h1 className="page-title">{copy.title}</h1>
            <p className="page-lead">{copy.subtitle}</p>
          </div>
        </section>

        <section className="mt-6 border-l-2 border-teal-200/50 pl-4 text-sm leading-6 text-slate-300">
          <div className="text-xs uppercase tracking-[0.28em] text-emerald-100/70">{copy.noteTitle}</div>
          <p className="mt-3">{copy.note}</p>
        </section>

        <section className="mt-10">
          <div className="mb-5 text-xs uppercase tracking-[0.28em] text-slate-400">{copy.directoryEyebrow}</div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-3xl font-black sm:text-4xl">{copy.directoryTitle}</h2>
            <p className="max-w-2xl text-sm leading-7 text-white/65 sm:text-right sm:text-base">
              {copy.directoryDescription}
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {incubatingProjects.map(project => (
              <a
                key={project.id}
                href={`#${project.id}`}
                className="group rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-[0_18px_50px_rgba(0,0,0,0.18)] transition hover:border-emerald-300/40 hover:bg-white/[0.06]"
              >
                <div className="text-xs uppercase tracking-[0.28em] text-slate-400">{project.stage[lang]}</div>
                <h3 className="mt-4 text-2xl font-black">{project.title[lang]}</h3>
                <p className="mt-3 text-sm leading-7 text-white/70">{project.summary[lang]}</p>
                <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-teal-200 transition group-hover:text-white">
                  <span>{copy.openSection}</span>
                  <span aria-hidden="true">↗</span>
                </div>
              </a>
            ))}
          </div>
        </section>

        <div className="mt-10 space-y-8">
          {incubatingProjects.map(project => (
            <section
              key={project.id}
              id={project.id}
              className="scroll-mt-24 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-6 shadow-[0_18px_60px_rgba(0,0,0,0.22)]"
            >
              <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
                <div>
                  <div className="inline-flex rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs uppercase tracking-[0.24em] text-white/55">
                    {project.stage[lang]}
                  </div>
                  <h2 className="mt-5 text-3xl font-black sm:text-4xl">{project.title[lang]}</h2>
                  <p className="mt-4 text-base leading-8 text-slate-200">{project.summary[lang]}</p>
                  <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-300 sm:text-base">
                    {project.strapline[lang]}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                  <MetaCard label={copy.stageLabel} value={project.stage[lang]} />
                  <a
                    href="#top"
                    className="inline-flex min-h-[104px] items-center justify-center rounded-xl border border-white/10 bg-black/20 px-5 text-sm font-semibold text-white transition hover:border-emerald-300/40 hover:bg-white/8"
                  >
                    {copy.backToTop}
                  </a>
                </div>
              </div>

              <div className="mt-8 grid gap-4 lg:grid-cols-2">
                <ContentCard title={copy.whyLabel} items={project.why[lang]} />
                <ContentCard title={copy.buildLabel} items={project.build[lang]} />
                <ContentCard title={copy.proofLabel} items={project.proof[lang]} />
                <ContentCard title={copy.fundingLabel} items={project.funding[lang]} />
              </div>
            </section>
          ))}
        </div>
      </main>
    </div>
  )
}

function MetaCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 p-5">
      <div className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</div>
      <div className="mt-3 text-base font-semibold leading-7 text-white/85">{value}</div>
    </div>
  )
}

function ContentCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 p-5">
      <h3 className="text-lg font-black sm:text-xl">{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-sm leading-7 text-slate-300 sm:text-base">
            <span className="mt-3 h-1.5 w-1.5 flex-none rounded-full bg-white" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
