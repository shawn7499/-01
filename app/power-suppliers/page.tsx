import type { Metadata } from 'next'
import PowerSupplierDirectory from '@/components/PowerSupplierDirectory'

export const metadata: Metadata = {
  title: '中国制造厂商地图 | China Manufacturing Suppliers',
  description: 'Explore Chinese manufacturers and sourcing contacts for power equipment, motors, drones, electronics, cars, home appliances, textiles, furniture, steel, and plastics.',
  alternates: { canonical: 'https://www.shawnwick.com/power-suppliers' },
}

export default function PowerSuppliersPage() {
  return <PowerSupplierDirectory />
}
