import React, { useEffect, useRef, useState } from 'react';
import {
  Laptop,
  CarFront,
  Home,
  PlugZap,
  Shirt,
  Bike,
  Hammer,
  Camera,
  X,
  ArrowRight,
  BookOpen,
  Wrench,
  BookMarked,
  Compass,
  Loader2,
  AlertCircle,
  ChevronRight,
  ArrowLeft,
  Globe,
  ExternalLink,
} from 'lucide-react';
import {
  AuthUser,
  CategoryId,
  DiagnosticSheet,
  KitTool,
  LocalSecurityConfig,
  LogbookEntry,
  PlatformView,
  TrackedAsset,
  WebSource,
} from './types';
import {
  INITIAL_KIT_TOOLS,
  INITIAL_TRACKED_ASSETS,
  PRESET_DIAGNOSTICS,
  REPAIR_CATEGORIES,
} from './data/repairLibrary';
import { DeviceShell } from './components/DeviceShell';
import { AuthFlow } from './components/AuthFlow';
import { DiagnosticSheetView } from './components/DiagnosticSheetView';
import { CarnetSuiviView, MonKitView } from './components/KitAndLogbookViews';
import { usePWAInstall } from './hooks/usePWAInstall';

type MainTab = 'accueil' | 'fiches' | 'kit' | 'carnet';

const STORAGE_KEYS = {
  user: 'repare_moi_user_v1',
  security: 'repare_moi_security_v1',
  kit: 'repare_moi_kit_v1',
  assets: 'repare_moi_assets_v1',
  customSheets: 'repare_moi_sheets_v1',
  platform: 'repare_moi_platform_v1',
  dark: 'repare_moi_dark_v1',
};

