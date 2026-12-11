import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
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
  SpotlightPanel,
  VerticalPigmentPlaque,
  BlueprintCuttingDiagram,
} from './ui/AtelierPrimitives';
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

  // Soft sunlit architectural daylight backdrop behind the translucent specimen on the darkroom light-table
  const backlitBackdropStyle: React.CSSProperties = {
    background:
      'radial-gradient(var(--in-oklab) ellipse 95% 85% at 50% 24%, #FFFDF7 0%, #EFE8DA 58%, #CFC7B8 100%)',
  };

  return (
    <div className="space-y-6">
      <h1 className="sr-only">纹样工坊</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start">
        {/* Left 5 Cols: Real Interactive Cantonese Window Backlit Light-Table */}
        <section className="lg:col-span-5 space-y-3.5">
          <div className="relative overflow-hidden studio-panel rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center">
            {/* Soft Lightbox Ambient Glow Behind Window */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-16 bottom-16 rounded-full blur-3xl opacity-25"
              style={{
                background:
                  'radial-gradient(circle, rgba(246,232,202,0.55) 0%, rgba(207,169,98,0.18) 55%, transparent 80%)',
              }}
            />

            <div className="relative z-10 w-full flex items-center justify-between gap-2 mb-5">
              {/* Original vs Custom Color Live Toggle */}
              <div className="inline-flex items-center p-1 studio-tray rounded-xl text-[0.6875rem] shrink-0">
                <button
                  type="button"
                  onClick={() => onChangeUseCustomColors(false)}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                    !useCustomColors
                      ? 'bg-[#2B2621] text-[#F3ECE0] border border-[#CFA962]/35 font-medium'
                      : 'text-[#8E8579] hover:text-[#F3ECE0]'
                  }`}
                >
                  古窗原色
                </button>
                <button
                  type="button"
                  onClick={() => onChangeUseCustomColors(true)}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                    useCustomColors
                      ? 'btn-lacquer text-[#F3ECE0] font-medium'
                      : 'text-[#8E8579] hover:text-[#F3ECE0]'
                  }`}
                >
                  自定调色
                </button>
              </div>

              {/* Single vs Tiled Grid Layout Toggle */}
              <div className="inline-flex items-center p-1 studio-tray rounded-xl text-[0.6875rem] shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setActiveStudioPanel('color');
                    setStageLayout('single');
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg cursor-pointer ${
                    effectiveStageLayout === 'single'
                      ? 'bg-[#2B2621] text-[#CFA962] border border-[#CFA962]/35 font-medium'
                      : 'text-[#8E8579] hover:text-[#F3ECE0]'
                  }`}
                >
                  <Square className="w-3 h-3" />
                  <span>单扇</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStageLayout('grid')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg cursor-pointer ${
                    effectiveStageLayout === 'grid'
                      ? 'bg-[#2B2621] text-[#CFA962] border border-[#CFA962]/35 font-medium'
                      : 'text-[#8E8579] hover:text-[#F3ECE0]'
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
              <div className="relative z-10 w-full flex items-center justify-center gap-4">
                <div className="space-y-3 flex flex-col items-center">
                  <div
                    key={`${patternId}-${glassTexture}`}
                    style={{
                      ...backlitBackdropStyle,
                      aspectRatio: realWindowAsset.naturalAspect,
                    }}
                    className="relative isolate h-[340px] w-auto max-w-[260px] shadow-[0_24px_48px_-14px_rgba(0,0,0,0.85),0_0_28px_-8px_rgba(243,230,204,0.22)] rounded-[4px] overflow-hidden border border-[#F3ECE0]/22 optical-crossfade"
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
                  <div className="text-center text-[0.75rem] text-[#9D9386] tracking-[0.04em] truncate max-w-[260px]">
                    {realWindowAsset.origin}
                  </div>
                </div>

                {/* Vertical Cantonese Pigment Plaque (inspired by zerosoul/chinese-colors) */}
                <VerticalPigmentPlaque
                  name={activeSwatchMeta.name}
                  hex={activeSwatchMeta.hex}
                  transmittance={activeSwatchMeta.transmittance}
                  note={activeSwatchMeta.cantoneseNote}
                />
              </div>
            ) : (
              <div className="relative z-10 w-full max-w-[272px] space-y-3">
                <div
                  style={{
                    gridTemplateColumns: `repeat(${paneCols}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${paneRows}, minmax(0, 1fr))`,
                  }}
                  className="w-full aspect-[4/5] grid gap-1 p-1.5 bg-[#2A1A10] border border-[#F3ECE0]/15 rounded-md shadow-[0_24px_48px_-14px_rgba(0,0,0,0.85)]"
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
                <div className="text-center text-[0.75rem] font-mono-num text-[#CFA962]">
                  {widthInput}×{heightInput} cm · {paneCols * paneRows} 幅满铺
                </div>
              </div>
            )}

            <div className="relative z-10 mt-5 w-full pt-3.5 border-t border-[#F3ECE0]/[0.08] flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-[0.75rem] font-medium text-[#F3ECE0] min-w-0">
                <span
                  style={{ backgroundColor: regionColors[selectedRegion] || activeColorHex }}
                  className="w-3.5 h-3.5 rounded-[3px] glass-chip border border-white/25 shrink-0"
                />
                <span className="truncate">{selectedRegionMeta.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUndoColor}
                  disabled={colorHistory.length === 0}
                  aria-label="撤销"
                  className="min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 text-[0.75rem] rounded-lg bg-[#12100E] border border-[#F3ECE0]/10 text-[#F3ECE0] hover:border-[#CFA962]/40 disabled:opacity-35 cursor-pointer"
                >
                  <Undo2 className="w-3 h-3" />
                  <span>撤销</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetToOriginalMuseum}
                  aria-label="重置"
                  className="min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 text-[0.75rem] rounded-lg bg-[#12100E] border border-[#F3ECE0]/10 text-[#9D9386] hover:text-[#F3ECE0] hover:border-[#CFA962]/40 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>原色</span>
                </button>
              </div>
            </div>
          </div>

          {/* 4 Interactive Region Chips */}
          <div className="grid grid-cols-4 gap-2">
            {currentTemplate.regions.map((reg) => {
              const isSelected = selectedRegion === reg.id;
              const fillHex = regionColors[reg.id] || '#F2EFE9';
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => handleSelectRegionTab(reg.id)}
                  className={`min-h-[40px] px-2 py-1.5 rounded-xl border flex items-center justify-center gap-1.5 text-[0.75rem] cursor-pointer ${
                    isSelected
                      ? 'bg-[#2B2621] text-[#F3ECE0] border-[#CFA962]/55 font-medium shadow-sm'
                      : 'bg-[#181512] border-[#F3ECE0]/[0.08] text-[#A99F91] hover:text-[#F3ECE0] hover:border-[#F3ECE0]/20'
                  }`}
                >
                  <span
                    style={{ backgroundColor: fillHex }}
                    className="w-3 h-3.5 rounded-[2px] glass-chip border border-white/25 shrink-0"
                  />
                  <span className="truncate">{reg.label}</span>
                </button>
              );
            })}
          </div>

          {/* Glass Texture Switch */}
          <div className="grid grid-cols-3 gap-1 p-1 studio-tray rounded-xl">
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
                className={`min-h-[36px] px-2 text-[0.75rem] rounded-lg cursor-pointer ${
                  glassTexture === tex.id
                    ? 'bg-[#2B2621] text-[#F3ECE0] border border-[#CFA962]/35 font-medium shadow-sm'
                    : 'text-[#8E8579] hover:text-[#F3ECE0]'
                }`}
              >
                {tex.label}
              </button>
            ))}
          </div>
        </section>

        {/* Right 7 Cols: Craftsman Specimen & Blueprint Drawer */}
        <SpotlightPanel className="lg:col-span-7 rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-[#F3ECE0]/[0.08]">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setActiveStudioPanel('color')}
                className={`pb-3.5 text-[0.9375rem] font-serif-cn font-semibold border-b-2 cursor-pointer ${
                  activeStudioPanel === 'color'
                    ? 'border-[#CFA962] text-[#F3ECE0]'
                    : 'border-transparent text-[#8E8579] hover:text-[#F3ECE0]'
                }`}
              >
                纹样配色
              </button>
              <button
                type="button"
                onClick={() => setActiveStudioPanel('dimensions')}
                className={`pb-3.5 text-[0.9375rem] font-serif-cn font-semibold border-b-2 cursor-pointer ${
                  activeStudioPanel === 'dimensions'
                    ? 'border-[#CFA962] text-[#F3ECE0]'
                    : 'border-transparent text-[#8E8579] hover:text-[#F3ECE0]'
                }`}
              >
                尺寸裁切
              </button>
            </div>

            <button
              type="button"
              onClick={onApplyToPreview}
              className="mb-2.5 min-h-[36px] inline-flex items-center gap-1.5 px-4 py-1 text-[0.75rem] font-medium text-[#F3ECE0] btn-lacquer rounded-xl shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F2D59B]" />
              <span>应用至光影</span>
            </button>
          </div>

          {activeStudioPanel === 'color' ? (
            <div className="space-y-6">
              {/* 8 Real Cantonese Stained-Glass Motifs on Dark Museum Wells */}
              <div className="grid grid-cols-4 gap-2.5">
                {PATTERN_TEMPLATES.map((tmpl) => {
                  const active = tmpl.id === patternId;
                  return (
                    <motion.button
                      key={tmpl.id}
                      type="button"
                      whileHover={{ y: -3 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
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
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#2B2621] text-[#F3ECE0] border-[#CFA962]/55 shadow-[0_8px_20px_-10px_rgba(0,0,0,0.8)]'
                          : 'bg-[#13110F] border-[#F3ECE0]/[0.07] text-[#A99F91] hover:text-[#F3ECE0] hover:border-[#F3ECE0]/22'
                      }`}
                    >
                      <div className="w-12 h-15 rounded-[3px] overflow-hidden border border-[#F3ECE0]/15 shrink-0 bg-[#0B0908]">
                        <img
                          src={REAL_WINDOW_ASSETS[tmpl.id].src}
                          alt={tmpl.name}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                      <span className="text-[0.75rem] font-medium leading-tight whitespace-nowrap">
                        {tmpl.name}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Backlit Cathedral Stained-Glass Palette */}
              <div className="space-y-3.5 pt-5 border-t border-[#F3ECE0]/[0.08]">
                <div className="flex items-center justify-between gap-2 text-[0.75rem]">
                  <span className="text-[#F3ECE0] font-medium">
                    {activeSwatchMeta.name}
                    <span className="text-[#CFA962] font-mono-num ml-2 font-normal">
                      透光 {Math.round(activeSwatchMeta.transmittance * 100)}%
                    </span>
                  </span>
                  <div className="flex items-center gap-1 p-0.5 studio-tray rounded-lg text-[#8E8579]">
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
                        className={`px-2.5 py-0.5 rounded-md cursor-pointer ${
                          useCustomColors && activeTonePreset === preset.id
                            ? 'bg-[#2B2621] text-[#CFA962] font-medium'
                            : 'hover:text-[#F3ECE0]'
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
                        className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                          isCurrentColor
                            ? 'bg-[#2B2621] text-[#F3ECE0] border-[#CFA962]/65 shadow-[0_6px_16px_-6px_rgba(207,169,98,0.28)]'
                            : 'bg-[#13110F] border-[#F3ECE0]/[0.07] text-[#A99F91] hover:text-[#F3ECE0] hover:border-[#F3ECE0]/22'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: swatch.hex }}
                          className="w-8 h-8 rounded-md glass-chip border border-white/20"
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
                    className="block text-[0.75rem] text-[#9D9386] mb-1.5"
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
                    className="w-full min-h-[42px] px-3 py-1.5 text-[0.875rem] font-mono-num text-[#F3ECE0] studio-tray rounded-xl"
                  />
                </div>

                <div>
                  <label
                    htmlFor="diy-window-height"
                    className="block text-[0.75rem] text-[#9D9386] mb-1.5"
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
                    className="w-full min-h-[42px] px-3 py-1.5 text-[0.875rem] font-mono-num text-[#F3ECE0] studio-tray rounded-xl"
                  />
                </div>

                <div>
                  <label
                    htmlFor="diy-pane-cols"
                    className="block text-[0.75rem] text-[#9D9386] mb-1.5"
                  >
                    分列
                  </label>
                  <select
                    id="diy-pane-cols"
                    value={paneCols}
                    onChange={(e) => setPaneCols(Number(e.target.value))}
                    className="w-full min-h-[42px] px-2.5 py-1.5 text-[0.8125rem] text-[#F3ECE0] bg-[#100E0C] border border-[#F3ECE0]/10 rounded-xl"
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
                    className="block text-[0.75rem] text-[#9D9386] mb-1.5"
                  >
                    分行
                  </label>
                  <select
                    id="diy-pane-rows"
                    value={paneRows}
                    onChange={(e) => setPaneRows(Number(e.target.value))}
                    className="w-full min-h-[42px] px-2.5 py-1.5 text-[0.8125rem] text-[#F3ECE0] bg-[#100E0C] border border-[#F3ECE0]/10 rounded-xl"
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
                  className="p-3.5 rounded-xl bg-[#B83830]/15 border border-[#B83830]/40 text-[0.75rem] text-[#F3A8A2]"
                >
                  {cuttingSpecs.errorMessage}
                </div>
              ) : (
                <div className="space-y-3.5">
                  <BlueprintCuttingDiagram
                    widthCm={cuttingSpecs.widthCm}
                    heightCm={cuttingSpecs.heightCm}
                    paneCols={cuttingSpecs.paneCols}
                    paneRows={cuttingSpecs.paneRows}
                    singlePaneWidthCm={cuttingSpecs.singlePaneWidthCm}
                    singlePaneHeightCm={cuttingSpecs.singlePaneHeightCm}
                    accentHex={activeSwatchMeta.hex}
                  />
                  <dl className="grid grid-cols-3 studio-tray rounded-xl divide-x divide-[#F3ECE0]/[0.08]">
                    <div className="p-3.5">
                      <dt className="text-[0.6875rem] text-[#8E8579]">单幅裁切</dt>
                      <dd className="text-[0.9375rem] font-mono-num font-semibold text-[#F3ECE0] mt-1">
                        {cuttingSpecs.singlePaneWidthCm}×{cuttingSpecs.singlePaneHeightCm} cm
                      </dd>
                    </div>
                    <div className="p-3.5">
                      <dt className="text-[0.6875rem] text-[#8E8579]">总用膜面积</dt>
                      <dd className="text-[0.9375rem] font-mono-num font-semibold text-[#F3ECE0] mt-1">
                        {cuttingSpecs.totalAreaSqM.toFixed(2)} ㎡
                      </dd>
                    </div>
                    <div className="p-3.5">
                      <dt className="text-[0.6875rem] text-[#8E8579]">预估膜费</dt>
                      <dd className="text-[0.9375rem] font-mono-num font-semibold text-[#CFA962] mt-1">
                        ¥{cuttingSpecs.estimatedFilmCost}
                      </dd>
                    </div>
                  </dl>
                </div>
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
                  className="w-full min-h-[42px] px-3.5 py-2 text-[0.8125rem] text-[#F3ECE0] placeholder:text-[#6E665C] studio-tray rounded-xl"
                />

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopySpecs}
                    disabled={!cuttingSpecs.isValid}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[0.8125rem] font-medium text-[#F3ECE0] bg-[#141210] border border-[#F3ECE0]/12 rounded-xl hover:border-[#CFA962]/40 disabled:opacity-40 cursor-pointer"
                  >
                    {copiedSpecs ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#3F9E74]" />
                        <span>已复制</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#CFA962]" />
                        <span>复制参数</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveDiy}
                    disabled={!cuttingSpecs.isValid}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[0.8125rem] font-medium text-[#F3ECE0] btn-lacquer disabled:opacity-40 rounded-xl cursor-pointer"
                  >
                    {savedToast ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#F2D59B]" />
                        <span>已收藏</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-3.5 h-3.5 text-[#F2D59B]" />
                        <span>收藏作品</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </SpotlightPanel>
      </div>
    </div>
  );
};
