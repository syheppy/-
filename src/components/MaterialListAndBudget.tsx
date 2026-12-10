import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ArrowLeftRight,
  Lamp,
  Layers,
  Coffee,
  Wind,
  Grid2x2,
} from 'lucide-react';
import {
  BudgetRange,
  ColorStyle,
  GlassTexture,
  PATTERN_TEMPLATES,
  PatternId,
  SOFT_FURNISHING_CATALOG,
  SoftFurnishingItem,
  calculateMaterialBudget,
} from '../utils/yiyuLogic';
import {
  REAL_WINDOW_ASSETS,
  getColorStyleCssFilter,
} from '../utils/realWindows';
import { RealManchurianWindowLayer } from './RealManchurianWindowLayer';

interface MaterialListAndBudgetProps {
  selectedItemIds: string[];
  onChangeSelectedItemIds: (ids: string[]) => void;
  budgetRange: BudgetRange;
  onChangeBudgetRange: (range: BudgetRange) => void;
  activeSchemeTitle: string;
  activePatternId?: PatternId;
  activeGlassTexture?: GlassTexture;
  activeRegionColors?: Record<string, string>;
  useCustomColors?: boolean;
  activeColorStyle?: ColorStyle;
  dimensionsCm?: { width: number; height: number };
}

const CATEGORY_VISUALS: Record<
  SoftFurnishingItem['category'],
  {
    bgClass: string;
    iconClass: string;
    borderClass: string;
    icon: React.FC<{ className?: string }>;
  }
> = {
  'window-film': {
    bgClass: 'bg-[#B83830]/15',
    iconClass: 'text-[#E87A72]',
    borderClass: 'border-[#B83830]/30',
    icon: Grid2x2,
  },
  lighting: {
    bgClass: 'bg-[#CFA962]/15',
    iconClass: 'text-[#E8C984]',
    borderClass: 'border-[#CFA962]/30',
    icon: Lamp,
  },
  shelf: {
    bgClass: 'bg-[#F3ECE0]/8',
    iconClass: 'text-[#C8BCAC]',
    borderClass: 'border-[#F3ECE0]/15',
    icon: Layers,
  },
  seating: {
    bgClass: 'bg-[#3F9E74]/15',
    iconClass: 'text-[#68C79D]',
    borderClass: 'border-[#3F9E74]/30',
    icon: Coffee,
  },
  decor: {
    bgClass: 'bg-[#3B6CE8]/15',
    iconClass: 'text-[#84A8FF]',
    borderClass: 'border-[#3B6CE8]/30',
    icon: Wind,
  },
};

