import { equipment, places as powerPlaces, powerSuppliers, type SupplierRecord } from './power-suppliers'
import { exportSuppliers } from './export-suppliers'
import { topExportSuppliers } from './top-export-suppliers'
import { publicRosterSuppliers } from './public-roster-suppliers'
import { sourcingPlaces } from './sourcing-places'
import { hairSuppliers } from './hair-suppliers'
import { englishCompanyName, hasHan } from './supplier-english-name'
import { exportDestinations, supplierSites } from './supplier-map-evidence'
import { streetAddresses } from './supplier-street-addresses'

const B = (zh: string, en: string) => ({ zh, en })

export const places = {
  ...powerPlaces,
  ...sourcingPlaces,
  unlocated: { zh: '城市待核', en: 'City unconfirmed', province: '', region: '' },
  shaoxing: { zh: '绍兴', en: 'Shaoxing', province: '浙江', region: 'Zhejiang' },
  jiamusi: { zh: '佳木斯', en: 'Jiamusi', province: '黑龙江', region: 'Heilongjiang' },
  zhongshan: { zh: '中山', en: 'Zhongshan', province: '广东', region: 'Guangdong' },
  shenzhen: { zh: '深圳', en: 'Shenzhen', province: '广东', region: 'Guangdong' },
  guangzhou: { zh: '广州', en: 'Guangzhou', province: '广东', region: 'Guangdong' },
  yuyao: { zh: '余姚', en: 'Yuyao', province: '浙江', region: 'Zhejiang' },
  huizhou: { zh: '惠州', en: 'Huizhou', province: '广东', region: 'Guangdong' },
  dongguan: { zh: '东莞', en: 'Dongguan', province: '广东', region: 'Guangdong' },
  liuyang: { zh: '浏阳', en: 'Liuyang', province: '湖南', region: 'Hunan' },
  fogang: { zh: '佛冈', en: 'Fogang', province: '广东', region: 'Guangdong' },
  foshan: { zh: '佛山', en: 'Foshan', province: '广东', region: 'Guangdong' },
  zhuhai: { zh: '珠海', en: 'Zhuhai', province: '广东', region: 'Guangdong' },
  wuhu: { zh: '芜湖', en: 'Wuhu', province: '安徽', region: 'Anhui' },
  fuqing: { zh: '福清', en: 'Fuqing', province: '福建', region: 'Fujian' },
  ningbo: { zh: '宁波', en: 'Ningbo', province: '浙江', region: 'Zhejiang' },
  zibo: { zh: '淄博', en: 'Zibo', province: '山东', region: 'Shandong' },
  haian: { zh: '海安', en: 'Hai’an', province: '江苏', region: 'Jiangsu' },
  anji: { zh: '安吉', en: 'Anji', province: '浙江', region: 'Zhejiang' },
  hangzhou: { zh: '杭州', en: 'Hangzhou', province: '浙江', region: 'Zhejiang' },
  taizhou: { zh: '台州', en: 'Taizhou', province: '浙江', region: 'Zhejiang' },
  huangshan: { zh: '黄山', en: 'Huangshan', province: '安徽', region: 'Anhui' },
  anshan: { zh: '鞍山', en: 'Anshan', province: '辽宁', region: 'Liaoning' },
  jiangyin: { zh: '江阴', en: 'Jiangyin', province: '江苏', region: 'Jiangsu' },
  ningde: { zh: '宁德', en: 'Ningde', province: '福建', region: 'Fujian' },
  shantou: { zh: '汕头', en: 'Shantou', province: '广东', region: 'Guangdong' },
  shanghang: { zh: '上杭', en: 'Shanghang', province: '福建', region: 'Fujian' },
  zhaoyuan: { zh: '招远', en: 'Zhaoyuan', province: '山东', region: 'Shandong' },
  jiaxing: { zh: '嘉兴', en: 'Jiaxing', province: '浙江', region: 'Zhejiang' },
  xuzhou: { zh: '徐州', en: 'Xuzhou', province: '江苏', region: 'Jiangsu' },
  jinjiang: { zh: '晋江', en: 'Jinjiang', province: '福建', region: 'Fujian' },
  weifang: { zh: '潍坊', en: 'Weifang', province: '山东', region: 'Shandong' },
  dezhou: { zh: '德州', en: 'Dezhou', province: '山东', region: 'Shandong' },
} as const
export type Place = keyof typeof places

export const industries = {
  hair: B('假发与发制品', 'Wigs & hair products'),
  power: B('电力设备', 'Power equipment'),
  motors: B('电机与驱动', 'Motors & drives'),
  drones: B('无人机与配件', 'Drones & components'),
  phones: B('手机供应链', 'Phone supply chain'),
  machinery: B('机械设备与代工', 'Machinery & contract manufacturing'),
  electronics: B('计算机与芯片', 'Computers & chips'),
  automotive: B('汽车与零部件', 'Automotive'),
  appliances: B('家用电器', 'Home appliances'),
  textiles: B('纺织服装', 'Textiles & apparel'),
  furniture: B('家具', 'Furniture'),
  materials: B('钢材与塑料制品', 'Steel & plastics'),
  consumer: B('消费品与运动用品', 'Consumer & sporting goods'),
  foodCare: B('食品与个护', 'Food & personal care'),
  building: B('建材与卫浴', 'Building & bath'),
  processing: B('炼化与贵金属', 'Refining & precious metals'),
}
export type Industry = keyof typeof industries

