import type { FactorySupplier, Place, ProductCategory } from './factory-suppliers'
import { supplierSites } from './supplier-map-evidence'
import { streetAddresses } from './supplier-street-addresses'

const B = (zh: string, en: string) => ({ zh, en })
const catalog = {
  wig: ['假发头套', 'Full wigs', 'fullWigs'],
  humanWig: ['人发头套', 'Human hair wigs', 'fullWigs', 'humanHair'],
  lace: ['蕾丝假发', 'Lace wigs', 'fullWigs'],
  fiberWig: ['化纤假发', 'Synthetic wigs', 'fullWigs', 'syntheticHair'],
  piece: ['发块 / 补发片', 'Hairpieces & toppers', 'hairpieces'],
  hair: ['人发制品', 'Human hair products', 'humanHair'],
  fiber: ['化纤发制品', 'Synthetic hair products', 'syntheticHair'],
  weft: ['工艺发条 / 发帘', 'Hair wefts', 'hairWefts'],
  humanWeft: ['人发发条', 'Human hair wefts', 'hairWefts', 'humanHair'],
  dyed: ['人造色发发条', 'Coloured hair wefts', 'hairWefts'],
  training: ['教习头', 'Mannequin training heads', 'trainingHeads'],
  extension: ['接发', 'Hair extensions', 'extensions'],
  tape: ['胶片接发', 'Tape-in extensions', 'extensions'],
  clip: ['卡子接发', 'Clip-in extensions', 'extensions'],
  processing: ['发制品加工', 'Hair processing', 'hairProcessing'],
  bulk: ['档发 / 人发加工', 'Bulk human hair', 'humanHair', 'hairProcessing'],
  accessory: ['假发头饰', 'Wig accessories', 'hairProcessing'],
} as const satisfies Record<string, readonly [string, string, ...ProductCategory[]]>

type Item = keyof typeof catalog
type Location = Pick<FactorySupplier, 'addressType' | 'address' | 'addressPrecision'>
type Profile = {
  name: string
  en?: string
  place: Place
  location: Location
  products: Item[]
  description: FactorySupplier['about']
  sources: FactorySupplier['sources']
  sourceUnavailable?: boolean
  contact?: FactorySupplier['contact']
  keywords?: string[]
}

const area = (zh: string, en: string): Location => ({
  addressType: 'region', addressPrecision: 'district', address: B(zh, en),
})
const business = (zh: string, en: string): Location => ({ addressType: 'public', address: B(zh, en) })
const filedHairProjects: Profile[] = [
  { name: '许昌源再生发制品有限公司', en: 'Xuchang Yuanzaisheng Hair Products Co., Ltd.', products: ['weft'] as Item[],
    description: B('公开环评资料列有工艺发条生产项目。', 'Public environmental filings list a hair weft manufacturing project.') },
  { name: '许昌娜芙妮发制品有限公司', en: 'Xuchang Nafuni Hair Products Co., Ltd.', products: ['processing'] as Item[],
    description: B('公开环评资料列有发制品生产项目。', 'Public environmental filings list a hair products manufacturing project.') },
  { name: '许昌市建安区金福源发制品有限公司', en: "Jinfuyuan Hair Products Co., Ltd., Jian'an, Xuchang", products: ['weft'] as Item[],
    description: B('公开环评资料列有工艺发条生产技改项目。', 'Public environmental filings list a hair weft manufacturing upgrade.') },
  { name: '许昌长和实业有限公司', en: 'Xuchang Changhe Industrial Co., Ltd.', products: ['processing'] as Item[],
    description: B('公示资料列有发制品生产车间改扩建项目。', 'Public filings describe a hair products workshop expansion.') },
  { name: '许昌航源工艺品有限公司', en: 'Xuchang Hangyuan Crafts Co., Ltd.', products: ['training', 'processing'] as Item[],
    description: B('公示项目涉及教习头和发制品；目前是否投产待核。', 'The filing covers mannequin training heads and hair products. Operating status is unconfirmed.') },
].map<Profile>(profile => {
  const site = supplierSites['hair-' + encodeURIComponent(profile.name)]!
  return { ...profile, place: 'xuchang', location: { addressType: 'public', address: site.address }, sources: [site.source] }
})
const tiantaiSite = streetAddresses['许昌天泰实业有限公司']!
const tiantaiProfile: Profile = {
  name: '许昌天泰实业有限公司',
  en: 'Xuchang Tiantai Industrial Co., Ltd.',
  place: 'xuchang',
  products: ['weft'],
  description: B('环评报告列有工艺发条生产线技术改造项目。', 'The environmental filing lists a hair weft production upgrade.'),
  location: { addressType: 'base', address: tiantaiSite.address },
  sources: [tiantaiSite.source],
}
const xuchang = area('河南省许昌市', 'Xuchang, Henan')
const weidu = area('河南省许昌市魏都区', 'Weidu, Xuchang, Henan')
const jianan = area('河南省许昌市建安区', 'Jian’an, Xuchang, Henan')
const yuzhou = area('河南省许昌市禹州市', 'Yuzhou, Xuchang, Henan')
const changge = area('河南省许昌市长葛市', 'Changge, Xuchang, Henan')
const zone = area('河南省许昌经济技术开发区', 'Xuchang Economic Development Zone, Henan')
const qingdao = area('山东省青岛市', 'Qingdao, Shandong')
const juancheng = area('山东省菏泽市鄄城县', 'Juancheng, Heze, Shandong')
const henanDirectory = 'https://xcoss.henan.gov.cn/typtfile/20250526/673114bdb4584d4f876d933d5181806f.pdf#page=7'
const inspection = (page: number) => 'https://scjg.xuchang.gov.cn/uploadfile/82906035-bf8a-401e-a3d3-6142a3d86e00/20230306160859826.pdf#page=' + page
const park = 'https://www.xuchang.gov.cn/EpointWebBuilder/frame/ewebeditor/uploadfile/20240911165223951.pdf#page=76'

