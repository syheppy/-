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
    title: '竹影茶歇 · 老小区南向飘窗',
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
    note: '西关十字海棠纹搭配蔺草三折茶席垫，午后斜阳在飘窗台面投射温暖胭脂红花影。',
  },
  {
    id: 'saved-2',
    type: 'diy-pattern',
    title: '城中村单间 · 梅花冰裂防窥窗贴',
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
    note: '92% 高遮蔽梅花冰裂水波纹，遮挡对楼视线同时保留柔和天青漫射光。',
  },
  {
    id: 'saved-3',
    type: 'scheme',
    title: '骑楼拱券 · 临街窄窗暮光角',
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
    title: '余荫菱花 · 低饱和琥珀书房角',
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
    note: '余荫山房菱花套方几何格搭配浅焙燕麦黄，兼顾书房采光通透度与棱面光影。',
  },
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
    }, 2600);
  };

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
    showNotice(`已生成「${selectedScene.name}」3 套轻改造方案`);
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
            title: `${patternName} · 自定彩玻方案`,
            patternId: diyPatternId,
            glassTexture: diyTexture,
            regionColors: { ...diyRegionColors },
          }
        : s
    );
    setSchemes(updatedSchemes);
    setActiveTab('preview');
    showNotice('已将自定义纹样同步至光影预览');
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
      createdAt: '2026-11-12',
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
    showNotice(`已收录「${newEntry.title}」至方案藏珍`);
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
      createdAt: '2026-11-12',
      sceneName: selectedScene.name,
      sillLabel: selectedScene.sillLabel,
      patternId: diyPatternId,
      glassTexture: diyTexture,
      regionColors: { ...diyRegionColors },
      dimensionsCm: { ...diyDimensionsCm },
      itemIds: [...selectedItemIds],
      totalPrice,
      preferences: { ...preferences },
      note: `DIY 填色 · ${patternMeta.name}，实测 ${diyDimensionsCm.width}×${diyDimensionsCm.height}cm。`,
    };

    setSavedWorks([newEntry, ...savedWorks]);
    showNotice(`已保存 DIY 作品「${customTitle}」`);
  };

  const handleLoadWorkToPreview = (work: SavedWorkItem) => {
    const customScheme: RenovationScheme = {
      id: 'scheme-a',
      code: '方案一 · 藏珍载入',
      title: work.title,
      subtitle: `${work.sceneName} · ${work.sillLabel}`,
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
    showNotice(`已载入「${work.title}」`);
  };

  const handleLoadWorkToDiy = (work: SavedWorkItem) => {
    setDiyPatternId(work.patternId);
    setDiyTexture(work.glassTexture);
    setDiyRegionColors({ ...work.regionColors });
    setDiyDimensionsCm({ ...work.dimensionsCm });
    setActiveTab('diy');
    showNotice(`已载入「${work.title}」至工坊`);
  };

  const handleDuplicateWork = (workId: string) => {
    const target = savedWorks.find((w) => w.id === workId);
    if (!target) return;
    const copy: SavedWorkItem = {
      ...target,
      id: `copy-${Date.now()}`,
      title: `${target.title} (副本)`,
    };
    setSavedWorks([copy, ...savedWorks]);
    showNotice(`已复制「${target.title}」`);
  };

  const handleDeleteWork = (workId: string) => {
    setSavedWorks(savedWorks.filter((w) => w.id !== workId));
    showNotice('已移除该记录');
  };

  const activeScheme =
    schemes.find((s) => s.id === activeSchemeId) || schemes[0];

  const NAV_ITEMS: {
    id: ActiveModuleTab;
    label: string;
    mobileLabel: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'capture', label: '拾窗校准', mobileLabel: '拾窗', icon: Camera },
    { id: 'preview', label: '光影预览', mobileLabel: '光影', icon: Sun },
    { id: 'diy', label: '纹样工坊', mobileLabel: '工坊', icon: Palette },
    { id: 'materials', label: '物料清单', mobileLabel: '清单', icon: ShoppingBag },
    { id: 'library', label: '个人藏珍', mobileLabel: '藏珍', icon: FolderHeart },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#1E1B18] text-[14px] leading-relaxed pb-[68px] md:pb-0">
      {/* Seamless Floating Editorial Top Bar (50px Mobile / Airy Desktop) */}
      <header className="sticky top-0 z-30 h-[50px] md:h-auto bg-[#F7F5F0]/88 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto h-full flex items-center justify-between gap-4 md:gap-8 px-5 sm:px-8 md:pt-5 md:pb-2">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('capture');
            }}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            {/* Mini 4-pane Manchurian Stained-Glass Mark */}
            <svg
              viewBox="0 0 20 20"
              aria-hidden="true"
              className="w-5 h-5 rounded-[5px] border border-[#3A2416]/80 shadow-[0_1px_2px_rgba(30,27,24,0.12)] shrink-0"
            >
              <rect x="0" y="0" width="10" height="10" fill="#B8332A" fillOpacity="0.92" />
              <rect x="10" y="0" width="10" height="10" fill="#E09F3E" fillOpacity="0.92" />
              <rect x="0" y="10" width="10" height="10" fill="#1D4E89" fillOpacity="0.92" />
              <rect x="10" y="10" width="10" height="10" fill="#2A6F4E" fillOpacity="0.92" />
              <line x1="10" y1="0" x2="10" y2="20" stroke="#3A2416" strokeWidth="1.2" />
              <line x1="0" y1="10" x2="20" y2="10" stroke="#3A2416" strokeWidth="1.2" />
            </svg>
            <span className="text-lg md:text-xl font-semibold tracking-tight leading-none text-[#1E1B18]">
              一隅
            </span>
          </a>

          <nav
            aria-label="主导航"
            className="hidden md:flex items-center gap-1 p-1 bg-[#EDE9E0]/90 border border-[#E3DFD6] shadow-tray-inset rounded-full text-[13px] leading-none"
          >
            {NAV_ITEMS.map((item) => {
              const isCurrent = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`min-h-[36px] px-4 py-1.5 rounded-full transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isCurrent
                      ? 'bg-[#1E1B18] text-[#FCFBF8] font-medium shadow-[0_1px_2px_rgba(30,27,24,0.18)]'
                      : 'text-[#6E675E] font-normal hover:text-[#1E1B18]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleSaveCurrentScheme}
            className="min-h-[34px] md:min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#FCFBF8] hover:bg-white border border-[#E3DFD6] shadow-surface-inset text-[#1E1B18] rounded-full text-xs font-medium leading-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#8C2D28]" />
            <span>存案</span>
          </button>
        </div>
      </header>

      {bannerNotice && (
        <div
          role="status"
          className="bg-[#1E1B18] text-[#FCFBF8] text-xs leading-relaxed py-2 px-4 text-center font-medium"
        >
          {bannerNotice}
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-5 sm:py-9 leading-relaxed [&_h1]:text-[22px] sm:[&_h1]:text-[28px] [&_h1]:font-semibold [&_h1]:leading-snug [&_h1]:tracking-[-0.015em] [&_h3]:leading-snug [&_p]:leading-relaxed">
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

      {/* Desktop Footer */}
      <footer className="hidden md:block border-t border-[#E3DFD6] bg-[#F7F5F0] py-7 px-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between gap-4 text-xs leading-relaxed text-[#6E675E]">
          <div>一隅 · 广式满洲窗窗边轻改造移动端设计</div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveTab('capture')}
              className="hover:text-[#1E1B18] transition-colors cursor-pointer"
            >
              拾窗校准
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className="hover:text-[#1E1B18] transition-colors cursor-pointer"
            >
              光影预览
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActiveTab('diy')}
              className="hover:text-[#1E1B18] transition-colors cursor-pointer"
            >
              纹样工坊
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActiveTab('materials')}
              className="hover:text-[#1E1B18] transition-colors cursor-pointer"
            >
              物料清单
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Frosted-Glass Bottom Tab Bar (60px height) */}
      <nav
        aria-label="移动端底部导航栏"
        data-testid="mobile-bottom-tabbar"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-[#FCFBF8]/92 backdrop-blur-xl border-t border-[#E3DFD6] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] grid grid-cols-5 items-center"
      >
        {NAV_ITEMS.map((item) => {
          const isCurrent = activeTab === item.id;
          const IconComponent = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`relative h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors duration-200 ease-out cursor-pointer ${
                isCurrent ? 'text-[#8C2D28]' : 'text-[#7A736A] hover:text-[#3A352F]'
              }`}
            >
              <IconComponent className={`w-[19px] h-[19px] ${isCurrent ? 'stroke-[2.1]' : 'stroke-[1.6]'}`} />
              <span className="text-[10px] font-medium leading-tight whitespace-nowrap">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
