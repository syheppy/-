import React, { useEffect, useId, useRef, useState } from 'react';
import flatPlantFgUrl from '../assets/images/flat_plant_fg.webp';
import {
  REAL_WINDOW_ASSETS,
  getColorStyleCssFilter,
  resolveWindowSashLayout,
} from '../utils/realWindows';
import {
  ColorStyle,
  GlassTexture,
  Point2D,
  PatternId,
  QuadCorners,
  WindowScenePreset,
  calculateGlassOpticsProfile,
  calculateSunlightState,
  clampCornerPoints,
  computePerspectiveMatrix3d,
} from '../utils/yiyuLogic';
import { timeValToSolarParams } from '../utils/yiyuStudioCatalog';
import { RealManchurianWindowLayer } from './RealManchurianWindowLayer';
import { StageMediaSkeleton } from './ui/SkeletonLoaders';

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

const PRESET_NATURAL_ASPECT = 1200 / 896; // Exact pixel ratio of all 3 studio room photos + alpha foreground

export function getSceneFocalPoint(scene: WindowScenePreset): {
  fx: number;
  fy: number;
} {
  if (scene.customImageUrl) return { fx: 0.5, fy: 0.5 };
  if (scene.id === 'urban-village-flat') {
    // Keep the oak desk, large right-hand window (x:76.5%..100%) and foreground pilea plant framed in portrait viewports
    return { fx: 0.98, fy: 0.5 };
  }
  if (scene.id === 'old-community-bay') {
    return { fx: 0.54, fy: 0.48 };
  }
  return { fx: 0.5, fy: 0.48 };
}

export function computeObjectCoverPlane(
  stageW: number,
  stageH: number,
  imgAspect: number,
  fx: number,
  fy: number
): { left: number; top: number; width: number; height: number } {
  const sw = Math.max(1, stageW);
  const sh = Math.max(1, stageH);
  const safeAspect = Math.max(0.25, imgAspect || PRESET_NATURAL_ASPECT);

  let width: number;
  let height: number;
  if (sw / sh > safeAspect) {
    width = sw;
    height = sw / safeAspect;
  } else {
    height = sh;
    width = sh * safeAspect;
  }

  const left = (sw - width) * fx;
  const top = (sh - height) * fy;
  return { left, top, width, height };
}

/**
 * Maps an image-space percentage point (0..100%) into outer stage percentage coordinates (0..100%)
 * so floating UI overlays (like diamond hotspots) align with the cropped object-cover plane.
 */
export function mapImagePctToStagePct(
  pt: Point2D,
  stageW: number,
  stageH: number,
  scene: WindowScenePreset,
  imgAspect = PRESET_NATURAL_ASPECT
): Point2D {
  const { fx, fy } = getSceneFocalPoint(scene);
  const plane = computeObjectCoverPlane(stageW, stageH, imgAspect, fx, fy);
  const px = plane.left + (pt.x / 100) * plane.width;
  const py = plane.top + (pt.y / 100) * plane.height;
  return {
    x: Math.max(8, Math.min(92, (px / Math.max(1, stageW)) * 100)),
    y: Math.max(14, Math.min(86, (py / Math.max(1, stageH)) * 100)),
  };
}

const CORNER_KEYS: { key: keyof QuadCorners; label: string }[] = [
  { key: 'tl', label: '左上' },
  { key: 'tr', label: '右上' },
  { key: 'br', label: '右下' },
  { key: 'bl', label: '左下' },
];

export interface RealOpticalRoomStageProps {
  mode: 'before' | 'after';
  scene: WindowScenePreset;
  corners: QuadCorners;
  patternId: PatternId;
  timeVal: number; // 0..100 continuous
  glassTexture?: GlassTexture;
  colorStyle?: ColorStyle;
  regionColors?: Record<string, string>;
  useCustomColors?: boolean;
  /** 'hero' enables heavy SVG refraction/relief/patina filters; 'card' uses fast GPU compositing for 60fps cards */
  quality?: 'hero' | 'card';
  /** Enable interactive 4-corner perspective dragging right on the stage */
  isCalibrating?: boolean;
  onChangeCorners?: (next: QuadCorners) => void;
  className?: string;
}

