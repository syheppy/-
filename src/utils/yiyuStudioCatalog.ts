import {
  PATTERN_TEMPLATES,
  PatternId,
  WINDOW_SCENE_PRESETS,
  WindowScenePreset,
} from './yiyuLogic';

export type ShowcaseMode = 'single' | 'gallery';
export type UiTheme = 'day' | 'night';
export type AppScreenId = 'home' | 'capture' | 'tuner' | 'result' | 'archive';

export interface StudioPatternSpec {
  id: PatternId;
  name: string;
  short: string;
  pillShort: string;
  tag: string;
  museumOrigin: string;
  desc: string;
  primaryColor: string;
  caustics: [string, string, string, string];
  filmPrice: number;
}

/**
 * All 8 authentic museum-photographed Cantonese Manchurian stained-glass windows,
 * enriched with ui.html design metadata and caustic refraction swatches.
 */
export const STUDIO_PATTERNS: Record<PatternId, StudioPatternSpec> = {
  begonia: {
    id: 'begonia',
    name: '西关十字海棠',
    short: '四色海棠',
    pillShort: '海棠',
    tag: '卢家大屋实拍 · 传统四色',
    museumOrigin: '卢家大屋 · 西关四色海棠满洲窗',
    desc: '卢家大屋实拍酸枝木海棠花格，镶嵌胭脂红、琥珀金、西洋群青与翡翠绿四色压花彩玻。',
    primaryColor: '#AD2E28',
    caustics: ['#C83830', '#E3A43B', '#2464C2', '#3B8A56'],
    filmPrice: 48,
  },
  swastika: {
    id: 'swastika',
    name: '万字拐子套方',
    short: '万字套方',
    pillShort: '套方',
    tag: '清晖园实拍 · 题诗彩玻',
    museumOrigin: '顺德清晖园 · 万字拐子题诗彩窗',
    desc: '顺德清晖园实拍万字不断套方木棂，外圈西洋群青与琥珀黄交织，中央车刻蚀花题诗白玻。',
    primaryColor: '#1B4E96',
    caustics: ['#2252A8', '#D69E32', '#287A52', '#AD2E28'],
    filmPrice: 52,
  },
  octagon: {
    id: 'octagon',
    name: '八角蚀刻车花',
    short: '八角车花',
    pillShort: '八角',
    tag: '卢家大屋实拍 · 蚀刻车花',
    museumOrigin: '卢家大屋 · 清代蚀刻车花海棠彩窗',
    desc: '清代进口套色蚀刻车花红蓝彩玻，中正对称八角开光构图，午后投射深邃宝石红蓝光斑。',
    primaryColor: '#1B4E96',
    caustics: ['#B32B24', '#1F48B8', '#D19B2C', '#2B7A4B'],
    filmPrice: 55,
  },
  'diamond-lattice': {
    id: 'diamond-lattice',
    name: '余荫靛蓝菱花',
    short: '靛蓝菱花',
    pillShort: '菱花',
    tag: '余荫山房实拍 · 极简蓝玻',
    museumOrigin: '广州余荫山房 · 靛蓝菱花满洲窗',
    desc: '广州番禺余荫山房实拍靛蓝菱花套方窗，清冽群青与留白磨砂相间，极适合现代书桌静心阅读。',
    primaryColor: '#1B4E96',
    caustics: ['#1B4E96', '#3B6CE8', '#8CC8F7', '#D89024'],
    filmPrice: 44,
  },
  sunburst: {
    id: 'sunburst',
    name: '清晖孔雀锦格',
    short: '孔雀琥珀',
    pillShort: '锦格',
    tag: '清晖园实拍 · 孔雀蓝金',
    museumOrigin: '顺德清晖园 · 孔雀蓝琥珀锦格窗',
    desc: '顺德清晖园实拍孔雀蓝与蜜糖琥珀锦格对开窗，冷暖互补，傍晚与夜灯下光晕尤为温润。',
    primaryColor: '#1E6B55',
    caustics: ['#D49B38', '#1484AD', '#1E6B55', '#266C85'],
    filmPrice: 54,
  },
  'arch-transom': {
    id: 'arch-transom',
    name: '骑楼七彩拱券',
    short: '拱券葵花',
    pillShort: '拱券',
    tag: '余荫山房实拍 · 扇形葵花',
    museumOrigin: '广州余荫山房 · 拱券七彩葵花窗',
    desc: '余荫山房实拍半圆拱券放射葵花彩窗，上扇七彩放射、下棂修长，视觉拉高临街窄窗纵深。',
    primaryColor: '#D89024',
    caustics: ['#DA3A2A', '#E09F38', '#2858DC', '#2CA882'],
    filmPrice: 56,
  },
  'ruyi-calyx': {
    id: 'ruyi-calyx',
    name: '柿蒂蓝白团寿',
    short: '蓝白团寿',
    pillShort: '团寿',
    tag: '清晖园实拍 · 素雅留白',
    museumOrigin: '顺德清晖园 · 蓝白团寿满洲窗',
    desc: '顺德清晖园实拍蓝白团寿如意满洲窗，大面积雾透白玻保留充足采光，四角点缀绛红与群青。',
    primaryColor: '#1B4E96',
    caustics: ['#D84862', '#2E5BF0', '#6DA2D8', '#D89024'],
    filmPrice: 46,
  },
  'ice-crack': {
    id: 'ice-crack',
    name: '磨砂三联海棠',
    short: '磨砂防窥',
    pillShort: '磨砂',
    tag: '卢家大屋实拍 · 92%高遮蔽',
    museumOrigin: '卢家大屋 · 磨砂白玻三联海棠窗',
    desc: '卢家大屋实拍大面积磨砂白玻嵌绛红群青边格，遮挡握手楼对视杂景的同时引入柔和漫射天光。',
    primaryColor: '#1E6B55',
    caustics: ['#A82C32', '#D89024', '#2446A8', '#1E6B55'],
    filmPrice: 42,
  },
};

