import React, { useState } from 'react';
import {
  Copy,
  Check,
  Sparkles,
  BookmarkPlus,
  RotateCcw,
} from 'lucide-react';
import {
  GlassTexture,
  PATTERN_TEMPLATES,
  PatternId,
  STAINED_GLASS_COLORS,
  calculateDIYCuttingSpecs,
} from '../utils/yiyuLogic';
import { ManchurianPatternSvg } from './ManchurianPatternSvg';

interface PatternDiyWorkshopProps {
  patternId: PatternId;
  onChangePatternId: (id: PatternId) => void;
  glassTexture: GlassTexture;
  onChangeGlassTexture: (tex: GlassTexture) => void;
  regionColors: Record<string, string>;
  onChangeRegionColors: (colors: Record<string, string>) => void;
  dimensionsCm: { width: number; height: number };
  onChangeDimensionsCm: (dims: { width: number; height: number }) => void;
  onApplyToPreview: () => void;
  onSaveDiyWork: (customTitle: string) => void;
}

export const PatternDiyWorkshop: React.FC<PatternDiyWorkshopProps> = ({
  patternId,
  onChangePatternId,
  glassTexture,
  onChangeGlassTexture,
  regionColors,
  onChangeRegionColors,
  dimensionsCm,
  onChangeDimensionsCm,
  onApplyToPreview,
  onSaveDiyWork,
}) => {
  const [activeStudioPanel, setActiveStudioPanel] = useState<'color' | 'dimensions'>('color');
  const [selectedRegion, setSelectedRegion] = useState<string>('center');
  const [activeColorHex, setActiveColorHex] = useState<string>('#B8332A');
  const [paneCols, setPaneCols] = useState<number>(2);
  const [paneRows, setPaneRows] = useState<number>(2);
  const [widthInput, setWidthInput] = useState<string>(String(dimensionsCm.width));
  const [heightInput, setHeightInput] = useState<string>(String(dimensionsCm.height));
  const [customTitle, setCustomTitle] = useState<string>('十字海棠纹 · 自定彩玻窗贴');
  const [hasEditedTitle, setHasEditedTitle] = useState<boolean>(false);
  const [copiedSpecs, setCopiedSpecs] = useState<boolean>(false);
  const [savedToast, setSavedToast] = useState<boolean>(false);

  const currentTemplate =
    PATTERN_TEMPLATES.find((p) => p.id === patternId) || PATTERN_TEMPLATES[0];

  const activeSwatchMeta =
    STAINED_GLASS_COLORS.find((s) => s.hex === activeColorHex) || STAINED_GLASS_COLORS[0];

  const parsedWidth = Number(widthInput);
  const parsedHeight = Number(heightInput);
  const cuttingSpecs = calculateDIYCuttingSpecs(
    parsedWidth,
    parsedHeight,
    paneCols,
    paneRows,
    patternId
  );

  const handleSvgRegionClick = (regionId: string) => {
    setSelectedRegion(regionId);
    onChangeRegionColors({
      ...regionColors,
      [regionId]: activeColorHex,
    });
  };

  const handleSelectColorSwatch = (hex: string) => {
    setActiveColorHex(hex);
    if (selectedRegion) {
      onChangeRegionColors({
        ...regionColors,
        [selectedRegion]: hex,
      });
    }
  };

  const handleCopySpecs = () => {
    if (!cuttingSpecs.isValid) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(cuttingSpecs.specSummaryText).catch(() => {});
    }
    setCopiedSpecs(true);
    setTimeout(() => setCopiedSpecs(false), 2000);
  };

  const handleSaveDiy = () => {
    if (!cuttingSpecs.isValid) return;
    onSaveDiyWork(customTitle.trim() || `${currentTemplate.name}定制窗贴`);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const selectedRegionMeta =
    currentTemplate.regions.find((r) => r.id === selectedRegion) || currentTemplate.regions[0];

  return (
    <div className="space-y-6 lg:space-y-8">
      <h1 className="sr-only">满洲花格工坊</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left 5 Cols: Museum Matte Stained-Glass Artwork Stage */}
        <section className="lg:col-span-5 space-y-5">
          <div className="bg-[#EDE9E0]/90 border border-[#E3DFD6] shadow-tray-inset rounded-2xl p-7 sm:p-9 flex flex-col items-center justify-center relative">
            <div className="w-full max-w-[230px] sm:max-w-[260px] aspect-[4/5] shadow-[0_14px_32px_-12px_rgba(30,27,24,0.28)] rounded-xs overflow-hidden bg-[#FCFBF8]">
              <ManchurianPatternSvg
                patternId={patternId}
                regionColors={regionColors}
                glassTexture={glassTexture}
                interactive={true}
                selectedRegion={selectedRegion}
                onSelectRegion={handleSvgRegionClick}
              />
            </div>

            <div className="mt-5 flex items-center gap-4">
              <span className="text-[11px] text-[#6E675E]">
                当前区块：<strong className="font-medium text-[#1E1B18]">{selectedRegionMeta.label}</strong>
              </span>
              <button
                type="button"
                onClick={() =>
                  onChangeRegionColors({
                    ...currentTemplate.palettes['classic-contrast'],
                  })
                }
                aria-label="重置默认配色"
                className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 text-xs text-[#6E675E] hover:text-[#1E1B18] transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>重置</span>
              </button>
            </div>
          </div>

          {/* 4 Minimal Region Chips */}
          <div className="grid grid-cols-4 gap-1.5">
            {currentTemplate.regions.map((reg) => {
              const isSelected = selectedRegion === reg.id;
              const fillHex = regionColors[reg.id] || '#F2EFE9';
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setSelectedRegion(reg.id)}
                  className={`min-h-[40px] flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-full text-[11px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1E1B18] text-[#FCFBF8] border border-[#1E1B18] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] font-medium'
                      : 'bg-[#FCFBF8] border border-[#E3DFD6] shadow-surface-inset text-[#6E675E] hover:text-[#1E1B18]'
                  }`}
                >
                  <span
                    style={{ backgroundColor: fillHex }}
                    className="w-3 h-3 rounded-full border border-[#1E1B18]/18 shrink-0"
                  />
                  <span className="truncate">{reg.label.slice(0, 2)}</span>
                </button>
              );
            })}
          </div>

          {/* Minimal Texture Switch */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#EDE9E0]/90 border border-[#E3DFD6] shadow-tray-inset rounded-full">
            {(
              [
                { id: 'water-ripple', label: '水波纹' },
                { id: 'crystal', label: '清透玻' },
                { id: 'frosted-matte', label: '细磨砂' },
              ] as const
            ).map((tex) => (
              <button
                key={tex.id}
                type="button"
                onClick={() => onChangeGlassTexture(tex.id)}
                className={`min-h-[36px] px-2 text-xs rounded-full transition-all whitespace-nowrap cursor-pointer ${
                  glassTexture === tex.id
                    ? 'bg-[#1E1B18] text-[#FCFBF8] font-medium shadow-[0_1px_2px_rgba(30,27,24,0.18)]'
                    : 'text-[#6E675E] hover:text-[#1E1B18]'
                }`}
              >
                {tex.label}
              </button>
            ))}
          </div>
        </section>

        {/* Right 7 Cols: Progressive 2-Tab Studio Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* Clean Underline Workspace Tabs + Apply CTA */}
          <div className="flex items-center justify-between gap-4 border-b border-[#E3DFD6]">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setActiveStudioPanel('color')}
                className={`pb-3 text-sm font-medium transition-colors border-b-2 cursor-pointer ${
                  activeStudioPanel === 'color'
                    ? 'border-[#8C2D28] text-[#1E1B18]'
                    : 'border-transparent text-[#6E675E] hover:text-[#1E1B18]'
                }`}
              >
                纹样与彩玻
              </button>
              <button
                type="button"
                onClick={() => setActiveStudioPanel('dimensions')}
                className={`pb-3 text-sm font-medium transition-colors border-b-2 cursor-pointer ${
                  activeStudioPanel === 'dimensions'
                    ? 'border-[#8C2D28] text-[#1E1B18]'
                    : 'border-transparent text-[#6E675E] hover:text-[#1E1B18]'
                }`}
              >
                尺寸与裁切
              </button>
            </div>

            <button
              type="button"
              onClick={onApplyToPreview}
              className="mb-2 min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-medium text-[#FCFBF8] bg-[#8C2D28] rounded-full hover:bg-[#762420] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_-2px_rgba(140,45,40,0.4)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E6C280]" />
              <span>应用至光影</span>
            </button>
          </div>

          {activeStudioPanel === 'color' ? (
            <div className="space-y-8">
              {/* 1. 8 Authentic Cantonese Stained-Glass Motifs */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-[#6E675E]">
                  <span>传统纹样（{PATTERN_TEMPLATES.length}款）</span>
                  <span className="truncate">{currentTemplate.privacyScore}</span>
                </div>
                <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                  {PATTERN_TEMPLATES.map((tmpl) => {
                    const active = tmpl.id === patternId;
                    return (
                      <button
                        key={tmpl.id}
                        type="button"
                        onClick={() => {
                          onChangePatternId(tmpl.id);
                          onChangeRegionColors({
                            ...tmpl.palettes['classic-contrast'],
                          });
                          if (!hasEditedTitle) {
                            setCustomTitle(`${tmpl.name} · 自定彩玻窗贴`);
                          }
                        }}
                        className={`p-2 rounded-xl flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#1E1B18] text-[#FCFBF8] border border-[#1E1B18] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_4px_12px_-4px_rgba(30,27,24,0.22)]'
                            : 'bg-[#FCFBF8] border border-[#E3DFD6] shadow-surface-inset text-[#1E1B18] hover:border-[#C8BFB0] hover:bg-white'
                        }`}
                      >
                        <div className="w-10 h-12 rounded-xs overflow-hidden border border-[#3A2416]/65 shrink-0">
                          <ManchurianPatternSvg
                            patternId={tmpl.id}
                            regionColors={tmpl.palettes['classic-contrast']}
                            glassTexture={glassTexture}
                          />
                        </div>
                        <span className="text-[11px] font-medium leading-tight whitespace-nowrap">
                          {tmpl.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] leading-relaxed text-[#6E675E]">
                  <span className="font-medium text-[#1E1B18]/85">{currentTemplate.traditionalName}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{currentTemplate.originNote}</span>
                </p>
              </div>

              {/* 2. Pure Circular Stained-Glass Palette */}
              <div className="space-y-4 pt-6 border-t border-[#E3DFD6]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-[#1E1B18]">
                    <span className="font-medium">{activeSwatchMeta.name}</span>
                    <span className="text-[#6E675E] ml-2 font-mono-num">
                      透光 {Math.round(activeSwatchMeta.transmittance * 100)}%
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#6E675E]">
                    <button
                      type="button"
                      onClick={() =>
                        onChangeRegionColors({ ...currentTemplate.palettes['classic-contrast'] })
                      }
                      className="hover:text-[#1E1B18] transition-colors cursor-pointer"
                    >
                      经典
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeRegionColors({ ...currentTemplate.palettes['modern-muted'] })
                      }
                      className="hover:text-[#1E1B18] transition-colors cursor-pointer"
                    >
                      低饱和
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeRegionColors({ ...currentTemplate.palettes['frosted-clear'] })
                      }
                      className="hover:text-[#1E1B18] transition-colors cursor-pointer"
                    >
                      磨砂
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-3 justify-items-center py-2">
                  {STAINED_GLASS_COLORS.map((swatch) => {
                    const isCurrentColor = activeColorHex === swatch.hex;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        aria-label={`选择彩玻颜色 ${swatch.name}`}
                        onClick={() => handleSelectColorSwatch(swatch.hex)}
                        className={`w-11 h-11 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                          isCurrentColor
                            ? 'ring-2 ring-[#8C2D28] ring-offset-2 ring-offset-[#F7F5F0] scale-110'
                            : 'hover:scale-105'
                        }`}
                      >
                        <span
                          style={{
                            backgroundColor: swatch.hex,
                            boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.45)',
                          }}
                          className="w-9 h-9 rounded-full border border-[#1E1B18]/18 shadow-xs"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label
                    htmlFor="diy-window-width"
                    className="block text-[11px] text-[#6E675E] mb-1.5"
                  >
                    总宽 (cm)
                  </label>
                  <input
                    id="diy-window-width"
                    type="number"
                    min={20}
                    max={400}
                    value={widthInput}
                    onChange={(e) => {
                      setWidthInput(e.target.value);
                      const val = Number(e.target.value);
                      if (val >= 20 && val <= 400) {
                        onChangeDimensionsCm({ width: val, height: dimensionsCm.height });
                      }
                    }}
                    className="w-full min-h-[44px] px-3 py-2 text-sm font-mono-num bg-[#FCFBF8] border border-[#E3DFD6] shadow-input-inset rounded-xl focus:outline-none focus:border-[#8C2D28]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="diy-window-height"
                    className="block text-[11px] text-[#6E675E] mb-1.5"
                  >
                    总高 (cm)
                  </label>
                  <input
                    id="diy-window-height"
                    type="number"
                    min={20}
                    max={400}
                    value={heightInput}
                    onChange={(e) => {
                      setHeightInput(e.target.value);
                      const val = Number(e.target.value);
                      if (val >= 20 && val <= 400) {
                        onChangeDimensionsCm({ width: dimensionsCm.width, height: val });
                      }
                    }}
                    className="w-full min-h-[44px] px-3 py-2 text-sm font-mono-num bg-[#FCFBF8] border border-[#E3DFD6] shadow-input-inset rounded-xl focus:outline-none focus:border-[#8C2D28]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="diy-pane-cols"
                    className="block text-[11px] text-[#6E675E] mb-1.5"
                  >
                    分列
                  </label>
                  <select
                    id="diy-pane-cols"
                    value={paneCols}
                    onChange={(e) => setPaneCols(Number(e.target.value))}
                    className="w-full min-h-[44px] px-2.5 py-2 text-xs font-medium bg-[#FCFBF8] border border-[#E3DFD6] shadow-input-inset rounded-xl focus:outline-none focus:border-[#8C2D28]"
                  >
                    <option value={1}>1列</option>
                    <option value={2}>2列</option>
                    <option value={3}>3列</option>
                    <option value={4}>4列</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="diy-pane-rows"
                    className="block text-[11px] text-[#6E675E] mb-1.5"
                  >
                    分行
                  </label>
                  <select
                    id="diy-pane-rows"
                    value={paneRows}
                    onChange={(e) => setPaneRows(Number(e.target.value))}
                    className="w-full min-h-[44px] px-2.5 py-2 text-xs font-medium bg-[#FCFBF8] border border-[#E3DFD6] shadow-input-inset rounded-xl focus:outline-none focus:border-[#8C2D28]"
                  >
                    <option value={1}>1行</option>
                    <option value={2}>2行</option>
                    <option value={3}>3行</option>
                  </select>
                </div>
              </div>

              {!cuttingSpecs.isValid ? (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-[#8C2D28]/10 border border-[#8C2D28]/25 text-xs text-[#8C2D28]"
                >
                  {cuttingSpecs.errorMessage}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-4 py-4 border-y border-[#E3DFD6]">
                  <div>
                    <div className="text-[11px] text-[#6E675E]">单幅裁切</div>
                    <div className="text-sm font-mono-num font-semibold text-[#1E1B18] mt-1">
                      {cuttingSpecs.singlePaneWidthCm}×{cuttingSpecs.singlePaneHeightCm}cm
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#6E675E]">总面积</div>
                    <div className="text-sm font-mono-num font-semibold text-[#1E1B18] mt-1">
                      {cuttingSpecs.totalAreaSqM.toFixed(2)} ㎡
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#6E675E]">预估膜费</div>
                    <div className="text-sm font-mono-num font-semibold text-[#8C2D28] mt-1">
                      ¥{cuttingSpecs.estimatedFilmCost}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <input
                  id="diy-work-title"
                  type="text"
                  aria-label="DIY 纹样作品名称"
                  value={customTitle}
                  onChange={(e) => {
                    setHasEditedTitle(true);
                    setCustomTitle(e.target.value);
                  }}
                  placeholder="作品名称"
                  className="w-full min-h-[44px] px-3.5 py-2 text-xs bg-[#FCFBF8] border border-[#E3DFD6] shadow-input-inset rounded-xl focus:outline-none focus:border-[#8C2D28]"
                />

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopySpecs}
                    disabled={!cuttingSpecs.isValid}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1E1B18] bg-[#FCFBF8] border border-[#E3DFD6] shadow-surface-inset rounded-full hover:bg-white disabled:opacity-40 whitespace-nowrap cursor-pointer"
                  >
                    {copiedSpecs ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#2B6B4F]" />
                        <span>已复制</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#8C2D28]" />
                        <span>复制参数</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveDiy}
                    disabled={!cuttingSpecs.isValid}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-[#FCFBF8] bg-[#1E1B18] hover:bg-[#2F2B26] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] disabled:opacity-40 rounded-full whitespace-nowrap cursor-pointer"
                  >
                    {savedToast ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#E6C280]" />
                        <span>已保存</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        <span>保存作品</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
