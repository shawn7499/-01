import type { Metadata } from 'next'
import BusinessListingEditor from '@/components/BusinessListingEditor'

export const metadata: Metadata = {
  title: '企业目录编辑器 | Business Listing Editor | Shawn Wick',
  robots: { index: false },
}

export default function ListingPage() {
  return <BusinessListingEditor />
}
