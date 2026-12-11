import type { Place } from './factory-suppliers'

type Copy = { zh: string; en: string }
export type MapPoint = [longitude: number, latitude: number]

export type SupplierSite = {
  position: MapPoint
  address: Copy
  description: Copy
  source: string
}

const xuchangEia = 'https://www.xuchang.gov.cn/EpointWebBuilder/frame/ewebeditor/uploadfile/'
const lingjing = { zh: '河南省许昌市建安区灵井镇工业园区', en: "Lingjing Industrial Park, Jian'an District, Xuchang, Henan" }
const eia2020 = { zh: '2020 年环评公示项目中心，坐标基准未说明，非厂门入口', en: 'Project center from the 2020 environmental filing. Datum unspecified; not the plant entrance.' }
const projectCenter = { zh: '环评公示项目点位，非厂门入口；到访前请核实', en: 'Project location from an environmental filing. Not the plant entrance. Confirm before visiting.' }
const dms = (degrees: number, minutes: number, seconds: number) => degrees + minutes / 60 + seconds / 3600
const hairId = (name: string) => 'hair-' + encodeURIComponent(name)

export const supplierSites: Readonly<Partial<Record<string, SupplierSite>>> = {
  dji: {
    position: [113.937989, 22.580354],
    address: { zh: '广东省深圳市南山区西丽街道仙元路53号大疆天空之城 T2', en: 'T2, DJI Sky City, 53 Xianyuan Road, Xili, Nanshan, Shenzhen' },
    description: { zh: '总部办公园区点位，非生产厂址', en: 'Headquarters campus, not a manufacturing plant' },
    source: 'https://www.wikidata.org/wiki/Q86728975#P625',
  },
  [hairId('许昌市建安区创宸发制品有限公司')]: {
    position: [113.684222, 34.058479],
    address: lingjing,
    description: eia2020,
    source: xuchangEia + '20201222134706795.pdf#page=84',
  },
  [hairId('许昌继晟发制品有限公司')]: {
    position: [113.684742, 34.057587],
    address: lingjing,
    description: eia2020,
    source: xuchangEia + '20201231102255188.pdf#page=82',
  },
  [hairId('河南瑞贝卡发制品股份有限公司')]: {
    position: [dms(113, 49, 2.15243), dms(34, 6, 5.73159)],
    address: { zh: '河南省许昌市尚集产业集聚区昌盛路666号', en: '666 Changsheng Road, Shangji Industrial Zone, Xuchang, Henan' },
    description: { zh: '瑞贝卡纤维发丝生产线项目点位，非总部地址', en: 'Rebecca hair fiber production project. Not the company headquarters.' },
    source: xuchangEia + '20220426101117101.pdf#page=53',
  },
  [hairId('许昌威肯发制品有限公司')]: {
    position: [dms(113, 41, 27.1), dms(34, 3, 1.99)],
    address: { zh: '河南省许昌市建安区灵井镇大慕庄村', en: "Damuzhuang Village, Lingjing, Jian'an District, Xuchang, Henan" },
    description: projectCenter,
    source: xuchangEia + '20241011113530264.pdf#page=76',
  },
  [hairId('许昌长和实业有限公司')]: {
    position: [dms(113, 49, 9.278), dms(34, 5, 55.169)],
    address: { zh: '河南省许昌市建安区先进制造业开发区尚集街与兴平路交汇处', en: "Shangji Street at Xingping Road, Jian'an Advanced Manufacturing Zone, Xuchang, Henan" },
    description: projectCenter,
    source: xuchangEia + '20241011113803860.pdf#page=7',
  },
  [hairId('许昌航源工艺品有限公司')]: {
    position: [dms(113, 46, 34.997), dms(33, 59, 59.719)],
    address: { zh: '河南省许昌市经济技术开发区瑞祥路3655号', en: '3655 Ruixiang Road, Economic and Technological Development Zone, Xuchang, Henan' },
    description: { zh: '2025 年新建项目环评点位，投产状态待核', en: 'New facility location from a 2025 filing. Operating status unconfirmed.' },
    source: 'https://sthjj.xuchang.gov.cn/BigFileUpLoadStorage/temp/2025-03-13/1f580b9e-371f-4704-a3eb-bbec0dce14cd/%E8%AE%B8%E6%98%8C%E8%88%AA%E6%BA%90%E5%B7%A5%E8%89%BA%E5%93%81%E6%9C%89%E9%99%90%E5%85%AC%E5%8F%B8%E9%A1%B9%E7%9B%AE%E7%8E%AF%E5%A2%83%E5%BD%B1%E5%93%8D%E6%8A%A5%E5%91%8A%E8%A1%A8%281%29.pdf#page=6',
  },
  [hairId('许昌源再生发制品有限公司')]: {
    position: [dms(113, 49, 34), dms(34, 5, 38)],
    address: { zh: '河南省许昌市建安区尚集产业集聚区繁荣路中段100号', en: "100 Fanrong Road, Shangji Industrial Zone, Jian'an, Xuchang, Henan" },
    description: projectCenter,
    source: xuchangEia + '20211014150530310.pdf#page=6',
  },
  [hairId('许昌娜芙妮发制品有限公司')]: {
    position: [dms(113, 48, 27.017), dms(34, 0, 3.434)],
    address: { zh: '河南省许昌市经济技术产业集聚区瑞祥路2087号', en: '2087 Ruixiang Road, Economic and Technological Industrial Zone, Xuchang, Henan' },
    description: projectCenter,
    source: 'https://sthjj.xuchang.gov.cn/BigFileUpLoadStorage/temp/2023-05-22/d9b121a9-ffa5-40da-a170-5fc42a5e26b8/' + encodeURIComponent('许昌娜芙妮发制品有限公司年产180万条发制品项目全本.pdf') + '#page=6',
  },
  [hairId('许昌市建安区金福源发制品有限公司')]: {
    position: [dms(113, 49, 16), dms(34, 5, 38)],
    address: { zh: '河南省许昌市建安区尚集产业集聚区滨河路南段东侧', en: "East side of Binhe Road South, Shangji Industrial Zone, Jian'an, Xuchang, Henan" },
    description: projectCenter,
    source: xuchangEia + '20210916110914486.pdf#page=6',
  },
  gree: {
    position: [113.499791, 22.239581],
    address: { zh: '广东省珠海市香洲区金鸡路789号格力厂区50栋', en: 'Building 50, Gree campus, 789 Jinji Road, Xiangzhou, Zhuhai, Guangdong' },
    description: { zh: '格力新材料生产点位，位于格力电器厂区内', en: 'Gree New Materials production project, within the Gree Electric campus.' },
    source: 'https://ssthjj.zhuhai.gov.cn/attachment/0/441/441744/3937952.pdf#page=20',
  },
}

