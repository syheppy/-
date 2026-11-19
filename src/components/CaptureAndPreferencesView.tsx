import React, { useRef, useState } from 'react';
import {
  Camera,
  Upload,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Move,
} from 'lucide-react';
import {
  BudgetRange,
  ColorStyle,
  QuadCorners,
  UsageScenario,
  UserPreferences,
  WINDOW_SCENE_PRESETS,
  WindowScenePreset,
  calculatePolygonAreaPercentage,
  clampCornerPoints,
} from '../utils/yiyuLogic';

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
  { id: '100-300', priceRange: '¥100-300' },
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
    title: '西关经典撞色',
    swatches: ['#B8332A', '#E09F3E', '#1D4E89', '#2A6F4E'],
  },
  {
    id: 'modern-muted',
    title: '现代低饱和',
    swatches: ['#D48C84', '#7A9A95', '#E6C280', '#9B8EA9'],
  },
  {
    id: 'frosted-clear',
    title: '清透磨砂留白',
    swatches: ['#F2EFE9', '#DCE8E3', '#E6C280', '#FFFFFF'],
  },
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
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [draggingCorner, setDraggingCorner] = useState<keyof QuadCorners | null>(null);
  const [activeCorner, setActiveCorner] = useState<keyof QuadCorners>('tl');
  const [showNudgePad, setShowNudgePad] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraStatusMsg, setCameraStatusMsg] = useState<string | null>(null);
  const [scanPulse, setScanPulse] = useState(false);

  const glassAreaPct = calculatePolygonAreaPercentage(corners);
  const activePhotoUrl = selectedScene.customImageUrl || selectedScene.imageUrl;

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
          name: `实拍 · ${file.name.slice(0, 8)}`,
          subtitle: '本地相册',
          sillType: 'flat',
          sillLabel: '实拍窗型',
          daylightStatus: '自然采光',
          orientation: '实拍朝向',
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
        setCameraStatusMsg('框入窗户后点击定格');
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
    handleAutoCalibrate();
  };

  const polygonPointsStr = `${corners.tl.x},${corners.tl.y} ${corners.tr.x},${corners.tr.y} ${corners.br.x},${corners.br.y} ${corners.bl.x},${corners.bl.y}`;

  return (
    <div className="space-y-6 lg:space-y-10">
      <h1 className="sr-only">一扇窗的西关流光</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left 7 Cols: Pure Photographic Viewfinder */}
        <section className="lg:col-span-7 space-y-5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            aria-label="上传本地窗户照片"
          />

          {isCameraOpen && (
            <div className="p-3.5 bg-[#191816] text-[#FAF8F4] rounded-2xl space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#E6C280] truncate">{cameraStatusMsg}</span>
                <button
                  type="button"
                  onClick={handleCaptureCameraFrame}
                  className="min-h-[40px] px-4 py-1.5 text-xs font-medium bg-[#8C2D28] text-white rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
                >
                  定格
                </button>
              </div>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-44 object-cover rounded-xl bg-black/40"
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
            className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#EDE9E0] ring-1 ring-[#1E1B18]/8 shadow-stage-inset select-none touch-none"
          >
            <img
              src={activePhotoUrl}
              alt={selectedScene.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B18]/55 via-[#1E1B18]/10 to-transparent pointer-events-none" />

            {/* Delicate Glass Boundary Quad */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <polygon
                points={polygonPointsStr}
                fill={scanPulse ? 'rgba(198, 157, 83, 0.28)' : 'rgba(252, 251, 248, 0.14)'}
                stroke="#F5E5C0"
                strokeWidth="0.6"
                strokeDasharray="1.8,1.2"
              />
            </svg>

            {/* 44px Touch Corner Handles */}
            {(
              [
                { key: 'tl', label: '左上角 TL' },
                { key: 'tr', label: '右上角 TR' },
                { key: 'br', label: '右下角 BR' },
                { key: 'bl', label: '左下角 BL' },
              ] as const
            ).map(({ key, label }) => {
              const pt = corners[key];
              const isSelected = activeCorner === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={`校准控制点 ${label}`}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setActiveCorner(key);
                    setDraggingCorner(key);
                  }}
                  onClick={() => setActiveCorner(key)}
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center cursor-grab active:cursor-grabbing"
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center transition-transform shadow-sm ${
                      isSelected
                        ? 'bg-[#8C2D28] text-[#FCFBF8] ring-4 ring-[#FCFBF8]/55 scale-110'
                        : 'bg-[#FCFBF8]/95 text-[#1E1B18] border border-[#C69D53]'
                    }`}
                  >
                    <span className="text-[7px] font-mono-num font-semibold uppercase">
                      {key}
                    </span>
                  </span>
                </button>
              );
            })}

            {/* Bottom Floating Minimal Controls */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleCamera}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FCFBF8]/92 backdrop-blur-md text-[#1E1B18] text-xs font-medium shadow-surface-inset hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-[#8C2D28]" />
                  <span>{isCameraOpen ? '关闭' : '实拍'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FCFBF8]/92 backdrop-blur-md text-[#1E1B18] text-xs font-medium shadow-surface-inset hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-[#8C2D28]" />
                  <span>相册</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleAutoCalibrate}
                  aria-label="自动对齐"
                  className="min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1E1B18]/75 backdrop-blur-md text-[#FCFBF8] text-xs font-medium hover:bg-[#1E1B18] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#E6C280]" />
                  <span>对齐</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowNudgePad((v) => !v)}
                  className={`min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 rounded-full backdrop-blur-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    showNudgePad
                      ? 'bg-[#8C2D28] text-[#FCFBF8]'
                      : 'bg-[#1E1B18]/75 text-[#FCFBF8] hover:bg-[#1E1B18]'
                  }`}
                >
                  <Move className="w-3.5 h-3.5" />
                  <span>微调</span>
                </button>
              </div>
            </div>
          </div>

          {/* Minimal Spec Line (No Box) */}
          <div className="flex items-center justify-between text-xs text-[#6E675E] px-0.5">
            <span>{selectedScene.sillLabel}</span>
            <span className="font-mono-num">
              {selectedScene.defaultDimensionsCm.width}×{selectedScene.defaultDimensionsCm.height}cm · 采光 {glassAreaPct}%
            </span>
          </div>

          {showNudgePad && (
            <div className="py-2 flex flex-wrap items-center justify-between gap-2 border-y border-[#E3DFD6]">
              <div className="flex items-center gap-1">
                {(['tl', 'tr', 'br', 'bl'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setActiveCorner(k)}
                    className={`min-h-[38px] min-w-[38px] px-2 text-xs font-mono-num rounded-lg transition-colors cursor-pointer ${
                      activeCorner === k
                        ? 'bg-[#1E1B18] text-[#FCFBF8]'
                        : 'text-[#6E675E] hover:text-[#1E1B18]'
                    }`}
                  >
                    {k.toUpperCase()}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleNudgeCorner(-2, 0)}
                  aria-label="向左微调角点"
                  className="min-h-[38px] min-w-[38px] text-xs bg-[#FCFBF8] border border-[#E3DFD6] shadow-surface-inset rounded-lg hover:bg-[#EDE9E0] cursor-pointer"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => handleNudgeCorner(2, 0)}
                  aria-label="向右微调角点"
                  className="min-h-[38px] min-w-[38px] text-xs bg-[#FCFBF8] border border-[#E3DFD6] shadow-surface-inset rounded-lg hover:bg-[#EDE9E0] cursor-pointer"
                >
                  →
                </button>
                <button
                  type="button"
                  onClick={() => handleNudgeCorner(0, -2)}
                  aria-label="向上微调角点"
                  className="min-h-[38px] min-w-[38px] text-xs bg-[#FCFBF8] border border-[#E3DFD6] shadow-surface-inset rounded-lg hover:bg-[#EDE9E0] cursor-pointer"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => handleNudgeCorner(0, 2)}
                  aria-label="向下微调角点"
                  className="min-h-[38px] min-w-[38px] text-xs bg-[#FCFBF8] border border-[#E3DFD6] shadow-surface-inset rounded-lg hover:bg-[#EDE9E0] cursor-pointer"
                >
                  ↓
                </button>
              </div>
            </div>
          )}

          {/* Unboxed Clean Photo Thumbnail Strip */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            {WINDOW_SCENE_PRESETS.map((scene) => {
              const isActive = selectedScene.id === scene.id;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => {
                    onSelectScene(scene);
                    onChangeCorners(scene.defaultCorners);
                  }}
                  className="text-left group cursor-pointer space-y-1.5"
                >
                  <div
                    className={`aspect-[4/3] rounded-xl overflow-hidden transition-all ${
                      isActive
                        ? 'ring-2 ring-[#8C2D28] ring-offset-2 ring-offset-[#F7F5F0] shadow-stage-inset'
                        : 'border border-[#DDD6C8] shadow-surface-inset opacity-90 group-hover:opacity-100'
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
                    className={`text-[11px] truncate text-center ${
                      isActive ? 'font-semibold text-[#1E1B18]' : 'text-[#6E675E]'
                    }`}
                  >
                    {scene.name}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right 5 Cols: Airy Unboxed Editorial Preferences */}
        <section className="lg:col-span-5 divide-y divide-[#E3DFD6]">
          {/* 1. Budget Segmented Strip */}
          <div className="pb-6 space-y-3">
            <div className="flex items-center justify-between text-xs text-[#6E675E]">
              <span>预算</span>
              <span>免打孔可带走</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EDE9E0]/90 border border-[#E3DFD6] shadow-tray-inset rounded-full">
              {BUDGET_OPTIONS.map((opt) => {
                const active = preferences.budget === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangePreferences({ ...preferences, budget: opt.id })}
                    className={`min-h-[40px] px-2 text-xs font-mono-num font-medium rounded-full transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1E1B18] text-[#FCFBF8] shadow-[0_1px_2px_rgba(30,27,24,0.2)]'
                        : 'text-[#6E675E] hover:text-[#1E1B18]'
                    }`}
                  >
                    {opt.priceRange}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Scenario Minimal Grid */}
          <div className="py-6 space-y-3">
            <div className="text-xs text-[#6E675E]">心境</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
              {SCENARIO_OPTIONS.map((sc) => {
                const active = preferences.scenario === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onChangePreferences({ ...preferences, scenario: sc.id })}
                    className={`min-h-[44px] px-4 py-2.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1E1B18] text-[#FCFBF8] border border-[#1E1B18] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_6px_-2px_rgba(30,27,24,0.25)]'
                        : 'bg-[#FCFBF8] border border-[#E3DFD6] shadow-surface-inset text-[#1E1B18] hover:border-[#C8BFB0] hover:bg-white'
                    }`}
                  >
                    {sc.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Color Style Quiet Rows (Ivory contrast so stained-glass dots sing) */}
          <div className="py-6 space-y-3">
            <div className="text-xs text-[#6E675E]">色系</div>
            <div className="space-y-2">
              {COLOR_STYLE_OPTIONS.map((style) => {
                const active = preferences.colorStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => onChangePreferences({ ...preferences, colorStyle: style.id })}
                    className={`w-full min-h-[48px] px-4 py-2 rounded-xl transition-all flex items-center justify-between gap-3 cursor-pointer ${
                      active
                        ? 'bg-[#FCFBF8] border-[1.5px] border-[#8C2D28] text-[#1E1B18] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1px_3px_rgba(140,45,40,0.06),0_2px_8px_-4px_rgba(140,45,40,0.18)]'
                        : 'bg-[#FCFBF8]/75 border border-[#E3DFD6] shadow-surface-inset hover:bg-[#FCFBF8] text-[#6E675E] hover:text-[#1E1B18]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-1.5 h-1.5 rounded-full transition-colors ${
                          active ? 'bg-[#8C2D28]' : 'bg-transparent'
                        }`}
                      />
                      <span className={`text-xs ${active ? 'font-semibold text-[#1E1B18]' : 'font-medium'}`}>
                        {style.title}
                      </span>
                    </div>
                    <div className="flex items-center -space-x-1 shrink-0">
                      {style.swatches.map((hex, i) => (
                        <span
                          key={i}
                          style={{ backgroundColor: hex }}
                          className="w-4 h-4 rounded-full border border-[#1E1B18]/15 shadow-2xs"
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Action CTA */}
          <div className="pt-6">
            <button
              type="button"
              onClick={onGenerateAndPreview}
              className="w-full min-h-[50px] py-3.5 px-5 bg-[#8C2D28] hover:bg-[#762420] active:scale-[0.99] text-[#FCFBF8] text-sm font-medium rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_6px_18px_-6px_rgba(140,45,40,0.45)] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#E6C280]" />
              <span>生成方案并预览光影</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
