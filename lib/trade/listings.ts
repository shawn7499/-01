export type Point = [number, number]

export type SupplyListing = {
  id: string
  company: string
  nameZh?: string
  country: string
  region: string
  city: string
  address: string
  products: string[]
  contactName?: string
  businessEmail?: string
  businessPhone?: string
  website?: string
  source?: string
  streetPoint?: Point
  locationSource?: string
  reviewed?: boolean
  siteKind?: 'plant' | 'warehouse' | 'office'
}

export function textField(value: unknown, length: number) {
  return typeof value === 'string' ? value.trim().slice(0, length) : ''
}

export function publicURL(value: unknown) {
  if (typeof value !== 'string') return undefined
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined
  } catch { return undefined }
}

export function pointFrom(value: unknown): Point | undefined {
  if (!Array.isArray(value) || value.length !== 2 || !value.every(x => typeof x === 'number' && Number.isFinite(x)) ||
      Math.abs(value[0]) > 180 || Math.abs(value[1]) > 90) return undefined
  return [value[0], value[1]]
}

export function publicContacts(item: Record<string, unknown>) {
  if (item.publishContact !== true) return {}
  const businessEmail = textField(item.businessEmail, 100)
  const businessPhone = textField(item.businessPhone, 35)
  return {
    contactName: textField(item.contactName, 90) || undefined,
    businessEmail: /^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]+$/.test(businessEmail) ? businessEmail : undefined,
    businessPhone: /^\+?[\d() .-]{6,35}$/.test(businessPhone) ? businessPhone : undefined,
  }
}

export async function readPublicListings(file: 'cn.json' | 'us.json' | 'community.json' | 'suppliers.json') {
  try {
    const response = await fetch('https://raw.githubusercontent.com/shawn7499/-01/demand-data/' + file, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(6000),
    })
    return response.ok ? await response.json() as unknown : null
  } catch { return null }
}
