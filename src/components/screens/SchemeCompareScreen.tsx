import React, { useState } from 'react';
import {
  GlassTexture,
  PATTERN_TEMPLATES,
  PatternId,
  QuadCorners,
  WindowScenePreset,
} from '../../utils/yiyuLogic';
import {
  STUDIO_PATTERNS,
  STUDIO_PATTERN_LIST,
  TIME_PRESETS,
  getActiveTimePresetId,
} from '../../utils/yiyuStudioCatalog';
import { RealOpticalRoomStage } from '../RealOpticalRoomStage';

export interface SchemeCompareScreenProps {
  scene: WindowScenePreset;
  corners: QuadCorners;
  initialPatternA: PatternId;
  initialTextureA: GlassTexture;
  timeVal: number;
  onSetTimeVal: (val: number) => void;
  onChooseScheme: (patternId: PatternId, texture: GlassTexture) => void;
  onBack: () => void;
}

const TEXTURE_CYCLE: { id: GlassTexture; label: string; light: string; privacyBoost: number }[] = [
  { id: 'crystal', label: '清透琉璃', light: '88%', privacyBoost: -8 },
  { id: 'water-ripple', label: '水波压花', light: '76%', privacyBoost: 0 },
  { id: 'frosted-matte', label: '雾面磨砂', light: '64%', privacyBoost: 10 },
];

function extractBasePrivacy(patId: PatternId): number {
  const tmpl = PATTERN_TEMPLATES.find((p) => p.id === patId);
  const m = tmpl?.privacyScore.match(/(\d+)%/);
  return m ? Number(m[1]) : 80;
}

