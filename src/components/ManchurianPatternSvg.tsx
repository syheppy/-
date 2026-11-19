import React, { useId } from 'react';
import { GlassTexture, PatternId } from '../utils/yiyuLogic';

interface ManchurianPatternSvgProps {
  patternId: PatternId;
  regionColors: Record<string, string>;
  glassTexture?: GlassTexture;
  interactive?: boolean;
  selectedRegion?: string | null;
  onSelectRegion?: (regionId: string) => void;
  isLightProjection?: boolean;
  renderMode?: 'specimen' | 'window-overlay' | 'muntin-frame' | 'light-projection';
  className?: string;
}

export const ManchurianPatternSvg: React.FC<ManchurianPatternSvgProps> = ({
  patternId,
  regionColors,
  glassTexture = 'water-ripple',
  interactive = false,
  selectedRegion = null,
  onSelectRegion,
  isLightProjection = false,
  renderMode,
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/:/g, '');
  const sheenId = `glass-sheen-${uid}`;
  const paneBacklightId = `pane-backlight-${uid}`;
  const rippleId = `ripple-lines-${uid}`;
  const embossedConvexId = `embossed-convex-${uid}`;
  const frostedId = `frosted-grain-${uid}`;
  const refractFilterId = `refract-glass-${uid}`;
  const edgeBloomFilterId = `edge-bloom-${uid}`;
  const muntinDepthId = `muntin-depth-${uid}`;
  const muntin3dFilterId = `muntin-3d-${uid}`;

  const mode = renderMode ?? (isLightProjection ? 'light-projection' : 'specimen');
  const isProjection = mode === 'light-projection';
  const isWindowOverlay = mode === 'window-overlay';
  const isMuntinFrame = mode === 'muntin-frame';

  const cCenter = regionColors.center || '#B8332A';
  const cPetal = regionColors.petal || '#E09F3E';
  const cCorner = regionColors.corner || '#1D4E89';
  const cBorder = regionColors.border || '#2A6F4E';

  const frameStroke = isProjection
    ? 'rgba(30, 27, 24, 0.12)'
    : isMuntinFrame
    ? '#442D1B'
    : isWindowOverlay
    ? 'rgba(36, 22, 11, 0.42)'
    : '#382214';
  const innerStroke = isProjection
    ? 'rgba(30, 27, 24, 0.08)'
    : isMuntinFrame
    ? '#48301D'
    : isWindowOverlay
    ? 'rgba(32, 18, 9, 0.45)'
    : '#4A2E1B';

  const glassOpacity = isMuntinFrame
    ? 0
    : isProjection
    ? 0.56
    : isWindowOverlay
    ? glassTexture === 'frosted-matte'
      ? 0.88
      : glassTexture === 'water-ripple'
      ? 0.82
      : 0.74
    : glassTexture === 'frosted-matte'
    ? 0.88
    : glassTexture === 'water-ripple'
    ? 0.82
    : 0.72;

  const getRegionProps = (regionId: 'center' | 'petal' | 'corner' | 'border', fillHex: string) => {
    const isSelected = interactive && selectedRegion === regionId;
    const isOuterBorderInScene =
      regionId === 'border' && (isWindowOverlay || isMuntinFrame);
    return {
      fill: isMuntinFrame ? 'none' : fillHex,
      fillOpacity: glassOpacity,
      stroke: isSelected
        ? '#FBF9F5'
        : isOuterBorderInScene
        ? 'none'
        : innerStroke,
      strokeWidth: isSelected
        ? 4
        : isOuterBorderInScene
        ? 0
        : isMuntinFrame
        ? 3.4
        : isProjection
        ? 1.2
        : isWindowOverlay
        ? 5.5
        : 2.3,
      strokeLinejoin: 'round' as const,
      className: interactive
        ? 'cursor-pointer transition-opacity duration-150 hover:opacity-95'
        : undefined,
      onClick: interactive && onSelectRegion
        ? (e: React.MouseEvent) => {
            e.stopPropagation();
            onSelectRegion(regionId);
          }
        : undefined,
    };
  };

  return (
    <svg
      viewBox="0 0 240 300"
      preserveAspectRatio="none"
      className={className}
      aria-label={`满洲窗纹样-${patternId}`}
    >
      <defs>
        <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="32%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="68%" stopColor="#1E1B18" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.24" />
        </linearGradient>
        <radialGradient id={paneBacklightId} cx="50%" cy="36%" r="68%">
          <stop offset="0%" stopColor="#FFE8B8" stopOpacity="0.12" />
          <stop offset="65%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#1A0F06" stopOpacity="0.28" />
        </radialGradient>
        <pattern
          id={rippleId}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(28)"
        >
          <path
            d="M 0,4 Q 4,0.5 8,4 T 16,4"
            fill="none"
            stroke="#FFFDF9"
            strokeWidth="0.9"
            strokeOpacity="0.16"
          />
          <path
            d="M 0,11 Q 4,7.5 8,11 T 16,11"
            fill="none"
            stroke="#1E1208"
            strokeWidth="0.7"
            strokeOpacity="0.12"
          />
        </pattern>
        <pattern id={frostedId} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="0.65" fill="#FFFFFF" fillOpacity="0.22" />
          <circle cx="4.5" cy="4.2" r="0.55" fill="#1E1B18" fillOpacity="0.08" />
        </pattern>
        {/* Embossed Cathedral Glass Micro-Convex Lenslet Pattern (压花玻璃微凸面晶格) */}
        <pattern
          id={embossedConvexId}
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path
            d="M 1,6 A 5,5 0 0,1 11,6"
            fill="none"
            stroke="#FFFDF7"
            strokeWidth="0.85"
            strokeOpacity="0.24"
          />
          <path
            d="M 1,6 A 5,5 0 0,0 11,6"
            fill="none"
            stroke="#1C1108"
            strokeWidth="0.7"
            strokeOpacity="0.14"
          />
          <circle cx="5.2" cy="4.4" r="1.3" fill="#FFFDF8" fillOpacity="0.18" />
        </pattern>
        <filter
          id={refractFilterId}
          x="-6%"
          y="-6%"
          width="112%"
          height="112%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type={
              patternId === 'ice-crack' || glassTexture === 'water-ripple'
                ? 'turbulence'
                : 'fractalNoise'
            }
            baseFrequency={
              patternId === 'ice-crack'
                ? '0.064 0.088'
                : glassTexture === 'water-ripple'
                ? '0.018 0.048'
                : glassTexture === 'frosted-matte'
                ? '0.24 0.24'
                : '0.012 0.012'
            }
            numOctaves={
              patternId === 'ice-crack' ? 3 : glassTexture === 'water-ripple' ? 1 : 2
            }
            seed="7"
            result="glassNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="glassNoise"
            scale={
              patternId === 'ice-crack'
                ? 5.2
                : glassTexture === 'water-ripple'
                ? 2.8
                : glassTexture === 'frosted-matte'
                ? 1.6
                : 0.8
            }
            xChannelSelector="R"
            yChannelSelector="G"
            result="refracted"
          />
          {glassTexture === 'frosted-matte' ? (
            <feGaussianBlur in="refracted" stdDeviation="1.45" />
          ) : glassTexture === 'water-ripple' ? (
            <feGaussianBlur in="refracted" stdDeviation="0.65" />
          ) : (
            <feGaussianBlur in="refracted" stdDeviation="0.25" />
          )}
        </filter>
        <filter
          id={edgeBloomFilterId}
          x="-18%"
          y="-18%"
          width="136%"
          height="136%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type={glassTexture === 'water-ripple' ? 'turbulence' : 'fractalNoise'}
            baseFrequency={
              glassTexture === 'water-ripple' ? '0.016 0.044' : '0.18 0.18'
            }
            numOctaves={glassTexture === 'water-ripple' ? 1 : 2}
            seed="3"
            result="scatterNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="scatterNoise"
            scale={glassTexture === 'water-ripple' ? 3.0 : 1.6}
            xChannelSelector="R"
            yChannelSelector="G"
            result="warped"
          />
          <feGaussianBlur
            in="warped"
            stdDeviation={
              glassTexture === 'frosted-matte'
                ? 4.8
                : glassTexture === 'water-ripple'
                ? 3.4
                : 2.1
            }
            result="edgeHalo"
          />
          <feComponentTransfer in="edgeHalo" result="boostedHalo">
            <feFuncA type="linear" slope="1.22" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode in="boostedHalo" />
            <feMergeNode in="warped" />
          </feMerge>
        </filter>
        <filter id={muntinDepthId} x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow
            dx="1.1"
            dy="1.7"
            stdDeviation="1.2"
            floodColor="#140C07"
            floodOpacity="0.48"
          />
        </filter>
        <filter
          id={muntin3dFilterId}
          x="-12%"
          y="-12%"
          width="124%"
          height="124%"
          colorInterpolationFilters="sRGB"
        >
          {/* 1. Warm sunlit teak wood chamfer & glass bevel highlight */}
          <feDropShadow
            dx="-0.8"
            dy="-0.8"
            stdDeviation="0.35"
            floodColor="#D6A97A"
            floodOpacity="0.55"
            result="bevelGlint"
          />
          {/* 2. Solid 10mm wooden muntin bar directional cast shadow onto glass pane */}
          <feDropShadow
            in="bevelGlint"
            dx="1.4"
            dy="2.0"
            stdDeviation="1.6"
            floodColor="#160C05"
            floodOpacity="0.68"
          />
        </filter>
      </defs>

      <g
        filter={
          isMuntinFrame
            ? `url(#${muntin3dFilterId})`
            : isWindowOverlay
            ? `url(#${refractFilterId})`
            : isProjection
            ? `url(#${edgeBloomFilterId})`
            : undefined
        }
      >
        {/* Outer Border Region */}
        <rect x="0" y="0" width="240" height="300" {...getRegionProps('border', cBorder)} />

      {/* Inner Main Field */}
      <rect
        x="22"
        y="24"
        width="196"
        height="252"
        {...getRegionProps('corner', cCorner)}
      />

      {patternId === 'begonia' && (
        <g>
          {/* Four Corner Fretwork Panes */}
          <rect x="22" y="24" width="44" height="44" {...getRegionProps('corner', cCorner)} />
          <rect x="174" y="24" width="44" height="44" {...getRegionProps('corner', cCorner)} />
          <rect x="22" y="232" width="44" height="44" {...getRegionProps('corner', cCorner)} />
          <rect x="174" y="232" width="44" height="44" {...getRegionProps('corner', cCorner)} />

          {/* Top, Bottom, Left, Right Petal Strips */}
          <polygon points="66,24 174,24 152,68 88,68" {...getRegionProps('petal', cPetal)} />
          <polygon points="66,276 174,276 152,232 88,232" {...getRegionProps('petal', cPetal)} />
          <polygon points="22,68 66,68 66,232 22,232" {...getRegionProps('petal', cPetal)} />
          <polygon points="174,68 218,68 218,232 174,232" {...getRegionProps('petal', cPetal)} />

          {/* Central Begonia Blossom Core (海棠花心) */}
          <path
            d="M 120,56
               C 148,56 164,76 156,104
               C 184,112 192,138 192,150
               C 192,162 184,188 156,196
               C 164,224 148,244 120,244
               C 92,244 76,224 84,196
               C 56,188 48,162 48,150
               C 48,138 56,112 84,104
               C 76,76 92,56 120,56 Z"
            {...getRegionProps('center', cCenter)}
          />

          {/* Center Cross Mullions & Etched Inner Medallion */}
          <circle
            cx="120"
            cy="150"
            r="34"
            {...getRegionProps('petal', cPetal)}
          />
          <circle
            cx="120"
            cy="150"
            r="16"
            {...getRegionProps('center', cCenter)}
          />
          <line x1="120" y1="24" x2="120" y2="276" stroke={frameStroke} strokeWidth="2.4" pointerEvents="none" />
          <line x1="22" y1="150" x2="218" y2="150" stroke={frameStroke} strokeWidth="2.4" pointerEvents="none" />
        </g>
      )}

      {patternId === 'swastika' && (
        <g>
          {/* Four Corner Squares */}
          <rect x="22" y="24" width="54" height="58" {...getRegionProps('corner', cCorner)} />
          <rect x="164" y="24" width="54" height="58" {...getRegionProps('corner', cCorner)} />
          <rect x="22" y="218" width="54" height="58" {...getRegionProps('corner', cCorner)} />
          <rect x="164" y="218" width="54" height="58" {...getRegionProps('corner', cCorner)} />

          {/* Interlocking Fretwork Arms (Petal Region) */}
          <rect x="76" y="24" width="88" height="58" {...getRegionProps('petal', cPetal)} />
          <rect x="76" y="218" width="88" height="58" {...getRegionProps('petal', cPetal)} />
          <rect x="22" y="82" width="54" height="136" {...getRegionProps('petal', cPetal)} />
          <rect x="164" y="82" width="54" height="136" {...getRegionProps('petal', cPetal)} />

          {/* Central Diamond & Fret Core */}
          <rect x="76" y="82" width="88" height="136" {...getRegionProps('center', cCenter)} />
          <polygon points="120,92 156,150 120,208 84,150" {...getRegionProps('petal', cPetal)} />
          <rect x="104" y="134" width="32" height="32" {...getRegionProps('center', cCenter)} />

          {/* Traditional Wan-Fret Geometric Lattice Overlay */}
          <path
            d="M 48,52 L 96,52 L 96,112 M 192,52 L 144,52 L 144,112 M 48,248 L 96,248 L 96,188 M 192,248 L 144,248 L 144,188"
            fill="none"
            stroke={frameStroke}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            pointerEvents="none"
          />
        </g>
      )}

      {patternId === 'ice-crack' && (
        <g>
          {/* Outer Ice Shards (Corner Region) */}
          <polygon points="22,24 98,24 76,84 22,96" {...getRegionProps('corner', cCorner)} />
          <polygon points="98,24 166,24 148,78 76,84" {...getRegionProps('petal', cPetal)} />
          <polygon points="166,24 218,24 218,102 148,78" {...getRegionProps('corner', cCorner)} />

          <polygon points="22,96 76,84 64,162 22,184" {...getRegionProps('petal', cPetal)} />
          <polygon points="148,78 218,102 218,188 168,164" {...getRegionProps('petal', cPetal)} />

          <polygon points="22,184 64,162 84,224 22,276" {...getRegionProps('corner', cCorner)} />
          <polygon points="22,276 84,224 156,220 142,276" {...getRegionProps('petal', cPetal)} />
          <polygon points="142,276 156,220 218,188 218,276" {...getRegionProps('corner', cCorner)} />

          {/* Inner Crackle Ring */}
          <polygon points="76,84 148,78 168,164 156,220 84,224 64,162" {...getRegionProps('petal', cPetal)} />

          {/* Central Plum Blossom Medallion (梅花冰心) */}
          <polygon points="120,94 152,118 140,162 100,162 88,118" {...getRegionProps('center', cCenter)} />
          <polygon points="100,162 140,162 156,204 120,218 84,204" {...getRegionProps('center', cCenter)} />
          <circle cx="120" cy="150" r="24" {...getRegionProps('center', cCenter)} />

          {/* Jagged Ice-Crackle Crystalline Specular Ridges (冰裂纹崎岖边缘折光棱线) */}
          {!isMuntinFrame && (
            <path
              d="M 22,96 L 76,84 L 148,78 L 218,102 M 64,162 L 100,162 L 140,162 L 168,164 M 76,84 L 64,162 L 84,224 L 156,220 L 168,164 L 148,78 M 98,24 L 76,84 M 166,24 L 148,78 M 84,224 L 22,276 M 156,220 L 142,276"
              fill="none"
              stroke="#FFFDF6"
              strokeWidth={isWindowOverlay ? '1.35' : '1.0'}
              strokeOpacity={isWindowOverlay ? '0.52' : '0.36'}
              strokeDasharray="6 2 3 1.5"
              pointerEvents="none"
            />
          )}
        </g>
      )}

      {patternId === 'octagon' && (
        <g>
          {/* Four Corner Triangles */}
          <polygon points="22,24 88,24 22,96" {...getRegionProps('corner', cCorner)} />
          <polygon points="152,24 218,24 218,96" {...getRegionProps('corner', cCorner)} />
          <polygon points="22,204 88,276 22,276" {...getRegionProps('corner', cCorner)} />
          <polygon points="218,204 218,276 152,276" {...getRegionProps('corner', cCorner)} />

          {/* Four Cardinal Trapezoids (Petal Region) */}
          <polygon points="88,24 152,24 140,76 100,76" {...getRegionProps('petal', cPetal)} />
          <polygon points="100,224 140,224 152,276 88,276" {...getRegionProps('petal', cPetal)} />
          <polygon points="22,96 68,112 68,188 22,204" {...getRegionProps('petal', cPetal)} />
          <polygon points="218,96 218,204 172,188 172,112" {...getRegionProps('petal', cPetal)} />

          {/* Diagonal Corner Diamonds */}
          <polygon points="88,24 100,76 68,112 22,96" {...getRegionProps('corner', cCorner)} />
          <polygon points="152,24 218,96 172,112 140,76" {...getRegionProps('corner', cCorner)} />
          <polygon points="22,204 68,188 100,224 88,276" {...getRegionProps('corner', cCorner)} />
          <polygon points="172,188 218,204 152,276 140,224" {...getRegionProps('corner', cCorner)} />

          {/* Central Octagonal Skylight Pane (八角天窗芯) */}
          <polygon
            points="100,76 140,76 172,112 172,188 140,224 100,224 68,188 68,112"
            {...getRegionProps('center', cCenter)}
          />
          {/* Inner Traditional Coin Motif */}
          <circle cx="120" cy="150" r="32" fill="none" stroke={frameStroke} strokeWidth="2.2" pointerEvents="none" />
          <rect x="108" y="138" width="24" height="24" {...getRegionProps('petal', cPetal)} />
        </g>
      )}

      {patternId === 'sunburst' && (
        <g>
          {/* 12 Radial Sunburst Prism Wedges Partitioning Inner Frame */}
          <polygon points="120,150 87,24 153,24" {...getRegionProps('petal', cPetal)} />
          <polygon points="120,150 153,24 218,24" {...getRegionProps('corner', cCorner)} />
          <polygon points="120,150 218,24 218,108" {...getRegionProps('petal', cPetal)} />
          <polygon points="120,150 218,108 218,192" {...getRegionProps('center', cCenter)} />
          <polygon points="120,150 218,192 218,276" {...getRegionProps('petal', cPetal)} />
          <polygon points="120,150 218,276 153,276" {...getRegionProps('corner', cCorner)} />
          <polygon points="120,150 153,276 87,276" {...getRegionProps('petal', cPetal)} />
          <polygon points="120,150 87,276 22,276" {...getRegionProps('corner', cCorner)} />
          <polygon points="120,150 22,276 22,192" {...getRegionProps('petal', cPetal)} />
          <polygon points="120,150 22,192 22,108" {...getRegionProps('center', cCenter)} />
          <polygon points="120,150 22,108 22,24" {...getRegionProps('petal', cPetal)} />
          <polygon points="120,150 22,24 87,24" {...getRegionProps('corner', cCorner)} />

          {/* Rosewood Radial Joinery Overlay */}
          <line x1="120" y1="150" x2="87" y2="24" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="120" y1="150" x2="153" y2="24" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="120" y1="150" x2="218" y2="24" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="120" y1="150" x2="218" y2="108" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="120" y1="150" x2="218" y2="192" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="120" y1="150" x2="218" y2="276" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="120" y1="150" x2="153" y2="276" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="120" y1="150" x2="87" y2="276" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="120" y1="150" x2="22" y2="276" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="120" y1="150" x2="22" y2="192" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="120" y1="150" x2="22" y2="108" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="120" y1="150" x2="22" y2="24" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />

          {/* Concentric Sunburst Halo & Crimson Solar Core */}
          <circle cx="120" cy="150" r="46" {...getRegionProps('petal', cPetal)} />
          <circle cx="120" cy="150" r="26" {...getRegionProps('center', cCenter)} />

          {/* Rosewood Radial Spokes inside Halo */}
          <line x1="120" y1="104" x2="120" y2="124" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="120" y1="176" x2="120" y2="196" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="74" y1="150" x2="94" y2="150" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="146" y1="150" x2="166" y2="150" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <circle cx="120" cy="150" r="46" fill="none" stroke={frameStroke} strokeWidth="2.4" pointerEvents="none" />
          <circle cx="120" cy="150" r="26" fill="none" stroke={frameStroke} strokeWidth="2.2" pointerEvents="none" />
        </g>
      )}

      {patternId === 'diamond-lattice' && (
        <g>
          {/* Four Corner Spandrel Triangles */}
          <polygon points="22,24 120,24 22,150" {...getRegionProps('corner', cCorner)} />
          <polygon points="120,24 218,24 218,150" {...getRegionProps('corner', cCorner)} />
          <polygon points="218,150 218,276 120,276" {...getRegionProps('corner', cCorner)} />
          <polygon points="22,150 120,276 22,276" {...getRegionProps('corner', cCorner)} />

          {/* Outer Nested Diamond */}
          <polygon points="120,24 218,150 120,276 22,150" {...getRegionProps('petal', cPetal)} />

          {/* Inscribed Upright Square Frame */}
          <rect x="71" y="87" width="98" height="126" {...getRegionProps('corner', cCorner)} />

          {/* Inner Nested Diamond */}
          <polygon points="120,87 169,150 120,213 71,150" {...getRegionProps('center', cCenter)} />

          {/* Central Jewel Square & Faceted Diamond Eye */}
          <rect x="96" y="119" width="48" height="62" {...getRegionProps('petal', cPetal)} />
          <polygon points="120,126 140,150 120,174 100,150" {...getRegionProps('center', cCenter)} />

          {/* Subtle Corner Diagonal Joinery */}
          <line x1="22" y1="24" x2="71" y2="87" stroke={frameStroke} strokeWidth="1.8" pointerEvents="none" />
          <line x1="218" y1="24" x2="169" y2="87" stroke={frameStroke} strokeWidth="1.8" pointerEvents="none" />
          <line x1="22" y1="276" x2="71" y2="213" stroke={frameStroke} strokeWidth="1.8" pointerEvents="none" />
          <line x1="218" y1="276" x2="169" y2="213" stroke={frameStroke} strokeWidth="1.8" pointerEvents="none" />
        </g>
      )}

      {patternId === 'ruyi-calyx' && (
        <g>
          {/* Four Chamfered Corner Brackets */}
          <polygon points="22,24 84,24 22,86" {...getRegionProps('corner', cCorner)} />
          <polygon points="156,24 218,24 218,86" {...getRegionProps('corner', cCorner)} />
          <polygon points="218,214 218,276 156,276" {...getRegionProps('corner', cCorner)} />
          <polygon points="22,214 84,276 22,276" {...getRegionProps('corner', cCorner)} />

          {/* Cardinal Beveled Frame Panels */}
          <polygon points="84,24 156,24 146,56 94,56" {...getRegionProps('petal', cPetal)} />
          <polygon points="94,244 146,244 156,276 84,276" {...getRegionProps('petal', cPetal)} />
          <polygon points="22,86 58,98 58,202 22,214" {...getRegionProps('petal', cPetal)} />
          <polygon points="182,98 218,86 218,214 182,202" {...getRegionProps('petal', cPetal)} />

          {/* Central Four-Lobe Persimmon Calyx (四合柿蒂花心) */}
          <path
            d="M 120,42
               C 134,82 146,104 166,114
               C 176,134 190,142 206,150
               C 190,158 176,166 166,186
               C 146,196 134,218 120,258
               C 106,218 94,196 74,186
               C 64,166 50,158 34,150
               C 50,142 64,134 74,114
               C 94,104 106,82 120,42 Z"
            {...getRegionProps('center', cCenter)}
          />

          {/* Inner Quatrefoil Ruyi Ring & Diamond Core */}
          <path
            d="M 120,92
               C 138,118 152,132 172,150
               C 152,168 138,182 120,208
               C 102,182 88,168 68,150
               C 88,132 102,118 120,92 Z"
            {...getRegionProps('petal', cPetal)}
          />
          <polygon points="120,124 144,150 120,176 96,150" {...getRegionProps('center', cCenter)} />

          {/* Traditional Cross Muntin Ribs */}
          <line x1="120" y1="42" x2="120" y2="258" stroke={frameStroke} strokeWidth="2.2" pointerEvents="none" />
          <line x1="34" y1="150" x2="206" y2="150" stroke={frameStroke} strokeWidth="2.2" pointerEvents="none" />
        </g>
      )}

      {patternId === 'arch-transom' && (
        <g>
          {/* Upper Arch Spandrel Corners */}
          <path d="M 22,24 L 120,24 A 98,98 0 0,0 22,122 Z" {...getRegionProps('corner', cCorner)} />
          <path d="M 120,24 L 218,24 L 218,122 A 98,98 0 0,0 120,24 Z" {...getRegionProps('corner', cCorner)} />

          {/* Semicircular Arched Fanlight (5 Radial Stained-Glass Wedges) */}
          <path d="M 120,122 L 22,122 A 98,98 0 0,1 40.7,64.4 Z" {...getRegionProps('petal', cPetal)} />
          <path d="M 120,122 L 40.7,64.4 A 98,98 0 0,1 89.7,28.8 Z" {...getRegionProps('center', cCenter)} />
          <path d="M 120,122 L 89.7,28.8 A 98,98 0 0,1 150.3,28.8 Z" {...getRegionProps('petal', cPetal)} />
          <path d="M 120,122 L 150.3,28.8 A 98,98 0 0,1 199.3,64.4 Z" {...getRegionProps('center', cCenter)} />
          <path d="M 120,122 L 199.3,64.4 A 98,98 0 0,1 218,122 Z" {...getRegionProps('petal', cPetal)} />

          {/* Inner Rising-Sun Half-Disc */}
          <path d="M 78,122 A 42,42 0 0,1 162,122 Z" {...getRegionProps('center', cCenter)} />

          {/* Lower Sash: Left & Right Fluted Columns */}
          <rect x="22" y="122" width="46" height="34" {...getRegionProps('corner', cCorner)} />
          <rect x="22" y="156" width="46" height="86" {...getRegionProps('petal', cPetal)} />
          <rect x="22" y="242" width="46" height="34" {...getRegionProps('corner', cCorner)} />

          <rect x="172" y="122" width="46" height="34" {...getRegionProps('corner', cCorner)} />
          <rect x="172" y="156" width="46" height="86" {...getRegionProps('petal', cPetal)} />
          <rect x="172" y="242" width="46" height="34" {...getRegionProps('corner', cCorner)} />

          {/* Lower Center Sash Panel + Oval Floral Medallion */}
          <rect x="68" y="122" width="104" height="154" {...getRegionProps('corner', cCorner)} />
          <ellipse cx="120" cy="199" rx="34" ry="54" {...getRegionProps('petal', cPetal)} />
          <polygon points="120,165 140,199 120,233 100,199" {...getRegionProps('center', cCenter)} />

          {/* Qilou Rosewood Transom Bar, Radial Ribs & Arch Ring */}
          <line x1="120" y1="122" x2="40.7" y2="64.4" stroke={frameStroke} strokeWidth="2.2" pointerEvents="none" />
          <line x1="120" y1="122" x2="89.7" y2="28.8" stroke={frameStroke} strokeWidth="2.2" pointerEvents="none" />
          <line x1="120" y1="122" x2="150.3" y2="28.8" stroke={frameStroke} strokeWidth="2.2" pointerEvents="none" />
          <line x1="120" y1="122" x2="199.3" y2="64.4" stroke={frameStroke} strokeWidth="2.2" pointerEvents="none" />
          <path d="M 78,122 A 42,42 0 0,1 162,122" fill="none" stroke={frameStroke} strokeWidth="2.4" pointerEvents="none" />
          <line x1="22" y1="122" x2="218" y2="122" stroke={frameStroke} strokeWidth="3.2" pointerEvents="none" />
          <path d="M 22,122 A 98,98 0 0,1 218,122" fill="none" stroke={frameStroke} strokeWidth="2.8" pointerEvents="none" />
          <line x1="120" y1="122" x2="120" y2="165" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="120" y1="233" x2="120" y2="276" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="68" y1="199" x2="100" y2="199" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
          <line x1="140" y1="199" x2="172" y2="199" stroke={frameStroke} strokeWidth="2" pointerEvents="none" />
        </g>
      )}
      </g>

      {/* Surface Texture Overlay (Water Ripple / Embossed Micro-Convex / Frosted Grain + Backlit Luminosity) */}
      {!isProjection && !isMuntinFrame && glassTexture === 'water-ripple' && (
        <g pointerEvents="none">
          <rect x="0" y="0" width="240" height="300" fill={`url(#${rippleId})`} />
          {patternId !== 'ice-crack' && (
            <rect x="0" y="0" width="240" height="300" fill={`url(#${embossedConvexId})`} />
          )}
        </g>
      )}
      {!isProjection && !isMuntinFrame && glassTexture === 'frosted-matte' && (
        <g pointerEvents="none">
          <rect x="0" y="0" width="240" height="300" fill={`url(#${frostedId})`} />
          {patternId !== 'ice-crack' && (
            <rect
              x="0"
              y="0"
              width="240"
              height="300"
              fill={`url(#${embossedConvexId})`}
              fillOpacity="0.65"
            />
          )}
        </g>
      )}
      {isWindowOverlay && (
        <rect
          x="0"
          y="0"
          width="240"
          height="300"
          fill={`url(#${paneBacklightId})`}
          pointerEvents="none"
        />
      )}
      {mode === 'specimen' && (
        <rect
          x="0"
          y="0"
          width="240"
          height="300"
          fill={`url(#${sheenId})`}
          pointerEvents="none"
        />
      )}

      {/* Outer Rosewood Mullion Frame + Physical Glass Thickness Bevel */}
      {!isWindowOverlay && (
        <g filter={isMuntinFrame ? `url(#${muntin3dFilterId})` : undefined}>
          {!isMuntinFrame && (
            <rect
              x="1"
              y="1"
              width="238"
              height="298"
              fill="none"
              stroke={frameStroke}
              strokeWidth={isProjection ? '1.6' : '5'}
              pointerEvents="none"
            />
          )}
          {mode === 'specimen' && (
            <rect
              x="5.5"
              y="5.5"
              width="229"
              height="289"
              fill="none"
              stroke="rgba(255, 245, 226, 0.22)"
              strokeWidth="1.0"
              pointerEvents="none"
            />
          )}
          <rect
            x="22"
            y="24"
            width="196"
            height="252"
            fill="none"
            stroke={frameStroke}
            strokeWidth={isProjection ? '1.2' : isMuntinFrame ? '3.8' : '3.2'}
            pointerEvents="none"
          />
          {isMuntinFrame && (
            <rect
              x="23.5"
              y="25.5"
              width="193"
              height="249"
              fill="none"
              stroke="rgba(196, 152, 104, 0.42)"
              strokeWidth="1.0"
              pointerEvents="none"
            />
          )}
        </g>
      )}
    </svg>
  );
};
