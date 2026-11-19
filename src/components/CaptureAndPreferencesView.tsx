import React, { useRef, useState } from 'react';
import {
  Camera,
  Upload,
  RotateCcw,
  Sparkles,
  Move,
  Eye,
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

const BUDGET_OPTIONS: { id: BudgetRange; priceRange: string; desc: string }[] = [
  { id: 'under-100', priceRange: '¥100 内', desc: '静电彩玻贴单品轻改' },
  { id: '100-300', priceRange: '¥100–300', desc: '窗贴 + 氛围夜灯 + 茶席' },
  { id: 'over-300', priceRange: '¥300+', desc: '磁吸亚克力花格全套升级' },
];

const SCENARIO_OPTIONS: { id: UsageScenario; title: string; subtitle: string }[] = [
  { id: 'tea-daydream', title: '喝茶发呆', subtitle: '午后暖红斜阳与草席茶隅' },
  { id: 'reading-work', title: '阅读办公', subtitle: '柔化眩光，保留书桌高照度' },
  { id: 'privacy-shield', title: '遮挡杂景', subtitle: '高遮蔽水波冰裂，防对楼窥视' },
  { id: 'night-vibe', title: '夜间氛围', subtitle: '2700K 暖光映衬花格晚间角落' },
];

const COLOR_STYLE_OPTIONS: {
  id: ColorStyle;
  title: string;
  subtitle: string;
  swatches: string[];
}[] = [
  {
    id: 'classic-contrast',
    title: '西关经典撞色',
    subtitle: '胭脂红、琥珀黄与苏打蓝绿的传统四色满洲格',
    swatches: ['#B8332A', '#E09F3E', '#1D4E89', '#2A6F4E'],
  },
  {
    id: 'modern-muted',
    title: '现代低饱和',
    subtitle: '灰粉、天青与燕麦黄，适配原木与极简出租屋',
    swatches: ['#D48C84', '#7A9A95', '#E6C280', '#9B8EA9'],
  },
  {
    id: 'frosted-clear',
    title: '清透磨砂留白',
    subtitle: '米白磨砂为主，仅点缀局部琥珀金花心',
    swatches: ['#F2EFE9', '#DCE8E3', '#E6C280', '#FFFFFF'],
  },
];

const CORNER_META: {
  key: keyof QuadCorners;
  shortLabel: string;
  fullLabel: string;
}[] = [
  { key: 'tl', shortLabel: '左上', fullLabel: '左上角控制点' },
  { key: 'tr', shortLabel: '右上', fullLabel: '右上角控制点' },
  { key: 'br', shortLabel: '右下', fullLabel: '右下角控制点' },
  { key: 'bl', shortLabel: '左下', fullLabel: '左下角控制点' },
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
  const [showLatticeGuide, setShowLatticeGuide] = useState(true);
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
          name: `实拍窗景（${file.name.slice(0, 8)}）`,
          subtitle: '本地实拍上传',
          sillType: 'flat',
          sillLabel: '实拍自测窗台',
          daylightStatus: '自然采光实况',
          orientation: '自定义朝向',
          outsideViewIssue: '待彩玻柔化窗外杂景',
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
    setCameraStatusMsg('正在打开取景镜头...');
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (videoRef.current) videoRef.current.srcObject = stream;
        setCameraStatusMsg('将窗户对准取景框后点击「定格窗景」');
      } else {
        setCameraStatusMsg('当前环境已启用模拟取景');
      }
    } catch {
      setCameraStatusMsg('当前环境已启用模拟取景');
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

  // Interpolate bilinear grid points inside the quad for authentic Manchurian muntin preview guide
  const lerpPt = (u: number, v: number) => {
    const topX = corners.tl.x + (corners.tr.x - corners.tl.x) * u;
    const topY = corners.tl.y + (corners.tr.y - corners.tl.y) * u;
    const botX = corners.bl.x + (corners.br.x - corners.bl.x) * u;
    const botY = corners.bl.y + (corners.br.y - corners.bl.y) * u;
    return {
      x: topX + (botX - topX) * v,
      y: topY + (botY - topY) * v,
    };
  };

  const midTop = lerpPt(0.5, 0);
  const midBot = lerpPt(0.5, 1);
  const midLeft = lerpPt(0, 0.5);
  const midRight = lerpPt(1, 0.5);
  const innerTL = lerpPt(0.24, 0.24);
  const innerTR = lerpPt(0.76, 0.24);
  const innerBR = lerpPt(0.76, 0.76);
  const innerBL = lerpPt(0.24, 0.76);

  const activeStyleMeta =
    COLOR_STYLE_OPTIONS.find((s) => s.id === preferences.colorStyle) ||
    COLOR_STYLE_OPTIONS[0];

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Editorial Section Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#DED7C8]">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[0.75rem] text-[#8C2D28] font-medium">
            <span className="font-serif-cn px-1.5 py-0.5 bg-[#8C2D28]/10 border border-[#8C2D28]/25 rounded-[3px] leading-none">
              工序壹
            </span>
            <span>窗框四角透视定界与租房改造偏好</span>
          </div>
          <h1 className="font-serif-cn text-[clamp(1.375rem,1.1rem+1.1vw,1.875rem)] font-semibold text-[#1C1916] tracking-tight">
            拾窗定界，引西关彩光入室
          </h1>
        </div>
        <p className="text-[0.8125rem] text-[#686056] max-w-[44ch]">
          拖动窗框四角锚点贴合玻璃边缘，工作台将自动换算三维透视矩阵与免打孔静电彩玻方案。
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left 7 Cols: Photographic Viewfinder & Architectural Spec Ledger */}
        <section className="lg:col-span-7 space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            aria-label="上传本地窗户照片"
          />

          {isCameraOpen && (
            <div className="p-3.5 bg-[#1C1916] text-[#FCFBF8] rounded-lg border border-[#3A2416] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[0.75rem] text-[#E6C280] truncate">{cameraStatusMsg}</span>
                <button
                  type="button"
                  onClick={handleCaptureCameraFrame}
                  className="min-h-[38px] px-4 py-1.5 text-[0.75rem] font-medium bg-[#8C2D28] text-white rounded-md shrink-0 cursor-pointer"
                >
                  定格窗景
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
            className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#EBE5DA] border border-[#3A2416]/20 shadow-stage-inset select-none touch-none"
          >
            <img
              src={activePhotoUrl}
              alt={selectedScene.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C1916]/60 via-[#1C1916]/10 to-transparent pointer-events-none" />

            {/* Top-left Scene Badge */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#1C1916]/75 backdrop-blur-md text-[#FCFBF8] text-[0.75rem] border border-white/15">
                <span className="w-2 h-2 rounded-xs bg-[#C69D53]" />
                <span className="font-medium">{selectedScene.name}</span>
                <span className="text-white/50">|</span>
                <span className="text-[#E6C280]">{selectedScene.orientation}</span>
              </div>

              <button
                type="button"
                onClick={() => setShowLatticeGuide((v) => !v)}
                className="pointer-events-auto min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1C1916]/75 backdrop-blur-md text-[#FCFBF8] text-[0.6875rem] border border-white/15 hover:bg-[#1C1916] cursor-pointer"
              >
                <Eye className="w-3 h-3 text-[#E6C280]" />
                <span>{showLatticeGuide ? '隐藏花格参考' : '显示花格参考'}</span>
              </button>
            </div>

            {/* Calibrated Glass Quad & Live Manchurian Muntin Joinery Guide */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <polygon
                points={polygonPointsStr}
                fill={
                  scanPulse
                    ? 'rgba(198, 157, 83, 0.30)'
                    : showLatticeGuide
                    ? 'rgba(184, 51, 42, 0.08)'
                    : 'rgba(252, 251, 248, 0.12)'
                }
                stroke="#F5E5C0"
                strokeWidth="0.65"
                strokeDasharray="1.8,1.1"
              />

              {showLatticeGuide && (
                <g opacity="0.72">
                  {/* Outer corner colored glass hints */}
                  <polygon
                    points={`${corners.tl.x},${corners.tl.y} ${midTop.x},${midTop.y} ${innerTL.x},${innerTL.y} ${midLeft.x},${midLeft.y}`}
                    fill={activeStyleMeta.swatches[2]}
                    fillOpacity="0.16"
                  />
                  <polygon
                    points={`${midTop.x},${midTop.y} ${corners.tr.x},${corners.tr.y} ${midRight.x},${midRight.y} ${innerTR.x},${innerTR.y}`}
                    fill={activeStyleMeta.swatches[1]}
                    fillOpacity="0.16"
                  />
                  <polygon
                    points={`${innerTL.x},${innerTL.y} ${innerTR.x},${innerTR.y} ${innerBR.x},${innerBR.y} ${innerBL.x},${innerBL.y}`}
                    fill={activeStyleMeta.swatches[0]}
                    fillOpacity="0.18"
                    stroke="#F5E5C0"
                    strokeWidth="0.45"
                  />
                  {/* Center cross muntin lines */}
                  <line
                    x1={midTop.x}
                    y1={midTop.y}
                    x2={midBot.x}
                    y2={midBot.y}
                    stroke="#F5E5C0"
                    strokeWidth="0.4"
                    strokeDasharray="1,1"
                  />
                  <line
                    x1={midLeft.x}
                    y1={midLeft.y}
                    x2={midRight.x}
                    y2={midRight.y}
                    stroke="#F5E5C0"
                    strokeWidth="0.4"
                    strokeDasharray="1,1"
                  />
                </g>
              )}
            </svg>

            {/* 44px Touch Corner Handles with Chinese Natural Labels */}
            {CORNER_META.map(({ key, shortLabel, fullLabel }) => {
              const pt = corners[key];
              const isSelected = activeCorner === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={`校准控制点 ${fullLabel}`}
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
                    className={`px-1.5 py-0.5 rounded-[4px] flex items-center justify-center transition-transform shadow-sm ${
                      isSelected
                        ? 'bg-[#8C2D28] text-[#FCFBF8] ring-2 ring-[#FCFBF8] scale-110'
                        : 'bg-[#FCFBF8]/95 text-[#1C1916] border border-[#3A2416]/40'
                    }`}
                  >
                    <span className="text-[0.625rem] font-medium leading-none whitespace-nowrap">
                      {shortLabel}
                    </span>
                  </span>
                </button>
              );
            })}

            {/* Bottom Floating Viewfinder Controls */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleCamera}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FCFBF8]/95 backdrop-blur-md text-[#1C1916] text-[0.75rem] font-medium shadow-surface-inset hover:bg-white cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-[#8C2D28]" />
                  <span>{isCameraOpen ? '关闭镜头' : '实拍取景'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FCFBF8]/95 backdrop-blur-md text-[#1C1916] text-[0.75rem] font-medium shadow-surface-inset hover:bg-white cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-[#8C2D28]" />
                  <span>上传窗照</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleAutoCalibrate}
                  aria-label="自动对齐窗框"
                  className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#1C1916]/80 backdrop-blur-md text-[#FCFBF8] text-[0.75rem] font-medium hover:bg-[#1C1916] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#E6C280]" />
                  <span>复位窗框</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowNudgePad((v) => !v)}
                  className={`min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-md backdrop-blur-md text-[0.75rem] font-medium cursor-pointer ${
                    showNudgePad
                      ? 'bg-[#8C2D28] text-[#FCFBF8]'
                      : 'bg-[#1C1916]/80 text-[#FCFBF8] hover:bg-[#1C1916]'
                  }`}
                >
                  <Move className="w-3.5 h-3.5" />
                  <span>方向微调</span>
                </button>
              </div>
            </div>
          </div>

          {showNudgePad && (
            <div className="p-3 bg-[#FCFBF8] border border-[#DED7C8] rounded-lg flex flex-wrap items-center justify-between gap-2 shadow-surface-inset">
              <div className="flex items-center gap-1.5">
                <span className="text-[0.75rem] text-[#686056] mr-1">选择角点：</span>
                {CORNER_META.map(({ key, shortLabel }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveCorner(key)}
                    className={`min-h-[34px] px-2.5 text-[0.75rem] rounded-md cursor-pointer ${
                      activeCorner === key
                        ? 'bg-[#1C1916] text-[#FCFBF8] font-medium'
                        : 'bg-[#EBE5DA]/70 text-[#686056] hover:text-[#1C1916]'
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
                  aria-label="向左微调角点"
                  className="min-h-[34px] min-w-[36px] text-[0.75rem] bg-[#F5F2EB] border border-[#DED7C8] rounded-md hover:bg-[#EBE5DA] cursor-pointer"
                >
                  左移
                </button>
                <button
                  type="button"
                  onClick={() => handleNudgeCorner(2, 0)}
                  aria-label="向右微调角点"
                  className="min-h-[34px] min-w-[36px] text-[0.75rem] bg-[#F5F2EB] border border-[#DED7C8] rounded-md hover:bg-[#EBE5DA] cursor-pointer"
                >
                  右移
                </button>
                <button
                  type="button"
                  onClick={() => handleNudgeCorner(0, -2)}
                  aria-label="向上微调角点"
                  className="min-h-[34px] min-w-[36px] text-[0.75rem] bg-[#F5F2EB] border border-[#DED7C8] rounded-md hover:bg-[#EBE5DA] cursor-pointer"
                >
                  上移
                </button>
                <button
                  type="button"
                  onClick={() => handleNudgeCorner(0, 2)}
                  aria-label="向下微调角点"
                  className="min-h-[34px] min-w-[36px] text-[0.75rem] bg-[#F5F2EB] border border-[#DED7C8] rounded-md hover:bg-[#EBE5DA] cursor-pointer"
                >
                  下移
                </button>
              </div>
            </div>
          )}

          {/* Structured Architectural Window Spec Ledger (Replaces flat A · B · C text) */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 bg-[#FCFBF8] border border-[#DED7C8] rounded-lg shadow-surface-inset divide-y sm:divide-y-0 sm:divide-x divide-[#DED7C8]">
            <div className="p-3 space-y-0.5">
              <dt className="text-[0.6875rem] text-[#686056]">窗台形制</dt>
              <dd className="text-[0.75rem] font-medium text-[#1C1916] truncate">
                {selectedScene.sillLabel}
              </dd>
            </div>
            <div className="p-3 space-y-0.5">
              <dt className="text-[0.6875rem] text-[#686056]">自然采光</dt>
              <dd className="text-[0.75rem] font-medium text-[#1C1916] truncate">
                {selectedScene.daylightStatus}
              </dd>
            </div>
            <div className="p-3 space-y-0.5">
              <dt className="text-[0.6875rem] text-[#686056]">窗外改造痛点</dt>
              <dd className="text-[0.75rem] font-medium text-[#8C2D28] truncate">
                {selectedScene.outsideViewIssue}
              </dd>
            </div>
            <div className="p-3 space-y-0.5">
              <dt className="text-[0.6875rem] text-[#686056]">实测窗幅与透光面</dt>
              <dd className="text-[0.75rem] font-mono-num font-semibold text-[#1C1916]">
                {selectedScene.defaultDimensionsCm.width}×{selectedScene.defaultDimensionsCm.height}cm ({glassAreaPct}%)
              </dd>
            </div>
          </dl>

          {/* 3 Typical Cantonese Rental Window Presets */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-[0.75rem] text-[#686056]">
              <span>切换典型租房窗型样本</span>
              <span>点击样本自动载入窗框透视点</span>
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
                    }}
                    className={`text-left group cursor-pointer rounded-lg p-2 border transition-all ${
                      isActive
                        ? 'bg-[#FCFBF8] border-[#8C2D28] ring-1 ring-[#8C2D28] shadow-surface-inset'
                        : 'bg-[#FCFBF8]/60 border-[#DED7C8] hover:bg-[#FCFBF8]'
                    }`}
                  >
                    <div className="aspect-[4/3] rounded-md overflow-hidden mb-2 bg-[#EBE5DA]">
                      <img
                        src={scene.imageUrl}
                        alt={scene.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      />
                    </div>
                    <div
                      className={`text-[0.75rem] truncate ${
                        isActive ? 'font-semibold text-[#1C1916]' : 'font-medium text-[#1C1916]/85'
                      }`}
                    >
                      {scene.name}
                    </div>
                    <div className="text-[0.6875rem] text-[#686056] truncate mt-0.5">
                      {scene.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right 5 Cols: Wooden Joinery Workbench Preferences */}
        <section className="lg:col-span-5 bg-[#FCFBF8] border border-[#DED7C8] rounded-xl p-5 sm:p-6 shadow-surface-inset divide-y divide-[#DED7C8]">
          {/* 1. Budget Tier */}
          <div className="pb-5 space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif-cn text-[1rem] font-semibold text-[#1C1916]">
                一、轻改造预算档位
              </h2>
              <span className="text-[0.6875rem] text-[#2B6B4F] font-medium">
                100% 免打孔可无损退租
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {BUDGET_OPTIONS.map((opt) => {
                const active = preferences.budget === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangePreferences({ ...preferences, budget: opt.id })}
                    className={`min-h-[58px] p-2.5 rounded-lg border text-left flex flex-col justify-between cursor-pointer ${
                      active
                        ? 'bg-[#1C1916] text-[#FCFBF8] border-[#1C1916] shadow-sm'
                        : 'bg-[#F5F2EB]/70 text-[#1C1916] border-[#DED7C8] hover:bg-[#F5F2EB]'
                    }`}
                  >
                    <span className="text-[0.8125rem] font-mono-num font-semibold">
                      {opt.priceRange}
                    </span>
                    <span
                      className={`text-[0.6875rem] leading-tight mt-1 ${
                        active ? 'text-[#E6C280]' : 'text-[#686056]'
                      }`}
                    >
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Usage Scenario */}
          <div className="py-5 space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif-cn text-[1rem] font-semibold text-[#1C1916]">
                二、窗边日常心境
              </h2>
              <span className="text-[0.6875rem] text-[#686056]">决定花格疏密与软装器物</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {SCENARIO_OPTIONS.map((sc) => {
                const active = preferences.scenario === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onChangePreferences({ ...preferences, scenario: sc.id })}
                    className={`min-h-[60px] p-3 rounded-lg border text-left space-y-1 cursor-pointer ${
                      active
                        ? 'bg-[#1C1916] text-[#FCFBF8] border-[#1C1916] shadow-sm'
                        : 'bg-[#F5F2EB]/70 text-[#1C1916] border-[#DED7C8] hover:bg-[#F5F2EB]'
                    }`}
                  >
                    <div className="text-[0.8125rem] font-semibold">{sc.title}</div>
                    <div
                      className={`text-[0.6875rem] leading-snug ${
                        active ? 'text-[#FCFBF8]/80' : 'text-[#686056]'
                      }`}
                    >
                      {sc.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Stained-Glass Color Palette */}
          <div className="py-5 space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif-cn text-[1rem] font-semibold text-[#1C1916]">
                三、满洲窗彩玻色系
              </h2>
              <span className="text-[0.6875rem] text-[#686056]">四区原色光谱透射</span>
            </div>
            <div className="space-y-2">
              {COLOR_STYLE_OPTIONS.map((style) => {
                const active = preferences.colorStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => onChangePreferences({ ...preferences, colorStyle: style.id })}
                    className={`w-full p-3 rounded-lg border text-left flex items-center justify-between gap-3 cursor-pointer ${
                      active
                        ? 'bg-[#FCFBF8] border-[1.5px] border-[#8C2D28] shadow-[0_2px_8px_-4px_rgba(140,45,40,0.2)]'
                        : 'bg-[#F5F2EB]/70 border-[#DED7C8] hover:bg-[#F5F2EB]'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-xs shrink-0 ${
                            active ? 'bg-[#8C2D28]' : 'bg-[#DED7C8]'
                          }`}
                        />
                        <span className="text-[0.8125rem] font-semibold text-[#1C1916]">
                          {style.title}
                        </span>
                      </div>
                      <p className="text-[0.6875rem] text-[#686056] pl-4 truncate">
                        {style.subtitle}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {style.swatches.map((hex, i) => (
                        <span
                          key={i}
                          style={{ backgroundColor: hex }}
                          className="w-4 h-5 rounded-[2px] border border-[#3A2416]/35 shadow-2xs"
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Action CTA (No generic trailing arrow, clear action signposting) */}
          <div className="pt-5">
            <button
              type="button"
              onClick={onGenerateAndPreview}
              className="w-full min-h-[48px] py-3 px-5 bg-[#8C2D28] hover:bg-[#762420] text-[#FCFBF8] text-[0.875rem] font-medium rounded-lg shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_6px_16px_-6px_rgba(140,45,40,0.45)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#E6C280]" />
              <span>生成三套满洲窗方案并推演光影</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