const categories = {
  ...equipment,
  fullWigs: B('整顶假发', 'Full wigs'),
  humanHair: B('真人发', 'Human hair'),
  syntheticHair: B('化纤发', 'Synthetic hair'),
  hairWefts: B('发帘与发条', 'Wefts & bundles'),
  extensions: B('接发', 'Hair extensions'),
  hairpieces: B('发片与发块', 'Toppers & hairpieces'),
  trainingHeads: B('教习头', 'Training heads'),
  hairProcessing: B('发制品加工', 'Hair processing'),
  industrialMotor: B('工业电机', 'Industrial motors'),
  applianceMotor: B('家电与暖通电机', 'Appliance & HVAC motors'),
  servoMotor: B('伺服与步进', 'Servo & stepper motors'),
  droneAircraft: B('整机', 'Complete aircraft'),
  droneMotor: B('无人机电机', 'Drone motors'),
  dronePropulsion: B('电调与螺旋桨', 'ESCs & propellers'),
  droneControl: B('飞控与遥控', 'Flight controllers & radios'),
  droneBattery: B('无人机电池', 'Drone batteries'),
  droneImaging: B('云台与影像', 'Gimbals & imaging'),
  droneFrame: B('机架与结构件', 'Frames & structures'),
  phoneOdm: B('整机代工与组装', 'Phone ODM / OEM & assembly'),
  phoneDisplay: B('屏幕与触控', 'Displays & touch'),
  phoneCamera: B('镜头与摄像模组', 'Lenses & camera modules'),
  phoneBattery: B('电池与电源', 'Batteries & power'),
  phoneParts: B('精密结构件', 'Precision enclosures'),
  machineryCnc: B('CNC 零部件加工', 'CNC parts machining'),
  machinerySheet: B('钣金与模具', 'Sheet metal & tooling'),
  machineryAssembly: B('设备定制与装配', 'Custom equipment & assembly'),
  computer: B('电脑整机与代工', 'Computers & OEM'),
  computerParts: B('主板与电子组装', 'Motherboards & electronics assembly'),
  foundry: B('晶圆制造', 'Wafer foundry'),
  chipPackaging: B('芯片封装与测试', 'Chip packaging & testing'),
  vehicles: B('汽车整车', 'Vehicles'),
  autoParts: B('汽车零部件', 'Auto parts'),
  homeCooling: B('空调与制冷', 'Air conditioning & refrigeration'),
  laundry: B('洗护电器', 'Laundry appliances'),
  kitchen: B('厨房与小家电', 'Kitchen & small appliances'),
  generalAppliance: B('家用电器', 'Home appliances'),
  consumerElectronics: B('消费电子', 'Consumer electronics'),
  fabric: B('纱线与面料', 'Yarns & fabrics'),
  apparel: B('成衣与服装代工', 'Garments & apparel OEM'),
  homeTextiles: B('家用纺织品', 'Home textiles'),
  apparelAccessories: B('服饰配件', 'Apparel accessories'),
  officeFurniture: B('办公家具', 'Office furniture'),
  homeFurniture: B('家居家具', 'Home furniture'),
  steel: B('钢材', 'Steel products'),
  packaging: B('塑料薄膜与包装', 'Plastic film & packaging'),
  pipe: B('塑料管材与管件', 'Plastic pipes & fittings'),
  automotiveSupply: B('商用车、摩托车与轮胎', 'Trucks, motorcycles & tyres'),
  electricalComponents: B('电子与电气元件', 'Electronic & electrical components'),
  batteryCells: B('电池与光伏组件', 'Batteries & solar modules'),
  heavyMachines: B('船舶与工程装备', 'Vessels & heavy equipment'),
  flowEquipment: B('压缩机、阀门与过滤', 'Compressors, valves & filtration'),
  lighting: B('照明灯具', 'Lighting'),
  consumerGoods: B('箱包、鞋履与玩具', 'Bags, footwear & toys'),
  sportingGoods: B('运动与游戏器材', 'Sports & gaming equipment'),
  generalFurniture: B('家具', 'Furniture'),
  hardwareTools: B('五金与工具', 'Hardware & tools'),
  generalMachinery: B('通用及加工机械', 'General & processing machinery'),
  kitchenware: B('餐厨用具', 'Kitchenware & tableware'),
  household: B('日用家居与收纳', 'Household goods & storage'),
  decorGifts: B('家居装饰、工艺与礼品', 'Décor, crafts & gifts'),
  garden: B('园林与庭院用品', 'Garden & patio supplies'),
  toys: B('玩具', 'Toys'),
  bags: B('箱包', 'Bags & luggage'),
  footwear: B('鞋履', 'Footwear'),
  stationery: B('办公文具', 'Office & stationery'),
  babyPet: B('母婴与宠物用品', 'Baby & pet products'),
  watchesEyewear: B('钟表与眼镜', 'Watches & eyewear'),
  food: B('食品', 'Food'),
  personalCare: B('化妆品与个护', 'Cosmetics & personal care'),
  health: B('医药与医疗器械', 'Health & medical devices'),
  buildingMaterials: B('建筑与装饰材料', 'Building & finishing materials'),
  bathroom: B('卫浴与浴室用品', 'Sanitary ware & bath'),
  chemicalMaterials: B('新材料及化工产品', 'Advanced materials & chemicals'),
  newEnergy: B('新能源产品', 'New energy products'),
  generalPower: B('动力与电力设备', 'General power equipment'),
  structuralSteel: B('钢结构', 'Steel structures'),
  refinedGoods: B('炼化产品与精炼金属', 'Refined oils & metals'),
}
export type ProductCategory = keyof typeof categories
export const filters: Record<Industry, readonly ProductCategory[]> = {
  hair: ['fullWigs', 'humanHair', 'syntheticHair', 'hairWefts', 'extensions', 'hairpieces', 'trainingHeads', 'hairProcessing'],
  power: [...Object.keys(equipment) as (keyof typeof equipment)[], 'batteryCells', 'newEnergy', 'generalPower'],
  motors: ['industrialMotor', 'applianceMotor', 'servoMotor', 'droneMotor'],
  drones: ['droneAircraft', 'droneMotor', 'dronePropulsion', 'droneControl', 'droneBattery', 'droneImaging', 'droneFrame'],
  phones: ['phoneOdm', 'phoneDisplay', 'phoneCamera', 'phoneBattery', 'phoneParts'],
  machinery: ['machineryCnc', 'machinerySheet', 'machineryAssembly', 'heavyMachines', 'flowEquipment', 'generalMachinery', 'hardwareTools'],
  electronics: ['computer', 'computerParts', 'foundry', 'chipPackaging', 'electricalComponents', 'consumerElectronics'],
  automotive: ['vehicles', 'autoParts', 'automotiveSupply'],
  appliances: ['homeCooling', 'laundry', 'kitchen', 'lighting', 'generalAppliance'],
  textiles: ['fabric', 'apparel', 'homeTextiles', 'apparelAccessories'],
  furniture: ['officeFurniture', 'homeFurniture', 'generalFurniture'],
  materials: ['steel', 'packaging', 'pipe', 'structuralSteel', 'chemicalMaterials'],
  consumer: ['consumerGoods', 'toys', 'bags', 'footwear', 'sportingGoods', 'kitchenware', 'household', 'decorGifts', 'garden', 'stationery', 'babyPet', 'watchesEyewear'],
  foodCare: ['food', 'personalCare', 'health'],
  building: ['buildingMaterials', 'bathroom'],
  processing: ['refinedGoods'],
}
export { categories }

