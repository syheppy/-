import React, { useEffect, useRef, useState } from 'react';
import {
  SpatialScanResult,
  analyzeWindowPhotoSpatial,
} from '../../utils/windowSpatialAnalyzer';
import {
  GlassTexture,
  PatternId,
  QuadCorners,
  WindowScenePreset,
} from '../../utils/yiyuLogic';
import {
  AppScreenId,
  STUDIO_ROOMS,
} from '../../utils/yiyuStudioCatalog';
import { RealOpticalRoomStage } from '../RealOpticalRoomStage';

export interface SpatialCaptureScreenProps {
  scene: WindowScenePreset;
  corners: QuadCorners;
  patternId: PatternId;
  glassTexture: GlassTexture;
  regionColors: Record<string, string>;
  useCustomColors: boolean;
  timeVal: number;
  isScanning: boolean;
  scanDone: boolean;
  scanTelemetry: SpatialScanResult | null;
  onSelectPresetRoom: (preset: WindowScenePreset) => void;
  onCapturedCustomScene: (
    customScene: WindowScenePreset,
    scanResult: SpatialScanResult
  ) => void;
  onTriggerPresetScan: () => void;
  onResetScan: () => void;
  onChangeCorners: (corners: QuadCorners) => void;
  onTriggerPhotoUpload: () => void;
  onNavigate: (screen: AppScreenId) => void;
}

