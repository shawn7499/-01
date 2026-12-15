'use client'

interface LanguageSwitcherProps {
  currentLang: 'en' | 'zh'
  onLanguageChange: (lang: 'en' | 'zh') => void
}

export default function LanguageSwitcher({
  currentLang,
  onLanguageChange,
}: LanguageSwitcherProps) {
  return (
    <div className="flex shrink-0 rounded-full border border-white/15 bg-white/[0.025] p-0.5">
      {([
        { label: 'EN', value: 'en' },
        { label: '中文', value: 'zh' },
      ] as const).map((item) => (
        <button
          key={item.value}
          type="button"
          lang={item.value}
          onClick={() => onLanguageChange(item.value)}
          className={`rounded-full px-3 py-2 text-xs font-semibold transition sm:px-4 ${
            currentLang === item.value
              ? 'bg-white text-black'
              : 'text-white/70 hover:bg-white/10 hover:text-white'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