export type FactorySupplier = SupplierRecord<ProductCategory, Place> & {
  industry: Industry
  also?: Industry[]
  keywords?: string[]
  publicRoster?: 'fair' | 'cosmetics'
  sourceUnavailable?: boolean
}

const moreSuppliers: FactorySupplier[] = [
  { id: 'wolong', industry: 'motors', place: 'shaoxing', name: B('卧龙电气驱动集团股份有限公司', 'Wolong Electric Group Co., Ltd.'),
    address: B('浙江省绍兴市上虞区曹娥街道复兴西路555号', '555 Fuxing West Road, Cao’e, Shangyu, Shaoxing, Zhejiang'), addressType: 'office',
    about: B('提供工业电机、驱动及自动化产品，覆盖多类工业电动系统。', 'Makes industrial motors, drives, and automation products.'),
    products: [B('工业电机', 'Industrial motors'), B('防爆电机', 'Explosion-protected motors'), B('电机驱动', 'Motor drives')],
    categories: ['industrialMotor', 'applianceMotor'], contact: { phone: '400-6025-688', email: 'service@wolong.com', type: 'sales' },
    sources: ['https://www.wolong.com.cn/about-wolong/company-profile', 'https://static.cninfo.com.cn/finalpage/2026-03-21/1225022153.PDF#page=18'] },
  { id: 'jemlc', industry: 'motors', place: 'jiamusi', name: B('哈尔滨电气集团佳木斯电机股份有限公司', 'Harbin Electric Group Jiamusi Electric Machine Co., Ltd.'),
    address: B('黑龙江省佳木斯市前进区长安东路247号', '247 Chang’an East Road, Qianjin, Jiamusi, Heilongjiang'), addressType: 'public',
    about: B('工业电机制造商，官网列有国内和国际业务电话。', 'Industrial motor manufacturer with separate domestic and international business lines.'),
    products: [B('工业电机', 'Industrial motors'), B('防爆电机', 'Explosion-protected motors')],
    categories: ['industrialMotor'], contact: { phone: '+86 454 8321175', type: 'sales' },
    sources: ['https://www.jemlc.com/lxwm.htm', 'https://www.jemlc.com/'] },
  { id: 'broad-ocean', industry: 'motors', place: 'zhongshan', name: B('中山大洋电机股份有限公司', 'Zhongshan Broad-Ocean Motor Co., Ltd.'),
    address: B('广东省中山市西区沙朗广丰工业区大洋电机广丰厂', 'Broad-Ocean Guangfeng site, Shalang Guangfeng Industrial Zone, West District, Zhongshan, Guangdong'), addressType: 'office',
    about: B('生产建筑通风、暖通空调和家居电器用电机。', 'Manufactures motors for ventilation, HVAC, and household appliances.'),
    products: [B('空调电机', 'HVAC motors'), B('通风电机', 'Ventilation motors'), B('家用电器电机', 'Appliance motors')],
    categories: ['applianceMotor'], contact: { phone: '+86 760 88555123', type: 'general' },
    sources: ['https://www.broad-ocean.com/broad-ocean-cn/contact.html', 'https://www.broad-ocean.com/broad-ocean-cn/about.html'] },
  { id: 'leadshine', industry: 'motors', place: 'shenzhen', name: B('深圳市雷赛智能控制股份有限公司', 'China Leadshine Technology Co., Ltd.'),
    address: B('广东省深圳市南山区沙河西路3157号南山智谷B栋15–20楼', 'Floors 15–20, Block B, Nanshan I Valley, 3157 Shahe West Road, Shenzhen'), addressType: 'office',
    about: B('为自动化设备提供步进、伺服及运动控制产品。', 'Supplies stepper, servo, and motion-control products for automation.'),
    products: [B('步进电机', 'Stepper motors'), B('伺服电机', 'Servo motors'), B('运动控制器', 'Motion controllers')],
    categories: ['servoMotor'], contact: { phone: '+86 755 26411692', email: 'sales@leadshine.com', type: 'sales' },
    sources: ['https://static.leadshine.com/contact/contact_leadshine_offices.html', 'https://www.leadshine.com/'] },
  { id: 'dji', industry: 'drones', place: 'shenzhen', name: B('深圳市大疆创新科技有限公司', 'DJI'),
    address: B('广东省深圳市南山区西丽街道仙元路53号大疆天空之城T2', 'T2, DJI Sky City, 53 Xianyuan Road, Xili, Nanshan, Shenzhen'), addressType: 'office',
    about: B('提供民用航拍和行业无人机，以及配套影像与云台产品。', 'Makes civilian camera and enterprise drones, together with imaging and gimbal products.'),
    products: [B('航拍无人机', 'Camera drones'), B('行业无人机', 'Enterprise drones'), B('影像云台', 'Camera gimbals')],
    categories: ['droneAircraft', 'droneImaging'], contact: { url: 'https://enterprise.dji.com/contact-us', type: 'sales' },
    sources: ['https://www.dji.com/contact', 'https://developer.dji.com/cn/cloud-api2-clause/terms/'] },
  { id: 'xag', industry: 'drones', place: 'guangzhou', name: B('广州极飞科技股份有限公司', 'XAG Co., Ltd.'),
    address: B('广东省广州市黄埔区新瑞路9号1号楼101房', 'Room 101, Building 1, 9 Xinrui Road, Huangpu, Guangzhou'), addressType: 'public',
    about: B('面向农业市场生产植保无人机及智能农机。', 'Makes crop-protection drones and smart agricultural equipment.'),
    products: [B('农业无人机', 'Agricultural drones'), B('植保无人机', 'Crop-protection drones')],
    categories: ['droneAircraft'], contact: { email: 'bc@xa.com', type: 'sales' },
    sources: ['https://xaircraft.cn/about/contacts', 'https://release-platform.xa.com/app_view_page/agreement_doc/9ac2a309-2728-4a82-91a9-a84811656676'] },
  { id: 'autel-robotics', industry: 'drones', place: 'shenzhen', name: B('深圳市道通智能航空技术股份有限公司', 'Autel Robotics'),
    address: B('广东省深圳市南山区兴科一街2号南山智城A2栋19楼', '19F, Building A2, Nanshan Smart City, 2 Xingke First Street, Shenzhen'), addressType: 'office',
    about: B('生产民用多旋翼航拍及行业无人机，官网列有国内市场合作渠道。', 'Makes civilian multirotor camera and enterprise drones and lists a China business contact.'),
    products: [B('航拍无人机', 'Camera drones'), B('行业无人机', 'Enterprise drones')],
    categories: ['droneAircraft'], contact: { phone: '+86 755 86548489', email: 'cnmarketing@autelrobotics.com', type: 'sales' },
    sources: ['https://aagi.autelrobotics.com/cn/contact', 'https://www.autelrobotics.com/'] },
  { id: 'tmotor', industry: 'drones', also: ['motors'], place: 'nanchang', name: B('T-MOTOR 无人机动力', 'T-MOTOR UAV Propulsion'),
    address: B('江西省南昌市高新区紫阳大道3399号云中城B座24楼', '24F, Tower B, Twintowers, 3399 Ziyang Avenue, Nanchang, Jiangxi'), addressType: 'office',
    about: B('提供无人机无刷电机、电调、螺旋桨及配套动力系统，接受 OEM 咨询。', 'Supplies brushless UAV motors, ESCs, propellers, and propulsion systems, with OEM inquiries available.'),
    products: [B('无人机电机', 'Drone motors'), B('电子调速器', 'ESCs'), B('螺旋桨', 'Propellers')], keywords: ['T Motor', 'BLDC', '无刷电机'],
    categories: ['droneMotor', 'dronePropulsion'], contact: { email: 'marketing@tmotor.com', type: 'sales' },
    sources: ['https://uav-cn.tmotor.com/company/contact/', 'https://uav-en.tmotor.com/contact-us/'] },
  { id: 'hobbywing', industry: 'drones', also: ['motors'], place: 'shenzhen', name: B('深圳市好盈科技股份有限公司', 'Shenzhen Hobbywing Technology Co., Ltd.'),
    address: B('广东省深圳市龙岗区宝龙工业城诚信路8号亚森创新科技产业园4栋', 'Building 4, Yasen Innovation Park, 8 Chengxin Road, Baolong, Longgang, Shenzhen'), addressType: 'public',
    about: B('研发制造无人机动力系统，官网提供无人机业务咨询邮箱。', 'Makes UAV propulsion systems and lists a dedicated UAV sales email.'),
    products: [B('无人机电机', 'Drone motors'), B('无人机电调', 'Drone ESCs'), B('一体式动力系统', 'Integrated propulsion')],
    categories: ['droneMotor', 'dronePropulsion'], contact: { email: 'sales8@hobbywing.com', type: 'sales' },
    sources: ['https://www.hobbywing.com/about/contact', 'https://oss.hobbywing.com/NEWS/change-name/UAV-Product-Name-Change-Summary-Table-cn.pdf'] },
  { id: 'mad-motor', industry: 'drones', also: ['motors'], place: 'nanchang', name: B('MAD 迈得机电', 'MAD Components'),
    address: B('江西省南昌市新建区（官网仅公布到区）', 'Xinjian District, Nanchang, Jiangxi (district only)'), addressType: 'base', addressPrecision: 'district',
    about: B('生产无刷电机、电调、飞控和螺旋桨。厂房门牌需联系厂商确认。', 'Makes brushless motors, ESCs, flight controllers, and propellers. Confirm the street address with the manufacturer.'),
    products: [B('无人机电机', 'Drone motors'), B('电调', 'ESCs'), B('螺旋桨', 'Propellers'), B('飞控', 'Flight controllers')],
    categories: ['droneMotor', 'dronePropulsion', 'droneControl'], contact: { email: 'madmotor@qq.com', type: 'sales' },
    sources: ['https://www.madmotor.cn/?page_id=30736', 'https://www.madmotor.cn/?page_id=30368'] },
  { id: 'cuav', industry: 'drones', place: 'guangzhou', name: B('广州雷迅创新科技股份有限公司', 'CUAV'),
    address: B('广东省广州市南沙区环市大道南2号资讯科技园软件楼', 'Software Building, IT Park, 2 Huanshi Avenue South, Nansha, Guangzhou'), addressType: 'public',
    about: B('提供无人机飞控、定位和遥测等民用硬件。', 'Supplies civilian flight controllers, positioning modules, and telemetry hardware.'),
    products: [B('飞控', 'Flight controllers'), B('GNSS 定位模组', 'GNSS modules'), B('遥测设备', 'Telemetry equipment')],
    categories: ['droneControl'], contact: { email: 'info@cuav.net', type: 'sales' },
    sources: ['https://www.cuav.net/%E8%81%94%E7%B3%BB%E6%88%91%E4%BB%AC/', 'https://manual.cuav.net/CUAV-Cloud_White-Paper.pdf#page=24'] },
  { id: 'grepow', industry: 'drones', place: 'shenzhen', name: B('深圳市格瑞普电池有限公司', 'Shenzhen Grepow Battery Co., Ltd.'),
    address: B('广东省深圳市龙华区龙华数字创新中心A座16层', '16F, Building A, Longhua Digital Innovation Center, Shenzhen'), addressType: 'office',
    about: B('提供无人机锂电池、电池组及定制电源方案。', 'Makes lithium drone batteries and offers custom battery packs.'),
    products: [B('无人机锂电池', 'Drone lithium batteries'), B('智能电池组', 'Smart battery packs')],
    categories: ['droneBattery'], contact: { email: 'info@grepow.com', type: 'sales' },
    sources: ['https://www.grepow.cn/zyzx.html', 'https://www.grepow.cn/uavdc.html'] },
  { id: 'siyi', industry: 'drones', place: 'shenzhen', name: B('思翼科技（深圳）有限公司', 'SIYI Technology (Shenzhen) Co., Ltd.'),
    address: B('广东省深圳市宝安区西乡街道铁仔路九方广场2栋1002（公开注册地址）', 'Room 1002, Building 2, Jiufang Plaza, Tiezi Road, Xixiang, Bao’an, Shenzhen (registered office)'), addressType: 'public',
    about: B('提供面向民用无人机的云台相机、遥控和图传设备。', 'Supplies gimbal cameras, remote controls, and video links for civilian drones.'),
    products: [B('云台相机', 'Gimbal cameras'), B('无人机遥控', 'Drone radios'), B('图传设备', 'Video links')],
    categories: ['droneImaging', 'droneControl'], contact: { url: 'https://www.siyi.biz/zh/proConsulte/', type: 'sales' },
    sources: ['https://www.siyi.biz/', 'https://pitchhub.36kr.com/project/2079484431226630'] },
  { id: 'guangtan', industry: 'drones', place: 'fogang', name: B('广东广碳新材料有限公司', 'Guangdong Guangtan New Materials Co., Ltd.'),
    address: B('广东省清远市佛冈县一横路南侧', 'South side of Yiheng Road, Fogang, Qingyuan, Guangdong'), addressType: 'base',
    about: B('提供民用航模碳纤维机架和碳纤维板材加工，官网分别标注销售中心和工厂地址。', 'Makes carbon-fiber frames for civilian model aircraft and offers carbon-fiber machining. Lists the factory separately from its sales office.'),
    products: [B('无人机机架', 'Drone frames'), B('碳纤维板', 'Carbon-fiber sheets')],
    categories: ['droneFrame'], contact: { phone: '+86 133 9270 8789', type: 'sales' },
    sources: ['https://www.gdguangtan.com/index.php?a=list&c=content&catid=278'] },
  { id: 'huaqin', industry: 'phones', place: 'shanghai', name: B('华勤技术股份有限公司', 'Huaqin Co., Ltd.'),
    address: B('上海市浦东新区绿科路699号华勤技术全球研发中心', 'Huaqin Global R&D Center, 699 Lüke Road, Pudong, Shanghai'), addressType: 'office',
    about: B('为品牌客户提供智能手机等终端的设计研发和生产制造。', 'Designs and manufactures smartphones and other smart devices for brand customers.'),
    products: [B('手机代工 ODM', 'Smartphone ODM'), B('平板电脑', 'Tablets')],
    categories: ['phoneOdm'], contact: { url: 'https://www.huaqin.com/about/contact', type: 'general' },
    sources: ['https://www.huaqin.com/about/contact', 'https://www.huaqin.com/index.php/about/company'] },
  { id: 'longcheer', industry: 'phones', place: 'shanghai', name: B('上海龙旗科技股份有限公司', 'Shanghai Longcheer Technology Co., Ltd.'),
    address: B('上海市闵行区虹莘路2111号', '2111 Hongxin Road, Minhang, Shanghai'), addressType: 'office',
    about: B('提供智能手机、平板及智能设备研发和制造服务。', 'Provides design and manufacturing services for smartphones, tablets, and other smart devices.'),
    products: [B('手机代工 ODM', 'Smartphone ODM'), B('平板电脑', 'Tablets'), B('AIoT 设备', 'AIoT devices')],
    categories: ['phoneOdm'], contact: { phone: '+86 21 61890888', type: 'general' },
    sources: ['https://www.longcheer.com/col187/index.html', 'https://ir.longcheer.com/ir/contact'] },
  { id: 'boe', industry: 'phones', place: 'beijing', name: B('京东方科技集团股份有限公司', 'BOE Technology Group Co., Ltd.'),
    address: B('北京市北京经济技术开发区西环中路12号', '12 Xihuan Middle Road, Beijing Economic-Technological Development Area'), addressType: 'office',
    about: B('提供智能手机用 LCD 和 AMOLED 显示产品、柔性及折叠屏。', 'Makes LCD, AMOLED, flexible, and foldable displays for smartphones.'),
    products: [B('手机屏幕', 'Smartphone displays'), B('AMOLED 显示屏', 'AMOLED panels'), B('柔性折叠屏', 'Flexible foldable displays')],
    categories: ['phoneDisplay'], contact: { url: 'https://www.boe.com/Enterprise/MobilePhoneScreen', type: 'general' },
    sources: ['https://www.boe.com/Enterprise/MobilePhoneScreen', 'https://www.boe.com/investorRelations/stockInformation'] },
  { id: 'sunny-camera', industry: 'phones', place: 'yuyao', name: B('宁波舜宇光电信息有限公司', 'Ningbo Sunny Opotech Co., Ltd.'),
    address: B('浙江省宁波市余姚市世南西路1918号', '1918 Shinan West Road, Yuyao, Ningbo, Zhejiang'), addressType: 'public',
    about: B('舜宇旗下手机摄像模组厂商，提供多摄和变焦等模组。', 'Sunny Optical business supplying multi-camera and zoom modules for smartphones.'),
    products: [B('手机摄像模组', 'Smartphone camera modules'), B('光学变焦模组', 'Optical zoom modules')],
    categories: ['phoneCamera'], contact: { phone: '+86 574 62550693', type: 'sales' },
    sources: ['https://www.sunnyoptical.com/en/009016002/p1870.html', 'https://www.sunnyoptical.com/news/019/index.html'] },
  { id: 'desay-huizhou', industry: 'phones', place: 'huizhou', name: B('惠州市德赛电池有限公司', 'Huizhou Desay Battery Co., Ltd.'),
    address: B('广东省惠州市仲恺高新技术产业开发区15号小区', 'Zone 15, Zhongkai Hi-Tech Development Zone, Huizhou, Guangdong'), addressType: 'base',
    about: B('德赛电池旗下手机电池生产企业，提供锂电池封装相关产品。', 'Desay Battery subsidiary manufacturing and packaging lithium battery products for phones.'),
    products: [B('手机电池', 'Phone batteries'), B('锂电池封装', 'Lithium battery packs')],
    categories: ['phoneBattery'], contact: { url: 'https://www.desaybattery.com.cn/Contact/', type: 'general' },
    sources: ['https://www.desaybattery.com.cn/Contact/', 'https://gdee.gd.gov.cn/attachment/0/528/528489/4233764.pdf#page=14'] },
  { id: 'lens-tech', industry: 'phones', place: 'liuyang', name: B('蓝思科技股份有限公司', 'Lens Technology Co., Ltd.'),
    address: B('湖南省长沙市浏阳生物医药园', 'Liuyang Biomedical Park, Liuyang, Changsha, Hunan'), addressType: 'office',
    about: B('提供手机盖板、精密结构件和功能模组，业务也覆盖整机组装。', 'Supplies phone cover glass, precision enclosures, and functional modules, and also offers device assembly.'),
    products: [B('手机盖板', 'Phone cover glass'), B('精密结构件', 'Precision enclosures'), B('整机组装', 'Device assembly')],
    categories: ['phoneParts', 'phoneOdm'], contact: { email: 'ywyt@hnlens.com', type: 'sales' },
    sources: ['https://www.hnlens.com/category/contact.html', 'https://www.hnlens.com/upload/file/2026/03/31/97f24951-3bcf-43e8-92b3-88027d9ab210.pdf#page=10', 'https://www.hnlens.com/upload/file/2026/03/31/97f24951-3bcf-43e8-92b3-88027d9ab210.pdf#page=154'] },
  { id: 'rapiddirect', industry: 'machinery', place: 'shenzhen', name: B('深圳市快速直接工业科技有限公司', 'RapidDirect'),
    address: B('广东省深圳市宝安区新桥街道南浦路蚝四南工业园A12栋', 'Building A12, Haosi South Industrial Park, Nanpu Road, Xinqiao, Bao’an, Shenzhen'), addressType: 'public',
    about: B('提供来图加工及专用设备装配，通过深圳自有工厂和协作制造商网络履约。', 'Provides drawing-based machining and specialized equipment assembly through its own Shenzhen facility and a disclosed manufacturing partner network.'),
    products: [B('CNC 车铣', 'CNC milling and turning'), B('钣金件', 'Sheet metal parts'), B('设备装配', 'Equipment assembly')], keywords: ['机械设备代工', '机械零件代工', 'Contract manufacturing'],
    categories: ['machineryCnc', 'machinerySheet', 'machineryAssembly'], contact: { phone: '+86 755 85276703', url: 'https://www.rapiddirect.com/zh-CN/contact/', type: 'sales' },
    sources: ['https://www.rapiddirect.com/zh-CN/services/', 'https://www.rapiddirect.com/zh-CN/services/assembly/'] },
  { id: 'runsom', industry: 'machinery', place: 'dongguan', name: B('Runsom Precision 精密加工', 'Runsom Precision Co., Ltd.'),
    address: B('广东省东莞市凤岗镇五联科研二路1号2栋102室', 'Room 102, Building 2, 1 Wulian Keyan Second Road, Fenggang, Dongguan, Guangdong'), addressType: 'public',
    about: B('承接精密零部件来图加工，包含 CNC 车铣、微加工和钣金。', 'Provides drawing-based precision parts manufacturing including CNC, micromachining, and sheet metal.'),
    products: [B('CNC 铣削', 'CNC milling'), B('走心车削', 'Swiss turning'), B('钣金加工', 'Sheet metal fabrication')],
    categories: ['machineryCnc', 'machinerySheet'], contact: { phone: '+86 769 87866846', type: 'sales' },
    sources: ['https://www.runsom.com/contact/'] },
  { id: 'wayken', industry: 'machinery', place: 'shenzhen', name: B('WayKen 深圳工厂', 'WayKen Shenzhen Factory'),
    address: B('广东省深圳市大富路鹏龙盘高科技园', 'Penglongpan Hi-tech Park, Dafu Road, Shenzhen, Guangdong'), addressType: 'base',
    about: B('承接机械零部件的快速原型、精密 CNC 加工和小批量生产。', 'Provides rapid prototyping, precision CNC machining, and small-batch parts production.'),
    products: [B('CNC 加工', 'CNC machining'), B('快速原型', 'Rapid prototyping'), B('钣金件', 'Sheet metal parts')],
    categories: ['machineryCnc', 'machinerySheet'], contact: { phone: '+86 755 2373 1920', url: 'https://waykenrm.com/contact-us/', type: 'sales' },
    sources: ['https://waykenrm.com/contact-us/'] },
  { id: 'topstar', industry: 'machinery', place: 'dongguan', name: B('广东拓斯达科技股份有限公司', 'Guangdong Topstar Technology Co., Ltd.'),
    address: B('广东省东莞市大岭山镇连平村连环路35号', '35 Lianhuan Road, Lianping, Dalingshan, Dongguan, Guangdong'), addressType: 'base',
    about: B('智能设备制造商，提供工业机器人、注塑装备和产线自动化方案，不等同于通用零件代工。', 'Makes industrial robots and injection-molding equipment and provides production-line integration. Not a general machining service.'),
    products: [B('工业自动化设备', 'Industrial automation equipment'), B('注塑装备', 'Injection molding equipment'), B('产线集成', 'Production-line integration')],
    categories: ['machineryAssembly'], contact: { email: 'marketing@topstarltd.com', type: 'sales' },
    sources: ['https://www.topstarltd.com/lang-cn/contact.html', 'https://www.topstarltd.com/'] },
]