export type ExportDestination = {
  country: Copy
  labelPoint: MapPoint
  product: Copy
  period: Copy
  volume: Copy
  source: string
}

// Specific supplier / product / period rankings, independent of national export data.
export const exportDestinations: Readonly<Partial<Record<string, ExportDestination>>> = {
  'chery-vehicles': {
    country: { zh: '俄罗斯', en: 'Russia' },
    labelPoint: [89, 59],
    product: { zh: '奇瑞系乘用车（集团口径）', en: 'Chery passenger cars (group-wide)' },
    period: { zh: '2024 年', en: '2024' },
    volume: { zh: '约 32.5 万辆', en: 'Approx. 325,000 vehicles' },
    source: 'https://www.guandian.cn/article/20260821/588440.html',
  },
  'byd-vehicles': {
    country: { zh: '巴西', en: 'Brazil' },
    labelPoint: [-52, -10],
    product: { zh: '比亚迪乘用车', en: 'BYD passenger cars' },
    period: { zh: '2026 年 1–8 月', en: 'Jan–Aug 2026' },
    volume: { zh: '209,394 辆', en: '209,394 vehicles' },
    source: 'https://auto.gasgoo.com/news/202610/13I70474675C110.shtml',
  },
}

export type SupplierMapSelection = {
  name: Copy
  place: Place
  site?: SupplierSite
  destination?: ExportDestination
}

export function destinationArc(from: MapPoint, to: MapPoint): MapPoint[] {
  const dLng = ((to[0] - from[0] + 540) % 360) - 180
  const lift = Math.min(26, Math.abs(dLng) / 5)
  return Array.from({ length: 49 }, (_, i) => {
    const fraction = i / 48
    const lat = from[1] + (to[1] - from[1]) * fraction
    return [from[0] + dLng * fraction, lat + lift * 4 * fraction * (1 - fraction)]
  })
}
