import React, { useEffect, useRef, useState } from 'react';
import {
  GlassTexture,
  PatternId,
  QuadCorners,
  WindowScenePreset,
} from '../../utils/yiyuLogic';
import {
  AppScreenId,
  STUDIO_PATTERNS,
  STUDIO_PATTERN_LIST,
  TIME_PRESETS,
  getActiveTimePresetId,
  timeValToSolarParams,
} from '../../utils/yiyuStudioCatalog';
import {
  RealOpticalRoomStage,
  mapImagePctToStagePct,
} from '../RealOpticalRoomStage';
import { HeroResultSkeleton } from '../ui/SkeletonLoaders';

export interface StudioBudgetItem {
  id: string;
  name: string;
  spec: string;
  price: number;
  color: string;
  cat: string;
  checked: boolean;
}

export interface HeroResultScreenProps {
  isLoading?: boolean;
  scene: WindowScenePreset;
  corners: QuadCorners;
  patternId: PatternId;
  glassTexture: GlassTexture;
  regionColors: Record<string, string>;
  useCustomColors: boolean;
  timeVal: number;
  sliderPos: number;
  budget: number;
  items: StudioBudgetItem[];
  toastMsg: string;
  onChangeSliderPos: (pct: number) => void;
  onSetTimeVal: (val: number) => void;
  onSelectPattern: (patId: PatternId) => void;
  onChangeCorners: (corners: QuadCorners) => void;
  onToggleItem: (itemId: string) => void;
  onSaveScheme: () => void;
  onCopyBom: () => void;
  onOpenPoster: () => void;
  onOpenCraftGuide: () => void;
  onOpenTheater: () => void;
  onOpenCompare: () => void;
  onOpenMarket: () => void;
  onTriggerPhotoUpload: () => void;
  onNavigate: (screen: AppScreenId) => void;
}