export const SchemeCompareScreen: React.FC<SchemeCompareScreenProps> = ({
  scene,
  corners,
  initialPatternA,
  initialTextureA,
  timeVal,
  onSetTimeVal,
  onChooseScheme,
  onBack,
}) => {
  const ids = STUDIO_PATTERN_LIST.map((p) => p.id);
  const defaultB =
    ids[(ids.indexOf(initialPatternA) + 3) % ids.length] || 'diamond-lattice';

  const [patA, setPatA] = useState<PatternId>(initialPatternA);
  const [texA, setTexA] = useState<GlassTexture>(initialTextureA);
  const [patB, setPatB] = useState<PatternId>(defaultB);
  const [texB, setTexB] = useState<GlassTexture>('frosted-matte');

  const cyclePattern = (current: PatternId, delta: number): PatternId => {
    const idx = ids.indexOf(current);
    return ids[(idx + delta + ids.length) % ids.length];
  };

  const cycleTexture = (current: GlassTexture): GlassTexture => {
    const idx = TEXTURE_CYCLE.findIndex((t) => t.id === current);
    return TEXTURE_CYCLE[(idx + 1) % TEXTURE_CYCLE.length].id;
  };

  const specA = STUDIO_PATTERNS[patA];
  const specB = STUDIO_PATTERNS[patB];
  const texMetaA =
    TEXTURE_CYCLE.find((t) => t.id === texA) || TEXTURE_CYCLE[1];
  const texMetaB =
    TEXTURE_CYCLE.find((t) => t.id === texB) || TEXTURE_CYCLE[1];

  const privacyA = Math.min(
    96,
    Math.max(54, extractBasePrivacy(patA) + texMetaA.privacyBoost)
  );
  const privacyB = Math.min(
    96,
    Math.max(54, extractBasePrivacy(patB) + texMetaB.privacyBoost)
  );

  return (
    <div className="w-full min-h-[100dvh] surface-bg ink-text flex flex-col relative screen-fade">
      <div className="flex-1 px-5 pt-7 pb-12 flex flex-col">
        {/* Minimal Editorial Header */}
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

          <h1 className="serif-title text-[17px] font-semibold ink-text">
            双窗对比
          </h1>

          <div className="w-9" />
        </header>

        {/* Synchronized Time-of-Day Hairline Tabs */}
        <div className="flex items-center justify-between hairline-b mb-6 px-2">
          {TIME_PRESETS.map((tp) => {
            const active = getActiveTimePresetId(timeVal) === tp.id;
            return (
              <button
                key={tp.id}
                type="button"
                onClick={() => onSetTimeVal(tp.val)}
                className={`pb-2.5 text-[12px] relative transition cursor-pointer ${
                  active ? 'font-semibold ink-text' : 'muted-text'
                }`}
              >
                {tp.short}
                {active && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[1.5px]"
                    style={{ background: 'var(--ink-primary)' }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Live Side-by-Side Real Optical Room Cards */}
        <div className="grid grid-cols-2 gap-3.5">
          {[
            {
              key: 'A',
              pat: patA,
              spec: specA,
              tex: texA,
              texMeta: texMetaA,
              onStep: (d: number) => setPatA((p) => cyclePattern(p, d)),
              onTex: () => setTexA((t) => cycleTexture(t)),
            },
            {
              key: 'B',
              pat: patB,
              spec: specB,
              tex: texB,
              texMeta: texMetaB,
              onStep: (d: number) => setPatB((p) => cyclePattern(p, d)),
              onTex: () => setTexB((t) => cycleTexture(t)),
            },
          ].map((col) => (
            <div key={col.key} className="flex flex-col">
              <div className="h-[228px] w-full rounded-[20px] overflow-hidden relative hairline bg-[#121312]">
                <RealOpticalRoomStage
                  mode="after"
                  quality="card"
                  scene={scene}
                  corners={corners}
                  patternId={col.pat}
                  timeVal={timeVal}
                  glassTexture={col.tex}
                />
                <span className="absolute top-2.5 left-2.5 fluted-glass-dark w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold text-white">
                  {col.key}
                </span>
              </div>

              {/* Minimal Pattern Stepper */}
              <div className="mt-3.5 flex items-center justify-between px-0.5">
                <button
                  type="button"
                  aria-label={`上一款方案 ${col.key}`}
                  onClick={() => col.onStep(-1)}
                  className="w-6 h-6 flex items-center justify-center muted-text hover:ink-text cursor-pointer"
                >
                  ‹
                </button>
                <span className="serif-title text-[14px] font-semibold ink-text truncate">
                  {col.spec.short}
                </span>
                <button
                  type="button"
                  aria-label={`下一款方案 ${col.key}`}
                  onClick={() => col.onStep(1)}
                  className="w-6 h-6 flex items-center justify-center muted-text hover:ink-text cursor-pointer"
                >
                  ›
                </button>
              </div>

              <button
                type="button"
                onClick={col.onTex}
                className="mt-1 text-[11px] muted-text hover:ink-text transition cursor-pointer"
              >
                {col.texMeta.label} ↻
              </button>
            </div>
          ))}
        </div>

        {/* Quiet 3-Row Hairline Comparison Matrix */}
        <div className="mt-8 rounded-[22px] card-bg hairline overflow-hidden">
          {[
            { label: '采光通透', a: texMetaA.light, b: texMetaB.light },
            { label: '隐私遮蔽', a: `${privacyA}%`, b: `${privacyB}%` },
            {
              label: '预估窗贴',
              a: `¥${specA.filmPrice}`,
              b: `¥${specB.filmPrice}`,
            },
          ].map((row, idx) => (
            <div
              key={row.label}
              className={`grid grid-cols-3 items-center px-4 py-3.5 text-[12px] ${
                idx > 0 ? 'hairline-t' : ''
              }`}
            >
              <span className="font-semibold tabular-nums ink-text text-left">
                {row.a}
              </span>
              <span className="muted-text text-center text-[11px]">
                {row.label}
              </span>
              <span className="font-semibold tabular-nums ink-text text-right">
                {row.b}
              </span>
            </div>
          ))}
        </div>

        {/* Dual Calm Selection Buttons */}
        <div className="mt-auto pt-8 grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => onChooseScheme(patA, texA)}
            style={{
              background: 'var(--ink-primary)',
              color: 'var(--bg-surface)',
            }}
            className="py-3.5 rounded-2xl text-[13px] font-medium tracking-wider shadow-sm active:scale-[0.99] transition cursor-pointer"
          >
            选用方案 A
          </button>
          <button
            type="button"
            onClick={() => onChooseScheme(patB, texB)}
            className="py-3.5 rounded-2xl card-bg hairline text-[13px] font-medium tracking-wider ink-text active:scale-[0.99] transition cursor-pointer"
          >
            选用方案 B
          </button>
        </div>
      </div>
    </div>
  );
};