const profiles: Profile[] = [
  {
    name: '河南瑞贝卡发制品股份有限公司', en: 'Henan Rebecca Hair Products Co., Ltd.', place: 'xuchang',
    location: business('河南省许昌市瑞贝卡大道666号', '666 Rebecca Avenue, Xuchang, Henan'),
    products: ['humanWig', 'fiberWig', 'humanWeft'],
    description: B('生产人发和化纤假发、工艺发条，业务邮箱来自河南省源头工厂名录。', 'Makes human and synthetic hair wigs and wefts. Business email from the Henan factory directory.'),
    sources: [henanDirectory, 'https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?id=12561545&stockid=600439'],
    contact: { type: 'general', email: 'rebeccaoffice@163.com' },
  },
  {
    name: '青岛翔和钺发制品有限公司', en: 'Qingdao Xianghe Hair Products', place: 'qingdao',
    location: business('山东省青岛市北江路66号新时代16-2-103', '16-2-103, New Era, 66 Beijiang Road, Qingdao, Shandong'),
    products: ['wig', 'extension', 'tape'],
    description: B('生产接发和发套，官网列出 OEM 生产及小批量接单服务。', 'Produces wigs and extensions, with OEM and small-batch orders listed on its website.'),
    sources: ['https://m.b2b168.org/card/xiangheyue/'],
    contact: { type: 'sales', phone: '+86 532 86970259', email: 'info@xianghehair.com' },
  },
  {
    name: '河南瑞美真发股份有限公司', en: 'Henan Ruimei Hair Products Co., Ltd.', place: 'xuchang',
    location: business('河南省许昌市魏都工业园金黄大道888号', '888 Jinhuang Avenue, Weidu Industrial Park, Xuchang, Henan'),
    products: ['wig', 'humanWeft'], keywords: ['艾瑞美', 'IREMY'],
    description: B('研发、制造时尚假发和人发制品。公开电话为国内客服渠道。', 'Develops and produces fashion wigs and human hair products. The phone number is for domestic customer service.'),
    sources: [inspection(5), 'https://www.ruimeihair.com/contactus.asp'],
    contact: { type: 'service', phone: '400-886-1117' },
  },
  {
    name: '鄄城县兴贸工艺品有限公司', en: 'Juancheng County Xingmao Crafts Co., Ltd.', place: 'heze', location: juancheng,
    products: ['hair', 'wig', 'weft', 'extension', 'clip', 'tape'],
    description: B('生产和出口真人接发，产品包括发帘、卡子发和粘胶发。', 'Manufactures human hair extensions for export, including clip-ins and tape-ins.'),
    sources: ['https://www.xingmaohair.com.cn/col.jsp?id=101'], sourceUnavailable: true,
  },
  {
    name: '邵阳美丽来发制品有限公司', en: 'Shaoyang Meililai Hair Products', place: 'shaoyang',
    location: area('湖南省邵阳市', 'Shaoyang, Hunan'), products: ['wig', 'processing'],
    description: B('湖南省商务厅报道其假发生产车间，涵盖梳发、排发、手卷和造型等工序。', 'A Hunan commerce department report documents its wig production, from combing and wefting to curling and styling.'),
    sources: ['https://swt.hunan.gov.cn/swt/hnswt/zt/HistArchive/hnswzsn/szfc/202210/t20221014_879849113395991424.html'],
  },
  {
    name: 'Guangzhou Hot Beauty Hair Products Co., Ltd.', place: 'guangzhou',
    location: business('广州市白云区 Tian Rui Building B 座 1518–1536', '1518–1536, Plaza B, Tian Rui Building, Baiyun, Guangzhou'),
    products: ['humanWig', 'lace', 'weft'],
    description: B('企业官网列有真人假发、蕾丝头套、发束和定制服务。地址为对外联络点。', 'Lists human hair wigs, lace wigs, bundles and custom orders. The address is its public contact point.'),
    sources: ['https://www.hotbeautyhairwholesale.com/en/contact.html'],
    contact: { type: 'sales', url: 'https://www.hotbeautyhairwholesale.com/en/contact.html' },
  },
  {
    name: 'Taihe Hongyuan Hair Products Co., Ltd.', place: 'fuyang',
    location: area('安徽省阜阳市太和县城西工业园', 'West Town Industrial Park, Taihe, Fuyang, Anhui'),
    products: ['hair', 'processing'],
    description: B('企业官网披露太和生产地址，业务涉及多种来源的人发加工。', 'The company lists its Taihe industrial park address and processes human hair from multiple origins.'),
    sources: ['https://www.hongyuanhair.com/'], contact: { type: 'general', url: 'https://www.hongyuanhair.com/' },
  },
  {
    name: '许昌富鑫发制品有限公司', en: 'Xuchang Fuxin Hair Products', place: 'xuchang', location: jianan,
    products: ['humanWeft'],
    description: B('河南省源头工厂名录收录企业。许昌市抽查表列出其人发发条。', 'Listed in Henan’s factory directory and Xuchang’s inspection records for human hair wefts.'),
    sources: [henanDirectory, inspection(5)], contact: { type: 'sales', email: 'foxen01@163.com' },
  },
  {
    name: '许昌奥蕴实业有限公司', en: 'Xuchang Aoyun Industrial', place: 'xuchang', location: xuchang,
    products: ['processing'], keywords: ['Beaudiva'], contact: { type: 'sales', email: 'sales01@beaudiva.com' },
    description: B('列入河南省跨境电商产业带发制品源头工厂名录，公开国际业务邮箱。', 'A hair products supplier with an international sales email in Henan’s factory directory.'),
    sources: [henanDirectory],
  },
  {
    name: '许昌龙盈实业集团有限公司', en: 'Xuchang Longying Industrial Group', place: 'xuchang', location: xuchang,
    products: ['processing'], keywords: ['AliPearl'],
    description: B('河南省源头工厂名录中的发制品企业，公示网址为 AliPearl Hair。', 'Henan’s factory directory lists this hair products supplier with the AliPearl Hair website.'),
    sources: [henanDirectory], contact: { type: 'general', url: 'https://www.alipearlhair.com/' },
  },
  {
    name: '河南省神龙发艺有限公司', en: 'Henan Shenlong Hair Products', place: 'xuchang', location: xuchang,
    products: ['processing'], description: B('河南省跨境电商产业带源头工厂名录中的发制品企业。', 'Listed under hair products in Henan’s cross-border e-commerce factory directory.'),
    sources: [henanDirectory], contact: { type: 'general', url: 'https://jazzhair.m.en.alibaba.com/' },
  },
  {
    name: '青岛新秀发假发工厂', en: 'Qingdao Xinxiufa', place: 'qingdao', location: qingdao,
    products: ['humanWig', 'piece'], keywords: ['男士补发', '女士补发', '贴牌', 'OEM'],
    description: B('品牌官网列有男女补发片、整顶假发及来样定制，支持门店供货和贴牌。', 'The brand offers custom full wigs, men’s hair systems and women’s toppers for retail and OEM orders.'),
    sources: ['https://xinxiufa.com/'], contact: { type: 'sales', url: 'https://xinxiufa.com/' },
  },
  {
    name: '鄄城县庆辉发制品有限公司', en: 'Juancheng County Qinghui Hair Products Co., Ltd.', place: 'heze', location: juancheng,
    products: ['humanWeft', 'clip', 'extension'], keywords: ['微环接发', '手织发帘', 'micro ring', 'hand-tied'],
    description: B('工厂产品包括手织和机织发帘、预粘接发及微环接发。', 'Offers hand-tied and machine wefts, pre-bonded hair and micro-ring extensions.'),
    sources: ['https://www.qinghui-hair.com/', 'https://hs.bianmachaxun.com/qcc_company/details/955424'],
    contact: { type: 'sales', url: 'https://www.qinghui-hair.com/' },
  },
  {
    name: '鄄城鑫达发制品有限公司', en: 'Juancheng Xinda Hair Products', place: 'heze', location: juancheng,
    products: ['extension', 'weft', 'training', 'fiber'],
    description: B('企业官网列有发帘、预粘接发、合成发和美发训练头。', 'Lists wefts, pre-bonded extensions, synthetic hair and training heads.'),
    sources: ['https://www.xindahair.cn/cn/about-us.html', 'https://www.xindahair.cn/cn/products/pre-bonded-hair-26-1.html'],
    contact: { type: 'sales', email: 'kevin@xindahair.cn' },
  },
  {
    name: 'Chinee Hair Co., Ltd.', place: 'guangzhou',
    location: business('广东省广州市海珠区工业大道南855号', '855 South Industrial Avenue, Haizhu, Guangzhou'),
    products: ['humanWig', 'lace', 'extension', 'piece'], keywords: ['男士补发', 'OEM'],
    description: B('产品包括蕾丝头套、男士补发系统与真人接发，官网列有 OEM 产品。', 'Offers lace wigs, men’s replacement systems and human hair extensions, including OEM products.'),
    sources: ['https://www.china-hairs.com/'],
  },
  {
    name: 'BEHAIR', place: 'guangzhou',
    location: business('广州市白云区石井街道西槎路聚源街50号 B 座904室', 'B-904, 50 Juyuan Street, Xicha Road, Shijing, Baiyun, Guangzhou'),
    products: ['humanWig', 'lace'], description: B('该品牌提供真人假发定制和批量询价，具体厂址请与业务方确认。', 'The brand accepts custom human hair wig requests and wholesale inquiries. Confirm the production site before visiting.'),
    sources: ['https://www.hdlacefrontwig.com/contact-us/'], contact: { type: 'sales', url: 'https://www.hdlacefrontwig.com/contact-us/' },
  },
]

