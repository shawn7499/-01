import { syllables } from './supplier-name-syllables'

const roman = new Map(Object.entries(syllables).flatMap(([pinyin, chars]) =>
  Array.from(chars, char => [char, pinyin.replace('v', 'u')] as const)))

const terms = Object.entries({
  '集团股份有限公司': 'Group Co., Ltd.',
  '集团有限公司': 'Group Co., Ltd.',
  '股份有限公司': 'Co., Ltd.',
  '有限责任公司': 'Co., Ltd.',
  '有限公司': 'Co., Ltd.',
  '分公司': 'Branch',
  '集团': 'Group',
  '进出口贸易': 'Import & Export Trading',
  '进出口': 'Import & Export',
  '国际贸易': 'International Trade',
  '工贸': 'Industry & Trade',
  '商贸': 'Trading',
  '贸易': 'Trading',
  '贸易部': 'Trading Office',
  '商行': 'Trading Firm',
  '经营部': 'Business Office',
  '加工厂': 'Processing Factory',
  '制造厂': 'Manufacturing Plant',
  '制品厂': 'Products Factory',
  '厂': 'Factory',
  '科技': 'Technology',
  '实业': 'Industrial',
  '制造': 'Manufacturing',
  '精密': 'Precision',
  '智能': 'Smart',
  '设备': 'Equipment',
  '机械': 'Machinery',
  '机电': 'Electromechanical',
  '电机': 'Motors',
  '无人机': 'Drones',
  '电缆': 'Cables',
  '电气': 'Electrical',
  '电子': 'Electronics',
  '电器': 'Appliances',
  '灯饰': 'Decorative Lighting',
  '照明': 'Lighting',
  '汽车配件': 'Auto Parts',
  '汽配': 'Auto Parts',
  '新材料': 'Advanced Materials',
  '环保': 'Environmental Technology',
  '泵业': 'Pumps',
  '金属制品': 'Metal Products',
  '五金工具': 'Hardware Tools',
  '五金制品': 'Hardware Products',
  '五金': 'Hardware',
  '工具': 'Tools',
  '塑料制品': 'Plastic Products',
  '塑料': 'Plastics',
  '塑胶': 'Plastics',
  '橡胶': 'Rubber',
  '卫浴': 'Bath Fixtures',
  '陶瓷': 'Ceramics',
  '玻璃制品': 'Glass Products',
  '家居用品': 'Home Goods',
  '家居': 'Home Furnishings',
  '日用百货': 'General Merchandise',
  '日用品': 'Household Goods',
  '厨具': 'Kitchenware',
  '家具': 'Furniture',
  '工艺礼品': 'Crafts & Gifts',
  '工艺品': 'Crafts',
  '文具': 'Stationery',
  '文体用品': 'Stationery & Sporting Goods',
  '玩具': 'Toys',
  '包装': 'Packaging',
  '印刷': 'Printing',
  '发制品': 'Hair Products',
  '假发': 'Wigs',
  '饰品': 'Accessories',
  '纺织': 'Textiles',
  '服装': 'Apparel',
  '服饰': 'Apparel',
  '织造': 'Weaving',
  '鞋业': 'Footwear',
  '制鞋': 'Footwear',
  '箱包': 'Luggage & Bags',
  '皮具': 'Leather Goods',
  '化妆品': 'Cosmetics',
  '生物': 'Biotech',
  '食品': 'Food Products',
}).sort(([a], [b]) => b.length - a.length)

const title = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)
const han = new RegExp('\\p{Script=Han}', 'u')
const hanRun = new RegExp('\\p{Script=Han}+', 'gu')
export const hasHan = (value: string) => han.test(value)

// Translate industry and legal terms; romanize proper names without implying a registered alias.
export function englishCompanyName(value: string, place: { zh: string; en: string; province: string; region: string }) {
  let rest = value.normalize('NFKC').trim()
  const prefix: string[] = []
  const suffix: string[] = []
  if (place.province && place.province !== place.zh && rest.startsWith(place.province)) {
    prefix.push(place.region)
    rest = rest.slice(place.province.length).replace(/^省/, '')
  }
  if (place.en && place.province && rest.startsWith(place.zh)) {
    prefix.push(place.en)
    rest = rest.slice(place.zh.length).replace(/^[市县]/, '')
    const district = rest.match(/^([^()（）]{2,3})区/)
    if (district) {
      prefix.push(title(Array.from(district[1], char => roman.get(char) ?? char).join('')))
      rest = rest.slice(district[0].length)
    }
  }
  const chunks = rest.split(/[()（）]/).filter(Boolean)
  for (let part of chunks) {
    const translated: string[] = []
    while (part) {
      const term = terms.find(([cn]) => part.endsWith(cn))
      if (!term) break
      translated.unshift(term[1])
      part = part.slice(0, -term[0].length)
    }
    const rendered = part.replace(hanRun, word =>
      title(Array.from(word, char => roman.get(char) ?? char).join('')))
    suffix.push(...[rendered.trim(), ...translated].filter(Boolean))
  }
  return [...prefix, ...suffix].join(' ') || value
}
