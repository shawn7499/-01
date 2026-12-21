import { NextResponse } from 'next/server'
import cn from '@/lib/demand/seed/cn.json'
import us from '@/lib/demand/seed/us.json'
import type { Notice, Snapshot } from '@/lib/demand/model'

export const revalidate = 300

const base = 'https://raw.githubusercontent.com/shawn7499/-01/demand-data/'

async function read(file: string) {
  try {
    const response = await fetch(base + file, { next: { revalidate: 300 }, signal: AbortSignal.timeout(6000) })
    if (!response.ok) return null
    return await response.json()
  } catch {
    return null
  }
}

async function snapshot(country: 'CN' | 'US') {
  const raw = await read(country.toLowerCase() + '.json')
  const seed = (country === 'CN' ? cn : us) as Snapshot
  if (raw?.country === country && Array.isArray(raw.notices) && Date.parse(raw.updated) >= (Date.parse(seed.updated || '') || 0)) {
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
    const point = Array.isArray(item.point) && item.point.length === 2 &&
      item.point.every((x: unknown) => typeof x === 'number' && Number.isFinite(x)) &&
      Math.abs(item.point[0]) <= 180 && Math.abs(item.point[1]) <= 90 ? item.point as [number, number] : null
    return [{
      id: 'community-' + item.id.slice(0, 80), country: item.country, kind: item.kind,
      title: item.title.slice(0, 200), summary: typeof item.summary === 'string' ? item.summary.slice(0, 600) : undefined,
      region: typeof item.region === 'string' ? item.region.slice(0, 100) : '', point,
      posted: item.posted, deadline: typeof item.deadline === 'string' && Number.isFinite(Date.parse(item.deadline)) ? item.deadline : null,
      source: 'Shawn Wick', area: 'delivery',
    }]
  })
}

export async function GET() {
  const [china, america, reviewed] = await Promise.all([snapshot('CN'), snapshot('US'), read('community.json')])
  return NextResponse.json({ sources: [china, america], community: community(reviewed) }, {
    headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=300' },
  })
}
