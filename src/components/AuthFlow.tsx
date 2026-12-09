import React, { useEffect, useState } from 'react';
import {
  Fingerprint,
  ScanFace,
  ShieldCheck,
  KeyRound,
  Delete,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Laptop,
  Wrench,
} from 'lucide-react';
import { AuthProvider, AuthUser, BiometricMethod, LocalSecurityConfig, PlatformView } from '../types';

interface AuthFlowProps {
  platform: PlatformView;
  existingUser: AuthUser | null;
  securityConfig: LocalSecurityConfig;
  onUserSignedIn: (user: AuthUser) => void;
  onSaveSecurityConfig: (config: LocalSecurityConfig) => void;
  onUnlockSuccess: () => void;
  onSwitchAccount: () => void;
}

const DEMO_GOOGLE_ACCOUNTS = [
  { name: 'Camille Laurent', email: 'camille.laurent@gmail.com', initials: 'CL' },
  { name: 'Thomas Moreau', email: 'thomas.moreau@gmail.com', initials: 'TM' },
];

export const AuthFlow: React.FC<AuthFlowProps> = ({
  platform,
  existingUser,
  securityConfig,
  onUserSignedIn,
  onSaveSecurityConfig,
  onUnlockSuccess,
  onSwitchAccount,
}) => {
  // Step 1: Provider selection, Step 2A: Setup PIN/Biometric, Step 2B: Unlock
  const [providerModal, setProviderModal] = useState<AuthProvider | null>(null);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [hideAppleEmail, setHideAppleEmail] = useState(false);

  // PIN Setup states
  const [pinLength, setPinLength] = useState<4 | 6>(securityConfig.pinLength || 4);
  const [setupPin, setSetupPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [setupStage, setSetupStage] = useState<'enter' | 'confirm'>('enter');
  const [enableBioOnSetup, setEnableBioOnSetup] = useState(true);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [bioTestResult, setBioTestResult] = useState<'idle' | 'scanning' | 'ok' | 'fail'>('idle');

  // Unlock states
  const [unlockPin, setUnlockPin] = useState('');
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [bioUnlockState, setBioUnlockState] = useState<'prompt' | 'scanning' | 'failed_fallback'>(
    securityConfig.biometricEnabled ? 'prompt' : 'failed_fallback'
  );

  const isConfigured = Boolean(existingUser && securityConfig.pin);
  const effectiveBioMethod: BiometricMethod =
    platform === 'ios'
      ? 'faceid'
      : platform === 'android'
        ? 'fingerprint'
        : 'desktop_bio';

  const bioLabel =
    platform === 'ios'
      ? 'Face ID / Touch ID'
      : platform === 'android'
        ? 'Empreinte digitale Android'
        : 'Biométrie simulée (Windows Hello / Linux)';

  useEffect(() => {
    setBioUnlockState(securityConfig.biometricEnabled ? 'prompt' : 'failed_fallback');
    setUnlockPin('');
    setUnlockError(null);
  }, [existingUser, securityConfig.biometricEnabled, platform]);

  // Keyboard support for Windows / Linux users on PIN pads
  useEffect(() => {
    if (!existingUser || providerModal) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (!isConfigured) {
          handleSetupDigit(e.key);
        } else if (bioUnlockState === 'failed_fallback' || !securityConfig.biometricEnabled) {
          handleUnlockDigit(e.key);
        }
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        if (!isConfigured) {
          handleSetupBackspace();
        } else {
          setUnlockPin((prev) => prev.slice(0, -1));
          setUnlockError(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleCompleteProviderSignIn = (provider: AuthProvider, name: string, email: string) => {
    const cleanName = name.trim() || (provider === 'google' ? 'Camille Laurent' : 'Utilisateur Apple');
    const cleanEmail =
      provider === 'apple' && hideAppleEmail
        ? 'prive.relais@privaterelay.appleid.com'
        : email.trim() || (provider === 'google' ? 'camille.laurent@gmail.com' : 'compte@icloud.com');
    const parts = cleanName.split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || 'RM';

    onUserSignedIn({
      id: `${provider}-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      provider,
      avatarInitials: initials,
      hideEmail: provider === 'apple' ? hideAppleEmail : false,
    });
    setProviderModal(null);
    setSetupPin('');
    setConfirmPin('');
    setSetupStage('enter');
    setSetupError(null);
  };

  const handleSetupDigit = (digit: string) => {
    setSetupError(null);
    if (setupStage === 'enter') {
      if (setupPin.length >= pinLength) return;
      const next = setupPin + digit;
      setSetupPin(next);
      if (next.length === pinLength) {
        setTimeout(() => setSetupStage('confirm'), 120);
      }
    } else {
      if (confirmPin.length >= pinLength) return;
      const next = confirmPin + digit;
      setConfirmPin(next);
      if (next.length === pinLength) {
        if (next === setupPin) {
          onSaveSecurityConfig({
            pin: next,
            pinLength,
            biometricEnabled: enableBioOnSetup,
            biometricMethod: effectiveBioMethod,
          });
          onUnlockSuccess();
        } else {
          setSetupError('Les deux codes PIN ne correspondent pas. Recommencez.');
          setTimeout(() => {
            setConfirmPin('');
            setSetupPin('');
            setSetupStage('enter');
          }, 500);
        }
      }
    }
  };

  const handleSetupBackspace = () => {
    setSetupError(null);
    if (setupStage === 'enter') {
      setSetupPin((p) => p.slice(0, -1));
    } else {
      if (confirmPin.length === 0) {
        setSetupStage('enter');
      } else {
        setConfirmPin((p) => p.slice(0, -1));
      }
    }
  };

  const handleUnlockDigit = (digit: string) => {
    setUnlockError(null);
    const targetLen = securityConfig.pinLength || 4;
    if (unlockPin.length >= targetLen) return;
    const next = unlockPin + digit;
    setUnlockPin(next);
    if (next.length === targetLen) {
      if (next === securityConfig.pin) {
        onUnlockSuccess();
      } else {
        setUnlockError('Code PIN incorrect. Réessayez.');
        setTimeout(() => setUnlockPin(''), 420);
      }
    }
  };

  const triggerBioTestDuringSetup = (simulateFail = false) => {
    setBioTestResult('scanning');
    setTimeout(() => {
      setBioTestResult(simulateFail ? 'fail' : 'ok');
    }, 550);
  };

  const triggerBioUnlock = (simulateFail = false) => {
    setBioUnlockState('scanning');
    setUnlockError(null);
    setTimeout(() => {
      if (simulateFail) {
        setBioUnlockState('failed_fallback');
        setUnlockError('Biométrie non reconnue ou annulée — saisissez votre code PIN.');
      } else {
        onUnlockSuccess();
      }
    }, 600);
  };

  const isCompactMobile = platform === 'ios' || platform === 'android';

  return (
    <div
      className={`flex-1 overflow-y-auto app-scroll flex flex-col justify-center ${
        isCompactMobile ? 'px-5 py-6' : 'px-4 sm:px-8 py-10'
      }`}
    >
      <div
        className={`mx-auto w-full ${
          isCompactMobile ? 'max-w-sm' : 'max-w-4xl grid lg:grid-cols-12 gap-8 items-center'
        }`}
      >
        {/* Left Reassuring Presentation on Desktop (Windows/Linux) */}
        {!isCompactMobile && (
          <div className="lg:col-span-6 space-y-5 pr-2">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <Wrench className="w-4 h-4" aria-hidden="true" />
              <span>Atelier d’aide à la réparation du quotidien</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              Diagnostiquez et réparez sereinement, étape par étape.
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Maison, électroménager, vêtements, mobilité douce, ordinateurs fixes et portables, auto et moto :
              un accompagnement clair, prudent et accessible sur mobile comme sur votre ordinateur Windows ou Linux.
            </p>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 mt-0.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Sécurité prioritaire avant chaque geste (électricité, batterie Li-Ion, freinage, haute tension).</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Laptop className="w-4 h-4 mt-0.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>Connexion Google ou Apple suivie d’un verrouillage rapide par code PIN et biométrie locale.</span>
              </div>
            </div>
          </div>
        )}

        {/* Right / Mobile Interactive Auth Card */}
        <div
          className={`${
            isCompactMobile ? 'w-full' : 'lg:col-span-6'
          } bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 ${
            platform === 'ios' ? 'rounded-3xl' : platform === 'android' ? 'rounded-2xl' : 'rounded-2xl'
          } p-6 shadow-sm`}
        >
          {/* STEP 1 : Google / Apple Sign In */}
          {!existingUser && (
            <div className="space-y-6">
              <div className={platform === 'ios' ? 'text-center space-y-1.5' : 'space-y-1.5'}>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Étape 1 sur 2 · Connexion principale
                </p>
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Bienvenue sur Répare &amp; Moi
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Connectez-vous ou créez votre espace pour retrouver vos fiches, votre kit d’outils et votre carnet d’entretien.
                </p>
              </div>

              {!providerModal ? (
                <div className="space-y-3">
                  {/* Google Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setCustomName('');
                      setCustomEmail('');
                      setProviderModal('google');
                    }}
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-900 dark:text-white font-medium text-sm flex items-center justify-center gap-3 transition-colors"
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span>Continuer avec Google</span>
                  </button>

                  {/* Apple Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setCustomName('');
                      setCustomEmail('');
                      setProviderModal('apple');
                    }}
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-slate-950 hover:bg-slate-900 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 font-medium text-sm flex items-center justify-center gap-3 transition-colors"
                  >
                    <svg className="w-5 h-5 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                    </svg>
                    <span>Continuer avec Apple</span>
                  </button>

                  <p className="text-xs text-slate-500 dark:text-slate-400 text-center pt-2 leading-relaxed">
                    Après la connexion, vous configurerez un code PIN local et/ou la biométrie pour protéger l’accès sur cet appareil.
                  </p>
                </div>
              ) : (
                /* Provider Interactive Account Picker / Creation Sheet */
                <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setProviderModal(null)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white min-h-[36px]"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Retour</span>
                    </button>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {providerModal === 'google' ? 'Compte Google' : 'Identifiant Apple'}
                    </span>
                  </div>

                  {providerModal === 'google' && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Choisir un compte existant pour tester :
                      </p>
                      {DEMO_GOOGLE_ACCOUNTS.map((acc) => (
                        <button
                          key={acc.email}
                          type="button"
                          onClick={() => handleCompleteProviderSignIn('google', acc.name, acc.email)}
                          className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-3 text-left transition-colors min-h-[56px]"
                        >
                          <div className="w-9 h-9 rounded-full bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                            {acc.initials}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {acc.name}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{acc.email}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleCompleteProviderSignIn(providerModal, customName, customEmail);
                    }}
                    className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800"
                  >
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {providerModal === 'google'
                        ? 'Ou créer / utiliser une autre adresse :'
                        : 'Confirmer votre profil Apple :'}
                    </p>
                    <input
                      type="text"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="Votre prénom et nom (ex. Alex Martin)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    <input
                      type="email"
                      value={customEmail}
                      onChange={(e) => setCustomEmail(e.target.value)}
                      placeholder={
                        providerModal === 'google' ? 'adresse@gmail.com' : 'adresse@icloud.com'
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    {providerModal === 'apple' && (
                      <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer py-1">
                        <input
                          type="checkbox"
                          checked={hideAppleEmail}
                          onChange={(e) => setHideAppleEmail(e.target.checked)}
                          className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                        />
                        <span>Masquer mon adresse e-mail (Relais privé Apple)</span>
                      </label>
                    )}
                    <button
                      type="submit"
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors"
                    >
                      Valider et passer au code PIN
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* STEP 2A : Initial PIN & Biometric Setup */}
          {existingUser && !isConfigured && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Étape 2 sur 2 · Sécurisation locale
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {setupStage === 'enter'
                      ? 'Créez votre code PIN'
                      : 'Confirmez votre code PIN'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onSwitchAccount}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white whitespace-nowrap"
                >
                  Changer de compte
                </button>
              </div>

              {/* Connected Account Summary */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80">
                <div className="w-9 h-9 rounded-full bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                  {existingUser.avatarInitials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {existingUser.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {existingUser.provider === 'google' ? 'Google' : 'Apple'} · {existingUser.email}
                  </div>
                </div>
              </div>

              {/* PIN Length Selector */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Format du code :
                </span>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {([4, 6] as const).map((len) => (
                    <button
                      key={len}
                      type="button"
                      onClick={() => {
                        setPinLength(len);
                        setSetupPin('');
                        setConfirmPin('');
                        setSetupStage('enter');
                        setSetupError(null);
                      }}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                        pinLength === len
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {len} chiffres
                    </button>
                  ))}
                </div>
              </div>

              {/* PIN Dots */}
              <div className="flex items-center justify-center gap-3 py-2" aria-label="Saisie du code PIN">
                {Array.from({ length: pinLength }).map((_, idx) => {
                  const currentValue = setupStage === 'enter' ? setupPin : confirmPin;
                  const filled = idx < currentValue.length;
                  return (
                    <div
                      key={idx}
                      className={`w-4 h-4 rounded-full border-2 transition-all ${
                        filled
                          ? 'bg-emerald-700 border-emerald-700 dark:bg-emerald-500 dark:border-emerald-500 scale-110'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    />
                  );
                })}
              </div>

              {setupError && (
                <div className="flex items-center gap-2 text-xs text-rose-700 dark:text-rose-400 justify-center">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{setupError}</span>
                </div>
              )}

              {/* Biometric Option + Test right inside setup */}
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {platform === 'ios' ? (
                      <ScanFace className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <Fingerprint className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        Activer {bioLabel}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Repli immédiat sur le code PIN en cas d’échec
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enableBioOnSetup}
                    onClick={() => setEnableBioOnSetup((v) => !v)}
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                      enableBioOnSetup ? 'bg-emerald-700' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        enableBioOnSetup ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {enableBioOnSetup && (
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => triggerBioTestDuringSetup(false)}
                      className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      {bioTestResult === 'scanning'
                        ? 'Vérification en cours...'
                        : 'Tester la biométrie'}
                    </button>
                    {bioTestResult === 'ok' && (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Capteur validé
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Numeric Keypad */}
              <PinKeypad onDigit={handleSetupDigit} onBackspace={handleSetupBackspace} />
              <p className="text-[11px] text-center text-slate-400 dark:text-slate-500">
                Astuce Windows / Linux : vous pouvez aussi taper les chiffres au clavier.
              </p>
            </div>
          )}

          {/* STEP 2B : Quick Unlock Screen (Biometrics + immediate PIN fallback) */}
          {existingUser && isConfigured && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Déverrouillage rapide
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                    Bonjour {existingUser.name.split(' ')[0]}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onSwitchAccount}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white whitespace-nowrap"
                >
                  Autre compte
                </button>
              </div>

              {securityConfig.biometricEnabled && bioUnlockState !== 'failed_fallback' ? (
                <div className="py-4 space-y-5 text-center">
                  <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center">
                    {platform === 'ios' ? (
                      <ScanFace
                        className={`w-8 h-8 text-emerald-700 dark:text-emerald-400 ${
                          bioUnlockState === 'scanning' ? 'scale-110 transition-transform' : ''
                        }`}
                      />
                    ) : (
                      <Fingerprint
                        className={`w-8 h-8 text-emerald-700 dark:text-emerald-400 ${
                          bioUnlockState === 'scanning' ? 'scale-110 transition-transform' : ''
                        }`}
                      />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {bioUnlockState === 'scanning' ? 'Vérification biométrique...' : bioLabel}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Déverrouillez instantanément ou basculez sur votre code PIN.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      disabled={bioUnlockState === 'scanning'}
                      onClick={() => triggerBioUnlock(false)}
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                    >
                      {platform === 'ios'
                        ? 'Déverrouiller avec Face ID / Touch ID'
                        : platform === 'android'
                          ? 'Déverrouiller par empreinte'
                          : 'Simuler biométrie réussie'}
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={bioUnlockState === 'scanning'}
                        onClick={() => triggerBioUnlock(true)}
                        className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        Simuler un échec
                      </button>
                      <button
                        type="button"
                        onClick={() => setBioUnlockState('failed_fallback')}
                        className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-1.5"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Utiliser le PIN</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {unlockError && (
                    <div className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{unlockError}</span>
                    </div>
                  )}

                  <div className="text-center space-y-2">
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      Saisissez votre code PIN à {securityConfig.pinLength} chiffres
                    </p>
                    <div className="flex items-center justify-center gap-3 py-1">
                      {Array.from({ length: securityConfig.pinLength }).map((_, idx) => (
                        <div
                          key={idx}
                          className={`w-4 h-4 rounded-full border-2 transition-all ${
                            idx < unlockPin.length
                              ? 'bg-emerald-700 border-emerald-700 dark:bg-emerald-500 dark:border-emerald-500 scale-110'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <PinKeypad
                    onDigit={handleUnlockDigit}
                    onBackspace={() => {
                      setUnlockPin((p) => p.slice(0, -1));
                      setUnlockError(null);
                    }}
                  />

                  {securityConfig.biometricEnabled && (
                    <button
                      type="button"
                      onClick={() => {
                        setBioUnlockState('prompt');
                        setUnlockError(null);
                      }}
                      className="w-full py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline flex items-center justify-center gap-1.5"
                    >
                      <Fingerprint className="w-4 h-4" />
                      <span>Réessayer avec {bioLabel}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const PinKeypad: React.FC<{
  onDigit: (digit: string) => void;
  onBackspace: () => void;
}> = ({ onDigit, onBackspace }) => {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
  return (
    <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto">
      {keys.map((k, idx) => {
        if (k === '') {
          return <div key={`empty-${idx}`} aria-hidden="true" />;
        }
        if (k === 'del') {
          return (
            <button
              key="del"
              type="button"
              onClick={onBackspace}
              aria-label="Effacer le dernier chiffre"
              className="h-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 active:scale-95 transition-transform"
            >
              <Delete className="w-5 h-5" />
            </button>
          );
        }
        return (
          <button
            key={k}
            type="button"
            onClick={() => onDigit(k)}
            className="h-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 font-display text-lg font-semibold text-slate-900 dark:text-white tabular-nums active:scale-95 transition-transform"
          >
            {k}
          </button>
        );
      })}
    </div>
  );
};
