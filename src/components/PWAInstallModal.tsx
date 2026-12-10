import React, { useState } from 'react';
import {
  Download,
  Smartphone,
  Monitor,
  Share,
  MoreVertical,
  CheckCircle2,
  X,
  ExternalLink,
  WifiOff,
  Terminal,
} from 'lucide-react';
import { DetectedSupport, useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

type InstallGuideTab = 'android' | 'ios' | 'windows' | 'linux';

const SUPPORT_TO_TAB: Record<DetectedSupport, InstallGuideTab> = {
  android: 'android',
  ios: 'ios',
  windows: 'windows',
  linux: 'linux',
  mac: 'windows',
};

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, detectedSupport, isEmbeddedIframe, install } = usePWAInstall();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<InstallGuideTab>(() =>
    SUPPORT_TO_TAB[detectedSupport]
  );
  const [justInstalled, setJustInstalled] = useState(false);

  // Hide when already running in standalone installed PWA mode
  if (isInstalled) {
    return null;
  }

  const handlePrimaryClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        setJustInstalled(true);
        return;
      }
    }
    setActiveTab(SUPPORT_TO_TAB[detectedSupport]);
    setModalOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handlePrimaryClick}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Installer l’app</span>
      </button>

      {justInstalled && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white shadow-lg">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Répare &amp; Moi est installé sur votre appareil.</span>
        </div>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/pwa-192x192.png"
                  alt="Icône Répare & Moi"
                  className="w-9 h-9 rounded-xl shrink-0"
                />
                <div className="min-w-0">
                  <h2
                    id="pwa-install-title"
                    className="font-display text-base font-bold text-slate-900 dark:text-white truncate"
                  >
                    Installer Répare &amp; Moi
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Application autonome, rapide et accessible hors ligne
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fermer la fenêtre d'installation"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto app-scroll">
              {/* Direct 1-click install if browser prompt is ready */}
              {isInstallable && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-emerald-900 dark:text-emerald-100">
                    Votre navigateur est prêt pour l’installation directe en un clic.
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await install();
                      if (ok) setModalOpen(false);
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Installer maintenant</span>
                  </button>
                </div>
              )}

              {/* Notice if viewed inside an embedded preview iframe */}
              {isEmbeddedIframe && !isInstallable && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    Vous consultez l’application dans un aperçu intégré : pour déclencher le bouton d’installation natif du navigateur sur cet appareil, ouvrez d’abord l’application dans un onglet dédié.
                  </p>
                  <a
                    href={typeof window !== 'undefined' ? window.location.href : '/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    <span>Ouvrir dans un nouvel onglet pour installer</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {/* Platform Switcher Tabs */}
              <div
                role="tablist"
                aria-label="Choisir votre appareil"
                className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800"
              >
                {(
                  [
                    { id: 'android', label: 'Android' },
                    { id: 'ios', label: 'iPhone / iPad' },
                    { id: 'windows', label: 'Windows' },
                    { id: 'linux', label: 'Linux' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[38px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap truncate ${
                      activeTab === tab.id
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Platform Instructions */}
              {activeTab === 'android' && (
                <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
                  <div className="flex items-center gap-2 font-display font-semibold text-slate-900 dark:text-white">
                    <Smartphone className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    <span>Installation sur Android (Chrome, Edge, Brave, Samsung Internet)</span>
                  </div>
                  <ol className="space-y-2 text-xs sm:text-sm list-decimal pl-5 leading-relaxed">
                    <li>
                      Ouvrez le menu <MoreVertical className="w-3.5 h-3.5 inline mx-0.5" /> en haut à droite de votre navigateur Android.
                    </li>
                    <li>
                      Appuyez sur <strong>« Ajouter à l’écran d’accueil »</strong> ou <strong>« Installer l’application »</strong>.
                    </li>
                    <li>
                      Confirmez : l’icône <strong>Répare &amp; Moi</strong> apparaît dans votre tiroir d’applications et s’ouvre en plein écran sans barre d’adresse.
                    </li>
                  </ol>
                </div>
              )}

              {activeTab === 'ios' && (
                <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
                  <div className="flex items-center gap-2 font-display font-semibold text-slate-900 dark:text-white">
                    <Smartphone className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    <span>Installation sur iPhone &amp; iPad (Safari iOS / iPadOS)</span>
                  </div>
                  <ol className="space-y-2 text-xs sm:text-sm list-decimal pl-5 leading-relaxed">
                    <li>
                      Ouvrez cette page dans <strong>Safari</strong> sur votre iPhone ou iPad.
                    </li>
                    <li>
                      Touchez le bouton <strong>Partager</strong> <Share className="w-3.5 h-3.5 inline mx-0.5" /> dans la barre inférieure (ou supérieure sur iPad).
                    </li>
                    <li>
                      Faites défiler vers le bas puis touchez <strong>« Sur l’écran d’accueil »</strong> et validez par <strong>Ajouter</strong>.
                    </li>
                  </ol>
                </div>
              )}

              {activeTab === 'windows' && (
                <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
                  <div className="flex items-center gap-2 font-display font-semibold text-slate-900 dark:text-white">
                    <Monitor className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    <span>Installation sur Windows 10 / 11 (Edge, Chrome, Brave)</span>
                  </div>
                  <ol className="space-y-2 text-xs sm:text-sm list-decimal pl-5 leading-relaxed">
                    <li>
                      Cliquez sur l’icône d’installation <Download className="w-3.5 h-3.5 inline mx-0.5" /> à droite dans la barre d’adresse (ou dans le menu <strong>⋯ &gt; Applications &gt; Installer ce site comme application</strong>).
                    </li>
                    <li>
                      Validez <strong>Installer</strong> : l’application dispose de sa propre fenêtre bureau, s’épingle dans le menu Démarrer et la barre des tâches.
                    </li>
                  </ol>
                </div>
              )}

              {activeTab === 'linux' && (
                <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
                  <div className="flex items-center gap-2 font-display font-semibold text-slate-900 dark:text-white">
                    <Terminal className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    <span>Installation sur Linux (Chrome, Chromium, Brave, Edge, Firefox)</span>
                  </div>
                  <ol className="space-y-2 text-xs sm:text-sm list-decimal pl-5 leading-relaxed">
                    <li>
                      <strong>Chrome / Chromium / Brave / Edge :</strong> cliquez sur l’icône d’installation dans la barre d’adresse (ou menu <strong>⋮ &gt; Enregistrer et partager &gt; Installer Répare &amp; Moi</strong>) pour créer un lanceur bureau natif (<code className="font-mono text-xs">.desktop</code>).
                    </li>
                    <li>
                      <strong>Firefox sur Linux :</strong> ajoutez un raccourci ou utilisez l’extension officielle WebApps / PWAsForFirefox pour lancer l’application dans sa fenêtre dédiée.
                    </li>
                  </ol>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Fiches guides, Mon kit &amp; Carnet fonctionnent même hors connexion.
                </span>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>Mode hors ligne — Vos fiches, Mon kit et le Carnet restent accessibles.</span>
    </div>
  );
};
