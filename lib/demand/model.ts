export type Notice = {
  id: string
  country: string
  kind: 'government' | 'business' | 'personal'
  title: string
  buyer?: string
  source: string
  url?: string
  posted: string
  deadline: string | null
  region: string
  city?: string
  address?: string
  zip?: string
  streetPoint?: [number, number]
  locationSource?: string
  company?: string
  contactName?: string
  businessEmail?: string
  businessPhone?: string
  amount?: string
  area: 'buyer' | 'performance' | 'delivery'
  point: [number, number] | null
  summary?: string
}

export type Snapshot = {
  country: 'CN' | 'US'
  updated: string | null
  published?: string | null
  partial?: boolean
  notices: Notice[]
}

const equivalents = [
  ['设备', '设备采购', 'equipment', 'supplies'],
  ['电力', '配电', '供电', '变压器', 'power', 'electric', 'transformer', 'switchgear'],
  ['水务', '排水', '供水', '污水', 'water', 'sewer', 'plumbing'],
  ['工程', '建设', '施工', '改造', 'construction', 'renovation', 'roads'],
  ['家具', '办公', 'furniture', 'office'],
  ['维护', '维保', '维修', 'maintenance', 'repair'],
  ['教育', '学校', '教学', 'school', 'education'],
  ['软件', '数字化', 'software', 'information technology'],
  ['服装', '纺织', 'clothing', 'textile'],
  ['河南', 'henan'], ['许昌', 'xuchang'], ['北京', 'beijing'], ['上海', 'shanghai'],
]

export function findNotices(notices: Notice[], query: string) {
  const normalize = (value: string) => value.normalize('NFKC').toLowerCase()
  const groups = normalize(query).split(/[\s,，、;；]+/).filter(Boolean).slice(0, 8).map(token =>
    [token, ...(equivalents.find(group => group.some(term => token === term || (/[\u3400-\u9fff]/.test(term) && token.includes(term)))) || [])])
  if (!groups.length) return notices
  return notices.flatMap(notice => {
    const main = normalize(notice.title)
    const full = normalize([notice.title, notice.summary, notice.buyer, notice.region, notice.city, notice.address].join(' '))
    if (!groups.every(group => group.some(term => full.includes(term)))) return []
    return [{ notice, score: groups.reduce((n, group) => n + (main.includes(group[0]) ? 3 : group.some(term => main.includes(term)) ? 2 : 0), 0) }]
  }).sort((a, b) => b.score - a.score).map(result => result.notice)
}

export function deadlinePassed(value: string | null, now: number) {
  if (!value) return false
  // A date-only source does not specify the hour. Keep it visible through that local day.
  const date = Date.parse(value.length === 10 ? `${value}T23:59:59-12:00` : value)
  return Number.isFinite(date) && date < now
}
