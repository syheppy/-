import React, { useState } from 'react';
import {
  Copy,
  Check,
  Sparkles,
  BookmarkPlus,
  RotateCcw,
  Undo2,
  Grid,
  Square,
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
  const [activeColorHex, setActiveColorHex] = useState<string>(
    regionColors.center || '#B8332A'
  );
  const [colorHistory, setColorHistory] = useState<Record<string, string>[]>([]);
  const [previewMultiPane, setPreviewMultiPane] = useState<boolean>(false);

  const [paneCols, setPaneCols] = useState<number>(2);
  const [paneRows, setPaneRows] = useState<number>(2);
  const [widthInput, setWidthInput] = useState<string>(String(dimensionsCm.width));
  const [heightInput, setHeightInput] = useState<string>(String(dimensionsCm.height));
  const [customTitle, setCustomTitle] = useState<string>('十字海棠（自定彩玻窗贴）');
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

  const pushHistoryAndApplyColors = (nextColors: Record<string, string>) => {
    setColorHistory((prev) => [...prev.slice(-14), { ...regionColors }]);
    onChangeRegionColors(nextColors);
  };

  const handleUndoColor = () => {
    if (colorHistory.length === 0) return;
    const previous = colorHistory[colorHistory.length - 1];
    setColorHistory((prev) => prev.slice(0, -1));
    onChangeRegionColors(previous);
  };

  // Clicking directly on an SVG glass pane selects that region and paints with active brush
  const handleSvgRegionClick = (regionId: string) => {
    setSelectedRegion(regionId);
    if (regionColors[regionId] !== activeColorHex) {
      pushHistoryAndApplyColors({
        ...regionColors,
        [regionId]: activeColorHex,
      });
    }
  };

  // Clicking a region tab below the stage inspects/selects that region without overwriting its color
  const handleSelectRegionTab = (regionId: string) => {
    setSelectedRegion(regionId);
    if (regionColors[regionId]) {
      setActiveColorHex(regionColors[regionId]);
    }
  };

  // Clicking a color swatch paints the currently selected region
  const handleSelectColorSwatch = (hex: string) => {
    setActiveColorHex(hex);
    if (selectedRegion && regionColors[selectedRegion] !== hex) {
      pushHistoryAndApplyColors({
        ...regionColors,
        [selectedRegion]: hex,
      });
    }
  };

  const handleApplyPalettePreset = (presetKey: 'classic-contrast' | 'modern-muted' | 'frosted-clear') => {
    const next = { ...currentTemplate.palettes[presetKey] };
    pushHistoryAndApplyColors(next);
    if (next[selectedRegion]) {
      setActiveColorHex(next[selectedRegion]);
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

  const showGridMode = previewMultiPane || activeStudioPanel === 'dimensions';

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Editorial Section Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#DED7C8]">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[0.75rem] text-[#8C2D28] font-medium">
            <span className="font-serif-cn px-1.5 py-0.5 bg-[#8C2D28]/10 border border-[#8C2D28]/25 rounded-[3px] leading-none">
              工序叁
            </span>
            <span>{currentTemplate.traditionalName}</span>
            <span className="text-[#DED7C8]">|</span>
            <span className="text-[#686056]">{currentTemplate.privacyScore}</span>
          </div>
          <h1 className="font-serif-cn text-[clamp(1.375rem,1.1rem+1.1vw,1.875rem)] font-semibold text-[#1C1916] tracking-tight">
            满洲花格调色与裁切工坊
          </h1>
        </div>

        <button
          type="button"
          onClick={onApplyToPreview}
          className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-[0.8125rem] font-medium text-[#FCFBF8] bg-[#8C2D28] rounded-lg hover:bg-[#762420] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_12px_-3px_rgba(140,45,40,0.4)] shrink-0 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#E6C280]" />
          <span>将当前纹样应用至光影预览</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left 5 Cols: Museum Matte Stained-Glass Artwork Stage */}
        <section className="lg:col-span-5 space-y-4">
          <div className="bg-[#EBE5DA]/90 border border-[#DED7C8] shadow-tray-inset rounded-xl p-5 sm:p-7 flex flex-col items-center justify-center relative">
            {/* Top Bar inside Stage: Single vs Multi-Pane Toggle & Active Brush Indicator */}
            <div className="w-full flex items-center justify-between gap-2 mb-4">
              <div className="inline-flex items-center gap-1.5 text-[0.75rem] text-[#1C1916]">
                <span
                  style={{ backgroundColor: activeColorHex }}
                  className="w-3.5 h-3.5 rounded-[3px] border border-[#3A2416]/50 shadow-2xs shrink-0"
                />
                <span className="text-[#686056]">画笔：</span>
                <strong className="font-medium">{activeSwatchMeta.name}</strong>
              </div>

              <div className="inline-flex items-center p-0.5 bg-[#FCFBF8] border border-[#DED7C8] rounded-md text-[0.6875rem]">
                <button
                  type="button"
                  onClick={() => setPreviewMultiPane(false)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-[4px] cursor-pointer ${
                    !showGridMode
                      ? 'bg-[#1C1916] text-[#FCFBF8] font-medium'
                      : 'text-[#686056] hover:text-[#1C1916]'
                  }`}
                >
                  <Square className="w-3 h-3" />
                  <span>单扇精修</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMultiPane(true)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-[4px] cursor-pointer ${
                    showGridMode
                      ? 'bg-[#1C1916] text-[#FCFBF8] font-medium'
                      : 'text-[#686056] hover:text-[#1C1916]'
                  }`}
                >
                  <Grid className="w-3 h-3" />
                  <span>
                    整窗 {paneCols}×{paneRows}
                  </span>
                </button>
              </div>
            </div>

            {/* Stained-Glass Specimen Canvas (Single or Multi-Pane Grid) */}
            {!showGridMode ? (
              <div className="w-full max-w-[235px] sm:max-w-[260px] aspect-[4/5] shadow-[0_14px_32px_-12px_rgba(28,25,22,0.3)] rounded-[3px] overflow-hidden bg-[#FCFBF8] border-2 border-[#3A2416]">
                <ManchurianPatternSvg
                  patternId={patternId}
                  regionColors={regionColors}
                  glassTexture={glassTexture}
                  interactive={true}
                  selectedRegion={selectedRegion}
                  onSelectRegion={handleSvgRegionClick}
                />
              </div>
            ) : (
              <div className="w-full max-w-[265px] space-y-2">
                <div
                  style={{
                    gridTemplateColumns: `repeat(${paneCols}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${paneRows}, minmax(0, 1fr))`,
                  }}
                  className="w-full aspect-[4/5] grid gap-1 p-1.5 bg-[#3A2416] rounded-[4px] shadow-[0_14px_32px_-12px_rgba(28,25,22,0.32)]"
                >
                  {Array.from({ length: paneCols * paneRows }).map((_, idx) => (
                    <div
                      key={idx}
                      className="w-full h-full bg-[#FCFBF8] overflow-hidden"
                    >
                      <ManchurianPatternSvg
                        patternId={patternId}
                        regionColors={regionColors}
                        glassTexture={glassTexture}
                        interactive={true}
                        selectedRegion={selectedRegion}
                        onSelectRegion={handleSvgRegionClick}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between text-[0.6875rem] font-mono-num text-[#686056] px-1">
                  <span>
                    整窗：{widthInput}×{heightInput}cm
                  </span>
                  <span>
                    共 {paneCols * paneRows} 幅（单幅 {cuttingSpecs.singlePaneWidthCm}×{cuttingSpecs.singlePaneHeightCm}cm）
                  </span>
                </div>
              </div>
            )}

            {/* Stage Footer: Selected Region & Undo / Reset Controls */}
            <div className="mt-4 w-full pt-3 border-t border-[#DED7C8] flex items-center justify-between gap-2">
              <span className="text-[0.75rem] text-[#686056]">
                选中区域：<strong className="font-semibold text-[#1C1916]">{selectedRegionMeta.label}</strong>
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUndoColor}
                  disabled={colorHistory.length === 0}
                  aria-label="撤销上一步填色"
                  className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-[0.75rem] rounded-md bg-[#FCFBF8] border border-[#DED7C8] text-[#1C1916] hover:bg-white disabled:opacity-40 cursor-pointer"
                >
                  <Undo2 className="w-3 h-3" />
                  <span>撤销</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPalettePreset('classic-contrast')}
                  aria-label="重置默认配色"
                  className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-[0.75rem] rounded-md bg-[#FCFBF8] border border-[#DED7C8] text-[#686056] hover:text-[#1C1916] hover:bg-white cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>重置</span>
                </button>
              </div>
            </div>
          </div>

          {/* 4 Full-Name Region Selector Cards (No 2-char truncation, inspects region without overwriting) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[0.6875rem] text-[#686056]">
              <span>第一步：选择花窗分区</span>
              <span>点击分区切换目标，再从右侧色板点选彩玻</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {currentTemplate.regions.map((reg) => {
                const isSelected = selectedRegion === reg.id;
                const fillHex = regionColors[reg.id] || '#F2EFE9';
                const swatchName =
                  STAINED_GLASS_COLORS.find((s) => s.hex === fillHex)?.name || '自定色';
                return (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => handleSelectRegionTab(reg.id)}
                    className={`min-h-[48px] p-2 rounded-lg border text-left flex items-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-[#1C1916] text-[#FCFBF8] border-[#1C1916] shadow-xs'
                        : 'bg-[#FCFBF8] border-[#DED7C8] shadow-surface-inset text-[#1C1916] hover:bg-white'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: fillHex }}
                      className="w-4 h-5 rounded-[2px] border border-[#3A2416]/40 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[0.75rem] font-medium truncate">
                        {reg.label}
                      </div>
                      <div
                        className={`text-[0.625rem] truncate ${
                          isSelected ? 'text-[#E6C280]' : 'text-[#686056]'
                        }`}
                      >
                        {swatchName}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Glass Texture Switch */}
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EBE5DA]/90 border border-[#DED7C8] shadow-tray-inset rounded-lg">
            {(
              [
                { id: 'water-ripple', label: '岭南水波纹' },
                { id: 'crystal', label: '清透彩玻' },
                { id: 'frosted-matte', label: '柔光细磨砂' },
              ] as const
            ).map((tex) => (
              <button
                key={tex.id}
                type="button"
                onClick={() => onChangeGlassTexture(tex.id)}
                className={`min-h-[36px] px-2 text-[0.75rem] rounded-md cursor-pointer ${
                  glassTexture === tex.id
                    ? 'bg-[#1C1916] text-[#FCFBF8] font-medium shadow-xs'
                    : 'text-[#686056] hover:text-[#1C1916]'
                }`}
              >
                {tex.label}
              </button>
            ))}
          </div>
        </section>

        {/* Right 7 Cols: Progressive 2-Tab Studio Controls */}
        <div className="lg:col-span-7 bg-[#FCFBF8] border border-[#DED7C8] rounded-xl p-5 sm:p-6 shadow-surface-inset space-y-6">
          {/* Clean Underline Workspace Tabs */}
          <div className="flex items-center justify-between gap-4 border-b border-[#DED7C8]">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setActiveStudioPanel('color')}
                className={`pb-3 text-[0.875rem] font-serif-cn font-semibold transition-colors border-b-2 cursor-pointer ${
                  activeStudioPanel === 'color'
                    ? 'border-[#8C2D28] text-[#1C1916]'
                    : 'border-transparent text-[#686056] hover:text-[#1C1916]'
                }`}
              >
                一、传统纹样与彩玻谱
              </button>
              <button
                type="button"
                onClick={() => setActiveStudioPanel('dimensions')}
                className={`pb-3 text-[0.875rem] font-serif-cn font-semibold transition-colors border-b-2 cursor-pointer ${
                  activeStudioPanel === 'dimensions'
                    ? 'border-[#8C2D28] text-[#1C1916]'
                    : 'border-transparent text-[#686056] hover:text-[#1C1916]'
                }`}
              >
                二、量窗尺寸与分幅裁切
              </button>
            </div>
          </div>

          {activeStudioPanel === 'color' ? (
            <div className="space-y-6">
              {/* 1. 8 Authentic Cantonese Stained-Glass Motifs */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[0.75rem] text-[#686056]">
                  <span>岭南传统花格形制（共 {PATTERN_TEMPLATES.length} 款）</span>
                  <span className="text-[#8C2D28] font-medium">
                    {currentTemplate.privacyScore}
                  </span>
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
                          pushHistoryAndApplyColors({
                            ...tmpl.palettes['classic-contrast'],
                          });
                          if (!hasEditedTitle) {
                            setCustomTitle(`${tmpl.name}（自定彩玻窗贴）`);
                          }
                        }}
                        className={`p-2.5 rounded-lg border flex flex-col items-center gap-1.5 cursor-pointer ${
                          active
                            ? 'bg-[#1C1916] text-[#FCFBF8] border-[#1C1916] shadow-sm'
                            : 'bg-[#F5F2EB]/65 border-[#DED7C8] text-[#1C1916] hover:bg-[#F5F2EB]'
                        }`}
                      >
                        <div className="w-10 h-12 rounded-[2px] overflow-hidden border border-[#3A2416]/75 shrink-0 bg-[#FCFBF8]">
                          <ManchurianPatternSvg
                            patternId={tmpl.id}
                            regionColors={tmpl.palettes['classic-contrast']}
                            glassTexture={glassTexture}
                          />
                        </div>
                        <span className="text-[0.75rem] font-medium leading-tight whitespace-nowrap">
                          {tmpl.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Historical Origin Note Box */}
                <div className="p-3 rounded-lg bg-[#F5F2EB] border border-[#DED7C8] space-y-1">
                  <div className="text-[0.75rem] font-serif-cn font-semibold text-[#1C1916]">
                    {currentTemplate.traditionalName}
                  </div>
                  <p className="text-[0.75rem] text-[#686056] leading-relaxed">
                    {currentTemplate.originNote}
                  </p>
                </div>
              </div>

              {/* 2. Stained-Glass Palette with Cantonese Craft Annotation */}
              <div className="space-y-4 pt-5 border-t border-[#DED7C8]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[0.75rem] text-[#686056]">
                    第二步：为「<strong className="text-[#1C1916]">{selectedRegionMeta.label}</strong>」挑选彩玻色片
                  </div>
                  <div className="flex items-center gap-1.5 text-[0.75rem]">
                    <span className="text-[#686056]">一键套用：</span>
                    <button
                      type="button"
                      onClick={() => handleApplyPalettePreset('classic-contrast')}
                      className="px-2 py-0.5 rounded-[4px] bg-[#F5F2EB] border border-[#DED7C8] text-[#1C1916] hover:bg-[#EBE5DA] cursor-pointer"
                    >
                      西关撞色
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPalettePreset('modern-muted')}
                      className="px-2 py-0.5 rounded-[4px] bg-[#F5F2EB] border border-[#DED7C8] text-[#1C1916] hover:bg-[#EBE5DA] cursor-pointer"
                    >
                      现代低饱和
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPalettePreset('frosted-clear')}
                      className="px-2 py-0.5 rounded-[4px] bg-[#F5F2EB] border border-[#DED7C8] text-[#1C1916] hover:bg-[#EBE5DA] cursor-pointer"
                    >
                      磨砂留白
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-2.5 py-1">
                  {STAINED_GLASS_COLORS.map((swatch) => {
                    const isCurrentColor = activeColorHex === swatch.hex;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        aria-label={`选择彩玻颜色 ${swatch.name}`}
                        onClick={() => handleSelectColorSwatch(swatch.hex)}
                        className={`p-2 rounded-lg border flex flex-col items-center gap-1.5 cursor-pointer ${
                          isCurrentColor
                            ? 'bg-[#1C1916] text-[#FCFBF8] border-[#1C1916] shadow-xs'
                            : 'bg-[#F5F2EB]/60 border-[#DED7C8] text-[#1C1916] hover:bg-[#F5F2EB]'
                        }`}
                      >
                        <span
                          style={{
                            backgroundColor: swatch.hex,
                            boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.45)',
                          }}
                          className="w-7 h-7 rounded-[4px] border border-[#3A2416]/35"
                        />
                        <span className="text-[0.6875rem] font-medium truncate w-full text-center">
                          {swatch.name.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Swatch Craft Note (Restored cantoneseNote from yiyuLogic) */}
                <div className="p-3 rounded-lg bg-[#F5F2EB] border border-[#DED7C8] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      style={{ backgroundColor: activeSwatchMeta.hex }}
                      className="w-5 h-6 rounded-[3px] border border-[#3A2416]/45 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[0.75rem] font-semibold text-[#1C1916]">
                        {activeSwatchMeta.name}
                      </div>
                      <div className="text-[0.6875rem] text-[#686056] truncate">
                        {activeSwatchMeta.cantoneseNote}
                      </div>
                    </div>
                  </div>
                  <span className="text-[0.75rem] font-mono-num font-medium text-[#8C2D28] shrink-0">
                    透光率 {Math.round(activeSwatchMeta.transmittance * 100)}%
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <p className="text-[0.75rem] text-[#686056]">
                输入实测窗户玻璃净宽高与分格行列，系统将自动预留 2mm 木棂接缝公差，并在左侧同步展示整窗多幅拼合效果。
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label
                    htmlFor="diy-window-width"
                    className="block text-[0.75rem] font-medium text-[#1C1916] mb-1.5"
                  >
                    整窗总宽 (cm)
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
                    className="w-full min-h-[42px] px-3 py-2 text-[0.875rem] font-mono-num bg-[#F5F2EB] border border-[#DED7C8] shadow-input-inset rounded-lg focus:outline-none focus:border-[#8C2D28]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="diy-window-height"
                    className="block text-[0.75rem] font-medium text-[#1C1916] mb-1.5"
                  >
                    整窗总高 (cm)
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
                    className="w-full min-h-[42px] px-3 py-2 text-[0.875rem] font-mono-num bg-[#F5F2EB] border border-[#DED7C8] shadow-input-inset rounded-lg focus:outline-none focus:border-[#8C2D28]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="diy-pane-cols"
                    className="block text-[0.75rem] font-medium text-[#1C1916] mb-1.5"
                  >
                    横向分列
                  </label>
                  <select
                    id="diy-pane-cols"
                    value={paneCols}
                    onChange={(e) => setPaneCols(Number(e.target.value))}
                    className="w-full min-h-[42px] px-2.5 py-2 text-[0.8125rem] font-medium bg-[#F5F2EB] border border-[#DED7C8] shadow-input-inset rounded-lg focus:outline-none focus:border-[#8C2D28]"
                  >
                    <option value={1}>1 列</option>
                    <option value={2}>2 列</option>
                    <option value={3}>3 列</option>
                    <option value={4}>4 列</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="diy-pane-rows"
                    className="block text-[0.75rem] font-medium text-[#1C1916] mb-1.5"
                  >
                    纵向分行
                  </label>
                  <select
                    id="diy-pane-rows"
                    value={paneRows}
                    onChange={(e) => setPaneRows(Number(e.target.value))}
                    className="w-full min-h-[42px] px-2.5 py-2 text-[0.8125rem] font-medium bg-[#F5F2EB] border border-[#DED7C8] shadow-input-inset rounded-lg focus:outline-none focus:border-[#8C2D28]"
                  >
                    <option value={1}>1 行</option>
                    <option value={2}>2 行</option>
                    <option value={3}>3 行</option>
                  </select>
                </div>
              </div>

              {!cuttingSpecs.isValid ? (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-[#8C2D28]/10 border border-[#8C2D28]/30 text-[0.75rem] text-[#8C2D28]"
                >
                  {cuttingSpecs.errorMessage}
                </div>
              ) : (
                <dl className="grid grid-cols-2 sm:grid-cols-4 bg-[#F5F2EB] border border-[#DED7C8] rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-[#DED7C8]">
                  <div className="p-3">
                    <dt className="text-[0.6875rem] text-[#686056]">单幅静电膜裁切</dt>
                    <dd className="text-[0.875rem] font-mono-num font-semibold text-[#1C1916] mt-1">
                      {cuttingSpecs.singlePaneWidthCm}×{cuttingSpecs.singlePaneHeightCm}cm
                    </dd>
                  </div>
                  <div className="p-3">
                    <dt className="text-[0.6875rem] text-[#686056]">建议膜卷幅宽</dt>
                    <dd className="text-[0.875rem] font-mono-num font-semibold text-[#1C1916] mt-1">
                      {cuttingSpecs.recommendedRollWidthCm}cm 卷材
                    </dd>
                  </div>
                  <div className="p-3">
                    <dt className="text-[0.6875rem] text-[#686056]">整窗总面积</dt>
                    <dd className="text-[0.875rem] font-mono-num font-semibold text-[#1C1916] mt-1">
                      {cuttingSpecs.totalAreaSqM.toFixed(2)} ㎡
                    </dd>
                  </div>
                  <div className="p-3">
                    <dt className="text-[0.6875rem] text-[#686056]">定制静电膜预估</dt>
                    <dd className="text-[0.875rem] font-mono-num font-semibold text-[#8C2D28] mt-1">
                      ¥{cuttingSpecs.estimatedFilmCost}
                    </dd>
                  </div>
                </dl>
              )}

              <div className="space-y-3 pt-2">
                <div>
                  <label
                    htmlFor="diy-work-title"
                    className="block text-[0.75rem] font-medium text-[#1C1916] mb-1.5"
                  >
                    定制作品名称（用于收入方案藏珍）
                  </label>
                  <input
                    id="diy-work-title"
                    type="text"
                    aria-label="DIY 纹样作品名称"
                    value={customTitle}
                    onChange={(e) => {
                      setHasEditedTitle(true);
                      setCustomTitle(e.target.value);
                    }}
                    placeholder="输入定制作品名称"
                    className="w-full min-h-[42px] px-3.5 py-2 text-[0.8125rem] bg-[#F5F2EB] border border-[#DED7C8] shadow-input-inset rounded-lg focus:outline-none focus:border-[#8C2D28]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleCopySpecs}
                    disabled={!cuttingSpecs.isValid}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-[0.8125rem] font-medium text-[#1C1916] bg-[#F5F2EB] border border-[#DED7C8] rounded-lg hover:bg-[#EBE5DA] disabled:opacity-40 cursor-pointer"
                  >
                    {copiedSpecs ? (
                      <>
                        <Check className="w-4 h-4 text-[#2B6B4F]" />
                        <span>已复制裁切参数</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-[#8C2D28]" />
                        <span>复制裁切参数</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveDiy}
                    disabled={!cuttingSpecs.isValid}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[0.8125rem] font-medium text-[#FCFBF8] bg-[#1C1916] hover:bg-[#2F2B26] disabled:opacity-40 rounded-lg cursor-pointer"
                  >
                    {savedToast ? (
                      <>
                        <Check className="w-4 h-4 text-[#E6C280]" />
                        <span>已入方案藏珍</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-4 h-4 text-[#E6C280]" />
                        <span>收入方案藏珍</span>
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
