import type { FactorySupplier, Industry, Place, ProductCategory, places as directoryPlaces } from './factory-suppliers'
import { rosterRowsA } from './public-roster-data/a'
import { rosterRowsB } from './public-roster-data/b'
import { rosterRowsC } from './public-roster-data/c'
import { rosterRowsD } from './public-roster-data/d'
import { rosterRowsE } from './public-roster-data/e'
import { rosterRowsF } from './public-roster-data/f'

export type RosterRow = readonly [company: string, ...sections: string[]]

const sources = {
  j140: 'https://sw.beijing.gov.cn/zt/gjh/tztg/202609/P020260923502681119810.pdf',
  j139: 'https://sw.beijing.gov.cn/zt/gjh/tztg/202603/P020260324579361392633.pdf',
  b138: 'https://sw.beijing.gov.cn/zt/gjh/tztg/202508/P020250806677716135477.pdf',
  b138b: 'https://sw.beijing.gov.cn/zt/gjh/tztg/202508/P020250826321945573942.pdf',
  cos: 'https://gxj.gz.gov.cn/yw/tzgg/content/post_10722050.html',
} as const

const sections: Record<string, readonly [en: string, industry: Industry, category: ProductCategory]> = {
  家用电器: ['Home appliances', 'appliances', 'generalAppliance'],
  电子消费品及信息产品: ['Consumer electronics & information products', 'electronics', 'consumerElectronics'],
  通用机械及机械基础件: ['General machinery & mechanical parts', 'machinery', 'generalMachinery'],
  车辆: ['Vehicles', 'automotive', 'vehicles'],
  汽车配件: ['Auto parts', 'automotive', 'autoParts'],
  摩托车: ['Motorcycles', 'automotive', 'automotiveSupply'],
  电子电气产品: ['Electronic & electrical products', 'electronics', 'electricalComponents'],
  五金: ['Hardware', 'machinery', 'hardwareTools'],
  工具: ['Tools', 'machinery', 'hardwareTools'],
  日用陶瓷: ['Daily-use ceramics', 'consumer', 'kitchenware'],
  餐厨用具: ['Kitchenware & tableware', 'consumer', 'kitchenware'],
  家居用品: ['Household goods', 'consumer', 'household'],
  玻璃工艺品: ['Decorative glassware', 'consumer', 'decorGifts'],
  园林用品: ['Garden supplies', 'consumer', 'garden'],
  礼品及赠品: ['Gifts & promotional products', 'consumer', 'decorGifts'],
  建筑及装饰材料: ['Building & finishing materials', 'building', 'buildingMaterials'],
  卫浴设备: ['Sanitary ware', 'building', 'bathroom'],
  家具: ['Furniture', 'furniture', 'generalFurniture'],
  男女装: ['Menswear & womenswear', 'textiles', 'apparel'],
  内衣: ['Underwear', 'textiles', 'apparel'],
  运动服及休闲服: ['Sportswear & casualwear', 'textiles', 'apparel'],
  鞋: ['Footwear', 'consumer', 'footwear'],
  家用纺织品: ['Home textiles', 'textiles', 'homeTextiles'],
  办公文具: ['Office supplies & stationery', 'consumer', 'stationery'],
  自行车: ['Bicycles', 'consumer', 'sportingGoods'],
  家居装饰品: ['Home décor', 'consumer', 'decorGifts'],
  节日用品: ['Festive goods', 'consumer', 'decorGifts'],
  玩具: ['Toys', 'consumer', 'toys'],
  箱包: ['Bags & luggage', 'consumer', 'bags'],
  地毯及挂毯: ['Carpets & tapestries', 'textiles', 'homeTextiles'],
  体育及旅游休闲用品: ['Sports, travel & leisure goods', 'consumer', 'sportingGoods'],
  新材料及化工产品: ['Advanced materials & chemical products', 'materials', 'chemicalMaterials'],
  工业自动化及智能制造: ['Industrial automation & smart manufacturing', 'machinery', 'generalMachinery'],
  加工机械设备: ['Processing machinery', 'machinery', 'generalMachinery'],
  '动力、电力设备': ['Power machinery & electrical equipment', 'power', 'generalPower'],
  '工程机械（室内）': ['Construction machinery (indoor exhibits)', 'machinery', 'heavyMachines'],
  '工程机械（室外）': ['Construction machinery (outdoor exhibits)', 'machinery', 'heavyMachines'],
  照明产品: ['Lighting products', 'appliances', 'lighting'],
  新能源: ['New energy', 'power', 'newEnergy'],
  钟表眼镜: ['Watches, clocks & eyewear', 'consumer', 'watchesEyewear'],
  工艺陶瓷: ['Art ceramics', 'consumer', 'decorGifts'],
  孕婴童用品: ['Maternity, baby & children’s products', 'consumer', 'babyPet'],
  服装饰物及配件: ['Clothing accessories', 'textiles', 'apparelAccessories'],
  纺织原料面料: ['Textile raw materials & fabrics', 'textiles', 'fabric'],
  医药保健品及医疗器械: ['Healthcare products & medical devices', 'foodCare', 'health'],
  个人护理用具: ['Personal care products', 'foodCare', 'personalCare'],
  食品: ['Food', 'foodCare', 'food'],
  宠物用品: ['Pet supplies', 'consumer', 'babyPet'],
  浴室用品: ['Bathroom supplies', 'building', 'bathroom'],
  童装: ['Children’s clothing', 'textiles', 'apparel'],
  编织及藤铁工艺品: ['Basketry, rattan & iron crafts', 'consumer', 'decorGifts'],
  '农业机械（室内）': ['Agricultural machinery', 'machinery', 'generalMachinery'],
  新能源汽车及智慧出行: ['New-energy vehicles & smart mobility', 'automotive', 'vehicles'],
  集成房屋及庭院设施专区: ['Prefabricated housing & yard structures', 'building', 'buildingMaterials'],
  出口化妆品: ['Cosmetics for export', 'foodCare', 'personalCare'],
}

