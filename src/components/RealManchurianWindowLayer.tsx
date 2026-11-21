import React, { useEffect, useId, useRef } from 'react';
import { GlassTexture, PatternId } from '../utils/yiyuLogic';
import {
  REAL_WINDOW_ASSETS,
  buildRegionHighlightMatrix,
  buildRegionRecolorMatrix,
} from '../utils/realWindows';

export interface RealManchurianWindowLayerProps {
  patternId: PatternId;
  glassTexture: GlassTexture;
  regionColors?: Record<string, string>;
  useCustomColors?: boolean;
  /** 'window' = translucent over real room outdoor sky/trees; 'specimen' = backlit showcase in DIY/cards */
  mode?: 'window' | 'specimen';
  /** CSS filter applied to glass layer (color style / time-of-day warmth / texture blur) */
  glassFilter?: string;
  /** CSS filter applied to opaque carved wood frame (e.g. night dimming / subtle warmth) */
  woodFilter?: string;
  /** Glass layer opacity multiplier (0..1) */
  glassOpacity?: number;
  /** When true on a 'pair' double-sash window inside a narrow vertical opening, shows 1 balanced full sash */
  cropHalfSingleSash?: boolean;
  /** Highlight a specific semantic region gently (used in Workshop) */
  highlightRegion?: string | null;
  /** Enable direct click-on-pane region picking in Workshop */
  interactive?: boolean;
  onSelectRegion?: (regionId: 'center' | 'petal' | 'corner' | 'border') => void;
  className?: string;
}

const regionCanvasCache = new Map<
  string,
  { width: number; height: number; data: Uint8ClampedArray }
>();

