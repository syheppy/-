export type WindowSillType = 'flat' | 'bay' | 'none';
export type BudgetRange = 'under-100' | '100-300' | 'over-300';
export type UsageScenario = 'tea-daydream' | 'reading-work' | 'privacy-shield' | 'night-vibe';
export type ColorStyle = 'classic-contrast' | 'modern-muted' | 'frosted-clear';
export type PatternId =
  | 'begonia'
  | 'swastika'
  | 'ice-crack'
  | 'octagon'
  | 'sunburst'
  | 'diamond-lattice'
  | 'ruyi-calyx'
  | 'arch-transom';
export type GlassTexture = 'crystal' | 'water-ripple' | 'frosted-matte';

export interface Point2D {
  x: number; // 0 to 100 percentage
  y: number; // 0 to 100 percentage
}

export interface QuadCorners {
  tl: Point2D;
  tr: Point2D;
  br: Point2D;
  bl: Point2D;
}

export interface WindowScenePreset {
  id: string;
  name: string;
  subtitle: string;
  sillType: WindowSillType;
  sillLabel: string;
  daylightStatus: string;
  orientation: string;
  outsideViewIssue: string;
  imageUrl: string;
  defaultCorners: QuadCorners;
  defaultDimensionsCm: { width: number; height: number };
  customImageUrl?: string;
}

export interface UserPreferences {
  budget: BudgetRange;
  scenario: UsageScenario;
  colorStyle: ColorStyle;
}

export interface StainedGlassColor {
  id: string;
  name: string;
  cantoneseNote: string;
  hex: string;
  transmittance: number; // 0.3 to 0.95
  category: ColorStyle | 'all';
}

export interface PatternTemplate {
  id: PatternId;
  name: string;
  traditionalName: string;
  originNote: string;
  privacyScore: string;
  regions: {
    id: string;
    label: string;
    role: 'center' | 'petal' | 'corner' | 'border';
  }[];
  palettes: Record<ColorStyle, Record<string, string>>;
}

export interface SoftFurnishingItem {
  id: string;
  name: string;
  category: 'window-film' | 'lighting' | 'shelf' | 'seating' | 'decor';
  categoryLabel: string;
  price: number;
  tags: string[]; // e.g. ['无胶静电', '可反复撕贴', '搬家可带走']
  dimensions: string;
  description: string;
  alternativeId?: string;
  recommendedForScenarios: UsageScenario[];
  budgetTier: BudgetRange;
}

export interface RenovationScheme {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  patternId: PatternId;
  glassTexture: GlassTexture;
  regionColors: Record<string, string>;
  useCustomColors?: boolean;
  itemIds: string[];
  designNote: string;
  privacyRating: string;
  lightPlayRating: string;
  estimatedMinutes: number;
}

export interface SunlightSimulationState {
  hour: number;
  formattedTime: string;
  isNightMode: boolean;
  solarElevationDeg: number;
  solarAzimuthLabel: string;
  offsetX: number;
  offsetY: number;
  skewDeg: number;
  rayOpacity: number;
  wallTintHex: string;
  ambientLabel: string;
  colorTempK: number;
  lampGlowIntensity: number;
}

export interface DIYCuttingSpecs {
  isValid: boolean;
  errorMessage?: string;
  widthCm: number;
  heightCm: number;
  paneCols: number;
  paneRows: number;
  totalAreaSqM: number;
  singlePaneWidthCm: number;
  singlePaneHeightCm: number;
  recommendedRollWidthCm: 60 | 90;
  requiredRollLengthCm: number;
  estimatedFilmCost: number;
  specSummaryText: string;
}

export interface BudgetSummary {
  selectedItems: SoftFurnishingItem[];
  totalPrice: number;
  budgetCap: number;
  budgetLabel: string;
  isWithinBudget: boolean;
  deltaAmount: number;
  removableRatio: number;
  exportText: string;
}

export interface SavedWorkItem {
  id: string;
  type: 'scheme' | 'diy-pattern';
  title: string;
  createdAt: string;
  sceneName: string;
  sillLabel: string;
  patternId: PatternId;
  glassTexture: GlassTexture;
  regionColors: Record<string, string>;
  useCustomColors?: boolean;
  dimensionsCm: { width: number; height: number };
  itemIds: string[];
  totalPrice: number;
  preferences: UserPreferences;
  note: string;
}

export const STAINED_GLASS_COLORS: StainedGlassColor[] = [
  {
    id: 'rouge-red',
    name: '广式胭脂红',
    cantoneseNote: '西关大屋主花心色，投射暖红夕照感',
    hex: '#B8332A',
    transmittance: 0.68,
    category: 'classic-contrast',
  },
  {
    id: 'amber-gold',
    name: '岭南琥珀黄',
    cantoneseNote: '阴天亦能模拟暖阳入室的核心增亮色',
    hex: '#E09F3E',
    transmittance: 0.82,
    category: 'classic-contrast',
  },
  {
    id: 'prussian-blue',
    name: '西洋群青蓝',
    cantoneseNote: '清末进口蚀刻彩玻代表色，静谧降温',
    hex: '#1D4E89',
    transmittance: 0.62,
    category: 'classic-contrast',
  },
  {
    id: 'emerald-green',
    name: '泮塘翡翠绿',
    cantoneseNote: '呼应岭南庭院芭蕉绿意，舒缓视觉疲劳',
    hex: '#2A6F4E',
    transmittance: 0.70,
    category: 'classic-contrast',
  },
  {
    id: 'begonia-pink',
    name: '藕荷海棠粉',
    cantoneseNote: '低饱和微醺暖调，柔化水泥森林冷硬感',
    hex: '#D48C84',
    transmittance: 0.78,
    category: 'modern-muted',
  },
  {
    id: 'celadon-mist',
    name: '汝窑天青灰',
    cantoneseNote: '现代侘寂低饱和色，适配原木与白墙出租屋',
    hex: '#7A9A95',
    transmittance: 0.76,
    category: 'modern-muted',
  },
  {
    id: 'oat-amber',
    name: '浅焙燕麦黄',
    cantoneseNote: '温润米杏光泽，久看不腻的阅读背景色',
    hex: '#E6C280',
    transmittance: 0.86,
    category: 'modern-muted',
  },
  {
    id: 'wisteria-mist',
    name: '暮云浅藤紫',
    cantoneseNote: '傍晚余晖滤镜感，适合卧室与发呆角落',
    hex: '#9B8EA9',
    transmittance: 0.74,
    category: 'modern-muted',
  },
  {
    id: 'frosted-milk',
    name: '荔湾雾透白',
    cantoneseNote: '遮挡对楼视线同时保留 92% 自然采光',
    hex: '#F2EFE9',
    transmittance: 0.92,
    category: 'frosted-clear',
  },
  {
    id: 'ice-celadon',
    name: '冰裂浅翠白',
    cantoneseNote: '清透微绿磨砂，适合夏季西晒窗面',
    hex: '#DCE8E3',
    transmittance: 0.88,
    category: 'frosted-clear',
  },
];