const developmentZone = {
  '许昌美士尼发制品有限公司': '20230328/956f1bca-04a0-4ba5-83f3-04dad7209cc8',
  '许昌鸿洋生化实业发展有限公司': '20230423/40fa4e7b-599e-43e0-9362-6f8ce4e41878',
  '许昌优丽加发制品有限公司': '20230328/272dcb4d-4976-4e49-85de-cc1f3e5a037b',
  '许昌兴林实业有限公司': '20230328/714dd302-5dcd-4b0e-93be-b14b270ae56c',
  '许昌龙正美发饰品有限公司': '20230328/d7058c1e-8ab4-4f31-a8de-865e9dc4f18b',
  '许昌优发实业有限公司': '20230328/85804677-482c-41e8-a430-384bee154d33',
  '许昌蕴隆发制品有限公司': '20230328/fd79e879-f4df-4109-86fb-f519282d5f12',
  '许昌纤百瑞实业有限公司': '20230328/a41eb084-0a35-47c9-a616-0c24677f2de6',
  '许昌锐格亚发制品有限公司': '20230328/0a7ccb10-3164-4ba1-82fd-b0e77c605f43',
  '许昌奇迹发制品有限公司': '20230328/045927b4-29cc-493c-b5c9-a3cc3ba27dcb',
  '许昌浩源发制品有限公司': '20230328/a823e283-d8e5-4200-a469-2b5f82a8c2bb',
  '许昌大地实业有限公司': '20230328/bafbcb67-b85d-4b5d-a35b-92cd92799bf8',
  '许昌世元工贸有限公司': '20230328/962c9d39-e0ba-42a4-bdb1-fd7f9062f6e2',
  '许昌龙生源发制品有限公司': '20230328/73e2abe6-9e4a-4183-ad72-c6d26b712899',
  '许昌振雨发制品有限公司': '20230328/4109c9fb-4b3b-4889-8d85-79a4b16ad1db',
  '许昌卓瑞丝工贸有限公司': '20230328/13c9e970-29e9-456c-8057-72f00e4168dc',
  '许昌恒源发制品股份有限公司': '20230328/9ede36a7-346a-4335-8b2f-67d15c14fff5',
  '许昌市鸿龙发制品有限公司': '20230328/ca19d070-06d9-46b3-aa95-41c7fcac94b6',
  '许昌雅润工艺品有限公司': '20230328/3b54604f-4083-4e92-aefd-6b5bb2ab97aa',
  '许昌戴尔雅工艺品有限公司': '20230328/fc0391dc-8db2-441a-91aa-15d2c57a7320',
  '许昌冰洋实业有限公司': '20230328/5cb101d5-eae9-4136-af1c-da7a213803a8',
  '许昌市永传发制品有限公司': '20230328/2bbd3821-03f9-458b-afe5-4f35775b4862',
} as const

