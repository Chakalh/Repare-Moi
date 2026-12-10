import React from 'react';
import {
  Monitor,
  Smartphone,
  Sun,
  Moon,
  Lock,
  RotateCcw,
  Wifi,
  BatteryCharging,
  Signal,
} from 'lucide-react';
import { AuthUser, PlatformView } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallModal';

interface DeviceShellProps {
  platform: PlatformView;
  onPlatformChange: (p: PlatformView) => void;
  darkMode: boolean;
  onToggleDark: () => void;
  isUnlocked: boolean;
  user: AuthUser | null;
  onLockApp: () => void;
  onResetAuthTest: () => void;
  children: React.ReactNode;
}

export const DeviceShell: React.FC<DeviceShellProps> = ({
  platform,
  onPlatformChange,
  darkMode,
  onToggleDark,
  isUnlocked,
  user,
  onLockApp,
  onResetAuthTest,
  children,
}) => {
  const { isInstalled } = usePWAInstall();
  const isMobileFrame = !isInstalled && (platform === 'ios' || platform === 'android');

  return (
    <div
      className={`min-h-[100dvh] flex flex-col bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors ${
        isInstalled ? 'pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]' : ''
      }`}
    >
      {/* Workspace Preview Bar (Simplified to clean utility controls when running as installed standalone app) */}
      <div className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            {(!isInstalled || !isUnlocked) && (
              <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
                Répare &amp; Moi
              </span>
            )}
            {!isInstalled && (
              <>
                <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
                  /
                </span>
                <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 truncate">
                  Compatible Windows, Linux, iOS &amp; Android
                </span>
              </>
            )}
          </div>

          {/* Device / OS Preview Switcher (only shown in browser/preview, never in installed standalone app) */}
          <div className="flex items-center gap-2 flex-wrap ml-auto">
            {!isInstalled && (
              <div
                role="group"
                aria-label="Sélecteur d'aperçu plateforme"
                className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700"
              >
                <button
                  type="button"
                  onClick={() => onPlatformChange('desktop')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
                    platform === 'desktop'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Bureau (Win / Linux)</span>
                </button>

                <button
                  type="button"
                  onClick={() => onPlatformChange('ios')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
                    platform === 'ios'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>iPhone / iOS</span>
                </button>

                <button
                  type="button"
                  onClick={() => onPlatformChange('android')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
                    platform === 'android'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Android</span>
                </button>
              </div>
            )}

            {user && isUnlocked && (
              <button
                type="button"
                onClick={onLockApp}
                title="Verrouiller l'application (tester PIN / Biométrie)"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span className={isInstalled ? 'inline' : 'hidden md:inline'}>Verrouiller</span>
              </button>
            )}

            {!isInstalled && user && (
              <button
                type="button"
                onClick={onResetAuthTest}
                title="Réinitialiser le parcours d'authentification pour tester depuis l'étape 1"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden lg:inline">Tester connexion</span>
              </button>
            )}

            <PWAInstallButton />

            <button
              type="button"
              onClick={onToggleDark}
              aria-pressed={darkMode}
              aria-label={darkMode ? 'Passer au mode clair' : 'Passer au mode sombre'}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  <span>Mode clair</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Mode sombre</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Canvas: Full-screen when installed or on Desktop, Simulated Frame only in browser preview */}
      <div className="flex-1 min-h-0 flex flex-col">
        {!isMobileFrame ? (
          <div className="flex-1 min-h-0 flex flex-col w-full">{children}</div>
        ) : (
          <div className="flex-1 flex items-center justify-center py-3 sm:py-6 px-2 sm:px-6">
            {/* Mobile Device Outer Frame */}
            <div
              className={`relative w-full max-w-[420px] flex flex-col overflow-hidden transition-all duration-200 ${
                platform === 'ios'
                  ? 'rounded-[42px] border-[8px] border-slate-900 dark:border-slate-700 shadow-2xl bg-white dark:bg-slate-950 h-[min(820px,calc(100dvh-136px))] min-h-[400px]'
                  : 'rounded-[30px] border-[7px] border-neutral-800 dark:border-neutral-700 shadow-2xl bg-white dark:bg-slate-950 h-[min(840px,calc(100dvh-136px))] min-h-[400px]'
              }`}
            >
              {/* Simulated OS Status Bar */}
              {platform === 'ios' ? (
                <div className="shrink-0 h-11 px-6 flex items-center justify-between bg-white/95 dark:bg-slate-950/95 text-slate-900 dark:text-slate-100 text-xs font-semibold select-none relative z-20">
                  <span className="tabular-nums w-14">09:41</span>
                  {/* Dynamic Island */}
                  <div
                    aria-hidden="true"
                    className="w-24 h-6 rounded-full bg-slate-950 dark:bg-black border border-slate-800/60 flex items-center justify-end pr-2"
                  >
                    <span className="w-2 h-2 rounded-full bg-slate-800" />
                  </div>
                  <div className="flex items-center gap-1.5 w-14 justify-end">
                    <Signal className="w-3.5 h-3.5" aria-hidden="true" />
                    <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                    <BatteryCharging className="w-4 h-4" aria-hidden="true" />
                  </div>
                </div>
              ) : (
                <div className="shrink-0 h-9 px-5 flex items-center justify-between bg-white/95 dark:bg-slate-950/95 text-slate-800 dark:text-slate-100 text-xs font-medium select-none relative z-20">
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums">09:41</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">5G</span>
                  </div>
                  {/* Android Punch-hole Camera */}
                  <div
                    aria-hidden="true"
                    className="w-3.5 h-3.5 rounded-full bg-slate-950 dark:bg-black ring-2 ring-slate-800/40"
                  />
                  <div className="flex items-center gap-1.5">
                    <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                    <Signal className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="tabular-nums text-[11px]">92%</span>
                  </div>
                </div>
              )}

              {/* App Viewport Inside Frame */}
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden relative">
                {children}
              </div>

              {/* Bottom System Gesture Indicator */}
              <div className="shrink-0 h-5 flex items-center justify-center bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-900 select-none">
                {platform === 'ios' ? (
                  <div className="w-32 h-1 rounded-full bg-slate-900/80 dark:bg-slate-200/80" />
                ) : (
                  <div className="w-24 h-1 rounded-full bg-slate-500/70 dark:bg-slate-400/70" />
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <OfflineIndicator />
    </div>
  );
};
