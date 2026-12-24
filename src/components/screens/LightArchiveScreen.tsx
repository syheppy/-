import React from 'react';
import { GlassTexture, PatternId } from '../../utils/yiyuLogic';
import {
  AppScreenId,
  STUDIO_PATTERNS,
  UiTheme,
} from '../../utils/yiyuStudioCatalog';
import { RealWindowSpecimen } from '../RealWindowSpecimen';
import { BottomPillNav } from './BottomPillNav';

export interface SavedArchiveScheme {
  id: string;
  title: string;
  pattern: PatternId;
  glassTexture?: GlassTexture;
  regionColors?: Record<string, string>;
  useCustomColors?: boolean;
  roomId: string;
  roomShort: string;
  timeVal: number;
  totalPrice: number;
  date: string;
}

export interface MoveOutCheckItem {
  id: string;
  text: string;
  done: boolean;
}

export interface LightArchiveScreenProps {
  theme: UiTheme;
  savedSchemes: SavedArchiveScheme[];
  moveOutChecklist: MoveOutCheckItem[];
  onLoadScheme: (id: string) => void;
  onDeleteScheme: (id: string) => void;
  onToggleMoveOut: (id: string) => void;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreenId) => void;
}

export const LightArchiveScreen: React.FC<LightArchiveScreenProps> = ({
  theme,
  savedSchemes,
  moveOutChecklist,
  onLoadScheme,
  onDeleteScheme,
  onToggleMoveOut,
  onToggleTheme,
  onNavigate,
}) => {
  const doneCount = moveOutChecklist.filter((x) => x.done).length;
  const totalMoves = Math.max(1, moveOutChecklist.length);
  const movePct = Math.round((doneCount / totalMoves) * 100);

  return (
    <div className="w-full min-h-[100dvh] surface-bg ink-text flex flex-col relative screen-fade">
      <div className="flex-1 px-5 pt-8 pb-32">
        {/* Clean Editorial Header */}
        <header className="flex items-baseline justify-between mb-6">
          <h1 className="serif-title text-[24px] font-semibold ink-text">
            我的一隅
          </h1>
          <span className="text-[12px] tabular-nums muted-text">
            {savedSchemes.length} 套收藏
          </span>
        </header>

        {/* Breathable Saved Schemes List */}
        <section className="space-y-3.5">
          {savedSchemes.map((sc) => {
            const p = STUDIO_PATTERNS[sc.pattern] || STUDIO_PATTERNS.begonia;
            return (
              <div
                key={sc.id}
                onClick={() => onLoadScheme(sc.id)}
                className="rounded-[22px] card-bg hairline p-3.5 flex items-center gap-4 cursor-pointer hover:opacity-95 transition group"
              >
                <div className="w-[68px] h-[68px] rounded-xl overflow-hidden hairline shrink-0">
                  <RealWindowSpecimen
                    patternId={sc.pattern}
                    glassTexture={sc.glassTexture || 'water-ripple'}
                    regionColors={sc.regionColors}
                    useCustomColors={Boolean(sc.useCustomColors)}
                    isNight={theme === 'night'}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[14px] font-semibold ink-text truncate">
                      {sc.title}
                    </h2>
                    <span className="text-[13px] font-semibold tabular-nums ink-text shrink-0">
                      ¥{sc.totalPrice}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[12px] muted-text truncate">
                      {p.name}
                    </span>

                    <div className="flex items-center gap-2 shrink-0">
                      {savedSchemes.length > 1 && (
                        <button
                          type="button"
                          aria-label={`移除 ${sc.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteScheme(sc.id);
                          }}
                          className="opacity-0 group-hover:opacity-75 hover:!opacity-100 text-[12px] muted-text px-1 cursor-pointer"
                        >
                          移除
                        </button>
                      )}
                      <span className="text-[13px] muted-text">›</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Clean, Scannable Move-Out Checklist */}
        <section className="mt-8 rounded-[22px] card-bg hairline p-5">
          <div className="flex items-center justify-between">
            <h2 className="serif-title text-[15px] font-semibold ink-text">
              退租无损复原
            </h2>
            <span
              className="text-[12px] tabular-nums font-medium"
              style={{ color: 'var(--emerald)' }}
            >
              {doneCount} / {totalMoves}
            </span>
          </div>

          <div
            className="h-1 w-full rounded-full overflow-hidden mt-3 mb-4"
            style={{ background: 'var(--border-hairline)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${movePct}%`, background: 'var(--emerald)' }}
            />
          </div>

          <div className="space-y-3.5">
            {moveOutChecklist.map((item) => (
              <label
                key={item.id}
                className="flex items-center gap-3 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => onToggleMoveOut(item.id)}
                  className="w-4 h-4 rounded cursor-pointer shrink-0"
                />
                <span
                  className={`text-[13px] leading-snug ${
                    item.done ? 'line-through muted-text' : 'ink-text'
                  }`}
                >
                  {item.text}
                </span>
              </label>
            ))}
          </div>
        </section>

        {/* Clean Appearance Switch (Zero Technical Hex Noise) */}
        <section className="mt-5 rounded-[22px] card-bg hairline px-5 py-4 flex items-center justify-between">
          <span className="text-[13px] font-medium ink-text">外观主题</span>

          <div className="flex items-center p-0.5 rounded-xl surface-bg hairline">
            <button
              type="button"
              onClick={() => {
                if (theme !== 'day') onToggleTheme();
              }}
              style={
                theme === 'day'
                  ? {
                      background: 'var(--ink-primary)',
                      color: 'var(--bg-surface)',
                    }
                  : undefined
              }
              className={`px-3 py-1 rounded-[10px] text-[12px] transition cursor-pointer ${
                theme === 'day' ? 'font-medium' : 'muted-text'
              }`}
            >
              日间
            </button>
            <button
              type="button"
              onClick={() => {
                if (theme !== 'night') onToggleTheme();
              }}
              style={
                theme === 'night'
                  ? {
                      background: 'var(--ink-primary)',
                      color: 'var(--bg-surface)',
                    }
                  : undefined
              }
              className={`px-3 py-1 rounded-[10px] text-[12px] transition cursor-pointer ${
                theme === 'night' ? 'font-medium' : 'muted-text'
              }`}
            >
              夜间
            </button>
          </div>
        </section>
      </div>

      <BottomPillNav active="archive" onNavigate={onNavigate} />
    </div>
  );
};
