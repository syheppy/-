import begoniaImg from '../assets/windows/begonia.jpg';
import begoniaWood from '../assets/windows/begonia_wood.webp';
import begoniaGlass from '../assets/windows/begonia_glass.webp';
import begoniaLuma from '../assets/windows/begonia_luma.webp';
import begoniaRegions from '../assets/windows/begonia_regions.png';

import octagonImg from '../assets/windows/octagon.jpg';
import octagonWood from '../assets/windows/octagon_wood.webp';
import octagonGlass from '../assets/windows/octagon_glass.webp';
import octagonLuma from '../assets/windows/octagon_luma.webp';
import octagonRegions from '../assets/windows/octagon_regions.png';

import diamondLatticeImg from '../assets/windows/diamond-lattice.jpg';
import diamondLatticeWood from '../assets/windows/diamond-lattice_wood.webp';
import diamondLatticeGlass from '../assets/windows/diamond-lattice_glass.webp';
import diamondLatticeLuma from '../assets/windows/diamond-lattice_luma.webp';
import diamondLatticeRegions from '../assets/windows/diamond-lattice_regions.png';

import archTransomImg from '../assets/windows/arch-transom.jpg';
import archTransomWood from '../assets/windows/arch-transom_wood.webp';
import archTransomGlass from '../assets/windows/arch-transom_glass.webp';
import archTransomLuma from '../assets/windows/arch-transom_luma.webp';
import archTransomRegions from '../assets/windows/arch-transom_regions.png';

import sunburstImg from '../assets/windows/sunburst.jpg';
import sunburstWood from '../assets/windows/sunburst_wood.webp';
import sunburstGlass from '../assets/windows/sunburst_glass.webp';
import sunburstLuma from '../assets/windows/sunburst_luma.webp';
import sunburstRegions from '../assets/windows/sunburst_regions.png';

import ruyiCalyxImg from '../assets/windows/ruyi-calyx.jpg';
import ruyiCalyxWood from '../assets/windows/ruyi-calyx_wood.webp';
import ruyiCalyxGlass from '../assets/windows/ruyi-calyx_glass.webp';
import ruyiCalyxLuma from '../assets/windows/ruyi-calyx_luma.webp';
import ruyiCalyxRegions from '../assets/windows/ruyi-calyx_regions.png';

import swastikaImg from '../assets/windows/swastika.jpg';
import swastikaWood from '../assets/windows/swastika_wood.webp';
import swastikaGlass from '../assets/windows/swastika_glass.webp';
import swastikaLuma from '../assets/windows/swastika_luma.webp';
import swastikaRegions from '../assets/windows/swastika_regions.png';

import iceCrackImg from '../assets/windows/ice-crack.jpg';
import iceCrackWood from '../assets/windows/ice-crack_wood.webp';
import iceCrackGlass from '../assets/windows/ice-crack_glass.webp';
import iceCrackLuma from '../assets/windows/ice-crack_luma.webp';
import iceCrackRegions from '../assets/windows/ice-crack_regions.png';

import {
  ColorStyle,
  GlassTexture,
  PatternId,
  QuadCorners,
  STAINED_GLASS_COLORS,
} from './yiyuLogic';

export type WindowAspectMode = 'single' | 'pair';

export interface RealWindowMeta {
  src: string;
  woodSrc: string;
  glassSrc: string;
  lumaSrc: string;
  regionsSrc: string;
  origin: string;
  shortOrigin: string;
  aspectMode: WindowAspectMode;
  canCropHalfOnNarrow: boolean;
  /** True pixel aspect ratio string (width / height) of the rectified museum window */
  naturalAspect: string;
  /** Authentic optical caustic colors [primary, secondary, accent, warm/neutral] */
  dominantColors: [string, string, string, string];
}

/**
 * Authentic perspective-rectified photographs of Cantonese Manchurian stained-glass windows
 * sourced from Wikimedia Commons (CC BY-SA):
 * - Macau Lou Kau Mansion (Xiguan mansion architecture)
 * - Guangzhou Panyu Yuyin Shanfang (Yu Yin Garden)
 * - Foshan Shunde Qinghui Garden
 *
 * Each window is decomposed into:
 * - woodSrc: opaque carved rosewood/teak frame, mullions, ironwork & etched filigree
 * - glassSrc: physically translucent stained-glass panes allowing exterior light & foliage through
 * - lumaSrc: achromatic hand-rolled cathedral glass patina for live custom recoloring
 * - regionsSrc: 4-region semantic glass pane segmentation map (R=center, G=petal, B=corner, A-RGB=border)
 */