const zoneListings: [keyof typeof developmentZone, Item[], Location?][] = [
  ['许昌美士尼发制品有限公司', ['bulk', 'humanWeft', 'extension', 'wig', 'training']],
  ['许昌鸿洋生化实业发展有限公司', ['fiber', 'processing']],
  ['许昌优丽加发制品有限公司', ['processing'], area('许昌经济技术开发区长庆街', 'Changqing Street, Xuchang Economic Development Zone')],
  ['许昌兴林实业有限公司', ['processing'], business('许昌经济开发区瑞祥与开元路交叉口北1147号', '1147 north of Ruixiang and Kaiyuan Road, Xuchang Economic Development Zone')],
  ['许昌龙正美发饰品有限公司', ['weft'], area('许昌经济技术开发区阳光大道西段', 'West Yangguang Avenue, Xuchang Economic Development Zone')],
  ['许昌优发实业有限公司', ['hair', 'fiber', 'weft']],
  ['许昌蕴隆发制品有限公司', ['hair', 'wig']],
  ['许昌纤百瑞实业有限公司', ['humanWig', 'piece', 'weft'], business('许昌市瑞祥路财源孵化基地 C 楼 2 层', 'Floor 2, Block C, Caiyuan Incubator, Ruixiang Road, Xuchang')],
  ['许昌锐格亚发制品有限公司', ['humanWeft', 'piece', 'humanWig']],
  ['许昌奇迹发制品有限公司', ['training', 'humanWig', 'piece', 'weft'], business('许昌市阳光大道西段科技创业园2号楼3层', '3F, Building 2, Science and Technology Park, West Yangguang Avenue, Xuchang')],
  ['许昌浩源发制品有限公司', ['weft', 'wig', 'fiber', 'training'], area('许昌市许繁路一公里处', 'Xufan Road, kilometre 1, Xuchang')],
  ['许昌大地实业有限公司', ['hair', 'wig', 'weft', 'fiber', 'accessory']],
  ['许昌世元工贸有限公司', ['humanWig', 'humanWeft', 'piece', 'fiber'], weidu],
  ['许昌龙生源发制品有限公司', ['wig', 'piece', 'weft', 'bulk'], weidu],
  ['许昌振雨发制品有限公司', ['bulk'], business('许昌经济技术开发区阳光大道南侧科技创业园综合办公楼2楼', '2F, Administration Building, Science and Technology Park, Yangguang Avenue, Xuchang')],
  ['许昌卓瑞丝工贸有限公司', ['processing'], business('许昌经济技术开发区阳光大道南侧科技创业园综合办公楼2楼', '2F, Administration Building, Science and Technology Park, Yangguang Avenue, Xuchang')],
  ['许昌恒源发制品股份有限公司', ['wig', 'piece', 'training', 'weft']],
  ['许昌市鸿龙发制品有限公司', ['wig', 'piece', 'weft']],
  ['许昌雅润工艺品有限公司', ['bulk'], area('许昌经济技术开发区瑞祥路西段', 'West Ruixiang Road, Xuchang Economic Development Zone')],
  ['许昌戴尔雅工艺品有限公司', ['bulk', 'processing'], area('许昌经济技术开发区瑞祥路西段', 'West Ruixiang Road, Xuchang Economic Development Zone')],
  ['许昌冰洋实业有限公司', ['hair', 'fiber', 'humanWeft', 'piece'], weidu],
  ['许昌市永传发制品有限公司', ['hair', 'fiber', 'wig', 'training']],
]