export const WINDOW_SCENE_PRESETS: WindowScenePreset[] = [
  {
    id: 'old-community-bay',
    name: '老小区南向飘窗',
    subtitle: '进深 52cm · 适合茶席与午后阅读',
    sillType: 'bay',
    sillLabel: '内凹飘窗 · 深52cm',
    daylightStatus: '南向充足 · 10:00-16:00 漫射斜阳',
    orientation: '正南向 182°',
    outsideViewIssue: '旧木窗框午后直射刺眼，适合花格柔光滤镜',
    imageUrl: '/src/assets/images/window_bay_sunlit_1794543959640.jpg',
    defaultCorners: {
      tl: { x: 43.4, y: 18.8 },
      tr: { x: 67.3, y: 18.8 },
      br: { x: 67.3, y: 63.3 },
      bl: { x: 43.4, y: 63.3 },
    },
    defaultDimensionsCm: { width: 140, height: 125 },
  },
  {
    id: 'urban-village-flat',
    name: '城中村单间平窗',
    subtitle: '邻楼直视 · 窄窗台 14cm 需防窥遮景',
    sillType: 'flat',
    sillLabel: '标准平窗 · 深14cm',
    daylightStatus: '东向偏南 · 上午强光下午柔和',
    orientation: '东南向 115°',
    outsideViewIssue: '握手楼间距近，直视对楼防盗网与外立面',
    imageUrl: '/src/assets/images/window_flat_rental_1794543959218.jpg',
    defaultCorners: {
      tl: { x: 76.5, y: 11.8 },
      tr: { x: 100.0, y: -3.2 },
      br: { x: 100.0, y: 66.8 },
      bl: { x: 76.5, y: 60.4 },
    },
    defaultDimensionsCm: { width: 110, height: 135 },
  },
  {
    id: 'street-narrow-nosill',
    name: '临街窄窗无窗台',
    subtitle: '平齐无台面 · 暮色街头氛围角落',
    sillType: 'none',
    sillLabel: '平齐无窗台',
    daylightStatus: '西向斜照 · 傍晚暮光浓烈',
    orientation: '西南偏西 245°',
    outsideViewIssue: '缺乏置物台面，夜间街灯易直入室内',
    imageUrl: '/src/assets/images/window_narrow_dusk_1794543960728.jpg',
    defaultCorners: {
      tl: { x: 38.8, y: 9.0 },
      tr: { x: 62.1, y: 9.0 },
      br: { x: 62.1, y: 77.6 },
      bl: { x: 38.8, y: 77.6 },
    },
    defaultDimensionsCm: { width: 85, height: 150 },
  },
];

