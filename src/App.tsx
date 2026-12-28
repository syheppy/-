/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PosterShareModal } from './components/PosterShareModal';
import { SkeletonLiveStatus } from './components/ui/SkeletonLoaders';
import { AuthScreen, UserProfile } from './components/screens/AuthScreen';
import { BottomPillNav } from './components/screens/BottomPillNav';
import { CommunityGalleryScreen } from './components/screens/CommunityGalleryScreen';
import { CraftGuideScreen } from './components/screens/CraftGuideScreen';
import { CuratedMarketScreen } from './components/screens/CuratedMarketScreen';
import { DiscoveryScreen } from './components/screens/DiscoveryScreen';
import {
  HeroResultScreen,
  StudioBudgetItem,
} from './components/screens/HeroResultScreen';
import {
  LightArchiveScreen,
  MoveOutCheckItem,
  SavedArchiveScheme,
} from './components/screens/LightArchiveScreen';
import { LightTheaterScreen } from './components/screens/LightTheaterScreen';
import { PatternChronicleScreen } from './components/screens/PatternChronicleScreen';
import { SchemeCompareScreen } from './components/screens/SchemeCompareScreen';
import { SpatialCaptureScreen } from './components/screens/SpatialCaptureScreen';
import {
  AtmospherePoint,
  StyleBudgetTunerScreen,
} from './components/screens/StyleBudgetTunerScreen';
import {
  SpatialScanResult,
  analyzeWindowPhotoSpatial,
} from './utils/windowSpatialAnalyzer';
import {
  GlassTexture,
  PatternId,
  QuadCorners,
  SoftFurnishingItem,
  WINDOW_SCENE_PRESETS,
  WindowScenePreset,
  calculateDIYCuttingSpecs,
} from './utils/yiyuLogic';
import {
  AppScreenId,
  STUDIO_PATTERNS,
  STUDIO_ROOMS,
  UiTheme,
  getPatternDefaultPalette,
} from './utils/yiyuStudioCatalog';

type ExtendedScreenId =
  | AppScreenId
  | 'auth'
  | 'guide'
  | 'chronicle'
  | 'theater'
  | 'compare'
  | 'market'
  | 'community';

function computeScaledFilmPrice(
  patId: PatternId,
  dims: { width: number; height: number }
): number {
  const base = STUDIO_PATTERNS[patId].filmPrice;
  const specs = calculateDIYCuttingSpecs(dims.width, dims.height, 2, 2, patId);
  if (!specs.isValid) return base;
  return Math.max(
    28,
    Math.round(base * (0.45 + (specs.totalAreaSqM / 1.75) * 0.55))
  );
}

function buildBespokeWishItem(wishRaw: string): StudioBudgetItem | null {
  const wish = wishRaw.trim();
  if (!wish) return null;

  if (/猫|宠|狗/.test(wish)) {
    return {
      id: 'bespoke-wish',
      name: '免打孔吸盘猫咪窗台晒架',
      spec: '承重 15kg · 硅胶无痕可拆',
      price: 65,
      color: '#1E6B55',
      cat: '定制',
      checked: true,
    };
  }
  if (/咖啡|手冲|茶|杯/.test(wish)) {
    return {
      id: 'bespoke-wish',
      name: '胡桃木窗沿手冲茶咖托板',
      spec: '免钉夹持 · 适配窄窗台',
      price: 58,
      color: '#1E6B55',
      cat: '定制',
      checked: true,
    };
  }
  if (/西晒|隔热|太晒|刺眼|热|阳光强/.test(wish)) {
    return {
      id: 'bespoke-wish',
      name: '抗 UV 纳米隔热静电背膜',
      spec: '阻隔西晒燥热 · 零残胶叠贴',
      price: 39,
      color: '#1B4E96',
      cat: '定制',
      checked: true,
    };
  }
  if (/书|办公|电脑|阅读|写字/.test(wish)) {
    return {
      id: 'bespoke-wish',
      name: 'C型免打孔窗台延伸书桌板',
      spec: '承重 8kg · 硅胶护垫不伤框',
      price: 56,
      color: '#D89024',
      cat: '定制',
      checked: true,
    };
  }

  const label = wish.length > 9 ? `${wish.slice(0, 9)}…` : wish;
  return {
    id: 'bespoke-wish',
    name: `专属配置 · ${label}`,
    spec: '免打孔无痕方案 · 退租可携',
    price: 49,
    color: '#1E6B55',
    cat: '定制',
    checked: true,
  };
}

