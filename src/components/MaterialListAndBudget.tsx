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
    <div className="space-y-3 pb-[66px]">
      <h1 className="sr-only">物料清单</h1>

      {/* Compact Top Budget Summary Strip (Keeps Checklist Above the Fold!) */}
      <div className="studio-panel rounded-2xl p-3.5 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-13 shrink-0 rounded-md overflow-hidden border border-[#F3ECE0]/18 bg-[#0D0B0A]">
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
                className="w-full h-full object-cover"
                style={{ filter: specimenFilter }}
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-serif-cn text-[0.875rem] font-semibold text-[#F3ECE0] truncate">
              {activeSchemeTitle}
            </div>
            <div className="text-[0.6875rem] font-mono-num text-[#8E8579] mt-0.5">
              {patternMeta.name} · {dimensionsCm.width}×{dimensionsCm.height}cm · 可带走 {summary.removableRatio}%
            </div>
          </div>
          <span
            className={`text-[0.75rem] font-mono-num font-medium shrink-0 ${
              summary.isWithinBudget ? 'text-[#5BC496]' : 'text-[#E8A24A]'
            }`}
          >
            {summary.isWithinBudget ? `余 ¥${summary.deltaAmount}` : `超 ¥${Math.abs(summary.deltaAmount)}`}
          </span>
        </div>

        {/* Slim Budget Progress Bar + 3-Tier Switch */}
        <div className="space-y-2">
          <div className="w-full h-1.5 studio-tray rounded-full overflow-hidden">
            <div
              style={{
                width: `${Math.min(100, Math.round((summary.totalPrice / summary.budgetCap) * 100))}%`,
              }}
              className={`h-full rounded-full ${
                summary.isWithinBudget
                  ? 'bg-gradient-to-r from-[#CFA962] to-[#5BC496]'
                  : 'bg-gradient-to-r from-[#E8A24A] to-[#D4473D]'
              }`}
            />
          </div>
          <div className="grid grid-cols-3 gap-1 p-0.5 studio-tray rounded-lg">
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
                className={`min-h-[28px] text-[0.6875rem] font-mono-num rounded-md cursor-pointer ${
                  budgetRange === tier.id
                    ? 'bg-[#2B2621] text-[#F3ECE0] border border-[#CFA962]/35 font-medium'
                    : 'text-[#8E8579]'
                }`}
              >
                {tier.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scrollable Category Filter & Native Checklist */}
      <section className="studio-panel rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center gap-4 overflow-x-auto border-b border-[#F3ECE0]/[0.08]">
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
              className={`pb-2 text-[0.75rem] font-medium border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat.id
                  ? 'border-[#CFA962] text-[#F3ECE0]'
                  : 'border-transparent text-[#8E8579]'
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
                className={`py-3 flex items-center justify-between gap-2.5 ${
                  isChecked ? 'opacity-100' : 'opacity-50'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <label className="min-w-[28px] min-h-[28px] flex items-center justify-center cursor-pointer shrink-0">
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
                    <div className="w-9 h-9 rounded-lg overflow-hidden border border-[#F3ECE0]/15 bg-[#0D0B0A] shrink-0">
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
                          className="w-full h-full object-cover"
                          style={{ filter: specimenFilter }}
                        />
                      )}
                    </div>
                  ) : (
                    <div
                      aria-hidden="true"
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${catVis.bgClass} ${catVis.borderClass}`}
                    >
                      <CatIcon className={`w-4 h-4 ${catVis.iconClass}`} />
                    </div>
                  )}

                  <div className="space-y-0.5 min-w-0">
                    <label
                      htmlFor={`item-check-${item.id}`}
                      className="text-[0.8125rem] font-medium text-[#F3ECE0] cursor-pointer block truncate"
                    >
                      {item.name}
                    </label>
                    <div className="text-[0.6875rem] text-[#8E8579] truncate">
                      {item.tags[0]} · {item.dimensions.split('·')[0]?.trim()}
                    </div>
                    {isChecked && altItem && !selectedItemIds.includes(altItem.id) && (
                      <button
                        type="button"
                        onClick={() => handleSwapAlternative(item.id, altItem.id)}
                        className="inline-flex items-center gap-1 text-[0.6875rem] font-medium text-[#CFA962] cursor-pointer"
                      >
                        <ArrowLeftRight className="w-3 h-3" />
                        <span>
                          换{altItem.price < item.price ? '平替' : '升级'} ¥{altItem.price}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                <span className="text-[0.875rem] font-mono-num font-semibold text-[#F3ECE0] shrink-0">
                  ¥{item.price}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Native Mobile Sticky Checkout Action Bar (Docked Cleanly Above 62px Tab Bar!) */}
      <div className="fixed bottom-[62px] left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 px-3.5 py-2.5 bg-[#181512]/95 backdrop-blur-xl border-t border-[#F3ECE0]/[0.09] flex items-center justify-between gap-2">
        <div>
          <div className="text-[0.6875rem] text-[#8E8579]">
            已选 {summary.selectedItems.length} 件
          </div>
          <div
            data-testid="bom-total-price"
            className="text-[1.125rem] font-mono-num font-semibold text-[#F3ECE0] leading-tight"
          >
            ¥{summary.totalPrice}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyChecklist}
            className="min-h-[36px] inline-flex items-center gap-1 px-3 text-[0.75rem] font-medium text-[#F3ECE0] bg-[#12100E] border border-[#F3ECE0]/14 rounded-xl cursor-pointer"
          >
            {copiedBom ? <Check className="w-3.5 h-3.5 text-[#3F9E74]" /> : <Copy className="w-3.5 h-3.5 text-[#CFA962]" />}
            <span>{copiedBom ? '已复制' : '复制'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="min-h-[36px] inline-flex items-center gap-1 px-3.5 text-[0.75rem] font-medium text-[#F3ECE0] btn-lacquer rounded-xl cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#F2D59B]" />
            <span>导出清单</span>
          </button>
        </div>
      </div>
    </div>
  );
};
