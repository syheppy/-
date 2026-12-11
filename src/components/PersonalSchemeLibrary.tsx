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
import { SpotlightPanel } from './ui/AtelierPrimitives';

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
    <div className="space-y-6">
      <h1 className="sr-only">方案藏珍</h1>

      {/* Darkroom Curated Gallery Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <div className="font-serif-cn text-[1.35rem] sm:text-[1.5rem] font-semibold tracking-[0.04em] text-[#F3ECE0]">
            一隅藏珍
          </div>
          <div className="inline-flex items-center gap-1 p-1 studio-tray rounded-xl">
            {(
              [
                { id: 'all', label: `全部 ${savedWorks.length}` },
                {
                  id: 'scheme',
                  label: `方案 ${savedWorks.filter((w) => w.type === 'scheme').length}`,
                },
                {
                  id: 'diy-pattern',
                  label: `工坊 ${savedWorks.filter((w) => w.type === 'diy-pattern').length}`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`min-h-[32px] px-3 py-1 text-[0.75rem] rounded-lg cursor-pointer ${
                  typeFilter === tab.id
                    ? 'bg-[#2B2621] text-[#CFA962] border border-[#CFA962]/35 font-medium shadow-sm'
                    : 'text-[#8E8579] hover:text-[#F3ECE0]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onStartNewScheme}
          className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 text-[0.75rem] font-medium text-[#F3ECE0] btn-lacquer rounded-xl cursor-pointer shrink-0"
        >
          <PlusCircle className="w-3.5 h-3.5 text-[#F2D59B]" />
          <span>新建一扇窗</span>
        </button>
      </div>

      {filteredWorks.length === 0 ? (
        <div className="py-20 px-6 studio-panel rounded-2xl text-center max-w-md mx-auto space-y-4">
          <FolderHeart className="w-9 h-9 text-[#CFA962] mx-auto opacity-85" />
          <div className="font-serif-cn text-[1rem] font-medium text-[#F3ECE0]">
            藏珍馆暂空
          </div>
          <p className="text-[0.75rem] text-[#8E8579]">
            在光影演播台或纹样工坊中收藏心仪搭配，即可随时回看与微调。
          </p>
          <button
            type="button"
            onClick={onStartNewScheme}
            className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 text-[0.8125rem] font-medium text-[#F3ECE0] btn-lacquer rounded-xl cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-[#F2D59B]" />
            <span>去设计一扇窗</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredWorks.map((work) => {
            const patternMeta =
              PATTERN_TEMPLATES.find((p) => p.id === work.patternId) ||
              PATTERN_TEMPLATES[0];
            const realWindowAsset = REAL_WINDOW_ASSETS[work.patternId];
            const toneFilter = getColorStyleCssFilter(
              work.preferences?.colorStyle || 'classic-contrast'
            );

            return (
              <SpotlightPanel
                key={work.id}
                spotlightColor={`${realWindowAsset.dominantColors[0]}26`}
                className="group rounded-2xl transition-all hover:border-[#CFA962]/40"
              >
                <article className="h-full flex flex-col justify-between">
                {/* Backlit Museum Specimen Pedestal + Vertical Serif Seal */}
                <div className="relative p-5 bg-[#0E0C0A]/90 border-b border-[#F3ECE0]/[0.07] flex flex-col items-center justify-center">
                  {/* Vertical Traditional Exhibition Tag (inspired by chinese-colors & jizhi) */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-3 right-3 px-1.5 py-2 rounded-[4px] border text-[0.625rem] font-serif-cn tracking-[0.18em] writing-vertical-rl select-none ${
                      work.type === 'scheme'
                        ? 'bg-[#B83830]/20 border-[#B83830]/45 text-[#F2B5AF]'
                        : 'bg-[#CFA962]/15 border-[#CFA962]/40 text-[#E8C984]'
                    }`}
                  >
                    {work.type === 'scheme' ? '方案' : '工坊'}
                  </span>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-6 rounded-full blur-2xl opacity-20 group-hover:opacity-35 transition-opacity"
                    style={{
                      background: `radial-gradient(circle, ${realWindowAsset.dominantColors[0]} 0%, transparent 72%)`,
                    }}
                  />
                  <div className="relative z-10 w-28 h-36 rounded-[4px] border border-[#F3ECE0]/20 overflow-hidden bg-[#1A1714] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.85)]">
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
                        className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                        style={{ filter: toneFilter }}
                      />
                    )}
                  </div>

                  {/* 4-Glass-Chip Ribbon */}
                  <div className="relative z-10 mt-3.5 flex items-center gap-1.5">
                    {(['center', 'petal', 'corner', 'border'] as const).map((rk) => (
                      <span
                        key={rk}
                        style={{ backgroundColor: work.regionColors[rk] || '#F2EFE9' }}
                        className="w-5 h-2 rounded-[2px] glass-chip border border-white/15"
                      />
                    ))}
                  </div>
                </div>

                {/* Folio Metadata & Actions */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3.5">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[0.6875rem] text-[#CFA962] truncate">
                        {work.sceneName}
                      </span>
                      <span className="text-[0.75rem] font-mono-num font-semibold text-[#F3ECE0] shrink-0">
                        ¥{work.totalPrice}
                      </span>
                    </div>
                    <h2 className="font-serif-cn text-[0.9375rem] font-semibold text-[#F3ECE0] truncate">
                      {work.title}
                    </h2>
                    <div className="text-[0.6875rem] font-mono-num text-[#8E8579] truncate">
                      {patternMeta.name} · {work.dimensionsCm.width}×{work.dimensionsCm.height} cm
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-1.5 pt-2.5 border-t border-[#F3ECE0]/[0.07]">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onLoadWorkToPreview(work)}
                        aria-label={`预览 ${work.title}`}
                        className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-[0.75rem] font-medium text-[#F3ECE0] bg-[#2B2621] hover:bg-[#38312A] border border-[#CFA962]/30 rounded-lg cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#CFA962]" />
                        <span>预览</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onLoadWorkToDiy(work)}
                        aria-label={`调色 ${work.title}`}
                        className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-[0.75rem] font-medium text-[#D6CEC2] bg-[#141210] border border-[#F3ECE0]/10 hover:border-[#CFA962]/40 hover:text-[#F3ECE0] rounded-lg cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#CFA962]" />
                        <span>调色</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onDuplicateWork(work.id)}
                        aria-label={`复制 ${work.title}`}
                        className="min-w-[30px] min-h-[30px] flex items-center justify-center text-[#8E8579] hover:text-[#F3ECE0] rounded-lg cursor-pointer"
                      >
                        <CopyPlus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteWork(work.id)}
                        aria-label={`删除 ${work.title}`}
                        className="min-w-[30px] min-h-[30px] flex items-center justify-center text-[#8E8579] hover:text-[#E87A72] rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
              </SpotlightPanel>
            );
          })}
        </div>
      )}
    </div>
  );
};
