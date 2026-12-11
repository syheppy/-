/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Camera,
  Sun,
  Palette,
  ShoppingBag,
  FolderHeart,
} from 'lucide-react';
import { REAL_WINDOW_ASSETS } from './utils/realWindows';
import {
  GlassTexture,
  PATTERN_TEMPLATES,
  PatternId,
  QuadCorners,
  RenovationScheme,
  SOFT_FURNISHING_CATALOG,
  SavedWorkItem,
  UserPreferences,
  WINDOW_SCENE_PRESETS,
  WindowScenePreset,
  generateRenovationSchemes,
} from './utils/yiyuLogic';
import { CaptureAndPreferencesView } from './components/CaptureAndPreferencesView';
import { PreviewAndLightStudio } from './components/PreviewAndLightStudio';
import { PatternDiyWorkshop } from './components/PatternDiyWorkshop';
import { MaterialListAndBudget } from './components/MaterialListAndBudget';
import { PersonalSchemeLibrary } from './components/PersonalSchemeLibrary';

type ActiveModuleTab = 'capture' | 'preview' | 'diy' | 'materials' | 'library';

const INITIAL_SAVED_WORKS: SavedWorkItem[] = [
  {
    id: 'saved-1',
    type: 'scheme',
    title: '竹影茶歇 · 南向飘窗',
    createdAt: '2026-11-10',
    sceneName: '老小区南向飘窗',
    sillLabel: '内凹飘窗 · 深52cm',
    patternId: 'begonia',
    glassTexture: 'water-ripple',
    regionColors: {
      center: '#B8332A',
      petal: '#E09F3E',
      corner: '#1D4E89',
      border: '#2A6F4E',
    },
    dimensionsCm: { width: 140, height: 125 },
    itemIds: ['film-static-custom', 'lamp-begonia-night', 'mat-rush-foldable'],
    totalPrice: 166,
    preferences: {
      budget: '100-300',
      scenario: 'tea-daydream',
      colorStyle: 'classic-contrast',
    },
    note: '西关十字海棠纹搭配蔺草茶席，午后斜阳投射暖红花影。',
  },
  {
    id: 'saved-2',
    type: 'diy-pattern',
    title: '梅花冰裂 · 防窥窗贴',
    createdAt: '2026-11-11',
    sceneName: '城中村单间平窗',
    sillLabel: '标准平窗 · 深14cm',
    patternId: 'ice-crack',
    glassTexture: 'frosted-matte',
    regionColors: {
      center: '#9B8EA9',
      petal: '#F2EFE9',
      corner: '#7A9A95',
      border: '#E6C280',
    },
    dimensionsCm: { width: 110, height: 135 },
    itemIds: ['film-static-custom', 'shelf-clamp-sill'],
    totalPrice: 91,
    preferences: {
      budget: 'under-100',
      scenario: 'privacy-shield',
      colorStyle: 'modern-muted',
    },
    note: '高遮蔽梅花冰裂水波纹，柔化窗外杂景。',
  },
  {
    id: 'saved-3',
    type: 'scheme',
    title: '骑楼拱券 · 临街暮光',
    createdAt: '2026-11-12',
    sceneName: '临街窄窗无窗台',
    sillLabel: '平齐无窗台',
    patternId: 'arch-transom',
    glassTexture: 'water-ripple',
    regionColors: {
      center: '#B8332A',
      petal: '#2A6F4E',
      corner: '#E09F3E',
      border: '#1D4E89',
    },
    dimensionsCm: { width: 85, height: 150 },
    itemIds: ['film-static-custom', 'lamp-begonia-night', 'shelf-clamp-sill'],
    totalPrice: 147,
    preferences: {
      budget: '100-300',
      scenario: 'night-vibe',
      colorStyle: 'classic-contrast',
    },
    note: '恩宁路骑楼扇形拱券，重构临街窄窗纵深。',
  },
  {
    id: 'saved-4',
    type: 'diy-pattern',
    title: '余荫菱花 · 琥珀书房',
    createdAt: '2026-11-12',
    sceneName: '老小区南向飘窗',
    sillLabel: '内凹飘窗 · 深52cm',
    patternId: 'diamond-lattice',
    glassTexture: 'crystal',
    regionColors: {
      center: '#7A9A95',
      petal: '#E6C280',
      corner: '#9B8EA9',
      border: '#F2EFE9',
    },
    dimensionsCm: { width: 140, height: 125 },
    itemIds: ['film-static-custom', 'lamp-brass-lantern'],
    totalPrice: 181,
    preferences: {
      budget: '100-300',
      scenario: 'reading-work',
      colorStyle: 'modern-muted',
    },
    note: '余荫山房菱花套方几何格，兼顾采光与棱面光影。',
  },
];

