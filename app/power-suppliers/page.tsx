import type { Metadata } from 'next'
import PowerSupplierDirectory from '@/components/PowerSupplierDirectory'

export const metadata: Metadata = {
  title: '中国制造厂商地图 | China Manufacturing Suppliers',
  description: 'Find Chinese manufacturers, component suppliers and contract manufacturers across power equipment, motors, civilian drones, smartphone hardware and machinery.',
  alternates: { canonical: 'https://www.shawnwick.com/power-suppliers' },
}

export default function PowerSuppliersPage() {
  return <PowerSupplierDirectory />
}
