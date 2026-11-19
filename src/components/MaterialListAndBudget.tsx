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
    <div className="space-y-6 lg:space-y-8">
      <h1 className="sr-only">免打孔物料清单</h1>

      {/* Minimal Action Header */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-[#6E675E] truncate">{activeSchemeTitle}</span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyChecklist}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-[#1E1B18] bg-[#FCFBF8] border border-[#E3DFD6] shadow-surface-inset rounded-full hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
          >
            {copiedBom ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#2B6B4F]" />
                <span>已复制</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#8C2D28]" />
                <span>复制清单</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-[#FCFBF8] bg-[#8C2D28] rounded-full hover:bg-[#762420] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_-2px_rgba(140,45,40,0.4)] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>导出</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Unboxed Quiet Budget Ledger */}
        <aside className="order-first lg:order-last lg:col-span-4 space-y-5 pb-6 border-b lg:border-b-0 lg:border-l border-[#E3DFD6] lg:pl-8">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-xs text-[#6E675E]">
                已选 {summary.selectedItems.length} 件 · 可带走 {summary.removableRatio}%
              </div>
              <div
                data-testid="bom-total-price"
                className="text-4xl font-mono-num font-semibold text-[#1E1B18] mt-1"
              >
                ¥{summary.totalPrice}
              </div>
            </div>
            <span
              className={`text-xs font-medium ${
                summary.isWithinBudget ? 'text-[#2B6B4F]' : 'text-[#B45309]'
              }`}
            >
              {summary.isWithinBudget
                ? `结余 ¥${summary.deltaAmount}`
                : `超出 ¥${Math.abs(summary.deltaAmount)}`}
            </span>
          </div>

          <div className="w-full h-1.5 bg-[#EDE9E0] shadow-tray-inset rounded-full overflow-hidden">
            <div
              style={{
                width: `${Math.min(100, Math.round((summary.totalPrice / summary.budgetCap) * 100))}%`,
              }}
              className={`h-full rounded-full transition-all duration-150 ${
                summary.isWithinBudget ? 'bg-[#2B6B4F]' : 'bg-[#B45309]'
              }`}
            />
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 bg-[#EDE9E0]/90 border border-[#E3DFD6] shadow-tray-inset rounded-full">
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
                className={`min-h-[36px] py-1 px-2 text-xs font-mono-num rounded-full transition-colors cursor-pointer ${
                  budgetRange === tier.id
                    ? 'bg-[#1E1B18] text-[#FCFBF8] font-medium shadow-[0_1px_2px_rgba(30,27,24,0.18)]'
                    : 'text-[#6E675E] hover:text-[#1E1B18]'
                }`}
              >
                {tier.label}
              </button>
            ))}
          </div>
        </aside>

        {/* Airy Hairline Item List */}
        <section className="lg:col-span-8 space-y-4">
          <div className="flex items-center gap-5 overflow-x-auto border-b border-[#E3DFD6]">
            {[
              { id: 'all', label: '全部' },
              { id: 'window-film', label: '窗贴' },
              { id: 'lighting', label: '灯具' },
              { id: 'shelf', label: '置物' },
              { id: 'seating', label: '茶几' },
              { id: 'decor', label: '挂饰' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`pb-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat.id
                    ? 'border-[#8C2D28] text-[#1E1B18]'
                    : 'border-transparent text-[#6E675E] hover:text-[#1E1B18]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="divide-y divide-[#E3DFD6]">
            {filteredCatalog.map((item: SoftFurnishingItem) => {
              const isChecked = selectedItemIds.includes(item.id);
              const altItem = item.alternativeId
                ? SOFT_FURNISHING_CATALOG.find((i) => i.id === item.alternativeId)
                : undefined;

              return (
                <div
                  key={item.id}
                  className={`py-4 transition-opacity flex items-start justify-between gap-3 ${
                    isChecked ? 'opacity-100' : 'opacity-60'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <label className="min-w-[44px] min-h-[44px] -m-2.5 flex items-center justify-center cursor-pointer shrink-0">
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
                        className="text-sm font-medium text-[#1E1B18] cursor-pointer block"
                      >
                        {item.name}
                      </label>
                      <div className="text-[11px] text-[#6E675E]">
                        {item.tags.slice(0, 2).join(' · ')}
                      </div>
                      {isChecked && altItem && !selectedItemIds.includes(altItem.id) && (
                        <button
                          type="button"
                          onClick={() => handleSwapAlternative(item.id, altItem.id)}
                          className="pt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#8C2D28] hover:underline cursor-pointer"
                        >
                          <ArrowLeftRight className="w-3 h-3" />
                          <span>
                            换为{altItem.price < item.price ? '平替款' : '进阶款'} ¥{altItem.price}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  <span className="text-sm font-mono-num font-semibold text-[#1E1B18] shrink-0">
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
