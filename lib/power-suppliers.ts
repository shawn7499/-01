export type DirectoryLanguage = 'zh' | 'en'
type Copy = Record<DirectoryLanguage, string>

export const equipment = {
  generation: { zh: '发电设备', en: 'Generation' },
  transformer: { zh: '变压器', en: 'Transformers' },
  switchgear: { zh: '开关与配电', en: 'Switchgear & distribution' },
  cable: { zh: '电缆与附件', en: 'Cables & accessories' },
  protection: { zh: '继保与计量', en: 'Protection & metering' },
  hardware: { zh: '绝缘子与金具', en: 'Insulators & hardware' },
  storage: { zh: '逆变器与储能', en: 'Inverters & storage' },
} as const
export type Equipment = keyof typeof equipment

// Approximate city anchors in percent of the unmodified national map thumbnail.
export const places = {
  changji: { zh: '昌吉', en: 'Changji', province: '新疆', region: 'Xinjiang', x: 27, y: 40 },
  xian: { zh: '西安', en: "Xi'an", province: '陕西', region: 'Shaanxi', x: 57, y: 57 },
  baoding: { zh: '保定', en: 'Baoding', province: '河北', region: 'Hebei', x: 67, y: 42 },
  beijing: { zh: '北京', en: 'Beijing', province: '北京', region: 'Beijing', x: 69, y: 38 },
  xuchang: { zh: '许昌', en: 'Xuchang', province: '河南', region: 'Henan', x: 63, y: 55 },
  pingdingshan: { zh: '平顶山', en: 'Pingdingshan', province: '河南', region: 'Henan', x: 61, y: 58 },
  qingdao: { zh: '青岛', en: 'Qingdao', province: '山东', region: 'Shandong', x: 76, y: 47 },
  dalian: { zh: '大连', en: 'Dalian', province: '辽宁', region: 'Liaoning', x: 77, y: 39 },
  harbin: { zh: '哈尔滨', en: 'Harbin', province: '黑龙江', region: 'Heilongjiang', x: 82, y: 26 },
  deyang: { zh: '德阳', en: 'Deyang', province: '四川', region: 'Sichuan', x: 48, y: 65 },
  nanjing: { zh: '南京', en: 'Nanjing', province: '江苏', region: 'Jiangsu', x: 71, y: 58 },
  nantong: { zh: '南通', en: 'Nantong', province: '江苏', region: 'Jiangsu', x: 77, y: 57 },
  yangzhou: { zh: '扬州', en: 'Yangzhou', province: '江苏', region: 'Jiangsu', x: 74, y: 54 },
  suzhou: { zh: '苏州', en: 'Suzhou', province: '江苏', region: 'Jiangsu', x: 75, y: 62 },
  yixing: { zh: '宜兴', en: 'Yixing', province: '江苏', region: 'Jiangsu', x: 72, y: 63 },
  shanghai: { zh: '上海', en: 'Shanghai', province: '上海', region: 'Shanghai', x: 79, y: 61 },
  hefei: { zh: '合肥', en: 'Hefei', province: '安徽', region: 'Anhui', x: 68, y: 61 },
  wuhan: { zh: '武汉', en: 'Wuhan', province: '湖北', region: 'Hubei', x: 63, y: 64 },
  changsha: { zh: '长沙', en: 'Changsha', province: '湖南', region: 'Hunan', x: 60, y: 70 },
  hengyang: { zh: '衡阳', en: 'Hengyang', province: '湖南', region: 'Hunan', x: 59, y: 75 },
  yueqing: { zh: '乐清', en: 'Yueqing', province: '浙江', region: 'Zhejiang', x: 75, y: 70 },
  nanchang: { zh: '南昌', en: 'Nanchang', province: '江西', region: 'Jiangxi', x: 66, y: 69 },
  chengdu: { zh: '成都', en: 'Chengdu', province: '四川', region: 'Sichuan', x: 46, y: 69 },
} as const
export type Place = keyof typeof places
type Supplier = {
  id: string
  place: Place
  name: Copy
  address: Copy
  addressType: 'office' | 'base' | 'public'
  about: Copy
  products: Copy[]
  categories: Equipment[]
  contact: { phone?: string; email?: string; type: 'sales' | 'service' | 'general' | 'disclosure' }
  sources: readonly [string, ...string[]]
}

