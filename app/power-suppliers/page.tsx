import type { Metadata } from 'next'
import PowerSupplierDirectory from '@/components/PowerSupplierDirectory'

export const metadata: Metadata = {
  title: '中国电力设备厂商地图 | China Power Equipment Suppliers',
  description: 'Find Chinese manufacturers of power transformers, switchgear, cables, generation equipment and more. Browse public contacts and supplier sources.',
  alternates: { canonical: 'https://www.shawnwick.com/power-suppliers' },
}

export default function PowerSuppliersPage() {
  return <PowerSupplierDirectory />
}