export const PATTERN_TEMPLATES: PatternTemplate[] = [
  {
    id: 'begonia',
    name: '十字海棠纹',
    traditionalName: '西关经典海棠花心格',
    originNote: '提取自广州荔湾逢源路满洲窗，中心海棠曲线柔化矩形铝合金窗框。',
    privacyScore: '遮蔽率 82% · 适合遮挡对楼视线',
    regions: [
      { id: 'center', label: '中心海棠芯', role: 'center' },
      { id: 'petal', label: '四方花瓣格', role: 'petal' },
      { id: 'corner', label: '折角回纹格', role: 'corner' },
      { id: 'border', label: '外围直棂边', role: 'border' },
    ],
    palettes: {
      'classic-contrast': {
        center: '#B8332A',
        petal: '#E09F3E',
        corner: '#1D4E89',
        border: '#2A6F4E',
      },
      'modern-muted': {
        center: '#D48C84',
        petal: '#E6C280',
        corner: '#7A9A95',
        border: '#F2EFE9',
      },
      'frosted-clear': {
        center: '#E6C280',
        petal: '#F2EFE9',
        corner: '#DCE8E3',
        border: '#F2EFE9',
      },
    },
  },
  {
    id: 'swastika',
    name: '万字不断纹',
    traditionalName: '岭南万字锦地格',
    originNote: '几何折线纵横交错，阳光斜射时在室内白墙形成极具秩序感的几何光斑。',
    privacyScore: '遮蔽率 75% · 几何光影层次最丰富',
    regions: [
      { id: 'center', label: '万字核心格', role: 'center' },
      { id: 'petal', label: '回旋折臂格', role: 'petal' },
      { id: 'corner', label: '四角方胜格', role: 'corner' },
      { id: 'border', label: '通透留白边', role: 'border' },
    ],
    palettes: {
      'classic-contrast': {
        center: '#E09F3E',
        petal: '#B8332A',
        corner: '#2A6F4E',
        border: '#1D4E89',
      },
      'modern-muted': {
        center: '#7A9A95',
        petal: '#E6C280',
        corner: '#D48C84',
        border: '#F2EFE9',
      },
      'frosted-clear': {
        center: '#DCE8E3',
        petal: '#F2EFE9',
        corner: '#E6C280',
        border: '#F2EFE9',
      },
    },
  },
  {
    id: 'ice-crack',
    name: '梅花冰裂纹',
    traditionalName: '广式碎冰嵌梅格',
    originNote: '不规则多边形冰裂肌理，利用折光散射将窗外杂乱防盗网化为水彩般的光晕。',
    privacyScore: '遮蔽率 92% · 城中村握手楼首选',
    regions: [
      { id: 'center', label: '冰心主片区', role: 'center' },
      { id: 'petal', label: '内圈裂纹片', role: 'petal' },
      { id: 'corner', label: '外圈碎冰片', role: 'corner' },
      { id: 'border', label: '边际棱角片', role: 'border' },
    ],
    palettes: {
      'classic-contrast': {
        center: '#1D4E89',
        petal: '#E09F3E',
        corner: '#2A6F4E',
        border: '#B8332A',
      },
      'modern-muted': {
        center: '#9B8EA9',
        petal: '#F2EFE9',
        corner: '#7A9A95',
        border: '#E6C280',
      },
      'frosted-clear': {
        center: '#F2EFE9',
        petal: '#DCE8E3',
        corner: '#F2EFE9',
        border: '#E6C280',
      },
    },
  },
  {
    id: 'octagon',
    name: '八角古钱纹',
    traditionalName: '趟栊门八角满洲格',
    originNote: '中正对称的八角开光构图，中央留出微透视窗景，四周环绕彩色镶边。',
    privacyScore: '遮蔽率 68% · 兼顾远眺视野与氛围',
    regions: [
      { id: 'center', label: '八角天窗芯', role: 'center' },
      { id: 'petal', label: '四正梯形格', role: 'petal' },
      { id: 'corner', label: '四隅三角格', role: 'corner' },
      { id: 'border', label: '外框束腰边', role: 'border' },
    ],
    palettes: {
      'classic-contrast': {
        center: '#F2EFE9',
        petal: '#B8332A',
        corner: '#E09F3E',
        border: '#1D4E89',
      },
      'modern-muted': {
        center: '#F2EFE9',
        petal: '#D48C84',
        corner: '#7A9A95',
        border: '#E6C280',
      },
      'frosted-clear': {
        center: '#F2EFE9',
        petal: '#DCE8E3',
        corner: '#E6C280',
        border: '#F2EFE9',
      },
    },
  },
  {
    id: 'sunburst',
    name: '太阳放射纹',
    traditionalName: '东山洋楼太阳放射格',
    originNote: '源自广州东山口与西关洋楼采光窗，十二道放射棱光将斜阳散射成斑斓彩芒。',
    privacyScore: '遮蔽率 79% · 放射棱光纵深感强',
    regions: [
      { id: 'center', label: '旭日花芯格', role: 'center' },
      { id: 'petal', label: '放射棱光格', role: 'petal' },
      { id: 'corner', label: '隅角衬底格', role: 'corner' },
      { id: 'border', label: '酸枝外框边', role: 'border' },
    ],
    palettes: {
      'classic-contrast': {
        center: '#B8332A',
        petal: '#E09F3E',
        corner: '#1D4E89',
        border: '#2A6F4E',
      },
      'modern-muted': {
        center: '#D48C84',
        petal: '#E6C280',
        corner: '#7A9A95',
        border: '#F2EFE9',
      },
      'frosted-clear': {
        center: '#E6C280',
        petal: '#F2EFE9',
        corner: '#DCE8E3',
        border: '#F2EFE9',
      },
    },
  },
  {
    id: 'diamond-lattice',
    name: '菱花套方纹',
    traditionalName: '余荫山房菱花套方格',
    originNote: '取自番禺余荫山房玲珑水榭套色窗棂，方胜套菱层层递进，折射宝石般光影。',
    privacyScore: '遮蔽率 85% · 棱面折射层次最丰富',
    regions: [
      { id: 'center', label: '菱芯聚光格', role: 'center' },
      { id: 'petal', label: '斜菱环套格', role: 'petal' },
      { id: 'corner', label: '方框隅角格', role: 'corner' },
      { id: 'border', label: '外围直棂边', role: 'border' },
    ],
    palettes: {
      'classic-contrast': {
        center: '#1D4E89',
        petal: '#E09F3E',
        corner: '#2A6F4E',
        border: '#B8332A',
      },
      'modern-muted': {
        center: '#7A9A95',
        petal: '#E6C280',
        corner: '#9B8EA9',
        border: '#F2EFE9',
      },
      'frosted-clear': {
        center: '#DCE8E3',
        petal: '#E6C280',
        corner: '#F2EFE9',
        border: '#F2EFE9',
      },
    },
  },
  {
    id: 'ruyi-calyx',
    name: '四合柿蒂纹',
    traditionalName: '西关四合如意柿蒂格',
    originNote: '复刻荔湾老宅木雕柿蒂四合花心，尖瓣舒展对称，寓意「事事如意」与四时平安。',
    privacyScore: '遮蔽率 84% · 曲线饱满遮挡杂景',
    regions: [
      { id: 'center', label: '柿蒂花冠芯', role: 'center' },
      { id: 'petal', label: '内圈如意环', role: 'petal' },
      { id: 'corner', label: '折角托底格', role: 'corner' },
      { id: 'border', label: '外围框线边', role: 'border' },
    ],
    palettes: {
      'classic-contrast': {
        center: '#2A6F4E',
        petal: '#B8332A',
        corner: '#E09F3E',
        border: '#1D4E89',
      },
      'modern-muted': {
        center: '#7A9A95',
        petal: '#D48C84',
        corner: '#E6C280',
        border: '#F2EFE9',
      },
      'frosted-clear': {
        center: '#DCE8E3',
        petal: '#F2EFE9',
        corner: '#E6C280',
        border: '#F2EFE9',
      },
    },
  },
  {
    id: 'arch-transom',
    name: '骑楼拱券纹',
    traditionalName: '恩宁路骑楼拱券彩窗格',
    originNote: '还原广州上下九与恩宁路骑楼半圆扇形拱券，上扇放射、下棂竖直，自带老广街巷情怀。',
    privacyScore: '遮蔽率 80% · 纵向拉高窄窗视觉',
    regions: [
      { id: 'center', label: '拱心日轮格', role: 'center' },
      { id: 'petal', label: '扇辐竖棂格', role: 'petal' },
      { id: 'corner', label: '拱肩留白格', role: 'corner' },
      { id: 'border', label: '外框木棂边', role: 'border' },
    ],
    palettes: {
      'classic-contrast': {
        center: '#B8332A',
        petal: '#2A6F4E',
        corner: '#E09F3E',
        border: '#1D4E89',
      },
      'modern-muted': {
        center: '#D48C84',
        petal: '#7A9A95',
        corner: '#F2EFE9',
        border: '#E6C280',
      },
      'frosted-clear': {
        center: '#E6C280',
        petal: '#DCE8E3',
        corner: '#F2EFE9',
        border: '#F2EFE9',
      },
    },
  },
];