const detailedSuppliers: FactorySupplier[] = [
  ...powerSuppliers.map((supplier): FactorySupplier => ({ ...supplier, industry: 'power' })),
  ...moreSuppliers,
  ...exportSuppliers,
  ...topExportSuppliers,
  ...hairSuppliers,
]

const companyKey = (name: string) => name.normalize('NFKC').replace(/\s/g, '')
const companyNames = new Set(detailedSuppliers.map(supplier => companyKey(supplier.name.zh)))
export const factorySuppliers = [
  ...detailedSuppliers,
  ...publicRosterSuppliers(places).filter(supplier => !companyNames.has(companyKey(supplier.name.zh))),
].map(supplier => {
  const streetAddress = streetAddresses[companyKey(supplier.name.zh)]
  const place = streetAddress?.place ?? supplier.place
  const englishNameRendered = hasHan(supplier.name.en)
  return {
    ...supplier,
    place,
    name: englishNameRendered ? { ...supplier.name, en: englishCompanyName(supplier.name.zh, places[place]) } : supplier.name,
    englishNameRendered,
    streetAddress,
  }
})

const separators = new RegExp('[^\\p{L}\\p{N}]+', 'gu')
const normalize = (value: string) => value.normalize('NFKC').toLowerCase().replace(separators, ' ').trim()
const industrySearch = Object.entries(industries).flatMap(([industry, label]) =>
  Object.values(label).map(value => [normalize(value), industry as Industry] as const))
