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
      {/* Editorial Section Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#DED7C8]">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[0.75rem] text-[#8C2D28] font-medium">
            <span className="font-serif-cn px-1.5 py-0.5 bg-[#8C2D28]/10 border border-[#8C2D28]/25 rounded-[3px] leading-none">
              工序肆
            </span>
            <span>当前方案：{activeSchemeTitle}</span>
          </div>
          <h1 className="font-serif-cn text-[clamp(1.375rem,1.1rem+1.1vw,1.875rem)] font-semibold text-[#1C1916] tracking-tight">
            免打孔软装与物料造价清单
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyChecklist}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-[0.8125rem] font-medium text-[#1C1916] bg-[#FCFBF8] border border-[#DED7C8] shadow-surface-inset rounded-lg hover:bg-white cursor-pointer"
          >
            {copiedBom ? (
              <>
                <Check className="w-4 h-4 text-[#2B6B4F]" />
                <span>已复制清单</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#8C2D28]" />
                <span>复制采购清单</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[0.8125rem] font-medium text-[#FCFBF8] bg-[#8C2D28] rounded-lg hover:bg-[#762420] shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#E6C280]" />
            <span>导出清单文件</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Right/Top 4 Cols: Architectural Budget Ledger */}
        <aside className="order-first lg:order-last lg:col-span-4 bg-[#FCFBF8] border border-[#DED7C8] rounded-xl p-5 shadow-surface-inset space-y-5">
          <div className="flex items-baseline justify-between pb-4 border-b border-[#DED7C8]">
            <div>
              <div className="text-[0.75rem] text-[#686056]">预估改造总造价</div>
              <div
                data-testid="bom-total-price"
                className="text-3xl sm:text-4xl font-mono-num font-semibold text-[#1C1916] mt-1"
              >
                ¥{summary.totalPrice}
              </div>
            </div>
            <span
              className={`text-[0.75rem] font-medium px-2.5 py-1 rounded-md ${
                summary.isWithinBudget
                  ? 'bg-[#2B6B4F]/10 text-[#2B6B4F] border border-[#2B6B4F]/25'
                  : 'bg-[#B45309]/10 text-[#B45309] border border-[#B45309]/25'
              }`}
            >
              {summary.isWithinBudget
                ? `预算结余 ¥${summary.deltaAmount}`
                : `超出预算 ¥${Math.abs(summary.deltaAmount)}`}
            </span>
          </div>

          {/* Structured Key-Value Metrics */}
          <dl className="grid grid-cols-2 gap-3 text-[0.75rem]">
            <div className="p-2.5 rounded-lg bg-[#F5F2EB] border border-[#DED7C8]">
              <dt className="text-[#686056]">已选软装器物</dt>
              <dd className="font-mono-num font-semibold text-[#1C1916] text-[0.875rem] mt-0.5">
                {summary.selectedItems.length} 件
              </dd>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F5F2EB] border border-[#DED7C8]">
              <dt className="text-[#686056]">退租无损可带走率</dt>
              <dd className="font-mono-num font-semibold text-[#2B6B4F] text-[0.875rem] mt-0.5">
                {summary.removableRatio}%
              </dd>
            </div>
          </dl>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[0.6875rem] text-[#686056]">
              <span>预算占用进度</span>
              <span className="font-mono-num">
                ¥{summary.totalPrice} / ¥{summary.budgetCap}
              </span>
            </div>
            <div className="w-full h-2 bg-[#EBE5DA] shadow-tray-inset rounded-sm overflow-hidden">
              <div
                style={{
                  width: `${Math.min(100, Math.round((summary.totalPrice / summary.budgetCap) * 100))}%`,
                }}
                className={`h-full transition-all duration-150 ${
                  summary.isWithinBudget ? 'bg-[#2B6B4F]' : 'bg-[#B45309]'
                }`}
              />
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <div className="text-[0.75rem] text-[#686056]">切换预算上限档位</div>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EBE5DA]/90 border border-[#DED7C8] shadow-tray-inset rounded-lg">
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
          </div>

          {/* Selected Items Mini Receipt */}
          {summary.selectedItems.length > 0 && (
            <div className="pt-4 border-t border-[#DED7C8] space-y-2">
              <div className="text-[0.75rem] font-medium text-[#1C1916]">已选明细速览</div>
              <ul className="space-y-1.5 text-[0.75rem]">
                {summary.selectedItems.map((it) => (
                  <li key={it.id} className="flex items-center justify-between text-[#686056]">
                    <span className="truncate pr-2">{it.name}</span>
                    <span className="font-mono-num text-[#1C1916] shrink-0">¥{it.price}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>

        {/* Left 8 Cols: Detailed Soft-Furnishing Catalog */}
        <section className="lg:col-span-8 bg-[#FCFBF8] border border-[#DED7C8] rounded-xl p-5 sm:p-6 shadow-surface-inset space-y-4">
          <div className="flex items-center gap-5 overflow-x-auto border-b border-[#DED7C8]">
            {[
              { id: 'all', label: '全部器物' },
              { id: 'window-film', label: '满洲窗贴' },
              { id: 'lighting', label: '氛围灯具' },
              { id: 'shelf', label: '免钉置物' },
              { id: 'seating', label: '茶席坐具' },
              { id: 'decor', label: '窗边挂饰' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`pb-3 text-[0.8125rem] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat.id
                    ? 'border-[#8C2D28] text-[#1C1916] font-semibold'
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
                  className={`py-4 transition-colors flex items-start justify-between gap-4 ${
                    isChecked ? 'opacity-100' : 'opacity-70 hover:opacity-95'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <label className="min-w-[40px] min-h-[40px] -m-1.5 flex items-center justify-center cursor-pointer shrink-0">
                      <input
                        id={`item-check-${item.id}`}
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleItem(item.id)}
                        aria-label={`选择 ${item.name}`}
                        className="w-4 h-4 accent-[#8C2D28] rounded cursor-pointer"
                      />
                    </label>
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[0.6875rem] px-1.5 py-0.5 rounded-[3px] bg-[#EBE5DA] text-[#686056] font-medium">
                          {item.categoryLabel}
                        </span>
                        <label
                          htmlFor={`item-check-${item.id}`}
                          className="font-serif-cn text-[0.9375rem] font-semibold text-[#1C1916] cursor-pointer"
                        >
                          {item.name}
                        </label>
                      </div>

                      {/* Item Description & Dimensions (Restored from SoftFurnishingItem) */}
                      <p className="text-[0.75rem] text-[#686056] leading-relaxed max-w-[62ch]">
                        {item.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="text-[0.6875rem] font-mono-num px-2 py-0.5 rounded-[3px] bg-[#F5F2EB] border border-[#DED7C8] text-[#1C1916]">
                          规格：{item.dimensions}
                        </span>
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[0.6875rem] px-2 py-0.5 rounded-[3px] bg-[#2B6B4F]/8 text-[#2B6B4F]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {isChecked && altItem && !selectedItemIds.includes(altItem.id) && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => handleSwapAlternative(item.id, altItem.id)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#8C2D28]/8 border border-[#8C2D28]/25 text-[0.75rem] font-medium text-[#8C2D28] hover:bg-[#8C2D28]/15 cursor-pointer"
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5" />
                            <span>
                              可替换为{altItem.price < item.price ? '平替款' : '升级款'}「{altItem.name}」（¥{altItem.price}）
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[0.9375rem] font-mono-num font-semibold text-[#1C1916]">
                      ¥{item.price}
                    </span>
                    <div className="text-[0.6875rem] text-[#686056] mt-0.5">
                      {isChecked ? '已纳入清单' : '未勾选'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
