import React, { useEffect, useRef, useState } from 'react';
import {
  ColorStyle,
  GlassTexture,
  PATTERN_TEMPLATES,
  PatternId,
  STAINED_GLASS_COLORS,
  calculateDIYCuttingSpecs,
} from '../../utils/yiyuLogic';
import {
  AppScreenId,
  STUDIO_PATTERNS,
  STUDIO_PATTERN_LIST,
  UiTheme,
  timeValToSolarParams,
} from '../../utils/yiyuStudioCatalog';
import { RealWindowSpecimen } from '../RealWindowSpecimen';
import { SlidingNumber } from '../ui/AtelierPrimitives';
import { BottomPillNav } from './BottomPillNav';
import { StudioBudgetItem } from './HeroResultScreen';

export interface AtmospherePoint {
  /** 0 = 通透引光 (Open Daylight View) -> 1 = 雾隐防窥 (High Privacy Diffusion) */
  privacy: number;
  /** 0 = 晴昼清朗 (Crisp Morning/Noon) -> 1 = 夜阑暖灯 (Warm Dusk/Night Sanctuary) */
  warmth: number;
}

export interface StyleBudgetTunerScreenProps {
  theme: UiTheme;
  budget: number;
  patternId: PatternId;
  glassTexture: GlassTexture;
  regionColors: Record<string, string>;
  useCustomColors: boolean;
  atmosphere: AtmospherePoint;
  dimensionsCm: { width: number; height: number };
  paneGrid: { cols: number; rows: number };
  customWish: string;
  previewItems: StudioBudgetItem[];
  onChangeBudget: (val: number) => void;
  onSelectPattern: (patId: PatternId) => void;
  onChangeGlassTexture: (tex: GlassTexture) => void;
  onChangeRegionColors: (
    colors: Record<string, string>,
    useCustom: boolean
  ) => void;
  onChangeAtmosphere: (next: AtmospherePoint) => void;
  onChangeDimensionsCm: (dims: { width: number; height: number }) => void;
  onChangePaneGrid: (grid: { cols: number; rows: number }) => void;
  onChangeCustomWish: (wish: string) => void;
  onCopyCuttingSpecs: (specText: string) => void;
  onGenerateScheme: () => void;
  onOpenCompare: () => void;
  onNavigate: (screen: AppScreenId) => void;
}

const OPTICAL_LOUPES: {
  id: GlassTexture;
  label: string;
  transmittance: string;
}[] = [
  { id: 'crystal', label: '清透琉璃', transmittance: '透光 88%' },
  { id: 'water-ripple', label: '水波压花', transmittance: '折光 76%' },
  { id: 'frosted-matte', label: '雾面磨砂', transmittance: '遮蔽 92%' },
];

const PANE_PRESETS: { cols: number; rows: number; label: string }[] = [
  { cols: 1, rows: 1, label: '1×1' },
  { cols: 2, rows: 1, label: '2×1' },
  { cols: 2, rows: 2, label: '2×2' },
  { cols: 3, rows: 2, label: '3×2' },
];

const MOOD_PALETTES: {
  id: ColorStyle;
  label: string;
  colors: [string, string, string];
}[] = [
  { id: 'classic-contrast', label: '西关浓彩', colors: ['#B8332A', '#E09F3E', '#1D4E89'] },
  { id: 'modern-muted', label: '现代侘寂', colors: ['#D48C84', '#E6C280', '#7A9A95'] },
  { id: 'frosted-clear', label: '雾透留白', colors: ['#F2EFE9', '#DCE8E3', '#E6C280'] },
];

function computeAtmosphereTelemetry(pt: AtmospherePoint): {
  clockText: string;
  kelvin: number;
  privacyPct: number;
  activeQuadrant: 'tl' | 'tr' | 'bl' | 'br';
  summary: string;
} {
  const timeVal = Math.round(10 + pt.warmth * 86);
  const solar = timeValToSolarParams(timeVal);
  const privacyPct = Math.round(52 + pt.privacy * 44);

  let kelvin = 5100;
  if (pt.warmth > 0.78) kelvin = 2700;
  else if (pt.warmth > 0.5) kelvin = Math.round(4500 - ((pt.warmth - 0.5) / 0.28) * 1200);
  else kelvin = Math.round(5600 - (pt.warmth / 0.5) * 900);

  const isBottom = pt.warmth >= 0.5;
  const isRight = pt.privacy >= 0.5;
  const activeQuadrant =
    !isBottom && !isRight
      ? 'tl'
      : !isBottom && isRight
      ? 'tr'
      : isBottom && !isRight
      ? 'bl'
      : 'br';

  const quadMap = {
    tl: '晨读清窗',
    tr: '晴昼隐逸',
    bl: '斜阳茶席',
    br: '夜阑微醺',
  };

  return {
    clockText: solar.clockText,
    kelvin,
    privacyPct,
    activeQuadrant,
    summary: quadMap[activeQuadrant],
  };
}

/**
 * Adaptive Day/Night Architectural SVG Cutting Blueprint
 */