const DEFAULT_SECURITY: LocalSecurityConfig = {
  pin: null,
  pinLength: 4,
  biometricEnabled: true,
  biometricMethod: 'desktop_bio',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const CATEGORY_ICONS: Record<CategoryId, React.ReactNode> = {
  ordinateurs: <Laptop className="w-5 h-5" />,
  'auto-moto': <CarFront className="w-5 h-5" />,
  maison: <Home className="w-5 h-5" />,
  electromenager: <PlugZap className="w-5 h-5" />,
  vetements: <Shirt className="w-5 h-5" />,
  mobilite: <Bike className="w-5 h-5" />,
  outils: <Hammer className="w-5 h-5" />,
};

export default function App() {
  // Platform & Theme
  const [platform, setPlatform] = useState<PlatformView>(() =>
    readStorage<PlatformView>(STORAGE_KEYS.platform, 'desktop')
  );
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.dark);
      if (saved !== null) return JSON.parse(saved) as boolean;
      return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  // Auth & Security State (always start locked at launch so user can test full flow)
  const [authUser, setAuthUser] = useState<AuthUser | null>(() =>
    readStorage<AuthUser | null>(STORAGE_KEYS.user, null)
  );
  const [securityConfig, setSecurityConfig] = useState<LocalSecurityConfig>(() =>
    readStorage<LocalSecurityConfig>(STORAGE_KEYS.security, DEFAULT_SECURITY)
  );
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);

  // App Navigation & Data
  const [activeTab, setActiveTab] = useState<MainTab>('accueil');
  const [homeStep, setHomeStep] = useState<'categories' | 'category-detail'>('categories');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('ordinateurs');
  const [guideFilterCategory, setGuideFilterCategory] = useState<CategoryId | 'tous'>('tous');

  const [problemDescription, setProblemDescription] = useState('');
  const [attachedPhoto, setAttachedPhoto] = useState<{
    dataUrl: string;
    base64: string;
    mimeType: string;
    name: string;
  } | null>(null);
  const [diagnoseLoading, setDiagnoseLoading] = useState(false);
  const [diagnoseError, setDiagnoseError] = useState<string | null>(null);
  const [isRefining, setIsRefining] = useState(false);
  const [liveWebSources, setLiveWebSources] = useState<WebSource[]>([]);
  const [webSearchLoading, setWebSearchLoading] = useState(false);

  const [customSheets, setCustomSheets] = useState<DiagnosticSheet[]>(() =>
    readStorage<DiagnosticSheet[]>(STORAGE_KEYS.customSheets, [])
  );
  const [activeSheet, setActiveSheet] = useState<DiagnosticSheet | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const [kitTools, setKitTools] = useState<KitTool[]>(() =>
    readStorage<KitTool[]>(STORAGE_KEYS.kit, INITIAL_KIT_TOOLS)
  );
  const [trackedAssets, setTrackedAssets] = useState<TrackedAsset[]>(() =>
    readStorage<TrackedAsset[]>(STORAGE_KEYS.assets, INITIAL_TRACKED_ASSETS)
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const diagnoseSectionRef = useRef<HTMLDivElement | null>(null);

  const { isInstalled, detectedSupport } = usePWAInstall();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light';
    localStorage.setItem(STORAGE_KEYS.dark, JSON.stringify(darkMode));
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', darkMode ? '#0f172a' : '#ffffff');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.platform, JSON.stringify(platform));
  }, [platform]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(authUser));
  }, [authUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.security, JSON.stringify(securityConfig));
  }, [securityConfig]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.kit, JSON.stringify(kitTools));
  }, [kitTools]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.assets, JSON.stringify(trackedAssets));
  }, [trackedAssets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customSheets, JSON.stringify(customSheets));
  }, [customSheets]);

  const effectivePlatform: PlatformView = isInstalled
    ? detectedSupport === 'ios'
      ? 'ios'
      : detectedSupport === 'android'
        ? 'android'
        : 'desktop'
    : platform;

  const allSheets = [...customSheets, ...PRESET_DIAGNOSTICS];
  const isCompact = effectivePlatform === 'ios' || effectivePlatform === 'android';

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1] || '';
      setAttachedPhoto({
        dataUrl: result,
        base64,
        mimeType: file.type || 'image/jpeg',
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  const parseSafeJson = async (resp: Response) => {
    const raw = await resp.text();
    try {
      return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    } catch {
      throw new Error(
        'Le service de diagnostic en ligne est momentanément indisponible. Réessayez dans quelques secondes ou consultez les fiches pratiques ci-dessous.'
      );
    }
  };

  const fetchWebCrossReference = async (queryText: string) => {
    const resp = await fetch('/api/web-search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        description: queryText,
        category:
          REPAIR_CATEGORIES.find((c) => c.id === selectedCategory)?.label || selectedCategory,
      }),
    });
    const data = await parseSafeJson(resp);
    if (Array.isArray(data.webSources)) {
      setLiveWebSources(data.webSources as WebSource[]);
    }
  };

  const handleWebSearch = async () => {
    const queryText = problemDescription.trim();
    if (!queryText) {
      setDiagnoseError('Saisissez quelques mots-clés ou symptômes pour recouper les guides sur Internet.');
      return;
    }
    setWebSearchLoading(true);
    setDiagnoseError(null);
    try {
      await fetchWebCrossReference(queryText);
    } catch (err: unknown) {
      setDiagnoseError(
        err instanceof Error ? err.message : 'Impossible d’interroger les sources web pour le moment.'
      );
    } finally {
      setWebSearchLoading(false);
    }
  };

  const handleRunDiagnosis = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!problemDescription.trim() && !attachedPhoto) {
      setDiagnoseError('Décrivez le symptôme ou ajoutez une photo pour démarrer le diagnostic.');
      return;
    }

    setDiagnoseLoading(true);
    setDiagnoseError(null);
    try {
      const resp = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: problemDescription.trim(),
          category:
            REPAIR_CATEGORIES.find((c) => c.id === selectedCategory)?.label || selectedCategory,
          imageBase64: attachedPhoto?.base64,
          imageMimeType: attachedPhoto?.mimeType,
        }),
      });
      const data = await parseSafeJson(resp);
      if (Array.isArray(data.webSources)) {
        setLiveWebSources(data.webSources as WebSource[]);
      }
      if (!resp.ok) {
        throw new Error(
          typeof data.error === 'string'
            ? data.error
            : 'Le service de diagnostic n’a pas pu répondre.'
        );
      }
      const newSheet: DiagnosticSheet = {
        ...(data as unknown as DiagnosticSheet),
        category: selectedCategory,
      };
      setCustomSheets((prev) => [newSheet, ...prev]);
      setActiveSheet(newSheet);
      setSavedNotice(false);
    } catch (err: unknown) {
      setDiagnoseError(
        err instanceof Error
          ? err.message
          : 'Erreur réseau lors du diagnostic. Vous pouvez aussi consulter nos fiches prêtes ci-dessous.'
      );
      if (problemDescription.trim()) {
        fetchWebCrossReference(problemDescription.trim()).catch(() => {});
      }
    } finally {
      setDiagnoseLoading(false);
    }
  };

  const handleRefineSheet = async (answers: Record<string, string>) => {
    if (!activeSheet) return;
    setIsRefining(true);
    setDiagnoseError(null);
    try {
      const resp = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: problemDescription.trim() || activeSheet.title,
          category:
            REPAIR_CATEGORIES.find((c) => c.id === activeSheet.category)?.label ||
            activeSheet.category,
          previousSummary: activeSheet.summary,
          answers,
        }),
      });
      const data = await parseSafeJson(resp);
      if (!resp.ok) {
        throw new Error(
          typeof data.error === 'string' ? data.error : 'Impossible d’affiner la fiche.'
        );
      }
      const refined: DiagnosticSheet = {
        ...(data as unknown as DiagnosticSheet),
        category: activeSheet.category,
      };
      setCustomSheets((prev) => [refined, ...prev]);
      setActiveSheet(refined);
    } catch (err: unknown) {
      setDiagnoseError(err instanceof Error ? err.message : 'Erreur lors de l’affinement.');
    } finally {
      setIsRefining(false);
    }
  };

  const handleSaveToLogbook = (sheet: DiagnosticSheet) => {
    const newEntry: LogbookEntry = {
      id: `entry-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      title: sheet.title,
      action: sheet.summary,
      partReferencesUsed:
        sheet.partReferences.examples[0]?.code || 'Voir fiche diagnostic',
      cost: sheet.diyVsPro.costEstimate,
      status: sheet.diyVsPro.verdict === 'pro' ? 'Confié à un pro' : 'En cours',
    };

    const existingSameCategory = trackedAssets.find((a) => a.category === sheet.category);
    if (existingSameCategory) {
      setTrackedAssets((prev) =>
        prev.map((a) =>
          a.id === existingSameCategory.id
            ? { ...a, entries: [newEntry, ...a.entries] }
            : a
        )
      );
    } else {
      const newAsset: TrackedAsset = {
        id: `asset-${Date.now()}`,
        name: sheet.title,
        category: sheet.category,
        brandModel: 'Objet diagnostiqué',
        referenceCode: sheet.partReferences.examples[0]?.code || 'À compléter',
        notes: sheet.safetyAlert,
        entries: [newEntry],
      };
      setTrackedAssets((prev) => [newAsset, ...prev]);
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleResetAuthTest = () => {
    setAuthUser(null);
    setSecurityConfig(DEFAULT_SECURITY);
    setIsUnlocked(false);
    setActiveSheet(null);
  };

  const activeCategoryObj =
    REPAIR_CATEGORIES.find((c) => c.id === selectedCategory) || REPAIR_CATEGORIES[0];

  return (
    <DeviceShell
      platform={platform}
      onPlatformChange={setPlatform}
      darkMode={darkMode}
      onToggleDark={() => setDarkMode((d) => !d)}
      isUnlocked={isUnlocked}
      user={authUser}
      onLockApp={() => setIsUnlocked(false)}
      onResetAuthTest={handleResetAuthTest}
    >
      {/* LAUNCH AUTHENTICATION GATE */}
      {!isUnlocked ? (
        <AuthFlow
          platform={effectivePlatform}
          existingUser={authUser}
          securityConfig={securityConfig}
          onUserSignedIn={(u) => setAuthUser(u)}
          onSaveSecurityConfig={(cfg) => setSecurityConfig(cfg)}
          onUnlockSuccess={() => setIsUnlocked(true)}
          onSwitchAccount={handleResetAuthTest}
        />
      ) : (
        /* AUTHENTICATED MAIN APPLICATION */
        <div className="flex-1 min-h-0 flex flex-col bg-slate-50 dark:bg-slate-950">
          {/* Top Navigation: Desktop 3-Zone Contract OR Mobile iOS/Android App Bar */}
          {!isCompact ? (
            <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
              <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between gap-8">
                {/* Zone 1: Single-element Brand Wordmark */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveSheet(null);
                    setActiveTab('accueil');
                    setHomeStep('categories');
                  }}
                  className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
                >
                  Répare &amp; Moi
                </button>

                {/* Zone 2: 4 Clean Single-Line Nav Links */}
                <nav className="flex items-center gap-6 text-sm font-medium">
                  {(
                    [
                      { id: 'accueil', label: 'Accueil' },
                      { id: 'fiches', label: 'Fiches guides' },
                      { id: 'kit', label: 'Mon kit' },
                      { id: 'carnet', label: 'Carnet de suivi' },
                    ] as const
                  ).map((item) => {
                    const active = activeTab === item.id && !activeSheet;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveSheet(null);
                          setActiveTab(item.id);
                          if (item.id === 'accueil') {
                            setHomeStep('categories');
                          }
                        }}
                        className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-emerald-700 text-slate-900 dark:border-emerald-400 dark:text-white'
                            : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </nav>

                {/* Zone 3: 1 Primary Action */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveSheet(null);
                    setActiveTab('accueil');
                    setHomeStep('categories');
                  }}
                  className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Nouveau diagnostic
                </button>
              </div>
            </header>
          ) : (
            /* Mobile Top App Bar (iOS centered vs Android Material left-aligned) */
            <header className="shrink-0 h-13 px-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              {effectivePlatform === 'ios' ? (
                <>
                  <div className="w-20 text-xs text-slate-500 dark:text-slate-400 truncate">
                    {activeTab === 'accueil' && homeStep === 'category-detail' && !activeSheet ? (
                      <button
                        type="button"
                        onClick={() => {
                          setHomeStep('categories');
                          setDiagnoseError(null);
                        }}
                        className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Domaines</span>
                      </button>
                    ) : (
                      authUser?.name.split(' ')[0]
                    )}
                  </div>
                  <div className="font-display text-base font-semibold text-slate-900 dark:text-white truncate text-center">
                    {activeSheet
                      ? 'Fiche diagnostic'
                      : activeTab === 'accueil'
                        ? homeStep === 'category-detail'
                          ? activeCategoryObj.shortLabel
                          : 'Répare & Moi'
                        : activeTab === 'fiches'
                          ? 'Fiches guides'
                          : activeTab === 'kit'
                            ? 'Mon kit'
                            : 'Carnet de suivi'}
                  </div>
                  <div className="w-20 flex justify-end">
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {kitTools.filter((t) => t.owned).length} outils
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 min-w-0">
                    {activeTab === 'accueil' && homeStep === 'category-detail' && !activeSheet && (
                      <button
                        type="button"
                        onClick={() => {
                          setHomeStep('categories');
                          setDiagnoseError(null);
                        }}
                        aria-label="Retour aux domaines"
                        className="p-1.5 -ml-1.5 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <ArrowLeft className="w-5 h-5" />
                      </button>
                    )}
                    <div className="font-display text-base font-semibold text-slate-900 dark:text-white truncate">
                      {activeSheet
                        ? 'Diagnostic'
                        : activeTab === 'accueil'
                          ? homeStep === 'category-detail'
                            ? activeCategoryObj.shortLabel
                            : 'Répare & Moi'
                          : activeTab === 'fiches'
                            ? 'Fiches guides'
                            : activeTab === 'kit'
                              ? 'Mon kit d’outils'
                              : 'Carnet de suivi'}
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate shrink-0">
                    {authUser?.name.split(' ')[0]}
                  </div>
                </>
              )}
            </header>
          )}

          {/* Scrollable Main Content Viewport */}
          <main className="flex-1 min-h-0 overflow-y-auto app-scroll">
            {activeSheet ? (
              <DiagnosticSheetView
                sheet={activeSheet}
                platform={effectivePlatform}
                kitTools={kitTools}
                onBack={() => setActiveSheet(null)}
                onRefineWithAnswers={handleRefineSheet}
                isRefining={isRefining}
                onSaveToLogbook={handleSaveToLogbook}
                savedNotice={savedNotice}
              />
            ) : activeTab === 'kit' ? (
              <MonKitView
                platform={effectivePlatform}
                tools={kitTools}
                onToggleTool={(id) =>
                  setKitTools((prev) =>
                    prev.map((t) => (t.id === id ? { ...t, owned: !t.owned } : t))
                  )
                }
                onAddTool={(name, category) =>
                  setKitTools((prev) => [
                    ...prev,
                    { id: `custom-${Date.now()}`, name, category, owned: true },
                  ])
                }
              />
            ) : activeTab === 'carnet' ? (
              <CarnetSuiviView
                platform={effectivePlatform}
                assets={trackedAssets}
                onAddAsset={(asset) =>
                  setTrackedAssets((prev) => [
                    { ...asset, id: `asset-${Date.now()}`, entries: [] },
                    ...prev,
                  ])
                }
                onAddEntry={(assetId, entry) =>
                  setTrackedAssets((prev) =>
                    prev.map((a) =>
                      a.id === assetId
                        ? { ...a, entries: [{ ...entry, id: `e-${Date.now()}` }, ...a.entries] }
                        : a
                    )
                  )
                }
                onDeleteAsset={(assetId) =>
                  setTrackedAssets((prev) => prev.filter((a) => a.id !== assetId))
                }
              />
            ) : activeTab === 'fiches' ? (
              <div
                className={`mx-auto w-full ${
                  isCompact ? 'px-4 py-5 pb-24' : 'max-w-7xl px-6 py-8'
                } space-y-6`}
              >
                <header className="space-y-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                    Fiches pratiques &amp; diagnostics
                  </h1>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Chaque fiche suit les 7 points de sécurité, outils, étapes pas à pas, références de pièces et tutoriels.
                  </p>
                </header>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setGuideFilterCategory('tous')}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
                      guideFilterCategory === 'tous'
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Toutes ({allSheets.length})
                  </button>
                  {REPAIR_CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setGuideFilterCategory(c.id)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
                        guideFilterCategory === c.id
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {c.shortLabel}
                    </button>
                  ))}
                </div>

                <div className={isCompact ? 'space-y-3' : 'grid md:grid-cols-2 lg:grid-cols-3 gap-4'}>
                  {allSheets
                    .filter(
                      (s) =>
                        guideFilterCategory === 'tous' || s.category === guideFilterCategory
                    )
                    .map((sheet) => {
                      const catName =
                        REPAIR_CATEGORIES.find((c) => c.id === sheet.category)?.shortLabel ||
                        sheet.category;
                      return (
                        <button
                          key={sheet.id}
                          type="button"
                          onClick={() => setActiveSheet(sheet)}
                          className="w-full text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-600/50 dark:hover:border-emerald-500/50 transition-colors flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span>{catName}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                Sécurité{' '}
                                {sheet.safetyLevel === 'vert'
                                  ? 'Verte'
                                  : sheet.safetyLevel === 'orange'
                                    ? 'Orange'
                                    : 'Rouge'}
                              </span>
                            </div>
                            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                              {sheet.title}
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                              {sheet.summary}
                            </p>
                          </div>
                          <div className="flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                            <span>Ouvrir la fiche complète</span>
                            <ChevronRight className="w-4 h-4" />
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>
            ) : homeStep === 'categories' ? (
              /* INTERFACE 1 : ÉCRAN D'ACCUEIL — SEULEMENT LES ICÔNES INTERACTIFS */
              <div
                className={`mx-auto w-full ${
                  isCompact ? 'px-4 py-5 pb-24 space-y-4' : 'max-w-5xl px-6 py-10 space-y-6'
                }`}
              >
                <div className="space-y-1">
                  <h1
                    className={`font-display font-bold tracking-tight text-slate-900 dark:text-white ${
                      isCompact ? 'text-xl' : 'text-2xl sm:text-3xl'
                    }`}
                  >
                    Choisissez votre domaine
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    Touchez une icône pour ouvrir l’espace de diagnostic dédié.
                  </p>
                </div>

                <div
                  className={
                    isCompact
                      ? 'grid grid-cols-2 gap-3'
                      : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4'
                  }
                >
                  {REPAIR_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setDiagnoseError(null);
                        setProblemDescription('');
                        setAttachedPhoto(null);
                        setLiveWebSources([]);
                        setHomeStep('category-detail');
                      }}
                      className={`group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-600/60 dark:hover:border-emerald-500/60 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition-colors flex flex-col items-center justify-center text-center gap-3 ${
                        isCompact ? 'p-4 min-h-[128px]' : 'p-6 min-h-[156px]'
                      }`}
                    >
                      <div
                        className={`rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center transition-colors shrink-0 ${
                          isCompact ? 'w-12 h-12 [&>svg]:w-6 [&>svg]:h-6' : 'w-14 h-14 [&>svg]:w-7 [&>svg]:h-7'
                        }`}
                      >
                        {CATEGORY_ICONS[cat.id]}
                      </div>

                      <div className="space-y-1">
                        <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                          {isCompact ? cat.shortLabel : cat.label}
                        </div>
                        {!isCompact && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {cat.subtitle}
                          </p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* INTERFACE 2 : PAGE DÉDIÉE AU PROBLÈME SÉLECTIONNÉ */
              <div
                className={`mx-auto w-full ${
                  isCompact ? 'px-4 py-4 pb-24 space-y-5' : 'max-w-5xl px-6 py-8 space-y-8'
                }`}
              >
                {/* Back to Categories Bar */}
                {!isCompact && (
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setHomeStep('categories');
                        setDiagnoseError(null);
                      }}
                      className="inline-flex items-center gap-2 min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Changer de domaine</span>
                    </button>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Espace dédié · {activeCategoryObj.label}
                    </span>
                  </div>
                )}

                {/* Dedicated Category Header Card */}
                <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                  <div className="space-y-2.5 flex-1">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {CATEGORY_ICONS[activeCategoryObj.id]}
                      <span>{activeCategoryObj.label}</span>
                    </div>
                    <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white text-balance">
                      Diagnostic {activeCategoryObj.shortLabel}
                    </h1>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {activeCategoryObj.subtitle}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {activeCategoryObj.examples.map((ex) => (
                        <button
                          key={ex}
                          type="button"
                          onClick={() => setProblemDescription(ex)}
                          className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-left transition-colors"
                        >
                          « {ex} »
                        </button>
                      ))}
                    </div>
                  </div>
                  {activeCategoryObj.imageUrl && (
                    <div
                      className={
                        isCompact
                          ? 'w-full h-32 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800'
                          : 'w-52 h-36 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shrink-0 bg-slate-100 dark:bg-slate-800'
                      }
                    >
                      <img
                        src={activeCategoryObj.imageUrl}
                        alt={activeCategoryObj.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </section>

                {/* Free Description + Photo Capture Form for this Category */}
                <section
                  ref={diagnoseSectionRef}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4"
                >
                  <div className="space-y-1">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Décrivez votre problème ou ajoutez une photo
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Précisez l’objet, le symptôme, les bips, voyants ou modèle exact pour obtenir votre fiche structurée en 7 points.
                    </p>
                  </div>

                  <form onSubmit={handleRunDiagnosis} className="space-y-4">
                    <textarea
                      rows={4}
                      value={problemDescription}
                      onChange={(e) => setProblemDescription(e.target.value)}
                      placeholder={`Décrivez votre souci (${activeCategoryObj.shortLabel})…`}
                      className="w-full min-h-[110px] p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950 text-sm leading-relaxed text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />

                    {attachedPhoto && (
                      <div className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60">
                        <img
                          src={attachedPhoto.dataUrl}
                          alt="Aperçu de l'objet à diagnostiquer"
                          className="w-16 h-16 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {attachedPhoto.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            Photo jointe à l’analyse
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setAttachedPhoto(null)}
                          aria-label="Retirer la photo"
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {diagnoseError && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs sm:text-sm text-rose-800 dark:text-rose-200">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{diagnoseError}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRunDiagnosis()}
                          disabled={diagnoseLoading}
                          className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                        >
                          Réessayer
                        </button>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          capture="environment"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 whitespace-nowrap"
                        >
                          <Camera className="w-4 h-4" />
                          <span>Photo</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleWebSearch}
                          disabled={webSearchLoading || diagnoseLoading}
                          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-60 text-sm font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 whitespace-nowrap"
                        >
                          {webSearchLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Globe className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                          )}
                          <span>Recouper sur Internet</span>
                        </button>
                      </div>

                      <button
                        type="submit"
                        disabled={diagnoseLoading}
                        className="min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                      >
                        {diagnoseLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Analyse IA + Web...</span>
                          </>
                        ) : (
                          <>
                            <span>Lancer le diagnostic</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </section>

                {/* Live Internet Cross-Referenced Leads */}
                {liveWebSources.length > 0 && (
                  <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                          Pistes recoupées sur Internet
                        </h2>
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        iFixit, StackExchange &amp; Wikipédia
                      </span>
                    </div>

                    <div className={isCompact ? 'space-y-2.5' : 'grid md:grid-cols-2 gap-3'}>
                      {liveWebSources.map((src, idx) => (
                        <a
                          key={idx}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-600/50 dark:hover:border-emerald-500/50 transition-colors space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            <span>{src.source}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </div>
                          <div className="font-display text-sm font-bold text-slate-900 dark:text-white leading-snug">
                            {src.title}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                            {src.snippet}
                          </p>
                        </a>
                      ))}
                    </div>
                  </section>
                )}

                {/* Category-Filtered Verified Guides */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Fiches pratiques · {activeCategoryObj.shortLabel}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setGuideFilterCategory(selectedCategory);
                        setActiveTab('fiches');
                      }}
                      className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                    >
                      Voir toutes les fiches
                    </button>
                  </div>

                  {allSheets.filter((s) => s.category === selectedCategory).length === 0 ? (
                    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-600 dark:text-slate-300">
                      Aucune fiche enregistrée pour ce domaine pour le moment — décrivez votre panne ci-dessus pour créer la première fiche sur mesure.
                    </div>
                  ) : (
                    <div className={isCompact ? 'space-y-3' : 'grid md:grid-cols-2 gap-4'}>
                      {allSheets
                        .filter((s) => s.category === selectedCategory)
                        .map((sheet) => (
                          <button
                            key={sheet.id}
                            type="button"
                            onClick={() => setActiveSheet(sheet)}
                            className="w-full text-left p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-600/50 dark:hover:border-emerald-500/50 transition-colors flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                <span>
                                  Sécurité{' '}
                                  {sheet.safetyLevel === 'vert'
                                    ? 'Verte'
                                    : sheet.safetyLevel === 'orange'
                                      ? 'Orange'
                                      : 'Rouge'}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{sheet.steps.length} étapes</span>
                              </div>
                              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                                {sheet.title}
                              </h3>
                              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                                {sheet.summary}
                              </p>
                            </div>
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                              Consulter la fiche <ChevronRight className="w-3.5 h-3.5" />
                            </span>
                          </button>
                        ))}
                    </div>
                  )}
                </section>
              </div>
            )}
          </main>

          {/* Mobile Fixed Bottom Navigation Bar (iOS vs Android Material styling) */}
          {isCompact && (
            <nav
              aria-label="Navigation principale mobile"
              className="shrink-0 h-16 px-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 items-center"
            >
              {(
                [
                  { id: 'accueil', label: 'Accueil', icon: Compass },
                  { id: 'fiches', label: 'Fiches', icon: BookOpen },
                  { id: 'kit', label: 'Mon kit', icon: Wrench },
                  { id: 'carnet', label: 'Carnet', icon: BookMarked },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id && !activeSheet;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveSheet(null);
                      setActiveTab(tab.id);
                      if (tab.id === 'accueil') {
                        setHomeStep('categories');
                      }
                    }}
                    className="flex flex-col items-center justify-center gap-1 min-h-[48px] text-[11px] font-medium transition-colors"
                  >
                    <span
                      className={`px-3 py-1 rounded-full transition-colors ${
                        effectivePlatform === 'android' && active
                          ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300'
                          : active
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <span
                      className={
                        active
                          ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                          : 'text-slate-500 dark:text-slate-400'
                      }
                    >
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      )}
    </DeviceShell>
  );
}
