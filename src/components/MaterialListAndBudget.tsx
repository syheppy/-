import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ArrowLeftRight,
} from 'lucide-react';
import {
  BudgetRange,
  SOFT_FURNISHING_CATALOG,
  SoftFurnishingItem,
  calculateMaterialBudget,
} from '../utils/yiyuLogic';

interface MaterialListAndBudgetProps {
  selectedItemIds: string[];
  onChangeSelectedItemIds: (ids: string[]) => void;
  budgetRange: BudgetRange;
  onChangeBudgetRange: (range: BudgetRange) => void;
  activeSchemeTitle: string;
}

export const MaterialListAndBudget: React.FC<MaterialListAndBudgetProps> = ({
  selectedItemIds,
  onChangeSelectedItemIds,
  budgetRange,
  onChangeBudgetRange,
  activeSchemeTitle,
}) => {
  const [copiedBom, setCopiedBom] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const summary = calculateMaterialBudget(
    SOFT_FURNISHING_CATALOG,
    selectedItemIds,
    budgetRange
  );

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
      {/* Compact Single-Row Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h1 className="font-serif-cn text-[1.25rem] font-semibold text-[#1C1916]">
            物料清单
          </h1>
          <span className="hidden sm:inline text-[0.75rem] text-[#686056] truncate">
            {activeSchemeTitle}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyChecklist}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.75rem] font-medium text-[#1C1916] bg-[#FCFBF8] border border-[#DED7C8] shadow-surface-inset rounded-lg hover:bg-white cursor-pointer"
          >
            {copiedBom ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#2B6B4F]" />
                <span>已复制</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#8C2D28]" />
                <span>复制</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[0.75rem] font-medium text-[#FCFBF8] bg-[#8C2D28] rounded-lg hover:bg-[#762420] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#E6C280]" />
            <span>导出</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Quiet Budget Summary */}
        <aside className="order-first lg:order-last lg:col-span-4 bg-[#FCFBF8] border border-[#DED7C8] rounded-xl p-5 shadow-surface-inset space-y-4">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-[0.75rem] text-[#686056]">
                已选 {summary.selectedItems.length} 件 · 可带走 {summary.removableRatio}%
              </div>
              <div
                data-testid="bom-total-price"
                className="text-3xl sm:text-4xl font-mono-num font-semibold text-[#1C1916] mt-1"
              >
                ¥{summary.totalPrice}
              </div>
            </div>
            <span
              className={`text-[0.75rem] font-medium ${
                summary.isWithinBudget ? 'text-[#2B6B4F]' : 'text-[#B45309]'
              }`}
            >
              {summary.isWithinBudget
                ? `结余 ¥${summary.deltaAmount}`
                : `超出 ¥${Math.abs(summary.deltaAmount)}`}
            </span>
          </div>

          <div className="w-full h-1.5 bg-[#EBE5DA] rounded-sm overflow-hidden">
            <div
              style={{
                width: `${Math.min(100, Math.round((summary.totalPrice / summary.budgetCap) * 100))}%`,
              }}
              className={`h-full transition-all duration-150 ${
                summary.isWithinBudget ? 'bg-[#2B6B4F]' : 'bg-[#B45309]'
              }`}
            />
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 bg-[#EBE5DA]/90 border border-[#DED7C8] shadow-tray-inset rounded-lg">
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
                className={`min-h-[34px] py-1 px-2 text-[0.75rem] font-mono-num rounded-md cursor-pointer ${
                  budgetRange === tier.id
                    ? 'bg-[#1C1916] text-[#FCFBF8] font-medium shadow-xs'
                    : 'text-[#686056] hover:text-[#1C1916]'
                }`}
              >
                {tier.label}
              </button>
            ))}
          </div>
        </aside>

        {/* Clean Item List */}
        <section className="lg:col-span-8 bg-[#FCFBF8] border border-[#DED7C8] rounded-xl p-5 shadow-surface-inset space-y-3">
          <div className="flex items-center gap-5 overflow-x-auto border-b border-[#DED7C8]">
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
                className={`pb-2.5 text-[0.8125rem] font-medium border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat.id
                    ? 'border-[#8C2D28] text-[#1C1916]'
                    : 'border-transparent text-[#686056] hover:text-[#1C1916]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="divide-y divide-[#DED7C8]">
            {filteredCatalog.map((item: SoftFurnishingItem) => {
              const isChecked = selectedItemIds.includes(item.id);
              const altItem = item.alternativeId
                ? SOFT_FURNISHING_CATALOG.find((i) => i.id === item.alternativeId)
                : undefined;

              return (
                <div
                  key={item.id}
                  className={`py-3.5 transition-opacity flex items-start justify-between gap-3 ${
                    isChecked ? 'opacity-100' : 'opacity-60 hover:opacity-90'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <label className="min-w-[38px] min-h-[38px] -m-2 flex items-center justify-center cursor-pointer shrink-0">
                      <input
                        id={`item-check-${item.id}`}
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleItem(item.id)}
                        aria-label={`选择 ${item.name}`}
                        className="w-4 h-4 accent-[#8C2D28] rounded cursor-pointer"
                      />
                    </label>
                    <div className="space-y-1 min-w-0">
                      <label
                        htmlFor={`item-check-${item.id}`}
                        className="text-[0.875rem] font-medium text-[#1C1916] cursor-pointer block"
                      >
                        {item.name}
                      </label>
                      <div className="text-[0.75rem] text-[#686056] truncate">
                        {item.dimensions} · {item.tags[0]}
                      </div>
                      {isChecked && altItem && !selectedItemIds.includes(altItem.id) && (
                        <button
                          type="button"
                          onClick={() => handleSwapAlternative(item.id, altItem.id)}
                          className="pt-0.5 inline-flex items-center gap-1 text-[0.75rem] font-medium text-[#8C2D28] hover:underline cursor-pointer"
                        >
                          <ArrowLeftRight className="w-3 h-3" />
                          <span>
                            换{altItem.price < item.price ? '平替' : '升级'} ¥{altItem.price}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  <span className="text-[0.875rem] font-mono-num font-semibold text-[#1C1916] shrink-0">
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
