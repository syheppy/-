import React, { useEffect, useState } from 'react';
import {
  Copy,
  Check,
  BookmarkPlus,
  RotateCcw,
  Undo2,
  Grid,
  Square,
} from 'lucide-react';
import { BlueprintCuttingDiagram } from './ui/AtelierPrimitives';
import {
  ColorStyle,
  GlassTexture,
  PATTERN_TEMPLATES,
  PatternId,
  STAINED_GLASS_COLORS,
  calculateDIYCuttingSpecs,
} from '../utils/yiyuLogic';
import { REAL_WINDOW_ASSETS } from '../utils/realWindows';
import { RealManchurianWindowLayer } from './RealManchurianWindowLayer';

interface PatternDiyWorkshopProps {
  patternId: PatternId;
  onChangePatternId: (id: PatternId) => void;
  glassTexture: GlassTexture;
  onChangeGlassTexture: (tex: GlassTexture) => void;
  regionColors: Record<string, string>;
  onChangeRegionColors: (colors: Record<string, string>) => void;
  useCustomColors: boolean;
  onChangeUseCustomColors: (custom: boolean) => void;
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
  useCustomColors,
  onChangeUseCustomColors,
  dimensionsCm,
  onChangeDimensionsCm,
  onApplyToPreview,
  onSaveDiyWork,
}) => {
  const [activeStudioPanel, setActiveStudioPanel] = useState<'pattern' | 'color' | 'dimensions'>('color');
  const [selectedRegion, setSelectedRegion] = useState<string>('center');
  const [flashRegion, setFlashRegion] = useState<string | null>(null);
  const [activeColorHex, setActiveColorHex] = useState<string>(
    regionColors.center || '#B8332A'
  );
  const [activeTonePreset, setActiveTonePreset] = useState<ColorStyle>('classic-contrast');
  const [colorHistory, setColorHistory] = useState<
    { colors: Record<string, string>; custom: boolean }[]
  >([]);
  const [stageLayout, setStageLayout] = useState<'single' | 'grid'>('single');

  const [paneCols, setPaneCols] = useState<number>(2);
  const [paneRows, setPaneRows] = useState<number>(2);
  const [widthInput, setWidthInput] = useState<string>(String(dimensionsCm.width));
  const [heightInput, setHeightInput] = useState<string>(String(dimensionsCm.height));
  const [customTitle, setCustomTitle] = useState<string>('十字海棠 · 定制彩窗');
  const [hasEditedTitle, setHasEditedTitle] = useState<boolean>(false);
  const [copiedSpecs, setCopiedSpecs] = useState<boolean>(false);
  const [savedToast, setSavedToast] = useState<boolean>(false);

  useEffect(() => {
    if (!flashRegion) return;
    const t = setTimeout(() => setFlashRegion(null), 650);
    return () => clearTimeout(t);
  }, [flashRegion]);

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

  const pushHistoryAndApplyColors = (
    nextColors: Record<string, string>,
    nextCustom: boolean
  ) => {
    setColorHistory((prev) => [
      ...prev.slice(-14),
      { colors: { ...regionColors }, custom: useCustomColors },
    ]);
    onChangeUseCustomColors(nextCustom);
    onChangeRegionColors(nextColors);
  };

  const handleUndoColor = () => {
    if (colorHistory.length === 0) return;
    const previous = colorHistory[colorHistory.length - 1];
    setColorHistory((prev) => prev.slice(0, -1));
    onChangeUseCustomColors(previous.custom);
    onChangeRegionColors(previous.colors);
  };

  // Direct click on any real stained-glass pane in the photographed window
  const handleRealPaneClick = (regionId: 'center' | 'petal' | 'corner' | 'border') => {
    setSelectedRegion(regionId);
    setFlashRegion(regionId);
    pushHistoryAndApplyColors(
      {
        ...regionColors,
        [regionId]: activeColorHex,
      },
      true
    );
  };

  const handleSelectRegionTab = (regionId: string) => {
    setSelectedRegion(regionId);
    setFlashRegion(regionId);
    if (regionColors[regionId]) {
      setActiveColorHex(regionColors[regionId]);
    }
  };

  const handleSelectColorSwatch = (hex: string) => {
    setActiveColorHex(hex);
    setFlashRegion(selectedRegion);
    pushHistoryAndApplyColors(
      {
        ...regionColors,
        [selectedRegion]: hex,
      },
      true
    );
  };

  const handleApplyPalettePreset = (presetKey: ColorStyle) => {
    setActiveTonePreset(presetKey);
    const next = { ...currentTemplate.palettes[presetKey] };
    pushHistoryAndApplyColors(next, true);
    if (next[selectedRegion]) {
      setActiveColorHex(next[selectedRegion]);
    }
  };

  const handleResetToOriginalMuseum = () => {
    const next = { ...currentTemplate.palettes['classic-contrast'] };
    pushHistoryAndApplyColors(next, false);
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

  const effectiveStageLayout =
    activeStudioPanel === 'dimensions' ? 'grid' : stageLayout;
  const realWindowAsset = REAL_WINDOW_ASSETS[patternId];

  // Soft sunlit architectural daylight backdrop behind the translucent specimen on the darkroom light-table
  const backlitBackdropStyle: React.CSSProperties = {
    background:
      'radial-gradient(var(--in-oklab) ellipse 95% 85% at 50% 24%, #FFFDF7 0%, #EFE8DA 58%, #CFC7B8 100%)',
  };

  return (
    <div className="space-y-3">
      <h1 className="sr-only">纹样工坊</h1>

      {/* TOP HALF: Compact Backlit Window Lightbox (Fits Together with Tools on 390x844!) */}
      <div className="studio-panel rounded-2xl p-3 flex flex-col items-center">
        <div className="w-full flex items-center justify-between gap-2 mb-2.5">
          <div className="inline-flex items-center p-0.5 studio-tray rounded-lg text-[0.6875rem]">
            <button
              type="button"
              onClick={() => onChangeUseCustomColors(false)}
              className={`px-2 py-1 rounded-md cursor-pointer ${
                !useCustomColors
                  ? 'bg-[#2B2621] text-[#F3ECE0] border border-[#CFA962]/35 font-medium'
                  : 'text-[#8E8579]'
              }`}
            >
              原色
            </button>
            <button
              type="button"
              onClick={() => onChangeUseCustomColors(true)}
              className={`px-2 py-1 rounded-md cursor-pointer ${
                useCustomColors
                  ? 'btn-lacquer text-[#F3ECE0] font-medium'
                  : 'text-[#8E8579]'
              }`}
            >
              调色
            </button>
          </div>

          <span className="text-[0.6875rem] text-[#9D9386] truncate">
            {currentTemplate.name} · {realWindowAsset.origin.split('·')[0]?.trim()}
          </span>

          <div className="inline-flex items-center p-0.5 studio-tray rounded-lg text-[0.6875rem]">
            <button
              type="button"
              onClick={() => setStageLayout('single')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md cursor-pointer ${
                effectiveStageLayout === 'single'
                  ? 'bg-[#2B2621] text-[#CFA962] border border-[#CFA962]/35 font-medium'
                  : 'text-[#8E8579]'
              }`}
            >
              <Square className="w-3 h-3" />
              <span>单</span>
            </button>
            <button
              type="button"
              onClick={() => setStageLayout('grid')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md cursor-pointer ${
                effectiveStageLayout === 'grid'
                  ? 'bg-[#2B2621] text-[#CFA962] border border-[#CFA962]/35 font-medium'
                  : 'text-[#8E8579]'
              }`}
            >
              <Grid className="w-3 h-3" />
              <span>
                {paneCols}×{paneRows}
              </span>
            </button>
          </div>
        </div>

        {/* Window Specimen + Vertical Pigment Strip */}
        {effectiveStageLayout === 'single' ? (
          <div className="flex items-center justify-center gap-3.5 py-0.5">
            <div
              key={`${patternId}-${glassTexture}`}
              style={{
                ...backlitBackdropStyle,
                aspectRatio: realWindowAsset.naturalAspect,
              }}
              className="relative isolate h-[196px] w-auto max-w-[200px] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.85)] rounded-[3px] overflow-hidden border border-[#F3ECE0]/22"
            >
              <RealManchurianWindowLayer
                patternId={patternId}
                glassTexture={glassTexture}
                regionColors={regionColors}
                useCustomColors={useCustomColors}
                mode="specimen"
                highlightRegion={flashRegion}
                interactive={true}
                onSelectRegion={handleRealPaneClick}
              />
            </div>

            {/* Compact Vertical Chinese Pigment Tag (Visible Right Next to Window on Mobile!) */}
            <div className="flex flex-col items-center justify-between py-2.5 px-2 rounded-xl bg-[#100E0C]/85 border border-[#F3ECE0]/10 h-[196px] w-[44px] shrink-0">
              <span
                style={{ backgroundColor: activeSwatchMeta.hex }}
                className="w-4 h-4 rounded-[3px] glass-chip border border-white/25"
              />
              <div className="writing-vertical-rl font-serif-cn text-[0.75rem] font-semibold tracking-[0.16em] text-[#F3ECE0]">
                {activeSwatchMeta.name}
              </div>
              <span className="font-mono-num text-[0.625rem] text-[#CFA962]">
                {Math.round(activeSwatchMeta.transmittance * 100)}%
              </span>
            </div>
          </div>
        ) : (
          <div className="w-[168px] py-0.5">
            <div
              style={{
                gridTemplateColumns: `repeat(${paneCols}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${paneRows}, minmax(0, 1fr))`,
              }}
              className="w-full aspect-[4/5] grid gap-1 p-1 bg-[#2A1A10] border border-[#F3ECE0]/15 rounded-md"
            >
              {Array.from({ length: paneCols * paneRows }).map((_, idx) => (
                <div
                  key={idx}
                  style={backlitBackdropStyle}
                  className="w-full h-full overflow-hidden isolate"
                >
                  <RealManchurianWindowLayer
                    patternId={patternId}
                    glassTexture={glassTexture}
                    regionColors={regionColors}
                    useCustomColors={useCustomColors}
                    mode="specimen"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Compact Status & Undo/Reset Row */}
        <div className="mt-2.5 w-full pt-2 border-t border-[#F3ECE0]/[0.07] flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-[0.75rem] text-[#F3ECE0] min-w-0">
            <span
              style={{ backgroundColor: regionColors[selectedRegion] || activeColorHex }}
              className="w-3 h-3 rounded-[2px] glass-chip border border-white/25 shrink-0"
            />
            <span className="truncate">{selectedRegionMeta.label}</span>
            <span className="text-[0.6875rem] text-[#787065]">（点击窗格可直涂）</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleUndoColor}
              disabled={colorHistory.length === 0}
              aria-label="撤销"
              className="min-h-[26px] inline-flex items-center gap-1 px-2 text-[0.6875rem] rounded-md bg-[#12100E] border border-[#F3ECE0]/10 text-[#F3ECE0] disabled:opacity-35 cursor-pointer"
            >
              <Undo2 className="w-3 h-3" />
              <span>撤销</span>
            </button>
            <button
              type="button"
              onClick={handleResetToOriginalMuseum}
              aria-label="重置"
              className="min-h-[26px] inline-flex items-center gap-1 px-2 text-[0.6875rem] rounded-md bg-[#12100E] border border-[#F3ECE0]/10 text-[#9D9386] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>原色</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Full-Readable Region Chips (2x2 or Compact 4-Col Zero-Truncation!) */}
      <div className="grid grid-cols-4 gap-1.5">
        {currentTemplate.regions.map((reg) => {
          const isSelected = selectedRegion === reg.id;
          const fillHex = regionColors[reg.id] || '#F2EFE9';
          const shortName = reg.label.replace(/^外围|^中心|^四方|^折角|^拱心|^扇辐|^拱肩|^外框/, '').slice(0, 3) || reg.label.slice(0, 3);
          return (
            <button
              key={reg.id}
              type="button"
              onClick={() => handleSelectRegionTab(reg.id)}
              title={reg.label}
              className={`min-h-[34px] px-1.5 py-1 rounded-xl border flex items-center justify-center gap-1 text-[0.6875rem] cursor-pointer ${
                isSelected
                  ? 'bg-[#2B2621] text-[#F3ECE0] border-[#CFA962]/55 font-medium'
                  : 'bg-[#181512] border-[#F3ECE0]/[0.08] text-[#A99F91]'
              }`}
            >
              <span
                style={{ backgroundColor: fillHex }}
                className="w-2.5 h-3 rounded-[2px] glass-chip border border-white/25 shrink-0"
              />
              <span className="whitespace-nowrap">{shortName}</span>
            </button>
          );
        })}
      </div>

      {/* BOTTOM HALF: 3-Tab Native Mobile Tool Sheet (调色 / 纹样 / 裁切) */}
      <div className="studio-panel rounded-2xl p-3.5 space-y-3.5">
        <div className="grid grid-cols-3 border-b border-[#F3ECE0]/[0.08] pb-2">
          {(
            [
              { id: 'color', label: '琉璃调色' },
              { id: 'pattern', label: '8款古窗' },
              { id: 'dimensions', label: '尺寸裁切' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveStudioPanel(t.id)}
              className={`pb-1.5 text-[0.8125rem] font-serif-cn font-semibold border-b-2 text-center cursor-pointer ${
                activeStudioPanel === t.id
                  ? 'border-[#CFA962] text-[#F3ECE0]'
                  : 'border-transparent text-[#8E8579]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeStudioPanel === 'pattern' && (
          <div className="grid grid-cols-4 gap-2">
            {PATTERN_TEMPLATES.map((tmpl) => {
              const active = tmpl.id === patternId;
              return (
                <button
                  key={tmpl.id}
                  type="button"
                  onClick={() => {
                    onChangePatternId(tmpl.id);
                    pushHistoryAndApplyColors(
                      { ...tmpl.palettes[activeTonePreset] },
                      useCustomColors
                    );
                    if (!hasEditedTitle) {
                      setCustomTitle(`${tmpl.name} · 定制彩窗`);
                    }
                  }}
                  className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 cursor-pointer ${
                    active
                      ? 'bg-[#2B2621] text-[#F3ECE0] border-[#CFA962]/55'
                      : 'bg-[#13110F] border-[#F3ECE0]/[0.07] text-[#A99F91]'
                  }`}
                >
                  <div className="w-10 h-12 rounded-[2px] overflow-hidden border border-[#F3ECE0]/15 bg-[#0B0908]">
                    <img
                      src={REAL_WINDOW_ASSETS[tmpl.id].src}
                      alt={tmpl.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[0.6875rem] font-medium truncate w-full text-center">
                    {tmpl.name.replace(/纹$/, '')}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {activeStudioPanel === 'color' && (
          <div className="space-y-3">
            {/* Palette Presets + Glass Texture */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-0.5 studio-tray rounded-lg text-[0.6875rem] text-[#8E8579]">
                {(
                  [
                    { id: 'classic-contrast', label: '撞色' },
                    { id: 'modern-muted', label: '低饱和' },
                    { id: 'frosted-clear', label: '磨砂' },
                  ] as const
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPalettePreset(preset.id)}
                    className={`px-2 py-0.5 rounded-md cursor-pointer ${
                      useCustomColors && activeTonePreset === preset.id
                        ? 'bg-[#2B2621] text-[#CFA962] font-medium'
                        : ''
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 p-0.5 studio-tray rounded-lg text-[0.6875rem] text-[#8E8579]">
                {(
                  [
                    { id: 'water-ripple', label: '水波' },
                    { id: 'crystal', label: '清透' },
                    { id: 'frosted-matte', label: '磨砂' },
                  ] as const
                ).map((tex) => (
                  <button
                    key={tex.id}
                    type="button"
                    onClick={() => onChangeGlassTexture(tex.id)}
                    className={`px-2 py-0.5 rounded-md cursor-pointer ${
                      glassTexture === tex.id
                        ? 'bg-[#2B2621] text-[#F3ECE0] font-medium'
                        : ''
                    }`}
                  >
                    {tex.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 10 Translucent Stained-Glass Swatches (5x2 — Fits Cleanly on Screen!) */}
            <div className="grid grid-cols-5 gap-1.5">
              {STAINED_GLASS_COLORS.map((swatch) => {
                const isCurrentColor =
                  useCustomColors && regionColors[selectedRegion] === swatch.hex;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    aria-label={`选择 ${swatch.name}`}
                    onClick={() => handleSelectColorSwatch(swatch.hex)}
                    className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 cursor-pointer ${
                      isCurrentColor
                        ? 'bg-[#2B2621] text-[#F3ECE0] border-[#CFA962]/65'
                        : 'bg-[#13110F] border-[#F3ECE0]/[0.07] text-[#A99F91]'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: swatch.hex }}
                      className="w-7 h-7 rounded-md glass-chip border border-white/20"
                    />
                    <span className="text-[0.625rem] truncate w-full text-center">
                      {swatch.name.replace(
                        /^广式|^岭南|^西洋|^泮塘|^藕荷|^汝窑|^浅焙|^暮云|^荔湾|^冰裂/,
                        ''
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeStudioPanel === 'dimensions' && (
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-2">
              <div>
                <label htmlFor="diy-window-width" className="block text-[0.6875rem] text-[#9D9386] mb-1">
                  宽(cm)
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
                  className="w-full min-h-[36px] px-2 text-[0.8125rem] font-mono-num text-[#F3ECE0] studio-tray rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="diy-window-height" className="block text-[0.6875rem] text-[#9D9386] mb-1">
                  高(cm)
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
                  className="w-full min-h-[36px] px-2 text-[0.8125rem] font-mono-num text-[#F3ECE0] studio-tray rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="diy-pane-cols" className="block text-[0.6875rem] text-[#9D9386] mb-1">
                  分列
                </label>
                <select
                  id="diy-pane-cols"
                  value={paneCols}
                  onChange={(e) => setPaneCols(Number(e.target.value))}
                  className="w-full min-h-[36px] px-1.5 text-[0.75rem] text-[#F3ECE0] bg-[#100E0C] border border-[#F3ECE0]/10 rounded-lg"
                >
                  <option value={1}>1列</option>
                  <option value={2}>2列</option>
                  <option value={3}>3列</option>
                  <option value={4}>4列</option>
                </select>
              </div>
              <div>
                <label htmlFor="diy-pane-rows" className="block text-[0.6875rem] text-[#9D9386] mb-1">
                  分行
                </label>
                <select
                  id="diy-pane-rows"
                  value={paneRows}
                  onChange={(e) => setPaneRows(Number(e.target.value))}
                  className="w-full min-h-[36px] px-1.5 text-[0.75rem] text-[#F3ECE0] bg-[#100E0C] border border-[#F3ECE0]/10 rounded-lg"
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
                className="p-2.5 rounded-lg bg-[#B83830]/15 border border-[#B83830]/40 text-[0.75rem] text-[#F3A8A2]"
              >
                {cuttingSpecs.errorMessage}
              </div>
            ) : (
              <BlueprintCuttingDiagram
                widthCm={cuttingSpecs.widthCm}
                heightCm={cuttingSpecs.heightCm}
                paneCols={cuttingSpecs.paneCols}
                paneRows={cuttingSpecs.paneRows}
                singlePaneWidthCm={cuttingSpecs.singlePaneWidthCm}
                singlePaneHeightCm={cuttingSpecs.singlePaneHeightCm}
                accentHex={activeSwatchMeta.hex}
              />
            )}

            <div className="space-y-2">
              <input
                id="diy-work-title"
                type="text"
                aria-label="作品名称"
                value={customTitle}
                onChange={(e) => {
                  setHasEditedTitle(true);
                  setCustomTitle(e.target.value);
                }}
                placeholder="作品名称"
                className="w-full min-h-[36px] px-3 text-[0.75rem] text-[#F3ECE0] studio-tray rounded-lg"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopySpecs}
                  disabled={!cuttingSpecs.isValid}
                  className="min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 text-[0.75rem] font-medium text-[#F3ECE0] bg-[#141210] border border-[#F3ECE0]/12 rounded-xl disabled:opacity-40 cursor-pointer"
                >
                  {copiedSpecs ? <Check className="w-3.5 h-3.5 text-[#3F9E74]" /> : <Copy className="w-3.5 h-3.5 text-[#CFA962]" />}
                  <span>{copiedSpecs ? '已复制' : '复制参数'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveDiy}
                  disabled={!cuttingSpecs.isValid}
                  className="min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 text-[0.75rem] font-medium text-[#F3ECE0] btn-lacquer disabled:opacity-40 rounded-xl cursor-pointer"
                >
                  {savedToast ? <Check className="w-3.5 h-3.5 text-[#F2D59B]" /> : <BookmarkPlus className="w-3.5 h-3.5 text-[#F2D59B]" />}
                  <span>{savedToast ? '已收藏' : '收藏作品'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