export const RealManchurianWindowLayer: React.FC<RealManchurianWindowLayerProps> = ({
  patternId,
  glassTexture,
  regionColors,
  useCustomColors = false,
  mode = 'window',
  glassFilter,
  woodFilter,
  glassOpacity = 1,
  cropHalfSingleSash = false,
  highlightRegion = null,
  interactive = false,
  onSelectRegion,
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/:/g, '');
  const recolorFilterId = `rw-recolor-${uid}`;
  const highlightFilterId = `rw-hi-${uid}`;
  const containerRef = useRef<HTMLDivElement>(null);

  const asset = REAL_WINDOW_ASSETS[patternId];

  // Pre-cache regionsSrc pixel buffer for instant click-to-paint hit-testing in Workshop
  useEffect(() => {
    if (!interactive) return;
    const src = asset.regionsSrc;
    if (regionCanvasCache.has(src)) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth || 200;
        c.height = img.naturalHeight || 260;
        const ctx = c.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, c.width, c.height);
        const imgData = ctx.getImageData(0, 0, c.width, c.height);
        regionCanvasCache.set(src, {
          width: c.width,
          height: c.height,
          data: imgData.data,
        });
      } catch {
        // ignore tainted canvas errors
      }
    };
    img.src = src;
  }, [interactive, asset.regionsSrc]);

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || !onSelectRegion || !containerRef.current) return;
    const cached = regionCanvasCache.get(asset.regionsSrc);
    if (!cached) return;

    const rect = containerRef.current.getBoundingClientRect();
    const cx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const cy = (e.clientY - rect.top) / Math.max(1, rect.height);

    // Map click coordinate accurately through object-cover aspect cropping
    const containerAspect = rect.width / Math.max(1, rect.height);
    const imgAspect = cached.width / Math.max(1, cached.height);
    let u = cx;
    let v = cy;
    if (containerAspect > imgAspect) {
      // Top/bottom cropped
      const visibleH = imgAspect / containerAspect;
      v = (1 - visibleH) / 2 + cy * visibleH;
    } else {
      // Left/right cropped
      const visibleW = containerAspect / imgAspect;
      u = (1 - visibleW) / 2 + cx * visibleW;
    }

    const px = Math.max(0, Math.min(cached.width - 1, Math.floor(u * cached.width)));
    const py = Math.max(0, Math.min(cached.height - 1, Math.floor(v * cached.height)));
    const offset = (py * cached.width + px) * 4;
    const r = cached.data[offset];
    const g = cached.data[offset + 1];
    const b = cached.data[offset + 2];
    const a = cached.data[offset + 3];

    if (a < 90) return; // clicked solid wood bar
    if (r > 140) onSelectRegion('center');
    else if (g > 140) onSelectRegion('petal');
    else if (b > 140) onSelectRegion('corner');
    else onSelectRegion('border');
  };

  const recolorMatrix =
    useCustomColors && regionColors
      ? buildRegionRecolorMatrix(regionColors, glassTexture, mode)
      : '';

  const highlightMatrix = highlightRegion
    ? buildRegionHighlightMatrix(highlightRegion)
    : '';

  const textureExtraFilter =
    glassTexture === 'frosted-matte'
      ? 'blur(0.55px) contrast(0.95)'
      : glassTexture === 'water-ripple'
      ? 'contrast(1.04)'
      : 'contrast(1.06)';

  const combinedGlassFilter = [glassFilter, textureExtraFilter]
    .filter(Boolean)
    .join(' ');

  const innerFrameClass = cropHalfSingleSash
    ? 'absolute top-0 left-0 w-[200%] h-full'
    : 'absolute inset-0 w-full h-full';

  return (
    <div
      ref={containerRef}
      onClick={interactive ? handleContainerClick : undefined}
      className={`relative overflow-hidden ${
        interactive ? 'cursor-crosshair' : ''
      } ${className}`}
    >
      <div className={innerFrameClass}>
        {/* LAYER 1: Physically Translucent Stained Glass (lets outdoor sky & trees shine through!) */}
        {!useCustomColors ? (
          <img
            src={asset.glassSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover object-center optical-layer-transition"
            style={{
              opacity: glassOpacity,
              filter: combinedGlassFilter || undefined,
            }}
          />
        ) : (
          <div
            className="absolute inset-0 w-full h-full isolate optical-layer-transition"
            style={{
              opacity: glassOpacity,
              filter: combinedGlassFilter || undefined,
            }}
          >
            {/* Live GPU 4-Region Recolored Stained-Glass Channel */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full"
            >
              <defs>
                <filter
                  id={recolorFilterId}
                  x="0%"
                  y="0%"
                  width="100%"
                  height="100%"
                  colorInterpolationFilters="sRGB"
                >
                  <feColorMatrix type="matrix" values={recolorMatrix} />
                </filter>
              </defs>
              <image
                href={asset.regionsSrc}
                x="0"
                y="0"
                width="100"
                height="100"
                preserveAspectRatio="xMidYMid slice"
                filter={`url(#${recolorFilterId})`}
              />
            </svg>

            {/* Real Photographed Cathedral Glass Patina, Hand-Rolled Ripples & Bevel Shading */}
            <img
              src={asset.lumaSrc}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
              style={{
                mixBlendMode: 'overlay',
                opacity: glassTexture === 'frosted-matte' ? 0.56 : 0.78,
              }}
            />
          </div>
        )}

        {/* Optional subtle region zone shimmer in Workshop */}
        {highlightRegion && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ mixBlendMode: 'screen' }}
          >
            <defs>
              <filter
                id={highlightFilterId}
                x="0%"
                y="0%"
                width="100%"
                height="100%"
                colorInterpolationFilters="sRGB"
              >
                <feColorMatrix type="matrix" values={highlightMatrix} />
              </filter>
            </defs>
            <image
              href={asset.regionsSrc}
              x="0"
              y="0"
              width="100"
              height="100"
              preserveAspectRatio="xMidYMid slice"
              filter={`url(#${highlightFilterId})`}
            />
          </svg>
        )}

        {/* LAYER 2: Opaque Real Photographed Carved Rosewood Frame, Mullions & Etched Filigree */}
        <img
          src={asset.woodSrc}
          alt={asset.origin}
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
          style={{
            opacity: 0.99,
            filter: woodFilter || undefined,
          }}
        />
      </div>
    </div>
  );
};
