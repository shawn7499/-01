import { NextResponse } from 'next/server'
import cn from '@/lib/demand/seed/cn.json'
import us from '@/lib/demand/seed/us.json'
import type { Notice, Snapshot } from '@/lib/demand/model'
import { pointFrom, publicContacts, publicURL, readPublicListings, textField } from '@/lib/trade/listings'
import { attachPublishedStreetPoint } from '@/lib/trade/public-demand-sites'

export const revalidate = 300

async function snapshot(country: 'CN' | 'US') {
  const raw = await readPublicListings(country === 'CN' ? 'cn.json' : 'us.json') as Snapshot | null
  const seed = (country === 'CN' ? cn : us) as Snapshot
  if (raw?.country === country && Array.isArray(raw.notices) && Date.parse(raw.updated || '') >= (Date.parse(seed.updated || '') || 0)) {
    return raw as Snapshot
  }
  return seed
}

function community(raw: unknown): Notice[] {
  if (!Array.isArray(raw)) return []
  // Community listings are curated by the operator, never written by public clients.
  return raw.slice(0, 100).flatMap(item => {
    if (!item || !['business', 'personal'].includes(item.kind) || typeof item.id !== 'string' ||
        typeof item.title !== 'string' || !item.title.trim() || typeof item.country !== 'string' ||
        !/^[A-Z]{2}$/.test(item.country) || !Number.isFinite(Date.parse(item.posted))) return []
    const company = item.kind === 'business' ? textField(item.company, 160) : ''
    const address = company && item.publishAddress === true ? textField(item.address, 240) : ''
    const locationSource = address ? publicURL(item.locationSource) : undefined
    const contact = company ? publicContacts(item) : {}
    return [{
      id: 'community-' + item.id.slice(0, 80), country: item.country, kind: item.kind,
      title: item.title.slice(0, 200), summary: typeof item.summary === 'string' ? item.summary.slice(0, 600) : undefined,
      region: textField(item.region, 100), city: textField(item.city, 80), point: pointFrom(item.point) || null,
      company, address, ...contact, locationSource,
      streetPoint: locationSource ? pointFrom(item.streetPoint) : undefined,
      posted: item.posted, deadline: typeof item.deadline === 'string' && Number.isFinite(Date.parse(item.deadline)) ? item.deadline : null,
      source: 'Shawn Wick', area: 'delivery',
    }]
  })
}

export async function GET() {
  const [china, america, reviewed] = await Promise.all([snapshot('CN'), snapshot('US'), readPublicListings('community.json')])
  return NextResponse.json({ sources: [china, { ...america, notices: america.notices.map(attachPublishedStreetPoint) }], community: community(reviewed) }, {
    headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=300' },
  })
}
