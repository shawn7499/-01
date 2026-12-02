import type { Metadata } from 'next'
import Studio from '@/components/Studio'

export const metadata: Metadata = {
  title: 'AI 工作台 | Shawn Wick',
  description: 'Generate text, images, and short videos with your local AI models.',
}

export default function StudioPage() {
  return <Studio />
}
