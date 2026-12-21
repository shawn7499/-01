import type { Metadata } from 'next'
import TradeLanding from '@/components/TradeLanding'

export const metadata: Metadata = {
  title: '全球供需地图 | Global Supply & Demand | Shawn Wick',
  description: 'Find suppliers, explore public procurement notices, or submit a purchase request for review.',
}

export default function TradePage() {
  return <TradeLanding />
}