export const SOFT_FURNISHING_CATALOG: SoftFurnishingItem[] = [
  {
    id: 'film-static-custom',
    name: '满洲窗定制无胶静电窗贴 (含木纹压条贴)',
    category: 'window-film',
    categoryLabel: '核心窗贴',
    price: 42,
    tags: ['无胶静电', '免打孔', '撕下零残胶'],
    dimensions: '按窗户尺寸定制裁切 · 0.32mm 加厚光学级 PVC',
    description: '采用水波纹蚀刻工艺还原广式满洲窗彩玻质感，喷水即贴，退租一揭即走。',
    alternativeId: 'film-acrylic-magnetic',
    recommendedForScenarios: ['tea-daydream', 'reading-work', 'privacy-shield', 'night-vibe'],
    budgetTier: 'under-100',
  },
  {
    id: 'film-acrylic-magnetic',
    name: '磁吸式轻质亚克力满洲花格挂屏',
    category: 'window-film',
    categoryLabel: '进阶花格',
    price: 118,
    tags: ['纳米磁吸贴', '免打孔', '可带走循环用'],
    dimensions: '45×60cm 模块拼接 · 仿酸枝木边框',
    description: '实体立体木格与透光彩片结合，通过无痕磁吸扣固定于旧铝合金窗框，立体光影更深邃。',
    alternativeId: 'film-static-custom',
    recommendedForScenarios: ['tea-daydream', 'night-vibe'],
    budgetTier: '100-300',
  },
  {
    id: 'lamp-begonia-night',
    name: '海棠花影充电式磁吸氛围夜灯',
    category: 'lighting',
    categoryLabel: '氛围灯具',
    price: 56,
    tags: ['Type-C充电', '免布线', '三档暖光'],
    dimensions: '14×14×18cm · 续航 18 小时',
    description: '内置满洲窗蚀刻彩片，夜间点亮后在窗帘与墙角投射温暖海棠花格光影。',
    alternativeId: 'lamp-brass-lantern',
    recommendedForScenarios: ['night-vibe', 'tea-daydream', 'reading-work'],
    budgetTier: 'under-100',
  },
  {
    id: 'lamp-brass-lantern',
    name: '西关胡桃木黄铜无线阅读台灯',
    category: 'lighting',
    categoryLabel: '阅读灯具',
    price: 139,
    tags: ['无频闪阅读光', '免布线', '可带走'],
    dimensions: '18×18×32cm · 4000mAh 锂电',
    description: '高显色防眩光灯罩搭配满洲格顶部透光孔，兼顾夜间伏案办公与微醺氛围。',
    alternativeId: 'lamp-begonia-night',
    recommendedForScenarios: ['reading-work', 'night-vibe'],
    budgetTier: 'over-300',
  },
  {
    id: 'shelf-clamp-sill',
    name: 'C型夹持式免打孔窗台延伸托板',
    category: 'shelf',
    categoryLabel: '空间拓展',
    price: 49,
    tags: ['免打孔夹持', '承重8kg', '硅胶护垫不伤窗'],
    dimensions: '60×22cm · 适配 1~16cm 窗沿',
    description: '专为窄窗台或无窗台出租屋设计，旋钮拧紧即可扩展出放茶具、笔记本电脑的平整木台。',
    recommendedForScenarios: ['reading-work', 'tea-daydream'],
    budgetTier: 'under-100',
  },
  {
    id: 'mat-rush-foldable',
    name: '岭南蔺草三折可收纳飘窗茶席垫',
    category: 'seating',
    categoryLabel: '坐卧软装',
    price: 68,
    tags: ['折叠收纳', '透气蔺草', '搬家一提即走'],
    dimensions: '120×50×3.5cm · 底部防滑硅胶点',
    description: '天然灯芯草编织，带有淡淡草木香，铺在水泥飘窗或窗边地毯上即刻构成喝茶发呆角。',
    alternativeId: 'table-folding-tea',
    recommendedForScenarios: ['tea-daydream', 'reading-work'],
    budgetTier: '100-300',
  },
  {
    id: 'table-folding-tea',
    name: '广式竹编折叠窗边小炕几',
    category: 'seating',
    categoryLabel: '茶席家具',
    price: 96,
    tags: ['秒折收纳', '仅重1.8kg', '可带走'],
    dimensions: '55×35×24cm · 折叠后厚 5cm',
    description: '藤竹结合桌面，不用时可塞入床底或衣柜缝隙，完美适配飘窗手冲咖啡与功夫茶场景。',
    alternativeId: 'mat-rush-foldable',
    recommendedForScenarios: ['tea-daydream'],
    budgetTier: 'over-300',
  },
  {
    id: 'decor-suncatcher-chime',
    name: '满洲彩玻捕光挂饰与黄铜微风铃',
    category: 'decor',
    categoryLabel: '点睛小物',
    price: 29,
    tags: ['无痕吸盘钩', '不伤玻璃', '可带走'],
    dimensions: '总长 36cm · 手工锡焊彩玻片',
    description: '吸附在窗户上部，随午后微风轻晃，让彩色光斑在室内地面灵动游走。',
    recommendedForScenarios: ['tea-daydream', 'privacy-shield', 'night-vibe'],
    budgetTier: 'under-100',
  },
];

/**
 * Clamps 4 perspective corner points within [2, 98] while preserving non-inverted quad topology.
 */
export function clampCornerPoints(corners: QuadCorners): QuadCorners {
  const clamp = (val: number, min: number, max: number) =>
    Math.min(max, Math.max(min, Math.round(val * 10) / 10));

  const tlX = clamp(corners.tl.x, 2, 86);
  const trX = clamp(corners.tr.x, tlX + 10, 98);
  const blX = clamp(corners.bl.x, 2, 86);
  const brX = clamp(corners.br.x, blX + 10, 98);

  const tlY = clamp(corners.tl.y, 2, 86);
  const blY = clamp(corners.bl.y, tlY + 10, 98);
  const trY = clamp(corners.tr.y, 2, 86);
  const brY = clamp(corners.br.y, trY + 10, 98);

  return {
    tl: { x: tlX, y: tlY },
    tr: { x: trX, y: trY },
    br: { x: brX, y: brY },
    bl: { x: blX, y: blY },
  };
}

/**
 * Computes the percentage of the frame covered by the 4-corner glass quad using the Shoelace formula.
 */
export function calculatePolygonAreaPercentage(corners: QuadCorners): number {
  const pts = [corners.tl, corners.tr, corners.br, corners.bl];
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % pts.length];
    sum += curr.x * next.y - next.x * curr.y;
  }
  const area = Math.abs(sum) / 2;
  return Math.round((area / 100) * 10) / 10; // out of 100x100 = 10000 -> divide by 100 for %
}

/**
 * Computes a CSS matrix3d(...) projective homography transform mapping a width×height plane
 * directly onto arbitrary 4 perspective window corners (expressed in 0..100% coordinates).
 */