export const RealOpticalRoomStage: React.FC<RealOpticalRoomStageProps> = ({
  mode,
  scene,
  corners,
  patternId,
  timeVal,
  glassTexture = 'water-ripple',
  colorStyle = 'classic-contrast',
  regionColors,
  useCustomColors = false,
  quality = 'hero',
  isCalibrating = false,
  onChangeCorners,
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/:/g, '');
  const sceneRefractFilterId = `opt-refract-${uid}`;
  const reliefLusterFilterId = `opt-relief-${uid}`;
  const patinaGrainFilterId = `opt-patina-${uid}`;
  const cornerPatinaGradId = `opt-vignette-${uid}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const photoImgRef = useRef<HTMLImageElement>(null);

  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: quality === 'hero' ? 370 : 180,
    height: quality === 'hero' ? 460 : 130,
  });
  const [imgAspect, setImgAspect] = useState<number>(PRESET_NATURAL_ASPECT);
  const [imgLoaded, setImgLoaded] = useState<boolean>(false);
  const [draggingCorner, setDraggingCorner] = useState<keyof QuadCorners | null>(
    null
  );

  const activePhotoUrl = scene.customImageUrl || scene.imageUrl;

  useEffect(() => {
    const imgEl = photoImgRef.current;
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      setImgLoaded(true);
    } else {
      setImgLoaded(false);
    }
  }, [activePhotoUrl]);

  useEffect(() => {
    if (!scene.customImageUrl) {
      setImgAspect(PRESET_NATURAL_ASPECT);
    }
  }, [scene.customImageUrl, scene.id]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      // Use unscaled layout clientWidth/clientHeight so CSS transform: scale(...) in Gallery Overview never under-sizes the plane!
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (cw > 12 && ch > 12) {
        setStageSize({ width: cw, height: ch });
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width > 12 && rect.height > 12) {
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

  const handleImgLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const el = e.currentTarget;
    if (el.naturalWidth > 0 && el.naturalHeight > 0) {
      const ratio = el.naturalWidth / el.naturalHeight;
      if (Math.abs(ratio - imgAspect) > 0.005) {
        setImgAspect(ratio);
      }
    }
    setImgLoaded(true);
  };

  const { fx, fy } = getSceneFocalPoint(scene);
  const plane = computeObjectCoverPlane(
    stageSize.width,
    stageSize.height,
    imgAspect,
    fx,
    fy
  );

  const { hour, isNightMode } = timeValToSolarParams(timeVal);

  if (mode === 'before') {
    return (
      <div
        ref={containerRef}
        className={`relative overflow-hidden bg-[#121312] select-none ${className}`}
      >
        {!imgLoaded && <StageMediaSkeleton />}
        <div
          data-loaded={imgLoaded ? 'true' : 'false'}
          className="blur-media-reveal"
          style={{
            position: 'absolute',
            left: `${plane.left}px`,
            top: `${plane.top}px`,
            width: `${plane.width}px`,
            height: `${plane.height}px`,
          }}
        >
          <img
            ref={photoImgRef}
            src={activePhotoUrl}
            alt={scene.name}
            onLoad={handleImgLoad}
            onError={() => setImgLoaded(true)}
            referrerPolicy="no-referrer"
            draggable={false}
            className="w-full h-full block"
            style={{
              filter: isNightMode
                ? 'brightness(0.42) contrast(1.06) saturate(0.78)'
                : 'none',
              transition: 'filter 240ms ease',
            }}
          />
        </div>
      </div>
    );
  }

  const sunState = calculateSunlightState(hour, isNightMode);
  const glassOptics = calculateGlassOpticsProfile(
    glassTexture,
    sunState.solarElevationDeg,
    isNightMode,
    patternId
  );

  const winLeft = Math.min(corners.tl.x, corners.bl.x);
  const winRight = Math.max(corners.tr.x, corners.br.x);
  const winTop = Math.min(corners.tl.y, corners.tr.y);
  const winBottom = Math.max(corners.bl.y, corners.br.y);
  const winWidth = Math.max(16, winRight - winLeft);
  const winHeight = Math.max(18, winBottom - winTop);

  const realWindowAsset = REAL_WINDOW_ASSETS[patternId];
  const sashLayout = resolveWindowSashLayout(
    realWindowAsset,
    (winWidth / 100) * plane.width,
    (winHeight / 100) * plane.height,
    corners
  );
  const paneCount = sashLayout.paneCols;
  const gridClass =
    paneCount === 2
      ? 'grid-cols-2 grid-rows-1 gap-[2px] bg-[#2B170D]'
      : 'grid-cols-1 grid-rows-1';

  const windowClipPolygon = `polygon(${corners.tl.x}% ${corners.tl.y}%, ${corners.tr.x}% ${corners.tr.y}%, ${corners.br.x}% ${corners.br.y}%, ${corners.bl.x}% ${corners.bl.y}%)`;
  const perspectiveMatrix = computePerspectiveMatrix3d(
    plane.width,
    plane.height,
    corners
  );

  const [causticPrimary, causticSecondary, causticAccent] =
    useCustomColors && regionColors
      ? [
          regionColors.center || '#B8332A',
          regionColors.petal || '#E09F3E',
          regionColors.corner || '#1D4E89',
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
      ? 0.75
      : 1.0;

  const dayT = Math.max(0, Math.min(1, (hour - 8) / 10));
  const morningFactor = Math.max(0, 1 - dayT * 2.35);
  const noonFactor = Math.max(0, 1 - Math.abs(dayT - 0.5) * 2.8);
  const sunsetFactor = Math.max(0, (dayT - 0.52) / 0.48);
  const lowSunStretch = Math.max(0, Math.min(1, 1 - noonFactor));

  const roomDayFilter = `sepia(${(sunsetFactor * 0.28).toFixed(2)}) hue-rotate(${(
    morningFactor * -6 -
    sunsetFactor * 4.5
  ).toFixed(1)}deg) saturate(${(
    0.96 -
    morningFactor * 0.06 +
    noonFactor * 0.05 +
    sunsetFactor * 0.22
  ).toFixed(2)}) brightness(${(
    1.0 +
    noonFactor * 0.06 -
    sunsetFactor * 0.12
  ).toFixed(2)}) contrast(${(1.0 + noonFactor * 0.03 + sunsetFactor * 0.06).toFixed(2)})`;

  const glassDayFilter = `${
    useCustomColors ? 'saturate(1.08)' : getColorStyleCssFilter(colorStyle)
  } sepia(${(sunsetFactor * 0.2).toFixed(2)}) hue-rotate(${(
    morningFactor * -5
  ).toFixed(1)}deg) brightness(${(
    1.06 +
    noonFactor * 0.12 -
    sunsetFactor * 0.05
  ).toFixed(2)})`;

  const glassNightFilter = 'brightness(0.58) contrast(1.12) saturate(0.98)';
  const woodDayFilter = `sepia(${(sunsetFactor * 0.18).toFixed(2)}) brightness(${(
    0.96 +
    noonFactor * 0.06 -
    sunsetFactor * 0.08
  ).toFixed(2)}) contrast(1.04)`;
  const woodNightFilter = 'brightness(0.48) sepia(0.28) contrast(1.12)';

  const glassBaseOpacity = isNightMode
    ? 0.86
    : glassTexture === 'crystal'
    ? 0.84
    : glassTexture === 'water-ripple'
    ? 0.92
    : 0.96;

  const causticStrength =
    Math.min(1, 0.54 + sunState.rayOpacity * 0.55) * causticChromaScale;
  const isHero = quality === 'hero';

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      !isCalibrating ||
      !draggingCorner ||
      !onChangeCorners ||
      !planeRef.current ||
      !containerRef.current
    ) {
      return;
    }
    const outerRect = containerRef.current.getBoundingClientRect();
    const planeRect = planeRef.current.getBoundingClientRect();
    // Clamp pointer inside visible outer stage so handles can never be dragged off-screen
    const clampedClientX = Math.max(
      outerRect.left + 8,
      Math.min(outerRect.right - 8, e.clientX)
    );
    const clampedClientY = Math.max(
      outerRect.top + 8,
      Math.min(outerRect.bottom - 8, e.clientY)
    );

    const xPct =
      ((clampedClientX - planeRect.left) / Math.max(1, planeRect.width)) * 100;
    const yPct =
      ((clampedClientY - planeRect.top) / Math.max(1, planeRect.height)) * 100;

    onChangeCorners(
      clampCornerPoints({
        ...corners,
        [draggingCorner]: { x: xPct, y: yPct },
      })
    );
  };

  const polygonPointsStr = `${corners.tl.x},${corners.tl.y} ${corners.tr.x},${corners.tr.y} ${corners.br.x},${corners.br.y} ${corners.bl.x},${corners.bl.y}`;

  return (
    <div
      ref={containerRef}
      onPointerMove={isCalibrating ? handlePointerMove : undefined}
      onPointerUp={isCalibrating ? () => setDraggingCorner(null) : undefined}
      onPointerCancel={isCalibrating ? () => setDraggingCorner(null) : undefined}
      className={`relative isolate overflow-hidden bg-[#121312] select-none ${
        isCalibrating ? 'touch-none' : ''
      } ${className}`}
    >
      {/* Heavy Physical SVG Filters (Hero Stage Only for 60fps Performance) */}
      {isHero && (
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
                  glassTexture === 'water-ripple' ? 'turbulence' : 'fractalNoise'
                }
                baseFrequency={
                  glassTexture === 'water-ripple'
                    ? '0.018 0.056'
                    : glassTexture === 'frosted-matte'
                    ? '0.36 0.36'
                    : '0.012 0.022'
                }
                numOctaves={glassTexture === 'crystal' ? 1 : 2}
                seed="11"
                result="outdoorGlassNoise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="outdoorGlassNoise"
                scale={
                  glassTexture === 'water-ripple'
                    ? 14
                    : glassTexture === 'frosted-matte'
                    ? 9
                    : 3
                }
                xChannelSelector="R"
                yChannelSelector="G"
                result="refractedScene"
              />
              <feGaussianBlur
                in="refractedScene"
                stdDeviation={
                  glassTexture === 'frosted-matte'
                    ? 4.2
                    : glassTexture === 'water-ripple'
                    ? 1.4
                    : 0.35
                }
              />
            </filter>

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
                numOctaves="2"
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
                  0    0    0    0.62 0
                "
              />
            </filter>

            <radialGradient id={cornerPatinaGradId} cx="50%" cy="46%" r="68%">
              <stop offset="0%" stopColor="#FFF8E7" stopOpacity="0" />
              <stop offset="80%" stopColor="#3B2614" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#1C1006" stopOpacity="0.20" />
            </radialGradient>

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
                numOctaves="2"
                seed="14"
                result="reliefBumpMap"
              />
              <feSpecularLighting
                in="reliefBumpMap"
                surfaceScale={glassOptics.reliefSurfaceScale}
                specularConstant="1.3"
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
      )}

      {!imgLoaded && <StageMediaSkeleton />}

      {/* Aspect-Locked Image Coordinate Plane (Guarantees 100% Sub-Pixel Window Alignment Across Any Viewport Ratio!) */}
      <div
        ref={planeRef}
        data-loaded={imgLoaded ? 'true' : 'false'}
        style={{
          position: 'absolute',
          left: `${plane.left}px`,
          top: `${plane.top}px`,
          width: `${plane.width}px`,
          height: `${plane.height}px`,
        }}
        className="isolate blur-media-reveal"
      >
        {/* 1. Real Room Photograph with Solar Color-Temperature Grading */}
        <img
          ref={photoImgRef}
          src={activePhotoUrl}
          alt="改造后满洲窗实景"
          onLoad={handleImgLoad}
          onError={() => setImgLoaded(true)}
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute inset-0 w-full h-full block"
          style={{
            filter: isNightMode
              ? 'brightness(0.28) contrast(1.1) saturate(0.78)'
              : roomDayFilter,
            transition: 'filter 200ms ease',
          }}
        />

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
                  className="absolute inset-0 w-full h-full block"
                  style={{
                    filter: isHero
                      ? `url(#${sceneRefractFilterId}) brightness(${
                          isNightMode ? 0.36 : 1.15
                        })`
                      : `blur(1.2px) brightness(${isNightMode ? 0.36 : 1.15})`,
                  }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundColor:
                      idx % 2 === 1 ? causticSecondary : causticAccent,
                    opacity: isNightMode ? 0.22 : 0.26 * causticChromaScale,
                    mixBlendMode: isNightMode ? 'screen' : 'multiply',
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {/* Coordinated Secondary Bedside Window Sash (Urban Village Flat) */}
        {!scene.customImageUrl && scene.id === 'urban-village-flat' && (
          <div
            style={{
              clipPath:
                'polygon(49.2% 28.0%, 52.7% 26.2%, 52.7% 55.8%, 49.2% 55.0%)',
            }}
            className="absolute inset-0 pointer-events-none"
          >
            <img
              src={activePhotoUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full block"
              style={{
                filter: `blur(1.4px) brightness(${isNightMode ? 0.36 : 1.12})`,
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: causticAccent,
                opacity: isNightMode ? 0.2 : 0.24 * causticChromaScale,
                mixBlendMode: isNightMode ? 'screen' : 'multiply',
              }}
            />
          </div>
        )}

        {/* 2. True 3D Perspective-Warped Dual-Layer Real Cantonese Stained-Glass Window */}
        <div
          style={{ clipPath: windowClipPolygon }}
          className="absolute inset-0 w-full h-full pointer-events-none isolate"
        >
          {/* Exterior Sky & Trees Refracted Through Cathedral Glass */}
          <img
            src={activePhotoUrl}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full block"
            style={{
              filter: isHero
                ? isNightMode
                  ? `url(#${sceneRefractFilterId}) brightness(0.36) contrast(1.06) saturate(0.75)`
                  : `url(#${sceneRefractFilterId}) brightness(${(
                      1.18 +
                      noonFactor * 0.1 -
                      sunsetFactor * 0.06
                    ).toFixed(2)}) contrast(0.92) saturate(0.95)`
                : isNightMode
                ? 'blur(1.2px) brightness(0.36)'
                : `blur(${glassTexture === 'frosted-matte' ? '3px' : '1.2px'}) brightness(1.18)`,
              transform: 'scale(1.012)',
            }}
          />

          {/* Backlit Sky Luminance Diffusion */}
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
                  'linear-gradient(var(--in-oklab) 180deg, rgba(14, 22, 44, 0.62) 0%, rgba(26, 20, 32, 0.46) 100%)',
              }}
            />
          )}

          {/* 2A. Optical Transmission Stained-Glass Plane (Subtractive Multiply) */}
          <div
            style={{
              width: `${plane.width}px`,
              height: `${plane.height}px`,
              transformOrigin: '0 0',
              transform: perspectiveMatrix,
              mixBlendMode: isNightMode ? 'normal' : 'multiply',
            }}
            className={`absolute top-0 left-0 grid ${gridClass}`}
          >
            {Array.from({ length: paneCount }).map((_, paneIdx) => (
              <RealManchurianWindowLayer
                key={paneIdx}
                patternId={patternId}
                glassTexture={glassTexture}
                regionColors={regionColors}
                useCustomColors={useCustomColors}
                mode="window"
                layer="glass"
                glassOpacity={
                  isNightMode ? glassBaseOpacity * 0.8 : glassBaseOpacity
                }
                glassFilter={isNightMode ? glassNightFilter : glassDayFilter}
                cropHalfSingleSash={sashLayout.cropHalfSingleSash}
              />
            ))}
          </div>

          {/* 2B. Subtle Frosted Daylight Scatter Pass */}
          {!isNightMode && (
            <div
              style={{
                width: `${plane.width}px`,
                height: `${plane.height}px`,
                transformOrigin: '0 0',
                transform: perspectiveMatrix,
                opacity:
                  glassTexture === 'frosted-matte'
                    ? 0.28
                    : scene.id === 'street-narrow-nosill'
                    ? 0.24
                    : 0.16,
              }}
              className={`absolute top-0 left-0 grid ${gridClass}`}
            >
              {Array.from({ length: paneCount }).map((_, paneIdx) => (
                <RealManchurianWindowLayer
                  key={paneIdx}
                  patternId={patternId}
                  glassTexture={glassTexture}
                  regionColors={regionColors}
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

          {/* 2C. Carved Rosewood Frame & Mullions Plane */}
          <div
            style={{
              width: `${plane.width}px`,
              height: `${plane.height}px`,
              transformOrigin: '0 0',
              transform: perspectiveMatrix,
            }}
            className={`absolute top-0 left-0 grid ${gridClass}`}
          >
            {Array.from({ length: paneCount }).map((_, paneIdx) => (
              <RealManchurianWindowLayer
                key={paneIdx}
                patternId={patternId}
                glassTexture={glassTexture}
                regionColors={regionColors}
                useCustomColors={useCustomColors}
                mode="window"
                layer="wood"
                woodFilter={isNightMode ? woodNightFilter : woodDayFilter}
                cropHalfSingleSash={sashLayout.cropHalfSingleSash}
              />
            ))}
          </div>

          {/* Hero-Only Specular Relief, Fresnel Sheen & Aged Mineral Patina */}
          {isHero && (
            <>
              {!isNightMode && (
                <img
                  src={activePhotoUrl}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full block pointer-events-none"
                  style={{
                    filter: `blur(6px) brightness(${(1.12 + noonFactor * 0.12).toFixed(2)})`,
                    opacity: scene.id === 'street-narrow-nosill' ? 0.11 : 0.15,
                    mixBlendMode: 'screen',
                    transform: 'scale(1.015)',
                  }}
                />
              )}

              <div
                style={{
                  width: `${plane.width}px`,
                  height: `${plane.height}px`,
                  transformOrigin: '0 0',
                  transform: perspectiveMatrix,
                  background: isNightMode
                    ? 'linear-gradient(135deg, rgba(255,232,188,0.12) 0%, rgba(255,255,255,0) 46%, rgba(255,216,158,0.08) 100%)'
                    : `linear-gradient(${
                        122 + Math.round(sunState.offsetX * 0.18)
                      }deg, rgba(255,255,255,0) 14%, rgba(255,253,246,${Number(
                        (glassOptics.fresnelSheenOpacity * 0.62).toFixed(2)
                      )}) 24%, rgba(255,255,255,0) 52%, rgba(255,252,244,${Number(
                        (glassOptics.fresnelSheenOpacity * 0.28).toFixed(2)
                      )}) 66%, rgba(255,255,255,0) 78%)`,
                }}
                className="absolute top-0 left-0"
              />

              <div
                style={{
                  width: `${plane.width}px`,
                  height: `${plane.height}px`,
                  transformOrigin: '0 0',
                  transform: perspectiveMatrix,
                  opacity: Number(
                    (glassOptics.reliefLusterOpacity * 0.45).toFixed(2)
                  ),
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

              <div
                style={{
                  width: `${plane.width}px`,
                  height: `${plane.height}px`,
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
                    opacity: Number(
                      (glassOptics.patinaGrainOpacity * 0.58).toFixed(2)
                    ),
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
                    opacity: Number(
                      (glassOptics.cornerAgeVignetteOpacity * 0.48).toFixed(2)
                    ),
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
            </>
          )}

          {/* Recessed Architectural Top-Lintel Shadow */}
          <div
            style={{
              width: `${plane.width}px`,
              height: `${plane.height}px`,
              transformOrigin: '0 0',
              transform: perspectiveMatrix,
              boxShadow:
                'inset 0 3px 6px rgba(28,18,10,0.28), inset 0 -1px 4px rgba(28,18,10,0.16), inset 2px 0 4px rgba(28,18,10,0.18), inset -2px 0 4px rgba(28,18,10,0.18)',
            }}
            className="absolute top-0 left-0"
          />
        </div>

        {/* 3. Alpha-Matted Foreground Potted Plant Occlusion (Urban Village Flat — Pixel-Locked!) */}
        {!scene.customImageUrl && scene.id === 'urban-village-flat' && (
          <img
            src={flatPlantFgUrl}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full block pointer-events-none"
            style={{
              filter: isNightMode
                ? 'brightness(0.28) contrast(1.1) saturate(0.78)'
                : roomDayFilter,
            }}
          />
        )}

        {/* 4. Physically Coherent Optical Chromatic Caustics & Night Warm Lamp Halo */}
        {!isNightMode && sunState.rayOpacity > 0 ? (
          <div className="absolute inset-0 pointer-events-none">
            {morningFactor > 0.02 && (
              <div
                style={{
                  background: `linear-gradient(var(--in-oklab) 115deg, rgba(196, 224, 255, ${(
                    morningFactor * 0.2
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
            )}

            {/* Bay Window Oak Sill & Sunlit Left Alcove Caustics */}
            {!scene.customImageUrl && scene.id === 'old-community-bay' && (
              <>
                <div
                  style={{
                    background: [
                      `radial-gradient(var(--in-oklab) ellipse ${(18 + lowSunStretch * 6).toFixed(1)}% ${(3.2 + lowSunStretch * 2.2).toFixed(1)}% at ${(48 - lowSunStretch * 5).toFixed(1)}% ${(66.6 + lowSunStretch * 2.0).toFixed(1)}%, ${hexToRgba(causticPrimary, 0.45 * causticStrength)} 0%, ${hexToRgba(causticPrimary, 0.18 * causticStrength)} 48%, transparent 100%)`,
                      `radial-gradient(var(--in-oklab) ellipse ${(16 + lowSunStretch * 5).toFixed(1)}% ${(2.8 + lowSunStretch * 1.9).toFixed(1)}% at ${(58 - lowSunStretch * 4).toFixed(1)}% ${(66.3 + lowSunStretch * 1.8).toFixed(1)}%, ${hexToRgba(causticSecondary, 0.4 * causticStrength)} 0%, ${hexToRgba(causticSecondary, 0.15 * causticStrength)} 48%, transparent 100%)`,
                      `radial-gradient(var(--in-oklab) ellipse ${(14 + lowSunStretch * 4).toFixed(1)}% ${(2.6 + lowSunStretch * 1.8).toFixed(1)}% at ${(38 - lowSunStretch * 3).toFixed(1)}% ${(67.2 + lowSunStretch * 2.1).toFixed(1)}%, ${hexToRgba(causticAccent, 0.36 * causticStrength)} 0%, ${hexToRgba(causticAccent, 0.13 * causticStrength)} 46%, transparent 100%)`,
                    ].join(', '),
                    mixBlendMode: 'color',
                  }}
                  className="absolute inset-0"
                />
                <div
                  style={{
                    background: [
                      `radial-gradient(var(--in-oklab) ellipse 6.5% ${(16 + lowSunStretch * 8).toFixed(1)}% at 23.5% ${(43 + lowSunStretch * 4).toFixed(1)}%, ${hexToRgba(causticPrimary, (0.16 + lowSunStretch * 0.18) * causticStrength)} 0%, ${hexToRgba(causticSecondary, (0.09 + lowSunStretch * 0.1) * causticStrength)} 52%, transparent 100%)`,
                      `radial-gradient(var(--in-oklab) ellipse 5.5% ${(12 + lowSunStretch * 6).toFixed(1)}% at 22.8% ${(55 + lowSunStretch * 3).toFixed(1)}%, ${hexToRgba(causticAccent, (0.14 + lowSunStretch * 0.14) * causticStrength)} 0%, transparent 100%)`,
                    ].join(', '),
                    mixBlendMode: 'color',
                  }}
                  className="absolute inset-0"
                />
              </>
            )}

            {/* Urban Village Oak Desk & Sunlit Plaster Column Caustics */}
            {!scene.customImageUrl && scene.id === 'urban-village-flat' && (
              <>
                <div
                  style={{
                    background: [
                      `radial-gradient(var(--in-oklab) ellipse ${(16 + lowSunStretch * 6).toFixed(1)}% ${(6.5 + lowSunStretch * 3).toFixed(1)}% at ${(80 - lowSunStretch * 5).toFixed(1)}% ${(84 + lowSunStretch * 2).toFixed(1)}%, ${hexToRgba(causticPrimary, 0.44 * causticStrength)} 0%, ${hexToRgba(causticSecondary, 0.2 * causticStrength)} 52%, transparent 100%)`,
                      `radial-gradient(var(--in-oklab) ellipse ${(14 + lowSunStretch * 5).toFixed(1)}% ${(5.5 + lowSunStretch * 2.5).toFixed(1)}% at ${(70 - lowSunStretch * 4).toFixed(1)}% ${(80 + lowSunStretch * 2).toFixed(1)}%, ${hexToRgba(causticAccent, 0.38 * causticStrength)} 0%, transparent 100%)`,
                      `radial-gradient(var(--in-oklab) ellipse 7% ${(18 + lowSunStretch * 6).toFixed(1)}% at 66.5% ${(42 + lowSunStretch * 4).toFixed(1)}%, ${hexToRgba(causticSecondary, 0.26 * causticStrength)} 0%, transparent 100%)`,
                    ].join(', '),
                    mixBlendMode: 'color',
                  }}
                  className="absolute inset-0"
                />
                <div
                  style={{
                    background: `radial-gradient(var(--in-oklab) ellipse ${(18 + lowSunStretch * 5).toFixed(1)}% ${(6 + lowSunStretch * 2.5).toFixed(1)}% at ${(77 - lowSunStretch * 4).toFixed(1)}% ${(83 + lowSunStretch * 2).toFixed(1)}%, ${hexToRgba(causticSecondary, 0.22 * causticStrength)} 0%, transparent 100%)`,
                    mixBlendMode: 'screen',
                  }}
                  className="absolute inset-0"
                />
              </>
            )}

            {/* Narrow Dusk Window / Custom Photo Floor Caustics */}
            {(scene.customImageUrl || scene.id === 'street-narrow-nosill') && (
              <div
                style={{
                  background: [
                    `radial-gradient(var(--in-oklab) ellipse ${(22 + lowSunStretch * 7).toFixed(1)}% ${(9 + lowSunStretch * 4).toFixed(1)}% at ${Math.max(15, Math.min(85, (winLeft + winRight) / 2 + sunState.offsetX * 0.28)).toFixed(1)}% ${Math.min(93, winBottom + 8 + lowSunStretch * 3).toFixed(1)}%, ${hexToRgba(causticPrimary, 0.42 * causticStrength)} 0%, ${hexToRgba(causticSecondary, 0.22 * causticStrength)} 48%, transparent 100%)`,
                    `radial-gradient(var(--in-oklab) ellipse ${(16 + lowSunStretch * 5).toFixed(1)}% ${(7 + lowSunStretch * 3).toFixed(1)}% at ${Math.max(15, Math.min(85, (winLeft + winRight) / 2 + sunState.offsetX * 0.18 - 8)).toFixed(1)}% ${Math.min(95, winBottom + 10 + lowSunStretch * 3).toFixed(1)}%, ${hexToRgba(causticAccent, 0.34 * causticStrength)} 0%, transparent 100%)`,
                  ].join(', '),
                  mixBlendMode: 'soft-light',
                }}
                className="absolute inset-0"
              />
            )}
          </div>
        ) : (
          /* Night 2700K Warm Interior Reading Lamp Ambient Glow + Subtle Backlit Stained-Glass Shimmer */
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: [
                `radial-gradient(var(--in-oklab) ellipse 52% 42% at 78% 76%, rgba(255, 198, 108, 0.42) 0%, rgba(216, 144, 36, 0.16) 48%, transparent 100%)`,
                `radial-gradient(var(--in-oklab) ellipse 38% 28% at ${((winLeft + winRight) / 2).toFixed(1)}% ${(winBottom + 6).toFixed(1)}%, ${hexToRgba(causticSecondary, 0.22)} 0%, transparent 100%)`,
              ].join(', '),
              mixBlendMode: 'screen',
            }}
          />
        )}

        {/* 5. Optional Interactive 4-Corner Perspective Calibration Overlay */}
        {isCalibrating && onChangeCorners && (
          <div className="absolute inset-0 z-30">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <polygon
                points={polygonPointsStr}
                fill="rgba(216, 144, 36, 0.10)"
                stroke="#F6F5F0"
                strokeWidth="0.45"
                strokeDasharray="1.8 1.4"
              />
            </svg>
            {CORNER_KEYS.map(({ key, label }) => {
              const pt = corners[key];
              const active = draggingCorner === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={`拖动校准窗框${label}角`}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    try {
                      (e.currentTarget as HTMLElement).setPointerCapture(
                        e.pointerId
                      );
                    } catch {
                      // ignore
                    }
                    setDraggingCorner(key);
                  }}
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center cursor-grab active:cursor-grabbing"
                >
                  <span
                    className={`w-3.5 h-3.5 rotate-45 rounded-[2px] border-[1.5px] transition-transform ${
                      active
                        ? 'bg-[#D89024] border-white scale-125 shadow-[0_0_12px_rgba(216,144,36,0.9)]'
                        : 'bg-[#F6F5F0] border-[#1C1B19] shadow-md'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
