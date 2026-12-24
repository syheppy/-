import React, { useState } from 'react';
import {
  GlassTexture,
  PATTERN_TEMPLATES,
  PatternId,
} from '../../utils/yiyuLogic';
import {
  STUDIO_PATTERNS,
  STUDIO_PATTERN_LIST,
  UiTheme,
} from '../../utils/yiyuStudioCatalog';
import { RealWindowSpecimen } from '../RealWindowSpecimen';

export interface PatternChronicleScreenProps {
  theme: UiTheme;
  patternId: PatternId;
  glassTexture: GlassTexture;
  regionColors: Record<string, string>;
  useCustomColors: boolean;
  onSelectPattern: (patId: PatternId) => void;
  onApplyToRoom: (patId: PatternId) => void;
  onOpenTuner: (patId: PatternId) => void;
  onBack: () => void;
}

const PATTERN_SCENES: Record<PatternId, string> = {
  begonia: '飘窗茶席',
  swastika: '书房采光',
  octagon: '午后客厅',
  'diamond-lattice': '静心书桌',
  sunburst: '暮色窗角',
  'arch-transom': '临街窄窗',
  'ruyi-calyx': '素雅卧室',
  'ice-crack': '握手楼防窥',
};

export const PatternChronicleScreen: React.FC<PatternChronicleScreenProps> = ({
  theme,
  patternId,
  glassTexture,
  regionColors,
  useCustomColors,
  onSelectPattern,
  onApplyToRoom,
  onOpenTuner,
  onBack,
}) => {
  const [backlight, setBacklight] = useState<'day' | 'night'>(
    theme === 'night' ? 'night' : 'day'
  );
  const [zoomed, setZoomed] = useState(false);

  const spec = STUDIO_PATTERNS[patternId];
  const template =
    PATTERN_TEMPLATES.find((p) => p.id === patternId) || PATTERN_TEMPLATES[0];

  const museumShort = spec.museumOrigin.split(' · ')[0];
  const privacyMatch = template.privacyScore.match(/\d+%/);
  const privacyRate = privacyMatch ? privacyMatch[0] : '80%';

  return (
    <div className="w-full min-h-[100dvh] surface-bg ink-text flex flex-col relative screen-fade">
      <div className="flex-1 px-5 pt-7 pb-12 flex flex-col">
        {/* Minimal Editorial Top Bar */}
        <header className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={onBack}
            aria-label="返回"
            className="w-9 h-9 rounded-full card-bg hairline flex items-center justify-center ink-text cursor-pointer"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <span className="serif-title text-[16px] font-semibold ink-text">
            古建彩窗志
          </span>

          <button
            type="button"
            onClick={() =>
              setBacklight((b) => (b === 'day' ? 'night' : 'day'))
            }
            className="text-[12px] muted-text hover:ink-text transition cursor-pointer"
          >
            {backlight === 'day' ? '昼光' : '夜灯'}
          </button>
        </header>

        {/* Museum Backlit Specimen Light-Table (Tap to 1.6x Detail Inspect) */}
        <div
          onClick={() => setZoomed((z) => !z)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setZoomed((z) => !z);
            }
          }}
          aria-label={zoomed ? '还原标本视图' : '放大细看琉璃纹理'}
          className="relative h-[328px] w-full rounded-[26px] overflow-hidden hairline flex items-center justify-center cursor-zoom-in"
          style={{
            background:
              backlight === 'night'
                ? 'radial-gradient(ellipse 85% 80% at 50% 45%, #283044 0%, #151923 68%, #0E1016 100%)'
                : 'radial-gradient(ellipse 90% 85% at 50% 30%, #FFFDF8 0%, #EFE8DA 60%, #D9D0BE 100%)',
          }}
        >
          <div
            className="relative h-[268px] aspect-[3/3.6] rounded-[8px] overflow-hidden shadow-[0_22px_48px_rgba(0,0,0,0.3)] transition-transform duration-500 ease-out"
            style={{
              transform: zoomed ? 'scale(1.62)' : 'scale(1)',
            }}
          >
            <RealWindowSpecimen
              patternId={patternId}
              glassTexture={glassTexture}
              regionColors={regionColors}
              useCustomColors={useCustomColors}
              warmth={backlight === 'night' ? 0.94 : 0.42}
              privacy={0.38}
              doubleLeafForSingle={false}
            />
          </div>

          <span className="absolute bottom-3.5 right-4 text-[10px] tracking-widest uppercase text-white/75 fluted-glass-dark px-2.5 py-1 rounded-full">
            {zoomed ? '1.6× 细节' : '点按细看'}
          </span>
        </div>

        {/* Title & Authentic Cathedral Pigment Beads */}
        <div className="mt-7 flex items-center justify-between gap-4">
          <div>
            <h1 className="serif-title text-[24px] font-semibold ink-text leading-tight">
              {spec.name}
            </h1>
            <p className="text-[12px] muted-text mt-1">{template.traditionalName}</p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {spec.caustics.map((hex, i) => (
              <span
                key={i}
                className="w-3.5 h-3.5 rounded-full glass-chip border border-black/10"
                style={{ background: hex }}
              />
            ))}
          </div>
        </div>

        {/* Three-Column Quiet Architectural Dossier */}
        <div className="mt-6 py-4 hairline-y grid grid-cols-3 text-center">
          <div>
            <div className="text-[11px] muted-text">出处</div>
            <div className="text-[13px] font-medium ink-text mt-1">
              {museumShort}
            </div>
          </div>
          <div className="hairline-x">
            <div className="text-[11px] muted-text">遮蔽</div>
            <div className="text-[13px] font-medium tabular-nums ink-text mt-1">
              {privacyRate}
            </div>
          </div>
          <div>
            <div className="text-[11px] muted-text">适用</div>
            <div className="text-[13px] font-medium ink-text mt-1">
              {PATTERN_SCENES[patternId]}
            </div>
          </div>
        </div>

        {/* Concise Heritage Note */}
        <p className="mt-5 text-[13px] leading-[1.85] ink-text/80">
          {template.originNote}
        </p>

        {/* 8-Window Horizontal Switcher Strip */}
        <div className="mt-8 flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
          {STUDIO_PATTERN_LIST.map((p) => {
            const active = p.id === patternId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setZoomed(false);
                  onSelectPattern(p.id);
                }}
                className="shrink-0 flex flex-col items-center gap-1.5 cursor-pointer group"
              >
                <div
                  style={
                    active ? { borderColor: p.primaryColor } : undefined
                  }
                  className={`w-[64px] h-[48px] rounded-[9px] overflow-hidden transition ${
                    active
                      ? 'border-[1.5px] scale-[1.03]'
                      : 'hairline opacity-65 group-hover:opacity-100'
                  }`}
                >
                  <RealWindowSpecimen
                    patternId={p.id}
                    isNight={backlight === 'night'}
                  />
                </div>
                <span
                  className={`text-[10px] ${
                    active ? 'font-semibold ink-text' : 'muted-text'
                  }`}
                >
                  {p.short}
                </span>
              </button>
            );
          })}
        </div>

        {/* Primary Action Footer */}
        <div className="mt-8 pt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenTuner(patternId)}
            className="px-5 py-3.5 rounded-2xl card-bg hairline text-[13px] font-medium ink-text cursor-pointer"
          >
            调色
          </button>
          <button
            type="button"
            onClick={() => onApplyToRoom(patternId)}
            style={{
              background: 'var(--ink-primary)',
              color: 'var(--bg-surface)',
            }}
            className="flex-1 py-3.5 rounded-2xl text-[13px] font-medium tracking-wider shadow-md active:scale-[0.99] transition cursor-pointer"
          >
            贴到我的房间
          </button>
        </div>
      </div>
    </div>
  );
};