export function computePerspectiveMatrix3d(
  widthPx: number,
  heightPx: number,
  corners: QuadCorners
): string {
  const w = Math.max(1, widthPx);
  const h = Math.max(1, heightPx);

  const src = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];
  const dst = [
    { x: (corners.tl.x / 100) * w, y: (corners.tl.y / 100) * h },
    { x: (corners.tr.x / 100) * w, y: (corners.tr.y / 100) * h },
    { x: (corners.br.x / 100) * w, y: (corners.br.y / 100) * h },
    { x: (corners.bl.x / 100) * w, y: (corners.bl.y / 100) * h },
  ];

  // Build 8x9 augmented matrix for Ah = b
  const A: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const sx = src[i].x;
    const sy = src[i].y;
    const dx = dst[i].x;
    const dy = dst[i].y;
    A.push([sx, sy, 1, 0, 0, 0, -sx * dx, -sy * dx, dx]);
    A.push([0, 0, 0, sx, sy, 1, -sx * dy, -sy * dy, dy]);
  }

  // Gaussian elimination with partial pivoting
  const n = 8;
  for (let col = 0; col < n; col++) {
    let maxRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[maxRow][col])) {
        maxRow = row;
      }
    }
    [A[col], A[maxRow]] = [A[maxRow], A[col]];

    const pivot = A[col][col];
    if (Math.abs(pivot) < 1e-10) {
      return 'matrix3d(1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1)';
    }

    for (let j = col; j <= n; j++) {
      A[col][j] /= pivot;
    }
    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = A[row][col];
      for (let j = col; j <= n; j++) {
        A[row][j] -= factor * A[col][j];
      }
    }
  }

  const [h0, h1, h2, h3, h4, h5, h6, h7] = A.map((row) =>
    Number.isFinite(row[n]) ? row[n] : 0
  );

  const f = (v: number) => Number(v.toFixed(6));
  return `matrix3d(${f(h0)}, ${f(h3)}, 0, ${f(h6)}, ${f(h1)}, ${f(h4)}, 0, ${f(h7)}, 0, 0, 1, 0, ${f(h2)}, ${f(h5)}, 0, 1)`;
}

export type GlassReliefMode =
  | 'ice-crackle-ridges'
  | 'embossed-micro-convex'
  | 'beveled-antique-plate';

export interface GlassOpticsProfile {
  glassTexture: GlassTexture;
  textureLabel: string;
  reliefMode: GlassReliefMode;
  reliefLabel: string;
  reliefTurbulenceFreq: string;
  reliefSurfaceScale: number;
  reliefSpecularExponent: number;
  reliefLusterOpacity: number;
  reliefMaskCss: string;
  backdropBlurPx: number;
  ghostBackdropBlurPx: number;
  ghostOffsetX: number;
  ghostOffsetY: number;
  ghostEdgeOpacity: number;
  refractionScale: number;
  diffuseBlurPx: number;
  edgeHaloStdDev: number;
  edgeHaloOpacity: number;
  thicknessParallaxPx: number;
  absorptionOpacity: number;
  muntinDepthOpacity: number;
  fresnelSheenOpacity: number;
  patinaGrainFrequency: number;
  patinaGrainOpacity: number;
  microDustSpeckOpacity: number;
  cornerAgeVignetteOpacity: number;
}

/**
 * Computes physically-based optical parameters (thickness parallax, refraction displacement,
 * backdrop-filter blur edge ghosting offset, diffuse scatter, edge halation, grazing-angle Fresnel sheen,
 * aged glass grain & micro-dust patina, and pattern/texture-specific 3D surface relief luster)
 * from glass texture, sun angle, and pattern motif.
 */
