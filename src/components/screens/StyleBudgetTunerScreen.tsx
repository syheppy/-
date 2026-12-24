import React, { useRef, useState } from 'react';
import {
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
} from '../../utils/yiyuStudioCatalog';
import { RealWindowSpecimen } from '../RealWindowSpecimen';
import { BottomPillNav } from './BottomPillNav';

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
  customWish: string;
  onChangeBudget: (val: number) => void;
  onSelectPattern: (patId: PatternId) => void;
  onChangeGlassTexture: (tex: GlassTexture) => void;
  onChangeRegionColors: (
    colors: Record<string, string>,
    useCustom: boolean
  ) => void;
  onChangeAtmosphere: (next: AtmospherePoint) => void;
  onChangeDimensionsCm: (dims: { width: number; height: number }) => void;
  onChangeCustomWish: (wish: string) => void;
  onGenerateScheme: () => void;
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

function describeAtmosphere(pt: AtmospherePoint): {
  poeticTitle: string;
  telemetry: string;
} {
  const privacyPct = Math.round(52 + pt.privacy * 44);
  const isNight = pt.warmth > 0.78;
  const isDusk = pt.warmth > 0.46 && !isNight;

  const moodLeft = pt.privacy < 0.42 ? '开阔引光' : pt.privacy > 0.68 ? '雾隐防窥' : '柔光半透';
  const moodRight = isNight
    ? '2700K 夜读暖灯'
    : isDusk
    ? '3500K 西关夕照'
    : pt.warmth < 0.24
    ? '5500K 晨光清朗'
    : '5100K 午后漫射';

  return {
    poeticTitle: `${moodLeft} · ${moodRight}`,
    telemetry: `遮蔽率 ${privacyPct}%`,
  };
}

