import React, { useEffect, useState } from 'react';
import {
  GlassTexture,
  PatternId,
  QuadCorners,
  WindowScenePreset,
} from '../../utils/yiyuLogic';
import {
  STUDIO_PATTERNS,
  TIME_PRESETS,
  getActiveTimePresetId,
  timeValToSolarParams,
} from '../../utils/yiyuStudioCatalog';
import { RealOpticalRoomStage } from '../RealOpticalRoomStage';

export interface LightTheaterScreenProps {
  scene: WindowScenePreset;
  corners: QuadCorners;
  patternId: PatternId;
  glassTexture: GlassTexture;
  regionColors: Record<string, string>;
  useCustomColors: boolean;
  timeVal: number;
  onSetTimeVal: (val: number) => void;
  onBack: () => void;
}

type WeatherMood = 'clear' | 'bamboo' | 'rain';

const RAIN_STREAKS = Array.from({ length: 18 }).map((_, idx) => ({
  left: `${(idx * 5.7 + 3) % 94}%`,
  top: `${(idx * 13.3) % 72}%`,
  height: 22 + (idx % 4) * 14,
  delay: `${(idx * 0.27) % 2.4}s`,
  duration: `${1.5 + (idx % 3) * 0.45}s`,
}));

export const LightTheaterScreen: React.FC<LightTheaterScreenProps> = ({
  scene,
  corners,
  patternId,
  glassTexture,
  regionColors,
  useCustomColors,
  timeVal,
  onSetTimeVal,
  onBack,
}) => {
  const [playing, setPlaying] = useState(true);
  const [hudVisible, setHudVisible] = useState(true);
  const [weather, setWeather] = useState<WeatherMood>('clear');

  const pat = STUDIO_PATTERNS[patternId];
  const solar = timeValToSolarParams(timeVal);

  // Smooth continuous 24h daylight time-lapse when playing
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      onSetTimeVal(timeVal >= 98 ? 4 : Number((timeVal + 0.6).toFixed(1)));
    }, 90);
    return () => window.clearInterval(timer);
  }, [playing, timeVal, onSetTimeVal]);

  return (
    <div className="w-full h-[100dvh] bg-[#0F100F] text-[#F6F5F0] relative overflow-hidden select-none screen-fade">
      {/* Full-Bleed Real Optical Room Stage */}
      <div
        onClick={() => setHudVisible((v) => !v)}
        className="absolute inset-0 cursor-pointer"
      >
        <RealOpticalRoomStage
          mode="after"
          quality="hero"
          scene={scene}
          corners={corners}
          patternId={patternId}
          timeVal={timeVal}
          glassTexture={glassTexture}
          regionColors={regionColors}
          useCustomColors={useCustomColors}
        />

        {/* Subtle Swaying Lingnan Bamboo Shadow Layer */}
        {weather === 'bamboo' && (
          <svg
            aria-hidden="true"
            viewBox="0 0 420 760"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 w-full h-full mix-blend-multiply opacity-30 transition-opacity duration-700"
            style={{ filter: 'blur(7px)' }}
          >
            <g className="caustic-drift" fill="#0B1610">
              <path d="M-20 420 C 70 360 150 280 260 160 C 180 295 100 385 -10 460 Z" />
              <ellipse cx="145" cy="245" rx="76" ry="15" transform="rotate(-26 145 245)" />
              <ellipse cx="218" cy="295" rx="64" ry="13" transform="rotate(-12 218 295)" />
              <ellipse cx="105" cy="340" rx="82" ry="16" transform="rotate(14 105 340)" />
              <ellipse cx="325" cy="180" rx="70" ry="14" transform="rotate(24 325 180)" />
              <ellipse cx="290" cy="250" rx="62" ry="12" transform="rotate(-18 290 250)" />
            </g>
          </svg>
        )}

        {/* Subtle Lingnan Rain-on-Glass Streaks */}
        {weather === 'rain' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(24,38,54,0.22) 0%, rgba(16,24,34,0.08) 60%, rgba(12,18,24,0.26) 100%)',
            }}
          >
            {RAIN_STREAKS.map((drop, i) => (
              <span
                key={i}
                className="absolute w-[1.2px] rounded-full bg-gradient-to-b from-transparent via-white/45 to-white/10 animate-pulse"
                style={{
                  left: drop.left,
                  top: drop.top,
                  height: `${drop.height}px`,
                  animationDelay: drop.delay,
                  animationDuration: drop.duration,
                  transform: 'rotate(7deg)',
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Top Minimal Floating HUD */}
      <div
        className={`absolute top-5 left-5 right-5 z-30 flex items-center justify-between transition-opacity duration-300 ${
          hudVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          type="button"
          onClick={onBack}
          aria-label="退出光影剧场"
          className="w-9 h-9 rounded-full fluted-glass-dark flex items-center justify-center text-white cursor-pointer"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {/* Minimal Atmosphere Switcher (晴 / 竹影 / 细雨) */}
        <div className="fluted-glass-dark rounded-full px-1.5 py-1 flex items-center gap-0.5 text-[11px]">
          {(
            [
              { id: 'clear', label: '晴光' },
              { id: 'bamboo', label: '竹影' },
              { id: 'rain', label: '细雨' },
            ] as const
          ).map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setWeather(w.id)}
              className={`px-3 py-1 rounded-full transition cursor-pointer ${
                weather === w.id
                  ? 'bg-[#F6F5F0] text-[#1C1B19] font-medium'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Poetic Clock & Time-Lapse Dock */}
      <div
        className={`absolute bottom-7 left-5 right-5 z-30 transition-opacity duration-300 ${
          hudVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="mb-4 px-1 flex items-end justify-between">
          <div>
            <div className="serif-title text-[36px] font-semibold leading-none tabular-nums tracking-tight drop-shadow">
              {solar.clockText}
            </div>
            <div className="text-[12px] text-white/75 mt-1.5">
              {pat.name} · {solar.isNightMode ? '2700K 夜灯' : '自然天光'}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? '暂停光影流转' : '播放光影流转'}
            className="w-11 h-11 rounded-full fluted-glass-dark flex items-center justify-center text-white hover:bg-white/20 transition cursor-pointer"
          >
            {playing ? (
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <polygon points="7,4 20,12 7,20" />
              </svg>
            )}
          </button>
        </div>

        <div className="fluted-glass-dark rounded-2xl p-3 space-y-2.5">
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(timeVal)}
            aria-label="拖动调节一日时辰"
            onChange={(e) => {
              setPlaying(false);
              onSetTimeVal(Number(e.target.value));
            }}
            className="time-scrubber"
          />

          <div className="flex items-center justify-between pt-0.5">
            {TIME_PRESETS.map((tp) => {
              const active = getActiveTimePresetId(timeVal) === tp.id;
              return (
                <button
                  key={tp.id}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    onSetTimeVal(tp.val);
                  }}
                  className={`px-3 py-1 rounded-xl text-[11px] transition cursor-pointer ${
                    active
                      ? 'bg-[#F6F5F0] text-[#1C1B19] font-semibold'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {tp.short}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