for (const [name, products, location = zone] of zoneListings) {
  profiles.push({
    name, place: 'xuchang', products, location,
    description: B('许昌经开区 2023 年企业名录所列发制品企业，具体供货范围请向企业核实。', 'Hair products supplier in the 2023 Xuchang development zone directory. Confirm its current product range directly.'),
    sources: [`https://gjxcjkq.xuchang.gov.cn/yqqy/011002/${developmentZone[name]}.html`],
  })
}

// The 2022 inspection listed individual samples. Keep one row per producer, not per sample.
const inspected: [string, Location, number, Item[]][] = [
  ['禹州市伊贝尔工艺品有限公司', yuzhou, 3, ['humanWig']],
  ['禹州市兴辉发制品有限公司', yuzhou, 3, ['piece', 'humanWeft']],
  ['许昌乐迪尔实业有限公司', jianan, 3, ['dyed', 'humanWeft']],
  ['许昌天成工贸有限公司', jianan, 3, ['wig', 'humanWeft']],
  ['长葛市龙鑫工艺品有限公司', changge, 3, ['humanWeft']],
  ['许昌甲泰发制品有限公司', jianan, 3, ['dyed', 'humanWeft']],
  ['长葛市瑞丽发饰品有限公司', changge, 3, ['humanWeft']],
  ['长葛市顺鑫发制品有限公司', changge, 3, ['humanWeft']],
  ['许昌爱尚发制品有限公司', changge, 4, ['humanWig', 'humanWeft']],
  ['许昌初捷发制品有限公司', jianan, 4, ['humanWig', 'humanWeft']],
  ['许昌普瑞特工艺饰品有限公司', jianan, 4, ['humanWeft', 'training']],
  ['河南亿城发制品有限公司', jianan, 4, ['dyed', 'humanWeft']],
  ['许昌万美达实业有限公司', jianan, 4, ['training']],
  ['河南东恒发业有限公司', jianan, 4, ['humanWig', 'humanWeft']],
  ['许昌豫之隆商贸有限公司', weidu, 4, ['accessory', 'wig']],
  ['许昌文雅发制品有限公司', weidu, 4, ['accessory', 'humanWeft']],
  ['许昌市建安区创宸发制品有限公司', jianan, 4, ['wig', 'dyed']],
  ['许昌市建安区盈顺发制品有限公司', jianan, 4, ['wig', 'humanWeft']],
  ['许昌德晨发制品有限公司', jianan, 4, ['humanWeft']],
  ['许昌县申美发制品有限公司', jianan, 4, ['humanWeft']],
  ['许昌华硕发制品有限公司', jianan, 4, ['humanWeft']],
  ['许昌市建安区芭莎家居有限公司', jianan, 4, ['dyed', 'humanWig']],
  ['许昌市建安区圣源发制品有限公司', jianan, 5, ['dyed']],
  ['许昌威肯发制品有限公司', jianan, 5, ['humanWeft']],
  ['许昌市爱林发制品有限公司', jianan, 5, ['humanWeft']],
  ['许昌恒隆发制品有限公司', jianan, 5, ['humanWeft']],
  ['许昌瑞银发制品有限公司', jianan, 5, ['training']],
  ['许昌迈博发艺有限公司', jianan, 5, ['humanWig']],
  ['许昌贺宇实业有限公司', jianan, 5, ['humanWeft']],
  ['许昌艾瑞尔实业有限公司', jianan, 5, ['dyed']],
  ['许昌靓华发制品有限公司', jianan, 5, ['humanWeft']],
  ['许昌名秀实业有限公司', jianan, 5, ['training']],
  ['许昌睿诚工艺品有限公司', jianan, 5, ['humanWeft']],
  ['许昌鑫辉发制品有限公司', jianan, 5, ['humanWeft']],
  ['许昌福盛瑞饰品有限公司', jianan, 5, ['dyed', 'humanWeft']],
  ['许昌赞派工艺品有限公司', weidu, 5, ['humanWig']],
  ['许昌发丝卡工艺品有限公司', weidu, 5, ['humanWig']],
  ['长葛市正昕发饰品有限公司', changge, 5, ['humanWeft']],
  ['长葛市金源发制品有限公司', changge, 5, ['humanWeft']],
  ['许昌秀景发制品有限公司', weidu, 6, ['dyed', 'humanWeft']],
  ['愉君发品（许昌）有限公司', weidu, 6, ['humanWeft']],
  ['许昌兄弟发制品有限公司', weidu, 6, ['humanWeft']],
  ['禹州市恒发发制品有限公司', yuzhou, 6, ['humanWeft']],
  ['禹州市瑞昂发制品有限公司', yuzhou, 6, ['humanWeft']],
  ['禹州市千代工艺品有限公司', yuzhou, 6, ['humanWeft']],
]