function stableId(name: string) {
  let hash = 2166136261
  for (let i = 0; i < name.length; i++) hash = Math.imul(hash ^ name.charCodeAt(i), 16777619)
  return 'roster-' + (hash >>> 0).toString(36)
}

export function publicRosterSuppliers(places: typeof directoryPlaces): FactorySupplier[] {
  // A city in a legal name is a location clue, not a verified plant address.
  const prefixes = (Object.keys(places) as Place[])
    .filter(id => id !== 'unlocated')
    .map(id => ({ id, ...places[id] }))
    .sort((a, b) => b.zh.length - a.zh.length)
  return [...rosterRowsA, ...rosterRowsB, ...rosterRowsC, ...rosterRowsD, ...rosterRowsE, ...rosterRowsF]
    .map(([name, ...refs]) => {
      const products = refs.map(ref => {
        const [zh, pub, page] = ref.split('|')
        const [en, industry, category] = sections[zh]
        return { zh, en, industry, category, pub, url: sources[pub as keyof typeof sources] + (page ? '#page=' + page : '') }
      })
      const cosmetics = products.find(product => product.pub === 'cos')
      const publicRoster = cosmetics ? 'cosmetics' : 'fair'
      const prefix = prefixes.find(city => {
        const candidates = [city.zh, city.province + city.zh, city.province + '省' + city.zh]
        return candidates.some(value => name.startsWith(value) && name[value.length] !== '湾')
      })
      const place = cosmetics ? 'guangzhou' : (prefix?.id ?? 'unlocated')
      const locality = places[place]
      const about = cosmetics
        ? { zh: '列入广州市工信局出口化妆品生产企业公示。', en: 'Listed as an export cosmetics manufacturer by Guangzhou’s industry bureau.' }
        : { zh: '广交会名录标注为生产企业。下列分类为公示展区，采购前请向厂商确认具体产品。', en: 'Listed as a manufacturer in the Canton Fair roster. Categories are exhibition sections; confirm specific products before sourcing.' }
      const ordered = cosmetics ? [cosmetics, ...products.filter(product => product !== cosmetics)] : products
      const urls = Array.from(new Set(ordered.map(product => product.url)))
      return {
        id: stableId(name),
        name: { zh: name, en: name },
        publicRoster,
        place,
        about,
        address: { zh: locality.zh, en: locality.en },
        addressType: cosmetics ? 'region' : (place === 'unlocated' ? 'unknown' : 'name'),
        addressPrecision: place === 'unlocated' ? 'unknown' : 'city',
        industry: ordered[0].industry,
        also: Array.from(new Set(ordered.slice(1).map(product => product.industry))),
        categories: Array.from(new Set(ordered.map(product => product.category))),
        products: ordered.map(({ zh, en }) => ({ zh, en })),
        contact: { type: 'unlisted' },
        sources: [urls[0], ...urls.slice(1)],
      }
    })
}
