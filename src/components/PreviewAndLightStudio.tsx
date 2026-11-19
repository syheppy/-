import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Sun,
  Moon,
  SplitSquareHorizontal,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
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
import { ManchurianPatternSvg } from './ManchurianPatternSvg';

interface PreviewAndLightStudioProps {
  scene: WindowScenePreset;
  corners: QuadCorners;
  schemes: RenovationScheme[];
  activeSchemeId: string;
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
  onSelectScheme,
  onChangeGlassTexture,
  hour,
  onChangeHour,
  isNightMode,
  onToggleNightMode,
  onOpenDiyWithCurrent,
  onOpenMaterialList,
}) => {
  const uid = useId().replace(/:/g, '');
  const sceneRefractFilterId = `scene-glass-refract-${uid}`;
  const reliefLusterFilterId = `glass-relief-luster-${uid}`;
  const patinaGrainFilterId = `glass-patina-grain-${uid}`;
  const microDustFilterId = `glass-micro-dust-${uid}`;
  const cornerPatinaGradId = `glass-corner-patina-${uid}`;
  const [compareSplitPct, setCompareSplitPct] = useState<number>(100);
  const [isComparing, setIsComparing] = useState<boolean>(false);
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

  return (
    <div className="space-y-6 lg:space-y-8">
      <h1 className="sr-only">{activeScheme.title}</h1>

      {/* Compact Scene Status & Mode Bar */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-[#6E675E] truncate">
          <span className="hidden sm:inline">{scene.name} · </span>
          <span className="font-mono-num">{sunState.formattedTime}</span> ·{' '}
          <span className="sm:hidden">{sunState.ambientLabel.split(' · ')[0]}</span>
          <span className="hidden sm:inline">{sunState.ambientLabel}</span>
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center p-1 bg-[#EDE9E0]/90 border border-[#E3DFD6] shadow-tray-inset rounded-full">
            <button
              type="button"
              onClick={() => onToggleNightMode(false)}
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-3.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                !isNightMode
                  ? 'bg-[#1E1B18] text-[#FCFBF8] shadow-[0_1px_2px_rgba(30,27,24,0.18)]'
                  : 'text-[#6E675E] hover:text-[#1E1B18]'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-[#E09F3E]" />
              <span>日间</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleNightMode(true)}
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-3.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                isNightMode
                  ? 'bg-[#1E1B18] text-[#FCFBF8] shadow-[0_1px_2px_rgba(30,27,24,0.18)]'
                  : 'text-[#6E675E] hover:text-[#1E1B18]'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-[#E6C280]" />
              <span>夜间</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleCompare}
            className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
              isComparing
                ? 'bg-[#8C2D28] text-[#FCFBF8] border border-[#8C2D28]'
                : 'bg-[#FCFBF8] border border-[#E3DFD6] shadow-surface-inset text-[#1E1B18] hover:bg-white'
            }`}
          >
            <SplitSquareHorizontal className="w-3.5 h-3.5" />
            <span>{isComparing ? '退出对比' : '对比'}</span>
          </button>
        </div>
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left 8 Cols: Pure Architectural Light Stage + Minimal Time Axis */}
        <div className="lg:col-span-8 space-y-6">
          <div
            ref={stageRef}
            data-testid="light-simulation-stage"
            onPointerMove={(e) => {
              if (!isComparing || e.buttons !== 1) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const pct = Math.round(((rect.right - e.clientX) / rect.width) * 100);
              setCompareSplitPct(Math.max(4, Math.min(96, pct)));
            }}
            className={`relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#1E1B18] ring-1 ring-[#1E1B18]/10 shadow-stage-inset select-none ${
              isComparing ? 'cursor-ew-resize' : ''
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
                    ? 'sepia(0.14) saturate(1.06) brightness(0.96)'
                    : hour < 10.5
                    ? 'brightness(1.01) contrast(1.02)'
                    : 'brightness(1.04) contrast(1.03)',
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
                          ? '0.015 0.056'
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
                          ? 16
                          : activeScheme.glassTexture === 'frosted-matte'
                          ? 7.5
                          : 3.2
                      }
                      xChannelSelector="R"
                      yChannelSelector="G"
                      result="refractedScene"
                    />
                    <feGaussianBlur
                      in="refractedScene"
                      stdDeviation={
                        activeScheme.glassTexture === 'frosted-matte'
                          ? 4.4
                          : activeScheme.glassTexture === 'water-ripple'
                          ? 1.15
                          : 0.35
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
                    {/* Convert RGB fractal noise into warm-sepia neutral-centered micro-relief */}
                    <feColorMatrix
                      in="rawGrain"
                      type="matrix"
                      values="
                        0.46 0.38 0.16 0 0.04
                        0.42 0.36 0.14 0 0.02
                        0.34 0.30 0.12 0 -0.02
                        0    0    0    0.85 0
                      "
                      result="warmGrain"
                    />
                    <feComponentTransfer in="warmGrain">
                      <feFuncR type="linear" slope="1.35" intercept="-0.16" />
                      <feFuncG type="linear" slope="1.32" intercept="-0.15" />
                      <feFuncB type="linear" slope="1.26" intercept="-0.14" />
                    </feComponentTransfer>
                  </filter>

                  {/* Filter B: Oblique Sunlit Micro-Dust Motes, Antique Seed Bubbles & Weathered Patina */}
                  <filter
                    id={microDustFilterId}
                    x="0%"
                    y="0%"
                    width="100%"
                    height="100%"
                    colorInterpolationFilters="sRGB"
                  >
                    {/* Sparse high-frequency micro-dust & seed bubble specks */}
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
                        1.1 1.1 0.8 0 -2.18
                      "
                      result="sparseDustMotes"
                    />
                    {/* Low-frequency organic weathering & condensation cloud modulation */}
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
                        0 0 0 0 0.92
                        0 0 0 0 0.83
                        0 0 0 0 0.68
                        0.45 0.35 0.2 0 -0.22
                      "
                      result="weatheredMist"
                    />
                    <feMerge>
                      <feMergeNode in="weatheredMist" />
                      <feMergeNode in="sparseDustMotes" />
                    </feMerge>
                  </filter>

                  <radialGradient id={cornerPatinaGradId} cx="50%" cy="46%" r="62%">
                    <stop offset="0%" stopColor="#FFF8E7" stopOpacity="0" />
                    <stop offset="68%" stopColor="#3B2614" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#1C1006" stopOpacity="0.54" />
                  </radialGradient>

                  {/* Filter C: 3D Surface Relief Luster (Ice-Crack Rugged Ridges & Embossed Glass Micro-Convex Domes) */}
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
                            ? '1.45'
                            : '1.18'
                        }
                      />
                    </feComponentTransfer>
                  </filter>
                </defs>
              </svg>

              {/* Subtle Interior Chromatic Bounce Wash */}
              {!isNightMode && sunState.rayOpacity > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at ${(winLeft + winRight) / 2 + sunState.offsetX * 0.25}% ${Math.min(
                      85,
                      winBottom + 12
                    )}%, ${cPetal}24 0%, ${cCenter}14 36%, transparent 72%)`,
                    mixBlendMode: 'soft-light',
                    opacity: Math.min(0.8, sunState.rayOpacity),
                  }}
                />
              )}

              {/* True 3D Perspective-Warped Stained Glass Window Quad */}
              <div
                style={{ clipPath: windowClipPolygon }}
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                {/* 1. Real Exterior Scene Refracted through Rolled/Frosted Glass */}
                <img
                  src={activePhotoUrl}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    filter: isNightMode
                      ? `url(#${sceneRefractFilterId}) brightness(0.32) contrast(1.06) saturate(0.75)`
                      : `url(#${sceneRefractFilterId}) brightness(1.1) contrast(0.95) saturate(1.04)`,
                    transform: 'scale(1.012)',
                  }}
                />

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

                {/* 2. Primary Stained-Glass Spectral Absorption (Deep Jewel-Toned Multiply Filter) */}
                <div
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: perspectiveMatrix,
                    opacity: isNightMode ? 0.58 : 0.86,
                    filter: isNightMode ? 'none' : 'saturate(1.32) contrast(1.06)',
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

                {/* 3. Luminous Transmitted Color in Sky & Sunlit Foliage (Overlay Blend — Rich Saturation without Chalkiness) */}
                {!isNightMode && (
                  <div
                    style={{
                      width: `${stageSize.width}px`,
                      height: `${stageSize.height}px`,
                      transformOrigin: '0 0',
                      transform: perspectiveMatrix,
                      opacity: activeScheme.glassTexture === 'crystal' ? 0.48 : 0.56,
                      filter: 'saturate(1.35)',
                      mixBlendMode: 'overlay',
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
                )}

                {/* 4. Thick-Glass Refracted Edge Ghosting Layer (CSS backdrop-filter: blur(px) + Lateral Refraction Offset) */}
                <div
                  data-testid="thick-glass-edge-ghost-layer"
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: `${perspectiveMatrix} translate3d(${Number(
                      (
                        glassOptics.ghostOffsetX *
                          (sunState.offsetX >= 0 ? 1 : -1) +
                        sunState.offsetX * 0.04
                      ).toFixed(2)
                    )}px, ${glassOptics.ghostOffsetY}px, 0) scale(1.008)`,
                    backdropFilter: `blur(${glassOptics.ghostBackdropBlurPx}px) saturate(1.18) brightness(1.04)`,
                    WebkitBackdropFilter: `blur(${glassOptics.ghostBackdropBlurPx}px) saturate(1.18) brightness(1.04)`,
                    opacity: glassOptics.ghostEdgeOpacity,
                    mixBlendMode: isNightMode ? 'screen' : 'soft-light',
                    maskImage:
                      'radial-gradient(ellipse 82% 84% at 50% 50%, rgba(0,0,0,0.26) 30%, rgba(0,0,0,0.88) 78%, rgba(0,0,0,0.98) 100%)',
                    WebkitMaskImage:
                      'radial-gradient(ellipse 82% 84% at 50% 50%, rgba(0,0,0,0.26) 30%, rgba(0,0,0,0.88) 78%, rgba(0,0,0,0.98) 100%)',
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

                {/* 5. Grazing Fresnel Glass Reflection & Subtle Top Sky Backlight */}
                <div
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: perspectiveMatrix,
                    background: isNightMode
                      ? `linear-gradient(135deg, rgba(255,236,195,0.1) 0%, rgba(255,255,255,0) 45%, rgba(255,220,165,0.06) 100%)`
                      : `linear-gradient(${
                          122 + Math.round(sunState.offsetX * 0.2)
                        }deg, rgba(255,255,255,0) 14%, rgba(255,252,244,${Number(
                          (glassOptics.fresnelSheenOpacity * 0.72).toFixed(2)
                        )}) 22%, rgba(255,252,244,${Number(
                          (glassOptics.fresnelSheenOpacity * 0.12).toFixed(2)
                        )}) 30%, rgba(255,255,255,0) 48%, rgba(255,252,244,${Number(
                          (glassOptics.fresnelSheenOpacity * 0.34).toFixed(2)
                        )}) 64%, rgba(255,255,255,0) 74%)`,
                  }}
                  className="absolute top-0 left-0"
                />

                {/* 5.2. Pattern- & Texture-Specific 3D Surface Relief Luster (CSS mask-image + feTurbulence Specular Lighting) */}
                <div
                  data-testid="glass-relief-luster-layer"
                  data-relief-mode={glassOptics.reliefMode}
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: perspectiveMatrix,
                    opacity: glassOptics.reliefLusterOpacity,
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
                      className="relative w-full h-full"
                      style={{ filter: `url(#${reliefLusterFilterId})` }}
                    >
                      <ManchurianPatternSvg
                        patternId={activeScheme.patternId}
                        regionColors={activeScheme.regionColors}
                        glassTexture={activeScheme.glassTexture}
                        renderMode="window-overlay"
                      />
                    </div>
                  ))}
                </div>

                {/* 5.5. SVG Aged Glass Mineral Grain, Micro-Dust Specks & Weathered Corner Patina */}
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
                  {/* Tactile Hand-Blown Glass Mineral Grain (Overlay Micro-Relief) */}
                  <svg
                    viewBox="0 0 240 300"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full"
                    style={{
                      opacity: glassOptics.patinaGrainOpacity,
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

                  {/* Oblique Sunlit Micro-Dust Motes & Antique Glass Seed Bubbles */}
                  <svg
                    viewBox="0 0 240 300"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full"
                    style={{
                      opacity: glassOptics.microDustSpeckOpacity,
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

                  {/* Aged Putty Corner Patina & Subtle Time-Worn Sash Vignette */}
                  <svg
                    viewBox="0 0 240 300"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full"
                    style={{
                      opacity: glassOptics.cornerAgeVignetteOpacity,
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

                {/* 6. 100% Solid 3D Carved Teak/Rosewood Muntin Woodwork (Unblended Opaque Wood) */}
                <div
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: perspectiveMatrix,
                    opacity: 0.96,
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

                {/* 7. Recessed Sash Rebate Inner Frame Shadow (Seats Glass Deep Inside Real Window Frame) */}
                <div
                  style={{
                    width: `${stageSize.width}px`,
                    height: `${stageSize.height}px`,
                    transformOrigin: '0 0',
                    transform: perspectiveMatrix,
                    boxShadow:
                      'inset 0 7px 15px rgba(24,14,6,0.78), inset 0 -5px 12px rgba(24,14,6,0.58), inset 6px 0 14px rgba(24,14,6,0.58), inset -6px 0 14px rgba(24,14,6,0.58)',
                  }}
                  className="absolute top-0 left-0"
                />
              </div>

              {/* 8. Foreground Sill Plant Occlusion Layer for Urban Village Flat Window */}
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
                      ? 'sepia(0.14) saturate(1.06) brightness(0.96)'
                      : hour < 10.5
                      ? 'brightness(1.01) contrast(1.02)'
                      : 'brightness(1.04) contrast(1.03)',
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
                      background: `linear-gradient(180deg, ${cPetal}32 0%, ${cCenter}20 34%, ${cCorner}10 64%, transparent 100%)`,
                      filter: 'blur(14px)',
                      mixBlendMode: 'screen',
                      opacity: Math.min(0.62, sunState.rayOpacity * 0.72),
                      transition: 'clip-path 150ms ease, opacity 150ms ease',
                    }}
                    className="absolute inset-0"
                  />

                  {/* Soft Wide Chromatic Caustic Projected onto Horizontal Sill / Desk */}
                  <div
                    style={{
                      left: `${Math.max(-6, Math.min(62, winLeft - 10 + sunState.offsetX * 0.65))}%`,
                      top: `${Math.min(72, winBottom - 5 + sunState.offsetY * 0.08)}%`,
                      width: `${Math.max(36, winWidth * 1.24)}%`,
                      height: `${Math.max(18, winHeight * 0.42)}%`,
                      opacity: Math.min(0.76, sunState.rayOpacity * 0.8),
                      transform: `perspective(480px) rotateX(68deg) skewX(${sunState.skewDeg * 0.9}deg)`,
                      filter: 'blur(8px) saturate(1.65) brightness(1.14)',
                      mixBlendMode: 'screen',
                      maskImage:
                        'radial-gradient(ellipse 68% 62% at 50% 44%, rgba(0,0,0,0.95) 16%, rgba(0,0,0,0.45) 54%, rgba(0,0,0,0) 88%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 68% 62% at 50% 44%, rgba(0,0,0,0.95) 16%, rgba(0,0,0,0.45) 54%, rgba(0,0,0,0) 88%)',
                      transition: 'left 150ms ease, top 150ms ease, transform 150ms ease, opacity 150ms ease',
                    }}
                    className={`absolute grid ${gridClass}`}
                  >
                    {Array.from({ length: paneCount }).map((_, idx) => (
                      <div key={idx} className="w-full h-full">
                        <ManchurianPatternSvg
                          patternId={activeScheme.patternId}
                          regionColors={activeScheme.regionColors}
                          glassTexture={activeScheme.glassTexture}
                          renderMode="light-projection"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Secondary Grounded Pattern Caustic Texture Blent onto Wood/Plaster */}
                  <div
                    style={{
                      left: `${Math.max(-4, Math.min(62, winLeft - 8 + sunState.offsetX * 0.65))}%`,
                      top: `${Math.min(72, winBottom - 4 + sunState.offsetY * 0.08)}%`,
                      width: `${Math.max(34, winWidth * 1.15)}%`,
                      height: `${Math.max(16, winHeight * 0.38)}%`,
                      opacity: Math.min(0.65, sunState.rayOpacity * 0.72),
                      transform: `perspective(480px) rotateX(68deg) skewX(${sunState.skewDeg * 0.9}deg)`,
                      filter: `blur(${glassOptics.diffuseBlurPx + 2.8}px) saturate(1.45)`,
                      mixBlendMode: 'soft-light',
                      maskImage:
                        'radial-gradient(ellipse 64% 58% at 50% 46%, rgba(0,0,0,0.92) 22%, rgba(0,0,0,0.38) 58%, rgba(0,0,0,0) 86%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 64% 58% at 50% 46%, rgba(0,0,0,0.92) 22%, rgba(0,0,0,0.38) 58%, rgba(0,0,0,0) 86%)',
                      transition: 'left 150ms ease, top 150ms ease, transform 150ms ease, opacity 150ms ease',
                    }}
                    className={`absolute grid ${gridClass}`}
                  >
                    {Array.from({ length: paneCount }).map((_, idx) => (
                      <div key={idx} className="w-full h-full">
                        <ManchurianPatternSvg
                          patternId={activeScheme.patternId}
                          regionColors={activeScheme.regionColors}
                          glassTexture={activeScheme.glassTexture}
                          renderMode="light-projection"
                        />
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
                  {/* Warm Amber Table Lamp Pool on Sill & Curtain */}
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
                  {/* Feathered Floral Shadow Projection on Adjacent Wall */}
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
                    className="absolute"
                  >
                    <ManchurianPatternSvg
                      patternId={activeScheme.patternId}
                      regionColors={activeScheme.regionColors}
                      renderMode="light-projection"
                    />
                  </div>
                </div>
              )}
            </div>

            {compareSplitPct < 100 && compareSplitPct > 0 && (
              <div
                style={{ left: `${100 - compareSplitPct}%` }}
                className="absolute z-30 top-0 bottom-0 w-0.5 bg-white/90 shadow-md pointer-events-none flex items-center justify-center"
              >
                <div className="px-2.5 py-1 rounded-full bg-[#1E1B18]/80 backdrop-blur-md text-[#FCFBF8] text-[10px] font-mono-num whitespace-nowrap">
                  前 | 后
                </div>
              </div>
            )}
          </div>

          {/* Unboxed Minimal Solar Time Scrubber */}
          <div className="space-y-4 pt-1">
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
                    className={`min-h-[38px] px-2 py-1.5 text-xs rounded-full transition-colors whitespace-nowrap cursor-pointer text-center ${
                      active
                        ? 'bg-[#1E1B18] text-[#FCFBF8] font-medium border border-[#1E1B18] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
                        : 'bg-[#FCFBF8] border border-[#E3DFD6] shadow-surface-inset text-[#6E675E] hover:text-[#1E1B18]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono-num text-[#6E675E]">08:00</span>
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
              <span className="text-[11px] font-mono-num text-[#6E675E]">18:00</span>
            </div>

            {isComparing && (
              <div className="pt-2 flex items-center gap-3">
                <span className="text-xs text-[#8C2D28] whitespace-nowrap">对比线</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={compareSplitPct}
                  onChange={(e) => setCompareSplitPct(Number(e.target.value))}
                  aria-label="改造前后对比比例滑块"
                  className="flex-1 h-4 cursor-pointer"
                />
                <span className="text-xs font-mono-num text-[#6E675E] w-10 text-right">
                  {compareSplitPct}%
                </span>
              </div>
            )}
          </div>

          {/* Minimal 3-Scheme Strip */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-4 border-t border-[#E3DFD6]">
            {schemes.map((scheme) => {
              const isSelected = scheme.id === activeScheme.id;
              const schemeCost = SOFT_FURNISHING_CATALOG.filter((i) =>
                scheme.itemIds.includes(i.id)
              ).reduce((acc, i) => acc + i.price, 0);

              return (
                <button
                  key={scheme.id}
                  type="button"
                  onClick={() => onSelectScheme(scheme.id)}
                  className={`text-left p-2.5 rounded-xl transition-all flex flex-col sm:flex-row items-center sm:items-center gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-[#1E1B18] text-[#FCFBF8] border border-[#1E1B18] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_4px_12px_-4px_rgba(30,27,24,0.25)]'
                      : 'bg-[#FCFBF8] border border-[#E3DFD6] shadow-surface-inset hover:bg-white text-[#1E1B18]'
                  }`}
                >
                  <div className="w-9 h-11 rounded-xs overflow-hidden border border-[#3A2416]/60 shrink-0">
                    <ManchurianPatternSvg
                      patternId={scheme.patternId}
                      regionColors={scheme.regionColors}
                    />
                  </div>
                  <div className="min-w-0 w-full text-center sm:text-left">
                    <div className="text-[11px] font-medium whitespace-nowrap truncate">
                      {PATTERN_TEMPLATES.find((p) => p.id === scheme.patternId)?.name}
                    </div>
                    <div
                      className={`text-[11px] font-mono-num mt-0.5 ${
                        isSelected ? 'text-[#E6C280]' : 'text-[#6E675E]'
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

        {/* Right 4 Cols: Quiet Specification Ledger */}
        <aside className="lg:col-span-4 space-y-6 lg:pl-2">
          <div className="flex items-center gap-3.5 pb-5 border-b border-[#E3DFD6]">
            <div className="w-12 h-16 shrink-0 rounded-xs overflow-hidden border border-[#3A2416]/75 shadow-2xs">
              <ManchurianPatternSvg
                patternId={activeScheme.patternId}
                regionColors={activeScheme.regionColors}
                glassTexture={activeScheme.glassTexture}
              />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="text-sm font-semibold text-[#1E1B18] truncate">
                {activeScheme.title}
              </div>
              <div className="text-xs text-[#6E675E]">
                {patternMeta.name} · {activeScheme.privacyRating} · {activeScheme.estimatedMinutes}分钟免打孔
              </div>
            </div>
          </div>

          {onChangeGlassTexture && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[#6E675E]">
                <span>彩玻材质折射</span>
                <span>{glassOptics.textureLabel.split(' · ')[1]}</span>
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#EDE9E0]/90 border border-[#E3DFD6] shadow-tray-inset rounded-full">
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
                    className={`min-h-[34px] px-2 text-xs rounded-full transition-all whitespace-nowrap cursor-pointer ${
                      activeScheme.glassTexture === tex.id
                        ? 'bg-[#1E1B18] text-[#FCFBF8] font-medium shadow-[0_1px_2px_rgba(30,27,24,0.18)]'
                        : 'text-[#6E675E] hover:text-[#1E1B18]'
                    }`}
                  >
                    {tex.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#6E675E]">
              <span>搭配单品（{matchedItems.length}件）</span>
              <span className="font-mono-num font-semibold text-[#1E1B18]">
                ¥{totalSchemePrice}
              </span>
            </div>

            <div className="divide-y divide-[#E3DFD6]">
              {matchedItems.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <span className="text-xs text-[#1E1B18] truncate">{item.name}</span>
                  <span className="text-xs font-mono-num text-[#6E675E] shrink-0">
                    ¥{item.price}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={onOpenMaterialList}
              className="w-full min-h-[48px] py-3 px-4 bg-[#1E1B18] hover:bg-[#2F2B26] text-[#FCFBF8] text-xs font-medium rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#E6C280]" />
              <span>核对物料清单（¥{totalSchemePrice}）</span>
            </button>
            <button
              type="button"
              onClick={onOpenDiyWithCurrent}
              className="w-full min-h-[44px] py-2.5 px-4 bg-[#FCFBF8] hover:bg-white border border-[#E3DFD6] shadow-surface-inset text-[#8C2D28] hover:text-[#1E1B18] text-xs font-medium rounded-full transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>去纹样工坊调色</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
