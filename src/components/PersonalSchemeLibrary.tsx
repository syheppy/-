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

const TEXTURE_LABELS: Record<SavedWorkItem['glassTexture'], string> = {
  'water-ripple': '水波纹',
  crystal: '清透彩玻',
  'frosted-matte': '细磨砂',
};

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
      {/* Editorial Section Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#DED7C8]">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[0.75rem] text-[#8C2D28] font-medium">
            <span className="font-serif-cn px-1.5 py-0.5 bg-[#8C2D28]/10 border border-[#8C2D28]/25 rounded-[3px] leading-none">
              藏珍匣
            </span>
            <span>本地持久化保存的整窗改造方案与定制花格</span>
          </div>
          <h1 className="font-serif-cn text-[clamp(1.375rem,1.1rem+1.1vw,1.875rem)] font-semibold text-[#1C1916] tracking-tight">
            方案藏珍与纹样图谱库
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-1 p-1 bg-[#EBE5DA]/90 border border-[#DED7C8] shadow-tray-inset rounded-lg">
            {(
              [
                { id: 'all', label: `全部 (${savedWorks.length})` },
                {
                  id: 'scheme',
                  label: `整窗方案 (${savedWorks.filter((w) => w.type === 'scheme').length})`,
                },
                {
                  id: 'diy-pattern',
                  label: `工坊纹样 (${savedWorks.filter((w) => w.type === 'diy-pattern').length})`,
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
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[0.75rem] font-medium text-[#FCFBF8] bg-[#8C2D28] rounded-lg hover:bg-[#762420] cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5 text-[#E6C280]" />
            <span>新建窗景改造</span>
          </button>
        </div>
      </header>

      {filteredWorks.length === 0 ? (
        <div className="py-16 px-6 bg-[#FCFBF8] border border-[#DED7C8] rounded-xl text-center max-w-md mx-auto space-y-4 shadow-surface-inset">
          <FolderHeart className="w-8 h-8 text-[#8C2D28] mx-auto" />
          <div className="space-y-1">
            <h2 className="font-serif-cn text-[1rem] font-semibold text-[#1C1916]">
              当前分类下尚无藏珍记录
            </h2>
            <p className="text-[0.75rem] text-[#686056]">
              前往「拾窗校准」框定窗户，或在「纹样工坊」调配四区彩玻后点击「收入方案藏珍」，即可在此随时调阅。
            </p>
          </div>
          <button
            type="button"
            onClick={onStartNewScheme}
            className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2.5 text-[0.8125rem] font-medium text-[#FCFBF8] bg-[#8C2D28] rounded-lg hover:bg-[#762420] cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-[#E6C280]" />
            <span>前往拾窗校准创建方案</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredWorks.map((work) => {
            const patternMeta =
              PATTERN_TEMPLATES.find((p) => p.id === work.patternId) ||
              PATTERN_TEMPLATES[0];

            return (
              <article
                key={work.id}
                className="p-5 bg-[#FCFBF8] border border-[#DED7C8] shadow-surface-inset rounded-xl flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  {/* Specimen Frame + 4 Color Chips */}
                  <div className="space-y-1.5 shrink-0">
                    <div className="w-16 h-20 rounded-[2px] border border-[#3A2416] shadow-xs overflow-hidden bg-[#F5F2EB]">
                      <ManchurianPatternSvg
                        patternId={work.patternId}
                        regionColors={work.regionColors}
                        glassTexture={work.glassTexture}
                      />
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {(['center', 'petal', 'corner', 'border'] as const).map((rk) => (
                        <span
                          key={rk}
                          style={{ backgroundColor: work.regionColors[rk] || '#F2EFE9' }}
                          className="h-2.5 rounded-[1px] border border-[#3A2416]/35"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Metadata & Editorial Note */}
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[0.6875rem] font-medium px-2 py-0.5 rounded-[3px] ${
                          work.type === 'scheme'
                            ? 'bg-[#8C2D28]/10 text-[#8C2D28]'
                            : 'bg-[#2B6B4F]/10 text-[#2B6B4F]'
                        }`}
                      >
                        {work.type === 'scheme' ? '整窗改造方案' : '工坊定制纹样'}
                      </span>
                      <span className="text-[0.6875rem] font-mono-num text-[#686056]">
                        {work.createdAt}
                      </span>
                    </div>

                    <h2 className="font-serif-cn text-[1rem] font-semibold text-[#1C1916] truncate">
                      {work.title}
                    </h2>

                    {/* Structured Spec Row */}
                    <div className="flex flex-wrap items-center gap-1.5 text-[0.6875rem]">
                      <span className="px-2 py-0.5 rounded-[3px] bg-[#EBE5DA] text-[#1C1916] font-medium">
                        {patternMeta.name}（{TEXTURE_LABELS[work.glassTexture]}）
                      </span>
                      <span className="px-2 py-0.5 rounded-[3px] bg-[#F5F2EB] border border-[#DED7C8] font-mono-num text-[#1C1916]">
                        {work.dimensionsCm.width}×{work.dimensionsCm.height}cm
                      </span>
                      <span className="px-2 py-0.5 rounded-[3px] bg-[#F5F2EB] border border-[#DED7C8] text-[#686056]">
                        {work.sceneName}
                      </span>
                      <span className="px-2 py-0.5 rounded-[3px] bg-[#8C2D28]/10 font-mono-num font-semibold text-[#8C2D28]">
                        ¥{work.totalPrice}
                      </span>
                    </div>

                    {/* Restored Design Note */}
                    {work.note && (
                      <p className="text-[0.75rem] text-[#686056] leading-relaxed line-clamp-2">
                        {work.note}
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="pt-3 border-t border-[#DED7C8] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadWorkToPreview(work)}
                      aria-label={`预览 ${work.title}`}
                      className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.75rem] font-medium text-[#FCFBF8] bg-[#1C1916] hover:bg-[#2F2B26] rounded-md cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#E6C280]" />
                      <span>载入光影预览</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onLoadWorkToDiy(work)}
                      aria-label={`编辑 ${work.title}`}
                      className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.75rem] font-medium text-[#1C1916] bg-[#F5F2EB] border border-[#DED7C8] hover:bg-[#EBE5DA] rounded-md cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#8C2D28]" />
                      <span>工坊调色</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onDuplicateWork(work.id)}
                      aria-label={`复制 ${work.title}`}
                      title="复制副本"
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#686056] hover:text-[#1C1916] hover:bg-[#F5F2EB] rounded-md cursor-pointer"
                    >
                      <CopyPlus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteWork(work.id)}
                      aria-label={`删除 ${work.title}`}
                      title="移除该藏珍"
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#686056] hover:text-[#8C2D28] hover:bg-[#8C2D28]/10 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
