import type { SupplyListing } from './listings'

const schneider = 'https://www.se.com/us/en/faqs/FA212645/'
const schneiderContact = 'https://www.se.com/us/en/work/support/'
const deere = 'https://www.deere.com/en-us/our-company/locations/factories/waterloo/'
const deereContact = 'https://www.deere.com/en-us/our-company/contact-us/'
const waterloo = 'https://facilityexplorer.iowadnr.gov/facilityexplorer/sitedetail.aspx?facID=310631448'
const foundry = 'https://facilityexplorer.iowadnr.gov/facilityexplorer/SiteDetail.aspx?facID=310635382'
const vermeer = 'https://programs.iowadnr.gov/stormwater/pages/facility?permitID=3380'

export const usManufacturers: SupplyListing[] = [
  {
    id: 'deere-waterloo-tractor', company: 'John Deere Waterloo Works | Tractor & Cab Assembly',
    nameZh: '约翰迪尔 · 滑铁卢拖拉机及驾驶室装配厂', country: 'US', region: 'IA', city: 'Waterloo',
    address: '3500 E Donald St, Waterloo, IA 50703', products: ['Tractor and cab assembly', '拖拉机、驾驶室装配'],
    website: deereContact, source: deere, streetPoint: [-92.27031, 42.52101], locationSource: waterloo,
  },
  {
    id: 'deere-waterloo-foundry', company: 'John Deere Waterloo Foundry', nameZh: '约翰迪尔 · 滑铁卢铸造厂',
    country: 'US', region: 'IA', city: 'Waterloo', address: '2000 Westfield Ave, Waterloo, IA 50701',
    products: ['Agricultural machinery castings', '农机铸件'],
    website: deereContact, source: deere, streetPoint: [-92.36659, 42.50741], locationSource: foundry,
  },
  {
    id: 'vermeer-pella', company: 'Vermeer Manufacturing | Pella', nameZh: '威猛制造 · 佩拉基地',
    country: 'US', region: 'IA', city: 'Pella', address: '1210 Vermeer Rd E, Pella, IA 50219',
    products: ['Industrial and agricultural equipment', '工业与农业机械'],
    website: 'https://www.vermeer.com/na/contact-us', source: vermeer, streetPoint: [-92.89371, 41.40721], locationSource: vermeer,
  },
  {
    id: 'schneider-lexington', company: 'Schneider Electric | Square D Lexington', nameZh: '施耐德电气 · 列克星敦厂',
    country: 'US', region: 'KY', city: 'Lexington', address: '1601 Mercer Rd, Lexington, KY 40511',
    products: ['Electrical distribution equipment', '配电设备'],
    website: schneiderContact, source: schneider,
  },
  {
    id: 'schneider-middletown', company: 'Schneider Electric | Square D Middletown', nameZh: '施耐德电气 · 米德尔敦厂',
    country: 'US', region: 'OH', city: 'Middletown', address: '1500 S University Blvd, Middletown, OH 45044',
    products: ['Electrical manufacturing', '电气制造'],
    website: schneiderContact, source: schneider,
  },
  {
    id: 'schneider-leeds', company: 'Schneider Electric | Square D Leeds', nameZh: '施耐德电气 · 利兹厂',
    country: 'US', region: 'AL', city: 'Leeds', address: '940 Moore St NE, Leeds, AL 35094',
    products: ['Electrical manufacturing', '电气制造'],
    website: schneiderContact, source: schneider,
  },
  {
    id: 'schneider-asheville', company: 'Schneider Electric | Square D Asheville', nameZh: '施耐德电气 · 阿什维尔厂',
    country: 'US', region: 'NC', city: 'Asheville', address: '128 Bingham Rd, Asheville, NC 28806',
    products: ['Electrical manufacturing', '电气制造'],
    website: schneiderContact, source: schneider,
  },
]