export const MaterialListAndBudget: React.FC<MaterialListAndBudgetProps> = ({
  selectedItemIds,
  onChangeSelectedItemIds,
  budgetRange,
  onChangeBudgetRange,
  activeSchemeTitle,
  activePatternId = 'begonia',
  activeGlassTexture = 'water-ripple',
  activeRegionColors,
  useCustomColors = false,
  activeColorStyle = 'classic-contrast',
  dimensionsCm = { width: 140, height: 125 },
}) => {
  const [copiedBom, setCopiedBom] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const summary = calculateMaterialBudget(
    SOFT_FURNISHING_CATALOG,
    selectedItemIds,
    budgetRange
  );

  const patternMeta =
    PATTERN_TEMPLATES.find((p) => p.id === activePatternId) || PATTERN_TEMPLATES[0];
  const realWindowAsset = REAL_WINDOW_ASSETS[activePatternId];
  const specimenFilter = getColorStyleCssFilter(activeColorStyle);

  const handleToggleItem = (id: string) => {
    if (selectedItemIds.includes(id)) {
      onChangeSelectedItemIds(selectedItemIds.filter((item) => item !== id));
    } else {
      onChangeSelectedItemIds([...selectedItemIds, id]);
    }
  };

  const handleSwapAlternative = (currentId: string, altId: string) => {
    const next = selectedItemIds.map((id) => (id === currentId ? altId : id));
    onChangeSelectedItemIds(Array.from(new Set(next)));
  };

  const handleCopyChecklist = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(summary.exportText).catch(() => {});
    }
    setCopiedBom(true);
    setTimeout(() => setCopiedBom(false), 2000);
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([summary.exportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `一隅-租房窗边改造物料清单.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredCatalog = SOFT_FURNISHING_CATALOG.filter((item) =>
    categoryFilter === 'all' ? true : item.category === categoryFilter
  );

  return (
    <div className="space-y-5 lg:space-y-6">
      {/* Compact Darkroom Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-3 min-w-0">
          <h1 className="font-serif-cn text-[1.35rem] sm:text-[1.5rem] font-semibold tracking-[0.03em] text-[#F3ECE0]">
            物料清单
          </h1>
          <span className="hidden sm:inline text-[0.75rem] text-[#8E8579] truncate">
            {activeSchemeTitle}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyChecklist}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[0.75rem] font-medium text-[#F3ECE0] studio-glass-hud rounded-xl hover:border-[#CFA962]/45 cursor-pointer"
          >
            {copiedBom ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#3F9E74]" />
                <span>已复制</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#CFA962]" />
                <span>复制清单</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 text-[0.75rem] font-medium text-[#F3ECE0] btn-lacquer rounded-xl cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#F2D59B]" />
            <span>导出 TXT</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start">
        {/* Right 4 Cols: Active Window Specimen & Budget Ledger */}
        <aside className="order-first lg:order-last lg:col-span-4 studio-panel rounded-2xl p-6 divide-y divide-[#F3ECE0]/[0.08]">
          {/* Current Active Manchurian Window Specimen Reference */}
          <div className="pb-5 flex items-center gap-3.5">
            <div className="w-12 h-16 shrink-0 rounded-md overflow-hidden border border-[#F3ECE0]/18 bg-[#0D0B0A] shadow-md">
              {useCustomColors && activeRegionColors ? (
                <RealManchurianWindowLayer
                  patternId={activePatternId}
                  glassTexture={activeGlassTexture}
                  regionColors={activeRegionColors}
                  useCustomColors={true}
                  mode="specimen"
                />
              ) : (
                <img
                  src={realWindowAsset.src}
                  alt={patternMeta.name}
                  className="w-full h-full object-cover object-center"
                  style={{ filter: specimenFilter }}
                />
              )}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="font-serif-cn text-[0.9375rem] font-semibold text-[#F3ECE0] truncate">
                {activeSchemeTitle}
              </div>
              <div className="text-[0.75rem] font-mono-num text-[#8E8579]">
                {patternMeta.name} · {dimensionsCm.width}×{dimensionsCm.height} cm
              </div>
            </div>
          </div>

          {/* Budget Total & Tier Selector */}
          <div className="pt-5 space-y-4">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-[0.75rem] text-[#9D9386]">
                  已选 {summary.selectedItems.length} 件 · 可带走 {summary.removableRatio}%
                </div>
                <div
                  data-testid="bom-total-price"
                  className="text-3xl sm:text-4xl font-mono-num font-semibold text-[#F3ECE0] mt-1.5"
                >
                  ¥{summary.totalPrice}
                </div>
              </div>
              <span
                className={`text-[0.75rem] font-mono-num font-medium ${
                  summary.isWithinBudget ? 'text-[#5BC496]' : 'text-[#E8A24A]'
                }`}
              >
                {summary.isWithinBudget
                  ? `结余 ¥${summary.deltaAmount}`
                  : `超出 ¥${Math.abs(summary.deltaAmount)}`}
              </span>
            </div>

            <div className="w-full h-2 studio-tray rounded-full overflow-hidden">
              <div
                style={{
                  width: `${Math.min(100, Math.round((summary.totalPrice / summary.budgetCap) * 100))}%`,
                }}
                className={`h-full transition-all duration-200 rounded-full ${
                  summary.isWithinBudget
                    ? 'bg-gradient-to-r from-[#2D7E5B] to-[#5BC496]'
                    : 'bg-gradient-to-r from-[#B83830] to-[#E8A24A]'
                }`}
              />
            </div>

            <div className="grid grid-cols-3 gap-1 p-1 studio-tray rounded-xl">
              {(
                [
                  { id: 'under-100', label: '¥100内' },
                  { id: '100-300', label: '¥100-300' },
                  { id: 'over-300', label: '¥300+' },
                ] as const
              ).map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => onChangeBudgetRange(tier.id)}
                  className={`min-h-[36px] py-1 px-2 text-[0.75rem] font-mono-num rounded-lg cursor-pointer ${
                    budgetRange === tier.id
                      ? 'bg-[#2B2621] text-[#F3ECE0] border border-[#CFA962]/35 font-medium shadow-sm'
                      : 'text-[#8E8579] hover:text-[#F3ECE0]'
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Left 8 Cols: Architectural Craft Material Ledger */}
        <section className="lg:col-span-8 studio-panel rounded-2xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-6 overflow-x-auto border-b border-[#F3ECE0]/[0.08]">
            {[
              { id: 'all', label: '全部' },
              { id: 'window-film', label: '窗贴' },
              { id: 'lighting', label: '灯具' },
              { id: 'shelf', label: '置物' },
              { id: 'seating', label: '茶席' },
              { id: 'decor', label: '挂饰' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`pb-3 text-[0.8125rem] font-medium border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat.id
                    ? 'border-[#CFA962] text-[#F3ECE0]'
                    : 'border-transparent text-[#8E8579] hover:text-[#F3ECE0]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="divide-y divide-[#F3ECE0]/[0.07]">
            {filteredCatalog.map((item: SoftFurnishingItem) => {
              const isChecked = selectedItemIds.includes(item.id);
              const altItem = item.alternativeId
                ? SOFT_FURNISHING_CATALOG.find((i) => i.id === item.alternativeId)
                : undefined;
              const catVis = CATEGORY_VISUALS[item.category];
              const CatIcon = catVis.icon;

              return (
                <div
                  key={item.id}
                  className={`py-4 transition-opacity flex items-center justify-between gap-3.5 ${
                    isChecked ? 'opacity-100' : 'opacity-50 hover:opacity-85'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <label className="min-w-[34px] min-h-[34px] -ml-1.5 flex items-center justify-center cursor-pointer shrink-0">
                      <input
                        id={`item-check-${item.id}`}
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleItem(item.id)}
                        aria-label={`选择 ${item.name}`}
                        className="w-4 h-4 accent-[#B83830] rounded cursor-pointer"
                      />
                    </label>

                    {item.category === 'window-film' ? (
                      <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#F3ECE0]/15 bg-[#0D0B0A] shrink-0">
                        {useCustomColors && activeRegionColors ? (
                          <RealManchurianWindowLayer
                            patternId={activePatternId}
                            glassTexture={activeGlassTexture}
                            regionColors={activeRegionColors}
                            useCustomColors={true}
                            mode="specimen"
                          />
                        ) : (
                          <img
                            src={realWindowAsset.src}
                            alt=""
                            aria-hidden="true"
                            className="w-full h-full object-cover object-center"
                            style={{ filter: specimenFilter }}
                          />
                        )}
                      </div>
                    ) : (
                      <div
                        aria-hidden="true"
                        className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${catVis.bgClass} ${catVis.borderClass}`}
                      >
                        <CatIcon className={`w-4 h-4 ${catVis.iconClass}`} />
                      </div>
                    )}

                    <div className="space-y-1 min-w-0">
                      <label
                        htmlFor={`item-check-${item.id}`}
                        className="text-[0.875rem] font-medium text-[#F3ECE0] cursor-pointer block truncate"
                      >
                        {item.name}
                      </label>
                      <div className="text-[0.75rem] text-[#8E8579] truncate">
                        {item.dimensions} · {item.tags[0]}
                      </div>
                      {isChecked && altItem && !selectedItemIds.includes(altItem.id) && (
                        <button
                          type="button"
                          onClick={() => handleSwapAlternative(item.id, altItem.id)}
                          className="pt-0.5 inline-flex items-center gap-1 text-[0.75rem] font-medium text-[#CFA962] hover:text-[#E8C984] cursor-pointer"
                        >
                          <ArrowLeftRight className="w-3 h-3" />
                          <span>
                            换{altItem.price < item.price ? '平替' : '升级'} ¥{altItem.price}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  <span className="text-[0.9375rem] font-mono-num font-semibold text-[#F3ECE0] shrink-0">
                    ¥{item.price}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