export function calculateGlassOpticsProfile(
  glassTexture: GlassTexture,
  solarElevationDeg: number,
  isNightMode: boolean,
  patternId?: PatternId
): GlassOpticsProfile {
  const safeElev = Math.min(75, Math.max(0, Number.isFinite(solarElevationDeg) ? solarElevationDeg : 35));
  // Lower solar elevation produces stronger grazing Fresnel reflection, edge rim bloom, and thick-glass edge ghosting offset
  const grazingFactor = isNightMode ? 0.55 : Number((1 - safeElev / 80).toFixed(2));
  const isIceCrack = patternId === 'ice-crack';

  const iceCrackMask =
    'repeating-linear-gradient(58deg, rgba(0,0,0,0.95) 0px, rgba(0,0,0,0.95) 2px, rgba(0,0,0,0.18) 3px, rgba(0,0,0,0.75) 7px), repeating-linear-gradient(136deg, rgba(0,0,0,0.9) 0px, rgba(0,0,0,0.22) 2px, rgba(0,0,0,0.85) 6px)';
  const embossedConvexMask =
    'radial-gradient(circle at 34% 34%, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.72) 42%, rgba(0,0,0,0.16) 76%, rgba(0,0,0,0.55) 100%)';
  const beveledPlateMask =
    'linear-gradient(128deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.22) 38%, rgba(0,0,0,0.78) 68%, rgba(0,0,0,0.25) 100%)';

  if (glassTexture === 'crystal') {
    const reliefMode: GlassReliefMode = isIceCrack
      ? 'ice-crackle-ridges'
      : 'beveled-antique-plate';
    return {
      glassTexture,
      textureLabel: isIceCrack
        ? '清透冰裂玻 · 崎岖晶棱锐利折光'
        : '清透琉璃玻 · 低折射锐利倒角',
      reliefMode,
      reliefLabel: isIceCrack ? '冰裂崎岖晶棱' : '古法斜切微凸棱面',
      reliefTurbulenceFreq: isIceCrack ? '0.088 0.112' : '0.022 0.034',
      reliefSurfaceScale: isIceCrack ? 4.8 : 2.1,
      reliefSpecularExponent: 28,
      reliefLusterOpacity: isNightMode
        ? 0.28
        : Number(((isIceCrack ? 0.48 : 0.34) + grazingFactor * 0.12).toFixed(2)),
      reliefMaskCss: isIceCrack ? iceCrackMask : beveledPlateMask,
      backdropBlurPx: 0.4,
      ghostBackdropBlurPx: Number((1.2 + (isIceCrack ? 0.4 : 0)).toFixed(2)),
      ghostOffsetX: Number((1.1 + grazingFactor * 1.1).toFixed(2)),
      ghostOffsetY: Number((1.4 + grazingFactor * 0.9).toFixed(2)),
      ghostEdgeOpacity: isNightMode ? 0.26 : Number((0.34 + grazingFactor * 0.12).toFixed(2)),
      refractionScale: isIceCrack ? 2.4 : 0.9,
      diffuseBlurPx: 0.45,
      edgeHaloStdDev: 2.2,
      edgeHaloOpacity: Number((0.28 + grazingFactor * 0.14 + (isNightMode ? 0.08 : 0)).toFixed(2)),
      thicknessParallaxPx: 1.4,
      absorptionOpacity: isNightMode ? 0.54 : 0.82,
      muntinDepthOpacity: 0.56,
      fresnelSheenOpacity: isNightMode ? 0.16 : Number((0.26 + grazingFactor * 0.14).toFixed(2)),
      patinaGrainFrequency: 0.62,
      patinaGrainOpacity: isNightMode ? 0.14 : Number((0.18 + grazingFactor * 0.06).toFixed(2)),
      microDustSpeckOpacity: isNightMode ? 0.18 : Number((0.26 + grazingFactor * 0.16).toFixed(2)),
      cornerAgeVignetteOpacity: isNightMode ? 0.44 : 0.36,
    };
  }

  if (glassTexture === 'frosted-matte') {
    const reliefMode: GlassReliefMode = isIceCrack
      ? 'ice-crackle-ridges'
      : 'embossed-micro-convex';
    return {
      glassTexture,
      textureLabel: isIceCrack
        ? '磨砂冰裂玻 · 崎岖冰花漫射棱光'
        : '细磨砂压花玻 · 微凸晶粒漫反射光晕',
      reliefMode,
      reliefLabel: isIceCrack ? '冰裂崎岖霜棱' : '压花磨砂微凸面',
      reliefTurbulenceFreq: isIceCrack ? '0.095 0.12' : '0.056 0.068',
      reliefSurfaceScale: isIceCrack ? 4.4 : 3.1,
      reliefSpecularExponent: isIceCrack ? 22 : 14,
      reliefLusterOpacity: isNightMode
        ? 0.3
        : Number(((isIceCrack ? 0.5 : 0.4) + grazingFactor * 0.12).toFixed(2)),
      reliefMaskCss: isIceCrack ? iceCrackMask : embossedConvexMask,
      backdropBlurPx: 2.9,
      ghostBackdropBlurPx: Number((3.4 + (isIceCrack ? 0.4 : 0)).toFixed(2)),
      ghostOffsetX: Number((1.8 + grazingFactor * 1.5).toFixed(2)),
      ghostOffsetY: Number((2.3 + grazingFactor * 1.3).toFixed(2)),
      ghostEdgeOpacity: isNightMode ? 0.32 : Number((0.44 + grazingFactor * 0.14).toFixed(2)),
      refractionScale: isIceCrack ? 3.1 : 1.8,
      diffuseBlurPx: 1.65,
      edgeHaloStdDev: 5.2,
      edgeHaloOpacity: Number((0.46 + grazingFactor * 0.14 + (isNightMode ? 0.08 : 0)).toFixed(2)),
      thicknessParallaxPx: 2.5,
      absorptionOpacity: isNightMode ? 0.6 : 0.88,
      muntinDepthOpacity: 0.58,
      fresnelSheenOpacity: isNightMode ? 0.1 : Number((0.12 + grazingFactor * 0.06).toFixed(2)),
      patinaGrainFrequency: 0.84,
      patinaGrainOpacity: isNightMode ? 0.24 : Number((0.3 + grazingFactor * 0.08).toFixed(2)),
      microDustSpeckOpacity: isNightMode ? 0.22 : Number((0.34 + grazingFactor * 0.16).toFixed(2)),
      cornerAgeVignetteOpacity: isNightMode ? 0.5 : 0.42,
    };
  }

  // Default: 'water-ripple' (岭南水波纹压花玻)
  const reliefMode: GlassReliefMode = isIceCrack
    ? 'ice-crackle-ridges'
    : 'embossed-micro-convex';
  return {
    glassTexture: 'water-ripple',
    textureLabel: isIceCrack
      ? '冰裂水波玻 · 崎岖裂纹与凹凸折光'
      : '水波压花玻 · 微凸面光泽与厚玻景深',
    reliefMode,
    reliefLabel: isIceCrack ? '冰裂崎岖边缘光泽' : '压花玻璃微凸面光泽',
    reliefTurbulenceFreq: isIceCrack ? '0.085 0.108' : '0.038 0.076',
    reliefSurfaceScale: isIceCrack ? 5.2 : 3.9,
    reliefSpecularExponent: isIceCrack ? 26 : 20,
    reliefLusterOpacity: isNightMode
      ? 0.34
      : Number(((isIceCrack ? 0.56 : 0.46) + grazingFactor * 0.14).toFixed(2)),
    reliefMaskCss: isIceCrack ? iceCrackMask : embossedConvexMask,
    backdropBlurPx: 1.35,
    ghostBackdropBlurPx: Number((2.2 + (isIceCrack ? 0.4 : 0)).toFixed(2)),
    ghostOffsetX: Number((1.5 + grazingFactor * 1.3).toFixed(2)),
    ghostOffsetY: Number((1.9 + grazingFactor * 1.1).toFixed(2)),
    ghostEdgeOpacity: isNightMode ? 0.3 : Number((0.4 + grazingFactor * 0.14).toFixed(2)),
    refractionScale: isIceCrack ? 4.4 : 3.6,
    diffuseBlurPx: 0.9,
    edgeHaloStdDev: 3.8,
    edgeHaloOpacity: Number((0.36 + grazingFactor * 0.14 + (isNightMode ? 0.08 : 0)).toFixed(2)),
    thicknessParallaxPx: 2.1,
    absorptionOpacity: isNightMode ? 0.58 : 0.86,
    muntinDepthOpacity: 0.62,
    fresnelSheenOpacity: isNightMode ? 0.14 : Number((0.2 + grazingFactor * 0.1).toFixed(2)),
    patinaGrainFrequency: 0.72,
    patinaGrainOpacity: isNightMode ? 0.2 : Number((0.25 + grazingFactor * 0.07).toFixed(2)),
    microDustSpeckOpacity: isNightMode ? 0.2 : Number((0.3 + grazingFactor * 0.16).toFixed(2)),
    cornerAgeVignetteOpacity: isNightMode ? 0.48 : 0.4,
  };
}

/**
 * Simulates 24h daylight physics (08:00 - 18:00) and night mode ambient lighting.
 */