const B = (zh: string, en: string) => ({ zh, en })
const ztt = 'https://www.ztt.cn/aspx/main/contact.aspx?category_id=49'
const goldcup = 'https://www.gold-cup.cn/fwzc.html'
const zttGrid = 'https://www.ztt.cn/aspx/main/industrys_list.aspx?category_id=230'

export const powerSuppliers: Supplier[] = [
  { id: 'xjec', place: 'xuchang', name: B('许继电气股份有限公司', 'XJ Electric Co., Ltd.'),
    address: B('河南省许昌市许继大道1298号', '1298 Xuji Avenue, Xuchang, Henan'), addressType: 'office',
    about: B('研发和生产智能变配电、直流输电、计量及充换电设备。', 'Manufactures smart substation, HVDC, metering and charging equipment.'),
    products: [B('继电保护', 'Relay protection'), B('智能电表', 'Smart meters'), B('换流阀', 'Converter valves'), B('中压开关柜', 'Medium-voltage switchgear')],
    categories: ['protection', 'switchgear'], contact: { email: 'xjec@xj.cee-group.cn', type: 'general' },
    sources: ['https://xjec.com/', 'https://disc.static.szse.cn/disc/disk03/finalpage/2026-04-11/1dc8ae2e-82cd-479e-b554-6ff1ce8fc97f.PDF#page=2'] },
  { id: 'pinggao', place: 'pingdingshan', name: B('河南平高电气股份有限公司', 'Henan Pinggao Electric Co., Ltd.'),
    address: B('河南省平顶山市湛河区和顺路22号', '22 Heshun Road, Zhanhe, Pingdingshan, Henan'), addressType: 'public',
    about: B('生产用于输变电工程的高压开关和成套组合电器。', 'Manufactures high-voltage switching and gas-insulated equipment for transmission projects.'),
    products: [B('GIS 组合电器', 'Gas-insulated switchgear (GIS)'), B('高压断路器', 'High-voltage circuit breakers'), B('隔离开关', 'Disconnectors')],
    categories: ['switchgear'], contact: { phone: '+86 375 3806000', type: 'sales' },
    sources: ['https://www.pinggao.com/contact/chat.html', 'https://www.pinggao.com/'] },
  { id: 'tbea', place: 'changji', name: B('特变电工股份有限公司', 'TBEA Co., Ltd.'),
    address: B('新疆昌吉市北京南路189号', '189 Beijing South Road, Changji, Xinjiang'), addressType: 'office',
    about: B('电气装备制造集团，产品涉及输变电和线缆。', 'Electrical equipment manufacturer with transformer and power cable businesses.'),
    products: [B('电力变压器', 'Power transformers'), B('电抗器', 'Reactors'), B('电线电缆', 'Power cables')],
    categories: ['transformer', 'cable'], contact: { phone: '400-687-1000', email: 'tbeaoffice@tbea.com', type: 'general' },
    sources: ['https://www.tbea.com/contact.html', 'https://www.sse.com.cn/assortment/stock/list/info/company/index.shtml?COMPANY_CODE=600089'] },
  { id: 'xd', place: 'xian', name: B('中国西电电气股份有限公司', 'China XD Electric Co., Ltd.'),
    address: B('陕西省西安市高新区唐兴路7号', "7 Tangxing Road, High-tech Zone, Xi'an, Shaanxi"), addressType: 'office',
    about: B('研发制造高压交直流输配电设备，官网列有各产品事业部联系方式。', 'Manufactures high-voltage AC and DC grid equipment and lists contacts by division.'),
    products: [B('电力变压器', 'Power transformers'), B('GIS 高压开关', 'High-voltage GIS'), B('绝缘子和避雷器', 'Insulators and surge arresters'), B('互感器', 'Instrument transformers')],
    categories: ['transformer', 'switchgear', 'hardware'], contact: { phone: '+86 29 88832222', type: 'general' },
    sources: ['https://www.xdect.com.cn/fwpt/fwrx.htm', 'https://www.xdect.com.cn/gywm/gsjj.htm'] },
  { id: 'sieyuan', place: 'shanghai', name: B('思源电气股份有限公司', 'Sieyuan Electric Co., Ltd.'),
    address: B('上海市闵行区华宁路3399号', '3399 Huaning Road, Minhang, Shanghai'), addressType: 'public',
    about: B('制造输配电设备，提供开关、互感器及无功补偿等设备。', 'Manufactures switchgear, instrument transformers and reactive power compensation equipment.'),
    products: [B('GIS 组合电器', 'Gas-insulated switchgear (GIS)'), B('互感器', 'Instrument transformers'), B('无功补偿装置', 'Reactive power compensation')],
    categories: ['switchgear', 'transformer'], contact: { phone: '+86 21 61610977', email: 'support@sieyuan.com', type: 'service' },
    sources: ['https://www.sieyuan.com/contact-us', 'https://www.sieyuan.com/'] },
  { id: 'tgood', place: 'qingdao', name: B('青岛特锐德电气股份有限公司', 'Qingdao TGOOD Electric Co., Ltd.'),
    address: B('山东省青岛市崂山区松岭路336号', '336 Songling Road, Laoshan, Qingdao, Shandong'), addressType: 'office',
    about: B('设计制造户外箱式电力设备和预制舱式模块化变电站。', 'Designs and manufactures outdoor packaged electrical equipment and modular substations.'),
    products: [B('箱式变电站', 'Packaged substations'), B('预制舱', 'Prefabricated electrical houses'), B('移动式变电站', 'Mobile substations')],
    categories: ['switchgear'], contact: { phone: '400-006-3001', type: 'service' },
    sources: ['https://www.qdtgood.com/about/contact.html', 'https://static.cninfo.com.cn/finalpage/2026-08-25/1225498964.PDF#page=6'] },
  { id: 'chint-meter', place: 'yueqing', name: B('浙江正泰仪器仪表有限责任公司', 'Zhejiang CHINT Instrument & Meter Co., Ltd.'),
    address: B('浙江省乐清市柳市镇工业区正泰大楼', 'CHINT Building, Liushi Industrial Zone, Yueqing, Zhejiang'), addressType: 'public',
    about: B('正泰的仪器仪表厂商，提供各类电能计量和配电监测仪表。', 'CHINT metering business offering electricity meters and distribution monitoring instruments.'),
    products: [B('智能电能表', 'Smart electricity meters'), B('导轨式电表', 'DIN-rail meters'), B('数显表', 'Digital panel meters')],
    categories: ['protection'], contact: { phone: '400-817-7777', email: 'services@chint.com', type: 'service' },
    sources: ['https://meter.chint.com/service-center/contact-us/index.html', 'https://meter.chint.com/'] },
  { id: 'nrec', place: 'nanjing', name: B('南京南瑞继保电气有限公司', 'NR Electric Co., Ltd.'),
    address: B('江苏省南京市江宁区苏源大道69号', '69 Suyuan Avenue, Jiangning, Nanjing, Jiangsu'), addressType: 'public',
    about: B('提供电力系统继电保护、变电站自动化和电力电子设备。', 'Makes power-system protection, substation automation and power electronics equipment.'),
    products: [B('继电保护装置', 'Protective relays'), B('变电站自动化', 'Substation automation'), B('储能变流器', 'Energy storage converters')],
    categories: ['protection', 'storage'], contact: { phone: '+86 25 87178911', email: 'market@nrec.com', type: 'sales' },
    sources: ['https://www.nrec.com/cn/index.php/contact', 'https://www.nrec.com/cn/'] },
  { id: 'baobian', place: 'baoding', name: B('保定天威保变电气股份有限公司', 'Baoding Tianwei Baobian Electric Co., Ltd.'),
    address: B('河北省保定市天威西路2222号', '2222 Tianwei West Road, Baoding, Hebei'), addressType: 'office',
    about: B('以输变电用大型变压器及配件研发制造为主。', 'Manufactures large power transformers and related components.'),
    products: [B('电力变压器', 'Power transformers'), B('特高压变压器', 'UHV transformers'), B('变压器配件', 'Transformer components')],
    categories: ['transformer'], contact: { phone: '+86 312 3252455', type: 'disclosure' },
    sources: ['https://www.sse.com.cn/assortment/stock/list/info/company/index.shtml?COMPANY_CODE=600550', 'https://static.sse.com.cn/disclosure/bond/announcement/company/c/new/2026-07-29/240402_20260729_YXFB.pdf'] },
  { id: 'tbea-hengyang', place: 'hengyang', name: B('特变电工衡阳变压器有限公司', 'TBEA Hengyang Transformer Co., Ltd.'),
    address: B('湖南省衡阳市白沙洲（邮编421007）', 'Baishazhou, Hengyang, Hunan 421007'), addressType: 'public',
    about: B('衡阳本地变压器制造企业，提供输变电和新能源项目用设备。', 'Hengyang manufacturer supplying transformers for grid and renewable projects.'),
    products: [B('电力变压器', 'Power transformers'), B('新能源变压器', 'Renewable energy transformers'), B('电抗器', 'Reactors')],
    categories: ['transformer'], contact: { phone: '+86 734 8498189', email: 'ie@tbea.com.cn', type: 'general' },
    sources: ['https://www.tbea.com/enterprise_detail/73.html'] },
  { id: 'hengtong', place: 'suzhou', name: B('江苏亨通光电股份有限公司', 'Hengtong Optic-Electric Co., Ltd.'),
    address: B('江苏省苏州市吴江区七都镇亨通大道88号', '88 Hengtong Avenue, Qidu, Wujiang, Suzhou, Jiangsu'), addressType: 'public',
    about: B('经营电力与通信线缆，设有独立电力业务咨询渠道。', 'Manufactures power and communications cables with a dedicated power business contact.'),
    products: [B('电力电缆', 'Power cables'), B('光纤光缆', 'Fiber-optic cables'), B('特种线缆', 'Specialty cables')],
    categories: ['cable'], contact: { phone: '+86 512 63801380', email: 'dlswzx@htgd.com.cn', type: 'sales' },
    sources: ['https://www.htgd.com.cn/lxwm/lxwm.html', 'https://static.cninfo.com.cn/finalpage/2026-05-30/1225340372.PDF#page=23'] },
  { id: 'ztt-submarine', place: 'nantong', name: B('中天科技海缆股份有限公司', 'ZTT Submarine Cable Co., Ltd.'),
    address: B('江苏省南通经济技术开发区新开南路1号', '1 Xinkai South Road, NETDA, Nantong, Jiangsu'), addressType: 'public',
    about: B('中天科技旗下海缆制造企业，产品用于海上风电等项目。', 'ZTT manufacturer of submarine cable systems for offshore wind and other marine projects.'),
    products: [B('海底电力电缆', 'Submarine power cables'), B('海底光缆', 'Submarine fiber-optic cables'), B('海缆附件', 'Submarine cable accessories')],
    categories: ['cable'], contact: { phone: '+86 513 83599757', type: 'general' },
    sources: [ztt, 'https://m.ztt.cn/marineIndustry/231.html'] },
  { id: 'baosheng', place: 'yangzhou', name: B('宝胜科技创新股份有限公司', 'Baosheng Science and Technology Innovation Co., Ltd.'),
    address: B('江苏省扬州市宝应县安宜镇苏中路1号', '1 Suzhong Road, Anyi, Baoying, Yangzhou, Jiangsu'), addressType: 'office',
    about: B('从事电线电缆及电缆附件的研发和生产。', 'Develops and manufactures wire, power cables and cable accessories.'),
    products: [B('电力电缆', 'Power cables'), B('电缆附件', 'Cable accessories')],
    categories: ['cable'], contact: { email: '600973@baosheng.cn', type: 'disclosure' },
    sources: ['https://static.cninfo.com.cn/finalpage/2026-03-14/1225010132.PDF#page=6', 'https://big5.sse.com.cn/site/cht/www.sse.com.cn/disclosure/listedinfo/announcement/c/new/2025-03-15/600973_20250315_E39N.pdf#page=101'] },
  { id: 'far-east', place: 'yixing', name: B('远东电缆有限公司', 'Far East Cable Co., Ltd.'),
    address: B('江苏省宜兴市高塍镇远东大道8号', '8 Yuandong Avenue, Gaocheng, Yixing, Jiangsu'), addressType: 'office',
    about: B('宜兴电线电缆厂商，提供电力及多场景专用线缆。', 'Yixing manufacturer of power cables and application-specific wiring.'),
    products: [B('电力电缆', 'Power cables'), B('架空导线', 'Overhead conductors'), B('电气装备用线缆', 'Equipment wiring')],
    categories: ['cable'], contact: { phone: '+86 510 87241999', type: 'service' },
    sources: ['https://www.fe-nm.com/eportal/ui?pageId=340864', 'https://fe-408.fe-cable.com/'] },
  { id: 'dalian-insulator', place: 'dalian', name: B('大连电瓷集团股份有限公司', 'Dalian Insulator Group Co., Ltd.'),
    address: B('辽宁省大连经济技术开发区双D港辽河东路88号', '88 Liaohe East Road, DD Port, Dalian, Liaoning'), addressType: 'public',
    about: B('生产输电线路及电站用瓷绝缘子、复合绝缘子等产品。', 'Manufactures porcelain and composite insulators for transmission lines and substations.'),
    products: [B('盘形悬式瓷绝缘子', 'Porcelain suspension insulators'), B('支柱绝缘子', 'Post insulators'), B('复合绝缘子', 'Composite insulators')],
    categories: ['hardware'], contact: { phone: '+86 411 82168888', email: 'info@insulators.cn', type: 'general' },
    sources: ['https://insulators.cn/', 'https://disc.static.szse.cn/download/disc/disk03/finalpage/2026-04-23/ecbc2b8f-2aac-4038-8ec6-07e0843517bb.PDF#page=10'] },
  { id: 'sungrow', place: 'hefei', name: B('阳光电源股份有限公司', 'Sungrow Power Supply Co., Ltd.'),
    address: B('安徽省合肥市高新区习友路1699号', '1699 Xiyou Road, High-tech Zone, Hefei, Anhui'), addressType: 'office',
    about: B('制造光伏逆变器、储能系统及风电变流设备。', 'Manufactures solar inverters, energy storage systems and wind converters.'),
    products: [B('光伏逆变器', 'Solar inverters'), B('储能系统', 'Battery energy storage systems (BESS)'), B('风电变流器', 'Wind energy converters')],
    categories: ['storage', 'generation'], contact: { phone: '400-119-7799', email: 'service@sungrowpower.com', type: 'service' },
    sources: ['https://cn.sungrowpower.com/headquarter/8.html', 'https://www.cninfo.com.cn/new/snapshot/companyDetailCn?code=300274'] },
  { id: 'hec', place: 'harbin', name: B('哈尔滨电机厂有限责任公司', 'Harbin Electric Machinery Co., Ltd.'),
    address: B('黑龙江省哈尔滨市香坊区三大动力路99号', '99 Sanda Dongli Road, Xiangfang, Harbin, Heilongjiang'), addressType: 'public',
    about: B('研制水电、火电等大型发电设备及相关电机。', 'Develops large hydro and thermal generation equipment and electrical machines.'),
    products: [B('水轮发电机', 'Hydro generators'), B('汽轮发电机', 'Steam turbine generators'), B('水轮机', 'Hydraulic turbines')],
    categories: ['generation'], contact: { phone: '+86 451 82873000', type: 'general' },
    sources: ['https://www.hec-china.com/lxwm', 'https://www.hec-china.com/zdcp3.html'] },
  { id: 'dfem', place: 'deyang', name: B('东方电气集团东方电机有限公司', 'Dongfang Electric Machinery Co., Ltd.'),
    address: B('四川省德阳市黄河西路188号', '188 Huanghe West Road, Deyang, Sichuan'), addressType: 'public',
    about: B('大型发电设备制造企业，产品包括水电机组和各类发电机。', 'Manufactures large generating units and electrical generators.'),
    products: [B('水轮发电机组', 'Hydroelectric generating units'), B('抽水蓄能机组', 'Pumped-storage units'), B('汽轮发电机', 'Steam turbine generators')],
    categories: ['generation'], contact: { phone: '+86 838 2410240', type: 'general' },
    sources: ['https://dfem.dongfang.com/zjdd/gsjs.htm', 'https://www.au365.cn/chpea/branch/memberlist.html'] },
  { id: 'goldwind', place: 'beijing', name: B('金风科技股份有限公司', 'Goldwind Science & Technology Co., Ltd.'),
    address: B('北京市经济技术开发区博兴一路8号', '8 Boxing First Road, Beijing Economic-Technological Development Area, Beijing'), addressType: 'office',
    about: B('研发制造风电机组，提供陆上及海上风电产品。', 'Makes wind turbines for onshore and offshore projects.'),
    products: [B('风力发电机组', 'Wind turbines'), B('海上风机', 'Offshore wind turbines')],
    categories: ['generation'], contact: { phone: '+86 10 67511888', type: 'general' },
    sources: ['https://www.goldwind.com/cn/about/index.html', 'https://www.cninfo.com.cn/new/snapshot/companyDetailCn?code=002202'] },
  { id: 'gold-cup', place: 'changsha', name: B('金杯电工股份有限公司', 'Gold Cup Electric Apparatus Co., Ltd.'),
    address: B('湖南湘江新区东方红中路580号', '580 Dongfanghong Middle Road, Xiangjiang New Area, Changsha, Hunan'), addressType: 'office',
    about: B('电线电缆和电磁线制造企业，公开了多家区域子公司的对接渠道。', 'Manufactures wire, cables and magnet wire, with separate contacts for regional companies.'),
    products: [B('电力电缆', 'Power cables'), B('扁电磁线', 'Flat magnet wire')],
    categories: ['cable'], contact: { phone: '400-9002-533', type: 'service' },
    sources: [goldcup, 'https://www.gold-cup.cn/'] },
  { id: 'wuhan-cable', place: 'wuhan', name: B('武汉第二电线电缆有限公司', 'Wuhan No. 2 Wire & Cable Co., Ltd.'),
    address: B('湖北省武汉市东西湖区新沟镇油纱路16号', '16 Yousha Road, Xingou, Dongxihu, Wuhan, Hubei'), addressType: 'public',
    about: B('金杯电工集团在武汉的电线电缆制造企业。', 'Gold Cup Group wire and cable manufacturer in Wuhan.'),
    products: [B('电线', 'Electrical wire'), B('电力电缆', 'Power cables')],
    categories: ['cable'], contact: { phone: '+86 27 83852600', type: 'general' },
    sources: [goldcup] },
  { id: 'ganchang-cable', place: 'nanchang', name: B('江西金杯赣昌电缆有限公司', 'Jiangxi Gold Cup Ganchang Cable Co., Ltd.'),
    address: B('江西省南昌市新建区罗亭大道189号', '189 Luoting Avenue, Xinjian, Nanchang, Jiangxi'), addressType: 'public',
    about: B('金杯电工集团在江西的线缆制造企业。', 'Gold Cup Group cable manufacturer in Jiangxi.'),
    products: [B('电线电缆', 'Electrical wire and cable')],
    categories: ['cable'], contact: { phone: '400-166-2828', type: 'service' },
    sources: [goldcup] },
  { id: 'ztt-grid', place: 'nantong', name: B('江苏中天科技股份有限公司', 'Jiangsu Zhongtian Technology Co., Ltd.'),
    address: B('江苏省南通市如东县河口镇中天路1号', '1 Zhongtian Road, Hekou, Rudong, Nantong, Jiangsu'), addressType: 'public',
    about: B('中天科技集团上市主体，覆盖输电线路用导线、线缆与附件。', 'ZTT group listed manufacturer covering conductors, cables and accessories for power lines.'),
    products: [B('光纤复合架空地线', 'Optical ground wire (OPGW)'), B('架空导线', 'Overhead conductors'), B('电力电缆', 'Power cables')],
    categories: ['cable', 'hardware'], contact: { phone: '400-100-5252', type: 'service' },
    sources: [ztt, zttGrid] },
  { id: 'ceeg-nanjing', place: 'nanjing', name: B('中电电气（南京工业园）', 'CEEG (Nanjing Industrial Park)'),
    address: B('江苏省南京市江宁区滨江经济开发区跃马路6号', '6 Yuema Road, Binjiang Economic Development Zone, Jiangning, Nanjing'), addressType: 'base',
    about: B('中电电气官网列出的南京工业园，集团提供输配电变压器与成套配电产品。', 'CEEG lists this Nanjing industrial park among its sites. Its portfolio includes transformers and packaged distribution equipment.'),
    products: [B('干式变压器', 'Dry-type transformers'), B('油浸式变压器', 'Oil-immersed transformers'), B('箱式变电站', 'Packaged substations')],
    categories: ['transformer', 'switchgear'], contact: { phone: '400-080-0008', email: 'info@ceeg.cn', type: 'sales' },
    sources: ['https://www.ceeg.cn/cn/contactus', 'https://www.ceeg.cn/cn/?lang=1'] },
  { id: 'huaming-shanghai', place: 'shanghai', name: B('上海华明电力设备制造有限公司', 'Shanghai Huaming Power Equipment Co., Ltd.'),
    address: B('上海市普陀区同普路977号', '977 Tongpu Road, Putuo, Shanghai'), addressType: 'public',
    about: B('研发制造变压器用分接开关及其操作机构。', 'Makes transformer tap changers and drive mechanisms.'),
    products: [B('有载分接开关', 'On-load tap changers (OLTC)'), B('无励磁分接开关', 'De-energized tap changers'), B('电动操作机构', 'Motor drives')],
    categories: ['transformer'], contact: { phone: '+86 21 52708966', type: 'service' },
    sources: ['https://www.huaming.com/article/13.html', 'https://www.huaming.com/article/21.html'] },
  { id: 'chuankai', place: 'chengdu', name: B('川开电气有限公司', 'Chuankai Electric Co., Ltd.'),
    address: B('四川省成都市双流区西航港开发区空港五路1888号', '1888 Konggang Fifth Road, Xihanggang Development Zone, Shuangliu, Chengdu'), addressType: 'public',
    about: B('特锐德在成都的电气设备制造企业，提供变配电成套设备。', 'TGOOD electrical equipment manufacturer in Chengdu, supplying packaged distribution equipment.'),
    products: [B('高低压成套设备', 'High- and low-voltage assemblies'), B('开关柜', 'Switchgear'), B('箱式变电站', 'Packaged substations')],
    categories: ['switchgear'], contact: { phone: '400-64-30001', email: 'tgoodck@tckdq.com', type: 'general' },
    sources: ['https://www.tckdq.com/', 'https://www.qdtgood.com/about/contact.html?index=1#section'] },
]

export const checkedOn = '2026-12-08'

const separators = new RegExp('[^\\p{L}\\p{N}]+', 'gu')
const normalize = (text: string) => text.normalize('NFKC').toLowerCase().replace(separators, ' ').trim()

function searchText(supplier: Supplier) {
  const place = places[supplier.place]
  return normalize([
    supplier.id, ...Object.values(supplier.name), ...Object.values(supplier.address),
    place.zh, place.en, place.province, place.region,
    ...supplier.products.flatMap(product => [product.zh, product.en]),
    ...supplier.categories.flatMap(category => [equipment[category].zh, equipment[category].en]),
  ].join(' '))
}

const searchIndex = new Map(powerSuppliers.map(s => [s.id, searchText(s)]))

export function findPowerSuppliers(query: string, category: Equipment | 'all', place: Place | 'all') {
  const terms = normalize(query).split(' ').filter(Boolean)
  return powerSuppliers.filter(supplier => {
    if (category !== 'all' && !supplier.categories.includes(category)) return false
    if (place !== 'all' && supplier.place !== place) return false
    const haystack = searchIndex.get(supplier.id) || ''
    return terms.every(term => haystack.includes(term))
  })
}
