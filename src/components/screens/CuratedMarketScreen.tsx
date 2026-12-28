import React, { useMemo, useState } from 'react';
import {
  PatternId,
  SOFT_FURNISHING_CATALOG,
  SoftFurnishingItem,
} from '../../utils/yiyuLogic';
import { UiTheme } from '../../utils/yiyuStudioCatalog';
import { RealWindowSpecimen } from '../RealWindowSpecimen';

export interface CuratedMarketScreenProps {
  theme: UiTheme;
  patternId: PatternId;
  selectedCatalogIds: string[];
  onToggleCatalogItem: (item: SoftFurnishingItem) => void;
  onSwapCatalogItem: (fromId: string, toItem: SoftFurnishingItem) => void;
  onBack: () => void;
}

type CategoryTab = 'all' | 'window-film' | 'lighting' | 'shelf' | 'seating';

const CATEGORY_TABS: { id: CategoryTab; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'window-film', label: '窗贴' },
  { id: 'lighting', label: '灯具' },
  { id: 'shelf', label: '窗台' },
  { id: 'seating', label: '茶席' },
];

const CATEGORY_ACCENT: Record<SoftFurnishingItem['category'], string> = {
  'window-film': '#1B4E96',
  lighting: '#D89024',
  shelf: '#AD2E28',
  seating: '#1E6B55',
  decor: '#1E6B55',
};

const ItemThumbIcon: React.FC<{
  category: SoftFurnishingItem['category'];
  accent: string;
}> = ({ category, accent }) => {
  if (category === 'lighting') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="1.5">
        <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z" />
      </svg>
    );
  }
  if (category === 'shelf') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="1.5">
        <path d="M3 10h18M5 10v8M19 10v8M7 10V7h10v3" />
      </svg>
    );
  }
  if (category === 'seating') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="1.5">
        <rect x="4" y="8" width="16" height="5" rx="1.5" />
        <path d="M6 13v6M18 13v6" />
      </svg>
    );
  }
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="1.5">
      <circle cx="12" cy="8" r="3" />
      <path d="M12 11v8M9 16l3 3 3-3" />
    </svg>
  );
};

export const CuratedMarketScreen: React.FC<CuratedMarketScreenProps> = ({
  theme,
  patternId,
  selectedCatalogIds,
  onToggleCatalogItem,
  onSwapCatalogItem,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<CategoryTab>('all');

  const visibleItems = useMemo(() => {
    if (activeTab === 'all') return SOFT_FURNISHING_CATALOG;
    if (activeTab === 'seating') {
      return SOFT_FURNISHING_CATALOG.filter(
        (it) => it.category === 'seating' || it.category === 'decor'
      );
    }
    return SOFT_FURNISHING_CATALOG.filter((it) => it.category === activeTab);
  }, [activeTab]);

  const selectedItems = useMemo(
    () =>
      SOFT_FURNISHING_CATALOG.filter((it) =>
        selectedCatalogIds.includes(it.id)
      ),
    [selectedCatalogIds]
  );

  const selectedTotal = selectedItems.reduce((sum, it) => sum + it.price, 0);

  return (
    <div className="w-full min-h-[100dvh] surface-bg ink-text flex flex-col relative screen-fade">
      <div className="flex-1 px-5 pt-7 pb-32">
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
            窗边选物
          </h1>

          <span className="text-[12px] tabular-nums muted-text w-9 text-right">
            {selectedItems.length} 件
          </span>
        </header>

        {/* Hairline Underline Category Tabs (Zero Tag Pills) */}
        <div className="flex items-center justify-between hairline-b mb-6 px-1">
          {CATEGORY_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-2.5 text-[12px] relative transition cursor-pointer ${
                  active ? 'font-semibold ink-text' : 'muted-text'
                }`}
              >
                {tab.label}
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

        {/* Airy Editorial Product List */}
        <div className="space-y-4">
          {visibleItems.map((item, idx) => {
            const isSelected = selectedCatalogIds.includes(item.id);
            const altItem = item.alternativeId
              ? SOFT_FURNISHING_CATALOG.find((x) => x.id === item.alternativeId)
              : undefined;
            const accent = CATEGORY_ACCENT[item.category];

            return (
              <div
                key={`${activeTab}-${item.id}`}
                style={
                  {
                    '--reveal-delay': `${Math.min(idx * 45, 225)}ms`,
                  } as React.CSSProperties
                }
                className="rounded-[22px] card-bg hairline p-3.5 flex items-center gap-3.5 transition blur-reveal"
              >
                {/* Visual Specimen / Architectural Thumb */}
                <div className="w-[68px] h-[68px] rounded-[14px] overflow-hidden shrink-0 surface-bg hairline flex items-center justify-center">
                  {item.category === 'window-film' ? (
                    <RealWindowSpecimen
                      patternId={patternId}
                      isNight={theme === 'night'}
                      doubleLeafForSingle={false}
                    />
                  ) : (
                    <ItemThumbIcon category={item.category} accent={accent} />
                  )}
                </div>

                {/* Clean Info Block */}
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium ink-text leading-snug line-clamp-1">
                    {item.name}
                  </div>
                  <div className="text-[11px] muted-text mt-1">
                    {item.tags[0]} · {item.tags[1]}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="text-[15px] font-semibold tabular-nums ink-text">
                      ¥{item.price}
                    </span>

                    <div className="flex items-center gap-3">
                      {altItem && isSelected && (
                        <button
                          type="button"
                          onClick={() => onSwapCatalogItem(item.id, altItem)}
                          className="text-[11px] muted-text hover:ink-text transition cursor-pointer"
                        >
                          {altItem.price > item.price ? '换进阶' : '换平替'}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleCatalogItem(item)}
                        style={
                          isSelected
                            ? {
                                background: 'var(--ink-primary)',
                                color: 'var(--bg-surface)',
                              }
                            : undefined
                        }
                        className={`px-3 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                          isSelected
                            ? ''
                            : 'surface-bg hairline ink-text hover:opacity-80'
                        }`}
                      >
                        {isSelected ? '已选' : '加入'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Serene Sticky Bottom Summary Bar */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[calc(100%-40px)] max-w-[420px] z-40 fluted-glass rounded-full px-5 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-baseline gap-2">
          <span className="text-[12px] muted-text">
            已选 {selectedItems.length} 件
          </span>
          <span className="text-[18px] font-semibold tabular-nums ink-text">
            ¥{selectedTotal}
          </span>
        </div>

        <button
          type="button"
          onClick={onBack}
          style={{
            background: 'var(--ink-primary)',
            color: 'var(--bg-surface)',
          }}
          className="px-5 py-2 rounded-full text-[12px] font-medium cursor-pointer active:scale-95 transition"
        >
          确认清单
        </button>
      </div>
    </div>
  );
};