export function calculateSunlightState(hour: number, isNightMode: boolean): SunlightSimulationState {
  const safeHour = Math.min(18, Math.max(8, Number.isFinite(hour) ? hour : 14));
  const wholeHours = Math.floor(safeHour);
  const mins = Math.round((safeHour - wholeHours) * 60);
  const formattedTime = `${String(wholeHours).padStart(2, '0')}:${String(mins === 60 ? 0 : mins).padStart(2, '0')}`;

  if (isNightMode) {
    return {
      hour: safeHour,
      formattedTime: '21:30',
      isNightMode: true,
      solarElevationDeg: 0,
      solarAzimuthLabel: '夜间无日照 · 室内氛围灯开启',
      offsetX: 0,
      offsetY: 18,
      skewDeg: 0,
      rayOpacity: 0,
      wallTintHex: '#191824',
      ambientLabel: '夜阑灯影 · 2700K 暖烛光',
      colorTempK: 2700,
      lampGlowIntensity: 0.92,
    };
  }

  // Normalized progress from 08:00 (0) to 18:00 (1)
  const t = (safeHour - 8) / 10;
  // Solar elevation peaks at 13:00 (t = 0.5) at 68 deg, lowest at 08:00/18:00 at 18 deg
  const elevationFactor = Math.sin(t * Math.PI);
  const solarElevationDeg = Math.round(18 + elevationFactor * 50);

  // Horizontal offset: morning casts to West/left (-38), afternoon casts to East/right (+42)
  const offsetX = Math.round((t - 0.5) * 80);
  // Vertical cast distance on floor/sill: longer when sun is lower, tighter near noon
  const offsetY = Math.round(52 - elevationFactor * 24);
  const skewDeg = Math.round((t - 0.5) * 48);

  // Ray opacity is strong during golden hours and clear midday
  const rayOpacity = Number((0.42 + elevationFactor * 0.36).toFixed(2));

  let ambientLabel = '正午澄明 · 5800K 自然日光';
  let wallTintHex = '#F7F3EA';
  let colorTempK = 5800;
  let solarAzimuthLabel = '南向正射 · 窗台垂直投光';

  if (safeHour < 10.5) {
    ambientLabel = '晨光清透 · 5100K 东向斜阳';
    wallTintHex = '#F4F1EA';
    colorTempK = 5100;
    solarAzimuthLabel = '东南斜射 · 左侧墙面长光斑';
  } else if (safeHour >= 15.5) {
    ambientLabel = '西关夕照 · 3500K 琥珀暮光';
    wallTintHex = '#F6EADF';
    colorTempK = 3500;
    solarAzimuthLabel = '西南低角度斜射 · 漫墙流光溢彩';
  }

  return {
    hour: safeHour,
    formattedTime,
    isNightMode: false,
    solarElevationDeg,
    solarAzimuthLabel,
    offsetX,
    offsetY,
    skewDeg,
    rayOpacity,
    wallTintHex,
    ambientLabel,
    colorTempK,
    lampGlowIntensity: 0.1,
  };
}

/**
 * Generates 3 tailored renovation schemes based on user preferences and detected window structure.
 */
export function generateRenovationSchemes(
  preferences: UserPreferences,
  scene: WindowScenePreset
): RenovationScheme[] {
  const { budget, scenario, colorStyle } = preferences;

  // Determine primary pattern based on scenario & window structure
  const primaryPatternId: PatternId =
    scenario === 'privacy-shield'
      ? 'ice-crack'
      : scenario === 'reading-work'
      ? 'diamond-lattice'
      : scenario === 'night-vibe'
      ? scene.sillType === 'none'
        ? 'arch-transom'
        : 'sunburst'
      : 'begonia';

  const secondaryPatternId: PatternId =
    scene.sillType === 'none' && primaryPatternId !== 'arch-transom'
      ? 'arch-transom'
      : primaryPatternId === 'begonia'
      ? 'ruyi-calyx'
      : 'octagon';
  const tertiaryPatternId: PatternId =
    primaryPatternId === 'sunburst' ? 'swastika' : 'sunburst';

  const getPalette = (pid: PatternId, style: ColorStyle) => {
    const tmpl = PATTERN_TEMPLATES.find((p) => p.id === pid) || PATTERN_TEMPLATES[0];
    return { ...tmpl.palettes[style] };
  };

  // Item selection tailored to budget + sill type + scenario
  const baseFilmId =
    budget === 'over-300' ? 'film-acrylic-magnetic' : 'film-static-custom';
  const lampId =
    budget === 'over-300' ? 'lamp-brass-lantern' : 'lamp-begonia-night';

  const schemeAItems: string[] = [baseFilmId];
  if (scene.sillType === 'none' || scene.sillType === 'flat') {
    schemeAItems.push('shelf-clamp-sill');
  }
  if (scenario === 'night-vibe' || scenario === 'reading-work' || budget !== 'under-100') {
    schemeAItems.push(lampId);
  }
  if (scene.sillType === 'bay' && budget !== 'under-100') {
    schemeAItems.push(budget === 'over-300' ? 'table-folding-tea' : 'mat-rush-foldable');
  }
  if (budget === 'under-100' && schemeAItems.length < 2) {
    schemeAItems.push('decor-suncatcher-chime');
  }

  const schemeBItems: string[] = ['film-static-custom', 'lamp-begonia-night', 'decor-suncatcher-chime'];
  if (scene.sillType === 'bay') {
    schemeBItems.push('mat-rush-foldable');
  } else {
    schemeBItems.push('shelf-clamp-sill');
  }

  const schemeCItems: string[] = [
    budget === 'under-100' ? 'film-static-custom' : 'film-acrylic-magnetic',
    'lamp-brass-lantern',
    scene.sillType === 'bay' ? 'table-folding-tea' : 'shelf-clamp-sill',
    'decor-suncatcher-chime',
  ];

  const scenarioShortMap: Record<UsageScenario, string> = {
    'tea-daydream': '竹影茶歇',
    'reading-work': '澄明书斋',
    'privacy-shield': '雾隐西关',
    'night-vibe': '夜阑微醺',
  };

  const sceneShortName =
    scene.id === 'old-community-bay'
      ? '南向飘窗'
      : scene.id === 'urban-village-flat'
      ? '单间平窗'
      : scene.id === 'street-narrow-nosill'
      ? '临街窄窗'
      : scene.name.replace(/^实拍\s*·\s*/, '') || '定制窗景';

  const getPatternShortName = (pid: PatternId) =>
    (PATTERN_TEMPLATES.find((p) => p.id === pid)?.name || '满洲窗').replace(/纹$/, '');

  const primaryName = getPatternShortName(primaryPatternId);
  const secondaryName = getPatternShortName(secondaryPatternId);
  const tertiaryName = getPatternShortName(tertiaryPatternId);

  return [
    {
      id: 'scheme-a',
      code: '方案一 · 首选推荐',
      title: `${scenarioShortMap[scenario]} · ${primaryName}${sceneShortName}`,
      subtitle: `适配${scene.sillLabel} · 精准贴合当前预算与喜好`,
      patternId: primaryPatternId,
      glassTexture: colorStyle === 'frosted-clear' ? 'frosted-matte' : 'water-ripple',
      regionColors: getPalette(primaryPatternId, colorStyle),
      itemIds: Array.from(new Set(schemeAItems)),
      designNote: `针对「${scene.outsideViewIssue}」，采用${
        PATTERN_TEMPLATES.find((p) => p.id === primaryPatternId)?.name
      }过滤杂乱背景，保留通透漫射光。`,
      privacyRating: scenario === 'privacy-shield' ? '92% 高遮蔽' : '82% 适度遮蔽',
      lightPlayRating: '午后 15:00-17:30 墙面彩影最佳',
      estimatedMinutes: 15,
    },
    {
      id: 'scheme-b',
      code: '方案二 · 轻盈光影',
      title: `${secondaryName}清光 · ${sceneShortName}`,
      subtitle: '保留中央开阔视野 · 四周彩玻点缀氛围',
      patternId: secondaryPatternId,
      glassTexture: 'crystal',
      regionColors: getPalette(secondaryPatternId, colorStyle === 'classic-contrast' ? 'modern-muted' : colorStyle),
      itemIds: Array.from(new Set(schemeBItems)),
      designNote: '中央通透留白保证阴天室内采光率，四周广式彩玻在晴天形成画框式彩色光影。',
      privacyRating: '70% 半透留白',
      lightPlayRating: '全天候通透 · 适合朝北或低楼层',
      estimatedMinutes: 10,
    },
    {
      id: 'scheme-c',
      code: '方案三 · 深度广式美学',
      title: `${tertiaryName}旧梦 · ${sceneShortName}`,
      subtitle: '日间彩玻滤光 · 夜间胡桃木灯影伴读',
      patternId: tertiaryPatternId,
      glassTexture: 'water-ripple',
      regionColors: getPalette(tertiaryPatternId, 'classic-contrast'),
      itemIds: Array.from(new Set(schemeCItems)),
      designNote: '复刻传统满洲窗「套色蚀刻」比例，搭配无线阅读台灯与茶席组件，打造可整体搬走的独居精神角落。',
      privacyRating: '88% 水波折光',
      lightPlayRating: '日夜双模 · 24小时皆有景致',
      estimatedMinutes: 20,
    },
  ];
}

