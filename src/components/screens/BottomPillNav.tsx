import React from 'react';
import { AppScreenId } from '../../utils/yiyuStudioCatalog';

export interface BottomPillNavProps {
  active: AppScreenId;
  onNavigate: (screen: AppScreenId) => void;
}

/**
 * Floating Fluted-Glass Bottom Navigation Dock
 * with centered 45°-rotated Octagonal Camera Shutter.
 */
export const BottomPillNav: React.FC<BottomPillNavProps> = ({
  active,
  onNavigate,
}) => {
  return (
    <nav
      aria-label="底部主导航"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[340px] max-w-[calc(100vw-32px)]"
    >
      <div className="fluted-glass rounded-full px-4 py-1.5 flex items-center justify-between">
        {/* 01 发现 */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-current={active === 'home' ? 'page' : undefined}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 transition cursor-pointer ${
            active === 'home' ? 'ink-text' : 'muted-text hover:opacity-80'
          }`}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={active === 'home' ? 'rgba(216,144,36,0.22)' : 'none'}
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
          <span className="text-[10px] font-medium">发现</span>
        </button>

        {/* 03 定制 */}
        <button
          type="button"
          onClick={() => onNavigate('tuner')}
          aria-current={active === 'tuner' ? 'page' : undefined}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 transition cursor-pointer ${
            active === 'tuner' ? 'ink-text' : 'muted-text hover:opacity-80'
          }`}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={active === 'tuner' ? 'rgba(27,78,150,0.22)' : 'none'}
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <circle cx="12" cy="12" r="9" />
            <polygon points="12,7 17,12 12,17 7,12" />
          </svg>
          <span className="text-[10px] font-medium">定制</span>
        </button>

        {/* 02 居中八角拍窗快门 */}
        <button
          type="button"
          onClick={() => onNavigate('capture')}
          aria-label="拍窗识别"
          style={{ background: '#1C1B19', color: '#F6F5F0' }}
          className="-mt-5 w-12 h-12 rounded-2xl rotate-45 flex items-center justify-center shadow-[0_10px_24px_rgba(28,27,25,0.28)] border border-white/75 hover:scale-105 active:scale-95 transition cursor-pointer"
        >
          <svg
            className="-rotate-45"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
            <circle cx="12" cy="13" r="3.8" />
          </svg>
        </button>

        {/* 04 方案 */}
        <button
          type="button"
          onClick={() => onNavigate('result')}
          aria-current={active === 'result' ? 'page' : undefined}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 transition cursor-pointer ${
            active === 'result' ? 'ink-text' : 'muted-text hover:opacity-80'
          }`}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={active === 'result' ? 'rgba(30,107,85,0.22)' : 'none'}
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <line x1="12" y1="3" x2="12" y2="21" />
          </svg>
          <span className="text-[10px] font-medium">方案</span>
        </button>

        {/* 05 一隅 */}
        <button
          type="button"
          onClick={() => onNavigate('archive')}
          aria-current={active === 'archive' ? 'page' : undefined}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 transition cursor-pointer ${
            active === 'archive' ? 'ink-text' : 'muted-text hover:opacity-80'
          }`}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={active === 'archive' ? 'rgba(173,46,40,0.22)' : 'none'}
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
          <span className="text-[10px] font-medium">一隅</span>
        </button>
      </div>
    </nav>
  );
};
