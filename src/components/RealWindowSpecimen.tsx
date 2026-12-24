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
  /** Render single-sash museum windows as a balanced paired casement in landscape cards */
  doubleLeafForSingle?: boolean;
  highlightRegion?: string | null;
  interactive?: boolean;
  onSelectRegion?: (regionId: 'center' | 'petal' | 'corner' | 'border') => void;
  className?: string;
}

/**
 * Authentic museum-photographed Cantonese Manchurian window specimen renderer.
 * Replaces ui.html's placeholder buildManchurianWindowSVG with real decomposed
 * carved rosewood mullions (_wood.webp) + translucent cathedral glass (_glass.webp).
 */
export const RealWindowSpecimen: React.FC<RealWindowSpecimenProps> = ({
  patternId,
  glassTexture = 'water-ripple',
  regionColors,
  useCustomColors = false,
  isNight = false,
  doubleLeafForSingle = true,
  highlightRegion = null,
  interactive = false,
  onSelectRegion,
  className = 'w-full h-full',
}) => {
  const asset = REAL_WINDOW_ASSETS[patternId];
  const showPairedLeaves =
    doubleLeafForSingle && asset.aspectMode === 'single' && !interactive;

  const backdropStyle: React.CSSProperties = isNight
    ? {
        background:
          'radial-gradient(ellipse 95% 90% at 50% 35%, #2A334B 0%, #182032 58%, #0E131F 100%)',
      }
    : {
        background:
          'radial-gradient(ellipse 96% 90% at 50% 24%, #FFFDF8 0%, #F2ECDF 56%, #DCD3C3 100%)',
      };

  const glassFilter = isNight
    ? 'brightness(0.84) contrast(1.08) saturate(1.08)'
    : 'saturate(1.12) brightness(1.04) contrast(1.04)';

  const woodFilter = isNight
    ? 'brightness(0.72) contrast(1.08)'
    : 'contrast(1.04)';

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
          {showPairedLeaves ? (
            <>
              <RealManchurianWindowLayer
                patternId={patternId}
                glassTexture={glassTexture}
                regionColors={regionColors}
                useCustomColors={useCustomColors}
                mode="specimen"
                glassOpacity={isNight ? 0.88 : 0.95}
                glassFilter={glassFilter}
                woodFilter={woodFilter}
              />
              <RealManchurianWindowLayer
                patternId={patternId}
                glassTexture={glassTexture}
                regionColors={regionColors}
                useCustomColors={useCustomColors}
                mode="specimen"
                glassOpacity={isNight ? 0.88 : 0.95}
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
              glassOpacity={isNight ? 0.88 : 0.95}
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

          {/* Diagonal Specular Cathedral Glass Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(132deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 34%, rgba(255,255,255,0.13) 52%, rgba(255,255,255,0) 84%)',
            }}
          />
        </div>
      </div>
    </div>
  );
};