/**
 * Calculates electrostatic window film cutting ratios, roll lengths, and custom fabrication parameters.
 */
export function calculateDIYCuttingSpecs(
  widthCm: number,
  heightCm: number,
  paneCols: number,
  paneRows: number,
  patternId: PatternId
): DIYCuttingSpecs {
  if (!Number.isFinite(widthCm) || !Number.isFinite(heightCm) || widthCm < 20 || widthCm > 400 || heightCm < 20 || heightCm > 400) {
    return {
      isValid: false,
      errorMessage: '请输入合理的窗户长宽尺寸（范围 20cm ~ 400cm）',
      widthCm: widthCm || 0,
      heightCm: heightCm || 0,
      paneCols: paneCols || 2,
      paneRows: paneRows || 2,
      totalAreaSqM: 0,
      singlePaneWidthCm: 0,
      singlePaneHeightCm: 0,
      recommendedRollWidthCm: 60,
      requiredRollLengthCm: 0,
      estimatedFilmCost: 0,
      specSummaryText: '',
    };
  }

  const safeCols = Math.max(1, Math.min(4, Math.round(paneCols)));
  const safeRows = Math.max(1, Math.min(4, Math.round(paneRows)));
  const totalAreaSqM = Math.round((widthCm * heightCm) / 100) / 100; // cm^2 to m^2 with 2 decimals

  // Deduct 0.4cm thermal expansion & rubber seal gap per pane
  const singlePaneWidthCm = Math.round((widthCm / safeCols - 0.4) * 10) / 10;
  const singlePaneHeightCm = Math.round((heightCm / safeRows - 0.4) * 10) / 10;

  const recommendedRollWidthCm: 60 | 90 = singlePaneWidthCm <= 58 ? 60 : 90;
  const totalPanes = safeCols * safeRows;
  const requiredRollLengthCm = Math.ceil(singlePaneHeightCm * totalPanes + 6);
  const estimatedFilmCost = Math.max(28, Math.round(totalAreaSqM * 38));

  const patternName =
    PATTERN_TEMPLATES.find((p) => p.id === patternId)?.name || '满洲窗几何纹';

  const specSummaryText = [
    `【一隅 · 满洲窗静电窗贴定制参数单】`,
    `纹样模板：${patternName}`,
    `窗户总尺寸：宽 ${widthCm}cm × 高 ${heightCm}cm（总面积 ${totalAreaSqM.toFixed(2)}㎡）`,
    `分格方式：${safeCols}列 × ${safeRows}行（共 ${totalPanes} 幅独立窗贴）`,
    `单幅精准裁切尺寸：宽 ${singlePaneWidthCm}cm × 高 ${singlePaneHeightCm}cm（已预留 4mm 窗框胶条防翘边余量）`,
    `建议卷材规格：${recommendedRollWidthCm}cm 宽幅静电无胶膜 × 总长 ${requiredRollLengthCm}cm`,
  ].join('\n');

  return {
    isValid: true,
    widthCm,
    heightCm,
    paneCols: safeCols,
    paneRows: safeRows,
    totalAreaSqM,
    singlePaneWidthCm,
    singlePaneHeightCm,
    recommendedRollWidthCm,
    requiredRollLengthCm,
    estimatedFilmCost,
    specSummaryText,
  };
}

/**
 * Computes material budget statistics and generates exportable rental-friendly BOM text.
 */
export function calculateMaterialBudget(
  catalog: SoftFurnishingItem[],
  selectedIds: string[],
  budgetRange: BudgetRange
): BudgetSummary {
  const selectedItems = catalog.filter((item) => selectedIds.includes(item.id));
  const totalPrice = selectedItems.reduce((sum, item) => sum + item.price, 0);

  const budgetCapMap: Record<BudgetRange, { cap: number; label: string }> = {
    'under-100': { cap: 100, label: '100元以内 (极致轻量改造)' },
    '100-300': { cap: 300, label: '100-300元 (品质氛围升级)' },
    'over-300': { cap: 600, label: '300元以上 (全套广式茶席角)' },
  };

  const { cap: budgetCap, label: budgetLabel } = budgetCapMap[budgetRange];
  const isWithinBudget = totalPrice <= budgetCap;
  const deltaAmount = budgetCap - totalPrice;

  const exportLines = [
    `【一隅 · 租房友好窗边轻改造物料清单】`,
    `目标预算档位：${budgetLabel}`,
    `已选单品数量：${selectedItems.length} 件（100% 免打孔 · 退租可带走）`,
    `----------------------------------------`,
    ...selectedItems.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} | ¥${item.price} | 属性：${item.tags.join('·')} | 规格：${item.dimensions}`
    ),
    `----------------------------------------`,
    `预估合计总价：¥${totalPrice} (${isWithinBudget ? `控制在预算内，结余 ¥${deltaAmount}` : `超出预算目标 ¥${Math.abs(deltaAmount)}`})`,
  ];

  return {
    selectedItems,
    totalPrice,
    budgetCap,
    budgetLabel,
    isWithinBudget,
    deltaAmount,
    removableRatio: 100,
    exportText: exportLines.join('\n'),
  };
}
