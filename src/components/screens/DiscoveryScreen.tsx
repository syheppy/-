import React from 'react';
import {
  GlassTexture,
  PatternId,
  WINDOW_SCENE_PRESETS,
  WindowScenePreset,
} from '../../utils/yiyuLogic';
import {
  AppScreenId,
  STUDIO_PATTERNS,
  STUDIO_PATTERN_LIST,
  TIME_PRESETS,
  UiTheme,
  getActiveTimePresetId,
  timeValToSolarParams,
} from '../../utils/yiyuStudioCatalog';
import { RealOpticalRoomStage } from '../RealOpticalRoomStage';
import { RealWindowSpecimen } from '../RealWindowSpecimen';
import { DiscoverySkeleton } from '../ui/SkeletonLoaders';

export interface DiscoveryScreenProps {
  theme: UiTheme;
  isLoading?: boolean;
  patternId: PatternId;
  glassTexture: GlassTexture;
  regionColors: Record<string, string>;
  useCustomColors: boolean;
  timeVal: number;
  budget: number;
  onToggleTheme: () => void;
  onSetTimeVal: (val: number) => void;
  onSelectPattern: (patId: PatternId) => void;
  onOpenPresetCase: (
    patId: PatternId,
    preset: WindowScenePreset,
    timeVal: number
  ) => void;
  onOpenChronicle: (patId?: PatternId) => void;
  onOpenTheater: () => void;
  onOpenCommunity: () => void;
  onNavigate: (screen: AppScreenId) => void;
}

const INSPIRATION_CASES: {
  title: string;
  sub: string;
  price: string;
  pat: PatternId;
  preset: WindowScenePreset;
  time: number;
}[] = [
  {
    title: '南向飘窗茶席',
    sub: '十字海棠',
    price: '¥166',
    pat: 'begonia',
    preset: WINDOW_SCENE_PRESETS[0],
    time: 45,
  },
  {
    title: '老楼临街窄窗',
    sub: '骑楼拱券',
    price: '¥195',
    pat: 'arch-transom',
    preset: WINDOW_SCENE_PRESETS[2],
    time: 72,
  },
  {
    title: '单间静心书桌',
    sub: '靛蓝菱花',
    price: '¥148',
    pat: 'diamond-lattice',
    preset: WINDOW_SCENE_PRESETS[1],
    time: 12,
  },
  {
    title: '深夜微醺窗角',
    sub: '孔雀锦格',
    price: '¥246',
    pat: 'sunburst',
    preset: WINDOW_SCENE_PRESETS[1],
    time: 96,
  },
];

