import React, { useEffect, useState } from 'react';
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
  const [activeStudioPanel, setActiveStudioPanel] = useState<'color' | 'dimensions'>('color');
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

  // Soft sunlit architectural daylight backdrop behind the translucent specimen
  const backlitBackdropStyle: React.CSSProperties = {
    background:
      'radial-gradient(var(--in-oklab) ellipse 95% 85% at 50% 24%, #FFFDF8 0%, #EFE9DC 56%, #CFD7CB 100%)',
  };

  return (
    <div className="space-y-6">
      <h1 className="sr-only">纹样工坊</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left 5 Cols: Real Interactive Cantonese Window Lightbox */}
        <section className="lg:col-span-5 space-y-4">
          <div className="bg-[#EBE5DA]/85 border border-[#DED7C8] shadow-tray-inset rounded-xl p-5 sm:p-6 flex flex-col items-center justify-center">
            <div className="w-full flex items-center justify-between gap-2 mb-4">
              {/* Original vs Custom Color Live Toggle */}
              <div className="inline-flex items-center p-0.5 bg-[#FCFBF8] border border-[#DED7C8] rounded-md text-[0.6875rem] shrink-0">
                <button
                  type="button"
                  onClick={() => onChangeUseCustomColors(false)}
                  className={`px-2 py-1 rounded-[4px] cursor-pointer ${
                    !useCustomColors
                      ? 'bg-[#1C1916] text-[#FCFBF8] font-medium'
                      : 'text-[#686056] hover:text-[#1C1916]'
                  }`}
                >
                  古窗原色
                </button>
                <button
                  type="button"
                  onClick={() => onChangeUseCustomColors(true)}
                  className={`px-2 py-1 rounded-[4px] cursor-pointer ${
                    useCustomColors
                      ? 'bg-[#8C2D28] text-[#FCFBF8] font-medium'
                      : 'text-[#686056] hover:text-[#1C1916]'
                  }`}
                >
                  自定调色
                </button>
              </div>

              {/* Single vs Tiled Grid Layout Toggle */}
              <div className="inline-flex items-center p-0.5 bg-[#FCFBF8] border border-[#DED7C8] rounded-md text-[0.6875rem] shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setActiveStudioPanel('color');
                    setStageLayout('single');
                  }}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-[4px] cursor-pointer ${
                    effectiveStageLayout === 'single'
                      ? 'bg-[#1C1916] text-[#FCFBF8] font-medium'
                      : 'text-[#686056]'
                  }`}
                >
                  <Square className="w-3 h-3" />
                  <span>单扇</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStageLayout('grid')}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-[4px] cursor-pointer ${
                    effectiveStageLayout === 'grid'
                      ? 'bg-[#1C1916] text-[#FCFBF8] font-medium'
                      : 'text-[#686056]'
                  }`}
                >
                  <Grid className="w-3 h-3" />
                  <span>
                    {paneCols}×{paneRows}
                  </span>
                </button>
              </div>
            </div>

            {effectiveStageLayout === 'single' ? (
              <div className="w-full max-w-[260px] space-y-2 flex flex-col items-center">
                <div
                  key={`${patternId}-${glassTexture}`}
                  style={{
                    ...backlitBackdropStyle,
                    aspectRatio: realWindowAsset.naturalAspect,
                  }}
                  className="relative isolate h-[330px] w-auto max-w-full shadow-[0_16px_34px_-12px_rgba(28,25,22,0.34)] rounded-[3px] overflow-hidden border-2 border-[#3A2416] optical-crossfade"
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
                  {/* Soft Daylight Glass Specular Glaze */}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 46%, rgba(255,250,240,0.08) 100%)',
                      mixBlendMode: 'soft-light',
                    }}
                  />
                </div>
                <div className="text-center text-[0.6875rem] text-[#686056] truncate">
                  {realWindowAsset.origin}
                </div>
              </div>
            ) : (
              <div className="w-full max-w-[268px] space-y-2">
                <div
                  style={{
                    gridTemplateColumns: `repeat(${paneCols}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${paneRows}, minmax(0, 1fr))`,
                  }}
                  className="w-full aspect-[4/5] grid gap-1 p-1.5 bg-[#3A2416] rounded-[4px] shadow-[0_16px_34px_-12px_rgba(28,25,22,0.34)]"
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
                <div className="text-center text-[0.6875rem] font-mono-num text-[#686056]">
                  {widthInput}×{heightInput}cm · {paneCols * paneRows} 幅
                </div>
              </div>
            )}

            <div className="mt-4 w-full pt-3 border-t border-[#DED7C8] flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-[#1C1916] min-w-0">
                <span
                  style={{ backgroundColor: regionColors[selectedRegion] || activeColorHex }}
                  className="w-3 h-3 rounded-[2px] border border-[#3A2416]/45 shrink-0"
                />
                <span className="truncate">{selectedRegionMeta.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUndoColor}
                  disabled={colorHistory.length === 0}
                  aria-label="撤销"
                  className="min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 text-[0.75rem] rounded-md bg-[#FCFBF8] border border-[#DED7C8] text-[#1C1916] hover:bg-white disabled:opacity-40 cursor-pointer"
                >
                  <Undo2 className="w-3 h-3" />
                  <span>撤销</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetToOriginalMuseum}
                  aria-label="重置"
                  className="min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 text-[0.75rem] rounded-md bg-[#FCFBF8] border border-[#DED7C8] text-[#686056] hover:text-[#1C1916] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>原色</span>
                </button>
              </div>
            </div>
          </div>

          {/* 4 Interactive Region Chips — Click highlights & targets that exact zone on the real window */}
          <div className="grid grid-cols-4 gap-1.5">
            {currentTemplate.regions.map((reg) => {
              const isSelected = selectedRegion === reg.id;
              const fillHex = regionColors[reg.id] || '#F2EFE9';
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => handleSelectRegionTab(reg.id)}
                  className={`min-h-[38px] px-2 py-1.5 rounded-lg border flex items-center justify-center gap-1.5 text-[0.75rem] cursor-pointer ${
                    isSelected
                      ? 'bg-[#1C1916] text-[#FCFBF8] border-[#1C1916] font-medium'
                      : 'bg-[#FCFBF8] border-[#DED7C8] text-[#1C1916] hover:bg-white'
                  }`}
                >
                  <span
                    style={{ backgroundColor: fillHex }}
                    className="w-3 h-3.5 rounded-[2px] border border-[#3A2416]/40 shrink-0"
                  />
                  <span className="truncate">{reg.label}</span>
                </button>
              );
            })}
          </div>

          {/* Glass Texture Switch */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#EBE5DA]/90 border border-[#DED7C8] shadow-tray-inset rounded-lg">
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
                className={`min-h-[34px] px-2 text-[0.75rem] rounded-md cursor-pointer ${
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

        {/* Right 7 Cols: Unboxed Editorial Controls (Task P1-2) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-[#DED7C8]">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setActiveStudioPanel('color')}
                className={`pb-3 text-[0.875rem] font-serif-cn font-semibold border-b-2 cursor-pointer ${
                  activeStudioPanel === 'color'
                    ? 'border-[#8C2D28] text-[#1C1916]'
                    : 'border-transparent text-[#686056] hover:text-[#1C1916]'
                }`}
              >
                纹样配色
              </button>
              <button
                type="button"
                onClick={() => setActiveStudioPanel('dimensions')}
                className={`pb-3 text-[0.875rem] font-serif-cn font-semibold border-b-2 cursor-pointer ${
                  activeStudioPanel === 'dimensions'
                    ? 'border-[#8C2D28] text-[#1C1916]'
                    : 'border-transparent text-[#686056] hover:text-[#1C1916]'
                }`}
              >
                尺寸裁切
              </button>
            </div>

            <button
              type="button"
              onClick={onApplyToPreview}
              className="mb-2 min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1 text-[0.75rem] font-medium text-[#FCFBF8] bg-[#8C2D28] rounded-md hover:bg-[#762420] shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E6C280]" />
              <span>应用至光影</span>
            </button>
          </div>

          {activeStudioPanel === 'color' ? (
            <div className="space-y-6">
              {/* 8 Real Cantonese Stained-Glass Motifs */}
              <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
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
                      className={`p-2 rounded-lg border flex flex-col items-center gap-1.5 cursor-pointer ${
                        active
                          ? 'bg-[#1C1916] text-[#FCFBF8] border-[#1C1916] shadow-xs'
                          : 'bg-[#FCFBF8]/80 border-[#DED7C8] text-[#1C1916] hover:bg-[#FCFBF8]'
                      }`}
                    >
                      <div className="w-11 h-14 rounded-[2px] overflow-hidden border border-[#3A2416]/75 shrink-0 bg-[#1C1916]">
                        <img
                          src={REAL_WINDOW_ASSETS[tmpl.id].src}
                          alt={tmpl.name}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                      <span className="text-[0.75rem] font-medium leading-tight whitespace-nowrap">
                        {tmpl.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Stained-Glass Palette — Live Recolors Active Region Directly */}
              <div className="space-y-3 pt-5 border-t border-[#DED7C8]">
                <div className="flex items-center justify-between gap-2 text-[0.75rem]">
                  <span className="text-[#1C1916] font-medium">
                    {activeSwatchMeta.name}
                    <span className="text-[#686056] font-mono-num ml-2 font-normal">
                      透光 {Math.round(activeSwatchMeta.transmittance * 100)}%
                    </span>
                  </span>
                  <div className="flex items-center gap-1.5 text-[#686056]">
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
                        className={`px-2 py-0.5 rounded-[4px] cursor-pointer ${
                          useCustomColors && activeTonePreset === preset.id
                            ? 'bg-[#1C1916] text-[#FCFBF8] font-medium'
                            : 'hover:text-[#1C1916]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-2.5">
                  {STAINED_GLASS_COLORS.map((swatch) => {
                    const isCurrentColor =
                      useCustomColors && regionColors[selectedRegion] === swatch.hex;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        aria-label={`选择 ${swatch.name}`}
                        onClick={() => handleSelectColorSwatch(swatch.hex)}
                        className={`p-2 rounded-lg border flex flex-col items-center gap-1 cursor-pointer ${
                          isCurrentColor
                            ? 'bg-[#1C1916] text-[#FCFBF8] border-[#1C1916]'
                            : 'bg-[#FCFBF8]/80 border-[#DED7C8] text-[#1C1916] hover:bg-[#FCFBF8]'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: swatch.hex }}
                          className="w-7 h-7 rounded-[4px] border border-[#3A2416]/35"
                        />
                        <span className="text-[0.6875rem] truncate w-full text-center">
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
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label
                    htmlFor="diy-window-width"
                    className="block text-[0.75rem] text-[#686056] mb-1"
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
                    className="w-full min-h-[40px] px-3 py-1.5 text-[0.875rem] font-mono-num bg-[#FCFBF8] border border-[#DED7C8] rounded-lg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="diy-window-height"
                    className="block text-[0.75rem] text-[#686056] mb-1"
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
                    className="w-full min-h-[40px] px-3 py-1.5 text-[0.875rem] font-mono-num bg-[#FCFBF8] border border-[#DED7C8] rounded-lg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="diy-pane-cols"
                    className="block text-[0.75rem] text-[#686056] mb-1"
                  >
                    分列
                  </label>
                  <select
                    id="diy-pane-cols"
                    value={paneCols}
                    onChange={(e) => setPaneCols(Number(e.target.value))}
                    className="w-full min-h-[40px] px-2.5 py-1.5 text-[0.8125rem] bg-[#FCFBF8] border border-[#DED7C8] rounded-lg"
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
                    className="block text-[0.75rem] text-[#686056] mb-1"
                  >
                    分行
                  </label>
                  <select
                    id="diy-pane-rows"
                    value={paneRows}
                    onChange={(e) => setPaneRows(Number(e.target.value))}
                    className="w-full min-h-[40px] px-2.5 py-1.5 text-[0.8125rem] bg-[#FCFBF8] border border-[#DED7C8] rounded-lg"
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
                  className="p-3 rounded-lg bg-[#8C2D28]/10 border border-[#8C2D28]/25 text-[0.75rem] text-[#8C2D28]"
                >
                  {cuttingSpecs.errorMessage}
                </div>
              ) : (
                <dl className="grid grid-cols-3 bg-[#FCFBF8] border border-[#DED7C8] rounded-lg divide-x divide-[#DED7C8]">
                  <div className="p-3">
                    <dt className="text-[0.6875rem] text-[#686056]">单幅</dt>
                    <dd className="text-[0.875rem] font-mono-num font-semibold text-[#1C1916] mt-0.5">
                      {cuttingSpecs.singlePaneWidthCm}×{cuttingSpecs.singlePaneHeightCm}cm
                    </dd>
                  </div>
                  <div className="p-3">
                    <dt className="text-[0.6875rem] text-[#686056]">面积</dt>
                    <dd className="text-[0.875rem] font-mono-num font-semibold text-[#1C1916] mt-0.5">
                      {cuttingSpecs.totalAreaSqM.toFixed(2)} ㎡
                    </dd>
                  </div>
                  <div className="p-3">
                    <dt className="text-[0.6875rem] text-[#686056]">预估膜费</dt>
                    <dd className="text-[0.875rem] font-mono-num font-semibold text-[#8C2D28] mt-0.5">
                      ¥{cuttingSpecs.estimatedFilmCost}
                    </dd>
                  </div>
                </dl>
              )}

              <div className="space-y-3">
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
                  className="w-full min-h-[40px] px-3 py-1.5 text-[0.8125rem] bg-[#FCFBF8] border border-[#DED7C8] rounded-lg"
                />

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopySpecs}
                    disabled={!cuttingSpecs.isValid}
                    className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[0.8125rem] font-medium text-[#1C1916] bg-[#FCFBF8] border border-[#DED7C8] rounded-lg hover:bg-white disabled:opacity-40 cursor-pointer"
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
                    className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[0.8125rem] font-medium text-[#FCFBF8] bg-[#1C1916] hover:bg-[#2F2B26] disabled:opacity-40 rounded-lg cursor-pointer"
                  >
                    {savedToast ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#E6C280]" />
                        <span>已收藏</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-3.5 h-3.5 text-[#E6C280]" />
                        <span>收藏作品</span>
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