export const SpatialCaptureScreen: React.FC<SpatialCaptureScreenProps> = ({
  scene,
  corners,
  patternId,
  glassTexture,
  regionColors,
  useCustomColors,
  timeVal,
  isScanning,
  scanDone,
  scanTelemetry,
  onSelectPresetRoom,
  onCapturedCustomScene,
  onTriggerPresetScan,
  onResetScan,
  onChangeCorners,
  onTriggerPhotoUpload,
  onNavigate,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isCameraLive, setIsCameraLive] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>(
    'environment'
  );
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [showGhostPreview, setShowGhostPreview] = useState(true);
  const [localCapturing, setLocalCapturing] = useState(false);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraLive(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const startLiveCamera = async (
    nextFacing: 'environment' | 'user' = facingMode
  ) => {
    setCameraError(null);
    setIsCalibrating(false);

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('当前浏览器不支持相机直连，请从相册选图');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: nextFacing },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraLive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError('未开启相机权限，可点击右上角从相册选图');
      setIsCameraLive(false);
    }
  };

  const handleFlipCamera = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    if (isCameraLive) {
      startLiveCamera(next);
    }
  };

  const handleShutterPress = async () => {
    if (isScanning || localCapturing) return;

    if (isCameraLive && videoRef.current) {
      const video = videoRef.current;
      const vw = video.videoWidth || 960;
      const vh = video.videoHeight || 720;

      setLocalCapturing(true);
      const canvas = document.createElement('canvas');
      canvas.width = vw;
      canvas.height = vh;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (facingMode === 'user') {
          ctx.translate(vw, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, vw, vh);
      }
      const frameDataUrl = canvas.toDataURL('image/jpeg', 0.92);
      stopCameraStream();

      const spatial = await analyzeWindowPhotoSpatial(frameDataUrl);
      const customScene: WindowScenePreset = {
        id: 'custom-camera-capture',
        name: spatial.windowTypeLabel,
        subtitle: spatial.orientLabel,
        sillType: spatial.sillType,
        sillLabel: spatial.windowTypeLabel,
        daylightStatus: spatial.orientLabel,
        orientation: spatial.orientLabel,
        outsideViewIssue: '实拍窗框贴合',
        imageUrl: frameDataUrl,
        customImageUrl: frameDataUrl,
        defaultCorners: spatial.corners,
        defaultDimensionsCm: spatial.dimensionsCm,
      };

      setLocalCapturing(false);
      setShowGhostPreview(true);
      onCapturedCustomScene(customScene, spatial);
      return;
    }

    setShowGhostPreview(true);
    onTriggerPresetScan();
  };

  const matchedPresetMeta = STUDIO_ROOMS.find((r) => r.id === scene.id);
  const displayType = scanTelemetry
    ? scanTelemetry.windowTypeLabel
    : matchedPresetMeta?.short || scene.sillLabel;
  const displayDims = scanTelemetry
    ? scanTelemetry.dimsLabel
    : matchedPresetMeta?.dims ||
      `${scene.defaultDimensionsCm.width} × ${scene.defaultDimensionsCm.height} cm`;

  const busyScanning = isScanning || localCapturing;
  const renderAfterOverlay =
    !isCameraLive && (isCalibrating || (scanDone && showGhostPreview));

  return (
    <div className="w-full h-[100dvh] bg-[#121312] text-[#F2EFE9] flex flex-col relative overflow-hidden screen-fade">
      {/* Full-Bleed Viewfinder */}
      <div className="absolute inset-0">
        {isCameraLive ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${
              facingMode === 'user' ? '-scale-x-100' : ''
            }`}
          />
        ) : (
          <RealOpticalRoomStage
            mode={renderAfterOverlay ? 'after' : 'before'}
            quality="hero"
            scene={scene}
            corners={corners}
            patternId={patternId}
            timeVal={timeVal}
            glassTexture={glassTexture}
            regionColors={regionColors}
            useCustomColors={useCustomColors}
            isCalibrating={isCalibrating}
            onChangeCorners={onChangeCorners}
          />
        )}

        {!isCalibrating && (
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#121312]/72 via-transparent to-[#121312]/88" />
        )}
      </div>

      {/* Top Controls */}
      <div className="relative z-20 pt-6 px-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              stopCameraStream();
              onNavigate('home');
            }}
            aria-label="返回"
            className="w-9 h-9 rounded-full fluted-glass-dark flex items-center justify-center text-white/90 cursor-pointer"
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

          <div className="fluted-glass-dark px-3.5 py-1 rounded-full text-[11px] text-white/90 flex items-center gap-1.5">
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                busyScanning
                  ? 'bg-[#D89024] animate-ping'
                  : isCameraLive
                  ? 'bg-[#E5534B] animate-pulse'
                  : 'bg-[#1E6B55]'
              }`}
            />
            <span>
              {busyScanning
                ? '识别窗框中...'
                : isCameraLive
                ? '对准窗户点快门'
                : isCalibrating
                ? '拖动四角贴合窗框'
                : scanDone
                ? '已识别窗框'
                : '对准窗框'}
            </span>
          </div>

          {isCameraLive ? (
            <button
              type="button"
              onClick={handleFlipCamera}
              className="px-3 py-1.5 rounded-full fluted-glass-dark text-[11px] text-white/90 hover:bg-white/15 cursor-pointer"
            >
              翻转
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setIsCalibrating(false);
                onTriggerPhotoUpload();
              }}
              className="px-3 py-1.5 rounded-full fluted-glass-dark text-[11px] text-white/90 hover:bg-white/15 cursor-pointer"
            >
              相册
            </button>
          )}
        </div>

        {/* Clean Scene & Live Camera Pills */}
        <div className="flex items-center justify-center flex-wrap gap-2">
          {STUDIO_ROOMS.map((r) => {
            const active =
              !isCameraLive && !scene.customImageUrl && scene.id === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  stopCameraStream();
                  setIsCalibrating(false);
                  onSelectPresetRoom(r.preset);
                }}
                className={`px-3 py-1 rounded-full text-[11px] transition cursor-pointer ${
                  active
                    ? 'bg-[#F6F5F0] text-[#1C1B19] font-medium'
                    : 'fluted-glass-dark text-white/75 hover:text-white'
                }`}
              >
                {r.short.replace(/城中村|卧室|老楼/g, '')}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              if (isCameraLive) stopCameraStream();
              else startLiveCamera();
            }}
            className={`px-3 py-1 rounded-full text-[11px] inline-flex items-center gap-1.5 transition cursor-pointer ${
              isCameraLive
                ? 'bg-[#F6F5F0] text-[#1C1B19] font-semibold'
                : 'fluted-glass-dark text-[#F0B143] hover:bg-white/15'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isCameraLive ? 'bg-[#AD2E28]' : 'bg-[#F0B143]'
              }`}
            />
            <span>{isCameraLive ? '退出实拍' : '相机实拍'}</span>
          </button>
        </div>

        {cameraError && (
          <div className="mx-auto fluted-glass-dark px-3.5 py-1.5 rounded-xl text-[11px] text-[#F0B143] text-center max-w-[300px] screen-fade">
            {cameraError}
          </div>
        )}
      </div>

      {/* Center Reticle */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-10 pointer-events-none">
        {!isCalibrating && (
          <div className="w-full max-w-[300px] aspect-[4/4.2] relative">
            <div className="absolute inset-0 border border-white/35 rounded-xl" />
            <div className="absolute -top-0.5 -left-0.5 w-4 h-4 border-t-2 border-l-2 border-white rounded-tl" />
            <div className="absolute -top-0.5 -right-0.5 w-4 h-4 border-t-2 border-r-2 border-white rounded-tr" />
            <div className="absolute -bottom-0.5 -left-0.5 w-4 h-4 border-b-2 border-l-2 border-white rounded-bl" />
            <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 border-b-2 border-r-2 border-white rounded-br" />

            <svg
              viewBox="0 0 200 210"
              className={`w-full h-full transition-opacity duration-300 ${
                scanDone && showGhostPreview ? 'opacity-20' : 'opacity-45'
              }`}
            >
              <polygon
                points="100,26 168,105 100,184 32,105"
                stroke="white"
                strokeWidth="0.75"
                fill="none"
              />
              <rect
                x="64"
                y="69"
                width="72"
                height="72"
                stroke="rgba(216,144,36,0.85)"
                strokeWidth="0.75"
                fill="none"
              />
            </svg>

            {busyScanning && (
              <div className="absolute inset-0 overflow-hidden rounded-xl">
                <div
                  className="prism-beam w-full h-24 blur-md"
                  style={{
                    background:
                      'linear-gradient(180deg, transparent, rgba(27,78,150,0.75), rgba(216,144,36,0.85), rgba(30,107,85,0.72), transparent)',
                  }}
                />
              </div>
            )}

            {scanDone && !isCameraLive && (
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between screen-fade">
                <span className="fluted-glass-dark px-2.5 py-1 rounded-lg text-[10px] text-white">
                  {displayType}
                </span>
                <span className="fluted-glass-dark px-2.5 py-1 rounded-lg text-[10px] tabular-nums text-[#F0B143]">
                  {displayDims}
                </span>
              </div>
            )}
          </div>
        )}

        {!isCameraLive && (scanDone || scene.customImageUrl || isCalibrating) && (
          <div className="pointer-events-auto mt-4 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsCalibrating((v) => !v)}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-medium transition cursor-pointer ${
                isCalibrating
                  ? 'bg-[#D89024] text-[#1C1B19] shadow-lg'
                  : 'fluted-glass-dark text-white/90 hover:bg-white/15'
              }`}
            >
              {isCalibrating ? '完成校准' : '四角微调'}
            </button>

            {!isCalibrating && scanDone && (
              <>
                <button
                  type="button"
                  onClick={() => setShowGhostPreview((v) => !v)}
                  className="px-3 py-1.5 rounded-full fluted-glass-dark text-[11px] text-white/85 hover:bg-white/15 cursor-pointer"
                >
                  {showGhostPreview ? '原窗' : '预演'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsCalibrating(false);
                    onResetScan();
                  }}
                  className="px-3 py-1.5 rounded-full fluted-glass-dark text-[11px] text-white/75 hover:text-white cursor-pointer"
                >
                  重拍
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Bottom Shutter / Post-Scan Actions */}
      <div className="relative z-20 pb-10 pt-4 px-6 flex flex-col items-center">
        {scanDone && !isCameraLive && !isCalibrating ? (
          <div className="w-full flex gap-3 screen-fade">
            <button
              type="button"
              onClick={() => onNavigate('tuner')}
              className="flex-1 py-3.5 rounded-2xl fluted-glass-dark text-white text-xs font-medium cursor-pointer"
            >
              选纹样与预算
            </button>
            <button
              type="button"
              onClick={() => onNavigate('result')}
              className="flex-1 py-3.5 rounded-2xl bg-[#F6F5F0] text-[#1C1B19] text-xs font-semibold shadow-lg cursor-pointer"
            >
              查看效果 →
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full max-w-[260px]">
            <button
              type="button"
              onClick={() => {
                stopCameraStream();
                setIsCalibrating(false);
                onTriggerPhotoUpload();
              }}
              className="flex flex-col items-center gap-1.5 text-white/75 hover:text-white cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl fluted-glass-dark flex items-center justify-center">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="M21 15l-5-5L5 21" />
                </svg>
              </div>
              <span className="text-[11px]">上传照片</span>
            </button>

            <button
              type="button"
              onClick={handleShutterPress}
              disabled={busyScanning}
              aria-label={isCameraLive ? '拍照识别' : '开始识别'}
              className="relative group cursor-pointer disabled:opacity-60"
            >
              <div
                className="w-16 h-16 rounded-2xl rotate-45 border border-white/55 flex items-center justify-center transition-transform group-active:scale-95"
                style={{
                  background: isCameraLive
                    ? 'radial-gradient(circle, rgba(229,83,75,0.42), rgba(216,144,36,0.28))'
                    : 'radial-gradient(circle, rgba(216,144,36,0.34), rgba(27,78,150,0.24))',
                }}
              >
                <div className="w-11 h-11 rounded-xl bg-[#F6F5F0] flex items-center justify-center shadow-lg">
                  <div
                    className={`w-3.5 h-3.5 rounded-sm ${
                      isCameraLive ? 'bg-[#AD2E28]' : 'bg-[#1C1B19]'
                    }`}
                  />
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                stopCameraStream();
                onNavigate('tuner');
              }}
              className="flex flex-col items-center gap-1.5 text-white/75 hover:text-white cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl fluted-glass-dark flex items-center justify-center">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <circle cx="12" cy="12" r="9" />
                  <polygon points="12,7 17,12 12,17 7,12" />
                </svg>
              </div>
              <span className="text-[11px]">去定制</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
