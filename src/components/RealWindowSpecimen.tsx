import React from 'react';
import { REAL_WINDOW_ASSETS } from '../utils/realWindows';
import { GlassTexture, PatternId } from '../utils/yiyuLogic';
import { RealManchurianWindowLayer } from './RealManchurianWindowLayer';

export interface RealWindowSpecimenProps {
  patternId: PatternId;
  glassTexture?: GlassTexture;
  regionColors?: Record<string, string>;
  useCustomColors?: boolean;
  isNight?: boolean;
  /** Continuous daylight warmth 0 (cool 5600K dawn) -> 0.5 (sunlit afternoon) -> 0.75 (golden dusk) -> 1 (2700K indigo night) */
  warmth?: number;
  /** Continuous privacy diffusion 0 (crystal clear view) -> 0.5 (rippled refraction) -> 1 (frosted privacy mist) */
  privacy?: number;
  /** Render single-sash museum windows as a balanced paired casement in landscape cards */
  doubleLeafForSingle?: boolean;
  highlightRegion?: string | null;
  interactive?: boolean;
  onSelectRegion?: (regionId: 'center' | 'petal' | 'corner' | 'border') => void;
  className?: string;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function lerpRgb(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): string {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Interpolates realistic Lingnan exterior sky light across continuous warmth (0..1):
 * 0.00 = Crisp Morning Sky Blue (5600K)
 * 0.45 = Warm Xiguan Sunlit Afternoon (5100K)
 * 0.72 = Rich Golden-Coral Sunset (3400K)
 * 1.00 = Deep Twilight Indigo + Warm Interior Lamp (2700K)
 */
function buildContinuousBackdrop(warmth: number): {
  skyGradient: string;
  foliageColor: string;
  sunGlowOpacity: number;
  nightLampOpacity: number;
  glassFilter: string;
  woodFilter: string;
} {
  const w = Math.max(0, Math.min(1, warmth));

  let topCol: string;
  let midCol: string;
  let botCol: string;
  let foliageColor: string;
  let glassFilter: string;
  let woodFilter: string;

  if (w < 0.45) {
    const t = w / 0.45;
    topCol = lerpRgb([166, 206, 240], [238, 232, 214], t);
    midCol = lerpRgb([224, 240, 250], [255, 247, 224], t);
    botCol = lerpRgb([204, 224, 232], [244, 222, 184], t);
    foliageColor = lerpRgb([46, 92, 74], [58, 92, 62], t);
    const sat = lerp(1.06, 1.18, t).toFixed(2);
    const bri = lerp(1.05, 1.09, t).toFixed(2);
    const sep = lerp(0.0, 0.08, t).toFixed(2);
    glassFilter = `saturate(${sat}) brightness(${bri}) sepia(${sep}) contrast(1.04)`;
    woodFilter = `brightness(${lerp(1.0, 1.04, t).toFixed(2)}) contrast(1.04)`;
  } else if (w < 0.74) {
    const t = (w - 0.45) / 0.29;
    topCol = lerpRgb([238, 232, 214], [218, 134, 86], t);
    midCol = lerpRgb([255, 247, 224], [248, 178, 108], t);
    botCol = lerpRgb([244, 222, 184], [224, 132, 78], t);
    foliageColor = lerpRgb([58, 92, 62], [68, 52, 42], t);
    const sat = lerp(1.18, 1.28, t).toFixed(2);
    const bri = lerp(1.09, 0.99, t).toFixed(2);
    const sep = lerp(0.08, 0.24, t).toFixed(2);
    glassFilter = `saturate(${sat}) brightness(${bri}) sepia(${sep}) contrast(1.06)`;
    woodFilter = `brightness(${lerp(1.04, 0.92, t).toFixed(2)}) sepia(${lerp(0, 0.14, t).toFixed(2)})`;
  } else {
    const t = (w - 0.74) / 0.26;
    topCol = lerpRgb([218, 134, 86], [24, 34, 58], t);
    midCol = lerpRgb([248, 178, 108], [32, 42, 68], t);
    botCol = lerpRgb([224, 132, 78], [18, 24, 38], t);
    foliageColor = lerpRgb([68, 52, 42], [14, 20, 30], t);
    const sat = lerp(1.28, 1.05, t).toFixed(2);
    const bri = lerp(0.99, 0.76, t).toFixed(2);
    const sep = lerp(0.24, 0.12, t).toFixed(2);
    glassFilter = `saturate(${sat}) brightness(${bri}) sepia(${sep}) contrast(1.1)`;
    woodFilter = `brightness(${lerp(0.92, 0.68, t).toFixed(2)}) contrast(1.08)`;
  }

  return {
    skyGradient: `linear-gradient(180deg, ${topCol} 0%, ${midCol} 52%, ${botCol} 100%)`,
    foliageColor,
    sunGlowOpacity: w < 0.76 ? Math.max(0.15, 1 - Math.abs(w - 0.56) * 1.9) : 0,
    nightLampOpacity: w > 0.72 ? Math.min(1, (w - 0.72) / 0.24) : 0,
    glassFilter,
    woodFilter,
  };
}

/**
 * Authentic museum-photographed Cantonese Manchurian window specimen renderer.
 * Supports continuous daylight warmth & optical privacy/refraction simulation
 * using real decomposed carved rosewood mullions (_wood.webp) + translucent cathedral glass (_glass.webp).
 */
export const RealWindowSpecimen: React.FC<RealWindowSpecimenProps> = ({
  patternId,
  glassTexture = 'water-ripple',
  regionColors,
  useCustomColors = false,
  isNight = false,
  warmth,
  privacy,
  doubleLeafForSingle = true,
  highlightRegion = null,
  interactive = false,
  onSelectRegion,
  className = 'w-full h-full',
}) => {
  const asset = REAL_WINDOW_ASSETS[patternId];
  const showPairedLeaves =
    doubleLeafForSingle && asset.aspectMode === 'single' && !interactive;

  const hasContinuousOptics =
    typeof warmth === 'number' || typeof privacy === 'number';
  const effectiveWarmth =
    typeof warmth === 'number' ? warmth : isNight ? 0.96 : 0.42;
  const effectivePrivacy =
    typeof privacy === 'number'
      ? privacy
      : glassTexture === 'crystal'
      ? 0.14
      : glassTexture === 'frosted-matte'
      ? 0.88
      : 0.48;

  const continuous = hasContinuousOptics
    ? buildContinuousBackdrop(effectiveWarmth)
    : null;

  const backdropStyle: React.CSSProperties = continuous
    ? { background: continuous.skyGradient }
    : isNight
    ? {
        background:
          'radial-gradient(ellipse 95% 90% at 50% 35%, #2A334B 0%, #182032 58%, #0E131F 100%)',
      }
    : {
        background:
          'radial-gradient(ellipse 96% 90% at 50% 24%, #FFFDF8 0%, #F2ECDF 56%, #DCD3C3 100%)',
      };

  // Physical texture + privacy blur & opacity modulation
  const textureFrostBoost =
    glassTexture === 'frosted-matte'
      ? 0.22
      : glassTexture === 'water-ripple'
      ? 0.06
      : -0.08;
  const clampedPrivacy = Math.max(
    0,
    Math.min(1, effectivePrivacy + textureFrostBoost)
  );

  // Clear = 0.6px blur so courtyard greenery shines clearly; Frosted = 11px milky diffusion
  const exteriorBlurPx = (0.4 + clampedPrivacy * 11).toFixed(1);
  // Clear glass lets more courtyard light & silhouettes through; frosted glass is milkier & denser
  const dynamicGlassOpacity = hasContinuousOptics
    ? Number(lerp(0.68, 0.94, clampedPrivacy).toFixed(2))
    : isNight
    ? 0.88
    : 0.95;

  const glassFilter = continuous
    ? continuous.glassFilter
    : isNight
    ? 'brightness(0.84) contrast(1.08) saturate(1.08)'
    : 'saturate(1.12) brightness(1.04) contrast(1.04)';

  const woodFilter = continuous
    ? continuous.woodFilter
    : isNight
    ? 'brightness(0.72) contrast(1.08)'
    : 'contrast(1.04)';

  const milkVeilOpacity = hasContinuousOptics
    ? Number(lerp(0.02, effectiveWarmth > 0.78 ? 0.26 : 0.46, clampedPrivacy).toFixed(2))
    : 0;

  return (
    <div
      style={backdropStyle}
      className={`relative overflow-hidden select-none isolate ${className}`}
    >
      {/* Subtle Aged Teak Outer Casement Rebate */}
      <div className="absolute inset-0 p-[2px] bg-gradient-to-b from-[#4B3627] via-[#352419] to-[#23170F]">
        <div
          style={backdropStyle}
          className={`relative w-full h-full overflow-hidden rounded-[2px] ${
            showPairedLeaves
              ? 'grid grid-cols-2 gap-[2px] bg-[#2A1B12]'
              : 'block'
          }`}
        >
          {/* Continuous Daylight Courtyard Foliage + Sun / Night Sconce Backdrop (Visible Through Translucent Glass) */}
          {continuous && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              {/* Distant Lingnan Courtyard Bamboo & Eave Silhouette — blurs smoothly as privacy increases */}
              <svg
                viewBox="0 0 240 280"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 w-full h-full"
                style={{
                  filter: `blur(${exteriorBlurPx}px)`,
                  opacity: lerp(0.58, 0.24, clampedPrivacy),
                  transform: 'scale(1.06)',
                }}
              >
                {/* Sun / Moon Disc */}
                <circle
                  cx={lerp(66, 178, effectiveWarmth)}
                  cy={lerp(56, 138, effectiveWarmth)}
                  r={lerp(32, 22, clampedPrivacy)}
                  fill={effectiveWarmth > 0.74 ? '#DCE6FF' : '#FFF8DC'}
                  opacity={effectiveWarmth > 0.74 ? 0.35 : 0.85}
                />
                {/* Distant Courtyard Roof Eave */}
                <path
                  d="M-10 218 Q 72 198 138 206 Q 196 212 252 194 L 252 290 L -10 290 Z"
                  fill={continuous.foliageColor}
                  opacity="0.45"
                />
                {/* Bamboo & Banana Leaf Silhouettes */}
                <g fill={continuous.foliageColor} opacity="0.72">
                  <path d="M18 280 C 26 210 38 145 58 76 C 48 148 40 212 32 280 Z" />
                  <ellipse cx="64" cy="96" rx="34" ry="8" transform="rotate(-24 64 96)" />
                  <ellipse cx="44" cy="126" rx="30" ry="7" transform="rotate(18 44 126)" />
                  <ellipse cx="78" cy="144" rx="36" ry="8.5" transform="rotate(-14 78 144)" />
                  <ellipse cx="188" cy="84" rx="38" ry="9" transform="rotate(22 188 84)" />
                  <ellipse cx="170" cy="122" rx="32" ry="7.5" transform="rotate(-18 170 122)" />
                  <ellipse cx="204" cy="158" rx="34" ry="8" transform="rotate(12 204 158)" />
                  <path d="M214 280 C 204 206 196 138 180 58 C 190 136 198 206 202 280 Z" />
                </g>
              </svg>

              {/* Golden Sun Slant Shaft */}
              {continuous.sunGlowOpacity > 0.02 && (
                <div
                  className="absolute inset-0"
                  style={{
                    opacity: continuous.sunGlowOpacity * 0.55,
                    background:
                      'linear-gradient(128deg, rgba(255,244,210,0.68) 0%, rgba(255,212,138,0.24) 44%, transparent 74%)',
                  }}
                />
              )}

              {/* Warm 2700K Interior Brass Sconce Glow at Night */}
              {continuous.nightLampOpacity > 0.02 && (
                <div
                  className="absolute inset-0"
                  style={{
                    opacity: continuous.nightLampOpacity * 0.72,
                    background:
                      'radial-gradient(ellipse 85% 65% at 50% 88%, rgba(242,174,78,0.68) 0%, rgba(216,128,44,0.22) 55%, transparent 100%)',
                  }}
                />
              )}

              {/* Frosted Milky Diffusion Veil Driven Directly by Privacy Axis */}
              <div
                className="absolute inset-0"
                style={{
                  opacity: milkVeilOpacity,
                  background:
                    effectiveWarmth > 0.78
                      ? 'radial-gradient(circle at 50% 50%, rgba(226,232,246,0.55), rgba(180,192,216,0.4))'
                      : 'radial-gradient(circle at 50% 50%, rgba(252,250,245,0.92), rgba(240,237,230,0.82))',
                }}
              />
            </div>
          )}

          {showPairedLeaves ? (
            <>
              <RealManchurianWindowLayer
                patternId={patternId}
                glassTexture={glassTexture}
                regionColors={regionColors}
                useCustomColors={useCustomColors}
                mode="specimen"
                glassOpacity={dynamicGlassOpacity}
                glassFilter={glassFilter}
                woodFilter={woodFilter}
              />
              <RealManchurianWindowLayer
                patternId={patternId}
                glassTexture={glassTexture}
                regionColors={regionColors}
                useCustomColors={useCustomColors}
                mode="specimen"
                glassOpacity={dynamicGlassOpacity}
                glassFilter={glassFilter}
                woodFilter={woodFilter}
              />
            </>
          ) : (
            <RealManchurianWindowLayer
              patternId={patternId}
              glassTexture={glassTexture}
              regionColors={regionColors}
              useCustomColors={useCustomColors}
              mode="specimen"
              glassOpacity={dynamicGlassOpacity}
              glassFilter={glassFilter}
              woodFilter={woodFilter}
              highlightRegion={highlightRegion}
              interactive={interactive}
              onSelectRegion={onSelectRegion}
            />
          )}

          {/* Vintage Brass Casement Latch on Double-Leaf Meeting Stile */}
          {showPairedLeaves && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[4px] h-[16px] rounded-[1.5px] bg-gradient-to-b from-[#F0D48A] via-[#C9A04E] to-[#8C6926] border border-[#5A4114]/70 shadow-sm"
            />
          )}

          {/* Tactile Physical Surface Finish Overlay (Crystal Prism vs Water-Ripple vs Frosted Matte) */}
          {glassTexture === 'water-ripple' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                opacity: hasContinuousOptics ? 0.42 : 0.24,
                background:
                  'repeating-radial-gradient(ellipse 140% 24% at 48% 36%, rgba(255,255,255,0.28) 0px, rgba(255,255,255,0.04) 5px, transparent 10px)',
                mixBlendMode: 'soft-light',
              }}
            />
          )}
          {glassTexture === 'frosted-matte' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                opacity: hasContinuousOptics ? 0.36 : 0.22,
                background:
                  'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.45) 0%, rgba(240,238,232,0.25) 100%)',
                backdropFilter: 'blur(0.8px)',
              }}
            />
          )}

          {/* Diagonal Specular Cathedral Glass Sheen (Crispest on Crystal, Softer on Frosted) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              opacity:
                glassTexture === 'crystal'
                  ? 1
                  : glassTexture === 'water-ripple'
                  ? 0.65
                  : 0.28,
              background:
                'linear-gradient(132deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.03) 34%, rgba(255,255,255,0.16) 52%, rgba(255,255,255,0) 84%)',
            }}
          />
        </div>
      </div>
    </div>
  );
};
