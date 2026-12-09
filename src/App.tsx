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
  ShieldCheck,
  ChevronRight,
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
} from './types';
import {
  HERO_IMAGE_URL,
  INITIAL_KIT_TOOLS,
  INITIAL_TRACKED_ASSETS,
  PRESET_DIAGNOSTICS,
  REPAIR_CATEGORIES,
} from './data/repairLibrary';
import { DeviceShell } from './components/DeviceShell';
import { AuthFlow } from './components/AuthFlow';
import { DiagnosticSheetView } from './components/DiagnosticSheetView';
import { CarnetSuiviView, MonKitView } from './components/KitAndLogbookViews';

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

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light';
    localStorage.setItem(STORAGE_KEYS.dark, JSON.stringify(darkMode));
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

  const allSheets = [...customSheets, ...PRESET_DIAGNOSTICS];
  const isCompact = platform === 'ios' || platform === 'android';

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
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Le service de diagnostic n’a pas pu répondre.');
      }
      const newSheet: DiagnosticSheet = {
        ...data,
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
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Impossible d’affiner la fiche.');
      }
      const refined: DiagnosticSheet = {
        ...data,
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
          platform={platform}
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
                    setTimeout(() => {
                      diagnoseSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }, 50);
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
              {platform === 'ios' ? (
                <>
                  <div className="w-16 text-xs text-slate-500 dark:text-slate-400 truncate">
                    {authUser?.name.split(' ')[0]}
                  </div>
                  <div className="font-display text-base font-semibold text-slate-900 dark:text-white truncate text-center">
                    {activeSheet
                      ? 'Fiche diagnostic'
                      : activeTab === 'accueil'
                        ? 'Répare & Moi'
                        : activeTab === 'fiches'
                          ? 'Fiches guides'
                          : activeTab === 'kit'
                            ? 'Mon kit'
                            : 'Carnet de suivi'}
                  </div>
                  <div className="w-16 flex justify-end">
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {kitTools.filter((t) => t.owned).length} outils
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="font-display text-base font-semibold text-slate-900 dark:text-white truncate">
                    {activeSheet
                      ? 'Diagnostic'
                      : activeTab === 'accueil'
                        ? 'Répare & Moi'
                        : activeTab === 'fiches'
                          ? 'Fiches guides'
                          : activeTab === 'kit'
                            ? 'Mon kit d’outils'
                            : 'Carnet de suivi'}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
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
                platform={platform}
                kitTools={kitTools}
                onBack={() => setActiveSheet(null)}
                onRefineWithAnswers={handleRefineSheet}
                isRefining={isRefining}
                onSaveToLogbook={handleSaveToLogbook}
                savedNotice={savedNotice}
              />
            ) : activeTab === 'kit' ? (
              <MonKitView
                platform={platform}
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
                platform={platform}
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
            ) : (
              /* ACCUEIL & DIAGNOSTIC */
              <div
                className={`mx-auto w-full ${
                  isCompact ? 'px-4 py-4 pb-24 space-y-6' : 'max-w-7xl px-6 py-8 space-y-10'
                }`}
              >
                {/* Hero Section */}
                <section
                  className={
                    isCompact
                      ? 'space-y-4'
                      : 'grid lg:grid-cols-12 gap-8 items-stretch'
                  }
                >
                  <div
                    className={
                      isCompact
                        ? 'space-y-3'
                        : 'lg:col-span-7 flex flex-col justify-center space-y-4'
                    }
                  >
                    <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>Diagnostic calme, prudent &amp; pas à pas</span>
                    </div>
                    <h1
                      className={`font-display font-bold tracking-tight text-slate-900 dark:text-white text-balance ${
                        isCompact ? 'text-2xl' : 'text-3xl sm:text-4xl'
                      }`}
                    >
                      Qu’est-ce qui a besoin d’un coup de main aujourd’hui ?
                    </h1>
                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                      Décrivez une panne, importez une photo ou explorez nos guides pour vos ordinateurs fixes et portables, auto, moto, électroménager et objets du quotidien.
                    </p>
                  </div>

                  {/* Hero Workbench Visual */}
                  <div
                    className={
                      isCompact
                        ? 'relative rounded-2xl overflow-hidden h-36 border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-800'
                        : 'lg:col-span-5 relative rounded-2xl overflow-hidden min-h-[240px] border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-800'
                    }
                  >
                    <img
                      src={HERO_IMAGE_URL}
                      alt="Plan de travail de réparation à domicile avec ordinateur portable, multimètre et tournevis de précision"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent flex items-end p-4">
                      <p className="text-xs font-medium text-white">
                        Avant d’agir : sécurité, bons outils et références vérifiées.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Category Selector */}
                <section className="space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                      1. Choisissez un domaine
                    </h2>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      7 univers couverts
                    </span>
                  </div>

                  <div
                    className={
                      isCompact
                        ? 'grid grid-cols-2 gap-2.5'
                        : 'grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3'
                    }
                  >
                    {REPAIR_CATEGORIES.map((cat) => {
                      const active = selectedCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setSelectedCategory(cat.id)}
                          className={`p-3.5 rounded-2xl border text-left transition-colors flex flex-col justify-between gap-2.5 min-h-[96px] ${
                            active
                              ? 'border-emerald-700 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/40'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                          }`}
                        >
                          <div
                            className={`${
                              active
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {CATEGORY_ICONS[cat.id]}
                          </div>
                          <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                            {isCompact ? cat.shortLabel : cat.label}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Category Details + Specialty Image */}
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        Domaine sélectionné · {activeCategoryObj.label}
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        {activeCategoryObj.subtitle}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1.5">
                        {activeCategoryObj.examples.map((ex) => (
                          <button
                            key={ex}
                            type="button"
                            onClick={() => setProblemDescription(ex)}
                            className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-left transition-colors"
                          >
                            « {ex} »
                          </button>
                        ))}
                      </div>
                    </div>
                    {activeCategoryObj.imageUrl && !isCompact && (
                      <div className="w-44 h-28 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shrink-0 bg-slate-100 dark:bg-slate-800">
                        <img
                          src={activeCategoryObj.imageUrl}
                          alt={activeCategoryObj.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </section>

                {/* Free Description + Photo Capture Form */}
                <section
                  ref={diagnoseSectionRef}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4"
                >
                  <div className="space-y-1">
                    <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                      2. Décrivez le symptôme ou ajoutez une photo
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Plus vous précisez l’objet, le bruit, le voyant ou le modèle, plus le diagnostic et les références de pièces seront justes.
                    </p>
                  </div>

                  <form onSubmit={handleRunDiagnosis} className="space-y-4">
                    <textarea
                      rows={isCompact ? 3 : 4}
                      value={problemDescription}
                      onChange={(e) => setProblemDescription(e.target.value)}
                      placeholder="Ex. : Mon PC portable souffle fort et chauffe dès que j’ouvre plusieurs onglets… ou : Voyant batterie allumé sur ma Clio 2016…"
                      className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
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
                      <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs sm:text-sm text-rose-800 dark:text-rose-200">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{diagnoseError}</span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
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
                          <span>Importer / prendre une photo</span>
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
                            <span>Analyse en cours...</span>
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

                {/* Instant Verified Guides Shelf */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                      Fiches pratiques prêtes à consulter
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('fiches')}
                      className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                    >
                      Tout voir ({allSheets.length})
                    </button>
                  </div>

                  <div className={isCompact ? 'space-y-3' : 'grid md:grid-cols-2 lg:grid-cols-3 gap-4'}>
                    {allSheets.slice(0, 6).map((sheet) => {
                      const cat = REPAIR_CATEGORIES.find((c) => c.id === sheet.category);
                      return (
                        <button
                          key={sheet.id}
                          type="button"
                          onClick={() => setActiveSheet(sheet)}
                          className="w-full text-left p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-600/50 dark:hover:border-emerald-500/50 transition-colors flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span>{cat?.shortLabel || sheet.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {sheet.steps.length} étapes
                              </span>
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
                      );
                    })}
                  </div>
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
                    }}
                    className="flex flex-col items-center justify-center gap-1 min-h-[48px] text-[11px] font-medium transition-colors"
                  >
                    <span
                      className={`px-3 py-1 rounded-full transition-colors ${
                        platform === 'android' && active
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
