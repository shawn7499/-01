import type { Notice } from '@/lib/demand/model'
import type { Point } from './listings'

const vaSites: { address: RegExp; city: string; region: string; zip: string; coordinates: Point; source: string }[] = [
  {
    address: /\b6439 garners ferry (?:road|rd)\b/i, city: 'Columbia', region: 'SC', zip: '29209',
    coordinates: [-(80 + 57 / 60 + 39.45 / 3600), 33 + 58 / 60 + 35.02 / 3600],
    source: 'https://www.va.gov/columbia-south-carolina-health-care/locations/wm-jennings-bryan-dorn-department-of-veterans-affairs-medical-center/campus-map/',
  },
  {
    address: /\b113 holland (?:avenue|ave)\b/i, city: 'Albany', region: 'NY', zip: '12208',
    coordinates: [-(73 + 46 / 60 + 18.98 / 3600), 42 + 39 / 60 + 2.63 / 3600],
    source: 'https://www.va.gov/albany-health-care/locations/samuel-s-stratton-department-of-veterans-affairs-medical-center/campus-map/',
  },
]

export function attachPublishedStreetPoint(notice: Notice): Notice {
  if (notice.country !== 'US' || notice.source !== 'SAM.gov' || notice.area !== 'performance' ||
      !notice.address || !/veterans affairs/i.test(notice.buyer || '')) return notice
  const match = vaSites.find(site => site.address.test(notice.address!) &&
    (!notice.city || notice.city.toLowerCase() === site.city.toLowerCase()) &&
    (!notice.region || notice.region === site.region) && (!notice.zip || notice.zip.startsWith(site.zip)))
  if (!match) return notice
  return { ...notice, city: match.city, region: match.region, zip: notice.zip || match.zip,
    streetPoint: match.coordinates, locationSource: match.source }
}