const INITIAL_BUDGET_ITEMS: StudioBudgetItem[] = [
  {
    id: 'film',
    name: '西关十字海棠静电窗贴',
    spec: '140×125cm 定制 · 零残胶',
    price: 48,
    color: '#1B4E96',
    cat: '窗贴',
    checked: true,
  },
  {
    id: 'trim',
    name: '酸枝木纹磁吸窗框条',
    spec: '免钉无痕 · 遮旧铝框',
    price: 36,
    color: '#AD2E28',
    cat: '框条',
    checked: true,
  },
  {
    id: 'lamp',
    name: '海棠无线暖光台灯',
    spec: '2700K 柔光 · 充电免线',
    price: 118,
    color: '#D89024',
    cat: '灯具',
    checked: true,
  },
  {
    id: 'plant',
    name: '青瓷花器与蔺草窗席',
    spec: '折叠收纳 · 搬家可携',
    price: 68,
    color: '#1E6B55',
    cat: '软装',
    checked: true,
  },
];

const INITIAL_SAVED_ARCHIVE: SavedArchiveScheme[] = [
  {
    id: 'archive-begonia-bay',
    title: '南向飘窗 · 午后茶席',
    pattern: 'begonia',
    glassTexture: 'water-ripple',
    useCustomColors: false,
    roomId: 'old-community-bay',
    roomShort: '卧室飘窗',
    timeVal: 45,
    totalPrice: 270,
    date: '12月20日',
  },
  {
    id: 'archive-diamond-flat',
    title: '单间直窗 · 晨间书桌',
    pattern: 'diamond-lattice',
    glassTexture: 'crystal',
    useCustomColors: false,
    roomId: 'urban-village-flat',
    roomShort: '城中村直窗',
    timeVal: 14,
    totalPrice: 148,
    date: '12月22日',
  },
  {
    id: 'archive-arch-dusk',
    title: '临街窄窗 · 暮色光影',
    pattern: 'arch-transom',
    glassTexture: 'water-ripple',
    useCustomColors: false,
    roomId: 'street-narrow-nosill',
    roomShort: '老楼窄窗',
    timeVal: 72,
    totalPrice: 208,
    date: '12月23日',
  },
];

const INITIAL_MOVEOUT_LIST: MoveOutCheckItem[] = [
  {
    id: 'm1',
    text: '揭下静电窗贴，卷起收纳可复用',
    done: true,
  },
  {
    id: 'm2',
    text: '微热软化并取下木纹磁吸框条',
    done: false,
  },
  {
    id: 'm3',
    text: '收好无线台灯与折叠蔺草窗席',
    done: false,
  },
  {
    id: 'm4',
    text: '擦净原窗玻璃水痕，恢复原貌',
    done: false,
  },
];

