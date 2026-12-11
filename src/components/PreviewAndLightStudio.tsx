import React, { useEffect, useId, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sun,
  Moon,
  SplitSquareHorizontal,
  ShoppingBag,
  Sparkles,
  Bookmark,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import { SpotlightPanel, SlidingNumber } from './ui/AtelierPrimitives';
import {
  ColorStyle,
  GlassTexture,
  PATTERN_TEMPLATES,
  QuadCorners,
  RenovationScheme,
  SOFT_FURNISHING_CATALOG,
  WindowScenePreset,
  calculateGlassOpticsProfile,
  calculateSunlightState,
  computePerspectiveMatrix3d,
} from '../utils/yiyuLogic';
import {
  REAL_WINDOW_ASSETS,
  getColorStyleCssFilter,
  resolveWindowSashLayout,
} from '../utils/realWindows';
import { RealManchurianWindowLayer } from './RealManchurianWindowLayer';
import flatPlantFgUrl from '../assets/images/flat_plant_fg.webp';

interface PreviewAndLightStudioProps {
  scene: WindowScenePreset;
  corners: QuadCorners;
  schemes: RenovationScheme[];
  activeSchemeId: string;
  colorStyle?: ColorStyle;
  onSelectScheme: (schemeId: string) => void;
  onChangeGlassTexture?: (texture: GlassTexture) => void;
  hour: number;
  onChangeHour: (hour: number) => void;
  isNightMode: boolean;
  onToggleNightMode: (night: boolean) => void;
  onOpenDiyWithCurrent: () => void;
  onOpenMaterialList: () => void;
  onSaveCurrentScheme: () => void;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || '#E09F3E').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return `rgba(224, 159, 62, ${alpha})`;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${Number(alpha.toFixed(3))})`;
}

export const PreviewAndLightStudio: React.FC<PreviewAndLightStudioProps> = ({
  scene,
  corners,
  schemes,
  activeSchemeId,
  colorStyle = 'classic-contrast',
  onSelectScheme,
  onChangeGlassTexture,
  hour,
  onChangeHour,
  isNightMode,
  onToggleNightMode,
  onOpenDiyWithCurrent,
  onOpenMaterialList,
  onSaveCurrentScheme,
}) => {
  const uid = useId().replace(/:/g, '');
  const sceneRefractFilterId = `scene-glass-refract-${uid}`;
  const reliefLusterFilterId = `glass-relief-luster-${uid}`;
  const patinaGrainFilterId = `glass-patina-grain-${uid}`;
  const microDustFilterId = `glass-micro-dust-${uid}`;
  const cornerPatinaGradId = `glass-corner-patina-${uid}`;

  const [compareSplitPct, setCompareSplitPct] = useState<number>(100);
  const [isComparing, setIsComparing] = useState<boolean>(false);
  const [isPanelOpen, setIsPanelOpen] = useState<boolean>(true);
  const [isDraggingSplit, setIsDraggingSplit] = useState<boolean>(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 640,
    height: 480,
  });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const obs = new ResizeObserver(updateSize);
      obs.observe(el);
      return () => obs.disconnect();
    }
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const activeScheme =
    schemes.find((s) => s.id === activeSchemeId) || schemes[0];
  const sunState = calculateSunlightState(hour, isNightMode);
  const glassOptics = calculateGlassOpticsProfile(
    activeScheme.glassTexture,
    sunState.solarElevationDeg,
    isNightMode,
    activeScheme.patternId
  );

  const patternMeta =
    PATTERN_TEMPLATES.find((p) => p.id === activeScheme.patternId) ||
    PATTERN_TEMPLATES[0];

  const matchedItems = SOFT_FURNISHING_CATALOG.filter((item) =>
    activeScheme.itemIds.includes(item.id)
  );
  const totalSchemePrice = matchedItems.reduce((sum, item) => sum + item.price, 0);

  const handleToggleCompare = () => {
    if (isComparing) {
      setIsComparing(false);
      setCompareSplitPct(100);
    } else {
      setIsComparing(true);
      setCompareSplitPct(50);
    }
  };

  const updateSplitFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.round(((rect.right - clientX) / rect.width) * 100);
    setCompareSplitPct(Math.max(4, Math.min(96, pct)));
  };

  const activePhotoUrl = scene.customImageUrl || scene.imageUrl;

  const winLeft = Math.min(corners.tl.x, corners.bl.x);
  const winRight = Math.max(corners.tr.x, corners.br.x);
  const winTop = Math.min(corners.tl.y, corners.tr.y);
  const winBottom = Math.max(corners.bl.y, corners.br.y);
  const winWidth = Math.max(18, winRight - winLeft);
  const winHeight = Math.max(20, winBottom - winTop);

  const realWindowAsset = REAL_WINDOW_ASSETS[activeScheme.patternId];
  const useCustomColors = Boolean(activeScheme.useCustomColors);

  // Task P1-3: Smart single vs. paired sash adaptation using true pixel aspect ratio
  const sashLayout = resolveWindowSashLayout(
    realWindowAsset,
    (winWidth / 100) * stageSize.width,
    (winHeight / 100) * stageSize.height,
    corners
  );
  const paneCount = sashLayout.paneCols;
  const gridClass =
    paneCount === 2 ? 'grid-cols-2 grid-rows-1 gap-[2px] bg-[#2B170D]' : 'grid-cols-1 grid-rows-1';

  const windowClipPolygon = `polygon(${corners.tl.x}% ${corners.tl.y}%, ${corners.tr.x}% ${corners.tr.y}%, ${corners.br.x}% ${corners.br.y}%, ${corners.bl.x}% ${corners.bl.y}%)`;
  const perspectiveMatrix = computePerspectiveMatrix3d(
    stageSize.width,
    stageSize.height,
    corners
  );

  // Authentic caustic light palette derived from active window (or custom DIY colors)
  const [causticPrimary, causticSecondary, causticAccent] = useCustomColors
    ? [
        activeScheme.regionColors.center || '#B8332A',
        activeScheme.regionColors.petal || '#E09F3E',
        activeScheme.regionColors.corner || '#1D4E89',
      ]
    : [
        realWindowAsset.dominantColors[0],
        realWindowAsset.dominantColors[1],
        realWindowAsset.dominantColors[2],
      ];

  const causticChromaScale =
    !useCustomColors && colorStyle === 'frosted-clear'
      ? 0.45
      : !useCustomColors && colorStyle === 'modern-muted'
      ? 0.72
      : 1.0;

  // Continuous time-of-day physical lighting model (08:00 = 0.0, 13:00 = 0.5, 18:00 = 1.0)
  const dayT = Math.max(0, Math.min(1, (hour - 8) / 10));
  const morningFactor = Math.max(0, 1 - dayT * 2.35); // crisp cool morning 08:00-11:30
  const noonFactor = Math.max(0, 1 - Math.abs(dayT - 0.5) * 2.8); // bright zenith 12:00-14:00
  const sunsetFactor = Math.max(0, (dayT - 0.52) / 0.48); // warm golden sunset 13:15-18:00
  // Low solar altitude stretches caustics deeper into the room; high noon keeps them tight near the sash
  const lowSunStretch = Math.max(0, Math.min(1, 1 - noonFactor));

  // Room color-temperature grading aligned with physical sky Kelvin (5500K -> 5800K -> 3200K)
  const roomDayFilter = `sepia(${(sunsetFactor * 0.28).toFixed(2)}) hue-rotate(${(
    morningFactor * -6 - sunsetFactor * 4.5
  ).toFixed(1)}deg) saturate(${(
    0.96 - morningFactor * 0.06 + noonFactor * 0.05 + sunsetFactor * 0.22
  ).toFixed(2)}) brightness(${(
    1.0 + noonFactor * 0.06 - sunsetFactor * 0.13
  ).toFixed(2)}) contrast(${(1.0 + noonFactor * 0.03 + sunsetFactor * 0.06).toFixed(2)})`;

  const glassDayFilter = `${
    useCustomColors ? 'saturate(1.06)' : getColorStyleCssFilter(colorStyle)
  } sepia(${(sunsetFactor * 0.2).toFixed(2)}) hue-rotate(${(
    morningFactor * -5
  ).toFixed(1)}deg) brightness(${(
    1.06 + noonFactor * 0.12 - sunsetFactor * 0.05
  ).toFixed(2)})`;

  const glassNightFilter = 'brightness(0.54) contrast(1.12) saturate(0.95)';
  const woodDayFilter = `sepia(${(sunsetFactor * 0.18).toFixed(2)}) brightness(${(
    0.96 + noonFactor * 0.06 - sunsetFactor * 0.08
  ).toFixed(2)}) contrast(1.04)`;
  const woodNightFilter = 'brightness(0.46) sepia(0.28) contrast(1.12)';

  const glassBaseOpacity = isNightMode
    ? 0.86
    : activeScheme.glassTexture === 'crystal'
    ? 0.84
    : activeScheme.glassTexture === 'water-ripple'
    ? 0.92
    : 0.96;

  // Optical cross-dissolve transition key when changing motif, texture, or scene
  const windowCrossfadeKey = `${activeScheme.patternId}-${activeScheme.glassTexture}-${
    useCustomColors ? 'custom' : colorStyle
  }`;

  const causticStrength =
    Math.min(1, 0.52 + sunState.rayOpacity * 0.55) * causticChromaScale;

  return (
    <div className="space-y-4 lg:space-y-0">
      {/* FULL-VIEWPORT SPATIAL OPTICAL LIGHTROOM (tldraw / Lightroom / cult-ui paradigm) */}
      <div className="relative lg:h-[calc(100dvh-116px)] lg:min-h-[640px] lg:max-h-[860px] lg:rounded-2xl lg:bg-[#0B0908]/95 lg:border lg:border-[#F3ECE0]/[0.09] lg:shadow-stage-inset lg:overflow-hidden flex flex-col lg:flex-row lg:items-center lg:justify-center">
        {/* Mobile Header (shown on < lg; on lg+ integrated as floating HUD over canvas!) */}
        <div className="lg:hidden flex flex-wrap items-center justify-between gap-2.5 mb-3">
          <div className="min-w-0">
            <h1 className="font-serif-cn text-[1.25rem] font-semibold tracking-[0.03em] text-[#F3ECE0] truncate">
              {activeScheme.title}
            </h1>
            <div className="text-[0.75rem] font-mono-num text-[#CFA962]/90">
              {isNightMode ? '夜阑 2700K' : `${sunState.formattedTime} · ${sunState.colorTempK}K`}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="inline-flex items-center p-0.5 studio-tray rounded-xl">
              <button
                type="button"
                onClick={() => onToggleNightMode(false)}
                className={`min-h-[30px] inline-flex items-center gap-1 px-2.5 text-[0.75rem] font-medium rounded-lg cursor-pointer ${
                  !isNightMode
                    ? 'bg-[#2B2621] text-[#F3ECE0] border border-[#CFA962]/35'
                    : 'text-[#8E8579]'
                }`}
              >
                <Sun className="w-3.5 h-3.5 text-[#E8B85A]" />
                <span>日间</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleNightMode(true)}
                className={`min-h-[30px] inline-flex items-center gap-1 px-2.5 text-[0.75rem] font-medium rounded-lg cursor-pointer ${
                  isNightMode
                    ? 'bg-[#2B2621] text-[#F3ECE0] border border-[#CFA962]/35'
                    : 'text-[#8E8579]'
                }`}
              >
                <Moon className="w-3.5 h-3.5 text-[#CFA962]" />
                <span>夜间</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleCompare}
              className={`min-h-[34px] inline-flex items-center gap-1 px-3 text-[0.75rem] font-medium rounded-xl cursor-pointer ${
                isComparing
                  ? 'btn-lacquer text-[#F3ECE0]'
                  : 'studio-glass-hud text-[#F3ECE0]'
              }`}
            >
              <SplitSquareHorizontal className="w-3.5 h-3.5 text-[#CFA962]" />
              <span>{isComparing ? '退出' : '对比'}</span>
            </button>
          </div>
        </div>

        {/* Centered Giant Pixel-Accurate 4:3 Optical Light Stage */}
        <div
          className={`relative w-full lg:h-full flex items-center justify-center transition-all duration-300 ${
            isPanelOpen ? 'lg:pr-[336px]' : 'lg:pr-0'
          }`}
        >
          <div
            ref={stageRef}
            data-testid="light-simulation-stage"
            onPointerDown={(e) => {
              if (!isComparing) return;
              setIsDraggingSplit(true);
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // ignore if synthetic event
              }
              updateSplitFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!isComparing || (!isDraggingSplit && e.buttons !== 1)) return;
              updateSplitFromClientX(e.clientX);
            }}
            onPointerUp={() => setIsDraggingSplit(false)}
            onPointerCancel={() => setIsDraggingSplit(false)}
            className={`relative isolate w-full aspect-[4/3] lg:h-full lg:w-auto lg:max-w-full rounded-2xl lg:rounded-none overflow-hidden bg-[#0D0B0A] border border-[#F3ECE0]/12 lg:border-0 shadow-stage-inset lg:shadow-none select-none ${
              isComparing ? 'cursor-ew-resize touch-none' : ''
            }`}
          >
            {/* BEFORE (Original Unmodified Room) */}
            <img
              src={activePhotoUrl}
              alt="改造前实景窗户"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
              style={{
                filter: isNightMode
                  ? 'brightness(0.28) contrast(1.08) saturate(0.7)'
                  : 'none',
                transition: 'filter 240ms ease',
              }}
            />

            {/* AFTER (Isolated Lighting & Optical Stained-Glass Composite) */}
            <div
              className="absolute inset-0 w-full h-full overflow-hidden isolate"
              style={{
                clipPath: `inset(0 0 0 ${100 - compareSplitPct}%)`,
              }}
            >
              {/* Room Photograph with Physically Coherent Solar Color Temperature Grading */}
              <img
                src={activePhotoUrl}
                alt="改造后满洲窗实景"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
                style={{
                  filter: isNightMode
                    ? 'brightness(0.24) contrast(1.1) saturate(0.75)'
                    : roomDayFilter,
                  transition: 'filter 200ms ease',
                }}
              />

              {/* Hidden SVG Optical Filter Defs */}
              <svg className="sr-only" aria-hidden="true">
                <defs>
                  {/* Exterior Scene Refraction through Rolled / Frosted Cathedral Glass */}
                  <filter
                    id={sceneRefractFilterId}
                    x="-8%"
                    y="-8%"
                    width="116%"
                    height="116%"
                    colorInterpolationFilters="sRGB"
                  >
                    <feTurbulence
                      type={
                        activeScheme.glassTexture === 'water-ripple'
                          ? 'turbulence'
                          : 'fractalNoise'
                      }
                      baseFrequency={
                        activeScheme.glassTexture === 'water-ripple'
                          ? '0.018 0.056'
                          : activeScheme.glassTexture === 'frosted-matte'
                          ? '0.36 0.36'
                          : '0.012 0.022'
                      }
                      numOctaves={activeScheme.glassTexture === 'crystal' ? 1 : 2}
                      seed="11"
                      result="outdoorGlassNoise"
                    />
                    <feDisplacementMap
                      in="SourceGraphic"
                      in2="outdoorGlassNoise"
                      scale={
                        activeScheme.glassTexture === 'water-ripple'
                          ? 15
                          : activeScheme.glassTexture === 'frosted-matte'
                          ? 10
                          : 3
                      }
                      xChannelSelector="R"
                      yChannelSelector="G"
                      result="refractedScene"
                    />
                    <feGaussianBlur
                      in="refractedScene"
                      stdDeviation={
                        activeScheme.glassTexture === 'frosted-matte'
                          ? 4.6
                          : activeScheme.glassTexture === 'water-ripple'
                          ? 1.45
                          : 0.35
                      }
                    />
                  </filter>

                  {/* Antique Hand-Blown Glass Mineral Grain */}
                  <filter
                    id={patinaGrainFilterId}
                    x="0%"
                    y="0%"
                    width="100%"
                    height="100%"
                    colorInterpolationFilters="sRGB"
                  >
                    <feTurbulence
                      type="fractalNoise"
                      baseFrequency={`${glassOptics.patinaGrainFrequency} ${Number(
                        (glassOptics.patinaGrainFrequency * 1.18).toFixed(2)
                      )}`}
                      numOctaves="3"
                      seed="19"
                      result="rawGrain"
                    />
                    <feColorMatrix
                      in="rawGrain"
                      type="matrix"
                      values="
                        0.46 0.38 0.16 0 0.04
                        0.42 0.36 0.14 0 0.02
                        0.34 0.30 0.12 0 -0.02
                        0    0    0    0.68 0
                      "
                    />
                  </filter>

                  {/* Oblique Sunlit Micro-Dust Motes & Seed Bubbles */}
                  <filter
                    id={microDustFilterId}
                    x="0%"
                    y="0%"
                    width="100%"
                    height="100%"
                    colorInterpolationFilters="sRGB"
                  >
                    <feTurbulence
                      type="turbulence"
                      baseFrequency="0.76 0.84"
                      numOctaves="2"
                      seed="73"
                      result="speckNoise"
                    />
                    <feColorMatrix
                      in="speckNoise"
                      type="matrix"
                      values="
                        0 0 0 0 1.0
                        0 0 0 0 0.95
                        0 0 0 0 0.84
                        1.1 1.1 0.8 0 -2.24
                      "
                      result="sparseDustMotes"
                    />
                    <feTurbulence
                      type="fractalNoise"
                      baseFrequency="0.045 0.065"
                      numOctaves="3"
                      seed="31"
                      result="ageCloud"
                    />
                    <feColorMatrix
                      in="ageCloud"
                      type="matrix"
                      values="
                        0 0 0 0 0.96
                        0 0 0 0 0.90
                        0 0 0 0 0.78
                        0.30 0.24 0.14 0 -0.18
                      "
                      result="weatheredMist"
                    />
                    <feMerge>
                      <feMergeNode in="weatheredMist" />
                      <feMergeNode in="sparseDustMotes" />
                    </feMerge>
                  </filter>

                  {/* Soft Perimeter Sash Rebate Vignette */}
                  <radialGradient id={cornerPatinaGradId} cx="50%" cy="46%" r="68%">
                    <stop offset="0%" stopColor="#FFF8E7" stopOpacity="0" />
                    <stop offset="80%" stopColor="#3B2614" stopOpacity="0.05" />
                    <stop offset="100%" stopColor="#1C1006" stopOpacity="0.20" />
                  </radialGradient>

                  {/* 3D Surface Relief Specular Luster */}
                  <filter
                    id={reliefLusterFilterId}
                    x="-4%"
                    y="-4%"
                    width="108%"
                    height="108%"
                    colorInterpolationFilters="sRGB"
                  >
                    <feTurbulence
                      type={
                        glassOptics.reliefMode === 'ice-crackle-ridges'
                          ? 'turbulence'
                          : 'fractalNoise'
                      }
                      baseFrequency={glassOptics.reliefTurbulenceFreq}
                      numOctaves={
                        glassOptics.reliefMode === 'ice-crackle-ridges' ? 3 : 2
                      }
                      seed={
                        glassOptics.reliefMode === 'ice-crackle-ridges' ? 29 : 14
                      }
                      result="reliefBumpMap"
                    />
                    <feSpecularLighting
                      in="reliefBumpMap"
                      surfaceScale={glassOptics.reliefSurfaceScale}
                      specularConstant="1.35"
                      specularExponent={glassOptics.reliefSpecularExponent}
                      lightingColor="#FFFDF6"
                      result="specularLuster"
                    >
                      <feDistantLight
                        azimuth={132 + Math.round(sunState.offsetX * 1.1)}
                        elevation={Math.max(18, Math.round(sunState.solarElevationDeg))}
                      />
                    </feSpecularLighting>
                    <feComposite
                      in="specularLuster"
                      in2="SourceAlpha"
                      operator="in"
                      result="clippedSpecular"
                    />
                  </filter>
                </defs>
              </svg>

              {/* Coordinated Side Bay Window Sashes (Old Community Bay Window) */}
              {!scene.customImageUrl && scene.id === 'old-community-bay' && (
                <div className="absolute inset-0 pointer-events-none">
                  {[
                    'polygon(35.0% 16.5%, 39.2% 17.6%, 39.2% 31.8%, 35.0% 31.5%)',
                    'polygon(35.0% 32.8%, 39.2% 32.9%, 39.2% 48.0%, 35.0% 48.2%)',
                    'polygon(35.0% 49.3%, 39.2% 49.2%, 39.2% 63.3%, 35.0% 64.2%)',
                    'polygon(71.5% 17.5%, 75.8% 16.1%, 75.8% 31.2%, 71.5% 31.8%)',
                    'polygon(71.5% 33.0%, 75.8% 32.3%, 75.8% 47.6%, 71.5% 47.8%)',
                  ].map((clipPoly, idx) => (
                    <div
                      key={`side-sash-${idx}`}
                      style={{ clipPath: clipPoly }}
                      className="absolute inset-0"
                    >
                      <img
                        src={activePhotoUrl}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover"
                        style={{
                          filter: `url(#${sceneRefractFilterId}) brightness(${
                            isNightMode ? 0.34 : 1.15
                          })`,
                        }}
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          backgroundColor: idx % 2 === 1 ? causticSecondary : causticAccent,
                          opacity: isNightMode ? 0.22 : 0.26 * causticChromaScale,
                          mixBlendMode: isNightMode ? 'screen' : 'multiply',
                        }}
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          boxShadow: 'inset 0 0 6px rgba(28,16,8,0.42)',
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* True 3D Perspective-Warped Dual-Layer Real Cantonese Stained-Glass Window */}
              <div
                style={{ clipPath: windowClipPolygon }}
                className="absolute inset-0 w-full h-full pointer-events-none isolate"
              >
                {/* 1. Real Exterior Sky & Trees Refracted Through Cathedral Glass */}
                <img
                  src={activePhotoUrl}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    filter: isNightMode
                      ? `url(#${sceneRefractFilterId}) brightness(0.32) contrast(1.06) saturate(0.7)`
                      : `url(#${sceneRefractFilterId}) brightness(${(
                          1.18 + noonFactor * 0.1 - sunsetFactor * 0.06
                        ).toFixed(2)}) contrast(0.92) saturate(0.95)`,
                    transform: 'scale(1.012)',
                  }}
                />

                {/* Backlit Sky Luminance Diffusion (Morning Cool -> Noon Pure -> Sunset Golden) */}
                {!isNightMode ? (
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(var(--in-oklab) 180deg, ${
                        sunsetFactor > 0.2
                          ? `rgba(255, 224, 176, ${(0.24 + sunsetFactor * 0.14).toFixed(2)})`
                          : morningFactor > 0.2
                          ? `rgba(228, 242, 255, ${(0.24 + morningFactor * 0.12).toFixed(2)})`
                          : 'rgba(255, 253, 246, 0.30)'
                      } 0%, rgba(255, 248, 232, 0.16) 58%, rgba(255, 242, 218, 0.08) 100%)`,
                      mixBlendMode: 'screen',
                    }}
                  />
                ) : (
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(var(--in-oklab) 180deg, rgba(14, 22, 44, 0.64) 0%, rgba(26, 20, 32, 0.48) 100%)',
                    }}
                  />
                )}

                {/* 2A. Optical Transmission Stained-Glass Plane (True Subtractive Multiply over Outdoor Sky & Trees!) */}
                <div
                  key={`${windowCrossfadeKey}-glass`}
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: perspectiveMatrix,
                    mixBlendMode: isNightMode ? 'normal' : 'multiply',
                  }}
                  className={`absolute top-0 left-0 grid ${gridClass} optical-crossfade`}
                >
                  {Array.from({ length: paneCount }).map((_, paneIdx) => (
                    <RealManchurianWindowLayer
                      key={paneIdx}
                      patternId={activeScheme.patternId}
                      glassTexture={activeScheme.glassTexture}
                      regionColors={activeScheme.regionColors}
                      useCustomColors={useCustomColors}
                      mode="window"
                      layer="glass"
                      glassOpacity={isNightMode ? glassBaseOpacity * 0.78 : glassBaseOpacity}
                      glassFilter={isNightMode ? glassNightFilter : glassDayFilter}
                      cropHalfSingleSash={sashLayout.cropHalfSingleSash}
                    />
                  ))}
                </div>

                {/* 2B. Subtle Frosted Daylight Scatter Pass (keeps stained glass luminous over dark foliage/dusk) */}
                {!isNightMode && (
                  <div
                    key={`${windowCrossfadeKey}-scatter`}
                    style={{
                      width: `${stageSize.width}px`,
                      height: `${stageSize.height}px`,
                      transformOrigin: '0 0',
                      transform: perspectiveMatrix,
                      opacity:
                        activeScheme.glassTexture === 'frosted-matte'
                          ? 0.28
                          : scene.id === 'street-narrow-nosill'
                          ? 0.24
                          : 0.16,
                    }}
                    className={`absolute top-0 left-0 grid ${gridClass} optical-crossfade`}
                  >
                    {Array.from({ length: paneCount }).map((_, paneIdx) => (
                      <RealManchurianWindowLayer
                        key={paneIdx}
                        patternId={activeScheme.patternId}
                        glassTexture={activeScheme.glassTexture}
                        regionColors={activeScheme.regionColors}
                        useCustomColors={useCustomColors}
                        mode="window"
                        layer="glass"
                        glassOpacity={1}
                        glassFilter={glassDayFilter}
                        cropHalfSingleSash={sashLayout.cropHalfSingleSash}
                      />
                    ))}
                  </div>
                )}

                {/* 2C. Decontaminated Carved Rosewood Frame & Mullions Plane */}
                <div
                  key={`${windowCrossfadeKey}-wood`}
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: perspectiveMatrix,
                  }}
                  className={`absolute top-0 left-0 grid ${gridClass} optical-crossfade`}
                >
                  {Array.from({ length: paneCount }).map((_, paneIdx) => (
                    <RealManchurianWindowLayer
                      key={paneIdx}
                      patternId={activeScheme.patternId}
                      glassTexture={activeScheme.glassTexture}
                      regionColors={activeScheme.regionColors}
                      useCustomColors={useCustomColors}
                      mode="window"
                      layer="wood"
                      woodFilter={isNightMode ? woodNightFilter : woodDayFilter}
                      cropHalfSingleSash={sashLayout.cropHalfSingleSash}
                    />
                  ))}
                </div>

                {/* 2D. Physical Atmospheric Sky Halation / Light-Wrap Across Backlit Mullions */}
                {!isNightMode && (
                  <img
                    src={activePhotoUrl}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    style={{
                      filter: `blur(6px) brightness(${(1.12 + noonFactor * 0.12).toFixed(2)})`,
                      opacity: scene.id === 'street-narrow-nosill' ? 0.11 : 0.16,
                      mixBlendMode: 'screen',
                      transform: 'scale(1.015)',
                    }}
                  />
                )}

                {/* 3. Subtle Thick-Glass Edge Refraction Ghosting Layer (Glass Channel Only) */}
                <div
                  data-testid="thick-glass-edge-ghost-layer"
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: `${perspectiveMatrix} translate3d(${Number(
                      (
                        glassOptics.ghostOffsetX *
                          0.32 *
                          (sunState.offsetX >= 0 ? 1 : -1)
                      ).toFixed(2)
                    )}px, ${Number((glassOptics.ghostOffsetY * 0.32).toFixed(2))}px, 0) scale(1.002)`,
                    backdropFilter: `blur(${glassOptics.ghostBackdropBlurPx}px) saturate(1.1)`,
                    WebkitBackdropFilter: `blur(${glassOptics.ghostBackdropBlurPx}px) saturate(1.1)`,
                    opacity: Number((glassOptics.ghostEdgeOpacity * 0.24).toFixed(2)),
                    mixBlendMode: isNightMode ? 'screen' : 'soft-light',
                    maskImage:
                      'radial-gradient(ellipse 88% 88% at 50% 50%, rgba(0,0,0,0.06) 55%, rgba(0,0,0,0.68) 86%, rgba(0,0,0,0.92) 100%)',
                    WebkitMaskImage:
                      'radial-gradient(ellipse 88% 88% at 50% 50%, rgba(0,0,0,0.06) 55%, rgba(0,0,0,0.68) 86%, rgba(0,0,0,0.92) 100%)',
                  }}
                  className={`absolute top-0 left-0 grid ${gridClass}`}
                >
                  {Array.from({ length: paneCount }).map((_, paneIdx) => (
                    <div key={paneIdx} className="w-full h-full overflow-hidden">
                      <img
                        src={realWindowAsset.glassSrc}
                        alt=""
                        aria-hidden="true"
                        className="w-full h-full object-fill"
                      />
                    </div>
                  ))}
                </div>

                {/* 4. Grazing Fresnel Specular Glass Reflection */}
                <div
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: perspectiveMatrix,
                    background: isNightMode
                      ? 'linear-gradient(135deg, rgba(255,232,188,0.12) 0%, rgba(255,255,255,0) 46%, rgba(255,216,158,0.08) 100%)'
                      : `linear-gradient(${
                          122 + Math.round(sunState.offsetX * 0.18)
                        }deg, rgba(255,255,255,0) 14%, rgba(255,253,246,${Number(
                          (glassOptics.fresnelSheenOpacity * 0.65).toFixed(2)
                        )}) 24%, rgba(255,252,244,${Number(
                          (glassOptics.fresnelSheenOpacity * 0.12).toFixed(2)
                        )}) 35%, rgba(255,255,255,0) 52%, rgba(255,252,244,${Number(
                          (glassOptics.fresnelSheenOpacity * 0.30).toFixed(2)
                        )}) 66%, rgba(255,255,255,0) 78%)`,
                  }}
                  className="absolute top-0 left-0"
                />

                {/* 5. Pattern- & Texture-Specific 3D Surface Relief Luster */}
                <div
                  data-testid="glass-relief-luster-layer"
                  data-relief-mode={glassOptics.reliefMode}
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: perspectiveMatrix,
                    opacity: Number((glassOptics.reliefLusterOpacity * 0.48).toFixed(2)),
                    mixBlendMode:
                      glassOptics.reliefMode === 'ice-crackle-ridges'
                        ? 'screen'
                        : 'soft-light',
                    maskImage: glassOptics.reliefMaskCss,
                    WebkitMaskImage: glassOptics.reliefMaskCss,
                  }}
                  className={`absolute top-0 left-0 grid ${gridClass} pointer-events-none`}
                >
                  {Array.from({ length: paneCount }).map((_, paneIdx) => (
                    <div
                      key={paneIdx}
                      className="relative w-full h-full overflow-hidden"
                      style={{ filter: `url(#${reliefLusterFilterId})` }}
                    >
                      <img
                        src={realWindowAsset.glassSrc}
                        alt=""
                        aria-hidden="true"
                        className="w-full h-full object-fill"
                      />
                    </div>
                  ))}
                </div>

                {/* 6. Hand-Blown Antique Glass Mineral Grain & Rebate Vignette */}
                <div
                  data-testid="glass-patina-grain-layer"
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: perspectiveMatrix,
                  }}
                  className="absolute top-0 left-0 pointer-events-none"
                >
                  <svg
                    viewBox="0 0 240 300"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full"
                    style={{
                      opacity: Number((glassOptics.patinaGrainOpacity * 0.65).toFixed(2)),
                      mixBlendMode: 'overlay',
                    }}
                  >
                    <rect
                      x="0"
                      y="0"
                      width="240"
                      height="300"
                      filter={`url(#${patinaGrainFilterId})`}
                    />
                  </svg>

                  <svg
                    viewBox="0 0 240 300"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full"
                    style={{
                      opacity: Number((glassOptics.microDustSpeckOpacity * 0.65).toFixed(2)),
                      mixBlendMode: isNightMode ? 'soft-light' : 'screen',
                      maskImage: `radial-gradient(ellipse 88% 82% at ${
                        50 + Math.round(sunState.offsetX * 0.3)
                      }% 38%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,0.25) 100%)`,
                      WebkitMaskImage: `radial-gradient(ellipse 88% 82% at ${
                        50 + Math.round(sunState.offsetX * 0.3)
                      }% 38%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,0.25) 100%)`,
                    }}
                  >
                    <rect
                      x="0"
                      y="0"
                      width="240"
                      height="300"
                      filter={`url(#${microDustFilterId})`}
                    />
                  </svg>

                  <svg
                    viewBox="0 0 240 300"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full"
                    style={{
                      opacity: Number((glassOptics.cornerAgeVignetteOpacity * 0.5).toFixed(2)),
                      mixBlendMode: 'multiply',
                    }}
                  >
                    <rect
                      x="0"
                      y="0"
                      width="240"
                      height="300"
                      fill={`url(#${cornerPatinaGradId})`}
                    />
                  </svg>
                </div>

                {/* 7. Subtle Recessed Architectural Top-Lintel Shadow (Zero Sticker Outline) */}
                <div
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: perspectiveMatrix,
                    boxShadow:
                      'inset 0 3px 6px rgba(28,18,10,0.28), inset 0 -1px 4px rgba(28,18,10,0.16), inset 2px 0 4px rgba(28,18,10,0.18), inset -2px 0 4px rgba(28,18,10,0.18)',
                  }}
                  className="absolute top-0 left-0"
                />
              </div>

              {/* 8. Alpha-Matted Foreground Potted Plant Occlusion (Urban Village Flat — Zero White Box!) */}
              {!scene.customImageUrl && scene.id === 'urban-village-flat' && (
                <img
                  src={flatPlantFgUrl}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  style={{
                    filter: isNightMode
                      ? 'brightness(0.24) contrast(1.1) saturate(0.75)'
                      : roomDayFilter,
                  }}
                />
              )}

              {/* ========================================================================
                  TASK P0-2: Physically Coherent Optical Caustics & Color-Temp Atmosphere
                  - ZERO pasted window JPG stickers
                  - ZERO "two suns" contradiction (strictly aligned to baked-in room light!)
                  - Borderless multi-stop `in oklab` radial chromatic caustics
                  - Solar slider drives physical altitude (sill reach) + Kelvin color temp
                 ======================================================================== */}
              {!isNightMode && sunState.rayOpacity > 0 && (
                <div
                  data-testid="sunlight-projection-overlay"
                  className="absolute inset-0 pointer-events-none"
                >
                  {/* 0. Physical Sky Color-Temperature Wash (5500K Cool Morning -> 5800K Noon -> 3200K Golden Sunset) */}
                  {morningFactor > 0.02 && (
                    <div
                      style={{
                        background: `linear-gradient(var(--in-oklab) 115deg, rgba(196, 224, 255, ${(
                          morningFactor * 0.20
                        ).toFixed(3)}) 0%, rgba(226, 240, 255, ${(
                          morningFactor * 0.08
                        ).toFixed(3)}) 52%, rgba(36, 48, 72, ${(
                          morningFactor * 0.14
                        ).toFixed(3)}) 100%)`,
                        mixBlendMode: 'soft-light',
                      }}
                      className="absolute inset-0"
                    />
                  )}
                  {sunsetFactor > 0.02 && (
                    <>
                      <div
                        style={{
                          background: `radial-gradient(var(--in-oklab) ellipse 85% 78% at ${(
                            (winLeft + winRight) /
                            2
                          ).toFixed(1)}% ${(winTop + winHeight * 0.55).toFixed(
                            1
                          )}%, rgba(255, 184, 92, ${(sunsetFactor * 0.28).toFixed(
                            3
                          )}) 0%, rgba(224, 118, 52, ${(sunsetFactor * 0.14).toFixed(
                            3
                          )}) 44%, rgba(36, 24, 42, ${(sunsetFactor * 0.24).toFixed(
                            3
                          )}) 100%)`,
                          mixBlendMode: 'soft-light',
                        }}
                        className="absolute inset-0"
                      />
                      <div
                        style={{
                          background: `linear-gradient(var(--in-oklab) 180deg, rgba(255, 166, 78, ${(
                            sunsetFactor * 0.12
                          ).toFixed(3)}) 0%, rgba(196, 98, 42, ${(
                            sunsetFactor * 0.10
                          ).toFixed(3)}) 60%, rgba(28, 18, 28, ${(
                            sunsetFactor * 0.22
                          ).toFixed(3)}) 100%)`,
                          mixBlendMode: 'multiply',
                        }}
                        className="absolute inset-0"
                      />
                    </>
                  )}

                  {/* SCENE 1: Old Community Bay Window — Chromatic Caustics strictly on Oak Sill & Existing Sunlit Left Alcove Wall */}
                  {!scene.customImageUrl && scene.id === 'old-community-bay' && (
                    <>
                      {/* Horizontal Oak Sill Pure Chromatic Caustic (stretches forward as solar altitude drops) */}
                      <div
                        style={{
                          background: [
                            `radial-gradient(var(--in-oklab) ellipse ${(18 + lowSunStretch * 6).toFixed(1)}% ${(3.2 + lowSunStretch * 2.2).toFixed(1)}% at ${(48 - lowSunStretch * 5).toFixed(1)}% ${(66.6 + lowSunStretch * 2.0).toFixed(1)}%, ${hexToRgba(causticPrimary, 0.42 * causticStrength)} 0%, ${hexToRgba(causticPrimary, 0.16 * causticStrength)} 48%, transparent 100%)`,
                            `radial-gradient(var(--in-oklab) ellipse ${(16 + lowSunStretch * 5).toFixed(1)}% ${(2.8 + lowSunStretch * 1.9).toFixed(1)}% at ${(58 - lowSunStretch * 4).toFixed(1)}% ${(66.3 + lowSunStretch * 1.8).toFixed(1)}%, ${hexToRgba(causticSecondary, 0.38 * causticStrength)} 0%, ${hexToRgba(causticSecondary, 0.14 * causticStrength)} 48%, transparent 100%)`,
                            `radial-gradient(var(--in-oklab) ellipse ${(14 + lowSunStretch * 4).toFixed(1)}% ${(2.6 + lowSunStretch * 1.8).toFixed(1)}% at ${(38 - lowSunStretch * 3).toFixed(1)}% ${(67.2 + lowSunStretch * 2.1).toFixed(1)}%, ${hexToRgba(causticAccent, 0.34 * causticStrength)} 0%, ${hexToRgba(causticAccent, 0.12 * causticStrength)} 46%, transparent 100%)`,
                          ].join(', '),
                          mixBlendMode: 'color',
                        }}
                        className="absolute inset-0 optical-layer-transition"
                      />
                      {/* Subtle Luminous Sunlight Shimmer on Oak Sill Wood Grain */}
                      <div
                        style={{
                          background: [
                            `radial-gradient(var(--in-oklab) ellipse ${(22 + lowSunStretch * 7).toFixed(1)}% ${(3.4 + lowSunStretch * 2.2).toFixed(1)}% at ${(49 - lowSunStretch * 4).toFixed(1)}% ${(66.8 + lowSunStretch * 1.9).toFixed(1)}%, ${hexToRgba(causticSecondary, (0.20 + noonFactor * 0.10 + sunsetFactor * 0.08) * causticStrength)} 0%, ${hexToRgba(causticPrimary, 0.12 * causticStrength)} 46%, transparent 100%)`,
                          ].join(', '),
                          mixBlendMode: 'screen',
                        }}
                        className="absolute inset-0 optical-layer-transition"
                      />
                      {/* Soft Chromatic Kiss ONLY on the Already-Sunlit Left Dappled Plaster Wall (zero conflict with shadowed right wall!) */}
                      <div
                        style={{
                          background: [
                            `radial-gradient(var(--in-oklab) ellipse 6.5% ${(16 + lowSunStretch * 8).toFixed(1)}% at 23.5% ${(43 + lowSunStretch * 4).toFixed(1)}%, ${hexToRgba(causticPrimary, (0.14 + lowSunStretch * 0.18) * causticStrength)} 0%, ${hexToRgba(causticSecondary, (0.08 + lowSunStretch * 0.10) * causticStrength)} 52%, transparent 100%)`,
                            `radial-gradient(var(--in-oklab) ellipse 5.5% ${(12 + lowSunStretch * 6).toFixed(1)}% at 22.8% ${(55 + lowSunStretch * 3).toFixed(1)}%, ${hexToRgba(causticAccent, (0.12 + lowSunStretch * 0.14) * causticStrength)} 0%, transparent 100%)`,
                          ].join(', '),
                          mixBlendMode: 'color',
                        }}
                        className="absolute inset-0 optical-layer-transition"
                      />
                      <div
                        style={{
                          background: `radial-gradient(var(--in-oklab) ellipse 7% ${(17 + lowSunStretch * 7).toFixed(1)}% at 23.2% ${(45 + lowSunStretch * 3).toFixed(1)}%, ${hexToRgba(sunsetFactor > 0.25 ? '#FFBF66' : causticSecondary, (0.08 + lowSunStretch * 0.14) * causticStrength)} 0%, transparent 100%)`,
                          mixBlendMode: 'soft-light',
                        }}
                        className="absolute inset-0 optical-layer-transition"
                      />
                    </>
                  )}

                  {/* SCENE 2: Urban Village Flat — Chromatic Wash on Oak Desk & Bright Left Plaster Column */}
                  {!scene.customImageUrl && scene.id === 'urban-village-flat' && (
                    <>
                      <div
                        style={{
                          background: [
                            `radial-gradient(var(--in-oklab) ellipse ${(16 + lowSunStretch * 6).toFixed(1)}% ${(6.5 + lowSunStretch * 2.5).toFixed(1)}% at ${(79 - lowSunStretch * 7).toFixed(1)}% ${(81 + lowSunStretch * 2.5).toFixed(1)}%, ${hexToRgba(causticPrimary, 0.36 * causticStrength)} 0%, ${hexToRgba(causticPrimary, 0.12 * causticStrength)} 52%, transparent 100%)`,
                            `radial-gradient(var(--in-oklab) ellipse ${(14 + lowSunStretch * 5).toFixed(1)}% ${(5.5 + lowSunStretch * 2.2).toFixed(1)}% at ${(70 - lowSunStretch * 6).toFixed(1)}% ${(84 + lowSunStretch * 2.0).toFixed(1)}%, ${hexToRgba(causticSecondary, 0.32 * causticStrength)} 0%, transparent 100%)`,
                            `radial-gradient(var(--in-oklab) ellipse ${(12 + lowSunStretch * 4).toFixed(1)}% ${(5.0 + lowSunStretch * 2.0).toFixed(1)}% at ${(86 - lowSunStretch * 5).toFixed(1)}% ${(78 + lowSunStretch * 1.5).toFixed(1)}%, ${hexToRgba(causticAccent, 0.28 * causticStrength)} 0%, transparent 100%)`,
                            `radial-gradient(var(--in-oklab) ellipse 6.5% ${(18 + lowSunStretch * 6).toFixed(1)}% at 66% ${(44 + lowSunStretch * 4).toFixed(1)}%, ${hexToRgba(causticSecondary, (0.14 + lowSunStretch * 0.12) * causticStrength)} 0%, transparent 100%)`,
                          ].join(', '),
                          mixBlendMode: 'color',
                        }}
                        className="absolute inset-0 optical-layer-transition"
                      />
                      <div
                        style={{
                          background: `radial-gradient(var(--in-oklab) ellipse ${(20 + lowSunStretch * 7).toFixed(1)}% ${(7.5 + lowSunStretch * 2.5).toFixed(1)}% at ${(77 - lowSunStretch * 6).toFixed(1)}% ${(82 + lowSunStretch * 2).toFixed(1)}%, ${hexToRgba(sunsetFactor > 0.2 ? '#FFC478' : causticSecondary, (0.14 + lowSunStretch * 0.10) * causticStrength)} 0%, transparent 100%)`,
                          mixBlendMode: 'screen',
                        }}
                        className="absolute inset-0 optical-layer-transition"
                      />
                    </>
                  )}

                  {/* SCENE 3: Narrow Street Window — Soft Chromatic Caustic on Warm Wooden Floorboards Directly Beneath Window */}
                  {!scene.customImageUrl && scene.id === 'street-narrow-nosill' && (
                    <>
                      <div
                        style={{
                          background: [
                            `radial-gradient(var(--in-oklab) ellipse ${(15 + lowSunStretch * 5).toFixed(1)}% ${(5.0 + lowSunStretch * 3.0).toFixed(1)}% at 50% ${(87 + lowSunStretch * 3.2).toFixed(1)}%, ${hexToRgba(causticPrimary, 0.36 * causticStrength)} 0%, ${hexToRgba(causticPrimary, 0.12 * causticStrength)} 52%, transparent 100%)`,
                            `radial-gradient(var(--in-oklab) ellipse ${(13 + lowSunStretch * 4).toFixed(1)}% ${(4.2 + lowSunStretch * 2.6).toFixed(1)}% at 43% ${(88.5 + lowSunStretch * 3.0).toFixed(1)}%, ${hexToRgba(causticAccent, 0.30 * causticStrength)} 0%, transparent 100%)`,
                            `radial-gradient(var(--in-oklab) ellipse ${(13 + lowSunStretch * 4).toFixed(1)}% ${(4.2 + lowSunStretch * 2.6).toFixed(1)}% at 57% ${(88.5 + lowSunStretch * 3.0).toFixed(1)}%, ${hexToRgba(causticSecondary, 0.32 * causticStrength)} 0%, transparent 100%)`,
                          ].join(', '),
                          mixBlendMode: 'color',
                        }}
                        className="absolute inset-0 optical-layer-transition"
                      />
                      <div
                        style={{
                          background: `radial-gradient(var(--in-oklab) ellipse ${(19 + lowSunStretch * 6).toFixed(1)}% ${(5.5 + lowSunStretch * 3.0).toFixed(1)}% at 50% ${(88 + lowSunStretch * 3).toFixed(1)}%, ${hexToRgba(causticSecondary, (0.16 + lowSunStretch * 0.10) * causticStrength)} 0%, transparent 100%)`,
                          mixBlendMode: 'screen',
                        }}
                        className="absolute inset-0 optical-layer-transition"
                      />
                    </>
                  )}

                  {/* Custom Uploaded Window Scene — Adaptive Chromatic Sill Pool */}
                  {scene.customImageUrl && (
                    <div
                      style={{
                        background: [
                          `radial-gradient(var(--in-oklab) ellipse ${(winWidth * 0.42).toFixed(1)}% ${(5.5 + lowSunStretch * 3).toFixed(1)}% at ${((winLeft + winRight) / 2).toFixed(1)}% ${Math.min(92, winBottom + 5 + lowSunStretch * 3).toFixed(1)}%, ${hexToRgba(causticPrimary, 0.34 * causticStrength)} 0%, ${hexToRgba(causticSecondary, 0.16 * causticStrength)} 48%, transparent 100%)`,
                        ].join(', '),
                        mixBlendMode: 'color',
                      }}
                      className="absolute inset-0 optical-layer-transition"
                    />
                  )}
                </div>
              )}

              {/* Realistic Night Mode: Warm 2700K Interior Ambient Lamp Pool */}
              {isNightMode && (
                <div
                  data-testid="night-lamp-halo"
                  className="absolute inset-0 pointer-events-none"
                >
                  <div
                    style={{
                      background: `radial-gradient(var(--in-oklab) ellipse 44% 38% at ${(
                        (winLeft + winRight) /
                        2
                      ).toFixed(1)}% ${Math.min(78, winBottom + 5).toFixed(
                        1
                      )}%, rgba(251, 191, 36, 0.32) 0%, rgba(217, 119, 6, 0.15) 38%, rgba(140, 45, 40, 0.05) 64%, transparent 88%)`,
                      mixBlendMode: 'screen',
                    }}
                    className="absolute inset-0"
                  />
                  <div
                    style={{
                      background: `radial-gradient(var(--in-oklab) ellipse 68% 58% at ${(
                        (winLeft + winRight) /
                        2
                      ).toFixed(1)}% ${Math.min(76, winBottom + 3).toFixed(
                        1
                      )}%, rgba(255, 214, 153, 0.22) 0%, rgba(180, 95, 38, 0.08) 54%, transparent 86%)`,
                      mixBlendMode: 'soft-light',
                    }}
                    className="absolute inset-0"
                  />
                  {!scene.customImageUrl && scene.id === 'street-narrow-nosill' && (
                    <div
                      style={{
                        background:
                          'radial-gradient(var(--in-oklab) ellipse 26% 36% at 95% 28%, rgba(255, 218, 148, 0.42) 0%, rgba(235, 152, 62, 0.16) 46%, transparent 84%)',
                        mixBlendMode: 'screen',
                      }}
                      className="absolute inset-0"
                    />
                  )}
                </div>
              )}
            </div>

            {/* Interactive Brass-Blade Comparison Divider Handle */}
            {isComparing && (
              <div
                style={{ left: `${100 - compareSplitPct}%` }}
                className="absolute z-30 top-0 bottom-0 w-px bg-[#E8C984] shadow-[0_0_12px_rgba(207,169,98,0.85)] flex items-center justify-center"
              >
                <div className="px-3 py-1.5 rounded-full studio-glass-hud text-[#F3ECE0] border-[#CFA962]/60 text-[0.6875rem] font-medium whitespace-nowrap">
                  原窗 ⇆ 满洲窗
                </div>
              </div>
            )}

            {/* Desktop Floating Top-Left Title & Live Optical Telemetry HUD */}
            <div className="hidden lg:flex absolute top-3.5 left-3.5 z-20 items-center gap-3 px-4 py-2 rounded-full studio-glass-hud pointer-events-none">
              <h1 className="font-serif-cn text-[0.9375rem] font-semibold tracking-[0.04em] text-[#F3ECE0]">
                {activeScheme.title}
              </h1>
              <span className="w-px h-3.5 bg-[#F3ECE0]/18" />
              <div className="flex items-center gap-2 text-[0.75rem] text-[#CFA962]">
                {isNightMode ? (
                  <span className="font-mono-num">夜阑 2700K</span>
                ) : (
                  <>
                    <SlidingNumber value={sunState.formattedTime} />
                    <span className="text-[#8E8579]">·</span>
                    <SlidingNumber value={sunState.colorTempK} suffix="K" />
                  </>
                )}
              </div>
            </div>

            {/* Desktop Floating Top-Right Day/Night, Compare & Immersive Toggle HUD */}
            <div className="hidden lg:flex absolute top-3.5 right-3.5 z-20 items-center gap-1.5">
              <div className="inline-flex items-center p-1 rounded-full studio-glass-hud">
                <button
                  type="button"
                  onClick={() => onToggleNightMode(false)}
                  className={`min-h-[28px] inline-flex items-center gap-1 px-2.5 text-[0.75rem] font-medium rounded-full cursor-pointer ${
                    !isNightMode
                      ? 'bg-[#2B2621] text-[#F3ECE0] border border-[#CFA962]/40'
                      : 'text-[#9D9386] hover:text-[#F3ECE0]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 text-[#E8B85A]" />
                  <span>日间</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleNightMode(true)}
                  className={`min-h-[28px] inline-flex items-center gap-1 px-2.5 text-[0.75rem] font-medium rounded-full cursor-pointer ${
                    isNightMode
                      ? 'bg-[#2B2621] text-[#F3ECE0] border border-[#CFA962]/40'
                      : 'text-[#9D9386] hover:text-[#F3ECE0]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 text-[#CFA962]" />
                  <span>夜间</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleCompare}
                className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 text-[0.75rem] font-medium rounded-full cursor-pointer ${
                  isComparing
                    ? 'btn-lacquer text-[#F3ECE0]'
                    : 'studio-glass-hud text-[#F3ECE0] hover:border-[#CFA962]/45'
                }`}
              >
                <SplitSquareHorizontal className="w-3.5 h-3.5 text-[#CFA962]" />
                <span>{isComparing ? '退出' : '对比'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsPanelOpen((v) => !v)}
                aria-label={isPanelOpen ? '收起搭配面板' : '展开搭配面板'}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 text-[0.75rem] font-medium rounded-full studio-glass-hud text-[#F3ECE0] hover:border-[#CFA962]/45 cursor-pointer"
              >
                {isPanelOpen ? (
                  <>
                    <PanelRightClose className="w-3.5 h-3.5 text-[#CFA962]" />
                    <span>沉浸</span>
                  </>
                ) : (
                  <>
                    <PanelRightOpen className="w-3.5 h-3.5 text-[#CFA962]" />
                    <span>详情</span>
                  </>
                )}
              </button>
            </div>

            {/* Desktop Floating Bottom 「日晷光谱灵动坞」 (Solar Dial + Magnetic 3-Scheme Dock) */}
            <div className="hidden lg:block absolute bottom-3.5 inset-x-3.5 z-20">
              <div className="studio-glass-hud rounded-2xl px-4 py-3 flex items-center justify-between gap-5">
                {/* Left: Astronomical Solar Kelvin Spectrum Scrubber */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {[
                        { label: '晨光', val: 8.5, night: false },
                        { label: '正午', val: 13.0, night: false },
                        { label: '夕照', val: 16.5, night: false },
                        { label: '夜阑', val: 16.5, night: true },
                      ].map((preset) => {
                        const active =
                          preset.night === isNightMode &&
                          (preset.night || Math.abs(hour - preset.val) < 0.3);
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                              onToggleNightMode(preset.night);
                              if (!preset.night) onChangeHour(preset.val);
                            }}
                            className={`min-h-[26px] px-2.5 text-[0.6875rem] rounded-full border cursor-pointer ${
                              active
                                ? 'bg-[#2B2621] text-[#CFA962] font-semibold border-[#CFA962]/55'
                                : 'bg-transparent border-transparent text-[#A99F91] hover:text-[#F3ECE0] hover:bg-[#F3ECE0]/[0.06]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-[0.6875rem] font-mono-num text-[#9D9386] whitespace-nowrap">
                      {isNightMode ? '2700K 暖灯' : `${sunState.ambientLabel} · 仰角 ${Math.round(sunState.solarElevationDeg)}°`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-[0.6875rem] font-mono-num text-[#8E8579]">08:00</span>
                    <input
                      id="sunlight-time-slider"
                      type="range"
                      min={8}
                      max={18}
                      step={0.25}
                      value={hour}
                      disabled={isNightMode}
                      onChange={(e) => {
                        onToggleNightMode(false);
                        onChangeHour(parseFloat(e.target.value));
                      }}
                      aria-label="调节日间光影时间点"
                      className="solar-spectrum-slider flex-1 h-4 cursor-pointer disabled:opacity-35"
                    />
                    <span className="text-[0.6875rem] font-mono-num text-[#8E8579]">18:00</span>
                  </div>
                </div>

                <div className="w-px h-11 bg-[#F3ECE0]/12 shrink-0" />

                {/* Right: Magnetic 3-Scheme Glass Specimen Dock */}
                <div className="flex items-center gap-2 shrink-0">
                  {schemes.map((scheme) => {
                    const isSelected = scheme.id === activeScheme.id;
                    const schemeCost = SOFT_FURNISHING_CATALOG.filter((i) =>
                      scheme.itemIds.includes(i.id)
                    ).reduce((acc, i) => acc + i.price, 0);
                    const schemePattern = PATTERN_TEMPLATES.find(
                      (p) => p.id === scheme.patternId
                    );
                    return (
                      <motion.button
                        key={scheme.id}
                        type="button"
                        whileHover={{ y: -3, scale: 1.03 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                        onClick={() => onSelectScheme(scheme.id)}
                        className={`flex items-center gap-2 p-1.5 pr-2.5 rounded-xl border cursor-pointer ${
                          isSelected
                            ? 'bg-[#2B2621]/95 text-[#F3ECE0] border-[#CFA962]/60 shadow-[0_6px_16px_-4px_rgba(0,0,0,0.75)]'
                            : 'bg-[#12100E]/60 border-[#F3ECE0]/10 text-[#A99F91] hover:text-[#F3ECE0] hover:border-[#F3ECE0]/25'
                        }`}
                      >
                        <div className="w-8 h-10 rounded-[3px] overflow-hidden border border-[#F3ECE0]/18 shrink-0 bg-[#0D0B0A]">
                          {scheme.useCustomColors ? (
                            <RealManchurianWindowLayer
                              patternId={scheme.patternId}
                              glassTexture={scheme.glassTexture}
                              regionColors={scheme.regionColors}
                              useCustomColors={true}
                              mode="specimen"
                            />
                          ) : (
                            <img
                              src={REAL_WINDOW_ASSETS[scheme.patternId].src}
                              alt={schemePattern?.name || '广式满洲窗'}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="text-left">
                          <div className="text-[0.75rem] font-serif-cn font-semibold leading-tight whitespace-nowrap">
                            {schemePattern?.name}
                          </div>
                          <div
                            className={`text-[0.6875rem] font-mono-num mt-0.5 ${
                              isSelected ? 'text-[#CFA962]' : 'text-[#787065]'
                            }`}
                          >
                            ¥{schemeCost}
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Solar Dial + 3-Scheme Strip (shown on < lg) */}
        <div className="lg:hidden mt-3.5 space-y-3">
          <div className="studio-panel rounded-2xl p-4 space-y-3">
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { label: '晨光', val: 8.5, night: false },
                { label: '正午', val: 13.0, night: false },
                { label: '夕照', val: 16.5, night: false },
                { label: '夜阑', val: 16.5, night: true },
              ].map((preset) => {
                const active =
                  preset.night === isNightMode &&
                  (preset.night || Math.abs(hour - preset.val) < 0.3);
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      onToggleNightMode(preset.night);
                      if (!preset.night) onChangeHour(preset.val);
                    }}
                    className={`min-h-[32px] px-2 py-1 text-[0.75rem] rounded-lg border cursor-pointer text-center ${
                      active
                        ? 'bg-[#2B2621] text-[#CFA962] font-semibold border-[#CFA962]/50'
                        : 'bg-[#12100E]/70 border-[#F3ECE0]/[0.08] text-[#9D9386]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[0.6875rem] font-mono-num text-[#787065]">08:00</span>
              <input
                type="range"
                min={8}
                max={18}
                step={0.25}
                value={hour}
                disabled={isNightMode}
                onChange={(e) => {
                  onToggleNightMode(false);
                  onChangeHour(parseFloat(e.target.value));
                }}
                aria-label="调节日间光影时间点（移动端）"
                className="solar-spectrum-slider flex-1 h-5 cursor-pointer disabled:opacity-35"
              />
              <span className="text-[0.6875rem] font-mono-num text-[#787065]">18:00</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {schemes.map((scheme) => {
              const isSelected = scheme.id === activeScheme.id;
              const schemeCost = SOFT_FURNISHING_CATALOG.filter((i) =>
                scheme.itemIds.includes(i.id)
              ).reduce((acc, i) => acc + i.price, 0);
              const schemePattern = PATTERN_TEMPLATES.find((p) => p.id === scheme.patternId);
              return (
                <button
                  key={scheme.id}
                  type="button"
                  onClick={() => onSelectScheme(scheme.id)}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-[#26211C] text-[#F3ECE0] border-[#CFA962]/55'
                      : 'bg-[#181512]/90 border-[#F3ECE0]/[0.08] text-[#B8AFA3]'
                  }`}
                >
                  <div className="w-10 h-12 rounded-[3px] overflow-hidden border border-[#F3ECE0]/15 bg-[#0D0B0A]">
                    <img
                      src={REAL_WINDOW_ASSETS[scheme.patternId].src}
                      alt={schemePattern?.name || '广式满洲窗'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-center">
                    <div className="text-[0.75rem] font-serif-cn font-semibold truncate">
                      {schemePattern?.name}
                    </div>
                    <div className="text-[0.6875rem] font-mono-num text-[#CFA962]">
                      ¥{schemeCost}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Collapsible Floating Frosted-Glass Optical Inspector Blade */}
        <AnimatePresence initial={false}>
          {isPanelOpen && (
            <motion.aside
              key="preview-blade"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="mt-4 lg:mt-0 lg:absolute lg:top-3.5 lg:right-3.5 lg:bottom-3.5 lg:w-[320px] z-20"
            >
              <SpotlightPanel className="h-full rounded-2xl p-5 flex flex-col justify-between overflow-y-auto backdrop-blur-2xl bg-[#181512]/90">
                <div className="divide-y divide-[#F3ECE0]/[0.08]">
                  {/* Specimen & Motif Provenance Header */}
                  <div className="flex items-center gap-3.5 pb-4">
                    <div className="w-12 h-15 shrink-0 rounded-md overflow-hidden border border-[#F3ECE0]/18 bg-[#0D0B0A] shadow-md">
                      {useCustomColors ? (
                        <RealManchurianWindowLayer
                          patternId={activeScheme.patternId}
                          glassTexture={activeScheme.glassTexture}
                          regionColors={activeScheme.regionColors}
                          useCustomColors={true}
                          mode="specimen"
                        />
                      ) : (
                        <img
                          src={realWindowAsset.src}
                          alt={realWindowAsset.origin}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-[0.6875rem] tracking-[0.12em] text-[#CFA962] truncate">
                        {realWindowAsset.origin.split('·')[0]?.trim()}
                      </div>
                      <div className="font-serif-cn text-[0.9375rem] font-semibold text-[#F3ECE0] truncate">
                        {patternMeta.name}
                      </div>
                      <div className="text-[0.75rem] font-mono-num text-[#8E8579]">
                        {activeScheme.privacyRating.split(' ')[0]} 遮蔽 · {activeScheme.estimatedMinutes} min
                      </div>
                    </div>
                  </div>

                  {/* Glass Texture Switcher */}
                  {onChangeGlassTexture && (
                    <div className="py-4 space-y-2.5">
                      <div className="text-[0.75rem] tracking-[0.14em] text-[#9D9386]">玻璃质感</div>
                      <div className="grid grid-cols-3 gap-1 p-1 studio-tray rounded-xl">
                        {(
                          [
                            { id: 'water-ripple', label: '水波纹' },
                            { id: 'crystal', label: '清透玻' },
                            { id: 'frosted-matte', label: '细磨砂' },
                          ] as const
                        ).map((tex) => (
                          <button
                            key={tex.id}
                            type="button"
                            onClick={() => onChangeGlassTexture(tex.id)}
                            className={`min-h-[34px] px-2 text-[0.75rem] rounded-lg cursor-pointer ${
                              activeScheme.glassTexture === tex.id
                                ? 'bg-[#2B2621] text-[#F3ECE0] border border-[#CFA962]/40 font-medium shadow-sm'
                                : 'text-[#8E8579] hover:text-[#F3ECE0]'
                            }`}
                          >
                            {tex.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Curated Soft-Furnishing Ledger */}
                  <div className="py-4 space-y-2">
                    <div className="flex items-center justify-between text-[0.75rem]">
                      <span className="tracking-[0.14em] text-[#9D9386]">
                        器物搭配（{matchedItems.length}）
                      </span>
                      <SlidingNumber
                        value={totalSchemePrice}
                        prefix="¥"
                        className="font-semibold text-[#CFA962]"
                      />
                    </div>

                    <div className="divide-y divide-[#F3ECE0]/[0.06]">
                      {matchedItems.map((item) => (
                        <div key={item.id} className="py-2 flex items-center justify-between gap-2.5">
                          <span className="text-[0.8125rem] text-[#DDD4C6] truncate">
                            {item.name}
                          </span>
                          <span className="text-[0.8125rem] font-mono-num text-[#8E8579] shrink-0">
                            ¥{item.price}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Primary & Secondary Actions */}
                <div className="pt-4 space-y-2">
                  <button
                    type="button"
                    onClick={onOpenMaterialList}
                    className="w-full min-h-[44px] py-2.5 px-4 btn-lacquer text-[#F3ECE0] text-[0.8125rem] font-medium tracking-[0.04em] rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#F2D59B]" />
                    <span>物料清单 ¥{totalSchemePrice}</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={onOpenDiyWithCurrent}
                      className="min-h-[38px] py-2 px-3 bg-[#12100E] hover:bg-[#231F1B] border border-[#F3ECE0]/12 hover:border-[#CFA962]/40 text-[#F3ECE0] text-[0.75rem] font-medium rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#CFA962]" />
                      <span>工坊调色</span>
                    </button>
                    <button
                      type="button"
                      onClick={onSaveCurrentScheme}
                      className="min-h-[38px] py-2 px-3 bg-[#12100E] hover:bg-[#231F1B] border border-[#F3ECE0]/12 hover:border-[#CFA962]/40 text-[#F3ECE0] text-[0.75rem] font-medium rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5 text-[#CFA962]" />
                      <span>收藏方案</span>
                    </button>
                  </div>
                </div>
              </SpotlightPanel>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
