export type NavLang = 'en' | 'zh'

export type NavItem = {
  key: string
  href: string
  label: Record<NavLang, string>
  subtitle: Record<NavLang, string>
}

const studioNavItem: NavItem = {
  key: 'studio',
  href: '/ai-studio',
  label: { en: 'AI Studio', zh: 'AI 工作台' },
  subtitle: {
    en: 'Generate text, images, and videos on this computer.',
    zh: '在本机生成文字、图片和视频。',
  },
}

const powerSuppliersNav: NavItem = {
  key: 'power-suppliers',
  href: '/power-suppliers',
  label: { en: 'Factory Map', zh: '工厂地图' },
  subtitle: {
    en: 'Find Chinese manufacturers, component suppliers and contract manufacturers.',
    zh: '按行业、产品和城市查找中国厂商和代工合作伙伴。',
  },
}

const atlasNav: NavItem = {
  key: 'incubating',
  href: '/incubating',
  label: { en: 'Project Atlas', zh: '项目实验室' },
  subtitle: {
    en: 'Explore independent projects in development.',
    zh: '查看正在酝酿的独立项目和规划。',
  },
}

export const siteNavItems: NavItem[] = [
  {
    key: 'home',
    href: '/',
    label: { en: 'Home', zh: '首页' },
    subtitle: {
      en: 'Return to the main landing page and mission overview.',
      zh: '返回主站首页，查看整体定位与主线内容。',
    },
  },
  powerSuppliersNav,
  studioNavItem,
  atlasNav,
  {
    key: 'news',
    href: '/news',
    label: { en: 'News', zh: '新闻' },
    subtitle: {
      en: 'Browse cached crypto headlines with source and category filters.',
      zh: '查看加密新闻聚合，并按来源和分类筛选。',
    },
  },
  {
    key: 'intelligence',
    href: '/news/signals',
    label: { en: 'Intelligence', zh: '情报' },
    subtitle: {
      en: 'Monitor Odaily and BlockBeats with market context, risks, and next actions.',
      zh: '监控 Odaily 和 BlockBeats，并输出市场情报、风险和下一步动作。',
    },
  },
]

export const homeNavItems: NavItem[] = [
  powerSuppliersNav,
  studioNavItem,
  {
    key: 'about',
    href: '#about',
    label: { en: 'What I Do', zh: '我的专长' },
    subtitle: {
      en: 'AI, trading, design, and Web3 capabilities in one overview.',
      zh: '快速了解我在 AI、交易、设计与 Web3 上的能力结构。',
    },
  },
  {
    key: 'projects',
    href: '#projects',
    label: { en: 'Projects', zh: '项目' },
    subtitle: {
      en: 'See active products, live experiments, and the project atlas.',
      zh: '查看当前产品、实验项目和项目实验室入口。',
    },
  },
  atlasNav,
  {
    key: 'roadmap',
    href: '#roadmap',
    label: { en: 'Roadmap', zh: '路线图' },
    subtitle: {
      en: 'A long-range mission map for where the work is heading.',
      zh: '查看长期目标、阶段路线与未来推进方向。',
    },
  },
  {
    key: 'news',
    href: '/news',
    label: { en: 'News', zh: '新闻' },
    subtitle: {
      en: 'Curated crypto headlines with filters and intelligence translation.',
      zh: '查看加密新闻聚合与情报解读。',
    },
  },
  {
    key: 'intelligence',
    href: '/news/signals',
    label: { en: 'Intelligence', zh: '情报' },
    subtitle: {
      en: 'Turn Odaily and BlockBeats headlines into intelligence cards.',
      zh: '把 Odaily 和 BlockBeats 消息整理成情报卡片。',
    },
  },
  {
    key: 'contact',
    href: '#contact',
    label: { en: 'Contact', zh: '联系' },
    subtitle: {
      en: 'Reach out through X, Telegram, GitHub, or email.',
      zh: '通过 X、Telegram、GitHub 或邮箱联系我。',
    },
  },
]
