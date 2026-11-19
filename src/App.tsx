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
  Bookmark,
  Check,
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
    title: '竹影茶歇（老小区南向飘窗）',
    createdAt: '2026-11-10',
    sceneName: '老小区南向飘窗',
    sillLabel: '内凹飘窗（深 52cm）',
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
    note: '西关十字海棠纹搭配蔺草三折茶席垫，午后斜阳在飘窗台面投射温暖胭脂红花影。',
  },
  {
    id: 'saved-2',
    type: 'diy-pattern',
    title: '城中村单间（梅花冰裂防窥窗贴）',
    createdAt: '2026-11-11',
    sceneName: '城中村单间平窗',
    sillLabel: '标准平窗（深 14cm）',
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
    note: '92% 高遮蔽梅花冰裂水波纹，遮挡对楼视线同时保留柔和天青漫射光。',
  },
  {
    id: 'saved-3',
    type: 'scheme',
    title: '骑楼拱券（临街窄窗暮光角）',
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
    note: '恩宁路骑楼扇形拱券搭配免打孔夹持托板，在临街窄窗重构纵向建筑纵深。',
  },
  {
    id: 'saved-4',
    type: 'diy-pattern',
    title: '余荫菱花（低饱和琥珀书房角）',
    createdAt: '2026-11-12',
    sceneName: '老小区南向飘窗',
    sillLabel: '内凹飘窗（深 52cm）',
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
    note: '余荫山房菱花套方几何格搭配浅焙燕麦黄，兼顾书房采光通透度与棱面光影。',
  },
];

