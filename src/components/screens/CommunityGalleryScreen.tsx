import React, { useMemo, useState } from 'react';
import {
  GlassTexture,
  PatternId,
  WINDOW_SCENE_PRESETS,
  WindowScenePreset,
} from '../../utils/yiyuLogic';
import { STUDIO_PATTERNS } from '../../utils/yiyuStudioCatalog';
import { RealOpticalRoomStage } from '../RealOpticalRoomStage';

export interface CommunityCase {
  id: string;
  city: '广州' | '佛山' | '深圳';
  district: string;
  resident: string;
  title: string;
  patternId: PatternId;
  glassTexture: GlassTexture;
  preset: WindowScenePreset;
  timeVal: number;
  price: number;
}

const COMMUNITY_CASES: CommunityCase[] = [
  {
    id: 'gz-haizhu-tea',
    city: '广州',
    district: '海珠老小区',
    resident: '阿澄',
    title: '南向旧飘窗 · 午后四色海棠茶席',
    patternId: 'begonia',
    glassTexture: 'water-ripple',
    preset: WINDOW_SCENE_PRESETS[0],
    timeVal: 44,
    price: 166,
  },
  {
    id: 'gz-liwan-desk',
    city: '广州',
    district: '荔湾骑楼单间',
    resident: '林溪',
    title: '握手楼直窗 · 靛蓝菱花静心书桌',
    patternId: 'diamond-lattice',
    glassTexture: 'crystal',
    preset: WINDOW_SCENE_PRESETS[1],
    timeVal: 14,
    price: 148,
  },
  {
    id: 'fs-shunde-dusk',
    city: '佛山',
    district: '顺德临街窄窗',
    resident: '知白',
    title: '西晒窄窗 · 七彩拱券落日余晖',
    patternId: 'arch-transom',
    glassTexture: 'water-ripple',
    preset: WINDOW_SCENE_PRESETS[2],
    timeVal: 72,
    price: 195,
  },
  {
    id: 'sz-nanshan-night',
    city: '深圳',
    district: '南山城中村',
    resident: '南音',
    title: '高密防窥窗 · 磨砂海棠柔和天光',
    patternId: 'ice-crack',
    glassTexture: 'frosted-matte',
    preset: WINDOW_SCENE_PRESETS[1],
    timeVal: 52,
    price: 132,
  },
  {
    id: 'fs-chancheng-night',
    city: '佛山',
    district: '禅城旧公寓',
    resident: '予安',
    title: '深夜微醺窗角 · 孔雀锦格暖光',
    patternId: 'sunburst',
    glassTexture: 'water-ripple',
    preset: WINDOW_SCENE_PRESETS[0],
    timeVal: 95,
    price: 246,
  },
];

export interface CommunityGalleryScreenProps {
  onApplyCase: (
    patternId: PatternId,
    preset: WindowScenePreset,
    timeVal: number,
    glassTexture: GlassTexture
  ) => void;
  onBack: () => void;
}

const CITY_TABS = ['全部', '广州', '佛山', '深圳'] as const;

export const CommunityGalleryScreen: React.FC<CommunityGalleryScreenProps> = ({
  onApplyCase,
  onBack,
}) => {
  const [city, setCity] = useState<(typeof CITY_TABS)[number]>('全部');
  const [peekBeforeId, setPeekBeforeId] = useState<string | null>(null);

  const visibleCases = useMemo(() => {
    if (city === '全部') return COMMUNITY_CASES;
    return COMMUNITY_CASES.filter((c) => c.city === city);
  }, [city]);

  return (
    <div className="w-full min-h-[100dvh] surface-bg ink-text flex flex-col relative screen-fade">
      <div className="flex-1 px-5 pt-7 pb-14">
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
            邻里一隅
          </h1>

          <div className="w-9" />
        </header>

        {/* Hairline City Tabs (Zero Tag Pills) */}
        <div className="flex items-center justify-between hairline-b mb-7 px-3">
          {CITY_TABS.map((c) => {
            const active = city === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCity(c)}
                className={`pb-2.5 text-[12px] relative transition cursor-pointer ${
                  active ? 'font-semibold ink-text' : 'muted-text'
                }`}
              >
                {c}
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

        {/* Spacious Editorial Magazine Feed */}
        <div className="space-y-7">
          {visibleCases.map((item, idx) => {
            const pat = STUDIO_PATTERNS[item.patternId];
            const showingBefore = peekBeforeId === item.id;

            return (
              <article
                key={`${city}-${item.id}`}
                style={
                  {
                    '--reveal-delay': `${Math.min(idx * 55, 220)}ms`,
                  } as React.CSSProperties
                }
                className="rounded-[24px] card-bg hairline overflow-hidden blur-reveal"
              >
                <div className="relative h-[220px] w-full overflow-hidden bg-[#121312]">
                  <RealOpticalRoomStage
                    mode={showingBefore ? 'before' : 'after'}
                    quality="card"
                    scene={item.preset}
                    corners={item.preset.defaultCorners}
                    patternId={item.patternId}
                    timeVal={item.timeVal}
                    glassTexture={item.glassTexture}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setPeekBeforeId((prev) =>
                        prev === item.id ? null : item.id
                      )
                    }
                    className="absolute bottom-3 right-3 fluted-glass-dark px-3 py-1 rounded-full text-[11px] text-white/90 hover:text-white cursor-pointer"
                  >
                    {showingBefore ? '看改造后' : '看原窗'}
                  </button>
                </div>

                <div className="px-4 py-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="serif-title text-[15px] font-semibold ink-text truncate">
                      {item.title}
                    </h2>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] muted-text">
                      <span>
                        {item.resident} · {item.district}
                      </span>
                      <span>·</span>
                      <span>{pat.short}</span>
                      <span>·</span>
                      <span className="tabular-nums font-medium ink-text">
                        ¥{item.price}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onApplyCase(
                        item.patternId,
                        item.preset,
                        item.timeVal,
                        item.glassTexture
                      )
                    }
                    className="shrink-0 px-3.5 py-2 rounded-xl surface-bg hairline text-[12px] font-medium ink-text hover:opacity-85 active:scale-95 transition cursor-pointer"
                  >
                    套用同款
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
