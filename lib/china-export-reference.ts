export const exportYears = [2023, 2024, 2025]

// Selected customs product lines, by annual export value in CNY 100 million.
export const exportLines = [
  { zh: '自动数据处理设备及其零部件', en: 'Data processing equipment & parts', amounts: [13187, 14661, 14530] },
  { zh: '集成电路', en: 'Integrated circuits', amounts: [9568, 11352, 14442] },
  { zh: '服装及衣着附件', en: 'Apparel & clothing accessories', amounts: [11206, 11326, 10822] },
  { zh: '纺织纱线、织物及其制品', en: 'Textile yarn, fabrics & articles', amounts: [9454, 10102, 10205] },
  { zh: '汽车（含底盘）', en: 'Motor vehicles (including chassis)', amounts: [7165, 8347, 10183] },
  { zh: '手机', en: 'Mobile phones', amounts: [9797, 9559, 8696] },
  { zh: '塑料制品', en: 'Plastic articles', amounts: [7090, 7549, 7487] },
  { zh: '家用电器', en: 'Household appliances', amounts: [6174.2, 7121.4, 6888.5] },
  { zh: '钢材', en: 'Steel products', amounts: [5929, 5950, 5911] },
  { zh: '家具及其零件', en: 'Furniture & parts', amounts: [4517, 4830, 4559] },
] as const

export const exportSources = [
  { zh: '国家统计局 2023 年公报', en: 'NBS 2023', href: 'https://www.stats.gov.cn/sj/zxfb/202402/t20240228_1947915.html' },
  { zh: '国家统计局 2024 年公报', en: 'NBS 2024', href: 'https://www.stats.gov.cn/sj/zxfb/202502/t20250228_1958817.html' },
  { zh: '国家统计局 2025 年公报', en: 'NBS 2025', href: 'https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html' },
  { zh: '海关 2023 年家电数据（转载）', en: 'Customs 2023 appliance data (republished)', href: 'https://www.gtradedata.com/news/8840.html' },
  { zh: '海关 2024–2025 年家电数据', en: 'Customs 2024–2025 appliance data', href: 'https://fdi.mofcom.gov.cn/come-datatongji-con.html?id=16671' },
]
