import type { Place } from './factory-suppliers'
import { leiAddresses } from './supplier-lei-addresses'

type StreetAddress = {
  address: { zh: string; en: string }
  role: 'base' | 'public'
  source: string
  place?: Place
  registration?: { updated: string; status: 'issued' | 'lapsed' }
}

// Exact legal-name matches. A corporate registration is not treated as a production site.
export const streetAddresses: Readonly<Partial<Record<string, StreetAddress>>> = {
  ...Object.fromEntries(leiAddresses.map(([name, zh, en, place, lei, updated, status]): [string, StreetAddress] => [
    name,
    { address: { zh, en }, role: 'public', place: place || undefined, source: 'https://api.gleif.org/api/v1/lei-records/' + lei, registration: { updated, status } },
  ])),
  '许昌富鑫发制品有限公司': {
    address: { zh: '河南省许昌市建安区尚集镇繁荣路与尚德路交叉口', en: "Fanrong Road at Shangde Road, Shangji, Jian'an, Xuchang, Henan" },
    role: 'public',
    source: 'https://www.goworkla.cn/Campustalk/CampustalkDetail?ctid=68bfd8246e4ff75314fc643a',
  },
  '许昌市永传发制品有限公司': {
    address: { zh: '河南省许昌市经济技术开发区屯里路220号', en: '220 Tunli Road, Economic and Technological Development Zone, Xuchang, Henan' },
    role: 'public',
    source: 'https://www.aichangjia.com/factory/104330.html',
  },
  '许昌奥蕴实业有限公司': {
    address: {
      zh: '河南省许昌市建安区尚集产业集聚区滨河路与英豪路交叉口北100米路东',
      en: "East side, 100 m north of Binhe Road and Yinghao Road, Shangji Industrial Zone, Jian'an, Xuchang, Henan",
    },
    role: 'public',
    source: 'https://lei.bloomberg.com/leis/view/655600W1VF9C73MHMW45',
  },
  '广东新标智能家居有限公司': {
    address: {
      zh: '广东省肇庆市四会市东城街道黄岗居委会商业大道东2号',
      en: '2 Shangye East Avenue, Huanggang, Dongcheng, Sihui, Zhaoqing, Guangdong',
    },
    role: 'base',
    place: 'zhaoqing',
    source: 'https://permit.mee.gov.cn/register/library/registerShow.vm?enterid=e6e959b3-ee2a-4eaf-a233-122c5cf53ffe',
  },
  '许昌天泰实业有限公司': {
    address: {
      zh: '河南省许昌市建安区尚集产业集聚区英豪路中段',
      en: "Central Yinghao Road, Shangji Industrial Zone, Jian'an, Xuchang, Henan",
    },
    role: 'base',
    source: 'https://www.xuchang.gov.cn/EpointWebBuilder/frame/ewebeditor/uploadfile/20201022154200648.pdf#page=8',
  },
}

export function hasStreetAddress(address: string) {
  return /大道|大街|街(?!道)|公路|路|巷|胡同/.test(address)
}
