import type { ReactNode } from 'react'

const paths = {
  search: <><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  pin: <><path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  layers: <><path d="m3 8 9-5 9 5-9 5-9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  satellite: <><path d="m8 10 6 6m-3-9 6 6M5 13l8-8 6 6-8 8-6-6Z" /><path d="m3 18 3 3m-1-6 4 4M15 5l4 4m-1-6 3 3" /></>,
  reset: <><path d="M3 10a9 9 0 1 1 2 8M3 5v5h5" /></>,
  external: <path d="M6 18 18 6M7 6h11v11" />,
  down: <path d="M12 4v16m-5-5 5 5 5-5" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  contact: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
} satisfies Record<string, ReactNode>

export default function PowerSupplierIcon({ name }: { name: keyof typeof paths }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}