export default function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [theme, setTheme] = useState<UiTheme>(() => {
    if (typeof document !== 'undefined') {
      const attr = document.documentElement.getAttribute('data-theme');
      if (attr === 'night' || attr === 'day') return attr;
    }
    return 'day';
  });

  // Persisted Resident Account Profile
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    try {
      const raw = localStorage.getItem('yiyu_user_profile_v1');
      if (raw) return JSON.parse(raw) as UserProfile;
    } catch {
      // ignore
    }
    return null;
  });

  // Land directly on the Home/Discovery screen; Auth screen remains accessible from the Archive profile entry
  const [activeScreen, setActiveScreen] = useState<ExtendedScreenId>('home');
  const [returnScreen, setReturnScreen] = useState<AppScreenId>('home');
  const [posterModalOpen, setPosterModalOpen] = useState(false);

  // Skeleton loading states (GPU-composited sheen -> blur+opacity reveal)
  const [isHomeLoading, setIsHomeLoading] = useState<boolean>(
    () => activeScreen === 'home'
  );
  const [isResultLoading, setIsResultLoading] = useState<boolean>(false);
  const homeLoadTimerRef = useRef<number | null>(null);
  const resultLoadTimerRef = useRef<number | null>(null);

  const triggerHomeLoading = (durationMs = 760) => {
    if (homeLoadTimerRef.current !== null) {
      window.clearTimeout(homeLoadTimerRef.current);
    }
    setIsHomeLoading(true);
    homeLoadTimerRef.current = window.setTimeout(() => {
      setIsHomeLoading(false);
      homeLoadTimerRef.current = null;
    }, durationMs);
  };

  const triggerResultLoading = (durationMs = 780) => {
    if (resultLoadTimerRef.current !== null) {
      window.clearTimeout(resultLoadTimerRef.current);
    }
    setIsResultLoading(true);
    resultLoadTimerRef.current = window.setTimeout(() => {
      setIsResultLoading(false);
      resultLoadTimerRef.current = null;
    }, durationMs);
  };

  useEffect(() => {
    if (isHomeLoading) {
      homeLoadTimerRef.current = window.setTimeout(() => {
        setIsHomeLoading(false);
        homeLoadTimerRef.current = null;
      }, 760);
    }
    return () => {
      if (homeLoadTimerRef.current !== null) {
        window.clearTimeout(homeLoadTimerRef.current);
      }
      if (resultLoadTimerRef.current !== null) {
        window.clearTimeout(resultLoadTimerRef.current);
      }
    };
  }, []);

  // Core Optical & Window State
  const [patternId, setPatternId] = useState<PatternId>('begonia');
  const [glassTexture, setGlassTexture] =
    useState<GlassTexture>('water-ripple');
  const [regionColors, setRegionColors] = useState<Record<string, string>>(() =>
    getPatternDefaultPalette('begonia')
  );
  const [useCustomColors, setUseCustomColors] = useState<boolean>(false);

  // Room Scene, Exact Dimensions, Pane Matrix & Perspective Corners
  const [scene, setScene] = useState<WindowScenePreset>(
    WINDOW_SCENE_PRESETS[0]
  );
  const [corners, setCorners] = useState<QuadCorners>(
    WINDOW_SCENE_PRESETS[0].defaultCorners
  );
  const [dimensionsCm, setDimensionsCm] = useState<{
    width: number;
    height: number;
  }>(WINDOW_SCENE_PRESETS[0].defaultDimensionsCm);
  const [paneGrid, setPaneGrid] = useState<{ cols: number; rows: number }>({
    cols: 2,
    rows: 2,
  });

  // 2D Spatial Atmosphere Field & Open Natural-Language Space Wish
  const [atmosphere, setAtmosphere] = useState<AtmospherePoint>({
    privacy: 0.52,
    warmth: 0.42,
  });
  const [customWish, setCustomWish] = useState<string>('');

  // Lighting, Split Compare & Spatial Scan State
  const [timeVal, setTimeVal] = useState<number>(45);
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanDone, setScanDone] = useState<boolean>(false);
  const [scanTelemetry, setScanTelemetry] = useState<SpatialScanResult | null>(
    null
  );

  // Budget & Soft Furnishings
  const [budget, setBudget] = useState<number>(280);
  const [items, setItems] = useState<StudioBudgetItem[]>(INITIAL_BUDGET_ITEMS);
  const [toastMsg, setToastMsg] = useState<string>('');

  // Persisted Archive & Move-Out Checklist
  const [savedSchemes, setSavedSchemes] = useState<SavedArchiveScheme[]>(() => {
    try {
      const raw = localStorage.getItem('yiyu_studio_archive_v4');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_SAVED_ARCHIVE;
  });

  const [moveOutChecklist, setMoveOutChecklist] = useState<MoveOutCheckItem[]>(
    () => {
      try {
        const raw = localStorage.getItem('yiyu_moveout_v4');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // ignore
      }
      return INITIAL_MOVEOUT_LIST;
    }
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', theme === 'night' ? 'dark' : 'light');
    }
    try {
      localStorage.setItem('yiyu_ui_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      if (userProfile) {
        localStorage.setItem(
          'yiyu_user_profile_v1',
          JSON.stringify(userProfile)
        );
      } else {
        localStorage.removeItem('yiyu_user_profile_v1');
      }
    } catch {
      // ignore
    }
  }, [userProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(
        'yiyu_studio_archive_v4',
        JSON.stringify(savedSchemes)
      );
    } catch {
      // ignore
    }
  }, [savedSchemes]);

  useEffect(() => {
    try {
      localStorage.setItem('yiyu_moveout_v4', JSON.stringify(moveOutChecklist));
    } catch {
      // ignore
    }
  }, [moveOutChecklist]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeScreen]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 2200);
  };

  const markAuthSeen = () => {
    try {
      localStorage.setItem('yiyu_auth_seen_v1', '1');
    } catch {
      // ignore
    }
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'day' ? 'night' : 'day'));
  };

  const navigateTo = (screen: AppScreenId) => {
    setActiveScreen(screen);
  };

  const openAuthScreen = (from: AppScreenId) => {
    setReturnScreen(from);
    setActiveScreen('auth');
  };

  const openCraftGuide = (from: AppScreenId) => {
    setReturnScreen(from);
    setActiveScreen('guide');
  };

  const openSubScreen = (
    target: 'chronicle' | 'theater' | 'compare' | 'market' | 'community',
    from: AppScreenId
  ) => {
    setReturnScreen(from);
    setActiveScreen(target);
  };

  // Curated market selection state synchronized with HeroResultScreen checklist
  const [selectedCatalogIds, setSelectedCatalogIds] = useState<string[]>([
    'film-static-custom',
    'lamp-begonia-night',
    'mat-rush-foldable',
  ]);

  const catalogItemToBudgetItem = (
    catItem: SoftFurnishingItem
  ): StudioBudgetItem => {
    const colorMap: Record<SoftFurnishingItem['category'], string> = {
      'window-film': '#1B4E96',
      lighting: '#D89024',
      shelf: '#AD2E28',
      seating: '#1E6B55',
      decor: '#1E6B55',
    };
    return {
      id: `mkt_${catItem.id}`,
      name: catItem.name.slice(0, 14),
      spec: `${catItem.tags[0]} · ${catItem.tags[1]}`,
      price: catItem.price,
      color: colorMap[catItem.category],
      cat: catItem.categoryLabel.slice(0, 2),
      checked: true,
    };
  };

  const handleToggleCatalogItem = (catItem: SoftFurnishingItem) => {
    const exists = selectedCatalogIds.includes(catItem.id);
    if (exists) {
      setSelectedCatalogIds((prev) => prev.filter((id) => id !== catItem.id));
      setItems((prev) => prev.filter((it) => it.id !== `mkt_${catItem.id}`));
    } else {
      setSelectedCatalogIds((prev) => [...prev, catItem.id]);
      setItems((prev) => {
        if (prev.some((it) => it.id === `mkt_${catItem.id}`)) return prev;
        return [...prev, catalogItemToBudgetItem(catItem)];
      });
    }
  };

  const handleSwapCatalogItem = (
    fromId: string,
    toItem: SoftFurnishingItem
  ) => {
    setSelectedCatalogIds((prev) => [
      ...prev.filter((id) => id !== fromId && id !== toItem.id),
      toItem.id,
    ]);
    setItems((prev) => {
      const filtered = prev.filter(
        (it) => it.id !== `mkt_${fromId}` && it.id !== `mkt_${toItem.id}`
      );
      return [...filtered, catalogItemToBudgetItem(toItem)];
    });
    showToast(`已切换为「${toItem.name.slice(0, 10)}」`);
  };

  const syncFilmItem = (
    nextPatId: PatternId,
    nextDims: { width: number; height: number }
  ) => {
    const spec = STUDIO_PATTERNS[nextPatId];
    const scaledPrice = computeScaledFilmPrice(nextPatId, nextDims);
    setItems((prev) =>
      prev.map((it, idx) =>
        idx === 0
          ? {
              ...it,
              name: `${spec.name}静电窗贴`,
              spec: `${nextDims.width}×${nextDims.height}cm 定制 · 零残胶`,
              price: scaledPrice,
            }
          : it
      )
    );
  };

  const handleSelectPattern = (nextPatId: PatternId) => {
    setPatternId(nextPatId);
    if (!useCustomColors) {
      setRegionColors(getPatternDefaultPalette(nextPatId));
    }
    syncFilmItem(nextPatId, dimensionsCm);
  };

  const handleChangeDimensionsCm = (nextDims: {
    width: number;
    height: number;
  }) => {
    setDimensionsCm(nextDims);
    syncFilmItem(patternId, nextDims);
  };

  const handleChangeGlassTexture = (tex: GlassTexture) => {
    setGlassTexture(tex);
    setAtmosphere((prev) => ({
      ...prev,
      privacy: tex === 'crystal' ? 0.18 : tex === 'water-ripple' ? 0.52 : 0.86,
    }));
  };

  const handleChangeAtmosphere = (next: AtmospherePoint) => {
    setAtmosphere(next);
    setTimeVal(Math.round(10 + next.warmth * 86));
    if (next.privacy < 0.32 && glassTexture !== 'crystal') {
      setGlassTexture('crystal');
    } else if (
      next.privacy >= 0.32 &&
      next.privacy <= 0.68 &&
      glassTexture !== 'water-ripple'
    ) {
      setGlassTexture('water-ripple');
    } else if (next.privacy > 0.68 && glassTexture !== 'frosted-matte') {
      setGlassTexture('frosted-matte');
    }
  };

  const handleOpenPresetCase = (
    nextPatId: PatternId,
    preset: WindowScenePreset,
    nextTimeVal: number
  ) => {
    setPatternId(nextPatId);
    if (!useCustomColors) {
      setRegionColors(getPatternDefaultPalette(nextPatId));
    }
    setScene(preset);
    setCorners(preset.defaultCorners);
    setDimensionsCm(preset.defaultDimensionsCm);
    syncFilmItem(nextPatId, preset.defaultDimensionsCm);
    setTimeVal(nextTimeVal);
    setScanTelemetry(null);
    setScanDone(false);
    triggerResultLoading(680);
    navigateTo('result');
  };

  const handleSelectPresetRoom = (preset: WindowScenePreset) => {
    setScene(preset);
    setCorners(preset.defaultCorners);
    setDimensionsCm(preset.defaultDimensionsCm);
    syncFilmItem(patternId, preset.defaultDimensionsCm);
    setScanTelemetry(null);
    setScanDone(false);
  };

  const handleTriggerPresetScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanDone(false);
    setTimeout(() => {
      setIsScanning(false);
      setScanDone(true);
    }, 1600);
  };

  const handleCapturedCustomScene = (
    customScene: WindowScenePreset,
    spatial: SpatialScanResult
  ) => {
    setScene(customScene);
    setCorners(spatial.corners);
    setDimensionsCm(spatial.dimensionsCm);
    setScanTelemetry(spatial);
    setTimeVal(spatial.recommendedTimeVal);
    setPatternId(spatial.recommendedPatternId);
    if (!useCustomColors) {
      setRegionColors(getPatternDefaultPalette(spatial.recommendedPatternId));
    }
    syncFilmItem(spatial.recommendedPatternId, spatial.dimensionsCm);

    setIsScanning(true);
    setScanDone(false);
    setTimeout(() => {
      setIsScanning(false);
      setScanDone(true);
    }, 1450);
  };

  const handleTriggerPhotoUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl =
        typeof ev.target?.result === 'string' ? ev.target.result : null;
      if (!dataUrl) return;

      const spatial = await analyzeWindowPhotoSpatial(dataUrl);
      const customScene: WindowScenePreset = {
        id: 'custom-upload',
        name: `实拍 · ${file.name.replace(/\.[^.]+$/, '').slice(0, 8)}`,
        subtitle: spatial.orientLabel,
        sillType: spatial.sillType,
        sillLabel: spatial.windowTypeLabel,
        daylightStatus: spatial.orientLabel,
        orientation: spatial.orientLabel,
        outsideViewIssue: '实景窗洞贴合',
        imageUrl: dataUrl,
        customImageUrl: dataUrl,
        defaultCorners: spatial.corners,
        defaultDimensionsCm: spatial.dimensionsCm,
      };

      setScene(customScene);
      setCorners(spatial.corners);
      setDimensionsCm(spatial.dimensionsCm);
      syncFilmItem(patternId, spatial.dimensionsCm);
      setScanTelemetry(spatial);

      if (activeScreen === 'capture') {
        setIsScanning(true);
        setScanDone(false);
        setTimeout(() => {
          setIsScanning(false);
          setScanDone(true);
        }, 1350);
      } else {
        triggerResultLoading(760);
        navigateTo('result');
        showToast('已识别窗框，可点右上角「校准」微调');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const tunerPreviewItems = useMemo(() => {
    const core = items.filter((it) => it.id !== 'bespoke-wish');
    const bespoke = buildBespokeWishItem(customWish);
    return bespoke ? [core[0], bespoke, ...core.slice(1)] : core;
  }, [items, customWish]);

  const handleGenerateFromTuner = () => {
    const bespokeItem = buildBespokeWishItem(customWish);

    setItems((prev) => {
      const coreItems = prev.filter((it) => it.id !== 'bespoke-wish');
      const merged = bespokeItem
        ? [coreItems[0], bespokeItem, ...coreItems.slice(1)]
        : coreItems;

      let running = 0;
      return merged.map((it, idx) => {
        if (idx === 0 || it.id === 'bespoke-wish') {
          running += it.price;
          return { ...it, checked: true };
        }
        if (running + it.price <= budget) {
          running += it.price;
          return { ...it, checked: true };
        }
        return { ...it, checked: false };
      });
    });

    triggerResultLoading(820);
    navigateTo('result');
    showToast(
      bespokeItem ? '已按你的窗边想法定制专属方案' : '已生成专属光影方案'
    );
  };

  const handleToggleBudgetItem = (itemId: string) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === itemId ? { ...it, checked: !it.checked } : it
      )
    );
  };

  const handleSaveCurrentScheme = () => {
    const total = items
      .filter((i) => i.checked)
      .reduce((s, i) => s + i.price, 0);
    const pat = STUDIO_PATTERNS[patternId];
    const roomMeta = STUDIO_ROOMS.find((r) => r.id === scene.id);
    const roomShort = scene.customImageUrl
      ? '实拍窗景'
      : roomMeta?.short.replace(/城中村|卧室|老楼/g, '') || '直窗';

    const wishSuffix = customWish.trim()
      ? customWish.trim().slice(0, 6)
      : pat.short;

    const newScheme: SavedArchiveScheme = {
      id: `sc_${Date.now()}`,
      title: `${roomShort} · ${wishSuffix}`,
      pattern: patternId,
      glassTexture,
      regionColors: { ...regionColors },
      useCustomColors,
      roomId: scene.id,
      roomShort,
      timeVal,
      totalPrice: total,
      date: '刚刚',
    };

    setSavedSchemes((prev) => [newScheme, ...prev]);
    showToast('已收藏至「我的一隅」');
  };

  const handleCopyText = (text: string, msg: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast(msg);
  };

  const handleCopyBomText = () => {
    const pat = STUDIO_PATTERNS[patternId];
    const checked = items.filter((i) => i.checked);
    const total = checked.reduce((s, i) => s + i.price, 0);
    const lines = [
      `【一隅 · 满洲窗轻改造清单】`,
      `款式：${pat.name}（${dimensionsCm.width}×${dimensionsCm.height}cm · ${paneGrid.cols}×${paneGrid.rows}分格）`,
      ...(customWish.trim() ? [`空间心愿：${customWish.trim()}`] : []),
      `预算：¥${budget} | 合计：¥${total}`,
      `------------------------`,
      ...checked.map((it, idx) => `${idx + 1}. ${it.name}  ¥${it.price}`),
    ].join('\n');

    handleCopyText(lines, '清单已复制');
  };

  const handleLoadSavedScheme = (id: string) => {
    const sc = savedSchemes.find((x) => x.id === id);
    if (!sc) return;
    handleSelectPattern(sc.pattern);
    if (sc.glassTexture) setGlassTexture(sc.glassTexture);
    if (sc.regionColors) {
      setRegionColors({ ...sc.regionColors });
    }
    setUseCustomColors(Boolean(sc.useCustomColors));

    const matchedRoom = STUDIO_ROOMS.find((r) => r.id === sc.roomId);
    if (matchedRoom) {
      setScene(matchedRoom.preset);
      setCorners(matchedRoom.preset.defaultCorners);
      setDimensionsCm(matchedRoom.preset.defaultDimensionsCm);
    }
    setTimeVal(sc.timeVal);
    triggerResultLoading(680);
    navigateTo('result');
    showToast(`已载入「${sc.title}」`);
  };

  const handleDeleteSavedScheme = (id: string) => {
    setSavedSchemes((prev) => prev.filter((x) => x.id !== id));
  };

  const handleToggleMoveOut = (id: string) => {
    setMoveOutChecklist((prev) =>
      prev.map((x) => (x.id === id ? { ...x, done: !x.done } : x))
    );
  };

  const activePatSpec = STUDIO_PATTERNS[patternId];
  const loadingStatus =
    activeScreen === 'home' && isHomeLoading
      ? '正在加载发现页光影案例'
      : activeScreen === 'result' && isResultLoading
      ? '正在生成满洲窗光影方案'
      : '';

  return (
    <div className="min-h-[100dvh] w-full flex justify-center relative">
      {/* Persistent visually-hidden live status region for skeleton loading */}
      <SkeletonLiveStatus message={loadingStatus} />
      {/* Hidden Global File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label="上传窗户照片"
        onChange={handleFileInputChange}
      />

      {/* Subtle Ambient Stained-Glass Backdrop on Wide Screens */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none overflow-hidden z-0 hidden sm:block"
      >
        <div
          className="absolute -top-32 left-1/4 w-[420px] h-[420px] rounded-full opacity-[0.12] blur-[130px] transition-colors duration-1000"
          style={{
            background: useCustomColors
              ? regionColors.center || activePatSpec.caustics[0]
              : activePatSpec.caustics[0],
          }}
        />
        <div
          className="absolute -bottom-32 right-1/4 w-[440px] h-[440px] rounded-full opacity-[0.12] blur-[130px] transition-colors duration-1000"
          style={{
            background: useCustomColors
              ? regionColors.petal || activePatSpec.caustics[1]
              : activePatSpec.caustics[1],
          }}
        />
      </div>

      {/* Native Full-Height Software Workspace */}
      <main className="relative z-10 w-full max-w-[460px] min-h-[100dvh] surface-bg sm:hairline-x sm:shadow-[0_0_80px_rgba(28,27,25,0.08)] overflow-x-clip">
        {activeScreen === 'auth' && (
          <AuthScreen
            theme={theme}
            activePatternId={patternId}
            canGoBack={returnScreen !== 'home'}
            onAuthSuccess={(profile) => {
              setUserProfile(profile);
              markAuthSeen();
              if (returnScreen === 'home') triggerHomeLoading(760);
              setActiveScreen(returnScreen);
              showToast(`欢迎回到一隅，${profile.nickname}`);
            }}
            onContinueAsGuest={() => {
              markAuthSeen();
              if (returnScreen === 'home') triggerHomeLoading(760);
              setActiveScreen(returnScreen);
            }}
          />
        )}

        {activeScreen === 'home' && (
          <DiscoveryScreen
            theme={theme}
            isLoading={isHomeLoading}
            patternId={patternId}
            glassTexture={glassTexture}
            regionColors={regionColors}
            useCustomColors={useCustomColors}
            timeVal={timeVal}
            budget={budget}
            onToggleTheme={toggleTheme}
            onSetTimeVal={setTimeVal}
            onSelectPattern={handleSelectPattern}
            onOpenPresetCase={handleOpenPresetCase}
            onOpenChronicle={(pat) => {
              if (pat) handleSelectPattern(pat);
              openSubScreen('chronicle', 'home');
            }}
            onOpenTheater={() => openSubScreen('theater', 'home')}
            onOpenCommunity={() => openSubScreen('community', 'home')}
            onNavigate={navigateTo}
          />
        )}

        {activeScreen === 'capture' && (
          <SpatialCaptureScreen
            scene={scene}
            corners={corners}
            patternId={patternId}
            glassTexture={glassTexture}
            regionColors={regionColors}
            useCustomColors={useCustomColors}
            timeVal={timeVal}
            isScanning={isScanning}
            scanDone={scanDone}
            scanTelemetry={scanTelemetry}
            onSelectPresetRoom={handleSelectPresetRoom}
            onCapturedCustomScene={handleCapturedCustomScene}
            onTriggerPresetScan={handleTriggerPresetScan}
            onResetScan={() => setScanDone(false)}
            onChangeCorners={setCorners}
            onTriggerPhotoUpload={handleTriggerPhotoUpload}
            onNavigate={navigateTo}
          />
        )}

        {activeScreen === 'tuner' && (
          <StyleBudgetTunerScreen
            theme={theme}
            budget={budget}
            patternId={patternId}
            glassTexture={glassTexture}
            regionColors={regionColors}
            useCustomColors={useCustomColors}
            atmosphere={atmosphere}
            dimensionsCm={dimensionsCm}
            paneGrid={paneGrid}
            customWish={customWish}
            previewItems={tunerPreviewItems}
            onChangeBudget={setBudget}
            onSelectPattern={handleSelectPattern}
            onChangeGlassTexture={handleChangeGlassTexture}
            onChangeRegionColors={(nextColors, nextCustom) => {
              setRegionColors(nextColors);
              setUseCustomColors(nextCustom);
            }}
            onChangeAtmosphere={handleChangeAtmosphere}
            onChangeDimensionsCm={handleChangeDimensionsCm}
            onChangePaneGrid={setPaneGrid}
            onChangeCustomWish={setCustomWish}
            onCopyCuttingSpecs={(txt) =>
              handleCopyText(txt, '裁切参数单已复制')
            }
            onGenerateScheme={handleGenerateFromTuner}
            onOpenCompare={() => openSubScreen('compare', 'tuner')}
            onNavigate={navigateTo}
          />
        )}

        {activeScreen === 'result' && (
          <HeroResultScreen
            isLoading={isResultLoading}
            scene={scene}
            corners={corners}
            patternId={patternId}
            glassTexture={glassTexture}
            regionColors={regionColors}
            useCustomColors={useCustomColors}
            timeVal={timeVal}
            sliderPos={sliderPos}
            budget={budget}
            items={items}
            toastMsg={toastMsg}
            onChangeSliderPos={setSliderPos}
            onSetTimeVal={setTimeVal}
            onSelectPattern={handleSelectPattern}
            onChangeCorners={setCorners}
            onToggleItem={handleToggleBudgetItem}
            onSaveScheme={handleSaveCurrentScheme}
            onCopyBom={handleCopyBomText}
            onOpenPoster={() => setPosterModalOpen(true)}
            onOpenCraftGuide={() => openCraftGuide('result')}
            onOpenTheater={() => openSubScreen('theater', 'result')}
            onOpenCompare={() => openSubScreen('compare', 'result')}
            onOpenMarket={() => openSubScreen('market', 'result')}
            onTriggerPhotoUpload={handleTriggerPhotoUpload}
            onNavigate={navigateTo}
          />
        )}

        {activeScreen === 'archive' && (
          <LightArchiveScreen
            theme={theme}
            userProfile={userProfile}
            savedSchemes={savedSchemes}
            moveOutChecklist={moveOutChecklist}
            dimensionsCm={dimensionsCm}
            onOpenAuth={() => openAuthScreen('archive')}
            onUpdateNickname={(nextName) => {
              if (userProfile) {
                setUserProfile({ ...userProfile, nickname: nextName });
              }
            }}
            onLogout={() => {
              setUserProfile(null);
              showToast('已退出登录');
            }}
            onOpenCraftGuide={() => openCraftGuide('archive')}
            onOpenPosterModal={() => setPosterModalOpen(true)}
            onLoadScheme={handleLoadSavedScheme}
            onDeleteScheme={handleDeleteSavedScheme}
            onToggleMoveOut={handleToggleMoveOut}
            onNavigate={navigateTo}
          />
        )}

        {activeScreen === 'guide' && (
          <CraftGuideScreen
            patternId={patternId}
            dimensionsCm={dimensionsCm}
            paneGrid={paneGrid}
            onCopySpecs={(txt) => handleCopyText(txt, '裁切参数单已复制')}
            onBack={() => setActiveScreen(returnScreen)}
          />
        )}

        {activeScreen === 'chronicle' && (
          <PatternChronicleScreen
            theme={theme}
            patternId={patternId}
            glassTexture={glassTexture}
            regionColors={regionColors}
            useCustomColors={useCustomColors}
            onSelectPattern={handleSelectPattern}
            onApplyToRoom={(pat) => {
              handleSelectPattern(pat);
              navigateTo('result');
              showToast(`已贴合「${STUDIO_PATTERNS[pat].short}」`);
            }}
            onOpenTuner={(pat) => {
              handleSelectPattern(pat);
              navigateTo('tuner');
            }}
            onBack={() => setActiveScreen(returnScreen)}
          />
        )}

        {activeScreen === 'theater' && (
          <LightTheaterScreen
            scene={scene}
            corners={corners}
            patternId={patternId}
            glassTexture={glassTexture}
            regionColors={regionColors}
            useCustomColors={useCustomColors}
            timeVal={timeVal}
            onSetTimeVal={setTimeVal}
            onBack={() => setActiveScreen(returnScreen)}
          />
        )}

        {activeScreen === 'compare' && (
          <SchemeCompareScreen
            scene={scene}
            corners={corners}
            initialPatternA={patternId}
            initialTextureA={glassTexture}
            timeVal={timeVal}
            onSetTimeVal={setTimeVal}
            onChooseScheme={(pat, tex) => {
              handleSelectPattern(pat);
              handleChangeGlassTexture(tex);
              navigateTo('result');
              showToast(`已选用「${STUDIO_PATTERNS[pat].short}」`);
            }}
            onBack={() => setActiveScreen(returnScreen)}
          />
        )}

        {activeScreen === 'market' && (
          <CuratedMarketScreen
            theme={theme}
            patternId={patternId}
            selectedCatalogIds={selectedCatalogIds}
            onToggleCatalogItem={handleToggleCatalogItem}
            onSwapCatalogItem={handleSwapCatalogItem}
            onBack={() => setActiveScreen(returnScreen)}
          />
        )}

        {activeScreen === 'community' && (
          <CommunityGalleryScreen
            onApplyCase={(pat, preset, tVal, tex) => {
              handleChangeGlassTexture(tex);
              handleOpenPresetCase(pat, preset, tVal);
              showToast(`已套用「${STUDIO_PATTERNS[pat].short}」同款`);
            }}
            onBack={() => setActiveScreen(returnScreen)}
          />
        )}

        {/* Global Floating Toast when outside Result Screen */}
        {toastMsg && activeScreen !== 'result' && (
          <div
            role="status"
            aria-live="polite"
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 fluted-glass-dark px-4 py-2 rounded-full text-[12px] text-white shadow-xl screen-fade whitespace-nowrap"
          >
            ✓ {toastMsg}
          </div>
        )}
      </main>

      {/* Persistent Floating Bottom Dock (outside screen-fade containers so it never disappears or jumps) */}
      {(activeScreen === 'home' ||
        activeScreen === 'tuner' ||
        activeScreen === 'result' ||
        activeScreen === 'archive') && (
        <BottomPillNav active={activeScreen} onNavigate={navigateTo} />
      )}

      {/* Native <dialog closedby="any"> Exhibition Poster Modal */}
      <PosterShareModal
        open={posterModalOpen}
        onClose={() => setPosterModalOpen(false)}
        theme={theme}
        scene={scene}
        corners={corners}
        patternId={patternId}
        glassTexture={glassTexture}
        regionColors={regionColors}
        useCustomColors={useCustomColors}
        timeVal={timeVal}
        dimensionsCm={dimensionsCm}
        items={items}
        customWish={customWish}
        userNickname={userProfile?.nickname}
      />
    </div>
  );
}
