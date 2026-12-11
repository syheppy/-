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
    <div className="space-y-3.5">
      <h1 className="sr-only">方案藏珍</h1>

      {/* Single-Row Native Mobile Filter Bar */}
      <div className="grid grid-cols-3 gap-1 p-1 studio-tray rounded-xl">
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
            className={`min-h-[32px] text-[0.75rem] rounded-lg cursor-pointer ${
              typeFilter === tab.id
                ? 'bg-[#2B2621] text-[#CFA962] border border-[#CFA962]/35 font-medium'
                : 'text-[#8E8579]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filteredWorks.length === 0 ? (
        <div className="py-16 px-6 studio-panel rounded-2xl text-center space-y-3.5">
          <FolderHeart className="w-8 h-8 text-[#CFA962] mx-auto opacity-85" />
          <div className="font-serif-cn text-[0.9375rem] font-medium text-[#F3ECE0]">
            藏珍馆暂空
          </div>
          <button
            type="button"
            onClick={onStartNewScheme}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-5 py-2 text-[0.8125rem] font-medium text-[#F3ECE0] btn-lacquer rounded-xl cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-[#F2D59B]" />
            <span>去设计一扇窗</span>
          </button>
        </div>
      ) : (
        /* Native 2-Column Mobile Gallery Grid (4 Works Visible on One Phone Screen!) */
        <div className="grid grid-cols-2 gap-2.5">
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
                className="studio-panel rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                {/* Compact Backlit Specimen Header + Vertical Seal */}
                <div className="relative p-3 bg-[#0E0C0A]/90 border-b border-[#F3ECE0]/[0.07] flex flex-col items-center">
                  <span
                    aria-hidden="true"
                    className={`absolute top-2 right-2 px-1 py-1.5 rounded-[3px] border text-[0.5625rem] font-serif-cn tracking-[0.14em] writing-vertical-rl select-none ${
                      work.type === 'scheme'
                        ? 'bg-[#B83830]/20 border-[#B83830]/45 text-[#F2B5AF]'
                        : 'bg-[#CFA962]/15 border-[#CFA962]/40 text-[#E8C984]'
                    }`}
                  >
                    {work.type === 'scheme' ? '方案' : '工坊'}
                  </span>

                  <div className="w-20 h-26 rounded-[3px] border border-[#F3ECE0]/20 overflow-hidden bg-[#1A1714] shadow-md">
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

                  {/* 4-Color Stained-Glass Ribbon */}
                  <div className="mt-2.5 flex items-center gap-1">
                    {(['center', 'petal', 'corner', 'border'] as const).map((rk) => (
                      <span
                        key={rk}
                        style={{ backgroundColor: work.regionColors[rk] || '#F2EFE9' }}
                        className="w-3.5 h-1.5 rounded-[1px] glass-chip border border-white/15"
                      />
                    ))}
                  </div>
                </div>

                {/* Compact Metadata & Actions */}
                <div className="p-2.5 flex-1 flex flex-col justify-between gap-2.5">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[0.625rem] text-[#CFA962] truncate">
                        {work.sceneName.replace(/老小区|城中村|无窗台/g, '')}
                      </span>
                      <span className="text-[0.6875rem] font-mono-num font-semibold text-[#F3ECE0] shrink-0">
                        ¥{work.totalPrice}
                      </span>
                    </div>
                    <h2 className="font-serif-cn text-[0.8125rem] font-semibold text-[#F3ECE0] truncate">
                      {work.title}
                    </h2>
                    <div className="text-[0.625rem] font-mono-num text-[#8E8579] truncate">
                      {patternMeta.name} · {work.dimensionsCm.width}×{work.dimensionsCm.height}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F3ECE0]/[0.07]">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onLoadWorkToPreview(work)}
                        aria-label={`预览 ${work.title}`}
                        className="min-h-[26px] inline-flex items-center gap-0.5 px-2 text-[0.6875rem] font-medium text-[#F3ECE0] bg-[#2B2621] border border-[#CFA962]/30 rounded-md cursor-pointer"
                      >
                        <Eye className="w-3 h-3 text-[#CFA962]" />
                        <span>看</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onLoadWorkToDiy(work)}
                        aria-label={`调色 ${work.title}`}
                        className="min-h-[26px] inline-flex items-center gap-0.5 px-2 text-[0.6875rem] font-medium text-[#D6CEC2] bg-[#141210] border border-[#F3ECE0]/10 rounded-md cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3 text-[#CFA962]" />
                        <span>改</span>
                      </button>
                    </div>
                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={() => onDuplicateWork(work.id)}
                        aria-label={`复制 ${work.title}`}
                        className="w-[24px] h-[26px] flex items-center justify-center text-[#8E8579] cursor-pointer"
                      >
                        <CopyPlus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteWork(work.id)}
                        aria-label={`删除 ${work.title}`}
                        className="w-[24px] h-[26px] flex items-center justify-center text-[#8E8579] hover:text-[#E87A72] cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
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
