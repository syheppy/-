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

const SCENARIO_OPTIONS: { id: UsageScenario; title: string }[] = [
  { id: 'tea-daydream', title: '喝茶发呆' },
  { id: 'reading-work', title: '阅读办公' },
  { id: 'privacy-shield', title: '遮挡杂景' },
  { id: 'night-vibe', title: '夜间氛围' },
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

      {/* Task P1-2: Canvas-First 8 : 4 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left 8 Cols: Pure Photographic Viewfinder */}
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
            <div className="p-3 bg-[#1C1916] text-[#FCFBF8] rounded-lg border border-[#3A2416] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[0.75rem] text-[#E6C280]">{cameraStatusMsg}</span>
                <button
                  type="button"
                  onClick={handleCaptureCameraFrame}
                  className="min-h-[34px] px-3.5 py-1 text-[0.75rem] font-medium bg-[#8C2D28] text-white rounded-md cursor-pointer"
                >
                  定格
                </button>
              </div>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-44 object-cover rounded-md bg-black/40"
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
            className="relative isolate w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#EBE5DA] border border-[#3A2416]/20 shadow-stage-inset select-none touch-none"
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

            <div className="absolute inset-0 bg-gradient-to-t from-[#1C1916]/45 via-transparent to-transparent pointer-events-none" />

            {/* Single Minimal Top-Right Toggle */}
            <button
              type="button"
              onClick={() => setShowLatticeGuide((v) => !v)}
              className="absolute top-3 right-3 min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1C1916]/75 backdrop-blur-md text-[#FCFBF8] text-[0.75rem] border border-white/15 hover:bg-[#1C1916] cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#E6C280]" />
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
                    fill={scanPulse ? 'rgba(198, 157, 83, 0.22)' : 'none'}
                    stroke="#F5E5C0"
                    strokeOpacity="0.88"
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
                            ? 'bg-[#8C2D28]/90 ring-2 ring-[#FCFBF8] scale-115'
                            : 'bg-[#1C1916]/75 border-[1.5px] border-[#E6C280] group-hover:scale-110'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FCFBF8]" />
                        {isSelected && (
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-[3px] bg-[#1C1916]/90 text-[#FCFBF8] text-[0.625rem] font-medium leading-none whitespace-nowrap shadow-xs">
                            {shortLabel}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </>
            )}

            {/* Compact Bottom Controls */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleCamera}
                  className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FCFBF8]/95 backdrop-blur-md text-[#1C1916] text-[0.75rem] font-medium shadow-surface-inset hover:bg-white cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-[#8C2D28]" />
                  <span>{isCameraOpen ? '关闭' : '实拍'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FCFBF8]/95 backdrop-blur-md text-[#1C1916] text-[0.75rem] font-medium shadow-surface-inset hover:bg-white cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-[#8C2D28]" />
                  <span>相册</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {isCalibrating && (
                  <button
                    type="button"
                    onClick={handleAutoCalibrate}
                    aria-label="复位窗框"
                    className="min-h-[34px] inline-flex items-center gap-1 px-3 py-1 rounded-md bg-[#1C1916]/80 backdrop-blur-md text-[#FCFBF8] text-[0.75rem] font-medium hover:bg-[#1C1916] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#E6C280]" />
                    <span>复位</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsCalibrating((v) => !v)}
                  className={`min-h-[34px] inline-flex items-center gap-1 px-3 py-1 rounded-md backdrop-blur-md text-[0.75rem] font-medium cursor-pointer ${
                    isCalibrating
                      ? 'bg-[#8C2D28] text-[#FCFBF8]'
                      : 'bg-[#1C1916]/78 text-[#FCFBF8] hover:bg-[#1C1916]'
                  }`}
                >
                  {isCalibrating ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#E6C280]" />
                      <span>完成</span>
                    </>
                  ) : (
                    <>
                      <Move className="w-3.5 h-3.5 text-[#E6C280]" />
                      <span>校准</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {isCalibrating && (
            <div className="p-2.5 bg-[#FCFBF8] border border-[#DED7C8] rounded-lg flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {CORNER_META.map(({ key, shortLabel }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveCorner(key)}
                    className={`min-h-[32px] px-2.5 text-[0.75rem] rounded-md cursor-pointer ${
                      activeCorner === key
                        ? 'bg-[#1C1916] text-[#FCFBF8] font-medium'
                        : 'text-[#686056] hover:text-[#1C1916]'
                    }`}
                  >
                    {shortLabel}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleNudgeCorner(-2, 0)}
                  aria-label="向左微调"
                  className="min-h-[32px] min-w-[34px] text-[0.75rem] bg-[#F5F2EB] border border-[#DED7C8] rounded-md hover:bg-[#EBE5DA] cursor-pointer"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => handleNudgeCorner(2, 0)}
                  aria-label="向右微调"
                  className="min-h-[32px] min-w-[34px] text-[0.75rem] bg-[#F5F2EB] border border-[#DED7C8] rounded-md hover:bg-[#EBE5DA] cursor-pointer"
                >
                  →
                </button>
                <button
                  type="button"
                  onClick={() => handleNudgeCorner(0, -2)}
                  aria-label="向上微调"
                  className="min-h-[32px] min-w-[34px] text-[0.75rem] bg-[#F5F2EB] border border-[#DED7C8] rounded-md hover:bg-[#EBE5DA] cursor-pointer"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => handleNudgeCorner(0, 2)}
                  aria-label="向下微调"
                  className="min-h-[32px] min-w-[34px] text-[0.75rem] bg-[#F5F2EB] border border-[#DED7C8] rounded-md hover:bg-[#EBE5DA] cursor-pointer"
                >
                  ↓
                </button>
              </div>
            </div>
          )}

          {/* Single Quiet Spec Line */}
          <div className="flex items-center justify-between text-[0.75rem] text-[#686056] px-0.5">
            <span>{selectedScene.sillLabel}</span>
            <span className="font-mono-num">
              {selectedScene.defaultDimensionsCm.width}×{selectedScene.defaultDimensionsCm.height}cm ({glassAreaPct}%)
            </span>
          </div>

          {/* Clean Photo Thumbnail Strip */}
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
                  className="text-left group cursor-pointer space-y-1.5"
                >
                  <div
                    className={`aspect-[4/3] rounded-lg overflow-hidden transition-opacity ${
                      isActive
                        ? 'ring-2 ring-[#8C2D28] ring-offset-2 ring-offset-[#F5F2EB]'
                        : 'border border-[#DED7C8] opacity-90 group-hover:opacity-100'
                    }`}
                  >
                    <img
                      src={scene.imageUrl}
                      alt={scene.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div
                    className={`text-[0.75rem] text-center truncate ${
                      isActive ? 'font-semibold text-[#1C1916]' : 'text-[#686056]'
                    }`}
                  >
                    {scene.name}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right 4 Cols: Unboxed Editorial Preferences Column (Task P1-2) */}
        <section className="lg:col-span-4 divide-y divide-[#DED7C8]">
          {/* 1. Budget */}
          <div className="pb-5 space-y-3">
            <h2 className="font-serif-cn text-[0.9375rem] font-semibold text-[#1C1916]">
              预算
            </h2>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EBE5DA]/90 border border-[#DED7C8] shadow-tray-inset rounded-lg">
              {BUDGET_OPTIONS.map((opt) => {
                const active = preferences.budget === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangePreferences({ ...preferences, budget: opt.id })}
                    className={`min-h-[38px] px-2 text-[0.8125rem] font-mono-num font-medium rounded-md cursor-pointer ${
                      active
                        ? 'bg-[#1C1916] text-[#FCFBF8] shadow-xs'
                        : 'text-[#686056] hover:text-[#1C1916]'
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
            <h2 className="font-serif-cn text-[0.9375rem] font-semibold text-[#1C1916]">
              心境
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {SCENARIO_OPTIONS.map((sc) => {
                const active = preferences.scenario === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onChangePreferences({ ...preferences, scenario: sc.id })}
                    className={`min-h-[44px] px-3 py-2 rounded-lg border text-[0.8125rem] font-medium cursor-pointer ${
                      active
                        ? 'bg-[#1C1916] text-[#FCFBF8] border-[#1C1916] shadow-xs'
                        : 'bg-[#FCFBF8]/80 text-[#1C1916] border-[#DED7C8] hover:bg-[#FCFBF8]'
                    }`}
                  >
                    {sc.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Color Style */}
          <div className="py-5 space-y-3">
            <h2 className="font-serif-cn text-[0.9375rem] font-semibold text-[#1C1916]">
              色系
            </h2>
            <div className="space-y-2">
              {COLOR_STYLE_OPTIONS.map((style) => {
                const active = preferences.colorStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => onChangePreferences({ ...preferences, colorStyle: style.id })}
                    className={`w-full min-h-[46px] px-3.5 py-2 rounded-lg border flex items-center justify-between gap-3 cursor-pointer ${
                      active
                        ? 'bg-[#FCFBF8] border-[1.5px] border-[#8C2D28] text-[#1C1916] shadow-xs'
                        : 'bg-[#FCFBF8]/70 border-[#DED7C8] hover:bg-[#FCFBF8] text-[#686056]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-1.5 h-1.5 rounded-xs ${
                          active ? 'bg-[#8C2D28]' : 'bg-[#DED7C8]'
                        }`}
                      />
                      <span
                        className={`text-[0.8125rem] ${
                          active ? 'font-semibold text-[#1C1916]' : 'font-medium'
                        }`}
                      >
                        {style.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {style.swatches.map((hex, i) => (
                        <span
                          key={i}
                          style={{ backgroundColor: hex }}
                          className="w-4 h-5 rounded-[2px] border border-[#3A2416]/35"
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
              className="w-full min-h-[46px] py-2.5 px-5 bg-[#8C2D28] hover:bg-[#762420] text-[#FCFBF8] text-[0.875rem] font-medium rounded-lg shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#E6C280]" />
              <span>生成光影方案</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