export const HeroResultScreen: React.FC<HeroResultScreenProps> = ({
  isLoading = false,
  scene,
  corners,
  patternId,
  glassTexture,
  regionColors,
  useCustomColors,
  timeVal,
  sliderPos,
  budget,
  items,
  toastMsg,
  onChangeSliderPos,
  onSetTimeVal,
  onSelectPattern,
  onChangeCorners,
  onToggleItem,
  onSaveScheme,
  onCopyBom,
  onOpenPoster,
  onOpenCraftGuide,
  onOpenTheater,
  onOpenCompare,
  onOpenMarket,
  onTriggerPhotoUpload,
  onNavigate,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageDims, setStageDims] = useState<{ w: number; h: number }>({
    w: 440,
    h: 380,
  });
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [isCalibrating, setIsCalibrating] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    const el = stageRef.current;
    if (!el) return;
    const sync = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (cw > 10 && ch > 10) {
        setStageDims({ w: cw, h: ch });
      }
    };
    sync();
    if (typeof ResizeObserver !== 'undefined') {
      const obs = new ResizeObserver(sync);
      obs.observe(el);
      return () => obs.disconnect();
    }
  }, [isLoading]);

  const pat = STUDIO_PATTERNS[patternId];
  const solar = timeValToSolarParams(timeVal);

  const checkedItems = items.filter((i) => i.checked);
  const totalSpent = checkedItems.reduce((sum, i) => sum + i.price, 0);
  const remaining = budget - totalSpent;

  const filmPt = mapImagePctToStagePct(
    {
      x: (corners.tl.x + corners.tr.x + corners.bl.x + corners.br.x) / 4,
      y: (corners.tl.y + corners.tr.y + corners.bl.y + corners.br.y) / 4,
    },
    stageDims.w,
    stageDims.h,
    scene
  );
  const trimPt = mapImagePctToStagePct(
    {
      x: (corners.tl.x + corners.bl.x) / 2,
      y: (corners.tl.y + corners.bl.y) / 2,
    },
    stageDims.w,
    stageDims.h,
    scene
  );
  const lampPt = mapImagePctToStagePct(
    {
      x: Math.min(90, Math.max(corners.br.x - 6, 68)),
      y: Math.min(78, Math.max(corners.bl.y, corners.br.y) + 8),
    },
    stageDims.w,
    stageDims.h,
    scene
  );

  const hotspots = [
    {
      id: items[0]?.id || 'film',
      x: `${filmPt.x.toFixed(1)}%`,
      y: `${filmPt.y.toFixed(1)}%`,
      item: items[0],
    },
    {
      id: items[1]?.id || 'trim',
      x: `${trimPt.x.toFixed(1)}%`,
      y: `${trimPt.y.toFixed(1)}%`,
      item: items[1],
    },
    {
      id: items[2]?.id || 'lamp',
      x: `${lampPt.x.toFixed(1)}%`,
      y: `${lampPt.y.toFixed(1)}%`,
      item: items[2],
    },
  ].filter((h) => Boolean(h.item));

  const activePin = hotspots.find((h) => h.id === activeHotspot);

  const updateSliderFromClientX = (clientX: number) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    let pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    pct = Math.max(6, Math.min(94, pct));
    onChangeSliderPos(pct);
  };

  if (isLoading) {
    return <HeroResultSkeleton />;
  }

  return (
    <div className="w-full min-h-[100dvh] surface-bg ink-text flex flex-col relative">
      {/* Unobstructed Interactive Optical Before / After Stage */}
      <div
        ref={stageRef}
        onPointerMove={(e) => {
          if (!isDraggingSplit || isCalibrating) return;
          updateSliderFromClientX(e.clientX);
        }}
        onPointerUp={() => setIsDraggingSplit(false)}
        onPointerCancel={() => setIsDraggingSplit(false)}
        style={{ '--reveal-delay': '0ms' } as React.CSSProperties}
        className="relative w-full h-[46dvh] min-h-[340px] max-h-[440px] select-none overflow-hidden bg-[#121312] shrink-0 blur-reveal"
      >
        {/* AFTER Layer */}
        <div className="absolute inset-0">
          <RealOpticalRoomStage
            mode="after"
            quality="hero"
            scene={scene}
            corners={corners}
            patternId={patternId}
            timeVal={timeVal}
            glassTexture={glassTexture}
            regionColors={regionColors}
            useCustomColors={useCustomColors}
            isCalibrating={isCalibrating}
            onChangeCorners={onChangeCorners}
          />
        </div>

        {/* BEFORE Layer */}
        {!isCalibrating && (
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
          >
            <RealOpticalRoomStage
              mode="before"
              quality="card"
              scene={scene}
              corners={corners}
              patternId={patternId}
              timeVal={timeVal}
            />
          </div>
        )}

        {/* Minimal Top Corner Actions (Leaves Window Center Totally Clear) */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-30 pointer-events-none">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="返回"
            className="pointer-events-auto w-9 h-9 rounded-full fluted-glass-dark flex items-center justify-center text-white cursor-pointer"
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

          <div className="pointer-events-auto flex items-center gap-2">
            {scene.customImageUrl && (
              <button
                type="button"
                onClick={() => setIsCalibrating((v) => !v)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-medium cursor-pointer ${
                  isCalibrating
                    ? 'bg-[#D89024] text-[#1C1B19]'
                    : 'fluted-glass-dark text-[#F0B143]'
                }`}
              >
                {isCalibrating ? '完成' : '校准'}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenTheater}
              aria-label="一日光影剧场"
              className="w-8 h-8 rounded-full fluted-glass-dark flex items-center justify-center text-white/95 hover:bg-white/15 cursor-pointer"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <polyline points="15 3 21 3 21 9" />
                <polyline points="9 21 3 21 3 15" />
                <line x1="21" y1="3" x2="14" y2="10" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCalibrating(false);
                onTriggerPhotoUpload();
              }}
              className="px-3 py-1.5 rounded-full fluted-glass-dark text-[11px] text-white/95 font-medium hover:bg-white/15 cursor-pointer"
            >
              {scene.customImageUrl ? '换照片' : '上传照片'}
            </button>
          </div>
        </div>

        {/* Draggable Split Handle */}
        {!isCalibrating && (
          <div
            role="slider"
            aria-label="对比改造前后"
            aria-valuemin={6}
            aria-valuemax={94}
            aria-valuenow={Math.round(sliderPos)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft')
                onChangeSliderPos(Math.max(6, sliderPos - 4));
              if (e.key === 'ArrowRight')
                onChangeSliderPos(Math.min(94, sliderPos + 4));
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              try {
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              } catch {
                // ignore
              }
              setIsDraggingSplit(true);
              updateSliderFromClientX(e.clientX);
            }}
            style={{ left: `${sliderPos}%` }}
            className="absolute top-0 bottom-0 z-20 w-8 -ml-4 flex justify-center cursor-ew-resize touch-none"
          >
            <div className="w-[1px] h-full bg-white/90 shadow-[0_0_8px_rgba(0,0,0,0.4)]" />
            <div className="absolute top-1/2 -translate-y-1/2 w-8 h-8 rounded-full fluted-glass flex items-center justify-center shadow-lg border border-white">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1C1B19"
                strokeWidth="1.8"
              >
                <path d="M9 18l-6-6 6-6M15 6l6 6-6 6" />
              </svg>
            </div>
          </div>
        )}

        {/* Subtle Diamond Hotspots */}
        {!isCalibrating &&
          hotspots.map((h) => (
            <button
              key={h.id}
              type="button"
              aria-label={h.item.name}
              onClick={() =>
                setActiveHotspot((prev) => (prev === h.id ? null : h.id))
              }
              style={{ left: h.x, top: h.y }}
              className="absolute z-20 -translate-x-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center cursor-pointer"
            >
              <span className="hotspot-diamond w-2.5 h-2.5 bg-[#F6F5F0] border border-[#1C1B19]/40 rounded-[2px] block" />
            </button>
          ))}

        {activePin && !isCalibrating && (
          <div className="absolute bottom-16 left-4 z-30 fluted-glass rounded-2xl px-3.5 py-2.5 max-w-[200px] screen-fade">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[12px] font-semibold ink-text truncate">
                {activePin.item.name}
              </span>
              <span
                className="text-[12px] tabular-nums font-semibold shrink-0"
                style={{ color: 'var(--cobalt)' }}
              >
                ¥{activePin.item.price}
              </span>
            </div>
            <p className="text-[10px] muted-text mt-0.5">{activePin.item.spec}</p>
          </div>
        )}

        {/* Slim Single-Row Time-of-Day Bar at Bottom of Stage */}
        <div className="absolute bottom-3.5 left-4 right-4 z-30 fluted-glass-dark rounded-2xl px-2.5 py-1.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-0.5 shrink-0">
            {TIME_PRESETS.map((tp) => {
              const active = getActiveTimePresetId(timeVal) === tp.id;
              return (
                <button
                  key={tp.id}
                  type="button"
                  onClick={() => onSetTimeVal(tp.val)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] transition cursor-pointer ${
                    active
                      ? 'bg-[#F6F5F0] text-[#1C1B19] font-semibold'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {tp.short}
                </button>
              );
            })}
          </div>

          <input
            type="range"
            min={0}
            max={100}
            value={timeVal}
            aria-label="调节时辰光影"
            aria-valuetext={solar.label}
            onChange={(e) => onSetTimeVal(Number(e.target.value))}
            className="time-scrubber flex-1 min-w-[72px]"
          />
        </div>
      </div>

      {/* Breathable Pattern & Material Sheet */}
      <div className="flex-1 surface-bg relative z-20 -mt-3 rounded-t-[26px] hairline-t px-5 pt-6 pb-32 space-y-6">
        {/* Clean 8-Window Pill Strip */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 blur-reveal"
          style={{ '--reveal-delay': '55ms' } as React.CSSProperties}
        >
          {STUDIO_PATTERN_LIST.map((p) => {
            const active = patternId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPattern(p.id)}
                style={
                  active
                    ? {
                        background: 'var(--ink-primary)',
                        color: 'var(--bg-surface)',
                      }
                    : undefined
                }
                className={`px-3.5 py-1.5 rounded-full text-[12px] shrink-0 flex items-center gap-1.5 transition cursor-pointer ${
                  active ? 'font-medium shadow-sm' : 'card-bg hairline ink-text'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: p.primaryColor }}
                />
                <span>{p.short}</span>
              </button>
            );
          })}
        </div>

        {/* Spacious Budget Header */}
        <div
          className="blur-reveal"
          style={{ '--reveal-delay': '110ms' } as React.CSSProperties}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-[12px] muted-text">{pat.name}</span>
              <div className="flex items-baseline gap-2.5 mt-1">
                <span className="text-[28px] font-semibold tabular-nums ink-text leading-none">
                  ¥{totalSpent}
                </span>
                <span
                  className="text-[12px] tabular-nums font-medium"
                  style={{
                    color:
                      remaining >= 0 ? 'var(--emerald)' : 'var(--crimson)',
                  }}
                >
                  {remaining >= 0
                    ? `余 ¥${remaining}`
                    : `超 ¥${Math.abs(remaining)}`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenPoster}
                className="px-3 py-2 rounded-xl hairline card-bg text-[12px] font-medium ink-text transition active:scale-95 cursor-pointer"
              >
                画报
              </button>
              <button
                type="button"
                onClick={onCopyBom}
                className="px-3 py-2 rounded-xl hairline card-bg text-[12px] font-medium ink-text transition active:scale-95 cursor-pointer"
              >
                复制
              </button>
              <button
                type="button"
                onClick={onSaveScheme}
                style={{
                  background: 'var(--ink-primary)',
                  color: 'var(--bg-surface)',
                }}
                className="px-3.5 py-2 rounded-xl text-[12px] font-medium transition active:scale-95 cursor-pointer"
              >
                收藏
              </button>
            </div>
          </div>

          {/* Slim Stained-Glass Progress Bar */}
          <div className="mt-4 h-1.5 w-full rounded-full card-bg overflow-hidden flex gap-[2px]">
            {items.map((item) => {
              if (!item.checked) return null;
              const pct = Math.min(
                100,
                (item.price / Math.max(budget, totalSpent, 1)) * 100
              );
              return (
                <div
                  key={item.id}
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, background: item.color }}
                />
              );
            })}
          </div>
        </div>

        {/* Calm, Airy Checklist Card */}
        <div
          className="rounded-[22px] card-bg hairline overflow-hidden blur-reveal"
          style={{ '--reveal-delay': '165ms' } as React.CSSProperties}
        >
          {items.map((item, idx) => (
            <label
              key={item.id}
              className={`flex items-center justify-between px-4 py-3.5 cursor-pointer transition ${
                idx > 0 ? 'hairline-t' : ''
              } ${item.checked ? '' : 'opacity-45'}`}
            >
              <div className="flex items-center gap-3 min-w-0 pr-3">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => onToggleItem(item.id)}
                  className="w-4 h-4 rounded cursor-pointer shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-[13px] font-medium ink-text truncate">
                    {item.name}
                  </div>
                  <div className="text-[11px] muted-text mt-0.5 truncate">
                    {item.spec}
                  </div>
                </div>
              </div>
              <span className="text-[13px] font-semibold tabular-nums ink-text shrink-0">
                ¥{item.price}
              </span>
            </label>
          ))}
        </div>

        {/* Serene 3-Column Hairline Utility Row */}
        <div className="pt-2 hairline-t grid grid-cols-3 text-center">
          <button
            type="button"
            onClick={onOpenCompare}
            className="py-2.5 text-[12px] muted-text hover:ink-text transition cursor-pointer"
          >
            双窗对比
          </button>
          <button
            type="button"
            onClick={onOpenMarket}
            className="py-2.5 text-[12px] muted-text hover:ink-text hairline-x transition cursor-pointer"
          >
            窗边选物
          </button>
          <button
            type="button"
            onClick={onOpenCraftGuide}
            className="py-2.5 text-[12px] muted-text hover:ink-text transition cursor-pointer"
          >
            施工指南
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-6 left-1/2 -translate-x-1/2 z-50 fluted-glass-dark px-4 py-2 rounded-full text-[12px] text-white shadow-xl screen-fade whitespace-nowrap"
        >
          ✓ {toastMsg}
        </div>
      )}
    </div>
  );
};
