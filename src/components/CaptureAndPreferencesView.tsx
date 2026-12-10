import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Camera,
  Upload,
  RotateCcw,
  Sparkles,
  Move,
  Eye,
  Check,
} from 'lucide-react';
import {
  BudgetRange,
  ColorStyle,
  PatternId,
  QuadCorners,
  UsageScenario,
  UserPreferences,
  WINDOW_SCENE_PRESETS,
  WindowScenePreset,
  calculatePolygonAreaPercentage,
  clampCornerPoints,
  computePerspectiveMatrix3d,
} from '../utils/yiyuLogic';
import {
  REAL_WINDOW_ASSETS,
  getColorStyleCssFilter,
  resolveWindowSashLayout,
} from '../utils/realWindows';
import { RealManchurianWindowLayer } from './RealManchurianWindowLayer';
import flatPlantFgUrl from '../assets/images/flat_plant_fg.webp';

interface CaptureAndPreferencesViewProps {
  selectedScene: WindowScenePreset;
  onSelectScene: (scene: WindowScenePreset) => void;
  corners: QuadCorners;
  onChangeCorners: (corners: QuadCorners) => void;
  preferences: UserPreferences;
  onChangePreferences: (prefs: UserPreferences) => void;
  onGenerateAndPreview: () => void;
}

const BUDGET_OPTIONS: { id: BudgetRange; priceRange: string }[] = [
  { id: 'under-100', priceRange: '¥100内' },
  { id: '100-300', priceRange: '¥100–300' },
  { id: 'over-300', priceRange: '¥300+' },
];

const SCENARIO_OPTIONS: { id: UsageScenario; title: string; desc: string }[] = [
  { id: 'tea-daydream', title: '喝茶发呆', desc: '午后慢光' },
  { id: 'reading-work', title: '阅读办公', desc: '柔光护眼' },
  { id: 'privacy-shield', title: '遮挡杂景', desc: '隐私留光' },
  { id: 'night-vibe', title: '夜间氛围', desc: '暖灯微醺' },
];

const COLOR_STYLE_OPTIONS: {
  id: ColorStyle;
  title: string;
  swatches: string[];
}[] = [
  {
    id: 'classic-contrast',
    title: '西关撞色',
    swatches: ['#B8332A', '#E09F3E', '#1D4E89', '#2A6F4E'],
  },
  {
    id: 'modern-muted',
    title: '现代低饱和',
    swatches: ['#D48C84', '#7A9A95', '#E6C280', '#9B8EA9'],
  },
  {
    id: 'frosted-clear',
    title: '磨砂留白',
    swatches: ['#F2EFE9', '#DCE8E3', '#E6C280', '#FFFFFF'],
  },
];

const CORNER_META: {
  key: keyof QuadCorners;
  shortLabel: string;
  fullLabel: string;
}[] = [
  { key: 'tl', shortLabel: '左上', fullLabel: '左上角' },
  { key: 'tr', shortLabel: '右上', fullLabel: '右上角' },
  { key: 'br', shortLabel: '右下', fullLabel: '右下角' },
  { key: 'bl', shortLabel: '左下', fullLabel: '左下角' },
];

