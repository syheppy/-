import React, { useState } from 'react';
import {
  FolderHeart,
  Trash2,
  Edit3,
  Eye,
  CopyPlus,
  PlusCircle,
} from 'lucide-react';
import {
  PATTERN_TEMPLATES,
  SavedWorkItem,
} from '../utils/yiyuLogic';
import {
  REAL_WINDOW_ASSETS,
  getColorStyleCssFilter,
} from '../utils/realWindows';
import { RealManchurianWindowLayer } from './RealManchurianWindowLayer';

interface PersonalSchemeLibraryProps {
  savedWorks: SavedWorkItem[];
  onLoadWorkToPreview: (work: SavedWorkItem) => void;
  onLoadWorkToDiy: (work: SavedWorkItem) => void;
  onDuplicateWork: (workId: string) => void;
  onDeleteWork: (workId: string) => void;
  onStartNewScheme: () => void;
}

export const PersonalSchemeLibrary: React.FC<PersonalSchemeLibraryProps> = ({
  savedWorks,
  onLoadWorkToPreview,
  onLoadWorkToDiy,
  onDuplicateWork,
  onDeleteWork,
  onStartNewScheme,
}) => {
  const [typeFilter, setTypeFilter] = useState<'all' | 'scheme' | 'diy-pattern'>('all');

  const filteredWorks = savedWorks.filter((w) =>
    typeFilter === 'all' ? true : w.type === typeFilter
  );

  return (
    <div className="space-y-5 lg:space-y-6">
      <h1 className="sr-only">方案藏珍</h1>

      {/* Compact Single-Row Filter & Action Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#EBE5DA]/90 border border-[#DED7C8] shadow-tray-inset rounded-lg">
          {(
            [
              { id: 'all', label: `全部 (${savedWorks.length})` },
              {
                id: 'scheme',
                label: `方案 (${savedWorks.filter((w) => w.type === 'scheme').length})`,
              },
              {
                id: 'diy-pattern',
                label: `工坊 (${savedWorks.filter((w) => w.type === 'diy-pattern').length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`min-h-[34px] px-3 py-1 text-[0.75rem] rounded-md cursor-pointer ${
                typeFilter === tab.id
                  ? 'bg-[#1C1916] text-[#FCFBF8] font-medium shadow-xs'
                  : 'text-[#686056] hover:text-[#1C1916]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onStartNewScheme}
          className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[0.75rem] font-medium text-[#FCFBF8] bg-[#8C2D28] rounded-lg hover:bg-[#762420] cursor-pointer shrink-0"
        >
          <PlusCircle className="w-3.5 h-3.5 text-[#E6C280]" />
          <span>新建</span>
        </button>
      </div>

      {filteredWorks.length === 0 ? (
        <div className="py-16 px-6 bg-[#FCFBF8] border border-[#DED7C8] rounded-xl text-center max-w-sm mx-auto space-y-4">
          <FolderHeart className="w-8 h-8 text-[#8C2D28] mx-auto" />
          <div className="font-serif-cn text-[0.9375rem] font-medium text-[#1C1916]">
            暂无收藏
          </div>
          <button
            type="button"
            onClick={onStartNewScheme}
            className="min-h-[40px] inline-flex items-center gap-2 px-5 py-2 text-[0.8125rem] font-medium text-[#FCFBF8] bg-[#8C2D28] rounded-lg hover:bg-[#762420] cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-[#E6C280]" />
            <span>去设计一扇窗</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredWorks.map((work) => {
            const patternMeta =
              PATTERN_TEMPLATES.find((p) => p.id === work.patternId) ||
              PATTERN_TEMPLATES[0];
            const realWindowAsset = REAL_WINDOW_ASSETS[work.patternId];
            const toneFilter = getColorStyleCssFilter(
              work.preferences?.colorStyle || 'classic-contrast'
            );

            return (
              <article
                key={work.id}
                className="p-4 bg-[#FCFBF8] border border-[#DED7C8] shadow-surface-inset rounded-xl flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="space-y-1 shrink-0">
                    <div className="w-16 h-20 rounded-[2px] border border-[#3A2416] overflow-hidden bg-[#E6DFD1]">
                      {work.useCustomColors ? (
                        <RealManchurianWindowLayer
                          patternId={work.patternId}
                          glassTexture={work.glassTexture}
                          regionColors={work.regionColors}
                          useCustomColors={true}
                          mode="specimen"
                        />
                      ) : (
                        <img
                          src={realWindowAsset.src}
                          alt={patternMeta.name}
                          className="w-full h-full object-cover object-center"
                          style={{ filter: toneFilter }}
                        />
                      )}
                    </div>
                    <div className="grid grid-cols-4 gap-0.5">
                      {(['center', 'petal', 'corner', 'border'] as const).map((rk) => (
                        <span
                          key={rk}
                          style={{ backgroundColor: work.regionColors[rk] || '#F2EFE9' }}
                          className="h-2 rounded-[1px] border border-[#3A2416]/30"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5 min-w-0 flex-1">
                    <h2 className="font-serif-cn text-[0.9375rem] font-semibold text-[#1C1916] truncate">
                      {work.title}
                    </h2>
                    <div className="text-[0.75rem] font-mono-num text-[#686056] truncate">
                      {patternMeta.name} · {work.dimensionsCm.width}×{work.dimensionsCm.height}cm · ¥{work.totalPrice}
                    </div>
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => onLoadWorkToPreview(work)}
                        aria-label={`预览 ${work.title}`}
                        className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-[0.75rem] font-medium text-[#FCFBF8] bg-[#1C1916] hover:bg-[#2F2B26] rounded-md cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#E6C280]" />
                        <span>预览</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onLoadWorkToDiy(work)}
                        aria-label={`调色 ${work.title}`}
                        className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-[0.75rem] font-medium text-[#1C1916] bg-[#F5F2EB] border border-[#DED7C8] hover:bg-[#EBE5DA] rounded-md cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#8C2D28]" />
                        <span>调色</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateWork(work.id)}
                        aria-label={`复制 ${work.title}`}
                        className="min-w-[32px] min-h-[32px] flex items-center justify-center text-[#686056] hover:text-[#1C1916] rounded-md cursor-pointer"
                      >
                        <CopyPlus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteWork(work.id)}
                        aria-label={`删除 ${work.title}`}
                        className="min-w-[32px] min-h-[32px] flex items-center justify-center text-[#686056] hover:text-[#8C2D28] rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
