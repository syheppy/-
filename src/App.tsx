/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Camera,
  Sun,
  Palette,
  ShoppingBag,
  FolderHeart,
} from 'lucide-react';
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
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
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

    const newEntry: SavedWorkItem = {
      id: `scheme-${Date.now()}`,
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

    setSavedWorks([newEntry, ...savedWorks]);
    showNotice('已收藏');
  };

  const handleSaveDiyWork = (customTitle: string) => {
    const items = SOFT_FURNISHING_CATALOG.filter((i) =>
      selectedItemIds.includes(i.id)
    );
    const totalPrice = items.reduce((sum, i) => sum + i.price, 0);
    const patternMeta =
      PATTERN_TEMPLATES.find((p) => p.id === diyPatternId) || PATTERN_TEMPLATES[0];

    const newEntry: SavedWorkItem = {
      id: `diy-${Date.now()}`,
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

    setSavedWorks([newEntry, ...savedWorks]);
    showNotice('已收藏作品');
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
    <div className="min-h-screen flex flex-col bg-[#F5F2EB] text-[#1C1916] text-[0.875rem] pb-[68px] md:pb-0">
      {/* Deep Rosewood & Matte Brass Gallery Top Bar (Option C) */}
      <header
        style={{
          boxShadow:
            'inset 0 1px 0 rgba(230, 194, 128, 0.14), 0 6px 20px -10px rgba(24, 16, 10, 0.55)',
        }}
        className="sticky top-0 z-30 border-b border-[#C69D53]/35 bg-gradient-to-b from-[#281C14] to-[#1D140F] backdrop-blur-xl"
      >
        <div className="max-w-6xl mx-auto h-[56px] grid grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8">
          {/* Left: Lacquer Begonia Seal + Ivory Serif Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('capture');
            }}
            className="justify-self-start inline-flex items-center gap-2.5 shrink-0 group"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="w-[24px] h-[24px] shrink-0 transition-transform duration-200 group-hover:scale-105 drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]"
            >
              <rect
                x="1"
                y="1"
                width="22"
                height="22"
                rx="4"
                fill="#992D27"
                stroke="#E6C280"
                strokeOpacity="0.65"
                strokeWidth="0.9"
              />
              <path
                d="M12 5.4 C13.9 5.4 15 6.8 14.5 8.9 C16.6 9.4 18.6 10.5 18.6 12 C18.6 13.5 16.6 14.6 14.5 15.1 C15 17.2 13.9 18.6 12 18.6 C10.1 18.6 9 17.2 9.5 15.1 C7.4 14.6 5.4 13.5 5.4 12 C5.4 10.5 7.4 9.4 9.5 8.9 C9 6.8 10.1 5.4 12 5.4 Z"
                fill="none"
                stroke="#FCF6EA"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12" r="1.5" fill="#F0CF8E" />
            </svg>
            <span className="font-serif-cn text-[1.125rem] font-semibold tracking-[0.08em] text-[#F7F1E5]">
              一隅
            </span>
          </a>

          {/* Center: Antique Brass Editorial Nav (Strictly Centered) */}
          <nav
            aria-label="主工作流导航"
            className="hidden md:flex items-center h-full gap-9"
          >
            {WORKFLOW_STEPS.map((item) => {
              const isCurrent = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`relative h-full inline-flex items-center px-1.5 text-[0.875rem] tracking-[0.08em] cursor-pointer ${
                    isCurrent
                      ? 'text-[#F2D394] font-medium'
                      : 'text-[#C8BCAA] hover:text-[#FAF4E8] font-normal'
                  }`}
                >
                  <span>{item.label}</span>
                  {isCurrent && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-[-1px] inset-x-0 h-[2px] bg-gradient-to-r from-[#C69D53]/60 via-[#F2D394] to-[#C69D53]/60 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Matte Brass Archive Link */}
          <div className="justify-self-end flex items-center h-full shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              aria-current={activeTab === 'library' ? 'page' : undefined}
              className={`group relative h-full inline-flex items-center gap-1.5 px-1 text-[0.8125rem] tracking-[0.04em] cursor-pointer ${
                activeTab === 'library'
                  ? 'text-[#F2D394] font-medium'
                  : 'text-[#D6CBB9] hover:text-[#FAF4E8] font-normal'
              }`}
            >
              <FolderHeart
                className={`w-[15px] h-[15px] transition-colors ${
                  activeTab === 'library'
                    ? 'text-[#F2D394]'
                    : 'text-[#C69D53]/85 group-hover:text-[#F2D394]'
                }`}
              />
              <span>藏珍</span>
              <span
                className={`px-1.5 py-0.5 rounded-full font-mono-num text-[0.6875rem] leading-none transition-colors ${
                  activeTab === 'library'
                    ? 'bg-[#E6C280] text-[#1D140F] font-semibold'
                    : 'bg-[#E6C280]/15 text-[#E6C280] border border-[#C69D53]/30 group-hover:bg-[#E6C280]/25'
                }`}
              >
                {savedWorks.length}
              </span>
              {activeTab === 'library' && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-[-1px] inset-x-0 h-[2px] bg-gradient-to-r from-[#C69D53]/60 via-[#F2D394] to-[#C69D53]/60 rounded-full"
                />
              )}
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
          <div className="inline-flex items-center gap-2 bg-[#1C1916]/95 backdrop-blur-md text-[#FCFBF8] border border-[#C69D53]/40 shadow-lg text-[0.75rem] py-1.5 px-3.5 rounded-md font-medium whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E6C280] shrink-0" />
            <span>{bannerNotice}</span>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-6 sm:py-8">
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

      {/* Quiet Footer */}
      <footer className="hidden md:block border-t border-[#DED7C8] bg-[#F5F2EB] py-5 px-6 mt-10">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between text-[0.75rem] text-[#686056]">
          <span className="font-serif-cn text-[#1C1916]">一隅 · 满洲窗轻改造</span>
          <div className="flex items-center gap-5">
            {WORKFLOW_STEPS.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveTab(step.id)}
                className="hover:text-[#1C1916] cursor-pointer"
              >
                {step.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className="hover:text-[#1C1916] cursor-pointer"
            >
              藏珍
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (Deep Rosewood & Matte Brass) */}
      <nav
        aria-label="移动端底部导航栏"
        data-testid="mobile-bottom-tabbar"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-[#1E1510]/96 backdrop-blur-xl border-t border-[#C69D53]/30 grid grid-cols-5 items-center"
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
              className={`relative h-full min-h-[44px] flex flex-col items-center justify-center gap-1 cursor-pointer ${
                isCurrent ? 'text-[#F2D394]' : 'text-[#A99C8A]'
              }`}
            >
              {isCurrent && (
                <span className="absolute top-0 inset-x-5 h-[2px] bg-[#E6C280]" />
              )}
              <IconComponent
                className={`w-[18px] h-[18px] ${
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