export const STUDIO_PATTERN_LIST: StudioPatternSpec[] = [
  STUDIO_PATTERNS.begonia,
  STUDIO_PATTERNS.swastika,
  STUDIO_PATTERNS.octagon,
  STUDIO_PATTERNS['diamond-lattice'],
  STUDIO_PATTERNS.sunburst,
  STUDIO_PATTERNS['arch-transom'],
  STUDIO_PATTERNS['ruyi-calyx'],
  STUDIO_PATTERNS['ice-crack'],
];

export interface StudioRoomMeta {
  preset: WindowScenePreset;
  id: string;
  short: string;
  dims: string;
  orient: string;
}

// Order matched to ui.html: straight (城中村直窗), bay (卧室飘窗), tall (老楼高窗/临街窄窗)
export const STUDIO_ROOMS: StudioRoomMeta[] = [
  {
    preset: WINDOW_SCENE_PRESETS[1], // urban-village-flat
    id: 'urban-village-flat',
    short: '城中村直窗',
    dims: '110 × 135 cm',
    orient: '东南采光',
  },
  {
    preset: WINDOW_SCENE_PRESETS[0], // old-community-bay
    id: 'old-community-bay',
    short: '卧室飘窗',
    dims: '140 × 125 cm',
    orient: '正南满照',
  },
  {
    preset: WINDOW_SCENE_PRESETS[2], // street-narrow-nosill
    id: 'street-narrow-nosill',
    short: '老楼窄窗',
    dims: '85 × 150 cm',
    orient: '西向暮光',
  },
];

export const TIME_PRESETS = [
  { id: 'morning', val: 12, time: '08:40', label: '晨光微蓝', short: '晨光' },
  { id: 'afternoon', val: 45, time: '14:30', label: '西关午后', short: '午后' },
  { id: 'dusk', val: 72, time: '17:30', label: '岭南暮光', short: '暮色' },
  { id: 'night', val: 96, time: '21:00', label: '独居夜灯', short: '夜读' },
] as const;