const AdaptiveCuttingBlueprint: React.FC<{
  widthCm: number;
  heightCm: number;
  paneCols: number;
  paneRows: number;
  singlePaneWidthCm: number;
  singlePaneHeightCm: number;
  rollWidthCm: number;
  rollLengthCm: number;
  accentHex: string;
  onCopy: () => void;
}> = ({
  widthCm,
  heightCm,
  paneCols,
  paneRows,
  singlePaneWidthCm,
  singlePaneHeightCm,
  rollWidthCm,
  rollLengthCm,
  accentHex,
  onCopy,
}) => {
  const [copied, setCopied] = useState(false);
  const safeW = Math.max(20, widthCm);
  const safeH = Math.max(20, heightCm);
  const ratio = Math.max(0.55, Math.min(2.0, safeW / safeH));

  const maxBoxW = 210;
  const maxBoxH = 104;
  let boxW = maxBoxW;
  let boxH = boxW / ratio;
  if (boxH > maxBoxH) {
    boxH = maxBoxH;
    boxW = boxH * ratio;
  }
  const ox = (320 - boxW) / 2;
  const oy = (164 - boxH) / 2 + 4;
  const cellW = boxW / Math.max(1, paneCols);
  const cellH = boxH / Math.max(1, paneRows);

  return (
    <div className="mt-3.5 rounded-[18px] surface-bg hairline p-3.5 screen-fade">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-medium ink-text">
          建筑裁切算料蓝图（已扣 4mm 收边缝）
        </span>
        <button
          type="button"
          onClick={() => {
            onCopy();
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
          className="text-[11px] font-medium cursor-pointer"
          style={{ color: 'var(--cobalt)' }}
        >
          {copied ? '✓ 已复制参数' : '复制给印厂'}
        </button>
      </div>

      <svg
        viewBox="0 0 320 164"
        className="w-full h-[142px]"
        role="img"
        aria-label={`窗贴裁切蓝图 ${widthCm}×${heightCm}cm，${paneCols}列×${paneRows}行`}
      >
        {/* Top Dimension Line */}
        <line
          x1={ox}
          y1={oy - 12}
          x2={ox + boxW}
          y2={oy - 12}
          stroke="var(--ink-muted)"
          strokeWidth="0.7"
        />
        <line
          x1={ox}
          y1={oy - 16}
          x2={ox}
          y2={oy - 8}
          stroke="var(--ink-muted)"
          strokeWidth="0.7"
        />
        <line
          x1={ox + boxW}
          y1={oy - 16}
          x2={ox + boxW}
          y2={oy - 8}
          stroke="var(--ink-muted)"
          strokeWidth="0.7"
        />
        <text
          x={ox + boxW / 2}
          y={oy - 16}
          textAnchor="middle"
          fill="var(--ink-primary)"
          fontSize="9.5"
          fontFamily="Inter, monospace"
        >
          总宽 {widthCm} cm
        </text>

        {/* Left Dimension Line */}
        <line
          x1={ox - 12}
          y1={oy}
          x2={ox - 12}
          y2={oy + boxH}
          stroke="var(--ink-muted)"
          strokeWidth="0.7"
        />
        <line
          x1={ox - 16}
          y1={oy}
          x2={ox - 8}
          y2={oy}
          stroke="var(--ink-muted)"
          strokeWidth="0.7"
        />
        <line
          x1={ox - 16}
          y1={oy + boxH}
          x2={ox - 8}
          y2={oy + boxH}
          stroke="var(--ink-muted)"
          strokeWidth="0.7"
        />
        <text
          x={ox - 18}
          y={oy + boxH / 2}
          textAnchor="middle"
          fill="var(--ink-primary)"
          fontSize="9.5"
          fontFamily="Inter, monospace"
          transform={`rotate(-90 ${ox - 18} ${oy + boxH / 2})`}
        >
          总高 {heightCm} cm
        </text>

        {/* Outer Frame */}
        <rect
          x={ox}
          y={oy}
          width={boxW}
          height={boxH}
          rx="2"
          fill="none"
          stroke="var(--ink-primary)"
          strokeOpacity="0.5"
          strokeWidth="1.1"
        />

        {/* Cut Panes */}
        {Array.from({ length: paneRows }).map((_, r) =>
          Array.from({ length: paneCols }).map((__, c) => {
            const px = ox + c * cellW + 2.5;
            const py = oy + r * cellH + 2.5;
            const pw = Math.max(4, cellW - 5);
            const ph = Math.max(4, cellH - 5);
            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={px}
                  y={py}
                  width={pw}
                  height={ph}
                  fill={accentHex}
                  fillOpacity="0.11"
                  stroke={accentHex}
                  strokeOpacity="0.65"
                  strokeWidth="0.8"
                  strokeDasharray="3 2"
                />
                {r === 0 && c === 0 && pw > 42 && ph > 20 && (
                  <text
                    x={px + pw / 2}
                    y={py + ph / 2 + 3}
                    textAnchor="middle"
                    fill="var(--ink-primary)"
                    fontSize="8.5"
                    fontFamily="Inter, monospace"
                  >
                    {singlePaneWidthCm}×{singlePaneHeightCm}
                  </text>
                )}
              </g>
            );
          })
        )}

        <text
          x="160"
          y={oy + boxH + 17}
          textAnchor="middle"
          fill="var(--ink-muted)"
          fontSize="8.5"
          fontFamily="Inter, sans-serif"
        >
          单幅净切 {singlePaneWidthCm}×{singlePaneHeightCm}cm · 建议 {rollWidthCm}cm 宽卷材 × {rollLengthCm}cm
        </text>
      </svg>
    </div>
  );
};

export const StyleBudgetTunerScreen: React.FC<StyleBudgetTunerScreenProps> = ({
  theme,
  budget,
  patternId,
  glassTexture,
  regionColors,
  useCustomColors,
  atmosphere,
  dimensionsCm,
  paneGrid,
  customWish,
  onChangeBudget,
  onSelectPattern,
  onChangeGlassTexture,
  onChangeRegionColors,
  onChangeAtmosphere,
  onChangeDimensionsCm,
  onChangePaneGrid,
  onChangeCustomWish,
  onCopyCuttingSpecs,
  onGenerateScheme,
  onOpenCompare,
  onNavigate,
}) => {
  const padRef = useRef<HTMLDivElement>(null);
  const colorWheelRef = useRef<HTMLInputElement>(null);

  const [isDraggingPad, setIsDraggingPad] = useState(false);
  const [activeRegion, setActiveRegion] = useState<
    'center' | 'petal' | 'corner' | 'border'
  >('center');
  const [flashRegion, setFlashRegion] = useState<string | null>(null);
  const [workbenchView, setWorkbenchView] = useState<'single' | 'grid'>('single');
  const [blueprintOpen, setBlueprintOpen] = useState(false);
  const [colorHistory, setColorHistory] = useState<
    { colors: Record<string, string>; custom: boolean }[]
  >([]);

  useEffect(() => {
    if (!flashRegion) return;
    const t = setTimeout(() => setFlashRegion(null), 650);
    return () => clearTimeout(t);
  }, [flashRegion]);

  const currentTemplate =
    PATTERN_TEMPLATES.find((p) => p.id === patternId) || PATTERN_TEMPLATES[0];
  const activePatternSpec = STUDIO_PATTERNS[patternId];
  const activeRegionMeta =
    currentTemplate.regions.find((r) => r.role === activeRegion) ||
    currentTemplate.regions[0];

  const cuttingSpecs = calculateDIYCuttingSpecs(
    dimensionsCm.width,
    dimensionsCm.height,
    paneGrid.cols,
    paneGrid.rows,
    patternId
  );

  const activePrimaryHex = useCustomColors
    ? regionColors[activeRegion] || activePatternSpec.primaryColor
    : activePatternSpec.caustics[0];
  const activeSecondaryHex = useCustomColors
    ? regionColors.petal || activePatternSpec.caustics[1]
    : activePatternSpec.caustics[1];

  const telemetry = computeAtmosphereTelemetry(atmosphere);

  const pushColorState = (
    nextColors: Record<string, string>,
    nextCustom: boolean
  ) => {
    setColorHistory((prev) => [
      ...prev.slice(-12),
      { colors: { ...regionColors }, custom: useCustomColors },
    ]);
    onChangeRegionColors(nextColors, nextCustom);
  };

  const handleUndoColor = () => {
    if (colorHistory.length === 0) return;
    const previous = colorHistory[colorHistory.length - 1];
    setColorHistory((prev) => prev.slice(0, -1));
    onChangeRegionColors(previous.colors, previous.custom);
  };

  const handlePickColor = (hex: string) => {
    setFlashRegion(activeRegion);
    pushColorState(
      {
        ...regionColors,
        [activeRegion]: hex,
      },
      true
    );
  };

  const handleApplyMoodPalette = (style: ColorStyle) => {
    setFlashRegion('center');
    pushColorState({ ...currentTemplate.palettes[style] }, true);
  };

  const handleResetOriginal = () => {
    pushColorState(
      { ...currentTemplate.palettes['classic-contrast'] },
      false
    );
  };

  const handleSelectZone = (zone: 'center' | 'petal' | 'corner' | 'border') => {
    setActiveRegion(zone);
    setFlashRegion(zone);
    setWorkbenchView('single');
  };

  const handleSelectPanePreset = (cols: number, rows: number) => {
    onChangePaneGrid({ cols, rows });
    setWorkbenchView(cols * rows > 1 ? 'grid' : 'single');
  };

  const updatePadFromPointer = (clientX: number, clientY: number) => {
    if (!padRef.current) return;
    const rect = padRef.current.getBoundingClientRect();
    const x = Math.max(
      0,
      Math.min(1, (clientX - rect.left) / Math.max(1, rect.width))
    );
    const y = Math.max(
      0,
      Math.min(1, (clientY - rect.top) / Math.max(1, rect.height))
    );
    onChangeAtmosphere({
      privacy: Number(x.toFixed(3)),
      warmth: Number(y.toFixed(3)),
    });
  };

  // Dynamic sky & horizon gradient for the Optical Horizon Field
  const isDarkTheme = theme === 'night';
  const horizonSkyGradient = isDarkTheme
    ? 'linear-gradient(180deg, #1B2A3E 0%, #262522 46%, #33251B 74%, #13141C 100%)'
    : 'linear-gradient(180deg, #D5E4F1 0%, #F1EAE0 46%, #E8CBA8 78%, #252A3A 100%)';

  const puckLightColor =
    atmosphere.warmth > 0.72
      ? '#E5A035'
      : atmosphere.warmth < 0.3
      ? '#4E84C4'
      : activePrimaryHex;

  // Continuous ambient light-table wall backdrop reflecting live warmth
  const stageAmbientBg =
    atmosphere.warmth > 0.74
      ? 'radial-gradient(ellipse 90% 85% at 50% 60%, #2B2A3D 0%, #191B26 62%, #11131A 100%)'
      : atmosphere.warmth > 0.48
      ? 'radial-gradient(ellipse 92% 88% at 50% 34%, #FBF0DC 0%, #E7CDA8 62%, #CFAF88 100%)'
      : atmosphere.warmth < 0.24
      ? 'radial-gradient(ellipse 92% 88% at 50% 30%, #EEF6FC 0%, #D5E3EE 62%, #BACBD9 100%)'
      : isDarkTheme
      ? 'radial-gradient(ellipse 85% 80% at 50% 45%, #272B36 0%, #171920 68%, #111216 100%)'
      : 'radial-gradient(ellipse 90% 85% at 50% 35%, #FFFDF8 0%, #EFE8DA 62%, #D7CEBC 100%)';

  return (
    <div className="w-full min-h-[100dvh] surface-bg ink-text flex flex-col relative screen-fade">
      {/* =========================================================
          STICKY LIVE BACKLIT STAINED-GLASS STAGE
          Always stays in view while tuning glass, light, privacy & grid
      ========================================================== */}
      <div className="sticky top-0 z-30 surface-bg hairline-b px-5 pt-6 pb-3.5">
        <header className="flex items-center justify-between mb-3.5">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h1 className="serif-title text-[21px] font-semibold ink-text shrink-0">
              造物定制
            </h1>
            <span className="text-[12px] muted-text truncate">
              {activePatternSpec.name}
            </span>
          </div>

          <div className="flex items-center gap-3.5 shrink-0">
            {colorHistory.length > 0 && (
              <button
                type="button"
                onClick={handleUndoColor}
                className="text-[11px] muted-text hover:ink-text transition cursor-pointer"
              >
                撤销
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                setWorkbenchView((v) => (v === 'single' ? 'grid' : 'single'))
              }
              className="text-[11px] font-medium ink-text/80 hover:ink-text transition cursor-pointer"
            >
              {workbenchView === 'single' ? '实拼' : '单扇'}
            </button>
            <button
              type="button"
              onClick={onOpenCompare}
              className="text-[11px] font-medium muted-text hover:ink-text transition cursor-pointer"
            >
              对比
            </button>
          </div>
        </header>

        {/* Live Reactive Backlit Museum Stained-Glass Light-Table */}
        <div className="relative h-[196px] w-full rounded-[20px] overflow-hidden hairline flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 transition-all duration-300"
            style={{ background: stageAmbientBg }}
          />

          {/* Projected Soft Colored Caustic Spill on Light-Table Floor */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 w-[70%] h-12 rounded-full blur-2xl transition-all duration-300"
            style={{
              background: `linear-gradient(90deg, ${activePrimaryHex}, ${activeSecondaryHex})`,
              opacity:
                atmosphere.warmth > 0.78
                  ? 0.28
                  : 0.44 - atmosphere.privacy * 0.24,
            }}
          />

          {workbenchView === 'single' ? (
            <div className="relative h-[172px] aspect-[3/3.6] rounded-[6px] overflow-hidden shadow-[0_14px_32px_rgba(0,0,0,0.28)] transition-all duration-300">
              <RealWindowSpecimen
                patternId={patternId}
                glassTexture={glassTexture}
                regionColors={regionColors}
                useCustomColors={useCustomColors}
                isNight={atmosphere.warmth > 0.78}
                warmth={atmosphere.warmth}
                privacy={atmosphere.privacy}
                doubleLeafForSingle={false}
                highlightRegion={
                  flashRegion || (useCustomColors ? activeRegion : null)
                }
                interactive={true}
                onSelectRegion={handleSelectZone}
              />
            </div>
          ) : (
            /* Live Multi-Pane Tiled Grid Preview responding to paneGrid & dimensionsCm */
            <div
              style={{
                aspectRatio: `${Math.max(
                  0.68,
                  Math.min(
                    1.68,
                    dimensionsCm.width / Math.max(1, dimensionsCm.height)
                  )
                )}`,
                gridTemplateColumns: `repeat(${paneGrid.cols}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${paneGrid.rows}, minmax(0, 1fr))`,
              }}
              className="relative h-[168px] max-w-[86%] p-[4px] bg-[#2D1D14] rounded-[6px] shadow-[0_14px_32px_rgba(0,0,0,0.32)] grid gap-[3px] transition-all duration-300"
            >
              {Array.from({ length: paneGrid.cols * paneGrid.rows }).map(
                (_, idx) => (
                  <div
                    key={idx}
                    className="w-full h-full overflow-hidden rounded-[2px]"
                  >
                    <RealWindowSpecimen
                      patternId={patternId}
                      glassTexture={glassTexture}
                      regionColors={regionColors}
                      useCustomColors={useCustomColors}
                      isNight={atmosphere.warmth > 0.78}
                      warmth={atmosphere.warmth}
                      privacy={atmosphere.privacy}
                      doubleLeafForSingle={false}
                    />
                  </div>
                )
              )}
            </div>
          )}

          {useCustomColors && (
            <button
              type="button"
              onClick={handleResetOriginal}
              className="absolute top-2.5 right-2.5 fluted-glass-dark px-2.5 py-1 rounded-full text-[10px] text-white/90 hover:text-white cursor-pointer"
            >
              原色
            </button>
          )}
        </div>
      </div>

      {/* =========================================================
          SCROLLABLE SERENE TUNING CONTROLS
      ========================================================== */}
      <div className="flex-1 px-5 pt-6 pb-32 space-y-10">
        {/* 1. Palette & 8-Window Architectural Elevation Strip */}
        <section>
          {/* 4-Zone Miniature Indicator Dots */}
          <div className="px-1 flex items-center justify-between">
            {currentTemplate.regions.map((reg) => {
              const isSel = activeRegion === reg.role;
              const dotColor = useCustomColors
                ? regionColors[reg.role] || activePatternSpec.primaryColor
                : currentTemplate.palettes['classic-contrast'][reg.role];
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => handleSelectZone(reg.role)}
                  className="flex items-center gap-1.5 py-1 cursor-pointer group"
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full transition-transform ${
                      isSel
                        ? 'ring-2 ring-[var(--ink-primary)] ring-offset-2 ring-offset-[var(--bg-surface)] scale-110'
                        : 'opacity-70 group-hover:opacity-100'
                    }`}
                    style={{ background: dotColor }}
                  />
                  <span
                    className={`text-[11px] transition ${
                      isSel ? 'ink-text font-medium' : 'muted-text'
                    }`}
                  >
                    {reg.label.slice(0, 2)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Circular Jewel Cabochon Rail + 3 Mood Medallions + 360° Color Wheel */}
          <div className="mt-3 pt-3 hairline-t px-0.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleResetOriginal}
              title="博物馆原色"
              aria-label="恢复博物馆原色"
              className={`w-6 h-6 rounded-full shrink-0 relative flex items-center justify-center transition cursor-pointer ${
                !useCustomColors
                  ? 'ring-2 ring-[var(--ink-primary)] ring-offset-2 ring-offset-[var(--bg-surface)] scale-105'
                  : 'opacity-70 hover:opacity-100'
              }`}
              style={{
                background:
                  'linear-gradient(135deg, #AD2E28 0%, #AD2E28 50%, #1B4E96 50%, #1B4E96 100%)',
              }}
            >
              <span className="w-2 h-2 rounded-full bg-[#F6F5F0]" />
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              {MOOD_PALETTES.map((mp) => (
                <button
                  key={mp.id}
                  type="button"
                  title={mp.label}
                  aria-label={mp.label}
                  onClick={() => handleApplyMoodPalette(mp.id)}
                  className="w-5 h-5 rounded-full shrink-0 hover:scale-110 transition cursor-pointer border border-black/15"
                  style={{
                    background: `conic-gradient(${mp.colors[0]} 0deg 120deg, ${mp.colors[1]} 120deg 240deg, ${mp.colors[2]} 240deg 360deg)`,
                  }}
                />
              ))}
            </div>

            <div className="h-3.5 w-[0.5px] bg-[var(--border-strong)] shrink-0" />

            <div className="flex-1 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar py-1 px-0.5">
              {STAINED_GLASS_COLORS.slice(0, 7).map((sw) => {
                const selected =
                  useCustomColors &&
                  (regionColors[activeRegion] || '').toLowerCase() ===
                    sw.hex.toLowerCase();
                return (
                  <button
                    key={sw.id}
                    type="button"
                    title={`${activeRegionMeta.label} · ${sw.name}`}
                    aria-label={sw.name}
                    onClick={() => handlePickColor(sw.hex)}
                    style={{ backgroundColor: sw.hex }}
                    className={`w-[22px] h-[22px] rounded-full shrink-0 glass-chip transition cursor-pointer ${
                      selected
                        ? 'ring-2 ring-[var(--ink-primary)] ring-offset-2 ring-offset-[var(--bg-surface)] scale-110'
                        : 'opacity-85 hover:opacity-100 hover:scale-105'
                    }`}
                  />
                );
              })}
            </div>

            <div className="relative shrink-0">
              <input
                ref={colorWheelRef}
                type="color"
                value={regionColors[activeRegion] || '#B8332A'}
                aria-label="自由调色"
                onChange={(e) => handlePickColor(e.target.value)}
                className="sr-only"
              />
              <button
                type="button"
                title="自由调色"
                onClick={() => colorWheelRef.current?.click()}
                className="w-6 h-6 rounded-full flex items-center justify-center shadow-sm hover:scale-110 transition cursor-pointer border border-white/40"
                style={{
                  background:
                    'conic-gradient(from 90deg, #C83830, #E3A43B, #2B8A6E, #1F56B8, #8E6BB8, #C83830)',
                }}
              >
                <span className="w-2 h-2 rounded-full surface-bg" />
              </button>
            </div>
          </div>

          {/* 8-Window Horizontal Architectural Elevation Strip */}
          <div className="mt-4 pt-4 hairline-t flex items-center gap-3 overflow-x-auto no-scrollbar">
            {STUDIO_PATTERN_LIST.map((p) => {
              const sel = patternId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectPattern(p.id)}
                  className="shrink-0 flex flex-col items-center gap-1.5 group cursor-pointer"
                >
                  <div
                    style={
                      sel
                        ? {
                            borderColor: p.primaryColor,
                            boxShadow: `0 6px 16px -6px ${p.primaryColor}66`,
                          }
                        : undefined
                    }
                    className={`w-[70px] h-[52px] rounded-[10px] overflow-hidden transition-all ${
                      sel
                        ? 'border-[1.5px] scale-[1.03]'
                        : 'hairline opacity-70 group-hover:opacity-100'
                    }`}
                  >
                    <RealWindowSpecimen
                      patternId={p.id}
                      isNight={isDarkTheme}
                    />
                  </div>
                  <span
                    className={`text-[11px] transition ${
                      sel ? 'font-semibold ink-text' : 'muted-text'
                    }`}
                  >
                    {p.short}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Optical Glass Loupes */}
        <section>
          <h2 className="serif-title text-[15px] font-semibold ink-text mb-5 px-0.5">
            光学玻璃肌理
          </h2>

          <div className="relative flex items-start justify-between px-5">
            <div
              aria-hidden="true"
              className="absolute top-7 left-14 right-14 h-[0.5px]"
              style={{ background: 'var(--border-strong)' }}
            />

            {OPTICAL_LOUPES.map((loupe) => {
              const active = glassTexture === loupe.id;
              return (
                <button
                  key={loupe.id}
                  type="button"
                  onClick={() => onChangeGlassTexture(loupe.id)}
                  className="relative z-10 flex flex-col items-center gap-2.5 cursor-pointer group"
                >
                  <div
                    className={`w-14 h-14 rounded-full relative overflow-hidden transition-all duration-200 ${
                      active
                        ? 'ring-2 ring-[var(--ink-primary)] ring-offset-[3px] ring-offset-[var(--bg-surface)] scale-105 shadow-md'
                        : 'hairline-strong opacity-75 group-hover:opacity-100'
                    }`}
                    style={{
                      background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.85), ${activePrimaryHex}38 52%, ${activeSecondaryHex}52 100%)`,
                    }}
                  >
                    {loupe.id === 'crystal' && (
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(132deg, rgba(255,255,255,0.75) 0%, transparent 36%, rgba(255,255,255,0.38) 50%, transparent 72%)',
                        }}
                      />
                    )}
                    {loupe.id === 'water-ripple' && (
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'repeating-radial-gradient(circle at 25% 30%, rgba(255,255,255,0.42) 0px, rgba(255,255,255,0.42) 2px, transparent 3px, transparent 7px)',
                        }}
                      />
                    )}
                    {loupe.id === 'frosted-matte' && (
                      <div
                        className="absolute inset-0 backdrop-blur-[4px]"
                        style={{
                          background:
                            'radial-gradient(circle at 50% 50%, rgba(246,245,240,0.68), rgba(225,222,214,0.48))',
                        }}
                      />
                    )}
                  </div>

                  <span
                    className={`text-[12px] ${
                      active ? 'font-semibold ink-text' : 'muted-text'
                    }`}
                  >
                    {loupe.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Optical Horizon Field (光影与私密场) */}
        <section>
          <div className="flex items-baseline justify-between mb-3.5 px-0.5">
            <h2 className="serif-title text-[15px] font-semibold ink-text">
              光影与私密场
            </h2>
            <span className="text-[11px] muted-text">
              {telemetry.summary}
            </span>
          </div>

          <div className="rounded-[24px] card-bg hairline overflow-hidden">
            <div
              ref={padRef}
              role="slider"
              tabIndex={0}
              aria-label="二维调节采光色温与防窥遮蔽度"
              aria-valuetext={`${telemetry.summary}，${telemetry.clockText}，${telemetry.kelvin}K，遮蔽 ${telemetry.privacyPct}%`}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft')
                  onChangeAtmosphere({
                    ...atmosphere,
                    privacy: Math.max(0, Number((atmosphere.privacy - 0.06).toFixed(2))),
                  });
                if (e.key === 'ArrowRight')
                  onChangeAtmosphere({
                    ...atmosphere,
                    privacy: Math.min(1, Number((atmosphere.privacy + 0.06).toFixed(2))),
                  });
                if (e.key === 'ArrowUp')
                  onChangeAtmosphere({
                    ...atmosphere,
                    warmth: Math.max(0, Number((atmosphere.warmth - 0.06).toFixed(2))),
                  });
                if (e.key === 'ArrowDown')
                  onChangeAtmosphere({
                    ...atmosphere,
                    warmth: Math.min(1, Number((atmosphere.warmth + 0.06).toFixed(2))),
                  });
              }}
              onPointerDown={(e) => {
                try {
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                } catch {
                  // ignore
                }
                setIsDraggingPad(true);
                updatePadFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!isDraggingPad) return;
                updatePadFromPointer(e.clientX, e.clientY);
              }}
              onPointerUp={() => setIsDraggingPad(false)}
              onPointerCancel={() => setIsDraggingPad(false)}
              className="relative h-[192px] w-full overflow-hidden select-none touch-none cursor-crosshair"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{ background: horizonSkyGradient }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 1.5px, transparent 1.5px, transparent 6px)',
                  maskImage:
                    'linear-gradient(90deg, transparent 8%, rgba(0,0,0,0.35) 52%, rgba(0,0,0,0.92) 100%)',
                  WebkitMaskImage:
                    'linear-gradient(90deg, transparent 8%, rgba(0,0,0,0.35) 52%, rgba(0,0,0,0.92) 100%)',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: isDarkTheme
                    ? 'linear-gradient(90deg, transparent 15%, rgba(18,19,18,0.48) 100%)'
                    : 'linear-gradient(90deg, rgba(255,255,255,0.06) 0%, rgba(246,245,240,0.52) 100%)',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `radial-gradient(circle 120px at ${(
                    atmosphere.privacy * 100
                  ).toFixed(1)}% ${(atmosphere.warmth * 100).toFixed(
                    1
                  )}%, ${puckLightColor}52 0%, ${activeSecondaryHex}24 46%, transparent 100%)`,
                }}
              />

              <svg
                aria-hidden="true"
                viewBox="0 0 360 192"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <path
                  d="M 28 156 Q 180 18 332 156"
                  fill="none"
                  stroke={isDarkTheme ? 'rgba(242,239,233,0.16)' : 'rgba(28,27,25,0.15)'}
                  strokeWidth="0.7"
                  strokeDasharray="2 3"
                />
                <line
                  x1="180"
                  y1="14"
                  x2="180"
                  y2="178"
                  stroke={isDarkTheme ? 'rgba(242,239,233,0.12)' : 'rgba(28,27,25,0.10)'}
                  strokeWidth="0.6"
                />
                <line
                  x1="16"
                  y1="96"
                  x2="344"
                  y2="96"
                  stroke={isDarkTheme ? 'rgba(242,239,233,0.12)' : 'rgba(28,27,25,0.10)'}
                  strokeWidth="0.6"
                />
              </svg>

              {/* Quiet Four-Corner Axis Anchors */}
              <span
                className={`absolute top-3.5 left-4 text-[11px] serif-title pointer-events-none transition-opacity duration-300 ${
                  telemetry.activeQuadrant === 'tl'
                    ? 'opacity-95 font-semibold'
                    : 'opacity-45'
                }`}
                style={{ color: isDarkTheme ? '#F2EFE9' : '#1C1B19' }}
              >
                晨读清窗
              </span>
              <span
                className={`absolute top-3.5 right-4 text-[11px] serif-title pointer-events-none transition-opacity duration-300 ${
                  telemetry.activeQuadrant === 'tr'
                    ? 'opacity-95 font-semibold'
                    : 'opacity-45'
                }`}
                style={{ color: isDarkTheme ? '#F2EFE9' : '#1C1B19' }}
              >
                晴昼隐逸
              </span>
              <span
                className={`absolute bottom-3.5 left-4 text-[11px] serif-title pointer-events-none transition-opacity duration-300 ${
                  telemetry.activeQuadrant === 'bl'
                    ? 'opacity-100 font-semibold'
                    : 'opacity-75'
                }`}
                style={{
                  color: '#F6F5F0',
                  textShadow: '0 1px 6px rgba(18,19,18,0.55)',
                }}
              >
                斜阳茶席
              </span>
              <span
                className={`absolute bottom-3.5 right-4 text-[11px] serif-title pointer-events-none transition-opacity duration-300 ${
                  telemetry.activeQuadrant === 'br'
                    ? 'opacity-100 font-semibold'
                    : 'opacity-75'
                }`}
                style={{
                  color: '#F6F5F0',
                  textShadow: '0 1px 6px rgba(18,19,18,0.55)',
                }}
              >
                夜阑微醺
              </span>

              {/* Fluted-Glass Optical Puck */}
              <div
                style={{
                  left: `${atmosphere.privacy * 100}%`,
                  top: `${atmosphere.warmth * 100}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              >
                <div
                  className={`w-9 h-9 rounded-full fluted-glass flex items-center justify-center shadow-[0_6px_20px_rgba(0,0,0,0.28)] transition-transform ${
                    isDraggingPad ? 'scale-115' : ''
                  }`}
                  style={{ border: '1.5px solid rgba(255,255,255,0.88)' }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full glass-chip shadow-sm"
                    style={{ background: puckLightColor }}
                  />
                </div>
              </div>
            </div>

            {/* Clean Minimal Optical Telemetry */}
            <div className="px-5 py-2.5 hairline-t flex items-center justify-between text-[11px] tabular-nums ink-text/85">
              <SlidingNumber value={telemetry.clockText} className="font-medium" />
              <div className="h-2.5 w-[0.5px] bg-[var(--border-strong)]" />
              <SlidingNumber
                value={telemetry.kelvin}
                suffix="K"
                className="font-medium"
              />
              <div className="h-2.5 w-[0.5px] bg-[var(--border-strong)]" />
              <SlidingNumber
                value={telemetry.privacyPct}
                suffix="% 遮蔽"
                className="font-medium"
              />
            </div>
          </div>
        </section>

        {/* 4. Dimensions, Architectural Pane Matrix & Wish Line (Stripped of clutter) */}
        <section className="space-y-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <span className="serif-title text-[15px] font-semibold ink-text shrink-0">
                窗洞尺寸
              </span>
              {cuttingSpecs.isValid && (
                <button
                  type="button"
                  onClick={() => setBlueprintOpen((v) => !v)}
                  className="text-[11px] muted-text hover:ink-text transition cursor-pointer"
                >
                  {blueprintOpen ? '收起蓝图' : '裁切蓝图 ›'}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-[13px] tabular-nums">
              <input
                type="number"
                aria-label="窗宽厘米"
                min={30}
                max={320}
                value={dimensionsCm.width}
                onChange={(e) =>
                  onChangeDimensionsCm({
                    ...dimensionsCm,
                    width: Math.max(
                      25,
                      Math.min(360, Number(e.target.value) || 0)
                    ),
                  })
                }
                className="w-12 py-1 text-center font-medium ink-text bg-transparent hairline-b focus:outline-none focus:border-[var(--ink-primary)]"
              />
              <span className="muted-text">×</span>
              <input
                type="number"
                aria-label="窗高厘米"
                min={30}
                max={320}
                value={dimensionsCm.height}
                onChange={(e) =>
                  onChangeDimensionsCm({
                    ...dimensionsCm,
                    height: Math.max(
                      25,
                      Math.min(360, Number(e.target.value) || 0)
                    ),
                  })
                }
                className="w-12 py-1 text-center font-medium ink-text bg-transparent hairline-b focus:outline-none focus:border-[var(--ink-primary)]"
              />
              <span className="muted-text text-[12px]">cm</span>
            </div>
          </div>

          {blueprintOpen && cuttingSpecs.isValid && (
            <AdaptiveCuttingBlueprint
              widthCm={cuttingSpecs.widthCm}
              heightCm={cuttingSpecs.heightCm}
              paneCols={cuttingSpecs.paneCols}
              paneRows={cuttingSpecs.paneRows}
              singlePaneWidthCm={cuttingSpecs.singlePaneWidthCm}
              singlePaneHeightCm={cuttingSpecs.singlePaneHeightCm}
              rollWidthCm={cuttingSpecs.recommendedRollWidthCm}
              rollLengthCm={cuttingSpecs.requiredRollLengthCm}
              accentHex={activePrimaryHex}
              onCopy={() => onCopyCuttingSpecs(cuttingSpecs.specSummaryText)}
            />
          )}

          {/* Geometric Architectural Mullion Split Selector */}
          <div className="flex items-center justify-between gap-3">
            <span className="serif-title text-[15px] font-semibold ink-text shrink-0">
              分格形制
            </span>

            <div className="flex items-center gap-4">
              {PANE_PRESETS.map((pg) => {
                const active =
                  paneGrid.cols === pg.cols && paneGrid.rows === pg.rows;
                return (
                  <button
                    key={pg.label}
                    type="button"
                    onClick={() => handleSelectPanePreset(pg.cols, pg.rows)}
                    className={`flex flex-col items-center gap-1 cursor-pointer transition ${
                      active
                        ? 'ink-text'
                        : 'muted-text opacity-60 hover:opacity-100'
                    }`}
                  >
                    <div
                      style={{
                        gridTemplateColumns: `repeat(${pg.cols}, 1fr)`,
                        gridTemplateRows: `repeat(${pg.rows}, 1fr)`,
                        borderColor: active
                          ? 'var(--ink-primary)'
                          : 'var(--border-strong)',
                      }}
                      className="w-7 h-5 border grid gap-[1px] p-[1px]"
                    >
                      {Array.from({ length: pg.cols * pg.rows }).map(
                        (_, idx) => (
                          <span
                            key={idx}
                            style={{
                              background: active
                                ? 'var(--ink-primary)'
                                : 'var(--border-strong)',
                              opacity: active ? 0.25 : 0.35,
                            }}
                            className="block w-full h-full"
                          />
                        )
                      )}
                    </div>
                    <span className="text-[10px] tabular-nums">
                      {pg.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Borderless Editorial Wish Line */}
          <div className="pt-1">
            <label htmlFor="custom-space-wish" className="sr-only">
              窗边想法
            </label>
            <div className="flex items-center gap-2.5 pb-2.5 hairline-b focus-within:border-[var(--ink-primary)] transition-colors">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="muted-text shrink-0"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
              <input
                id="custom-space-wish"
                type="text"
                value={customWish}
                onChange={(e) => onChangeCustomWish(e.target.value)}
                placeholder="写下你的窗边想法…"
                className="w-full bg-transparent text-[13px] ink-text placeholder:text-[var(--ink-muted)]/65 focus:outline-none"
              />
              {customWish && (
                <button
                  type="button"
                  aria-label="清空"
                  onClick={() => onChangeCustomWish('')}
                  className="text-[12px] muted-text hover:ink-text px-1 cursor-pointer"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 5. Clean Architectural Vernier Budget Scale */}
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <label
              htmlFor="budget-ruler-input"
              className="serif-title text-[15px] font-semibold ink-text"
            >
              改造预算
            </label>
            <span className="text-[24px] font-semibold tabular-nums ink-text leading-none">
              ¥{budget}
            </span>
          </div>

          <div>
            <div className="flex justify-between px-1 mb-1.5" aria-hidden="true">
              {Array.from({ length: 17 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-[1px] ${
                    i % 4 === 0
                      ? 'h-3.5 opacity-45'
                      : i % 2 === 0
                      ? 'h-2.5 opacity-25'
                      : 'h-1.5 opacity-15'
                  }`}
                  style={{ background: 'var(--ink-primary)' }}
                />
              ))}
            </div>
            <input
              id="budget-ruler-input"
              type="range"
              min={100}
              max={800}
              step={20}
              value={budget}
              aria-valuetext={`预算 ¥${budget}`}
              onChange={(e) => onChangeBudget(Number(e.target.value))}
              className="ruler-slider"
            />
            <div className="flex justify-between text-[11px] tabular-nums muted-text mt-1">
              <span>¥100</span>
              <span>¥280</span>
              <span>¥500</span>
              <span>¥800</span>
            </div>
          </div>
        </section>

        {/* Calm Editorial CTA */}
        <button
          type="button"
          onClick={onGenerateScheme}
          style={{
            background: 'var(--ink-primary)',
            color: 'var(--bg-surface)',
          }}
          className="w-full py-4 rounded-2xl text-[13px] font-medium tracking-wider shadow-md active:scale-[0.99] transition cursor-pointer"
        >
          生成专属光影方案
        </button>
      </div>

      <BottomPillNav active="tuner" onNavigate={onNavigate} />
    </div>
  );
};