export const REAL_WINDOW_ASSETS: Record<PatternId, RealWindowMeta> = {
  begonia: {
    src: begoniaImg,
    woodSrc: begoniaWood,
    glassSrc: begoniaGlass,
    lumaSrc: begoniaLuma,
    regionsSrc: begoniaRegions,
    origin: '卢家大屋 · 西关四色海棠满洲窗',
    shortOrigin: '西关满洲窗实拍',
    aspectMode: 'pair',
    canCropHalfOnNarrow: true,
    naturalAspect: '720 / 940',
    dominantColors: ['#C83830', '#E3A43B', '#2464C2', '#3B8A56'],
  },
  octagon: {
    src: octagonImg,
    woodSrc: octagonWood,
    glassSrc: octagonGlass,
    lumaSrc: octagonLuma,
    regionsSrc: octagonRegions,
    origin: '卢家大屋 · 清代蚀刻车花海棠彩窗',
    shortOrigin: '蚀刻车花彩窗实拍',
    aspectMode: 'single',
    canCropHalfOnNarrow: false,
    naturalAspect: '720 / 920',
    dominantColors: ['#B32B24', '#1F48B8', '#D19B2C', '#2B7A4B'],
  },
  'diamond-lattice': {
    src: diamondLatticeImg,
    woodSrc: diamondLatticeWood,
    glassSrc: diamondLatticeGlass,
    lumaSrc: diamondLatticeLuma,
    regionsSrc: diamondLatticeRegions,
    origin: '广州余荫山房 · 靛蓝菱花满洲窗',
    shortOrigin: '余荫山房实拍',
    aspectMode: 'single',
    canCropHalfOnNarrow: false,
    naturalAspect: '720 / 960',
    dominantColors: ['#29A8E8', '#1D4ED8', '#8BD9F7', '#F2EFE9'],
  },
  'arch-transom': {
    src: archTransomImg,
    woodSrc: archTransomWood,
    glassSrc: archTransomGlass,
    lumaSrc: archTransomLuma,
    regionsSrc: archTransomRegions,
    origin: '广州余荫山房 · 拱券七彩葵花窗',
    shortOrigin: '余荫山房拱券实拍',
    aspectMode: 'single',
    canCropHalfOnNarrow: false,
    naturalAspect: '680 / 940',
    dominantColors: ['#D95B26', '#E8B638', '#2260C8', '#2BA884'],
  },
  sunburst: {
    src: sunburstImg,
    woodSrc: sunburstWood,
    glassSrc: sunburstGlass,
    lumaSrc: sunburstLuma,
    regionsSrc: sunburstRegions,
    origin: '顺德清晖园 · 孔雀蓝琥珀锦格窗',
    shortOrigin: '清晖园孔雀蓝实拍',
    aspectMode: 'pair',
    canCropHalfOnNarrow: true,
    naturalAspect: '660 / 940',
    dominantColors: ['#D8A032', '#1C85A8', '#E6DFD2', '#266C85'],
  },
  'ruyi-calyx': {
    src: ruyiCalyxImg,
    woodSrc: ruyiCalyxWood,
    glassSrc: ruyiCalyxGlass,
    lumaSrc: ruyiCalyxLuma,
    regionsSrc: ruyiCalyxRegions,
    origin: '顺德清晖园 · 蓝白团寿满洲窗',
    shortOrigin: '清晖园团寿实拍',
    aspectMode: 'single',
    canCropHalfOnNarrow: false,
    naturalAspect: '680 / 820',
    dominantColors: ['#C83B52', '#2656E8', '#E8EEF5', '#F4EFE6'],
  },
  swastika: {
    src: swastikaImg,
    woodSrc: swastikaWood,
    glassSrc: swastikaGlass,
    lumaSrc: swastikaLuma,
    regionsSrc: swastikaRegions,
    origin: '顺德清晖园 · 万字拐子题诗彩窗',
    shortOrigin: '清晖园题诗实拍',
    aspectMode: 'single',
    canCropHalfOnNarrow: false,
    naturalAspect: '740 / 960',
    dominantColors: ['#2252A8', '#D69E32', '#287A52', '#EEF2F5'],
  },
  'ice-crack': {
    src: iceCrackImg,
    woodSrc: iceCrackWood,
    glassSrc: iceCrackGlass,
    lumaSrc: iceCrackLuma,
    regionsSrc: iceCrackRegions,
    origin: '卢家大屋 · 磨砂白玻三联海棠窗',
    shortOrigin: '磨砂海棠实拍',
    aspectMode: 'pair',
    canCropHalfOnNarrow: true,
    naturalAspect: '700 / 940',
    dominantColors: ['#A82C32', '#E8D9BE', '#2446A8', '#F2EBE0'],
  },
};

export function getColorStyleCssFilter(style: ColorStyle): string {
  switch (style) {
    case 'modern-muted':
      return 'saturate(0.58) brightness(1.08) contrast(0.95)';
    case 'frosted-clear':
      return 'saturate(0.28) brightness(1.22) contrast(0.90)';
    case 'classic-contrast':
    default:
      return 'saturate(1.12) brightness(1.06) contrast(1.04)';
  }
}

export interface WindowSashLayout {
  paneCols: 1 | 2;
  cropHalfSingleSash: boolean;
}