export const CaptureAndPreferencesView: React.FC<CaptureAndPreferencesViewProps> = ({
  selectedScene,
  onSelectScene,
  corners,
  onChangeCorners,
  preferences,
  onChangePreferences,
  onGenerateAndPreview,
}) => {
  const uid = useId().replace(/:/g, '');
  const viewfinderRefractId = `vf-refract-${uid}`;
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [draggingCorner, setDraggingCorner] = useState<keyof QuadCorners | null>(null);
  const [activeCorner, setActiveCorner] = useState<keyof QuadCorners>('tl');
  // Task P1-1: Contextual Calibration Mode — clean unobstructed view by default!
  const [isCalibrating, setIsCalibrating] = useState<boolean>(false);
  const [showLatticeGuide, setShowLatticeGuide] = useState(true);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraStatusMsg, setCameraStatusMsg] = useState<string | null>(null);
  const [scanPulse, setScanPulse] = useState(false);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 640,
    height: 480,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const obs = new ResizeObserver(updateSize);
      obs.observe(el);
      return () => obs.disconnect();
    }
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const glassAreaPct = calculatePolygonAreaPercentage(corners);
  const activePhotoUrl = selectedScene.customImageUrl || selectedScene.imageUrl;

  const previewPatternId: PatternId =
    preferences.scenario === 'privacy-shield'
      ? 'ice-crack'
      : preferences.scenario === 'reading-work'
      ? 'diamond-lattice'
      : preferences.scenario === 'night-vibe'
      ? selectedScene.sillType === 'none'
        ? 'arch-transom'
        : 'octagon'
      : 'begonia';

  const realWindowAsset = REAL_WINDOW_ASSETS[previewPatternId];
  const colorStyleFilter = getColorStyleCssFilter(preferences.colorStyle);

  const winLeft = Math.min(corners.tl.x, corners.bl.x);
  const winRight = Math.max(corners.tr.x, corners.br.x);
  const winTop = Math.min(corners.tl.y, corners.tr.y);
  const winBottom = Math.max(corners.bl.y, corners.br.y);
  const winWidth = Math.max(18, winRight - winLeft);
  const winHeight = Math.max(20, winBottom - winTop);

  // Task P1-3: Smart single vs. paired sash layout using true pixel aspect ratio
  const sashLayout = resolveWindowSashLayout(
    realWindowAsset,
    (winWidth / 100) * stageSize.width,
    (winHeight / 100) * stageSize.height,
    corners
  );
  const paneCount = sashLayout.paneCols;
  const gridClass =
    paneCount === 2 ? 'grid-cols-2 grid-rows-1 gap-[2px] bg-[#2B170D]' : 'grid-cols-1 grid-rows-1';

  const windowClipPolygon = `polygon(${corners.tl.x}% ${corners.tl.y}%, ${corners.tr.x}% ${corners.tr.y}%, ${corners.br.x}% ${corners.br.y}%, ${corners.bl.x}% ${corners.bl.y}%)`;
  const perspectiveMatrix = computePerspectiveMatrix3d(
    stageSize.width,
    stageSize.height,
    corners
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingCorner || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;

    const updated: QuadCorners = {
      ...corners,
      [draggingCorner]: { x: xPct, y: yPct },
    };
    onChangeCorners(clampCornerPoints(updated));
  };

  const handlePointerUp = () => setDraggingCorner(null);

  const handleNudgeCorner = (dx: number, dy: number) => {
    const pt = corners[activeCorner];
    const updated: QuadCorners = {
      ...corners,
      [activeCorner]: { x: pt.x + dx, y: pt.y + dy },
    };
    onChangeCorners(clampCornerPoints(updated));
  };

  const handleAutoCalibrate = () => {
    setScanPulse(true);
    onChangeCorners(selectedScene.defaultCorners);
    setTimeout(() => setScanPulse(false), 450);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
      if (dataUrl) {
        const customScene: WindowScenePreset = {
          id: 'custom-upload',
          name: `实拍 · ${file.name.slice(0, 6)}`,
          subtitle: '本地相册',
          sillType: 'flat',
          sillLabel: '实拍窗型',
          daylightStatus: '自然采光',
          orientation: '自定义',
          outsideViewIssue: '滤光柔化',
          imageUrl: dataUrl,
          defaultCorners: {
            tl: { x: 22, y: 14 },
            tr: { x: 78, y: 14 },
            br: { x: 78, y: 76 },
            bl: { x: 22, y: 76 },
          },
          defaultDimensionsCm: { width: 120, height: 140 },
          customImageUrl: dataUrl,
        };
        onSelectScene(customScene);
        onChangeCorners(customScene.defaultCorners);
        setIsCalibrating(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleCamera = async () => {
    if (isCameraOpen) {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      }
      setIsCameraOpen(false);
      setCameraStatusMsg(null);
      return;
    }

    setIsCameraOpen(true);
    setCameraStatusMsg('启动取景...');
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (videoRef.current) videoRef.current.srcObject = stream;
        setCameraStatusMsg('对准窗户后定格');
      } else {
        setCameraStatusMsg('模拟取景就绪');
      }
    } catch {
      setCameraStatusMsg('模拟取景就绪');
    }
  };

  const handleCaptureCameraFrame = () => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
    }
    setIsCameraOpen(false);
    setCameraStatusMsg(null);
    setIsCalibrating(true);
    handleAutoCalibrate();
  };

  const polygonPointsStr = `${corners.tl.x},${corners.tl.y} ${corners.tr.x},${corners.tr.y} ${corners.br.x},${corners.br.y} ${corners.bl.x},${corners.bl.y}`;
  const previewCrossfadeKey = `${selectedScene.id}-${previewPatternId}-${preferences.colorStyle}`;

  return (
    <div className="space-y-6">
      <h1 className="sr-only">拾窗校准</h1>

      {/* Architectural Darkroom 8 : 4 Spatial Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start">
        {/* Left 8 Cols: Medium-Format Photographic Viewfinder + Contact Sheet */}
        <section className="lg:col-span-8 space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            aria-label="上传窗户照片"
          />

          {isCameraOpen && (
            <div className="p-3.5 studio-panel rounded-2xl space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[0.75rem] text-[#CFA962] font-medium">{cameraStatusMsg}</span>
                <button
                  type="button"
                  onClick={handleCaptureCameraFrame}
                  className="min-h-[34px] px-3.5 py-1 text-[0.75rem] font-medium btn-lacquer text-[#F3ECE0] rounded-lg cursor-pointer"
                >
                  定格
                </button>
              </div>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-44 object-cover rounded-xl bg-black/50"
              />
            </div>
          )}

          {/* Hero Photo Viewfinder Canvas */}
          <div
            ref={containerRef}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            data-testid="window-calibration-canvas"
            className="relative isolate w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#0D0B0A] border border-[#F3ECE0]/12 shadow-stage-inset select-none touch-none"
          >
            <img
              src={activePhotoUrl}
              alt={selectedScene.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />

            <svg className="sr-only" aria-hidden="true">
              <defs>
                <filter
                  id={viewfinderRefractId}
                  x="-5%"
                  y="-5%"
                  width="110%"
                  height="110%"
                  colorInterpolationFilters="sRGB"
                >
                  <feTurbulence
                    type="turbulence"
                    baseFrequency="0.018 0.056"
                    numOctaves="2"
                    seed="11"
                    result="noise"
                  />
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="noise"
                    scale="13"
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="disp"
                  />
                  <feGaussianBlur in="disp" stdDeviation="1.25" />
                </filter>
              </defs>
            </svg>

            {/* Live 3D Perspective-Warped Dual-Layer Real Cantonese Manchurian Window */}
            {showLatticeGuide && (
              <>
                <div
                  style={{ clipPath: windowClipPolygon }}
                  className="absolute inset-0 w-full h-full pointer-events-none isolate"
                >
                  {/* 1. Refracted Outdoor Sky & Trees Behind Translucent Stained Glass */}
                  <img
                    src={activePhotoUrl}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{
                      filter: `url(#${viewfinderRefractId}) brightness(1.18) contrast(0.92)`,
                      transform: 'scale(1.01)',
                    }}
                  />

                  {/* Subtle Sky Backlight Wash */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(var(--in-oklab) 180deg, rgba(255, 253, 246, 0.28) 0%, rgba(255, 248, 232, 0.12) 60%, rgba(255, 242, 218, 0.06) 100%)',
                      mixBlendMode: 'screen',
                    }}
                  />

                  {/* 2A. Optical Transmission Stained-Glass Plane (True Subtractive Multiply) */}
                  <div
                    key={`${previewCrossfadeKey}-glass`}
                    style={{
                      width: `${stageSize.width}px`,
                      height: `${stageSize.height}px`,
                      transformOrigin: '0 0',
                      transform: perspectiveMatrix,
                      mixBlendMode: 'multiply',
                    }}
                    className={`absolute top-0 left-0 grid ${gridClass} optical-crossfade`}
                  >
                    {Array.from({ length: paneCount }).map((_, paneIdx) => (
                      <RealManchurianWindowLayer
                        key={paneIdx}
                        patternId={previewPatternId}
                        glassTexture="water-ripple"
                        mode="window"
                        layer="glass"
                        glassOpacity={preferences.colorStyle === 'frosted-clear' ? 0.84 : 0.94}
                        glassFilter={colorStyleFilter}
                        cropHalfSingleSash={sashLayout.cropHalfSingleSash}
                      />
                    ))}
                  </div>

                  {/* 2B. Subtle Frosted Daylight Scatter Pass */}
                  <div
                    key={`${previewCrossfadeKey}-scatter`}
                    style={{
                      width: `${stageSize.width}px`,
                      height: `${stageSize.height}px`,
                      transformOrigin: '0 0',
                      transform: perspectiveMatrix,
                      opacity: selectedScene.id === 'street-narrow-nosill' ? 0.24 : 0.16,
                    }}
                    className={`absolute top-0 left-0 grid ${gridClass} optical-crossfade`}
                  >
                    {Array.from({ length: paneCount }).map((_, paneIdx) => (
                      <RealManchurianWindowLayer
                        key={paneIdx}
                        patternId={previewPatternId}
                        glassTexture="water-ripple"
                        mode="window"
                        layer="glass"
                        glassOpacity={1}
                        glassFilter={colorStyleFilter}
                        cropHalfSingleSash={sashLayout.cropHalfSingleSash}
                      />
                    ))}
                  </div>

                  {/* 2C. Decontaminated Carved Rosewood Frame & Mullions Plane */}
                  <div
                    key={`${previewCrossfadeKey}-wood`}
                    style={{
                      width: `${stageSize.width}px`,
                      height: `${stageSize.height}px`,
                      transformOrigin: '0 0',
                      transform: perspectiveMatrix,
                    }}
                    className={`absolute top-0 left-0 grid ${gridClass} optical-crossfade`}
                  >
                    {Array.from({ length: paneCount }).map((_, paneIdx) => (
                      <RealManchurianWindowLayer
                        key={paneIdx}
                        patternId={previewPatternId}
                        glassTexture="water-ripple"
                        mode="window"
                        layer="wood"
                        cropHalfSingleSash={sashLayout.cropHalfSingleSash}
                      />
                    ))}
                  </div>

                  {/* 2D. Physical Atmospheric Sky Halation / Light-Wrap Across Backlit Mullions */}
                  <img
                    src={activePhotoUrl}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    style={{
                      filter: 'blur(6px) brightness(1.14)',
                      opacity: selectedScene.id === 'street-narrow-nosill' ? 0.11 : 0.16,
                      mixBlendMode: 'screen',
                      transform: 'scale(1.015)',
                    }}
                  />

                  {/* 3. Subtle Recessed Architectural Top-Lintel Shadow */}
                  <div
                    style={{
                      width: `${stageSize.width}px`,
                      height: `${stageSize.height}px`,
                      transformOrigin: '0 0',
                      transform: perspectiveMatrix,
                      boxShadow:
                        'inset 0 3px 6px rgba(28,18,10,0.28), inset 0 -1px 4px rgba(28,18,10,0.16), inset 2px 0 4px rgba(28,18,10,0.18), inset -2px 0 4px rgba(28,18,10,0.18)',
                    }}
                    className="absolute top-0 left-0"
                  />
                </div>

                {!selectedScene.customImageUrl && selectedScene.id === 'urban-village-flat' && (
                  <img
                    src={flatPlantFgUrl}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  />
                )}
              </>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#0E0C0A]/65 via-transparent to-[#0E0C0A]/15 pointer-events-none" />

            {/* Top-Left Subtle Scene Engraving */}
            <div className="absolute top-3.5 left-3.5 pointer-events-none hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full studio-glass-hud text-[0.75rem]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#CFA962]" />
              <span className="font-serif-cn text-[#F3ECE0] tracking-[0.04em]">
                {selectedScene.name}
              </span>
              <span className="font-mono-num text-[0.6875rem] text-[#A99F91]">
                {selectedScene.defaultDimensionsCm.width}×{selectedScene.defaultDimensionsCm.height}cm
              </span>
            </div>

            {/* Single Minimal Top-Right Toggle */}
            <button
              type="button"
              onClick={() => setShowLatticeGuide((v) => !v)}
              className="absolute top-3.5 right-3.5 min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full studio-glass-hud text-[#F3ECE0] text-[0.75rem] hover:border-[#CFA962]/45 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#CFA962]" />
              <span>{showLatticeGuide ? '原窗' : '预演'}</span>
            </button>

            {/* Task P1-1: Contextual Calibration Overlay (Hidden until calibrating!) */}
            {isCalibrating && (
              <>
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  <polygon
                    points={polygonPointsStr}
                    fill={scanPulse ? 'rgba(207, 169, 98, 0.22)' : 'none'}
                    stroke="#E8C984"
                    strokeOpacity="0.92"
                    strokeWidth="0.45"
                    strokeDasharray="1.6,1.2"
                  />
                </svg>

                {/* Precision Brass Reticle Corner Handles (44px accessible touch targets) */}
                {CORNER_META.map(({ key, shortLabel, fullLabel }) => {
                  const pt = corners[key];
                  const isSelected = activeCorner === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-label={`校准 ${fullLabel}`}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setActiveCorner(key);
                        setDraggingCorner(key);
                      }}
                      onClick={() => setActiveCorner(key)}
                      style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center cursor-grab active:cursor-grabbing group"
                    >
                      <span
                        className={`relative w-4 h-4 rounded-full flex items-center justify-center transition-transform shadow-sm ${
                          isSelected
                            ? 'bg-[#B83830] ring-2 ring-[#F3ECE0] scale-115'
                            : 'bg-[#12100E]/85 border-[1.5px] border-[#CFA962] group-hover:scale-110'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F3ECE0]" />
                        {isSelected && (
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[#12100E]/95 border border-[#CFA962]/40 text-[#F3ECE0] text-[0.625rem] font-medium leading-none whitespace-nowrap">
                            {shortLabel}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </>
            )}

            {/* Floating Obsidian Bottom HUD Controls */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleCamera}
                  className="min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full studio-glass-hud text-[#F3ECE0] text-[0.75rem] font-medium hover:border-[#CFA962]/45 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-[#CFA962]" />
                  <span>{isCameraOpen ? '关闭' : '实拍'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full studio-glass-hud text-[#F3ECE0] text-[0.75rem] font-medium hover:border-[#CFA962]/45 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-[#CFA962]" />
                  <span>相册</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {isCalibrating && (
                  <button
                    type="button"
                    onClick={handleAutoCalibrate}
                    aria-label="复位窗框"
                    className="min-h-[34px] inline-flex items-center gap-1 px-3.5 py-1 rounded-full studio-glass-hud text-[#F3ECE0] text-[0.75rem] font-medium hover:border-[#CFA962]/45 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#CFA962]" />
                    <span>复位</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsCalibrating((v) => !v)}
                  className={`min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[0.75rem] font-medium cursor-pointer ${
                    isCalibrating
                      ? 'btn-lacquer text-[#F3ECE0]'
                      : 'studio-glass-hud text-[#F3ECE0] hover:border-[#CFA962]/45'
                  }`}
                >
                  {isCalibrating ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#E8C984]" />
                      <span>完成</span>
                    </>
                  ) : (
                    <>
                      <Move className="w-3.5 h-3.5 text-[#CFA962]" />
                      <span>校准</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {isCalibrating && (
            <div className="p-2.5 studio-panel rounded-xl flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {CORNER_META.map(({ key, shortLabel }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveCorner(key)}
                    className={`min-h-[32px] px-2.5 text-[0.75rem] rounded-lg cursor-pointer ${
                      activeCorner === key
                        ? 'bg-[#2B2621] text-[#CFA962] border border-[#CFA962]/40 font-medium'
                        : 'text-[#9D9386] hover:text-[#F3ECE0]'
                    }`}
                  >
                    {shortLabel}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                {[
                  { dx: -2, dy: 0, label: '向左微调', char: '←' },
                  { dx: 2, dy: 0, label: '向右微调', char: '→' },
                  { dx: 0, dy: -2, label: '向上微调', char: '↑' },
                  { dx: 0, dy: 2, label: '向下微调', char: '↓' },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => handleNudgeCorner(btn.dx, btn.dy)}
                    aria-label={btn.label}
                    className="min-h-[32px] min-w-[34px] text-[0.75rem] bg-[#100E0C] border border-[#F3ECE0]/10 text-[#F3ECE0] rounded-lg hover:border-[#CFA962]/40 cursor-pointer"
                  >
                    {btn.char}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Architectural Contact Sheet Filmstrip */}
          <div className="space-y-2.5 pt-0.5">
            <div className="flex items-center justify-between text-[0.75rem] text-[#8E8579] px-0.5">
              <span>{selectedScene.sillLabel}</span>
              <span className="font-mono-num text-[#CFA962]/90">
                {selectedScene.defaultDimensionsCm.width}×{selectedScene.defaultDimensionsCm.height} cm · 玻璃占比 {glassAreaPct}%
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {WINDOW_SCENE_PRESETS.map((scene) => {
                const isActive = selectedScene.id === scene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => {
                      onSelectScene(scene);
                      onChangeCorners(scene.defaultCorners);
                      setIsCalibrating(false);
                    }}
                    className="text-left group cursor-pointer space-y-2"
                  >
                    <div
                      className={`relative aspect-[16/10] rounded-xl overflow-hidden transition-all ${
                        isActive
                          ? 'ring-2 ring-[#CFA962] ring-offset-2 ring-offset-[#12100E] shadow-[0_10px_24px_-8px_rgba(0,0,0,0.8)]'
                          : 'border border-[#F3ECE0]/10 opacity-70 group-hover:opacity-100 group-hover:border-[#F3ECE0]/25'
                      }`}
                    >
                      <img
                        src={scene.imageUrl}
                        alt={scene.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                      <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-1">
                        <span
                          className={`text-[0.75rem] truncate ${
                            isActive ? 'font-semibold text-[#F3ECE0]' : 'text-[#D6CEC2]'
                          }`}
                        >
                          {scene.name}
                        </span>
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#CFA962] shrink-0" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right 4 Cols: Smoked-Teak Studio Preferences Inspector */}
        <section className="lg:col-span-4 studio-panel rounded-2xl p-6 divide-y divide-[#F3ECE0]/[0.08]">
          {/* Active Motif Preview Header */}
          <div className="pb-5 flex items-center gap-3.5">
            <div className="w-11 h-14 rounded-md overflow-hidden border border-[#F3ECE0]/15 bg-[#0D0B0A] shadow-md shrink-0">
              <img
                src={realWindowAsset.src}
                alt={realWindowAsset.origin}
                className="w-full h-full object-cover"
                style={{ filter: colorStyleFilter }}
              />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="text-[0.6875rem] tracking-[0.14em] text-[#CFA962]">
                实时匹配纹样
              </div>
              <div className="font-serif-cn text-[1rem] font-semibold text-[#F3ECE0] truncate">
                {realWindowAsset.origin.split('·')[1]?.trim() || realWindowAsset.origin}
              </div>
              <div className="text-[0.75rem] text-[#8E8579] truncate">
                {realWindowAsset.origin.split('·')[0]?.trim()}
              </div>
            </div>
          </div>

          {/* 1. Budget */}
          <div className="py-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[0.75rem] tracking-[0.14em] text-[#9D9386] font-medium">
                预算区间
              </h2>
              <span className="text-[0.6875rem] font-mono-num text-[#CFA962]">
                {BUDGET_OPTIONS.find((b) => b.id === preferences.budget)?.priceRange}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 studio-tray rounded-xl">
              {BUDGET_OPTIONS.map((opt) => {
                const active = preferences.budget === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangePreferences({ ...preferences, budget: opt.id })}
                    className={`min-h-[38px] px-2 text-[0.8125rem] font-mono-num font-medium rounded-lg cursor-pointer ${
                      active
                        ? 'bg-[#2B2621] text-[#F3ECE0] border border-[#CFA962]/35 shadow-sm'
                        : 'text-[#8E8579] hover:text-[#F3ECE0]'
                    }`}
                  >
                    {opt.priceRange}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Scenario */}
          <div className="py-5 space-y-3">
            <h2 className="text-[0.75rem] tracking-[0.14em] text-[#9D9386] font-medium">
              窗边心境
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              {SCENARIO_OPTIONS.map((sc) => {
                const active = preferences.scenario === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onChangePreferences({ ...preferences, scenario: sc.id })}
                    className={`min-h-[54px] px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#2B2621] text-[#F3ECE0] border-[#CFA962]/50 shadow-[inset_0_1px_0_rgba(255,250,240,0.08)]'
                        : 'bg-[#141210]/70 text-[#B8AFA3] border-[#F3ECE0]/[0.08] hover:border-[#F3ECE0]/20 hover:text-[#F3ECE0]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[0.8125rem] font-medium">{sc.title}</span>
                      {active && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#CFA962]" />
                      )}
                    </div>
                    <div className="text-[0.6875rem] text-[#787065] mt-0.5 truncate">
                      {sc.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Color Style — Backlit Cathedral Stained-Glass Sample Strips */}
          <div className="py-5 space-y-3">
            <h2 className="text-[0.75rem] tracking-[0.14em] text-[#9D9386] font-medium">
              彩玻色系
            </h2>
            <div className="space-y-2">
              {COLOR_STYLE_OPTIONS.map((style) => {
                const active = preferences.colorStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => onChangePreferences({ ...preferences, colorStyle: style.id })}
                    className={`w-full min-h-[50px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer ${
                      active
                        ? 'bg-[#2B2621] border-[#CFA962]/50 text-[#F3ECE0] shadow-[inset_0_1px_0_rgba(255,250,240,0.08)]'
                        : 'bg-[#141210]/70 border-[#F3ECE0]/[0.08] hover:border-[#F3ECE0]/20 text-[#A99F91] hover:text-[#F3ECE0]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          active ? 'bg-[#CFA962]' : 'bg-[#F3ECE0]/20'
                        }`}
                      />
                      <span
                        className={`text-[0.8125rem] ${
                          active ? 'font-semibold text-[#F3ECE0]' : 'font-medium'
                        }`}
                      >
                        {style.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {style.swatches.map((hex, i) => (
                        <span
                          key={i}
                          style={{ backgroundColor: hex }}
                          className="w-4 h-6 rounded-[3px] glass-chip border border-white/15"
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Action CTA */}
          <div className="pt-5">
            <button
              type="button"
              onClick={onGenerateAndPreview}
              className="w-full min-h-[48px] py-2.5 px-5 btn-lacquer text-[#F3ECE0] text-[0.875rem] font-medium tracking-[0.04em] rounded-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#F2D59B]" />
              <span>生成光影方案</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
