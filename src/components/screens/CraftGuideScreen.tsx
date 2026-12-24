import React, { useState } from 'react';
import {
  PatternId,
  calculateDIYCuttingSpecs,
} from '../../utils/yiyuLogic';
import { STUDIO_PATTERNS } from '../../utils/yiyuStudioCatalog';

export interface CraftGuideScreenProps {
  patternId: PatternId;
  dimensionsCm: { width: number; height: number };
  paneGrid: { cols: number; rows: number };
  onCopySpecs: (specText: string) => void;
  onBack: () => void;
}

export const CraftGuideScreen: React.FC<CraftGuideScreenProps> = ({
  patternId,
  dimensionsCm,
  paneGrid,
  onCopySpecs,
  onBack,
}) => {
  const [completedSteps, setCompletedSteps] = useState<string[]>(['step-1']);
  const [copied, setCopied] = useState(false);

  const pat = STUDIO_PATTERNS[patternId];
  const specs = calculateDIYCuttingSpecs(
    dimensionsCm.width,
    dimensionsCm.height,
    paneGrid.cols,
    paneGrid.rows,
    patternId
  );

  const toggleStep = (id: string) => {
    setCompletedSteps((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const steps = [
    {
      id: 'step-1',
      num: '壹',
      title: '精准量窗 · 预留 4mm 收边缝',
      detail: specs.isValid
        ? `你当前定制的「${pat.name}」为 ${specs.paneCols}×${specs.paneRows} 分格，每幅净裁切 ${specs.singlePaneWidthCm} × ${specs.singlePaneHeightCm} cm。四周各退让 2mm 避开橡胶密封条，永不翘边。`
        : '测量玻璃内径长宽后各减 4mm，避免静电膜压在橡胶密封条上导致进气起边。',
      tip: specs.isValid
        ? `建议拍 ${specs.recommendedRollWidthCm}cm 宽幅无胶静电膜 × 总长 ${specs.requiredRollLengthCm}cm`
        : '推荐 0.32mm 加厚水波压花无胶静电膜',
    },
    {
      id: 'step-2',
      num: '贰',
      title: '调配润滑水 · 彻底清洁玻璃',
      detail:
        '喷壶加满清水，滴入 2–3 滴中性洗洁精摇匀。先用湿布与刮板擦净原玻璃油膜灰尘，再均匀喷湿整面玻璃（水越多越容易移动对齐）。',
      tip: '切忌干贴，水膜能让你随时微调满洲窗花格水平线',
    },
    {
      id: 'step-3',
      num: '叁',
      title: '撕离底膜 · 十字中心向外排泡',
      detail:
        '撕下背面透明保护底膜（可贴两段胶带在边角对拉），将光面贴合湿润玻璃。用软胶刮板包裹薄布，从中心呈「十」字向四边匀速刮出水分与气泡。',
      tip: '静置 20 分钟自然吸附，水分挥发后彩玻透光度会进一步提升',
    },
    {
      id: 'step-4',
      num: '肆',
      title: '磁吸酸枝框条 · 遮盖旧铝合金',
      detail:
        '沿原窗框边缘卡入无痕背贴或磁吸胡桃木纹框条，瞬间隐藏出租屋冷灰铝合金边框，形成真实的西关柚木窗棂层次。退租时吹风机微热即可完整撕除。',
      tip: '全程零打孔、零胶水残留，搬家可卷起带走复贴',
    },
  ];

  const handleCopy = () => {
    if (!specs.isValid) return;
    onCopySpecs(specs.specSummaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full min-h-[100dvh] surface-bg ink-text flex flex-col relative screen-fade">
      <div className="flex-1 px-5 pt-7 pb-14">
        {/* Clean Editorial Top Bar */}
        <header className="flex items-center justify-between mb-7">
          <button
            type="button"
            onClick={onBack}
            aria-label="返回"
            className="w-9 h-9 rounded-full card-bg hairline flex items-center justify-center ink-text cursor-pointer"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <h1 className="serif-title text-[17px] font-semibold ink-text">
            入驻贴膜施工指南
          </h1>

          <span className="text-[12px] tabular-nums muted-text w-9 text-right">
            {completedSteps.length}/{steps.length}
          </span>
        </header>

        {/* Live Personalized Cutting Summary Card */}
        {specs.isValid && (
          <section className="rounded-[22px] card-bg hairline p-5 mb-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] muted-text">当前裁切参数</div>
                <div className="serif-title text-[16px] font-semibold ink-text mt-1">
                  {pat.name} · {specs.paneCols}×{specs.paneRows} 分格
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                style={{
                  background: 'var(--ink-primary)',
                  color: 'var(--bg-surface)',
                }}
                className="px-3.5 py-1.5 rounded-xl text-[11px] font-medium shrink-0 cursor-pointer transition active:scale-95"
              >
                {copied ? '已复制参数' : '复制给印厂'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-4 pt-4 hairline-t tabular-nums">
              <div>
                <div className="text-[10px] muted-text">窗洞总尺寸</div>
                <div className="text-[13px] font-semibold ink-text mt-0.5">
                  {specs.widthCm}×{specs.heightCm}
                </div>
              </div>
              <div>
                <div className="text-[10px] muted-text">单幅净裁切</div>
                <div className="text-[13px] font-semibold ink-text mt-0.5">
                  {specs.singlePaneWidthCm}×{specs.singlePaneHeightCm}
                </div>
              </div>
              <div>
                <div className="text-[10px] muted-text">推荐静电膜</div>
                <div
                  className="text-[13px] font-semibold mt-0.5"
                  style={{ color: 'var(--emerald)' }}
                >
                  {specs.recommendedRollWidthCm}cm 宽
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Step-by-Step Architectural Craft Flow */}
        <section className="space-y-4">
          {steps.map((st) => {
            const done = completedSteps.includes(st.id);
            return (
              <div
                key={st.id}
                onClick={() => toggleStep(st.id)}
                className={`rounded-[22px] card-bg hairline p-5 cursor-pointer transition ${
                  done ? 'opacity-70' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-7 h-7 rounded-full flex items-center justify-center serif-title text-[12px] shrink-0 transition"
                      style={
                        done
                          ? {
                              background: 'var(--emerald)',
                              color: '#F6F5F0',
                            }
                          : {
                              background: 'var(--bg-surface)',
                              color: 'var(--ink-primary)',
                              border: '0.5px solid var(--border-strong)',
                            }
                      }
                    >
                      {done ? '✓' : st.num}
                    </span>
                    <h2
                      className={`text-[14px] font-semibold ${
                        done ? 'line-through muted-text' : 'ink-text'
                      }`}
                    >
                      {st.title}
                    </h2>
                  </div>
                </div>

                <p className="text-[12px] muted-text leading-relaxed mt-3 pl-10">
                  {st.detail}
                </p>

                <div className="mt-3 pt-2.5 ml-10 hairline-t text-[11px] ink-text/80 flex items-center gap-1.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ background: 'var(--amber)' }}
                  />
                  <span>{st.tip}</span>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
};