for (const [name, location, page, products] of inspected) {
  profiles.push({
    name, place: 'xuchang', products, location,
    description: B('许昌市 2022 年抽查表中的生产单位。标签对应当年抽查样品，当前经营及接单情况待核。', 'Producer in Xuchang’s 2022 inspection records. Tags describe sampled products, not current availability.'),
    sources: name === '许昌市建安区芭莎家居有限公司' ? [inspection(4), inspection(5)] : [inspection(page)],
  })
}

const parkListings: [string, Item[]][] = [
  ['许昌赢海工艺品有限公司', ['weft', 'wig', 'training']],
  ['许昌绽放发制品有限公司', ['weft']],
  ['许昌连众实业有限公司', ['weft', 'wig', 'piece']],
  ['许昌继晟发制品有限公司', ['weft', 'wig', 'piece']],
  ['许昌美锦发制品有限公司', ['weft', 'wig', 'piece']],
  ['许昌县千尺发制品有限公司', ['weft', 'wig']],
  ['许昌市建安区宝洋发制品有限公司', ['hair', 'fiber']],
]
for (const [name, products] of parkListings) {
  profiles.push({
    name, place: 'xuchang', products, location: xuchang,
    description: B('许昌市政府公开的园区资料列出了该企业及产品，当前产能及接单状态待核。', 'The manufacturer and its products appear in a Xuchang industrial park report. Verify current capacity directly.'),
    sources: [park],
  })
}

