import { NextResponse } from 'next/server'
import { pointFrom, publicContacts, publicURL, readPublicListings, textField, type SupplyListing } from '@/lib/trade/listings'
import { usManufacturers } from '@/lib/trade/us-manufacturers'

export const revalidate = 300

function approved(raw: unknown): SupplyListing[] {
  if (!Array.isArray(raw)) return []
  return raw.slice(0, 200).flatMap(row => {
    if (!row || typeof row !== 'object') return []
    const company = textField(row.company, 150)
    const id = textField(row.id, 80)
    const country = textField(row.country, 2)
    const city = textField(row.city, 80)
    const address = row.publishAddress === true ? textField(row.address, 240) : ''
    const products = Array.isArray(row.products) ? row.products.map((item: unknown) => textField(item, 120)).filter(Boolean).slice(0, 20) : []
    if (!id || !company || !/^[A-Z]{2}$/.test(country) || !city || !products.length) return []
    const locationSource = address && publicURL(row.locationSource) || undefined
    return [{
      id: 'business-' + id, company, country, city, address, products,
      nameZh: textField(row.nameZh, 150) || undefined,
      region: textField(row.region, 90), reviewed: true,
      siteKind: ['plant', 'warehouse', 'office'].includes(row.siteKind) ? row.siteKind : undefined,
      website: publicURL(row.website), source: publicURL(row.source), locationSource,
      streetPoint: locationSource ? pointFrom(row.streetPoint) : undefined,
      ...publicContacts(row),
    }]
  })
}

export async function GET() {
  const raw = await readPublicListings('suppliers.json')
  return NextResponse.json({ suppliers: [...usManufacturers, ...approved(raw)] }, {
    headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=300' },
  })
}