export const DiscoveryScreen: React.FC<DiscoveryScreenProps> = ({
  theme,
  isLoading = false,
  patternId,
  glassTexture,
  regionColors,
  useCustomColors,
  timeVal,
  budget,
  onToggleTheme,
  onSetTimeVal,
  onSelectPattern,
  onOpenPresetCase,
  onOpenChronicle,
  onOpenTheater,
  onOpenCommunity,
  onNavigate,
}) => {
  const pat = STUDIO_PATTERNS[patternId];
  const solar = timeValToSolarParams(timeVal);
  const heroScene = WINDOW_SCENE_PRESETS[0];

  const activeCaustics = useCustomColors
    ? [
        regionColors.center || pat.caustics[0],
        regionColors.petal || pat.caustics[1],
        regionColors.corner || pat.caustics[2],
      ]
    : pat.caustics.slice(0, 3);

  if (isLoading) {
    return <DiscoverySkeleton />;
  }

  return (
    <div className="w-full min-h-[100dvh] surface-bg ink-text flex flex-col relative">
      <div className="flex-1 px-5 pt-7 pb-36">
        {/* Clean Editorial Header — Brand Mark Cleared, Dark/Light Switch Preserved */}
        <header
          className="flex items-center justify-between mb-5 blur-reveal"
          style={{ '--reveal-delay': '0ms' } as React.CSSProperties}
        >
          <h1 className="serif-title text-[24px] font-semibold ink-text leading-none">
            发现
          </h1>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'day' ? '切换深色外观' : '切换浅色外观'}
            className="w-9 h-9 rounded-full card-bg hairline flex items-center justify-center ink-text hover:opacity-80 transition cursor-pointer"
          >
            {theme === 'day' ? (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
        </header>

        {/* Hero Interactive Real Window Showcase — Frameless Editorial Proportions */}
        <section
          className="blur-reveal"
          style={{ '--reveal-delay': '50ms' } as React.CSSProperties}
        >
          <div
            onClick={() => onOpenPresetCase(patternId, heroScene, timeVal)}
            className="h-[276px] w-full rounded-[22px] overflow-hidden relative hairline cursor-pointer group bg-[#121312]"
          >
            <RealOpticalRoomStage
              mode="after"
              quality="card"
              scene={heroScene}
              corners={heroScene.defaultCorners}
              patternId={patternId}
              timeVal={timeVal}
              glassTexture={glassTexture}
              regionColors={regionColors}
              useCustomColors={useCustomColors}
            />

            {/* Subtle Top Tag */}
            <div className="absolute top-3.5 left-3.5 fluted-glass-dark px-3 py-1 rounded-full text-[11px] text-white/95 font-medium flex items-center gap-1.5">
              <span className="flex items-center -space-x-1">
                {activeCaustics.map((hex, idx) => (
                  <span
                    key={idx}
                    className="w-2 h-2 rounded-full border border-black/20"
                    style={{ background: hex }}
                  />
                ))}
              </span>
              <span>{pat.name}</span>
            </div>

            {/* Quiet Full-Screen Light Theater Trigger */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenTheater();
              }}
              aria-label="全屏一日光影剧场"
              className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full fluted-glass-dark flex items-center justify-center text-white/90 hover:text-white cursor-pointer"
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

            {/* Direct-On-Stage Thumb-Friendly Time-of-Day Switcher */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-3.5 left-3.5 right-3.5 fluted-glass-dark rounded-2xl p-1.5 flex items-center justify-between gap-2 cursor-default"
            >
              <span className="pl-2 text-[11px] tabular-nums text-white/80 font-medium shrink-0">
                {solar.clockText}
              </span>

              <div className="flex items-center gap-1">
                {TIME_PRESETS.map((tp) => {
                  const active = getActiveTimePresetId(timeVal) === tp.id;
                  return (
                    <button
                      key={tp.id}
                      type="button"
                      onClick={() => onSetTimeVal(tp.val)}
                      className={`px-3 py-1 rounded-xl text-[11px] transition cursor-pointer ${
                        active
                          ? 'bg-[#F6F5F0] text-[#1C1B19] font-semibold shadow-sm'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      {tp.short}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            onClick={() => onOpenPresetCase(patternId, heroScene, timeVal)}
            className="pt-4 pb-1 px-0.5 flex items-center justify-between cursor-pointer group"
          >
            <div>
              <h2 className="serif-title text-[16px] font-semibold ink-text">
                南向飘窗 · 一日光影预演
              </h2>
              <p className="text-[12px] muted-text mt-1 tabular-nums">
                {pat.museumOrigin.split(' · ')[0]}实拍纹样 · 预算 ¥{budget}
              </p>
            </div>
            <div className="w-8 h-8 rounded-full card-bg hairline flex items-center justify-center shrink-0 transition group-hover:opacity-80">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </section>

        {/* Horizontal Edge-Bleed 8-Window Museum Collection */}
        <section
          className="mt-8 pt-7 hairline-t blur-reveal"
          style={{ '--reveal-delay': '110ms' } as React.CSSProperties}
        >
          <div className="flex items-baseline justify-between px-0.5 mb-4">
            <h2 className="serif-title text-[15px] font-semibold ink-text">
              广式彩窗图鉴
            </h2>
            <button
              type="button"
              onClick={() => onOpenChronicle()}
              className="text-[12px] muted-text hover:ink-text transition cursor-pointer"
            >
              图鉴志 ›
            </button>
          </div>

          <div className="-mx-5 px-5 flex gap-3.5 overflow-x-auto no-scrollbar pb-1">
            {STUDIO_PATTERN_LIST.map((p) => {
              const selected = patternId === p.id;
              const shortMuseum = p.museumOrigin.split(' · ')[0];
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectPattern(p.id)}
                  className="w-[114px] shrink-0 text-left cursor-pointer transition group"
                >
                  <div
                    style={
                      selected
                        ? {
                            borderColor: p.primaryColor,
                            boxShadow: `0 8px 18px -10px ${p.primaryColor}80`,
                          }
                        : undefined
                    }
                    className={`h-[92px] w-full rounded-[14px] overflow-hidden transition-all ${
                      selected
                        ? 'border-[1.5px]'
                        : 'hairline opacity-90 group-hover:opacity-100'
                    }`}
                  >
                    <RealWindowSpecimen
                      patternId={p.id}
                      glassTexture={selected ? glassTexture : 'water-ripple'}
                      regionColors={selected ? regionColors : undefined}
                      useCustomColors={selected ? useCustomColors : false}
                      isNight={theme === 'night'}
                    />
                  </div>
                  <div className="mt-2.5 px-0.5">
                    <div
                      className={`text-[12px] truncate ${
                        selected ? 'font-semibold ink-text' : 'font-medium ink-text/90'
                      }`}
                    >
                      {p.name}
                    </div>
                    <div className="text-[11px] muted-text truncate mt-0.5">
                      {shortMuseum}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Breathable Frameless 2x2 Rental Inspiration Grid */}
        <section
          className="mt-8 pt-7 hairline-t blur-reveal"
          style={{ '--reveal-delay': '170ms' } as React.CSSProperties}
        >
          <div className="flex items-baseline justify-between px-0.5 mb-4">
            <h2 className="serif-title text-[15px] font-semibold ink-text">
              租房改造灵感
            </h2>
            <button
              type="button"
              onClick={onOpenCommunity}
              className="text-[12px] muted-text hover:ink-text transition cursor-pointer"
            >
              邻里一隅 ›
            </button>
          </div>

          <div className="grid grid-cols-2 gap-x-3.5 gap-y-6">
            {INSPIRATION_CASES.map((c) => (
              <div
                key={c.title}
                onClick={() => onOpenPresetCase(c.pat, c.preset, c.time)}
                className="cursor-pointer transition hover:opacity-95 active:scale-[0.98]"
              >
                <div className="h-[124px] w-full rounded-[16px] overflow-hidden relative hairline bg-[#121312]">
                  <RealOpticalRoomStage
                    mode="after"
                    quality="card"
                    scene={c.preset}
                    corners={c.preset.defaultCorners}
                    patternId={c.pat}
                    timeVal={c.time}
                  />
                </div>
                <div className="px-0.5 pt-2.5">
                  <div className="text-[13px] font-medium ink-text truncate">
                    {c.title}
                  </div>
                  <div className="flex items-center justify-between text-[11px] muted-text mt-1">
                    <span>{c.sub}</span>
                    <span className="tabular-nums font-medium ink-text">
                      {c.price}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
