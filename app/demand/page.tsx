import type { Metadata } from 'next'
import DemandBoard from '@/components/DemandBoard'

export const metadata: Metadata = {
  title: '采购需求地图 | Procurement Map | Shawn Wick',
  description: 'Discover linked procurement notices, filter by market or product, and submit your own purchasing request.',
}

export default function DemandPage() {
  return <DemandBoard />
}