const supplierListings: [string, Place, Location, Item[], string][] = [
  ['青岛佳兰美发制品有限公司', 'qingdao', area('山东省青岛市胶州市', 'Jiaozhou, Qingdao, Shandong'), ['humanWig', 'lace'], 'https://garlandwig.gys.cn/'],
  ['青岛盛阳发制品有限公司', 'qingdao', area('青岛胶州市南关工业园童心路', 'Tongxin Road, Nanguan Industrial Park, Jiaozhou, Qingdao'), ['wig'], 'https://shengyangfazhi.gys.cn/'],
  ['青岛双叶发制品有限公司', 'qingdao', qingdao, ['lace', 'humanWig', 'weft', 'piece'], 'https://shuangyewig.gys.cn/'],
  ['青岛德润发制品有限公司', 'qingdao', business('青岛市李沧区苏宁大厦A座1505', 'A-1505, Suning Building, Licang, Qingdao'), ['wig', 'piece'], 'https://m.b2b168.org/card/derunjiafa/'],
  ['胶州鼎尚发制品厂', 'qingdao', area('青岛胶州市阜安工业园', 'Fu’an Industrial Park, Jiaozhou, Qingdao'), ['humanWig', 'piece'], 'https://m.b2b168.org/card/dingshangjiafa/'],
  ['Juancheng Shangkai Hair Products Factory', 'heze', area('山东省菏泽市鄄城县第二发制品产业园', 'Second Hair Industrial Park, Juancheng, Heze'), ['tape', 'clip', 'weft'], 'https://www.made-in-china.com/showroom/lxm5-5/'],
  ['Juancheng Yitai Hair Products Co., Ltd.', 'heze', area('山东省菏泽市鄄城县富春镇', 'Fuchun Town, Juancheng, Heze'), ['humanWig', 'lace', 'extension'], 'https://www.made-in-china.com/showroom/04e9ed9b8069cd25/'],
  ['Anhui Jinruixiang Hair Products Co., Ltd.', 'fuyang', area('安徽省阜阳市太和县城关镇工业园', 'Chengguan Industrial Park, Taihe, Fuyang'), ['hair', 'extension', 'training', 'piece'], 'https://www.made-in-china.com/showroom/ahjrxhair/'],
  ['Qingdao Wigs Products Co. Ltd.', 'qingdao', qingdao, ['humanWig', 'piece'], 'https://www.made-in-china.com/showroom/huierwig393'],
  ['Qingdao Xinguanya Hair Co., Ltd.', 'qingdao', business('青岛市重庆南路99号', '99 Chongqing South Road, Qingdao'), ['humanWig', 'lace', 'extension', 'piece'], 'https://www.made-in-china.com/showroom/xgywig/'],
  ['Qing Dao Premium Hair Products Co., Ltd.', 'qingdao', area('青岛市海尔路', 'Haier Road, Qingdao'), ['lace', 'wig', 'extension'], 'https://www.made-in-china.com/showroom/premiumlacewig/'],
  ['Xuchang Taqi Craft Co., Ltd.', 'xuchang', business('许昌市朝阳路2308号', '2308 Chaoyang Road, Xuchang'), ['wig'], 'https://www.made-in-china.com/showroom/d27fcbcc380d890b/'],
  ['Xuchang Jinshun Hair Company', 'xuchang', area('许昌市文峰路南段', 'South Wenfeng Road, Xuchang'), ['hair'], 'https://www.made-in-china.com/showroom/cherry521/'],
  ['Xuchang Blonde Hair Products Co., Ltd.', 'xuchang', area('许昌市尚集开发区', 'Shangji Development Zone, Xuchang'), ['wig', 'hair', 'piece', 'extension'], 'https://www.made-in-china.com/showroom/laurazhang9999/'],
]

