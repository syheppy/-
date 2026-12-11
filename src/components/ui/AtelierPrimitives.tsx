import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';

/**
 * Magic-UI-inspired cursor-tracking obsidian glass panel with subtle warm-brass specular spotlight.
 */
interface SpotlightPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  spotlightColor?: string;
  children: React.ReactNode;
}

export const SpotlightPanel: React.FC<SpotlightPanelProps> = ({
  spotlightColor = 'rgba(207, 169, 98, 0.11)',
  className = '',
  children,
  onPointerMove,
  onPointerLeave,
  ...rest
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = panelRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      setSpot({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    setSpot((prev) => ({ ...prev, active: false }));
    onPointerLeave?.(e);
  };

  return (
    <div
      ref={panelRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`relative overflow-hidden studio-panel ${className}`}
      {...rest}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}px ${spot.y}px, ${spotlightColor}, transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

/**
 * Motion-Primitives-inspired subtle mechanical rolling numeric display.
 */
export const SlidingNumber: React.FC<{
  value: string | number;
  prefix?: string;
  suffix?: string;
  className?: string;
}> = ({ value, prefix = '', suffix = '', className = '' }) => {
  const str = String(value);
  return (
    <span className={`inline-flex items-baseline font-mono-num ${className}`}>
      {prefix && <span>{prefix}</span>}
      <motion.span
        key={str}
        initial={{ y: 5, opacity: 0.35 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
        className="inline-block"
      >
        {str}
      </motion.span>
      {suffix && <span>{suffix}</span>}
    </span>
  );
};

/**
 * Inspired by zerosoul/chinese-colors & jizhi:
 * Contemporary vertical Chinese stained-glass specimen plaque (`writing-mode: vertical-rl`)
 * paired with a live optical transmittance light-column.
 */
export const VerticalPigmentPlaque: React.FC<{
  name: string;
  hex: string;
  transmittance: number;
  note?: string;
}> = ({ name, hex, transmittance, note }) => {
  const pct = Math.round(transmittance * 100);
  return (
    <div className="hidden sm:flex flex-col items-center justify-between py-3 px-2.5 rounded-xl bg-[#100E0C]/85 border border-[#F3ECE0]/10 self-stretch min-h-[260px] w-[54px] shrink-0 select-none">
      {/* Top Backlit Jewel Chip */}
      <span
        style={{ backgroundColor: hex }}
        className="w-5 h-5 rounded-[4px] glass-chip border border-white/25 shrink-0"
      />

      {/* Vertical Traditional Chinese Color Name */}
      <div
        className="writing-vertical-rl font-serif-cn text-[0.9375rem] font-semibold tracking-[0.22em] text-[#F3ECE0] py-2"
        title={note}
      >
        {name}
      </div>

      {/* Live Vertical Optical Transmittance Gauge */}
      <div className="flex flex-col items-center gap-1.5">
        <div className="w-1.5 h-12 rounded-full bg-[#F3ECE0]/10 overflow-hidden flex items-end">
          <motion.div
            initial={false}
            animate={{ height: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            style={{ backgroundColor: hex }}
            className="w-full rounded-full shadow-[0_0_8px_rgba(255,255,255,0.45)]"
          />
        </div>
        <span className="font-mono-num text-[0.625rem] text-[#CFA962] leading-none">
          {pct}%
        </span>
      </div>
    </div>
  );
};

/**
 * Interactive Architectural SVG Cutting Blueprint for DIY window film specs.
 */
export const BlueprintCuttingDiagram: React.FC<{
  widthCm: number;
  heightCm: number;
  paneCols: number;
  paneRows: number;
  singlePaneWidthCm: number;
  singlePaneHeightCm: number;
  accentHex?: string;
}> = ({
  widthCm,
  heightCm,
  paneCols,
  paneRows,
  singlePaneWidthCm,
  singlePaneHeightCm,
  accentHex = '#CFA962',
}) => {
  const safeW = Math.max(20, widthCm);
  const safeH = Math.max(20, heightCm);
  const ratio = Math.max(0.45, Math.min(2.1, safeW / safeH));

  // Inner blueprint box inside 340x190 viewBox
  const maxBoxW = 220;
  const maxBoxH = 118;
  let boxW = maxBoxW;
  let boxH = boxW / ratio;
  if (boxH > maxBoxH) {
    boxH = maxBoxH;
    boxW = boxH * ratio;
  }
  const ox = (340 - boxW) / 2;
  const oy = (190 - boxH) / 2 + 4;
  const cellW = boxW / Math.max(1, paneCols);
  const cellH = boxH / Math.max(1, paneRows);

  return (
    <div className="rounded-xl bg-[#0D0B0A] border border-[#F3ECE0]/10 p-3 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(207,169,98,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(207,169,98,0.12) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />
      <svg
        viewBox="0 0 340 190"
        className="relative z-10 w-full h-[156px]"
        role="img"
        aria-label={`窗贴裁切蓝图：总尺寸 ${widthCm}×${heightCm}cm，${paneCols}列×${paneRows}行`}
      >
        {/* Top Total Width Dimension Line */}
        <line x1={ox} y1={oy - 14} x2={ox + boxW} y2={oy - 14} stroke="#CFA962" strokeWidth="0.9" />
        <line x1={ox} y1={oy - 19} x2={ox} y2={oy - 9} stroke="#CFA962" strokeWidth="0.9" />
        <line x1={ox + boxW} y1={oy - 19} x2={ox + boxW} y2={oy - 9} stroke="#CFA962" strokeWidth="0.9" />
        <text
          x={ox + boxW / 2}
          y={oy - 18}
          textAnchor="middle"
          fill="#CFA962"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
        >
          总宽 {widthCm} cm
        </text>

        {/* Left Total Height Dimension Line */}
        <line x1={ox - 14} y1={oy} x2={ox - 14} y2={oy + boxH} stroke="#CFA962" strokeWidth="0.9" />
        <line x1={ox - 19} y1={oy} x2={ox - 9} y2={oy} stroke="#CFA962" strokeWidth="0.9" />
        <line x1={ox - 19} y1={oy + boxH} x2={ox - 9} y2={oy + boxH} stroke="#CFA962" strokeWidth="0.9" />
        <text
          x={ox - 20}
          y={oy + boxH / 2}
          textAnchor="middle"
          fill="#CFA962"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
          transform={`rotate(-90 ${ox - 20} ${oy + boxH / 2})`}
        >
          总高 {heightCm} cm
        </text>

        {/* Outer Window Frame */}
        <rect
          x={ox}
          y={oy}
          width={boxW}
          height={boxH}
          rx="2"
          fill="rgba(243,236,224,0.03)"
          stroke="rgba(243,236,224,0.45)"
          strokeWidth="1.2"
        />

        {/* Individual Cut Panes with Bleed Dashed Outline */}
        {Array.from({ length: paneRows }).map((_, r) =>
          Array.from({ length: paneCols }).map((__, c) => {
            const px = ox + c * cellW + 3;
            const py = oy + r * cellH + 3;
            const pw = Math.max(4, cellW - 6);
            const ph = Math.max(4, cellH - 6);
            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={px}
                  y={py}
                  width={pw}
                  height={ph}
                  fill={`${accentHex}16`}
                  stroke="#CFA962"
                  strokeOpacity="0.65"
                  strokeWidth="0.85"
                  strokeDasharray="3,2"
                />
                {r === 0 && c === 0 && pw > 44 && ph > 24 && (
                  <text
                    x={px + pw / 2}
                    y={py + ph / 2 + 3}
                    textAnchor="middle"
                    fill="#F3ECE0"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {singlePaneWidthCm}×{singlePaneHeightCm}
                  </text>
                )}
              </g>
            );
          })
        )}

        {/* Bottom Caption */}
        <text
          x="170"
          y={oy + boxH + 17}
          textAnchor="middle"
          fill="#9D9386"
          fontSize="8.5"
          fontFamily="JetBrains Mono, monospace"
        >
          单幅净裁切 {singlePaneWidthCm} × {singlePaneHeightCm} cm（已预留 4mm 收边缝）
        </text>
      </svg>
    </div>
  );
};

/**
 * Refined Semi-Circular Architectural Budget Arc Gauge for MaterialListAndBudget.
 */
export const BudgetArcGauge: React.FC<{
  totalPrice: number;
  budgetCap: number;
  isWithinBudget: boolean;
  deltaAmount: number;
}> = ({ totalPrice, budgetCap, isWithinBudget, deltaAmount }) => {
  const ratio = Math.min(1, totalPrice / Math.max(1, budgetCap));
  const r = 64;
  const circ = Math.PI * r; // half circle length
  const dashOffset = circ * (1 - ratio);

  return (
    <div className="relative flex flex-col items-center pt-1 pb-2">
      <svg viewBox="0 0 160 94" className="w-[176px] h-[102px] overflow-visible">
        <defs>
          <linearGradient id="budgetArcOk" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#CFA962" />
            <stop offset="100%" stopColor="#5BC496" />
          </linearGradient>
          <linearGradient id="budgetArcOver" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E8A24A" />
            <stop offset="100%" stopColor="#D4473D" />
          </linearGradient>
        </defs>
        {/* Track */}
        <path
          d="M 16 82 A 64 64 0 0 1 144 82"
          fill="none"
          stroke="rgba(243,236,224,0.1)"
          strokeWidth="7"
          strokeLinecap="round"
        />
        {/* Active Arc */}
        <motion.path
          d="M 16 82 A 64 64 0 0 1 144 82"
          fill="none"
          stroke={isWithinBudget ? 'url(#budgetArcOk)' : 'url(#budgetArcOver)'}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={false}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ type: 'spring', stiffness: 220, damping: 28 }}
        />
      </svg>

      <div className="absolute bottom-2 flex flex-col items-center">
        <div
          data-testid="bom-total-price"
          className="text-3xl font-semibold text-[#F3ECE0] leading-none"
        >
          <SlidingNumber value={totalPrice} prefix="¥" />
        </div>
        <span
          className={`mt-1.5 text-[0.75rem] font-mono-num font-medium ${
            isWithinBudget ? 'text-[#5BC496]' : 'text-[#E8A24A]'
          }`}
        >
          {isWithinBudget ? `预算结余 ¥${deltaAmount}` : `超出预算 ¥${Math.abs(deltaAmount)}`}
        </span>
      </div>
    </div>
  );
};
