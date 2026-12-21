import type { Metadata } from 'next'
import InternationalSuppliers from '@/components/InternationalSuppliers'

export const metadata: Metadata = {
  title: '美国工厂与国际供应 | U.S. & International Manufacturers | Shawn Wick',
  description: 'Browse sourced U.S. manufacturing sites and reviewed company listings with published street addresses.',
}

export default function SupplyPage() {
  return <InternationalSuppliers />
}