const WORKFLOW_STEPS: {
  id: Exclude<ActiveModuleTab, 'library'>;
  stepNum: string;
  label: string;
  mobileLabel: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'capture', stepNum: '壹', label: '拾窗校准', mobileLabel: '拾窗', icon: Camera },
  { id: 'preview', stepNum: '贰', label: '光影预览', mobileLabel: '光影', icon: Sun },
  { id: 'diy', stepNum: '叁', label: '纹样工坊', mobileLabel: '工坊', icon: Palette },
  { id: 'materials', stepNum: '肆', label: '物料清单', mobileLabel: '清单', icon: ShoppingBag },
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
  const [justSavedHeader, setJustSavedHeader] = useState<boolean>(false);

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
    }, 2800);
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
    setDiyDimensionsCm(selectedScene.defaultDimensionsCm);
    setActiveTab('preview');
    showNotice(`已为「${selectedScene.name}」生成 3 套满洲窗改造方案`);
  };

  const handleSelectScheme = (schemeId: string) => {
    setActiveSchemeId(schemeId);
    const found = schemes.find((s) => s.id === schemeId);
    if (found) {
      setSelectedItemIds(found.itemIds);
      setDiyPatternId(found.patternId);
      setDiyTexture(found.glassTexture);
      setDiyRegionColors(found.regionColors);
    }
  };

  const handleOpenDiyWithCurrent = () => {
    const current = schemes.find((s) => s.id === activeSchemeId) || schemes[0];
    setDiyPatternId(current.patternId);
    setDiyTexture(current.glassTexture);
    setDiyRegionColors({ ...current.regionColors });
    setActiveTab('diy');
  };

  const handleApplyDiyToPreview = () => {
    const patternName =
      PATTERN_TEMPLATES.find((p) => p.id === diyPatternId)?.name || '自定义满洲纹';
    const updatedSchemes = schemes.map((s) =>
      s.id === activeSchemeId
        ? {
            ...s,
            title: `${patternName}（自定彩玻方案）`,
            patternId: diyPatternId,
            glassTexture: diyTexture,
            regionColors: { ...diyRegionColors },
          }
        : s
    );
    setSchemes(updatedSchemes);
    setActiveTab('preview');
    showNotice('已将自定义纹样应用至光影预览');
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
      title: `${current.title}`,
      createdAt: getTodayDateStr(),
      sceneName: selectedScene.name,
      sillLabel: selectedScene.sillLabel,
      patternId: current.patternId,
      glassTexture: current.glassTexture,
      regionColors: { ...current.regionColors },
      dimensionsCm: { ...diyDimensionsCm },
      itemIds: [...selectedItemIds],
      totalPrice,
      preferences: { ...preferences },
      note: current.designNote,
    };

    setSavedWorks([newEntry, ...savedWorks]);
    setJustSavedHeader(true);
    setTimeout(() => setJustSavedHeader(false), 2000);
    showNotice(`已收入方案藏珍：「${newEntry.title}」`);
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
      dimensionsCm: { ...diyDimensionsCm },
      itemIds: [...selectedItemIds],
      totalPrice,
      preferences: { ...preferences },
      note: `工坊定制配色（${patternMeta.traditionalName}），实测窗幅 ${diyDimensionsCm.width}×${diyDimensionsCm.height}cm。`,
    };

    setSavedWorks([newEntry, ...savedWorks]);
    showNotice(`已收入方案藏珍：「${customTitle}」`);
  };

  const handleLoadWorkToPreview = (work: SavedWorkItem) => {
    const customScheme: RenovationScheme = {
      id: 'scheme-a',
      code: '藏珍方案',
      title: work.title,
      subtitle: `${work.sceneName}（${work.sillLabel}）`,
      patternId: work.patternId,
      glassTexture: work.glassTexture,
      regionColors: { ...work.regionColors },
      itemIds: [...work.itemIds],
      designNote: work.note,
      privacyRating: '85% 定制遮蔽',
      lightPlayRating: '全天候满洲窗彩影',
      estimatedMinutes: 15,
    };
    setSchemes([customScheme, ...schemes.slice(1)]);
    setActiveSchemeId('scheme-a');
    setSelectedItemIds([...work.itemIds]);
    setPreferences({ ...work.preferences });
    setDiyDimensionsCm({ ...work.dimensionsCm });
    setActiveTab('preview');
    showNotice(`已载入藏珍方案：「${work.title}」`);
  };

  const handleLoadWorkToDiy = (work: SavedWorkItem) => {
    setDiyPatternId(work.patternId);
    setDiyTexture(work.glassTexture);
    setDiyRegionColors({ ...work.regionColors });
    setDiyDimensionsCm({ ...work.dimensionsCm });
    setActiveTab('diy');
    showNotice(`已载入「${work.title}」至纹样工坊`);
  };

  const handleDuplicateWork = (workId: string) => {
    const target = savedWorks.find((w) => w.id === workId);
    if (!target) return;
    const copy: SavedWorkItem = {
      ...target,
      id: `copy-${Date.now()}`,
      title: `${target.title}（副本）`,
      createdAt: getTodayDateStr(),
    };
    setSavedWorks([copy, ...savedWorks]);
    showNotice(`已复制方案：「${target.title}」`);
  };

  const handleDeleteWork = (workId: string) => {
    setSavedWorks(savedWorks.filter((w) => w.id !== workId));
    showNotice('已从方案藏珍中移除');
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
      {/* Top Wood-Inlaid Editorial Workbench Header */}
      <header className="sticky top-0 z-30 border-b border-[#DED7C8] bg-[#F5F2EB]/92 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto min-h-[54px] md:min-h-[64px] flex items-center justify-between gap-4 px-5 sm:px-8 py-2">
          {/* Brand Lockup */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('capture');
            }}
            className="inline-flex items-center gap-2.5 shrink-0 group"
          >
            <svg
              viewBox="0 0 22 22"
              aria-hidden="true"
              className="w-6 h-6 rounded-[4px] border border-[#3A2416] shadow-[0_1px_2px_rgba(28,25,22,0.16)] shrink-0"
            >
              <rect x="0" y="0" width="11" height="11" fill="#B8332A" />
              <rect x="11" y="0" width="11" height="11" fill="#E09F3E" />
              <rect x="0" y="11" width="11" height="11" fill="#1D4E89" />
              <rect x="11" y="11" width="11" height="11" fill="#2A6F4E" />
              <rect x="6.5" y="6.5" width="9" height="9" fill="#FCFBF8" fillOpacity="0.18" stroke="#3A2416" strokeWidth="1" />
              <line x1="11" y1="0" x2="11" y2="22" stroke="#3A2416" strokeWidth="1.4" />
              <line x1="0" y1="11" x2="22" y2="11" stroke="#3A2416" strokeWidth="1.4" />
            </svg>
            <div className="flex items-baseline gap-2">
              <span className="font-serif-cn text-[1.1875rem] md:text-[1.25rem] font-semibold tracking-tight text-[#1C1916]">
                一隅
              </span>
              <span className="hidden sm:inline-block text-[0.75rem] text-[#686056] border-l border-[#DED7C8] pl-2">
                西关满洲窗轻改造工作台
              </span>
            </div>
          </a>

          {/* 4-Stage Sequential Renovation Workflow Navigation */}
          <nav
            aria-label="主工作流导航"
            className="hidden md:flex items-center p-1 bg-[#EBE5DA]/90 border border-[#DED7C8] shadow-tray-inset rounded-lg"
          >
            {WORKFLOW_STEPS.map((item, idx) => {
              const isCurrent = activeTab === item.id;
              return (
                <React.Fragment key={item.id}>
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="w-3 h-[1px] bg-[#DED7C8] mx-0.5 shrink-0"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-[6px] inline-flex items-center gap-1.5 text-[0.8125rem] cursor-pointer ${
                      isCurrent
                        ? 'bg-[#1C1916] text-[#FCFBF8] font-medium shadow-[0_1px_3px_rgba(28,25,22,0.2)]'
                        : 'text-[#686056] hover:text-[#1C1916] hover:bg-[#FCFBF8]/50'
                    }`}
                  >
                    <span
                      className={`font-serif-cn text-[0.75rem] px-1.5 py-0.5 rounded-[3px] leading-none ${
                        isCurrent
                          ? 'bg-[#8C2D28] text-[#FCFBF8]'
                          : 'bg-[#DED7C8]/70 text-[#686056]'
                      }`}
                    >
                      {item.stepNum}
                    </span>
                    <span>{item.label}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </nav>

          {/* Right Archive & Save Actions (Separated from Sequential Steps) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              aria-current={activeTab === 'library' ? 'page' : undefined}
              className={`hidden md:inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1.5 rounded-md border text-[0.75rem] font-medium cursor-pointer ${
                activeTab === 'library'
                  ? 'bg-[#1C1916] text-[#FCFBF8] border-[#1C1916]'
                  : 'bg-[#FCFBF8] text-[#1C1916] border-[#DED7C8] shadow-surface-inset hover:bg-white'
              }`}
            >
              <FolderHeart
                className={`w-3.5 h-3.5 ${
                  activeTab === 'library' ? 'text-[#E6C280]' : 'text-[#8C2D28]'
                }`}
              />
              <span>方案藏珍</span>
              <span
                className={`font-mono-num text-[0.6875rem] px-1.5 py-0.2 rounded-[3px] ${
                  activeTab === 'library'
                    ? 'bg-[#FCFBF8]/15 text-[#FCFBF8]'
                    : 'bg-[#EBE5DA] text-[#686056]'
                }`}
              >
                {savedWorks.length}
              </span>
            </button>

            {activeTab !== 'library' && (
              <button
                type="button"
                onClick={handleSaveCurrentScheme}
                className={`min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border text-[0.75rem] font-medium cursor-pointer ${
                  justSavedHeader
                    ? 'bg-[#2B6B4F] text-[#FCFBF8] border-[#2B6B4F]'
                    : 'bg-[#FCFBF8] hover:bg-white border-[#DED7C8] shadow-surface-inset text-[#1C1916]'
                }`}
              >
                {justSavedHeader ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#FCFBF8]" />
                    <span>已入藏珍</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5 text-[#8C2D28]" />
                    <span>收入藏珍</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Non-Layout-Shifting Floating Toast Notification */}
      {bannerNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4 w-full max-w-md flex justify-center"
        >
          <div className="inline-flex items-center gap-2 bg-[#1C1916]/95 backdrop-blur-md text-[#FCFBF8] border border-[#C69D53]/40 shadow-[0_10px_24px_-6px_rgba(28,25,22,0.35)] text-[0.75rem] py-2 px-4 rounded-md font-medium">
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

      {/* Desktop Architectural Footer */}
      <footer className="hidden md:block border-t border-[#DED7C8] bg-[#F5F2EB] py-7 px-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between gap-4 text-[0.75rem] text-[#686056]">
          <div className="flex items-center gap-3">
            <span className="font-serif-cn font-semibold text-[#1C1916]">一隅</span>
            <span className="text-[#DED7C8]">|</span>
            <span>广式满洲窗租房窗边轻改造与 24 小时彩玻光影工作台</span>
          </div>
          <div className="flex items-center gap-4">
            {WORKFLOW_STEPS.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveTab(step.id)}
                className="hover:text-[#1C1916] cursor-pointer"
              >
                {step.stepNum} · {step.label}
              </button>
            ))}
            <span className="text-[#DED7C8]">|</span>
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className="hover:text-[#1C1916] cursor-pointer"
            >
              方案藏珍 ({savedWorks.length})
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="移动端底部导航栏"
        data-testid="mobile-bottom-tabbar"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[62px] bg-[#FCFBF8]/95 backdrop-blur-xl border-t border-[#DED7C8] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] grid grid-cols-5 items-center"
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
                isCurrent ? 'text-[#8C2D28]' : 'text-[#686056] hover:text-[#1C1916]'
              }`}
            >
              {isCurrent && (
                <span className="absolute top-0 inset-x-5 h-[2px] bg-[#8C2D28] rounded-b-full" />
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