export const StyleBudgetTunerScreen: React.FC<StyleBudgetTunerScreenProps> = ({
  theme,
  budget,
  patternId,
  glassTexture,
  regionColors,
  useCustomColors,
  atmosphere,
  dimensionsCm,
  customWish,
  onChangeBudget,
  onSelectPattern,
  onChangeGlassTexture,
  onChangeRegionColors,
  onChangeAtmosphere,
  onChangeDimensionsCm,
  onChangeCustomWish,
  onGenerateScheme,
  onNavigate,
}) => {
  const padRef = useRef<HTMLDivElement>(null);
  const colorWheelRef = useRef<HTMLInputElement>(null);

  const [isDraggingPad, setIsDraggingPad] = useState(false);
  const [activeRegion, setActiveRegion] = useState<
    'center' | 'petal' | 'corner' | 'border'
  >('center');

  const currentTemplate =
    PATTERN_TEMPLATES.find((p) => p.id === patternId) || PATTERN_TEMPLATES[0];
  const activePatternSpec = STUDIO_PATTERNS[patternId];
  const activeRegionMeta =
    currentTemplate.regions.find((r) => r.role === activeRegion) ||
    currentTemplate.regions[0];

  const cuttingSpecs = calculateDIYCuttingSpecs(
    dimensionsCm.width,
    dimensionsCm.height,
    2,
    2,
    patternId
  );

  const activePrimaryHex = useCustomColors
    ? regionColors[activeRegion] || activePatternSpec.primaryColor
    : activePatternSpec.caustics[0];
  const activeSecondaryHex = useCustomColors
    ? regionColors.petal || activePatternSpec.caustics[1]
    : activePatternSpec.caustics[1];

  const atmosphereDesc = describeAtmosphere(atmosphere);

  const handlePickColor = (hex: string) => {
    onChangeRegionColors(
      {
        ...regionColors,
        [activeRegion]: hex,
      },
      true
    );
  };

  const handleResetOriginal = () => {
    onChangeRegionColors(
      { ...currentTemplate.palettes['classic-contrast'] },
      false
    );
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

  const budgetAllocationHint =
    budget < 160
      ? '含定制静电窗贴 + 捕光小物'
      : budget < 320
      ? '含定制静电窗贴 + 磁吸木框 + 无线暖灯'
      : '含全套定制彩窗 + 磁吸木框 + 暖灯 + 蔺草茶席';

  return (
    <div className="w-full min-h-[100dvh] surface-bg ink-text flex flex-col relative screen-fade">
      <div className="flex-1 px-5 pt-8 pb-32">
        {/* Editorial Header */}
        <header className="flex items-baseline justify-between mb-6">
          <h1 className="serif-title text-[24px] font-semibold ink-text">
            造物定制
          </h1>
          <span className="text-[12px] tabular-nums muted-text">
            {cuttingSpecs.isValid
              ? `${cuttingSpecs.totalAreaSqM.toFixed(2)} ㎡ · 免打孔`
              : '免打孔轻改造'}
          </span>
        </header>

        {/* =========================================================
            1. HERO BACKLIT STAINED-GLASS WORKBENCH (Direct Manipulation)
        ========================================================== */}
        <section className="rounded-[26px] card-bg hairline p-4">
          {/* Top Specimen Meta */}
          <div className="flex items-baseline justify-between px-1 mb-3">
            <div>
              <h2 className="serif-title text-[16px] font-semibold ink-text">
                {activePatternSpec.name}
              </h2>
              <p className="text-[11px] muted-text mt-0.5">
                {activePatternSpec.museumOrigin}
              </p>
            </div>
            <span className="text-[11px] muted-text">
              {useCustomColors
                ? `正在调色：${activeRegionMeta.label}`
                : '轻触窗格可局部调色'}
            </span>
          </div>

          {/* Interactive Backlit Museum Stained-Glass Light-Table */}
          <div className="relative h-[224px] w-full rounded-[18px] overflow-hidden hairline flex items-center justify-center bg-[#181614]">
            {/* Ambient Lightbox Backglow */}
            <div
              aria-hidden="true"
              className="absolute inset-0 transition-opacity duration-500"
              style={{
                background:
                  theme === 'night' || atmosphere.warmth > 0.75
                    ? `radial-gradient(ellipse 85% 80% at 50% 45%, #2B3348 0%, #191E2B 68%, #12141B 100%)`
                    : `radial-gradient(ellipse 90% 85% at 50% 35%, #FFFDF8 0%, #EFE8DA 62%, #D5CCB9 100%)`,
              }}
            />

            <div className="relative h-[196px] aspect-[3/3.6] rounded-[6px] overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.28)]">
              <RealWindowSpecimen
                patternId={patternId}
                glassTexture={glassTexture}
                regionColors={regionColors}
                useCustomColors={useCustomColors}
                isNight={theme === 'night' || atmosphere.warmth > 0.78}
                doubleLeafForSingle={false}
                highlightRegion={useCustomColors ? activeRegion : null}
                interactive={true}
                onSelectRegion={(r) => setActiveRegion(r)}
              />
            </div>

            {/* Subtle Corner Reset Whisper when Custom Colored */}
            {useCustomColors && (
              <button
                type="button"
                onClick={handleResetOriginal}
                className="absolute top-3 right-3 fluted-glass-dark px-2.5 py-1 rounded-full text-[10px] text-white/90 hover:text-white cursor-pointer"
              >
                恢复古建原色
              </button>
            )}
          </div>

          {/* Circular Translucent Jewel Cabochon Rail + Unlimited 360° Color Wheel */}
          <div className="mt-4 px-1 flex items-center justify-between gap-2">
            {/* Museum Original Dual-Tone Ring */}
            <button
              type="button"
              onClick={handleResetOriginal}
              title="博物馆实拍原色"
              aria-label="恢复博物馆实拍原色"
              className={`w-7 h-7 rounded-full shrink-0 relative flex items-center justify-center transition cursor-pointer ${
                !useCustomColors
                  ? 'ring-2 ring-[var(--ink-primary)] ring-offset-2 ring-offset-[var(--bg-card)] scale-105'
                  : 'opacity-70 hover:opacity-100'
              }`}
              style={{
                background:
                  'linear-gradient(135deg, #AD2E28 0%, #AD2E28 50%, #1B4E96 50%, #1B4E96 100%)',
              }}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#F6F5F0]" />
            </button>

            <div className="h-3.5 w-[0.5px] bg-[var(--border-strong)] shrink-0" />

            {/* Circular Cathedral Glass Beads */}
            <div className="flex-1 flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar py-1 px-0.5">
              {STAINED_GLASS_COLORS.slice(0, 8).map((sw) => {
                const selected =
                  useCustomColors &&
                  (regionColors[activeRegion] || '').toLowerCase() ===
                    sw.hex.toLowerCase();
                return (
                  <button
                    key={sw.id}
                    type="button"
                    title={sw.name}
                    aria-label={sw.name}
                    onClick={() => handlePickColor(sw.hex)}
                    style={{ backgroundColor: sw.hex }}
                    className={`w-6 h-6 rounded-full shrink-0 glass-chip transition cursor-pointer ${
                      selected
                        ? 'ring-2 ring-[var(--ink-primary)] ring-offset-2 ring-offset-[var(--bg-card)] scale-110'
                        : 'opacity-85 hover:opacity-100 hover:scale-105'
                    }`}
                  />
                );
              })}
            </div>

            <div className="h-3.5 w-[0.5px] bg-[var(--border-strong)] shrink-0" />

            {/* Unlimited Free-Spectrum Color Wheel */}
            <div className="relative shrink-0">
              <input
                ref={colorWheelRef}
                type="color"
                value={regionColors[activeRegion] || '#B8332A'}
                aria-label="自由调配任意琉璃色彩"
                onChange={(e) => handlePickColor(e.target.value)}
                className="sr-only"
              />
              <button
                type="button"
                title="无界光谱自由调色"
                onClick={() => colorWheelRef.current?.click()}
                className="w-7 h-7 rounded-full flex items-center justify-center shadow-sm hover:scale-105 transition cursor-pointer border border-white/40"
                style={{
                  background:
                    'conic-gradient(from 90deg, #C83830, #E3A43B, #2B8A6E, #1F56B8, #8E6BB8, #C83830)',
                }}
              >
                <span className="w-2.5 h-2.5 rounded-full surface-bg" />
              </button>
            </div>
          </div>

          {/* 8-Window Horizontal Architectural Elevation Strip */}
          <div className="mt-4 pt-3.5 hairline-t flex items-center gap-3 overflow-x-auto no-scrollbar">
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
                    className={`w-[72px] h-[54px] rounded-[10px] overflow-hidden transition-all ${
                      sel
                        ? 'border-[1.5px] scale-[1.03]'
                        : 'hairline opacity-70 group-hover:opacity-100'
                    }`}
                  >
                    <RealWindowSpecimen
                      patternId={p.id}
                      isNight={theme === 'night'}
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

        {/* =========================================================
            2. OPTICAL REFRACTION LOUPES (Three Circular Glass Lenses)
        ========================================================== */}
        <section className="mt-9">
          <div className="flex items-baseline justify-between mb-4 px-0.5">
            <h2 className="serif-title text-[15px] font-semibold ink-text">
              光学玻璃肌理
            </h2>
            <span className="text-[11px] muted-text">
              {
                OPTICAL_LOUPES.find((l) => l.id === glassTexture)
                  ?.transmittance
              }
            </span>
          </div>

          <div className="relative flex items-start justify-between px-5">
            {/* Connecting Architectural Hairline Axis Behind Lenses */}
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
                  {/* Circular Physical Glass Lens */}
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

        {/* =========================================================
            3. 2D SPATIAL ATMOSPHERE FIELD + OPEN WISH LINE (Zero Tag Constraint!)
        ========================================================== */}
        <section className="mt-9">
          <div className="flex items-baseline justify-between mb-3 px-0.5">
            <h2 className="serif-title text-[15px] font-semibold ink-text">
              光影与私密场
            </h2>
            <span className="text-[11px] tabular-nums muted-text">
              {atmosphereDesc.poeticTitle}
            </span>
          </div>

          {/* 2D Continuous XY Touch Field */}
          <div
            ref={padRef}
            role="slider"
            tabIndex={0}
            aria-label="二维调节采光色温与防窥遮蔽度"
            aria-valuetext={`${atmosphereDesc.poeticTitle}，${atmosphereDesc.telemetry}`}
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
            className="relative h-[184px] w-full rounded-[22px] card-bg hairline overflow-hidden select-none touch-none cursor-crosshair"
          >
            {/* Dynamic Stained-Glass Caustic Aura Tracking Finger Position */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none transition-opacity duration-200"
              style={{
                background: `radial-gradient(circle 145px at ${(
                  atmosphere.privacy * 100
                ).toFixed(1)}% ${(atmosphere.warmth * 100).toFixed(
                  1
                )}%, ${activeSecondaryHex}3D 0%, ${activePrimaryHex}1F 48%, transparent 100%)`,
              }}
            />

            {/* Subtle Architectural Drafting Grid */}
            <svg
              aria-hidden="true"
              viewBox="0 0 200 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
            >
              <line
                x1="100"
                y1="0"
                x2="100"
                y2="100"
                stroke="currentColor"
                strokeWidth="0.4"
                strokeDasharray="2 2"
              />
              <line
                x1="0"
                y1="50"
                x2="200"
                y2="50"
                stroke="currentColor"
                strokeWidth="0.4"
                strokeDasharray="2 2"
              />
              <circle
                cx="100"
                cy="50"
                r="26"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.35"
              />
            </svg>

            {/* Live Crosshair Guide Hairlines */}
            <div
              aria-hidden="true"
              style={{ left: `${atmosphere.privacy * 100}%` }}
              className="absolute top-0 bottom-0 w-[0.5px] bg-[var(--ink-primary)] opacity-20 pointer-events-none"
            />
            <div
              aria-hidden="true"
              style={{ top: `${atmosphere.warmth * 100}%` }}
              className="absolute left-0 right-0 h-[0.5px] bg-[var(--ink-primary)] opacity-20 pointer-events-none"
            />

            {/* Axis Anchor Typography (Pure Typography, Zero Pills) */}
            <span
              className={`absolute top-2.5 left-1/2 -translate-x-1/2 text-[11px] pointer-events-none transition ${
                atmosphere.warmth < 0.35 ? 'ink-text font-medium' : 'muted-text'
              }`}
            >
              晴昼清朗
            </span>
            <span
              className={`absolute bottom-2.5 left-1/2 -translate-x-1/2 text-[11px] pointer-events-none transition ${
                atmosphere.warmth > 0.65 ? 'ink-text font-medium' : 'muted-text'
              }`}
            >
              夜阑暖灯
            </span>
            <span
              className={`absolute left-3.5 top-1/2 -translate-y-1/2 text-[11px] pointer-events-none transition ${
                atmosphere.privacy < 0.35 ? 'ink-text font-medium' : 'muted-text'
              }`}
            >
              通透引光
            </span>
            <span
              className={`absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] pointer-events-none transition ${
                atmosphere.privacy > 0.65 ? 'ink-text font-medium' : 'muted-text'
              }`}
            >
              雾隐防窥
            </span>

            {/* Draggable Optical Reticle Puck */}
            <div
              style={{
                left: `${atmosphere.privacy * 100}%`,
                top: `${atmosphere.warmth * 100}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            >
              <div
                className={`w-7 h-7 rounded-full surface-bg border-[1.5px] border-[var(--ink-primary)] shadow-md flex items-center justify-center transition-transform ${
                  isDraggingPad ? 'scale-115' : ''
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: activePrimaryHex }}
                />
              </div>
            </div>
          </div>

          {/* Unboxed Architectural Dimension Line + Open Natural-Language Space Note */}
          <div className="mt-5 pt-4 hairline-t space-y-4">
            {/* Exact Window Dimensions (Cm) */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] ink-text shrink-0">窗洞尺寸</span>

              <div className="flex items-center gap-2 text-[13px] tabular-nums">
                <label className="flex items-center gap-1.5 muted-text">
                  <span>宽</span>
                  <input
                    type="number"
                    min={30}
                    max={320}
                    value={dimensionsCm.width}
                    onChange={(e) =>
                      onChangeDimensionsCm({
                        ...dimensionsCm,
                        width: Math.max(25, Math.min(360, Number(e.target.value) || 0)),
                      })
                    }
                    className="w-14 py-1 text-center font-medium ink-text bg-transparent hairline-b focus:outline-none focus:border-[var(--ink-primary)]"
                  />
                </label>
                <span className="muted-text">×</span>
                <label className="flex items-center gap-1.5 muted-text">
                  <span>高</span>
                  <input
                    type="number"
                    min={30}
                    max={320}
                    value={dimensionsCm.height}
                    onChange={(e) =>
                      onChangeDimensionsCm({
                        ...dimensionsCm,
                        height: Math.max(25, Math.min(360, Number(e.target.value) || 0)),
                      })
                    }
                    className="w-14 py-1 text-center font-medium ink-text bg-transparent hairline-b focus:outline-none focus:border-[var(--ink-primary)]"
                  />
                </label>
                <span className="muted-text text-[12px]">cm</span>
              </div>
            </div>

            {/* Borderless Editorial Wish Line (Unlimited User Expression) */}
            <div className="pt-1">
              <label htmlFor="custom-space-wish" className="sr-only">
                自由补充窗边生活诉求
              </label>
              <div className="flex items-center gap-2.5 pb-2.5 hairline-b focus-within:border-[var(--ink-primary)] transition-colors">
                <svg
                  width="15"
                  height="15"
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
                  placeholder="自由写下你的窗边想法（如：西晒太强、摆手冲壶、有猫晒太阳…）"
                  className="w-full bg-transparent text-[13px] ink-text placeholder:text-[var(--ink-muted)]/70 focus:outline-none"
                />
                {customWish && (
                  <button
                    type="button"
                    aria-label="清空内容"
                    onClick={() => onChangeCustomWish('')}
                    className="text-[12px] muted-text hover:ink-text px-1 cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            4. ARCHITECTURAL VERNIER BUDGET SCALE
        ========================================================== */}
        <section className="mt-9">
          <div className="flex items-baseline justify-between mb-1">
            <label
              htmlFor="budget-ruler-input"
              className="serif-title text-[15px] font-semibold ink-text"
            >
              改造预算标尺
            </label>
            <span className="text-[24px] font-semibold tabular-nums ink-text leading-none">
              ¥{budget}
            </span>
          </div>
          <p className="text-[11px] muted-text mb-4">{budgetAllocationHint}</p>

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
              aria-valuetext={`预算上限 ${budget} 元`}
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
          className="mt-9 w-full py-4 rounded-2xl text-[13px] font-medium tracking-wider shadow-md active:scale-[0.99] transition cursor-pointer"
        >
          生成专属光影方案
        </button>
      </div>

      <BottomPillNav active="tuner" onNavigate={onNavigate} />
    </div>
  );
};
