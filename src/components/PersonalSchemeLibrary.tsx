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
import { ManchurianPatternSvg } from './ManchurianPatternSvg';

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
    <div className="space-y-6 lg:space-y-8">
      <h1 className="sr-only">个人方案藏珍</h1>

      <div className="flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-[#EDE9E0]/90 border border-[#E3DFD6] shadow-tray-inset rounded-full shrink-0">
          {(
            [
              { id: 'all', label: `全部 (${savedWorks.length})` },
              {
                id: 'scheme',
                label: `方案 (${savedWorks.filter((w) => w.type === 'scheme').length})`,
              },
              {
                id: 'diy-pattern',
                label: `DIY (${savedWorks.filter((w) => w.type === 'diy-pattern').length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`min-h-[36px] px-3.5 py-1 text-xs rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                typeFilter === tab.id
                  ? 'bg-[#1E1B18] text-[#FCFBF8] font-medium shadow-[0_1px_2px_rgba(30,27,24,0.18)]'
                  : 'text-[#6E675E] hover:text-[#1E1B18]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredWorks.length === 0 ? (
        <div className="py-16 text-center max-w-sm mx-auto space-y-4">
          <FolderHeart className="w-8 h-8 text-[#8C2D28] mx-auto" />
          <div className="text-sm font-medium text-[#1E1B18]">暂无保存的方案</div>
          <button
            type="button"
            onClick={onStartNewScheme}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-[#FCFBF8] bg-[#8C2D28] rounded-full hover:bg-[#762420] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>开始设计一扇窗</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E3DFD6] lg:grid lg:grid-cols-2 lg:gap-6 lg:divide-y-0">
          {filteredWorks.map((work) => {
            const patternMeta =
              PATTERN_TEMPLATES.find((p) => p.id === work.patternId) ||
              PATTERN_TEMPLATES[0];

            return (
              <article
                key={work.id}
                className="py-5 lg:p-5 lg:bg-[#FCFBF8] lg:border lg:border-[#E3DFD6] lg:shadow-surface-inset lg:rounded-2xl flex flex-col sm:flex-row sm:items-center lg:flex-col lg:items-stretch justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-16 h-20 shrink-0 rounded-xs border border-[#3A2416]/75 shadow-2xs overflow-hidden bg-[#F7F5F0]">
                    <ManchurianPatternSvg
                      patternId={work.patternId}
                      regionColors={work.regionColors}
                      glassTexture={work.glassTexture}
                    />
                  </div>

                  <div className="space-y-1 min-w-0 flex-1">
                    <div
                      className={`text-[11px] font-medium ${
                        work.type === 'scheme' ? 'text-[#8C2D28]' : 'text-[#2B6B4F]'
                      }`}
                    >
                      {work.type === 'scheme' ? '整窗方案' : 'DIY纹样'}
                    </div>
                    <h3 className="text-sm font-semibold text-[#1E1B18] truncate">
                      {work.title}
                    </h3>
                    <div className="text-xs text-[#6E675E] font-mono-num truncate">
                      {patternMeta.name} · {work.dimensionsCm.width}×{work.dimensionsCm.height}cm · ¥{work.totalPrice}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 shrink-0 pl-20 sm:pl-0 lg:pl-20">
                  <button
                    type="button"
                    onClick={() => onLoadWorkToPreview(work)}
                    aria-label={`预览 ${work.title}`}
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#FCFBF8] bg-[#1E1B18] hover:bg-[#2F2B26] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] rounded-full transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>预览</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadWorkToDiy(work)}
                    aria-label={`编辑 ${work.title}`}
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#1E1B18] bg-[#FCFBF8] border border-[#DDD6C8] shadow-surface-inset hover:bg-white rounded-full transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#8C2D28]" />
                    <span>编辑</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateWork(work.id)}
                    aria-label={`复制 ${work.title}`}
                    className="min-w-[38px] min-h-[38px] flex items-center justify-center text-[#6E675E] hover:text-[#1E1B18] rounded-full transition-colors cursor-pointer"
                  >
                    <CopyPlus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteWork(work.id)}
                    aria-label={`删除 ${work.title}`}
                    className="min-w-[38px] min-h-[38px] flex items-center justify-center text-[#6E675E] hover:text-[#8C2D28] rounded-full transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