for (const [name, place, location, products, url] of supplierListings) {
  profiles.push({
    name, place, location, products, sources: [url],
    description: B('产品及地点据供应商在行业平台的自述，尚未独立核实厂址和接单能力。', 'Products and area are self-reported on a supplier platform. The plant address and capacity have not been independently verified.'),
  })
}

export const hairSuppliers: FactorySupplier[] = [...profiles, ...filedHairProjects, tiantaiProfile].map(profile => {
  const items = profile.products.map(key => catalog[key])
  const categories = Array.from(new Set(items.flatMap(([, , ...keys]) => keys)))
  return {
    id: 'hair-' + encodeURIComponent(profile.name), industry: 'hair', place: profile.place,
    name: B(profile.name, profile.en || profile.name),
    ...profile.location,
    about: profile.description,
    products: items.map(([zh, en]) => B(zh, en)), categories,
    contact: profile.contact || { type: 'unlisted' },
    sources: profile.sources,
    sourceUnavailable: profile.sourceUnavailable,
    keywords: ['假发厂', '假发工厂', '假发与发制品', 'wig factory', 'wig factories', 'wigs', 'hair products',
      ...(categories.includes('humanHair') ? ['真人头发', '真发'] : []),
      ...(categories.includes('hairpieces') ? ['补发', 'toupee', 'hair system'] : []),
      ...(profile.keywords || [])],
  }
})
