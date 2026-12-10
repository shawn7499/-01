import type { ReactNode } from 'react'

const paths = {
  catalog: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  hair: <path d="M3 15C8 15 6 5 14 4M3 19C15 19 9 5 20 5M10 20C18 18 13 9 21 9" />,
  focus: <><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2" /><path d="M2 12h4m12 0h4M12 2v4m0 12v4" /></>,
  search: <><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  pin: <><path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  reset: <><path d="M3 10a9 9 0 1 1 2 8M3 5v5h5" /></>,
  external: <path d="M6 18 18 6M7 6h11v11" />,
  down: <path d="M12 4v16m-5-5 5 5 5-5" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  contact: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
} satisfies Record<string, ReactNode>

export default function PowerSupplierIcon({ name }: { name: keyof typeof paths }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}