/**
 * Aspect-ratio-aware sash adaptation (Task P1-3) using true pixel dimensions:
 * - Wide openings (ratio > 1.05) with 'single' sashes render as a classic paired double-sash (2 cols).
 * - Wide or standard openings with 'pair' sashes render 1 full authentic double-sash.
 * - Tall narrow vertical openings (ratio < 0.56) with double-sash 'pair' photos zoom cleanly to 1 full sash.
 */
export function resolveWindowSashLayout(
  meta: RealWindowMeta,
  winWidthPx: number,
  winHeightPx: number,
  corners?: QuadCorners
): WindowSashLayout {
  const ratio = winWidthPx / Math.max(1, winHeightPx);
  // Do not crop half on perspective-foreshortened side-wall windows (e.g. urban-village-flat where top rail slopes strongly)
  const isPerspectiveSideWall = corners
    ? Math.abs(corners.tr.y - corners.tl.y) >= 6 || Math.abs(corners.br.y - corners.bl.y) >= 6
    : false;

  if (meta.aspectMode === 'single') {
    return {
      paneCols: ratio > 1.05 ? 2 : 1,
      cropHalfSingleSash: false,
    };
  }
  return {
    paneCols: 1,
    cropHalfSingleSash:
      meta.canCropHalfOnNarrow && !isPerspectiveSideWall && ratio < 0.56,
  };
}

function hexToRgbUnit(hex: string): [number, number, number] {
  const clean = (hex || '#E09F3E').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [0.88, 0.62, 0.24];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function getColorOpticalAlpha(
  hex: string,
  glassTexture: GlassTexture,
  mode: 'window' | 'specimen'
): number {
  const swatch = STAINED_GLASS_COLORS.find(
    (s) => s.hex.toLowerCase() === (hex || '').toLowerCase()
  );
  // Higher transmittance (e.g. frosted milk 0.92) -> lower optical alpha so sky & trees pass through!
  const trans = swatch ? swatch.transmittance : 0.72;
  const baseWindow = Math.max(0.32, Math.min(0.78, 1.18 - trans * 0.88));
  const textureBoost =
    glassTexture === 'frosted-matte' ? 0.08 : glassTexture === 'crystal' ? -0.07 : 0;
  const specimenBoost = mode === 'specimen' ? 0.14 : 0;
  return Math.max(0.26, Math.min(0.92, baseWindow + textureBoost + specimenBoost));
}

/**
 * Generates an exact 4x5 SVG <feColorMatrix> mapping our 4-region semantic PNG
 * (R=center, G=petal, B=corner, A-R-G-B=border) to real-time custom stained-glass colors
 * with physically accurate per-color translucency.
 */
export function buildRegionRecolorMatrix(
  regionColors: Record<string, string>,
  glassTexture: GlassTexture,
  mode: 'window' | 'specimen' = 'window'
): string {
  const c1 = regionColors.center || '#B8332A';
  const c2 = regionColors.petal || '#E09F3E';
  const c3 = regionColors.corner || '#1D4E89';
  const c4 = regionColors.border || '#F2EFE9';

  const [r1, g1, b1] = hexToRgbUnit(c1);
  const [r2, g2, b2] = hexToRgbUnit(c2);
  const [r3, g3, b3] = hexToRgbUnit(c3);
  const [r4, g4, b4] = hexToRgbUnit(c4);

  const a1 = getColorOpticalAlpha(c1, glassTexture, mode);
  const a2 = getColorOpticalAlpha(c2, glassTexture, mode);
  const a3 = getColorOpticalAlpha(c3, glassTexture, mode);
  const a4 = getColorOpticalAlpha(c4, glassTexture, mode);

  const f = (v: number) => Number(v.toFixed(4));

  return [
    f(r1 - r4), f(r2 - r4), f(r3 - r4), f(r4), 0,
    f(g1 - g4), f(g2 - g4), f(g3 - g4), f(g4), 0,
    f(b1 - b4), f(b2 - b4), f(b3 - b4), f(b4), 0,
    f(a1 - a4), f(a2 - a4), f(a3 - a4), f(a4), 0,
  ].join(' ');
}

/**
 * Builds an SVG <feColorMatrix> that highlights a single selected region softly
 * in the DIY Workshop so users immediately see which real panes belong to each zone.
 */
export function buildRegionHighlightMatrix(selectedRegion: string): string {
  // Output subtle warm white sheen (alpha 0.24) ONLY on the selected region
  const r = selectedRegion === 'center' ? 1 : 0;
  const g = selectedRegion === 'petal' ? 1 : 0;
  const b = selectedRegion === 'corner' ? 1 : 0;
  const isBorder = selectedRegion === 'border';
  if (isBorder) {
    return [
      0, 0, 0, 1, 0,
      0, 0, 0, 0.98, 0,
      0, 0, 0, 0.9, 0,
      -0.28, -0.28, -0.28, 0.28, 0,
    ].join(' ');
  }
  return [
    0, 0, 0, 1, 0,
    0, 0, 0, 0.98, 0,
    0, 0, 0, 0.9, 0,
    r * 0.28, g * 0.28, b * 0.28, 0, 0,
  ].join(' ');
}
