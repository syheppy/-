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
  const muntin3dFilterId = `muntin-3d-${uid}`;
  const paneBevelFilterId = `pane-bevel-${uid}`;
  const woodGradVId = `wood-grad-v-${uid}`;
  const woodGradHId = `wood-grad-h-${uid}`;

  const mode = renderMode ?? (isLightProjection ? 'light-projection' : 'specimen');
  const isProjection = mode === 'light-projection';
  const isWindowOverlay = mode === 'window-overlay';
  const isMuntinFrame = mode === 'muntin-frame';

  const cCenter = regionColors.center || '#B8332A';
  const cPetal = regionColors.petal || '#E09F3E';
  const cCorner = regionColors.corner || '#1D4E89';
  const cBorder = regionColors.border || '#2A6F4E';

  // Authentic Lingnan acid-branch / teak wood muntin tones
  const frameStroke = isProjection
    ? 'rgba(28, 22, 16, 0.14)'
    : isMuntinFrame
    ? '#2F1B10'
    : isWindowOverlay
    ? 'rgba(38, 22, 12, 0.55)'
    : '#321D11';

  const innerStroke = isProjection
    ? 'rgba(28, 22, 16, 0.10)'
    : isMuntinFrame
    ? '#382113'
    : isWindowOverlay
    ? 'rgba(34, 19, 10, 0.5)'
    : '#3D2415';

  // Transmissive glass opacity: realistic backlit translucency rather than opaque paint
  const glassOpacity = isMuntinFrame
    ? 0
    : isProjection
    ? 0.68
    : isWindowOverlay
    ? glassTexture === 'frosted-matte'
      ? 0.72
      : glassTexture === 'water-ripple'
      ? 0.66
      : 0.58
    : glassTexture === 'frosted-matte'
    ? 0.86
    : glassTexture === 'water-ripple'
    ? 0.80
    : 0.72;

  const getRegionProps = (
    regionId: 'center' | 'petal' | 'corner' | 'border',
    fillHex: string,
    customStrokeWidth?: number
  ) => {
    const isSelected = interactive && selectedRegion === regionId;
    const baseWidth =
      customStrokeWidth ??
      (isMuntinFrame
        ? 3.1
        : isProjection
        ? 1.0
        : isWindowOverlay
        ? 2.6
        : 2.6);

    return {
      fill: isMuntinFrame ? 'none' : fillHex,
      fillOpacity: glassOpacity,
      stroke: isSelected ? '#FFF8EB' : innerStroke,
      strokeWidth: isSelected ? 4.2 : baseWidth,
      strokeLinejoin: 'round' as const,
      filter:
        !isMuntinFrame && !isProjection
          ? `url(#${paneBevelFilterId})`
          : undefined,
      className: interactive
        ? 'cursor-pointer transition-opacity duration-150 hover:opacity-95'
        : undefined,
      onClick:
        interactive && onSelectRegion
          ? (e: React.MouseEvent) => {
              e.stopPropagation();
              onSelectRegion(regionId);
            }
          : undefined,
    };
  };

  // Delicate acid-etched glass inner filigree line style (清末岭南蚀刻花画芯线)
  const etchedFiligreeProps = {
    fill: 'none',
    stroke: isMuntinFrame
      ? 'none'
      : isWindowOverlay
      ? 'rgba(255, 250, 238, 0.42)'
      : 'rgba(255, 248, 232, 0.48)',
    strokeWidth: 0.85,
    pointerEvents: 'none' as const,
  };

  // Secondary thin wooden fretwork bar (仔棂/花格细木条)
  const fineMuntinProps = {
    fill: 'none',
    stroke: frameStroke,
    strokeWidth: isMuntinFrame ? 2.2 : isProjection ? 0.8 : 1.9,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
    pointerEvents: 'none' as const,
  };

  return (
    <svg
      viewBox="0 0 240 300"
      preserveAspectRatio="none"
      className={className}
      aria-label={`满洲窗纹样-${patternId}`}
    >
      <defs>
        {/* Teak & Rosewood 3D Muntin Gradients */}
        <linearGradient id={woodGradHId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#633D24" />
          <stop offset="45%" stopColor="#341E11" />
          <stop offset="100%" stopColor="#1E1008" />
        </linearGradient>
        <linearGradient id={woodGradVId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#633D24" />
          <stop offset="45%" stopColor="#341E11" />
          <stop offset="100%" stopColor="#1E1008" />
        </linearGradient>

        {/* Diagonal Specular Glass Reflection Sheen */}
        <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="26%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="52%" stopColor="#FFF8E7" stopOpacity="0.16" />
          <stop offset="76%" stopColor="#1E1B18" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.20" />
        </linearGradient>

        {/* Natural Sky Backlight Transmittance Gradient (Top brighter than bottom) */}
        <linearGradient id={paneBacklightId} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FFFDF7" stopOpacity="0.28" />
          <stop offset="38%" stopColor="#FFF5DF" stopOpacity="0.10" />
          <stop offset="82%" stopColor="#26170B" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#1A0E06" stopOpacity="0.22" />
        </linearGradient>

        {/* Per-Pane Glass Inner Rabbet Bevel & Lead/Putty Rim */}
        <filter
          id={paneBevelFilterId}
          x="-5%"
          y="-5%"
          width="110%"
          height="110%"
          colorInterpolationFilters="sRGB"
        >
          {/* Inner dark putty shadow along top-left edge of each cut glass piece */}
          <feOffset dx="0.8" dy="0.9" in="SourceAlpha" result="off1" />
          <feComposite in="SourceAlpha" in2="off1" operator="out" result="innerTopLeft" />
          <feFlood floodColor="#1A0E06" floodOpacity="0.34" result="darkPutty" />
          <feComposite in="darkPutty" in2="innerTopLeft" operator="in" result="bevelShadow" />

          {/* Inner bright glass thickness refraction rim along bottom-right edge */}
          <feOffset dx="-0.9" dy="-0.9" in="SourceAlpha" result="off2" />
          <feComposite in="SourceAlpha" in2="off2" operator="out" result="innerBotRight" />
          <feFlood floodColor="#FFFDF5" floodOpacity="0.45" result="brightRim" />
          <feComposite in="brightRim" in2="innerBotRight" operator="in" result="bevelHighlight" />

          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="bevelShadow" />
            <feMergeNode in="bevelHighlight" />
          </feMerge>
        </filter>

        {/* Hand-Rolled Water-Ripple Cathedral Glass Texture */}
        <pattern
          id={rippleId}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(24)"
        >
          <path
            d="M 0,5 C 6,2 12,8 18,5 C 21,3.5 22.5,4 24,5"
            fill="none"
            stroke="#FFFDF9"
            strokeWidth="0.85"
            strokeOpacity="0.18"
          />
          <path
            d="M 0,13 C 7,10 14,16 24,13"
            fill="none"
            stroke="#1E1208"
            strokeWidth="0.65"
            strokeOpacity="0.10"
          />
          <path
            d="M 0,20 C 8,17.5 16,22.5 24,20"
            fill="none"
            stroke="#FFFDF9"
            strokeWidth="0.7"
            strokeOpacity="0.14"
          />
        </pattern>

        <pattern id={frostedId} width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="1.2" cy="1.2" r="0.55" fill="#FFFFFF" fillOpacity="0.24" />
          <circle cx="3.8" cy="2.6" r="0.45" fill="#FFF8E8" fillOpacity="0.18" />
          <circle cx="2.4" cy="4.1" r="0.5" fill="#1E1B18" fillOpacity="0.07" />
        </pattern>

        {/* Pressed Begonia Cross-Fluted Cathedral Glass (压花海棠十字棱纹) */}
        <pattern
          id={embossedConvexId}
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="5" x2="10" y2="5" stroke="#FFFDF8" strokeWidth="0.55" strokeOpacity="0.16" />
          <line x1="5" y1="0" x2="5" y2="10" stroke="#FFFDF8" strokeWidth="0.55" strokeOpacity="0.16" />
          <rect x="1.5" y="1.5" width="7" height="7" fill="none" stroke="#1E1208" strokeWidth="0.4" strokeOpacity="0.08" />
        </pattern>

        <filter
          id={refractFilterId}
          x="-4%"
          y="-4%"
          width="108%"
          height="108%"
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
                ? '0.05 0.07'
                : glassTexture === 'water-ripple'
                ? '0.02 0.045'
                : '0.22 0.22'
            }
            numOctaves="2"
            seed="7"
            result="glassNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="glassNoise"
            scale={
              patternId === 'ice-crack'
                ? 2.2
                : glassTexture === 'water-ripple'
                ? 1.4
                : 0.6
            }
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        <filter
          id={edgeBloomFilterId}
          x="-18%"
          y="-18%"
          width="136%"
          height="136%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur
            in="SourceGraphic"
            stdDeviation={
              glassTexture === 'frosted-matte'
                ? 4.2
                : glassTexture === 'water-ripple'
                ? 2.8
                : 1.8
            }
            result="edgeHalo"
          />
          <feComponentTransfer in="edgeHalo" result="boostedHalo">
            <feFuncA type="linear" slope="1.28" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode in="boostedHalo" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Realistic 3D Carved Rosewood Muntin Joinery Shadow & Chamfer Highlight */}
        <filter
          id={muntin3dFilterId}
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          {/* Warm teak wood top-left chamfer catch-light */}
          <feDropShadow
            dx="-0.65"
            dy="-0.65"
            stdDeviation="0.25"
            floodColor="#C89B6E"
            floodOpacity="0.62"
            result="woodChamfer"
          />
          {/* Crisp directional shadow cast by the 12mm wooden bar onto the glass pane */}
          <feDropShadow
            in="woodChamfer"
            dx="1.2"
            dy="1.6"
            stdDeviation="1.15"
            floodColor="#120904"
            floodOpacity="0.72"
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
        {/* ============================================================
            1. DIVIDED OUTER BORDER FRETWORK (外围直棂分格边 — 12 Panes)
            Replaces the single flat rectangle with authentic subdivided
            perimeter border panes & corner muntin blocks!
           ============================================================ */}
        <g>
          {/* 4 Corner Joinery Squares (四角榫卯方格) */}
          <rect x="0" y="0" width="22" height="24" {...getRegionProps('border', cBorder)} />
          <rect x="218" y="0" width="22" height="24" {...getRegionProps('border', cBorder)} />
          <rect x="0" y="276" width="22" height="24" {...getRegionProps('border', cBorder)} />
          <rect x="218" y="276" width="22" height="24" {...getRegionProps('border', cBorder)} />

          {/* Top & Bottom Divided Horizontal Border Panes (上下横披分格) */}
          <rect x="22" y="0" width="65" height="24" {...getRegionProps('border', cBorder)} />
          <rect x="87" y="0" width="66" height="24" {...getRegionProps('border', cBorder)} />
          <rect x="153" y="0" width="65" height="24" {...getRegionProps('border', cBorder)} />

          <rect x="22" y="276" width="65" height="24" {...getRegionProps('border', cBorder)} />
          <rect x="87" y="276" width="66" height="24" {...getRegionProps('border', cBorder)} />
          <rect x="153" y="276" width="65" height="24" {...getRegionProps('border', cBorder)} />

          {/* Left & Right Divided Vertical Border Panes (左右直棂边格) */}
          <rect x="0" y="24" width="22" height="84" {...getRegionProps('border', cBorder)} />
          <rect x="0" y="108" width="22" height="84" {...getRegionProps('border', cBorder)} />
          <rect x="0" y="192" width="22" height="84" {...getRegionProps('border', cBorder)} />

          <rect x="218" y="24" width="22" height="84" {...getRegionProps('border', cBorder)} />
          <rect x="218" y="108" width="22" height="84" {...getRegionProps('border', cBorder)} />
          <rect x="218" y="192" width="22" height="84" {...getRegionProps('border', cBorder)} />
        </g>

        {/* Base Inner Field */}
        <rect
          x="22"
          y="24"
          width="196"
          height="252"
          {...getRegionProps('corner', cCorner)}
        />

        {/* ============================================================
            PATTERN 1: 十字海棠纹 (Xiguan Classic Begonia Medallion)
           ============================================================ */}
        {patternId === 'begonia' && (
          <g>
            {/* Four Corner Fretwork Panes + Traditional Stepped Fret Joinery (拐子纹角花) */}
            <rect x="22" y="24" width="46" height="48" {...getRegionProps('corner', cCorner)} />
            <rect x="172" y="24" width="46" height="48" {...getRegionProps('corner', cCorner)} />
            <rect x="22" y="228" width="46" height="48" {...getRegionProps('corner', cCorner)} />
            <rect x="172" y="228" width="46" height="48" {...getRegionProps('corner', cCorner)} />

            {/* Inner Corner Small Fret Squares */}
            <rect x="22" y="24" width="24" height="24" {...getRegionProps('petal', cPetal, 1.8)} />
            <rect x="194" y="24" width="24" height="24" {...getRegionProps('petal', cPetal, 1.8)} />
            <rect x="22" y="252" width="24" height="24" {...getRegionProps('petal', cPetal, 1.8)} />
            <rect x="194" y="252" width="24" height="24" {...getRegionProps('petal', cPetal, 1.8)} />

            {/* Top, Bottom, Left, Right Divided Petal Strips */}
            <polygon points="68,24 120,24 120,66 86,66" {...getRegionProps('petal', cPetal)} />
            <polygon points="120,24 172,24 154,66 120,66" {...getRegionProps('petal', cPetal)} />
            <polygon points="68,276 120,276 120,234 86,234" {...getRegionProps('petal', cPetal)} />
            <polygon points="120,276 172,276 154,234 120,234" {...getRegionProps('petal', cPetal)} />

            <polygon points="22,72 64,72 64,150 22,150" {...getRegionProps('petal', cPetal)} />
            <polygon points="22,150 64,150 64,228 22,228" {...getRegionProps('petal', cPetal)} />
            <polygon points="176,72 218,72 218,150 176,150" {...getRegionProps('petal', cPetal)} />
            <polygon points="176,150 218,150 218,228 176,228" {...getRegionProps('petal', cPetal)} />

            {/* Spandrel Transitional Panes framing the Begonia Blossom */}
            <polygon points="68,24 86,66 64,72 68,72" {...getRegionProps('corner', cCorner, 1.8)} />
            <polygon points="172,24 172,72 176,72 154,66" {...getRegionProps('corner', cCorner, 1.8)} />
            <polygon points="68,276 68,228 64,228 86,234" {...getRegionProps('corner', cCorner, 1.8)} />
            <polygon points="172,276 154,234 176,228 172,228" {...getRegionProps('corner', cCorner, 1.8)} />

            {/* Central Quatrefoil Begonia Blossom Opening (海棠开光主花心) */}
            <path
              d="M 120,52
                 C 148,52 164,72 156,102
                 C 184,110 192,134 192,150
                 C 192,166 184,190 156,198
                 C 164,228 148,248 120,248
                 C 92,248 76,228 84,198
                 C 56,190 48,166 48,150
                 C 48,134 56,110 84,102
                 C 76,72 92,52 120,52 Z"
              {...getRegionProps('center', cCenter, 3.2)}
            />

            {/* Inner Begonia Double-Line Wooden Molding & Four-Lobed Floral Core (内套海棠卡子花) */}
            <path
              d="M 120,64
                 C 142,64 154,80 148,106
                 C 172,113 179,136 179,150
                 C 179,164 172,187 148,194
                 C 154,220 142,236 120,236
                 C 98,236 86,220 92,194
                 C 68,187 61,164 61,150
                 C 61,136 68,113 92,106
                 C 86,80 98,64 120,64 Z"
              {...fineMuntinProps}
            />

            {/* Center Octagonal Floral Medallion instead of cartoon bullseye */}
            <polygon
              points="106,116 134,116 150,134 150,166 134,184 106,184 90,166 90,134"
              {...getRegionProps('petal', cPetal, 2.2)}
            />
            <polygon
              points="120,126 142,150 120,174 98,150"
              {...getRegionProps('center', cCenter, 2.0)}
            />

            {/* Delicate Acid-Etched Botanical Filigree inside Begonia Panes */}
            {!isMuntinFrame && (
              <g {...etchedFiligreeProps}>
                <circle cx="120" cy="150" r="8" />
                <path d="M 120,74 C 127,86 127,98 120,110 C 113,98 113,86 120,74 Z" />
                <path d="M 120,190 C 127,202 127,214 120,226 C 113,214 113,202 120,190 Z" />
                <path d="M 68,150 C 78,143 84,143 90,150 C 84,157 78,157 68,150 Z" />
                <path d="M 172,150 C 162,143 156,143 150,150 C 156,157 162,157 172,150 Z" />
              </g>
            )}

            {/* Main Cross Muntin Bars & Corner Fret Joinery */}
            <line x1="120" y1="24" x2="120" y2="116" {...fineMuntinProps} />
            <line x1="120" y1="184" x2="120" y2="276" {...fineMuntinProps} />
            <line x1="22" y1="150" x2="90" y2="150" {...fineMuntinProps} />
            <line x1="150" y1="150" x2="218" y2="150" {...fineMuntinProps} />
            <path
              d="M 46,48 L 68,48 M 46,48 L 46,72 M 194,48 L 172,48 M 194,48 L 194,72 M 46,252 L 68,252 M 46,252 L 46,228 M 194,252 L 172,252 M 194,252 L 194,228"
              {...fineMuntinProps}
            />
          </g>
        )}

        {/* ============================================================
            PATTERN 2: 万字不断纹 (Lingnan Interlocking Wan-Fret Lattice)
           ============================================================ */}
        {patternId === 'swastika' && (
          <g>
            {/* Four Corner Fret Squares */}
            <rect x="22" y="24" width="54" height="58" {...getRegionProps('corner', cCorner)} />
            <rect x="164" y="24" width="54" height="58" {...getRegionProps('corner', cCorner)} />
            <rect x="22" y="218" width="54" height="58" {...getRegionProps('corner', cCorner)} />
            <rect x="164" y="218" width="54" height="58" {...getRegionProps('corner', cCorner)} />

            {/* Nested Corner Lock Squares */}
            <rect x="34" y="36" width="30" height="34" {...getRegionProps('petal', cPetal, 1.8)} />
            <rect x="176" y="36" width="30" height="34" {...getRegionProps('petal', cPetal, 1.8)} />
            <rect x="34" y="230" width="30" height="34" {...getRegionProps('petal', cPetal, 1.8)} />
            <rect x="176" y="230" width="30" height="34" {...getRegionProps('petal', cPetal, 1.8)} />

            {/* Interlocking Fretwork Arms */}
            <rect x="76" y="24" width="44" height="58" {...getRegionProps('petal', cPetal)} />
            <rect x="120" y="24" width="44" height="58" {...getRegionProps('petal', cPetal)} />
            <rect x="76" y="218" width="44" height="58" {...getRegionProps('petal', cPetal)} />
            <rect x="120" y="218" width="44" height="58" {...getRegionProps('petal', cPetal)} />
            <rect x="22" y="82" width="54" height="68" {...getRegionProps('petal', cPetal)} />
            <rect x="22" y="150" width="54" height="68" {...getRegionProps('petal', cPetal)} />
            <rect x="164" y="82" width="54" height="68" {...getRegionProps('petal', cPetal)} />
            <rect x="164" y="150" width="54" height="68" {...getRegionProps('petal', cPetal)} />

            {/* Central Diamond & Fret Core */}
            <rect x="76" y="82" width="88" height="136" {...getRegionProps('center', cCenter)} />
            <polygon points="120,88 160,150 120,212 80,150" {...getRegionProps('petal', cPetal)} />
            <rect x="102" y="128" width="36" height="44" {...getRegionProps('center', cCenter)} />

            {!isMuntinFrame && (
              <polygon points="120,136 132,150 120,164 108,150" {...etchedFiligreeProps} />
            )}

            {/* Traditional Wan-Fret Geometric Lattice Joinery */}
            <path
              d="M 48,52 L 96,52 L 96,112 M 192,52 L 144,52 L 144,112 M 48,248 L 96,248 L 96,188 M 192,248 L 144,248 L 144,188"
              {...fineMuntinProps}
            />
          </g>
        )}

        {/* ============================================================
            PATTERN 3: 梅花冰裂纹 (Cracked-Ice & Five-Petal Plum Blossom)
           ============================================================ */}
        {patternId === 'ice-crack' && (
          <g>
            {/* Asymmetric Hand-Fitted Cracked-Ice Shards */}
            <polygon points="22,24 98,24 76,84 22,96" {...getRegionProps('corner', cCorner)} />
            <polygon points="98,24 166,24 148,78 76,84" {...getRegionProps('petal', cPetal)} />
            <polygon points="166,24 218,24 218,102 148,78" {...getRegionProps('corner', cCorner)} />

            <polygon points="22,96 76,84 64,162 22,184" {...getRegionProps('petal', cPetal)} />
            <polygon points="148,78 218,102 218,188 168,164" {...getRegionProps('petal', cPetal)} />

            <polygon points="22,184 64,162 84,224 22,276" {...getRegionProps('corner', cCorner)} />
            <polygon points="22,276 84,224 156,220 142,276" {...getRegionProps('petal', cPetal)} />
            <polygon points="142,276 156,220 218,188 218,276" {...getRegionProps('corner', cCorner)} />

            {/* Secondary Sub-Shards for Authentic Ice-Crack Density */}
            <polygon points="22,24 62,24 52,58 22,64" {...getRegionProps('petal', cPetal, 1.8)} />
            <polygon points="182,24 218,24 218,66 176,54" {...getRegionProps('petal', cPetal, 1.8)} />
            <polygon points="22,226 54,202 62,246 22,276" {...getRegionProps('petal', cPetal, 1.8)} />
            <polygon points="178,204 218,188 218,244 172,248" {...getRegionProps('petal', cPetal, 1.8)} />

            {/* Inner Crackle Ring */}
            <polygon points="76,84 148,78 168,164 156,220 84,224 64,162" {...getRegionProps('petal', cPetal)} />
            <polygon points="76,84 114,81 120,150 64,162" {...getRegionProps('corner', cCorner, 1.8)} />
            <polygon points="148,78 168,164 120,150 114,81" {...getRegionProps('petal', cPetal, 1.8)} />

            {/* True 5-Lobed Plum Blossom Window Core (五瓣寒梅开光) */}
            <path
              d="M 120,94
                 C 134,94 142,106 135,119
                 C 150,118 162,130 154,144
                 C 162,158 150,174 134,171
                 C 136,186 128,196 120,196
                 C 112,196 104,186 106,171
                 C 90,174 78,158 86,144
                 C 78,130 90,118 105,119
                 C 98,106 106,94 120,94 Z"
              {...getRegionProps('center', cCenter, 2.8)}
            />
            <circle cx="120" cy="146" r="14" {...getRegionProps('petal', cPetal, 2.0)} />

            {/* Jagged Ice-Crackle Crystalline Specular Ridges */}
            {!isMuntinFrame && (
              <path
                d="M 22,96 L 76,84 L 148,78 L 218,102 M 64,162 L 168,164 M 76,84 L 64,162 L 84,224 L 156,220 L 168,164 L 148,78"
                fill="none"
                stroke="#FFFDF6"
                strokeWidth={isWindowOverlay ? '1.2' : '0.9'}
                strokeOpacity={isWindowOverlay ? '0.45' : '0.32'}
                strokeDasharray="6 2 3 1.5"
                pointerEvents="none"
              />
            )}
          </g>
        )}

        {/* ============================================================
            PATTERN 4: 八角攒心纹 (Xiguan Octagonal Medallion Lattice)
           ============================================================ */}
        {patternId === 'octagon' && (
          <g>
            {/* Four Corner Triangles */}
            <polygon points="22,24 88,24 22,96" {...getRegionProps('corner', cCorner)} />
            <polygon points="152,24 218,24 218,96" {...getRegionProps('corner', cCorner)} />
            <polygon points="22,204 88,276 22,276" {...getRegionProps('corner', cCorner)} />
            <polygon points="218,204 218,276 152,276" {...getRegionProps('corner', cCorner)} />

            {/* Four Cardinal Trapezoids */}
            <polygon points="88,24 152,24 140,76 100,76" {...getRegionProps('petal', cPetal)} />
            <polygon points="100,224 140,224 152,276 88,276" {...getRegionProps('petal', cPetal)} />
            <polygon points="22,96 68,112 68,188 22,204" {...getRegionProps('petal', cPetal)} />
            <polygon points="218,96 218,204 172,188 172,112" {...getRegionProps('petal', cPetal)} />

            {/* Diagonal Corner Diamonds */}
            <polygon points="88,24 100,76 68,112 22,96" {...getRegionProps('corner', cCorner)} />
            <polygon points="152,24 218,96 172,112 140,76" {...getRegionProps('corner', cCorner)} />
            <polygon points="22,204 68,188 100,224 88,276" {...getRegionProps('corner', cCorner)} />
            <polygon points="172,188 218,204 152,276 140,224" {...getRegionProps('corner', cCorner)} />

            {/* Central Octagonal Skylight Pane */}
            <polygon
              points="100,76 140,76 172,112 172,188 140,224 100,224 68,188 68,112"
              {...getRegionProps('center', cCenter, 3.0)}
            />
            <polygon
              points="106,92 134,92 156,118 156,182 134,208 106,208 84,182 84,118"
              {...fineMuntinProps}
            />
            <rect x="104" y="132" width="32" height="36" {...getRegionProps('petal', cPetal)} />
            <line x1="120" y1="24" x2="120" y2="76" {...fineMuntinProps} />
            <line x1="120" y1="224" x2="120" y2="276" {...fineMuntinProps} />
            <line x1="22" y1="150" x2="68" y2="150" {...fineMuntinProps} />
            <line x1="172" y1="150" x2="218" y2="150" {...fineMuntinProps} />
          </g>
        )}

        {/* ============================================================
            PATTERN 5: 四季旭日纹 (Radial Sunburst Fanlight)
           ============================================================ */}
        {patternId === 'sunburst' && (
          <g>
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

            {/* Concentric Sunburst Rings */}
            <circle cx="120" cy="150" r="68" {...fineMuntinProps} />
            <circle cx="120" cy="150" r="44" {...getRegionProps('petal', cPetal)} />
            <circle cx="120" cy="150" r="22" {...getRegionProps('center', cCenter)} />

            <line x1="120" y1="106" x2="120" y2="128" {...fineMuntinProps} />
            <line x1="120" y1="172" x2="120" y2="194" {...fineMuntinProps} />
            <line x1="76" y1="150" x2="98" y2="150" {...fineMuntinProps} />
            <line x1="142" y1="150" x2="164" y2="150" {...fineMuntinProps} />
          </g>
        )}

        {/* ============================================================
            PATTERN 6: 菱花套方纹 (Yu Yin Shan Fang Diamond-in-Square)
           ============================================================ */}
        {patternId === 'diamond-lattice' && (
          <g>
            <polygon points="22,24 120,24 22,150" {...getRegionProps('corner', cCorner)} />
            <polygon points="120,24 218,24 218,150" {...getRegionProps('corner', cCorner)} />
            <polygon points="218,150 218,276 120,276" {...getRegionProps('corner', cCorner)} />
            <polygon points="22,150 120,276 22,276" {...getRegionProps('corner', cCorner)} />

            <polygon points="120,24 218,150 120,276 22,150" {...getRegionProps('petal', cPetal)} />
            <rect x="68" y="84" width="104" height="132" {...getRegionProps('corner', cCorner)} />
            <polygon points="120,84 172,150 120,216 68,150" {...getRegionProps('center', cCenter)} />
            <rect x="94" y="117" width="52" height="66" {...getRegionProps('petal', cPetal)} />
            <polygon points="120,124 142,150 120,176 98,150" {...getRegionProps('center', cCenter)} />

            <line x1="22" y1="24" x2="68" y2="84" {...fineMuntinProps} />
            <line x1="218" y1="24" x2="172" y2="84" {...fineMuntinProps} />
            <line x1="22" y1="276" x2="68" y2="216" {...fineMuntinProps} />
            <line x1="218" y1="276" x2="172" y2="216" {...fineMuntinProps} />
            <line x1="120" y1="24" x2="120" y2="84" {...fineMuntinProps} />
            <line x1="120" y1="216" x2="120" y2="276" {...fineMuntinProps} />
            <line x1="22" y1="150" x2="68" y2="150" {...fineMuntinProps} />
            <line x1="172" y1="150" x2="218" y2="150" {...fineMuntinProps} />
          </g>
        )}

        {/* ============================================================
            PATTERN 7: 四合柿蒂纹 (Four-Lobed Persimmon Calyx Ruyi)
           ============================================================ */}
        {patternId === 'ruyi-calyx' && (
          <g>
            <polygon points="22,24 84,24 22,86" {...getRegionProps('corner', cCorner)} />
            <polygon points="156,24 218,24 218,86" {...getRegionProps('corner', cCorner)} />
            <polygon points="218,214 218,276 156,276" {...getRegionProps('corner', cCorner)} />
            <polygon points="22,214 84,276 22,276" {...getRegionProps('corner', cCorner)} />

            <polygon points="84,24 156,24 146,56 94,56" {...getRegionProps('petal', cPetal)} />
            <polygon points="94,244 146,244 156,276 84,276" {...getRegionProps('petal', cPetal)} />
            <polygon points="22,86 58,98 58,202 22,214" {...getRegionProps('petal', cPetal)} />
            <polygon points="182,98 218,86 218,214 182,202" {...getRegionProps('petal', cPetal)} />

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
            <path
              d="M 120,92
                 C 138,118 152,132 172,150
                 C 152,168 138,182 120,208
                 C 102,182 88,168 68,150
                 C 88,132 102,118 120,92 Z"
              {...getRegionProps('petal', cPetal)}
            />
            <polygon points="120,124 144,150 120,176 96,150" {...getRegionProps('center', cCenter)} />

            <line x1="120" y1="42" x2="120" y2="258" {...fineMuntinProps} />
            <line x1="34" y1="150" x2="206" y2="150" {...fineMuntinProps} />
          </g>
        )}

        {/* ============================================================
            PATTERN 8: 骑楼拱券纹 (Enning Road Qilou Arched Fanlight)
           ============================================================ */}
        {patternId === 'arch-transom' && (
          <g>
            <path d="M 22,24 L 120,24 A 98,98 0 0,0 22,122 Z" {...getRegionProps('corner', cCorner)} />
            <path d="M 120,24 L 218,24 L 218,122 A 98,98 0 0,0 120,24 Z" {...getRegionProps('corner', cCorner)} />

            <path d="M 120,122 L 22,122 A 98,98 0 0,1 40.7,64.4 Z" {...getRegionProps('petal', cPetal)} />
            <path d="M 120,122 L 40.7,64.4 A 98,98 0 0,1 89.7,28.8 Z" {...getRegionProps('center', cCenter)} />
            <path d="M 120,122 L 89.7,28.8 A 98,98 0 0,1 150.3,28.8 Z" {...getRegionProps('petal', cPetal)} />
            <path d="M 120,122 L 150.3,28.8 A 98,98 0 0,1 199.3,64.4 Z" {...getRegionProps('center', cCenter)} />
            <path d="M 120,122 L 199.3,64.4 A 98,98 0 0,1 218,122 Z" {...getRegionProps('petal', cPetal)} />

            <path d="M 78,122 A 42,42 0 0,1 162,122 Z" {...getRegionProps('center', cCenter)} />

            <rect x="22" y="122" width="46" height="34" {...getRegionProps('corner', cCorner)} />
            <rect x="22" y="156" width="46" height="86" {...getRegionProps('petal', cPetal)} />
            <rect x="22" y="242" width="46" height="34" {...getRegionProps('corner', cCorner)} />

            <rect x="172" y="122" width="46" height="34" {...getRegionProps('corner', cCorner)} />
            <rect x="172" y="156" width="46" height="86" {...getRegionProps('petal', cPetal)} />
            <rect x="172" y="242" width="46" height="34" {...getRegionProps('corner', cCorner)} />

            <rect x="68" y="122" width="104" height="154" {...getRegionProps('corner', cCorner)} />
            <ellipse cx="120" cy="199" rx="34" ry="54" {...getRegionProps('petal', cPetal)} />
            <polygon points="120,165 140,199 120,233 100,199" {...getRegionProps('center', cCenter)} />

            <line x1="22" y1="122" x2="218" y2="122" {...fineMuntinProps} />
            <line x1="120" y1="122" x2="120" y2="165" {...fineMuntinProps} />
            <line x1="120" y1="233" x2="120" y2="276" {...fineMuntinProps} />
            <line x1="68" y1="199" x2="100" y2="199" {...fineMuntinProps} />
            <line x1="140" y1="199" x2="172" y2="199" {...fineMuntinProps} />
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
              fillOpacity="0.55"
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

      {/* Outer Rosewood Mullion Frame + Inner Double Muntin Bevel */}
      {!isWindowOverlay && (
        <g filter={isMuntinFrame ? `url(#${muntin3dFilterId})` : undefined}>
          <rect
            x="1.5"
            y="1.5"
            width="237"
            height="297"
            fill="none"
            stroke={frameStroke}
            strokeWidth={isProjection ? '1.6' : isMuntinFrame ? '4.8' : '5'}
            pointerEvents="none"
          />
          <rect
            x="22"
            y="24"
            width="196"
            height="252"
            fill="none"
            stroke={frameStroke}
            strokeWidth={isProjection ? '1.2' : isMuntinFrame ? '3.8' : '3.4'}
            pointerEvents="none"
          />
          {isMuntinFrame && (
            <>
              {/* Warm teak wood grain chamfer & brass glazing bead inside sash frame */}
              <rect
                x="3.2"
                y="3.2"
                width="233.6"
                height="293.6"
                fill="none"
                stroke="rgba(186, 138, 92, 0.42)"
                strokeWidth="0.9"
                pointerEvents="none"
              />
              <rect
                x="23.4"
                y="25.4"
                width="193.2"
                height="249.2"
                fill="none"
                stroke="rgba(198, 157, 83, 0.46)"
                strokeWidth="0.85"
                pointerEvents="none"
              />
            </>
          )}
        </g>
      )}
    </svg>
  );
};