const WORKFLOW_STEPS: {
  id: Exclude<ActiveModuleTab, 'library'>;
  stepNum: string;
  label: string;
  mobileLabel: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'capture', stepNum: '壹', label: '拾窗', mobileLabel: '拾窗', icon: Camera },
  { id: 'preview', stepNum: '贰', label: '光影', mobileLabel: '光影', icon: Sun },
  { id: 'diy', stepNum: '叁', label: '工坊', mobileLabel: '工坊', icon: Palette },
  { id: 'materials', stepNum: '肆', label: '清单', mobileLabel: '清单', icon: ShoppingBag },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveModuleTab>('capture');

  const [selectedScene, setSelectedScene] = useState<WindowScenePreset>(
    WINDOW_SCENE_PRESETS[0]
  );
  const [corners, setCorners] = useState<QuadCorners>(
    WINDOW_SCENE_PRESETS[0].defaultCorners
  );
  const [preferences, setPreferences] = useState<UserPreferences>({
    budget: '100-300',
    scenario: 'tea-daydream',
    colorStyle: 'classic-contrast',
  });

  const [schemes, setSchemes] = useState<RenovationScheme[]>(() =>
    generateRenovationSchemes(
      {
        budget: '100-300',
        scenario: 'tea-daydream',
        colorStyle: 'classic-contrast',
      },
      WINDOW_SCENE_PRESETS[0]
    )
  );
  const [activeSchemeId, setActiveSchemeId] = useState<string>('scheme-a');
  const [hour, setHour] = useState<number>(15.5);
  const [isNightMode, setIsNightMode] = useState<boolean>(false);

  const [diyPatternId, setDiyPatternId] = useState<PatternId>('begonia');
  const [diyTexture, setDiyTexture] = useState<GlassTexture>('water-ripple');
  const [diyRegionColors, setDiyRegionColors] = useState<Record<string, string>>({
    ...PATTERN_TEMPLATES[0].palettes['classic-contrast'],
  });
  const [diyUseCustomColors, setDiyUseCustomColors] = useState<boolean>(false);
  const [diyDimensionsCm, setDiyDimensionsCm] = useState<{
    width: number;
    height: number;
  }>(WINDOW_SCENE_PRESETS[0].defaultDimensionsCm);

  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([
    'film-static-custom',
    'lamp-begonia-night',
    'mat-rush-foldable',
  ]);

  const [savedWorks, setSavedWorks] = useState<SavedWorkItem[]>(() => {
    try {
      const raw = localStorage.getItem('yiyu_saved_works_v2');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Deduplicate any legacy repeated saved schemes (e.g. repeated '浮光掠影 · 极简低成本焕新')
          const seen = new Set<string>();
          const deduped: SavedWorkItem[] = [];
          for (const item of parsed as SavedWorkItem[]) {
            const key = `${item.type}|${item.title}|${item.patternId}|${item.sceneName}|${item.glassTexture}`;
            if (!seen.has(key)) {
              seen.add(key);
              deduped.push(item);
            }
          }
          if (deduped.length > 0) return deduped;
        }
      }
    } catch {
      // ignore
    }
    return INITIAL_SAVED_WORKS;
  });

  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('yiyu_saved_works_v2', JSON.stringify(savedWorks));
    } catch {
      // ignore
    }
  }, [savedWorks]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeTab]);

  const showNotice = (msg: string) => {
    setBannerNotice(msg);
    setTimeout(() => {
      setBannerNotice((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const getTodayDateStr = () => new Date().toISOString().slice(0, 10);

  const handleGenerateAndPreview = () => {
    const nextSchemes = generateRenovationSchemes(preferences, selectedScene);
    setSchemes(nextSchemes);
    setActiveSchemeId(nextSchemes[0].id);
    setSelectedItemIds(nextSchemes[0].itemIds);
    setDiyPatternId(nextSchemes[0].patternId);
    setDiyTexture(nextSchemes[0].glassTexture);
    setDiyRegionColors(nextSchemes[0].regionColors);
    setDiyUseCustomColors(false);
    setDiyDimensionsCm(selectedScene.defaultDimensionsCm);
    setActiveTab('preview');
    showNotice('已生成 3 套光影方案');
  };

  const handleSelectScheme = (schemeId: string) => {
    setActiveSchemeId(schemeId);
    const found = schemes.find((s) => s.id === schemeId);
    if (found) {
      setSelectedItemIds(found.itemIds);
      setDiyPatternId(found.patternId);
      setDiyTexture(found.glassTexture);
      setDiyRegionColors(found.regionColors);
      setDiyUseCustomColors(Boolean(found.useCustomColors));
    }
  };

  const handleOpenDiyWithCurrent = () => {
    const current = schemes.find((s) => s.id === activeSchemeId) || schemes[0];
    setDiyPatternId(current.patternId);
    setDiyTexture(current.glassTexture);
    setDiyRegionColors({ ...current.regionColors });
    setDiyUseCustomColors(Boolean(current.useCustomColors));
    setActiveTab('diy');
  };

  const handleApplyDiyToPreview = () => {
    const patternName =
      PATTERN_TEMPLATES.find((p) => p.id === diyPatternId)?.name || '自定满洲纹';
    const updatedSchemes = schemes.map((s) =>
      s.id === activeSchemeId
        ? {
            ...s,
            title: diyUseCustomColors ? `${patternName} · 自定配色` : `${patternName} · 实拍原色`,
            patternId: diyPatternId,
            glassTexture: diyTexture,
            regionColors: { ...diyRegionColors },
            useCustomColors: diyUseCustomColors,
          }
        : s
    );
    setSchemes(updatedSchemes);
    setActiveTab('preview');
    showNotice('已应用至光影预览');
  };

  const handleSaveCurrentScheme = () => {
    const current = schemes.find((s) => s.id === activeSchemeId) || schemes[0];
    const items = SOFT_FURNISHING_CATALOG.filter((i) =>
      selectedItemIds.includes(i.id)
    );
    const totalPrice = items.reduce((sum, i) => sum + i.price, 0);

    const existingIdx = savedWorks.findIndex(
      (w) =>
        w.type === 'scheme' &&
        w.patternId === current.patternId &&
        w.sceneName === selectedScene.name &&
        w.glassTexture === current.glassTexture &&
        Boolean(w.useCustomColors) === Boolean(current.useCustomColors)
    );

    const newEntry: SavedWorkItem = {
      id: existingIdx >= 0 ? savedWorks[existingIdx].id : `scheme-${Date.now()}`,
      type: 'scheme',
      title: current.title,
      createdAt: getTodayDateStr(),
      sceneName: selectedScene.name,
      sillLabel: selectedScene.sillLabel,
      patternId: current.patternId,
      glassTexture: current.glassTexture,
      regionColors: { ...current.regionColors },
      useCustomColors: Boolean(current.useCustomColors),
      dimensionsCm: { ...diyDimensionsCm },
      itemIds: [...selectedItemIds],
      totalPrice,
      preferences: { ...preferences },
      note: current.designNote,
    };

    if (existingIdx >= 0) {
      const next = [...savedWorks];
      next.splice(existingIdx, 1);
      setSavedWorks([newEntry, ...next]);
      showNotice('已更新收藏');
    } else {
      setSavedWorks([newEntry, ...savedWorks]);
      showNotice('已收藏');
    }
  };

  const handleSaveDiyWork = (customTitle: string) => {
    const items = SOFT_FURNISHING_CATALOG.filter((i) =>
      selectedItemIds.includes(i.id)
    );
    const totalPrice = items.reduce((sum, i) => sum + i.price, 0);
    const patternMeta =
      PATTERN_TEMPLATES.find((p) => p.id === diyPatternId) || PATTERN_TEMPLATES[0];

    const existingIdx = savedWorks.findIndex(
      (w) =>
        w.type === 'diy-pattern' &&
        w.title === customTitle &&
        w.patternId === diyPatternId &&
        w.sceneName === selectedScene.name &&
        w.glassTexture === diyTexture
    );

    const newEntry: SavedWorkItem = {
      id: existingIdx >= 0 ? savedWorks[existingIdx].id : `diy-${Date.now()}`,
      type: 'diy-pattern',
      title: customTitle,
      createdAt: getTodayDateStr(),
      sceneName: selectedScene.name,
      sillLabel: selectedScene.sillLabel,
      patternId: diyPatternId,
      glassTexture: diyTexture,
      regionColors: { ...diyRegionColors },
      useCustomColors: diyUseCustomColors,
      dimensionsCm: { ...diyDimensionsCm },
      itemIds: [...selectedItemIds],
      totalPrice,
      preferences: { ...preferences },
      note: `${patternMeta.name} ${diyDimensionsCm.width}×${diyDimensionsCm.height}cm`,
    };

    if (existingIdx >= 0) {
      const next = [...savedWorks];
      next.splice(existingIdx, 1);
      setSavedWorks([newEntry, ...next]);
      showNotice('已更新作品');
    } else {
      setSavedWorks([newEntry, ...savedWorks]);
      showNotice('已收藏作品');
    }
  };

  const handleLoadWorkToPreview = (work: SavedWorkItem) => {
    const customScheme: RenovationScheme = {
      id: 'scheme-a',
      code: '藏珍',
      title: work.title,
      subtitle: work.sceneName,
      patternId: work.patternId,
      glassTexture: work.glassTexture,
      regionColors: { ...work.regionColors },
      useCustomColors: Boolean(work.useCustomColors),
      itemIds: [...work.itemIds],
      designNote: work.note,
      privacyRating: '85% 遮蔽',
      lightPlayRating: '满洲窗彩影',
      estimatedMinutes: 15,
    };
    setSchemes([customScheme, ...schemes.slice(1)]);
    setActiveSchemeId('scheme-a');
    setSelectedItemIds([...work.itemIds]);
    setPreferences({ ...work.preferences });
    setDiyDimensionsCm({ ...work.dimensionsCm });
    setDiyUseCustomColors(Boolean(work.useCustomColors));
    setActiveTab('preview');
    showNotice(`已载入「${work.title}」`);
  };

  const handleLoadWorkToDiy = (work: SavedWorkItem) => {
    setDiyPatternId(work.patternId);
    setDiyTexture(work.glassTexture);
    setDiyRegionColors({ ...work.regionColors });
    setDiyUseCustomColors(Boolean(work.useCustomColors));
    setDiyDimensionsCm({ ...work.dimensionsCm });
    setActiveTab('diy');
  };

  const handleDuplicateWork = (workId: string) => {
    const target = savedWorks.find((w) => w.id === workId);
    if (!target) return;
    const copy: SavedWorkItem = {
      ...target,
      id: `copy-${Date.now()}`,
      title: `${target.title} 副本`,
      createdAt: getTodayDateStr(),
    };
    setSavedWorks([copy, ...savedWorks]);
    showNotice('已复制');
  };

  const handleDeleteWork = (workId: string) => {
    setSavedWorks(savedWorks.filter((w) => w.id !== workId));
    showNotice('已移除');
  };

  const activeScheme =
    schemes.find((s) => s.id === activeSchemeId) || schemes[0];

  // Sample active stained-glass dominant colors for ultra-subtle darkroom ambient light breathing
  const activePatternForGlow: PatternId =
    activeTab === 'diy'
      ? diyPatternId
      : activeTab === 'capture'
      ? preferences.scenario === 'privacy-shield'
        ? 'ice-crack'
        : preferences.scenario === 'reading-work'
        ? 'diamond-lattice'
        : preferences.scenario === 'night-vibe'
        ? selectedScene.sillType === 'none'
          ? 'arch-transom'
          : 'octagon'
        : 'begonia'
      : activeScheme.patternId;
  const ambientColors = REAL_WINDOW_ASSETS[activePatternForGlow].dominantColors;

  const ALL_MOBILE_TABS: {
    id: ActiveModuleTab;
    mobileLabel: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    ...WORKFLOW_STEPS.map((s) => ({
      id: s.id,
      mobileLabel: s.mobileLabel,
      icon: s.icon,
    })),
    { id: 'library', mobileLabel: '藏珍', icon: FolderHeart },
  ];

  return (
    <div className="relative min-h-screen flex flex-col bg-[#12100E] text-[#F3ECE0] text-[0.875rem] pb-[78px] md:pb-0 overflow-x-clip">
      {/* Subtle Architectural Plaster Grain + Living Stained-Glass Ambient Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 atelier-grain"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-700"
        style={{
          background: [
            `radial-gradient(ellipse 56% 42% at 28% 18%, ${ambientColors[0]}1F 0%, transparent 70%)`,
            `radial-gradient(ellipse 48% 38% at 72% 24%, ${ambientColors[1]}18 0%, transparent 72%)`,
            `radial-gradient(ellipse 62% 50% at 50% 100%, rgba(207, 169, 98, 0.06) 0%, transparent 65%)`,
          ].join(', '),
        }}
      />

      {/* Floating Obsidian Frosted-Glass Island Navigation (Museum Lightbox) */}
      <header className="sticky top-0 z-30 pointer-events-none pt-3.5 pb-1.5">
        <div className="max-w-[1340px] mx-auto flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] px-5 sm:px-8">
          {/* Left: Refined Cantonese Window Seal + Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('capture');
            }}
            className="pointer-events-auto justify-self-start inline-flex items-center gap-2.5 shrink-0 px-1 py-1 group"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="w-[24px] h-[24px] shrink-0 transition-transform duration-200 group-hover:scale-105 drop-shadow-[0_2px_8px_rgba(184,56,48,0.45)]"
            >
              <rect
                x="1"
                y="1"
                width="22"
                height="22"
                rx="6"
                fill="#B83830"
                stroke="rgba(255,226,204,0.28)"
                strokeWidth="0.75"
              />
              <path
                d="M12 5.5 C13.9 5.5 15 6.9 14.5 9 C16.6 9.5 18.5 10.6 18.5 12 C18.5 13.4 16.6 14.5 14.5 15 C15 17.1 13.9 18.5 12 18.5 C10.1 18.5 9 17.1 9.5 15 C7.4 14.5 5.5 13.4 5.5 12 C5.5 10.6 7.4 9.5 9.5 9 C9 6.9 10.1 5.5 12 5.5 Z"
                fill="none"
                stroke="#F3ECE0"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12" r="1.45" fill="#E6C280" />
            </svg>
            <div className="flex items-baseline gap-2">
              <span className="font-serif-cn text-[1.125rem] font-semibold tracking-[0.06em] text-[#F3ECE0]">
                一隅
              </span>
              <span className="hidden lg:inline text-[0.6875rem] tracking-[0.14em] text-[#8A8073]">
                满洲窗光影工坊
              </span>
            </div>
          </a>

          {/* Center: Floating Obsidian Frosted-Glass Pill Island with Spring Active Indicator */}
          <nav
            aria-label="主工作流导航"
            className="pointer-events-auto hidden md:inline-flex items-center gap-0.5 p-1.5 rounded-full studio-glass-hud"
          >
            {WORKFLOW_STEPS.map((item) => {
              const isCurrent = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`relative min-h-[34px] px-4 py-1 rounded-full inline-flex items-center gap-1.5 text-[0.8125rem] tracking-[0.06em] cursor-pointer ${
                    isCurrent
                      ? 'text-[#F3ECE0] font-semibold'
                      : 'text-[#9D9386] hover:text-[#F3ECE0] font-normal'
                  }`}
                >
                  {isCurrent && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#2B2621] border border-[#F3ECE0]/14 shadow-[inset_0_1px_0_rgba(255,250,240,0.12),0_2px_8px_rgba(0,0,0,0.45)]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {isCurrent && (
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-[#CFA962] shadow-[0_0_6px_rgba(207,169,98,0.85)] shrink-0"
                      />
                    )}
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right: Matching Obsidian Archive Pill */}
          <div className="pointer-events-auto justify-self-end flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              aria-current={activeTab === 'library' ? 'page' : undefined}
              className={`group min-h-[38px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full studio-glass-hud text-[0.8125rem] cursor-pointer ${
                activeTab === 'library'
                  ? 'text-[#F3ECE0] font-semibold border-[#CFA962]/45 bg-[#2B2621]/90'
                  : 'text-[#A99F91] hover:text-[#F3ECE0] font-medium'
              }`}
            >
              <FolderHeart
                className={`w-[15px] h-[15px] transition-colors ${
                  activeTab === 'library'
                    ? 'text-[#CFA962]'
                    : 'text-[#9D9386] group-hover:text-[#CFA962]'
                }`}
              />
              <span>藏珍</span>
              <span
                className={`px-1.5 py-0.5 rounded-full font-mono-num text-[0.6875rem] leading-none transition-colors ${
                  activeTab === 'library'
                    ? 'bg-[#B83830] text-[#F3ECE0]'
                    : 'bg-[#F3ECE0]/10 text-[#CFA962] group-hover:bg-[#F3ECE0]/15'
                }`}
              >
                {savedWorks.length}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Non-Layout-Shifting Floating Toast */}
      {bannerNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4"
        >
          <div className="inline-flex items-center gap-2 studio-glass-hud text-[#F3ECE0] border-[#CFA962]/35 text-[0.75rem] py-1.5 px-4 rounded-full font-medium whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#CFA962] shadow-[0_0_6px_rgba(207,169,98,0.9)] shrink-0" />
            <span>{bannerNotice}</span>
          </div>
        </div>
      )}

      <main
        className={`relative z-10 flex-1 w-full mx-auto px-4 sm:px-6 ${
          activeTab === 'capture' || activeTab === 'preview'
            ? 'max-w-[1440px] py-2.5 sm:py-3.5'
            : 'max-w-[1340px] py-5 sm:py-7'
        }`}
      >
        {activeTab === 'capture' && (
          <CaptureAndPreferencesView
            selectedScene={selectedScene}
            onSelectScene={setSelectedScene}
            corners={corners}
            onChangeCorners={setCorners}
            preferences={preferences}
            onChangePreferences={setPreferences}
            onGenerateAndPreview={handleGenerateAndPreview}
          />
        )}

        {activeTab === 'preview' && (
          <PreviewAndLightStudio
            scene={selectedScene}
            corners={corners}
            schemes={schemes}
            activeSchemeId={activeSchemeId}
            colorStyle={preferences.colorStyle}
            onSelectScheme={handleSelectScheme}
            onChangeGlassTexture={(nextTexture) => {
              setDiyTexture(nextTexture);
              setSchemes((prev) =>
                prev.map((s) =>
                  s.id === activeSchemeId ? { ...s, glassTexture: nextTexture } : s
                )
              );
            }}
            hour={hour}
            onChangeHour={setHour}
            isNightMode={isNightMode}
            onToggleNightMode={setIsNightMode}
            onOpenDiyWithCurrent={handleOpenDiyWithCurrent}
            onOpenMaterialList={() => setActiveTab('materials')}
            onSaveCurrentScheme={handleSaveCurrentScheme}
          />
        )}

        {activeTab === 'diy' && (
          <PatternDiyWorkshop
            patternId={diyPatternId}
            onChangePatternId={setDiyPatternId}
            glassTexture={diyTexture}
            onChangeGlassTexture={setDiyTexture}
            regionColors={diyRegionColors}
            onChangeRegionColors={setDiyRegionColors}
            useCustomColors={diyUseCustomColors}
            onChangeUseCustomColors={setDiyUseCustomColors}
            dimensionsCm={diyDimensionsCm}
            onChangeDimensionsCm={setDiyDimensionsCm}
            onApplyToPreview={handleApplyDiyToPreview}
            onSaveDiyWork={handleSaveDiyWork}
          />
        )}

        {activeTab === 'materials' && (
          <MaterialListAndBudget
            selectedItemIds={selectedItemIds}
            onChangeSelectedItemIds={setSelectedItemIds}
            budgetRange={preferences.budget}
            onChangeBudgetRange={(budget) =>
              setPreferences({ ...preferences, budget })
            }
            activeSchemeTitle={activeScheme.title}
            activePatternId={activeScheme.patternId}
            activeGlassTexture={activeScheme.glassTexture}
            activeRegionColors={activeScheme.regionColors}
            useCustomColors={Boolean(activeScheme.useCustomColors)}
            activeColorStyle={preferences.colorStyle}
            dimensionsCm={diyDimensionsCm}
          />
        )}

        {activeTab === 'library' && (
          <PersonalSchemeLibrary
            savedWorks={savedWorks}
            onLoadWorkToPreview={handleLoadWorkToPreview}
            onLoadWorkToDiy={handleLoadWorkToDiy}
            onDuplicateWork={handleDuplicateWork}
            onDeleteWork={handleDeleteWork}
            onStartNewScheme={() => setActiveTab('capture')}
          />
        )}
      </main>

      {/* Quiet Darkroom Colophon Footer */}
      <footer className="relative z-10 hidden md:block border-t border-[#F3ECE0]/[0.07] py-4 px-6 mt-auto">
        <div className="max-w-[1340px] mx-auto px-2 flex items-center justify-between text-[0.75rem] text-[#787065]">
          <span className="font-serif-cn tracking-[0.06em] text-[#A99F91]">
            一隅 · 广式满洲窗轻改造工作台
          </span>
          <div className="flex items-center gap-6">
            {WORKFLOW_STEPS.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveTab(step.id)}
                className={`hover:text-[#F3ECE0] cursor-pointer ${
                  activeTab === step.id ? 'text-[#CFA962]' : ''
                }`}
              >
                {step.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className={`hover:text-[#F3ECE0] cursor-pointer ${
                activeTab === 'library' ? 'text-[#CFA962]' : ''
              }`}
            >
              藏珍
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Floating Obsidian Frosted-Glass Dock */}
      <nav
        aria-label="移动端底部导航栏"
        data-testid="mobile-bottom-tabbar"
        className="md:hidden fixed bottom-3 inset-x-4 z-40 h-[58px] px-1.5 rounded-full studio-glass-hud grid grid-cols-5 items-center"
      >
        {ALL_MOBILE_TABS.map((item) => {
          const isCurrent = activeTab === item.id;
          const IconComponent = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`relative h-[44px] rounded-full flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                isCurrent
                  ? 'bg-[#2B2621] text-[#CFA962] border border-[#F3ECE0]/12 shadow-sm'
                  : 'text-[#8E8579]'
              }`}
            >
              <IconComponent
                className={`w-[17px] h-[17px] ${
                  isCurrent ? 'stroke-[2.1]' : 'stroke-[1.6]'
                }`}
              />
              <span className="text-[0.6875rem] font-medium leading-none">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