const searchIndex = new Map(factorySuppliers.map(supplier => {
  const place = places[supplier.place]
  const site = supplierSites[supplier.id]
  const destination = exportDestinations[supplier.id]
  const searchText = [
    supplier.id, ...Object.values(supplier.name), ...Object.values(supplier.address), ...Object.values(supplier.about),
    ...(site ? Object.values(site.address) : []),
    ...(supplier.streetAddress ? Object.values(supplier.streetAddress.address) : []),
    ...(destination ? Object.values(destination.country) : []),
    place.zh, place.en, place.province, place.region,
    ...(supplier.industry === 'hair' ? [place.zh + '假发厂', place.zh + '假发工厂', place.zh + '发制品'] : []),
    ...supplier.products.flatMap(product => Object.values(product)),
    ...supplier.categories.flatMap(category => Object.values(categories[category])),
    ...(supplier.categories.includes('packaging') || supplier.categories.includes('pipe') ? ['塑料制品', 'Plastic articles'] : []),
    ...(supplier.keywords || []),
  ].join(' ')
  return [supplier.id, normalize(searchText)] as const
}))

export function findFactorySuppliers(query: string, industry: Industry | 'all', category: ProductCategory | 'all') {
  const normalized = normalize(query)
  const terms = normalized.split(' ').filter(Boolean)
  const searchedIndustry = industrySearch.find(([label]) => label === normalized)?.[1]
  return factorySuppliers.filter(supplier => {
    if (industry !== 'all' && supplier.industry !== industry && !supplier.also?.includes(industry)) return false
    if (category !== 'all' && !supplier.categories.includes(category)) return false
    if (searchedIndustry && (supplier.industry === searchedIndustry || supplier.also?.includes(searchedIndustry))) return true
    const text = searchIndex.get(supplier.id) || ''
    return terms.every(term => text.includes(term))
  })
}
