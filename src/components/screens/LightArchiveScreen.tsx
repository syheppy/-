import React, { useState } from 'react';
import { GlassTexture, PatternId } from '../../utils/yiyuLogic';
import {
  AppScreenId,
  STUDIO_PATTERNS,
  UiTheme,
} from '../../utils/yiyuStudioCatalog';
import { RealWindowSpecimen } from '../RealWindowSpecimen';
import { UserProfile } from './AuthScreen';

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
  userProfile: UserProfile | null;
  savedSchemes: SavedArchiveScheme[];
  moveOutChecklist: MoveOutCheckItem[];
  dimensionsCm: { width: number; height: number };
  onOpenAuth: () => void;
  onUpdateNickname: (nextName: string) => void;
  onLogout: () => void;
  onOpenCraftGuide: () => void;
  onOpenPosterModal: () => void;
  onLoadScheme: (id: string) => void;
  onDeleteScheme: (id: string) => void;
  onToggleMoveOut: (id: string) => void;
  onNavigate: (screen: AppScreenId) => void;
}

export const LightArchiveScreen: React.FC<LightArchiveScreenProps> = ({
  theme,
  userProfile,
  savedSchemes,
  moveOutChecklist,
  dimensionsCm,
  onOpenAuth,
  onUpdateNickname,
  onLogout,
  onOpenCraftGuide,
  onOpenPosterModal,
  onLoadScheme,
  onDeleteScheme,
  onToggleMoveOut,
  onNavigate,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(userProfile?.nickname || '');

  const doneCount = moveOutChecklist.filter((x) => x.done).length;
  const totalMoves = Math.max(1, moveOutChecklist.length);
  const movePct = Math.round((doneCount / totalMoves) * 100);

  const handleSaveName = () => {
    const clean = draftName.trim();
    if (clean) onUpdateNickname(clean);
    setEditingName(false);
  };

  return (
    <div className="w-full min-h-[100dvh] surface-bg ink-text flex flex-col relative screen-fade">
      <div className="flex-1 px-5 pt-8 pb-32">
        {/* Clean Editorial Header */}
        <header
          className="flex items-baseline justify-between mb-6 blur-reveal"
          style={{ '--reveal-delay': '0ms' } as React.CSSProperties}
        >
          <h1 className="serif-title text-[24px] font-semibold ink-text">
            我的一隅
          </h1>
          <span className="text-[12px] tabular-nums muted-text">
            {savedSchemes.length} 套收藏
          </span>
        </header>

        {/* Resident Profile & Account Entry Card */}
        <section
          className="mb-7 blur-reveal"
          style={{ '--reveal-delay': '55ms' } as React.CSSProperties}
        >
          {userProfile ? (
            <div className="rounded-[22px] card-bg hairline p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                {/* Traditional Vermilion Monogram Seal Avatar */}
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center serif-title text-[16px] font-semibold shrink-0 shadow-sm"
                  style={{ background: '#AD2E28', color: '#F6F5F0' }}
                >
                  {userProfile.nickname.slice(0, 1)}
                </div>

                <div className="min-w-0">
                  {editingName ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={draftName}
                        maxLength={14}
                        autoFocus
                        onChange={(e) => setDraftName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveName();
                          if (e.key === 'Escape') setEditingName(false);
                        }}
                        className="w-28 bg-transparent text-[14px] font-semibold ink-text hairline-b focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleSaveName}
                        className="text-[11px] font-medium cursor-pointer"
                        style={{ color: 'var(--cobalt)' }}
                      >
                        保存
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-semibold ink-text truncate">
                        {userProfile.nickname}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftName(userProfile.nickname);
                          setEditingName(true);
                        }}
                        className="text-[10px] muted-text hover:ink-text cursor-pointer"
                      >
                        改名
                      </button>
                    </div>
                  )}
                  <div className="text-[11px] muted-text mt-0.5 truncate">
                    {userProfile.cityTag} · {userProfile.phoneMasked}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="text-[11px] muted-text hover:ink-text px-2 py-1 shrink-0 cursor-pointer"
              >
                退出
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="w-full text-left rounded-[22px] card-bg hairline p-4 flex items-center justify-between gap-3 hover:opacity-95 transition cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: '#1C1B19', color: '#F6F5F0' }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M5 20c1.5-3.5 4.2-5 7-5s5.5 1.5 7 5" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold ink-text">
                    登录一隅账号
                  </div>
                  <div className="text-[11px] muted-text mt-0.5 truncate">
                    同步你的满洲窗收藏与退租清单
                  </div>
                </div>
              </div>
              <span className="text-[15px] muted-text pr-1">›</span>
            </button>
          )}
        </section>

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

        {/* Renter Craft Utility Row: Installation Guide + Poster Export */}
        <section className="mt-7 grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={onOpenCraftGuide}
            className="text-left rounded-[22px] card-bg hairline p-4 hover:opacity-95 transition cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="ink-text"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="8" y1="13" x2="16" y2="13" />
                <line x1="8" y1="17" x2="13" y2="17" />
              </svg>
              <span className="text-[12px] muted-text">›</span>
            </div>
            <div className="text-[13px] font-semibold ink-text mt-3">
              入驻施工指南
            </div>
            <div className="text-[11px] muted-text mt-0.5 tabular-nums">
              {dimensionsCm.width}×{dimensionsCm.height} cm 贴膜步骤
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenPosterModal}
            className="text-left rounded-[22px] card-bg hairline p-4 hover:opacity-95 transition cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="ink-text"
              >
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
              <span className="text-[12px] muted-text">›</span>
            </div>
            <div className="text-[13px] font-semibold ink-text mt-3">
              生成方案画报
            </div>
            <div className="text-[11px] muted-text mt-0.5">
              导出高清 PNG 展签
            </div>
          </button>
        </section>

        {/* Clean, Scannable Move-Out Checklist */}
        <section className="mt-7 rounded-[22px] card-bg hairline p-5">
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
      </div>
    </div>
  );
};