export function getActiveTimePresetId(
  timeVal: number
): (typeof TIME_PRESETS)[number]['id'] {
  let nearest: (typeof TIME_PRESETS)[number] = TIME_PRESETS[0];
  let bestDist = Math.abs(timeVal - nearest.val);
  for (let i = 1; i < TIME_PRESETS.length; i++) {
    const d = Math.abs(timeVal - TIME_PRESETS[i].val);
    if (d < bestDist) {
      bestDist = d;
      nearest = TIME_PRESETS[i];
    }
  }
  return nearest.id;
}

/**
 * Converts continuous ui.html timeVal (0..100) into physical solar hour (8.0..18.0) + night flag.
 */
export function timeValToSolarParams(timeVal: number): {
  hour: number;
  isNightMode: boolean;
  label: string;
  clockText: string;
} {
  const clamped = Math.max(0, Math.min(100, Number(timeVal) || 0));
  if (clamped >= 85) {
    return {
      hour: 17.8,
      isNightMode: true,
      label: '21:00 独居夜灯 · 2700K',
      clockText: '21:00',
    };
  }

  // Map 0..84 smoothly to 08:00..18:00
  const hour = 8 + (clamped / 84) * 10;
  const wholeH = Math.floor(hour);
  const mins = Math.min(59, Math.round((hour - wholeH) * 60));
  const clockText = `${String(wholeH).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;

  if (clamped < 28) {
    return {
      hour,
      isNightMode: false,
      label: `${clockText} 晨光微蓝 · 5500K`,
      clockText,
    };
  }
  if (clamped < 60) {
    return {
      hour,
      isNightMode: false,
      label: `${clockText} 西关午后 · 5200K`,
      clockText,
    };
  }
  return {
    hour,
    isNightMode: false,
    label: `${clockText} 岭南暮光 · 3400K`,
    clockText,
  };
}

export const SCREEN_META: Record<
  AppScreenId,
  { idx: string; short: string; title: string; desc: string }
> = {
  home: {
    idx: '01 / 05',
    short: '发现',
    title: '首页 · 灵感画廊 (Discovery)',
    desc: '顶部满洲窗光影动态条随时间流转；横向「八大博物馆实拍广式彩窗图鉴」与极细分割线 Bento 真实租房改造案例呈现克制的岭南建筑感。',
  },
  capture: {
    idx: '02 / 05',
    short: '拍窗',
    title: 'AI 拍窗取景页 (Spatial Capture)',
    desc: '支持真实镜头全屏取景定格、相册上传与 3 类租房实景；三棱镜扫描自动检测窗洞透视四角与环境色温，支持指尖拖拽微调 3D 窗框贴合。',
  },
  tuner: {
    idx: '03 / 05',
    short: '定制',
    title: '预算与彩窗定制台 (Style & Budget)',
    desc: '建筑游标刻度尺滑块精准设定 ¥100–¥800 预算；8 款古建实拍满洲窗卡片实时预览，支持切换水波/清玻/磨砂光学肌理与四区琉璃换色。',
  },
  result: {
    idx: '04 / 05',
    short: '方案',
    title: '沉浸式轻改造结果页 (Hero Screen)',
    desc: '实景房间 3D 透视贴合双层真彩窗与无黑框彩色焦散光斑；拖动分割线对比改造前后，拨动时辰光谱观看光影流转，点击菱形锚点与抽屉管理清单。',
  },
  archive: {
    idx: '05 / 05',
    short: '一隅',
    title: '我的一隅 (Archive & Move-Out)',
    desc: '收藏已生成的实景窗边改造方案（含真实彩窗缩略图，点击一键重载至舞台）；内置「退房无损复原清单」与日夜画廊主题切换。',
  },
};

export function getPatternDefaultPalette(patternId: PatternId): Record<string, string> {
  const tmpl =
    PATTERN_TEMPLATES.find((p) => p.id === patternId) || PATTERN_TEMPLATES[0];
  return { ...tmpl.palettes['classic-contrast'] };
}
