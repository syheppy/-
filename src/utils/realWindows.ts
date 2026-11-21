import begoniaImg from '../assets/windows/begonia.jpg';
import octagonImg from '../assets/windows/octagon.jpg';
import diamondLatticeImg from '../assets/windows/diamond-lattice.jpg';
import archTransomImg from '../assets/windows/arch-transom.jpg';
import sunburstImg from '../assets/windows/sunburst.jpg';
import ruyiCalyxImg from '../assets/windows/ruyi-calyx.jpg';
import swastikaImg from '../assets/windows/swastika.jpg';
import iceCrackImg from '../assets/windows/ice-crack.jpg';
import { ColorStyle, PatternId } from './yiyuLogic';

export interface RealWindowMeta {
  src: string;
  origin: string;
  shortOrigin: string;
}

/**
 * Authentic perspective-rectified photographs of Cantonese Manchurian stained-glass windows
 * sourced from Wikimedia Commons (CC BY-SA):
 * - Macau Lou Kau Mansion (Xiguan mansion architecture)
 * - Guangzhou Panyu Yuyin Shanfang (Yu Yin Garden)
 * - Foshan Shunde Qinghui Garden
 */
export const REAL_WINDOW_ASSETS: Record<PatternId, RealWindowMeta> = {
  begonia: {
    src: begoniaImg,
    origin: '卢家大屋 · 西关四色海棠满洲窗',
    shortOrigin: '西关满洲窗实拍',
  },
  octagon: {
    src: octagonImg,
    origin: '卢家大屋 · 清代蚀刻车花海棠彩窗',
    shortOrigin: '蚀刻车花彩窗实拍',
  },
  'diamond-lattice': {
    src: diamondLatticeImg,
    origin: '广州余荫山房 · 靛蓝菱花满洲窗',
    shortOrigin: '余荫山房实拍',
  },
  'arch-transom': {
    src: archTransomImg,
    origin: '广州余荫山房 · 拱券葵花彩玻窗',
    shortOrigin: '余荫山房拱券实拍',
  },
  sunburst: {
    src: sunburstImg,
    origin: '广州余荫山房 · 八瓣七彩葵花窗',
    shortOrigin: '余荫山房花窗实拍',
  },
  'ruyi-calyx': {
    src: ruyiCalyxImg,
    origin: '顺德清晖园 · 蓝白团寿满洲窗',
    shortOrigin: '清晖园实拍',
  },
  swastika: {
    src: swastikaImg,
    origin: '卢家大屋 · 铁花卷草蓝玻满洲窗',
    shortOrigin: '铁花蓝玻实拍',
  },
  'ice-crack': {
    src: iceCrackImg,
    origin: '卢家大屋 · 磨砂白玻三联海棠窗',
    shortOrigin: '磨砂海棠实拍',
  },
};

export function getColorStyleCssFilter(style: ColorStyle): string {
  switch (style) {
    case 'modern-muted':
      return 'saturate(0.62) brightness(1.08) contrast(0.96)';
    case 'frosted-clear':
      return 'saturate(0.32) brightness(1.18) contrast(0.92)';
    case 'classic-contrast':
    default:
      return 'saturate(1.08) brightness(1.04) contrast(1.04)';
  }
}
