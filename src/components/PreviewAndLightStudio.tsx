import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Sun,
  Moon,
  SplitSquareHorizontal,
  ShoppingBag,
  Sparkles,
  Bookmark,
} from 'lucide-react';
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
} from '../utils/realWindows';
import { ManchurianPatternSvg } from './ManchurianPatternSvg';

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
  const isWideWindow = winWidth / winHeight > 1.08;
  const paneCols = isWideWindow ? 2 : 1;
  const paneCount = paneCols;
  const gridClass = paneCols === 2 ? 'grid-cols-2 grid-rows-1' : 'grid-cols-1 grid-rows-1';

  const windowClipPolygon = `polygon(${corners.tl.x}% ${corners.tl.y}%, ${corners.tr.x}% ${corners.tr.y}%, ${corners.br.x}% ${corners.br.y}%, ${corners.bl.x}% ${corners.bl.y}%)`;
  const perspectiveMatrix = computePerspectiveMatrix3d(
    stageSize.width,
    stageSize.height,
    corners
  );

  // Volumetric sunlight ray beam geometry connecting window bottom edge into interior room
  const rayShiftX = sunState.offsetX * 0.85;
  const rayReachY = Math.min(99, winBottom + 24 + (68 - sunState.solarElevationDeg) * 0.25);
  const shaftPolygon = `polygon(${corners.bl.x}% ${corners.bl.y}%, ${corners.br.x}% ${corners.br.y}%, ${Math.min(
    99,
    Math.max(5, corners.br.x + rayShiftX + 12)
  )}% ${rayReachY}%, ${Math.max(1, Math.min(95, corners.bl.x + rayShiftX - 12))}% ${rayReachY}%)`;

  const cCenter = activeScheme.regionColors.center || '#B8332A';
  const cPetal = activeScheme.regionColors.petal || '#E09F3E';
  const cCorner = activeScheme.regionColors.corner || '#1D4E89';
  const cBorder = activeScheme.regionColors.border || '#2A6F4E';

  const realWindowAsset = REAL_WINDOW_ASSETS[activeScheme.patternId];
  const isCustomDiyScheme = false;
  const realWindowDayFilter = `${getColorStyleCssFilter(colorStyle)} ${
    hour >= 15.5
      ? 'sepia(0.14) brightness(1.02)'
      : hour < 10.5
      ? 'hue-rotate(-4deg) brightness(1.05)'
      : 'brightness(1.08)'
  } ${
    activeScheme.glassTexture === 'frosted-matte'
      ? 'blur(0.6px) contrast(0.94)'
      : activeScheme.glassTexture === 'water-ripple'
      ? 'contrast(1.05)'
      : 'contrast(1.08)'
  }`;
  const realWindowNightFilter = 'brightness(0.42) contrast(1.16) saturate(0.92)';

  return (
    <div className="space-y-5 lg:space-y-6">
      {/* Compact Single-Row Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h1 className="font-serif-cn text-[1.25rem] sm:text-[1.375rem] font-semibold text-[#1C1916] truncate">
            {activeScheme.title}
          </h1>
          <span className="hidden sm:inline text-[0.75rem] font-mono-num text-[#686056]">
            {sunState.formattedTime} · {sunState.colorTempK}K
          </span>
        </div>

        {/* Day/Night & Compare Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center p-1 bg-[#EBE5DA]/90 border border-[#DED7C8] shadow-tray-inset rounded-lg">
            <button
              type="button"
              onClick={() => onToggleNightMode(false)}
              className={`min-h-[32px] inline-flex items-center gap-1.5 px-3 text-[0.75rem] font-medium rounded-md cursor-pointer ${
                !isNightMode
                  ? 'bg-[#1C1916] text-[#FCFBF8] shadow-xs'
                  : 'text-[#686056] hover:text-[#1C1916]'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-[#E09F3E]" />
              <span>日间</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleNightMode(true)}
              className={`min-h-[32px] inline-flex items-center gap-1.5 px-3 text-[0.75rem] font-medium rounded-md cursor-pointer ${
                isNightMode
                  ? 'bg-[#1C1916] text-[#FCFBF8] shadow-xs'
                  : 'text-[#686056] hover:text-[#1C1916]'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-[#E6C280]" />
              <span>夜间</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleCompare}
            className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 text-[0.75rem] font-medium rounded-lg border cursor-pointer ${
              isComparing
                ? 'bg-[#8C2D28] text-[#FCFBF8] border-[#8C2D28]'
                : 'bg-[#FCFBF8] border-[#DED7C8] shadow-surface-inset text-[#1C1916] hover:bg-white'
            }`}
          >
            <SplitSquareHorizontal className="w-3.5 h-3.5" />
            <span>{isComparing ? '退出' : '对比'}</span>
          </button>
        </div>
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left 8 Cols: Architectural Light Stage + Solar Time Axis + 3-Scheme Strip */}
        <div className="lg:col-span-8 space-y-5">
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
            className={`relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#1C1916] border border-[#3A2416]/25 shadow-stage-inset select-none ${
              isComparing ? 'cursor-ew-resize touch-none' : ''
            }`}
          >
            {/* BEFORE */}
            <img
              src={activePhotoUrl}
              alt="改造前实景窗户"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
              style={{
                filter: isNightMode
                  ? 'brightness(0.28) contrast(1.08) saturate(0.7)'
                  : 'none',
                transition: 'filter 250ms ease',
              }}
            />

            {/* AFTER */}
            <div
              className="absolute inset-0 w-full h-full overflow-hidden"
              style={{
                clipPath: `inset(0 0 0 ${100 - compareSplitPct}%)`,
              }}
            >
              <img
                src={activePhotoUrl}
                alt="改造后满洲窗实景"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
                style={{
                  filter: isNightMode
                    ? 'brightness(0.24) contrast(1.1) saturate(0.75)'
                    : hour >= 15.5
                    ? 'sepia(0.12) saturate(1.05) brightness(0.97)'
                    : hour < 10.5
                    ? 'brightness(1.01) contrast(1.02)'
                    : 'brightness(1.03) contrast(1.02)',
                  transition: 'filter 250ms ease',
                }}
              />

              {/* Hidden SVG Filter Defs for Physical Exterior Scene Refraction through Glass */}
              <svg className="sr-only" aria-hidden="true">
                <defs>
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
                          ? '0.018 0.058'
                          : activeScheme.glassTexture === 'frosted-matte'
                          ? '0.38 0.38'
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
                          ? 18
                          : activeScheme.glassTexture === 'frosted-matte'
                          ? 11
                          : 3.5
                      }
                      xChannelSelector="R"
                      yChannelSelector="G"
                      result="refractedScene"
                    />
                    <feGaussianBlur
                      in="refractedScene"
                      stdDeviation={
                        activeScheme.glassTexture === 'frosted-matte'
                          ? 5.2
                          : activeScheme.glassTexture === 'water-ripple'
                          ? 1.65
                          : 0.4
                      }
                    />
                  </filter>

                  {/* Filter A: Hand-Blown Antique Glass Mineral Grain & Micro-Seed Texture */}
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
                        0    0    0    0.72 0
                      "
                      result="warmGrain"
                    />
                    <feComponentTransfer in="warmGrain">
                      <feFuncR type="linear" slope="1.25" intercept="-0.12" />
                      <feFuncG type="linear" slope="1.22" intercept="-0.11" />
                      <feFuncB type="linear" slope="1.18" intercept="-0.10" />
                    </feComponentTransfer>
                  </filter>

                  {/* Filter B: Oblique Sunlit Micro-Dust Motes & Seed Bubbles */}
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
                        1.1 1.1 0.8 0 -2.22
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
                        0.32 0.25 0.15 0 -0.18
                      "
                      result="weatheredMist"
                    />
                    <feMerge>
                      <feMergeNode in="weatheredMist" />
                      <feMergeNode in="sparseDustMotes" />
                    </feMerge>
                  </filter>

                  {/* Soft realistic sash rebate perimeter shading (no dirty black ring) */}
                  <radialGradient id={cornerPatinaGradId} cx="50%" cy="46%" r="68%">
                    <stop offset="0%" stopColor="#FFF8E7" stopOpacity="0" />
                    <stop offset="78%" stopColor="#3B2614" stopOpacity="0.05" />
                    <stop offset="100%" stopColor="#1C1006" stopOpacity="0.22" />
                  </radialGradient>

                  {/* Filter C: 3D Surface Relief Luster */}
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
                    <feComponentTransfer in="clippedSpecular">
                      <feFuncA
                        type="linear"
                        slope={
                          glassOptics.reliefMode === 'ice-crackle-ridges'
                            ? '1.35'
                            : '1.12'
                        }
                      />
                    </feComponentTransfer>
                  </filter>
                </defs>
              </svg>

              {/* Coordinated Side Bay Window Sashes for Old Community Bay Window (左右两侧斜飘窗联动压花玻璃) */}
              {!scene.customImageUrl && scene.id === 'old-community-bay' && (
                <div className="absolute inset-0 pointer-events-none">
                  {/* Left Side Bay Sash (3 vertical panes between existing wooden bars) */}
                  {[
                    'polygon(35.0% 16.5%, 39.2% 17.6%, 39.2% 31.8%, 35.0% 31.5%)',
                    'polygon(35.0% 32.8%, 39.2% 32.9%, 39.2% 48.0%, 35.0% 48.2%)',
                    'polygon(35.0% 49.3%, 39.2% 49.2%, 39.2% 63.3%, 35.0% 64.2%)',
                  ].map((clipPoly, idx) => (
                    <div
                      key={`left-sash-${idx}`}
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
                            isNightMode ? 0.35 : 1.16
                          })`,
                        }}
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          backgroundColor: idx === 1 ? cPetal : cBorder,
                          opacity: isNightMode ? 0.25 : 0.32,
                          mixBlendMode: isNightMode ? 'screen' : 'multiply',
                        }}
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          boxShadow: 'inset 0 0 6px rgba(28,16,8,0.45)',
                        }}
                      />
                    </div>
                  ))}

                  {/* Right Side Bay Sash (upper 2 panes above potted plant) */}
                  {[
                    'polygon(71.5% 17.5%, 75.8% 16.1%, 75.8% 31.2%, 71.5% 31.8%)',
                    'polygon(71.5% 33.0%, 75.8% 32.3%, 75.8% 47.6%, 71.5% 47.8%)',
                  ].map((clipPoly, idx) => (
                    <div
                      key={`right-sash-${idx}`}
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
                            isNightMode ? 0.35 : 1.16
                          })`,
                        }}
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          backgroundColor: idx === 1 ? cPetal : cBorder,
                          opacity: isNightMode ? 0.25 : 0.32,
                          mixBlendMode: isNightMode ? 'screen' : 'multiply',
                        }}
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          boxShadow: 'inset 0 0 6px rgba(28,16,8,0.45)',
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Subtle Interior Chromatic Bounce Wash */}
              {!isNightMode && sunState.rayOpacity > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at ${(winLeft + winRight) / 2 + sunState.offsetX * 0.25}% ${Math.min(
                      85,
                      winBottom + 12
                    )}%, ${cPetal}28 0%, ${cCenter}18 36%, transparent 72%)`,
                    mixBlendMode: 'soft-light',
                    opacity: Math.min(0.85, sunState.rayOpacity),
                  }}
                />
              )}

              {/* True 3D Perspective-Warped Stained Glass Window Quad */}
              <div
                style={{ clipPath: windowClipPolygon }}
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                {/* 1. Real Exterior Scene Refracted through Rolled/Frosted Cathedral Glass (Luminous Backlit Sky & Trees) */}
                <img
                  src={activePhotoUrl}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    filter: isNightMode
                      ? `url(#${sceneRefractFilterId}) brightness(0.34) contrast(1.06) saturate(0.75)`
                      : `url(#${sceneRefractFilterId}) brightness(1.22) contrast(0.90) saturate(0.92)`,
                    transform: 'scale(1.012)',
                  }}
                />

                {/* Warm Daylight Sky Backlight Diffusion (Prevents dark trees from turning colored glass muddy black) */}
                {!isNightMode && (
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(255, 252, 242, 0.34) 0%, rgba(255, 246, 226, 0.22) 55%, rgba(255, 240, 215, 0.16) 100%)',
                      mixBlendMode: 'screen',
                    }}
                  />
                )}

                {/* Exterior Night Dusk Tint behind Stained Glass */}
                {isNightMode && (
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(16, 24, 46, 0.62) 0%, rgba(28, 22, 34, 0.46) 100%)',
                    }}
                  />
                )}

                {/* 2. Authentic Perspective-Warped Real Cantonese Manchurian Window Photo (or Custom DIY SVG if user edited colors in Workshop) */}
                {!isCustomDiyScheme ? (
                  <>
                    <div
                      style={{
                        width: `${stageSize.width}px`,
                        height: `${stageSize.height}px`,
                        transformOrigin: '0 0',
                        transform: perspectiveMatrix,
                        opacity: isNightMode
                          ? 0.92
                          : activeScheme.glassTexture === 'crystal'
                          ? 0.86
                          : 0.94,
                      }}
                      className={`absolute top-0 left-0 grid ${gridClass}`}
                    >
                      {Array.from({ length: paneCount }).map((_, paneIdx) => (
                        <div key={paneIdx} className="w-full h-full overflow-hidden">
                          <img
                            src={realWindowAsset.src}
                            alt={realWindowAsset.origin}
                            className="w-full h-full object-cover object-center"
                            style={{
                              filter: isNightMode
                                ? realWindowNightFilter
                                : realWindowDayFilter,
                              transition: 'filter 250ms ease',
                            }}
                          />
                        </div>
                      ))}
                    </div>

                    {/* Natural Outdoor Sky Luminance Passing Through Real Stained Glass */}
                    {!isNightMode && (
                      <img
                        src={activePhotoUrl}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover"
                        style={{
                          filter: `url(#${sceneRefractFilterId}) brightness(1.18)`,
                          mixBlendMode: 'soft-light',
                          opacity:
                            activeScheme.glassTexture === 'crystal'
                              ? 0.52
                              : activeScheme.glassTexture === 'water-ripple'
                              ? 0.42
                              : 0.34,
                        }}
                      />
                    )}
                  </>
                ) : (
                  <>
                    <div
                      style={{
                        width: `${stageSize.width}px`,
                        height: `${stageSize.height}px`,
                        transformOrigin: '0 0',
                        transform: perspectiveMatrix,
                        opacity: isNightMode ? 0.54 : 0.64,
                        filter: isNightMode
                          ? 'none'
                          : 'brightness(1.14) saturate(1.32) contrast(1.04)',
                        mixBlendMode: isNightMode ? 'screen' : 'multiply',
                      }}
                      className={`absolute top-0 left-0 grid ${gridClass}`}
                    >
                      {Array.from({ length: paneCount }).map((_, paneIdx) => (
                        <div key={paneIdx} className="w-full h-full">
                          <ManchurianPatternSvg
                            patternId={activeScheme.patternId}
                            regionColors={activeScheme.regionColors}
                            glassTexture={activeScheme.glassTexture}
                            renderMode="window-overlay"
                          />
                        </div>
                      ))}
                    </div>

                    {!isNightMode && (
                      <div
                        style={{
                          width: `${stageSize.width}px`,
                          height: `${stageSize.height}px`,
                          transformOrigin: '0 0',
                          transform: perspectiveMatrix,
                          opacity: 0.28,
                          filter: 'saturate(1.4) brightness(1.08)',
                          mixBlendMode: 'screen',
                        }}
                        className={`absolute top-0 left-0 grid ${gridClass}`}
                      >
                        {Array.from({ length: paneCount }).map((_, paneIdx) => (
                          <div key={paneIdx} className="w-full h-full">
                            <ManchurianPatternSvg
                              patternId={activeScheme.patternId}
                              regionColors={activeScheme.regionColors}
                              glassTexture={activeScheme.glassTexture}
                              renderMode="light-projection"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* 4. Thick-Glass Refracted Edge Ghosting Layer */}
                <div
                  data-testid="thick-glass-edge-ghost-layer"
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: `${perspectiveMatrix} translate3d(${Number(
                      (
                        glassOptics.ghostOffsetX *
                          0.35 *
                          (sunState.offsetX >= 0 ? 1 : -1)
                      ).toFixed(2)
                    )}px, ${Number((glassOptics.ghostOffsetY * 0.35).toFixed(2))}px, 0) scale(1.002)`,
                    backdropFilter: `blur(${glassOptics.ghostBackdropBlurPx}px) saturate(1.12)`,
                    WebkitBackdropFilter: `blur(${glassOptics.ghostBackdropBlurPx}px) saturate(1.12)`,
                    opacity: Number((glassOptics.ghostEdgeOpacity * 0.32).toFixed(2)),
                    mixBlendMode: isNightMode ? 'screen' : 'soft-light',
                    maskImage:
                      'radial-gradient(ellipse 88% 88% at 50% 50%, rgba(0,0,0,0.08) 55%, rgba(0,0,0,0.72) 86%, rgba(0,0,0,0.92) 100%)',
                    WebkitMaskImage:
                      'radial-gradient(ellipse 88% 88% at 50% 50%, rgba(0,0,0,0.08) 55%, rgba(0,0,0,0.72) 86%, rgba(0,0,0,0.92) 100%)',
                  }}
                  className={`absolute top-0 left-0 grid ${gridClass}`}
                >
                  {Array.from({ length: paneCount }).map((_, paneIdx) => (
                    <div key={paneIdx} className="w-full h-full overflow-hidden">
                      <img
                        src={realWindowAsset.src}
                        alt=""
                        aria-hidden="true"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  ))}
                </div>

                {/* 5. Grazing Fresnel Glass Reflection & Subtle Top Sky Backlight */}
                <div
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: perspectiveMatrix,
                    background: isNightMode
                      ? `linear-gradient(135deg, rgba(255,236,195,0.12) 0%, rgba(255,255,255,0) 45%, rgba(255,220,165,0.08) 100%)`
                      : `linear-gradient(${
                          122 + Math.round(sunState.offsetX * 0.2)
                        }deg, rgba(255,255,255,0) 12%, rgba(255,253,246,${Number(
                          (glassOptics.fresnelSheenOpacity * 0.78).toFixed(2)
                        )}) 22%, rgba(255,252,244,${Number(
                          (glassOptics.fresnelSheenOpacity * 0.14).toFixed(2)
                        )}) 32%, rgba(255,255,255,0) 48%, rgba(255,252,244,${Number(
                          (glassOptics.fresnelSheenOpacity * 0.36).toFixed(2)
                        )}) 64%, rgba(255,255,255,0) 76%)`,
                  }}
                  className="absolute top-0 left-0"
                />

                {/* 5.2. Pattern- & Texture-Specific 3D Surface Relief Luster */}
                <div
                  data-testid="glass-relief-luster-layer"
                  data-relief-mode={glassOptics.reliefMode}
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: perspectiveMatrix,
                    opacity: Number((glassOptics.reliefLusterOpacity * 0.55).toFixed(2)),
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
                        src={realWindowAsset.src}
                        alt=""
                        aria-hidden="true"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  ))}
                </div>

                {/* 5.5. SVG Aged Glass Mineral Grain & Subtle Rebate Vignette */}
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
                      opacity: Number((glassOptics.patinaGrainOpacity * 0.72).toFixed(2)),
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
                      opacity: Number((glassOptics.microDustSpeckOpacity * 0.75).toFixed(2)),
                      mixBlendMode: isNightMode ? 'soft-light' : 'screen',
                      maskImage: `radial-gradient(ellipse 88% 82% at ${
                        50 + Math.round(sunState.offsetX * 0.35)
                      }% 38%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.65) 58%, rgba(0,0,0,0.28) 100%)`,
                      WebkitMaskImage: `radial-gradient(ellipse 88% 82% at ${
                        50 + Math.round(sunState.offsetX * 0.35)
                      }% 38%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.65) 58%, rgba(0,0,0,0.28) 100%)`,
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
                      opacity: Number((glassOptics.cornerAgeVignetteOpacity * 0.55).toFixed(2)),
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

                {/* 6. Custom DIY SVG Muntin Woodwork (only for custom DIY schemes; real window photos already have authentic carved wood frames) */}
                {isCustomDiyScheme && (
                  <div
                    style={{
                      width: `${stageSize.width}px`,
                      height: `${stageSize.height}px`,
                      transformOrigin: '0 0',
                      transform: perspectiveMatrix,
                      opacity: 0.98,
                      mixBlendMode: 'normal',
                    }}
                    className={`absolute top-0 left-0 grid ${gridClass}`}
                  >
                    {Array.from({ length: paneCount }).map((_, paneIdx) => (
                      <div key={paneIdx} className="w-full h-full">
                        <ManchurianPatternSvg
                          patternId={activeScheme.patternId}
                          regionColors={activeScheme.regionColors}
                          glassTexture={activeScheme.glassTexture}
                          renderMode="muntin-frame"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* 7. Recessed Sash Rebate Inner Frame Shadow (Seats Glass Deep Inside Real Window Frame) */}
                <div
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: perspectiveMatrix,
                    boxShadow:
                      'inset 0 4px 9px rgba(24,14,6,0.65), inset 0 -3px 8px rgba(24,14,6,0.48), inset 4px 0 9px rgba(24,14,6,0.48), inset -4px 0 9px rgba(24,14,6,0.48)',
                  }}
                  className="absolute top-0 left-0"
                />
              </div>

              {/* 8A. Foreground Brass Teapot & Potted Plant Occlusion Layer for Old Community Bay Window */}
              {!scene.customImageUrl && scene.id === 'old-community-bay' && (
                <img
                  src={activePhotoUrl}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  style={{
                    clipPath:
                      'polygon(65.2% 58.5%, 67.4% 58.0%, 67.4% 63.6%, 65.2% 63.6%)',
                    filter: isNightMode
                      ? 'brightness(0.24) contrast(1.1) saturate(0.75)'
                      : hour >= 15.5
                      ? 'sepia(0.12) saturate(1.05) brightness(0.97)'
                      : hour < 10.5
                      ? 'brightness(1.01) contrast(1.02)'
                      : 'brightness(1.03) contrast(1.02)',
                  }}
                />
              )}

              {/* 8B. Foreground Sill Plant Occlusion Layer for Urban Village Flat Window */}
              {!scene.customImageUrl && scene.id === 'urban-village-flat' && (
                <img
                  src={activePhotoUrl}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  style={{
                    clipPath:
                      'polygon(88.5% 54.0%, 100% 54.0%, 100% 72.0%, 88.5% 72.0%)',
                    filter: isNightMode
                      ? 'brightness(0.24) contrast(1.1) saturate(0.75)'
                      : hour >= 15.5
                      ? 'sepia(0.12) saturate(1.05) brightness(0.97)'
                      : hour < 10.5
                      ? 'brightness(1.01) contrast(1.02)'
                      : 'brightness(1.03) contrast(1.02)',
                  }}
                />
              )}

              {/* Volumetric Sunlight Shafts + Sill/Floor-Grounded Surface Caustics */}
              {!isNightMode && sunState.rayOpacity > 0 && (
                <div
                  data-testid="sunlight-projection-overlay"
                  className="absolute inset-0 pointer-events-none"
                >
                  {/* Volumetric Tyndall Colored Air Rays */}
                  <div
                    style={{
                      clipPath: shaftPolygon,
                      background: `linear-gradient(180deg, ${cPetal}38 0%, ${cCenter}24 38%, ${cCorner}14 68%, transparent 100%)`,
                      filter: 'blur(12px)',
                      mixBlendMode: 'screen',
                      opacity: Math.min(0.68, sunState.rayOpacity * 0.78),
                      transition: 'clip-path 150ms ease, opacity 150ms ease',
                    }}
                    className="absolute inset-0"
                  />

                  {/* Crisp Chromatic Caustic Pattern Projected onto Wooden Sill / Desk Surface */}
                  <div
                    style={{
                      left: `${Math.max(-6, Math.min(62, winLeft - 8 + sunState.offsetX * 0.65))}%`,
                      top: `${Math.min(72, winBottom - 3 + sunState.offsetY * 0.08)}%`,
                      width: `${Math.max(36, winWidth * 1.22)}%`,
                      height: `${Math.max(18, winHeight * 0.44)}%`,
                      opacity: Math.min(0.82, sunState.rayOpacity * 0.9),
                      transform: `perspective(460px) rotateX(68deg) skewX(${sunState.skewDeg * 0.85}deg)`,
                      filter: 'blur(5px) saturate(1.75) brightness(1.22)',
                      mixBlendMode: 'screen',
                      maskImage:
                        'radial-gradient(ellipse 72% 66% at 50% 42%, rgba(0,0,0,0.98) 20%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0) 92%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 72% 66% at 50% 42%, rgba(0,0,0,0.98) 20%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0) 92%)',
                      transition: 'left 150ms ease, top 150ms ease, transform 150ms ease, opacity 150ms ease',
                    }}
                    className={`absolute grid ${gridClass}`}
                  >
                    {Array.from({ length: paneCount }).map((_, idx) => (
                      <div key={idx} className="w-full h-full overflow-hidden">
                        {!isCustomDiyScheme ? (
                          <img
                            src={realWindowAsset.src}
                            alt=""
                            aria-hidden="true"
                            className="w-full h-full object-fill"
                          />
                        ) : (
                          <ManchurianPatternSvg
                            patternId={activeScheme.patternId}
                            regionColors={activeScheme.regionColors}
                            glassTexture={activeScheme.glassTexture}
                            renderMode="light-projection"
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Secondary Grounded Pattern Caustic Texture Blent onto Wood/Plaster */}
                  <div
                    style={{
                      left: `${Math.max(-4, Math.min(62, winLeft - 7 + sunState.offsetX * 0.65))}%`,
                      top: `${Math.min(72, winBottom - 2 + sunState.offsetY * 0.08)}%`,
                      width: `${Math.max(34, winWidth * 1.16)}%`,
                      height: `${Math.max(16, winHeight * 0.40)}%`,
                      opacity: Math.min(0.72, sunState.rayOpacity * 0.78),
                      transform: `perspective(460px) rotateX(68deg) skewX(${sunState.skewDeg * 0.85}deg)`,
                      filter: `blur(${Math.max(2.2, glassOptics.diffuseBlurPx)}px) saturate(1.55)`,
                      mixBlendMode: 'overlay',
                      maskImage:
                        'radial-gradient(ellipse 68% 60% at 50% 44%, rgba(0,0,0,0.95) 24%, rgba(0,0,0,0.45) 62%, rgba(0,0,0,0) 88%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 68% 60% at 50% 44%, rgba(0,0,0,0.95) 24%, rgba(0,0,0,0.45) 62%, rgba(0,0,0,0) 88%)',
                      transition: 'left 150ms ease, top 150ms ease, transform 150ms ease, opacity 150ms ease',
                    }}
                    className={`absolute grid ${gridClass}`}
                  >
                    {Array.from({ length: paneCount }).map((_, idx) => (
                      <div key={idx} className="w-full h-full overflow-hidden">
                        {!isCustomDiyScheme ? (
                          <img
                            src={realWindowAsset.src}
                            alt=""
                            aria-hidden="true"
                            className="w-full h-full object-fill"
                          />
                        ) : (
                          <ManchurianPatternSvg
                            patternId={activeScheme.patternId}
                            regionColors={activeScheme.regionColors}
                            glassTexture={activeScheme.glassTexture}
                            renderMode="light-projection"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Realistic Night Mode: Warm 2700K Interior Ambient Lamp Wash & Wall Filigree Halo */}
              {isNightMode && (
                <div
                  data-testid="night-lamp-halo"
                  className="absolute inset-0 pointer-events-none"
                >
                  <div
                    style={{
                      background: `radial-gradient(circle at ${Math.max(18, winLeft - 6)}% ${Math.min(
                        74,
                        winBottom + 2
                      )}%, rgba(251, 191, 36, 0.52) 0%, rgba(217, 119, 6, 0.24) 26%, rgba(184, 51, 42, 0.1) 48%, rgba(0, 0, 0, 0) 74%)`,
                      mixBlendMode: 'screen',
                    }}
                    className="absolute inset-0"
                  />
                  <div
                    style={{
                      left: `${Math.max(2, winLeft - 28)}%`,
                      top: `${Math.max(12, winTop + 6)}%`,
                      width: '34%',
                      height: '46%',
                      opacity: 0.42,
                      transform: 'perspective(360px) rotateY(22deg) skewY(-8deg)',
                      filter: 'blur(6px) saturate(1.4)',
                      mixBlendMode: 'screen',
                      maskImage:
                        'radial-gradient(ellipse at center, rgba(0,0,0,0.95) 25%, rgba(0,0,0,0) 82%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse at center, rgba(0,0,0,0.95) 25%, rgba(0,0,0,0) 82%)',
                    }}
                    className="absolute overflow-hidden"
                  >
                    {!isCustomDiyScheme ? (
                      <img
                        src={realWindowAsset.src}
                        alt=""
                        aria-hidden="true"
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <ManchurianPatternSvg
                        patternId={activeScheme.patternId}
                        regionColors={activeScheme.regionColors}
                        renderMode="light-projection"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Touch-Friendly Comparison Divider Handle */}
            {isComparing && (
              <div
                style={{ left: `${100 - compareSplitPct}%` }}
                className="absolute z-30 top-0 bottom-0 w-0.5 bg-[#FCFBF8] shadow-[0_0_8px_rgba(0,0,0,0.5)] flex items-center justify-center"
              >
                <div className="px-2.5 py-1 rounded-md bg-[#1C1916]/90 backdrop-blur-md text-[#FCFBF8] border border-[#C69D53]/60 text-[0.6875rem] font-medium whitespace-nowrap shadow-md">
                  原窗 ⇆ 满洲窗
                </div>
              </div>
            )}
          </div>

          {/* Compact Solar Time Scrubber */}
          <div className="p-3.5 bg-[#FCFBF8] border border-[#DED7C8] rounded-xl shadow-surface-inset space-y-3">
            <div className="grid grid-cols-4 gap-2">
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
                    className={`min-h-[34px] px-2 py-1 text-[0.75rem] rounded-md border cursor-pointer text-center ${
                      active
                        ? 'bg-[#1C1916] text-[#FCFBF8] font-medium border-[#1C1916]'
                        : 'bg-[#F5F2EB]/70 border-[#DED7C8] text-[#686056] hover:text-[#1C1916]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[0.6875rem] font-mono-num text-[#686056]">08:00</span>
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
                className="flex-1 h-4 cursor-pointer disabled:opacity-40"
              />
              <span className="text-[0.6875rem] font-mono-num text-[#686056]">18:00</span>
            </div>

            {isComparing && (
              <div className="pt-2 border-t border-[#DED7C8] flex items-center gap-3">
                <span className="text-[0.75rem] font-medium text-[#8C2D28]">对比</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={compareSplitPct}
                  onChange={(e) => setCompareSplitPct(Number(e.target.value))}
                  aria-label="改造前后对比比例滑块"
                  className="flex-1 h-4 cursor-pointer"
                />
                <span className="text-[0.75rem] font-mono-num text-[#686056] w-9 text-right">
                  {compareSplitPct}%
                </span>
              </div>
            )}
          </div>

          {/* Minimal 3-Scheme Switcher Strip */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {schemes.map((scheme) => {
              const isSelected = scheme.id === activeScheme.id;
              const schemeCost = SOFT_FURNISHING_CATALOG.filter((i) =>
                scheme.itemIds.includes(i.id)
              ).reduce((acc, i) => acc + i.price, 0);
              const schemePattern = PATTERN_TEMPLATES.find(
                (p) => p.id === scheme.patternId
              );

              return (
                <button
                  key={scheme.id}
                  type="button"
                  onClick={() => onSelectScheme(scheme.id)}
                  className={`text-left p-2.5 rounded-lg border transition-all flex flex-col sm:flex-row items-center gap-2.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[#1C1916] text-[#FCFBF8] border-[#1C1916] shadow-sm'
                      : 'bg-[#FCFBF8] border-[#DED7C8] shadow-surface-inset hover:bg-white text-[#1C1916]'
                  }`}
                >
                  <div className="w-9 h-11 rounded-[2px] overflow-hidden border border-[#3A2416]/75 shrink-0 bg-[#1C1916]">
                    <img
                      src={REAL_WINDOW_ASSETS[scheme.patternId].src}
                      alt={schemePattern?.name || '广式满洲窗'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 w-full text-center sm:text-left">
                    <div className="text-[0.75rem] font-serif-cn font-semibold truncate">
                      {schemePattern?.name}
                    </div>
                    <div
                      className={`text-[0.75rem] font-mono-num mt-0.5 ${
                        isSelected ? 'text-[#E6C280]' : 'text-[#686056]'
                      }`}
                    >
                      ¥{schemeCost}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 4 Cols: Quiet Specification Panel */}
        <aside className="lg:col-span-4 bg-[#FCFBF8] border border-[#DED7C8] rounded-xl p-5 shadow-surface-inset space-y-5">
          {/* Specimen & Motif Title */}
          <div className="flex items-center gap-3.5 pb-4 border-b border-[#DED7C8]">
            <div className="w-12 h-16 shrink-0 rounded-[2px] overflow-hidden border border-[#3A2416] bg-[#1C1916]">
              {!isCustomDiyScheme ? (
                <img
                  src={realWindowAsset.src}
                  alt={realWindowAsset.origin}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ManchurianPatternSvg
                  patternId={activeScheme.patternId}
                  regionColors={activeScheme.regionColors}
                  glassTexture={activeScheme.glassTexture}
                />
              )}
            </div>
            <div className="space-y-1 min-w-0">
              <div className="font-serif-cn text-[0.9375rem] font-semibold text-[#1C1916] truncate">
                {patternMeta.name}
              </div>
              <div className="text-[0.75rem] text-[#686056]">
                {activeScheme.privacyRating.split(' ')[0]}遮蔽 · {activeScheme.estimatedMinutes}分钟
              </div>
            </div>
          </div>

          {/* Glass Texture Switcher */}
          {onChangeGlassTexture && (
            <div className="space-y-2">
              <div className="text-[0.75rem] text-[#686056]">材质</div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#EBE5DA]/90 border border-[#DED7C8] shadow-tray-inset rounded-lg">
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
                    className={`min-h-[34px] px-2 text-[0.75rem] rounded-md cursor-pointer ${
                      activeScheme.glassTexture === tex.id
                        ? 'bg-[#1C1916] text-[#FCFBF8] font-medium shadow-xs'
                        : 'text-[#686056] hover:text-[#1C1916]'
                    }`}
                  >
                    {tex.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Clean Item List */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-[0.75rem] text-[#686056]">
              <span>搭配（{matchedItems.length}）</span>
              <span className="font-mono-num font-semibold text-[#1C1916]">
                ¥{totalSchemePrice}
              </span>
            </div>

            <div className="divide-y divide-[#DED7C8] border-y border-[#DED7C8]">
              {matchedItems.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-[0.8125rem] text-[#1C1916] truncate">
                    {item.name}
                  </span>
                  <span className="text-[0.8125rem] font-mono-num text-[#686056] shrink-0">
                    ¥{item.price}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Compact Action Buttons */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={onOpenMaterialList}
              className="w-full min-h-[44px] py-2.5 px-4 bg-[#8C2D28] hover:bg-[#762420] text-[#FCFBF8] text-[0.8125rem] font-medium rounded-lg shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#E6C280]" />
              <span>物料清单 ¥{totalSchemePrice}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenDiyWithCurrent}
                className="min-h-[38px] py-2 px-3 bg-[#F5F2EB] hover:bg-[#EBE5DA] border border-[#DED7C8] text-[#1C1916] text-[0.75rem] font-medium rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#8C2D28]" />
                <span>工坊调色</span>
              </button>
              <button
                type="button"
                onClick={onSaveCurrentScheme}
                className="min-h-[38px] py-2 px-3 bg-[#F5F2EB] hover:bg-[#EBE5DA] border border-[#DED7C8] text-[#1C1916] text-[0.75rem] font-medium rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Bookmark className="w-3.5 h-3.5 text-[#8C2D28]" />
                <span>收藏方案</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
