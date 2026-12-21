import type { NavLang } from '@/lib/navigation'

export default function TradeTabs({ lang, active }: { lang: NavLang; active: 'trade' | 'supply' | 'demand' }) {
  const zh = lang === 'zh'
  const links = [
    { key: 'trade', href: '/trade', label: zh ? '供需入口' : 'Trade map' },
    { key: 'supply', href: '/power-suppliers', label: zh ? '供应目录' : 'Suppliers' },
    { key: 'demand', href: '/demand', label: zh ? '采购需求' : 'Demand' },
  ]
  return <nav className="trade-tabs" aria-label={zh ? '供需导航' : 'Trade navigation'}>
    {links.map(item => <a key={item.key} href={item.href} aria-current={item.key === active ? 'page' : undefined}>{item.label}</a>)}
  </nav>
}
