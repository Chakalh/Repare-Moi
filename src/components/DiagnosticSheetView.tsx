import React, { useState } from 'react';
import {
  ArrowLeft,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  Wrench,
  CheckCircle2,
  Circle,
  BookOpen,
  Tag,
  PlayCircle,
  MessageSquare,
  Send,
  BookmarkPlus,
  ExternalLink,
  Scale,
  Loader2,
  Check,
  Globe,
} from 'lucide-react';
import { ChatMessage, DiagnosticSheet, KitTool, PlatformView, WebSource } from '../types';

interface DiagnosticSheetViewProps {
  sheet: DiagnosticSheet;
  platform: PlatformView;
  kitTools: KitTool[];
  onBack: () => void;
  onRefineWithAnswers: (answers: Record<string, string>) => Promise<void>;
  isRefining: boolean;
  onSaveToLogbook: (sheet: DiagnosticSheet) => void;
  savedNotice: boolean;
}

type ResourceTab = 'documentation' | 'pieces' | 'videos' | 'web';

export const DiagnosticSheetView: React.FC<DiagnosticSheetViewProps> = ({
  sheet,
  platform,
  kitTools,
  onBack,
  onRefineWithAnswers,
  isRefining,
  onSaveToLogbook,
  savedNotice,
}) => {
  const [questionAnswers, setQuestionAnswers] = useState<Record<string, string>>({});
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [resourceTab, setResourceTab] = useState<ResourceTab>('documentation');
  const [webSources, setWebSources] = useState<WebSource[]>(sheet.webSources || []);
  const [webLoading, setWebLoading] = useState(false);
  const [webError, setWebError] = useState<string | null>(null);

  // Guided Conversation State
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-chat',
      role: 'assistant',
      text: `Je vous accompagne sur « ${sheet.title} ». Dites-moi ce que vous observez à une étape précise ou posez une question avant d’agir.`,
      timestamp: 'Maintenant',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const isCompact = platform === 'ios' || platform === 'android';

  const safetyMeta = {
    vert: {
      label: 'Niveau Vert · Intervention sûre avec précautions de base',
      container:
        'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-950 dark:text-emerald-100',
      icon: <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />,
    },
    orange: {
      label: 'Niveau Orange · Vigilance requise (courant, batterie, mécanique)',
      container:
        'bg-amber-50/90 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900 text-amber-950 dark:text-amber-100',
      icon: <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0" />,
    },
    rouge: {
      label: 'Niveau Rouge · Alerte sécurité — Ne pas improviser, confier à un pro',
      container:
        'bg-rose-50/90 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-950 dark:text-rose-100',
      icon: <ShieldAlert className="w-5 h-5 text-rose-700 dark:text-rose-400 shrink-0" />,
    },
  }[sheet.safetyLevel];

  const isToolOwned = (toolName: string) => {
    const normalized = toolName.toLowerCase();
    return kitTools.some(
      (kt) =>
        kt.owned &&
        (normalized.includes(kt.name.toLowerCase().split(' ')[0]) ||
          kt.name
            .toLowerCase()
            .split(/[\s,/()]+/)
            .filter((w) => w.length > 4)
            .some((word) => normalized.includes(word)))
    );
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || chatLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setChatInput('');
    setChatLoading(true);
    setChatError(null);

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          sheetContext: {
            title: sheet.title,
            safetyLevel: sheet.safetyLevel,
            safetyAlert: sheet.safetyAlert,
            summary: sheet.summary,
          },
          history: nextHistory,
        }),
      });
      const rawText = await resp.text();
      let data: { reply?: string; error?: string } = {};
      try {
        data = rawText ? (JSON.parse(rawText) as { reply?: string; error?: string }) : {};
      } catch {
        throw new Error(
          'Le service de discussion est momentanément indisponible. Réessayez dans quelques secondes.'
        );
      }
      if (!resp.ok) {
        throw new Error(data.error || 'Erreur lors de l’échange avec l’assistant.');
      }
      setChatMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'Je reste à votre écoute pour préciser cette étape.',
          timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: unknown) {
      setChatError(
        err instanceof Error ? err.message : 'Impossible de joindre l’assistant pour le moment.'
      );
    } finally {
      setChatLoading(false);
    }
  };

  const handleLoadWebSources = async () => {
    setWebLoading(true);
    setWebError(null);
    try {
      const resp = await fetch('/api/web-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: sheet.title,
          category: sheet.category,
        }),
      });
      const rawText = await resp.text();
      const data = rawText ? (JSON.parse(rawText) as { webSources?: WebSource[]; error?: string }) : {};
      if (!resp.ok) {
        throw new Error(data.error || 'Recherche web indisponible.');
      }
      setWebSources(data.webSources || []);
    } catch (err) {
      setWebError(err instanceof Error ? err.message : 'Erreur lors du recoupement web.');
    } finally {
      setWebLoading(false);
    }
  };

  const levelLabels = {
    base: 'Niveau Base',
    courant: 'Niveau Courant',
    avance: 'Niveau Avancé',
  };

  return (
    <div className={`mx-auto w-full ${isCompact ? 'px-4 py-4 pb-24' : 'max-w-5xl px-6 py-8'} space-y-6`}>
      {/* Sheet Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à l’accueil</span>
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setChatOpen((v) => !v)}
            className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquare className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>{chatOpen ? 'Masquer l’assistant' : 'Poser une question'}</span>
          </button>

          <button
            type="button"
            onClick={() => onSaveToLogbook(sheet)}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {savedNotice ? <Check className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
            <span>{savedNotice ? 'Ajouté au carnet' : 'Enregistrer au carnet'}</span>
          </button>
        </div>
      </div>

      {/* Sheet Title & Quiet Metadata */}
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>Fiche de diagnostic</span>
          <span aria-hidden="true">·</span>
          <span>{sheet.isFromAI ? 'Analyse personnalisée' : 'Guide vérifié'}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {new Date(sheet.createdAt).toLocaleDateString('fr-FR')}
          </span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-balance">
          {sheet.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          {sheet.summary}
        </p>
      </header>

      {/* Guided Interactive Conversation Drawer (if opened) */}
      {chatOpen && (
        <section
          aria-label="Conversation guidée avec l'assistant"
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Mode conversation guidée
              </h2>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Réponses adaptées à cette fiche
            </span>
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto app-scroll pr-1">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[11px] text-slate-400 mt-1 px-1 tabular-nums">
                  {msg.role === 'user' ? 'Vous' : 'Répare & Moi'} · {msg.timestamp}
                </span>
              </div>
            ))}
          </div>

          {chatError && (
            <p className="text-xs text-rose-700 dark:text-rose-400">{chatError}</p>
          )}

          <form onSubmit={handleSendChat} className="flex items-center gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ex. : Ma vis tourne dans le vide, que faire ?"
              className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {chatLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Envoyer</span>
            </button>
          </form>
        </section>
      )}

      {/* 1. Niveau de sécurité & urgence */}
      <section className={`rounded-2xl border p-4 sm:p-5 space-y-2 ${safetyMeta.container}`}>
        <div className="flex items-start gap-3">
          {safetyMeta.icon}
          <div className="space-y-1">
            <div className="text-xs font-semibold tracking-tight opacity-90">
              1. Niveau de sécurité &amp; urgence — {safetyMeta.label}
            </div>
            <h2 className="font-display text-lg font-bold">{sheet.safetyTitle}</h2>
            <p className="text-sm leading-relaxed opacity-95">{sheet.safetyAlert}</p>
          </div>
        </div>
      </section>

      {/* 2. Questions pour affiner */}
      {sheet.clarifyingQuestions && sheet.clarifyingQuestions.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
          <div className="flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-sky-700 dark:text-sky-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                2. Questions pour affiner le diagnostic
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Répondez rapidement ci-dessous si vous souhaitez ajuster ces pistes à votre modèle exact.
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-1">
            {sheet.clarifyingQuestions.map((q) => (
              <div
                key={q.id}
                className="pb-4 border-b border-slate-100 dark:border-slate-800 last:border-b-0 last:pb-0 space-y-2.5"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.question}</p>
                <div className="flex flex-wrap gap-2">
                  {q.suggestions.map((opt) => {
                    const selected = questionAnswers[q.question] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setQuestionAnswers((prev) => ({ ...prev, [q.question]: opt }))
                        }
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          selected
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={questionAnswers[q.question] || ''}
                  onChange={(e) =>
                    setQuestionAnswers((prev) => ({ ...prev, [q.question]: e.target.value }))
                  }
                  placeholder="Ou précisez avec vos mots..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              disabled={isRefining || Object.values(questionAnswers).every((v) => !v.trim())}
              onClick={() => onRefineWithAnswers(questionAnswers)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 disabled:opacity-45 text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              {isRefining && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isRefining ? 'Mise à jour...' : 'Affiner le diagnostic'}</span>
            </button>
          </div>
        </section>
      )}

      {/* 3. Causes probables */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          3. Causes probables (de la plus simple à la plus complexe)
        </h2>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {sheet.probableCauses.map((cause, idx) => (
            <div key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                  <span className="font-mono text-slate-400 mr-2 tabular-nums">
                    0{idx + 1}.
                  </span>
                  {cause.title}
                </h3>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {cause.likelihood}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pl-7">
                {cause.explanation}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Outils & matériel nécessaires (synchronisé avec Mon Kit) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Wrench className="w-5 h-5 text-slate-700 dark:text-slate-300" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              4. Outils &amp; matériel nécessaires
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Comparé automatiquement avec « Mon kit »
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {sheet.toolsNeeded.map((tool, idx) => {
            const owned = isToolOwned(tool.name);
            return (
              <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">
                    {tool.name}
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      {levelLabels[tool.level]}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                      ·
                    </span>
                    <span
                      className={
                        owned
                          ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                          : 'font-medium text-amber-700 dark:text-amber-400'
                      }
                    >
                      {owned ? 'Présent dans Mon kit' : 'Manquant dans Mon kit'}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{tool.purpose}</p>
                <div className="grid sm:grid-cols-2 gap-2.5 text-xs pt-1">
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Si l’outil manque :{' '}
                    </span>
                    {tool.alternativeIfMissing}
                  </div>
                  <div className="p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200">
                    <span className="font-semibold">Ne pas improviser : </span>
                    {tool.doNotImproviseNote}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Étapes pas à pas */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            5. Étapes pas à pas
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {Object.values(checkedSteps).filter(Boolean).length} / {sheet.steps.length} validées
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {sheet.steps.map((step) => {
            const done = Boolean(checkedSteps[step.stepNumber]);
            return (
              <div key={step.stepNumber} className="py-4 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() =>
                    setCheckedSteps((prev) => ({
                      ...prev,
                      [step.stepNumber]: !prev[step.stepNumber],
                    }))
                  }
                  className="w-full text-left flex items-start gap-3 group"
                >
                  <span className="mt-0.5 shrink-0">
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-slate-500" />
                    )}
                  </span>
                  <div className="space-y-1.5 flex-1">
                    <div
                      className={`font-display text-base font-semibold ${
                        done
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      <span className="font-mono text-xs mr-2 text-slate-400 tabular-nums">
                        {String(step.stepNumber).padStart(2, '0')}
                      </span>
                      {step.title}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {step.instruction}
                    </p>
                    <div className="text-xs text-amber-800 dark:text-amber-300 pt-1">
                      <span className="font-semibold">Point de vigilance : </span>
                      {step.vigilance}
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Documentation, références de pièces & tutoriels vidéo */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            6. Documentation, références de pièces &amp; tutoriels vidéo
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Repères techniques, lecture d’étiquettes et vidéos pour vérifier chaque geste.
          </p>
        </div>

        {/* Segmented Resource Switch */}
        <div
          role="tablist"
          aria-label="Ressources intégrées"
          className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800"
        >
          <button
            type="button"
            role="tab"
            aria-selected={resourceTab === 'documentation'}
            onClick={() => setResourceTab('documentation')}
            className={`flex-1 min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
              resourceTab === 'documentation'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Documentation</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={resourceTab === 'pieces'}
            onClick={() => setResourceTab('pieces')}
            className={`flex-1 min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
              resourceTab === 'pieces'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Tag className="w-4 h-4 shrink-0" />
            <span>Références pièces</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={resourceTab === 'videos'}
            onClick={() => setResourceTab('videos')}
            className={`flex-1 min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
              resourceTab === 'videos'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <PlayCircle className="w-4 h-4 shrink-0" />
            <span>Tutoriels vidéo</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={resourceTab === 'web'}
            onClick={() => {
              setResourceTab('web');
              if (webSources.length === 0 && !webLoading) {
                void handleLoadWebSources();
              }
            }}
            className={`flex-1 min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
              resourceTab === 'web'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Globe className="w-4 h-4 shrink-0" />
            <span>Sources Web ({webSources.length})</span>
          </button>
        </div>

        {/* Tab 1: Documentation */}
        {resourceTab === 'documentation' && (
          <div className="space-y-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {sheet.documentation.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                {sheet.documentation.summary}
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                  Points de contrôle
                </h4>
                <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                  {sheet.documentation.checkpoints.map((cp, i) => (
                    <li key={i}>{cp}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                  Précautions techniques &amp; ESD
                </h4>
                <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                  {sheet.documentation.precautions.map((pr, i) => (
                    <li key={i}>{pr}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5">
              <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                Valeurs &amp; repères usuels
              </h4>
              <ul className="space-y-1 font-mono text-xs text-slate-700 dark:text-slate-300">
                {sheet.documentation.nominalValues.map((val, i) => (
                  <li key={i}>{val}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Tab 2: Références de pièces */}
        {resourceTab === 'pieces' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <span className="font-semibold text-slate-900 dark:text-white">
                Comment lire l’étiquette exacte :{' '}
              </span>
              {sheet.partReferences.howToReadLabel}
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {sheet.partReferences.examples.map((ex, i) => (
                <div key={i} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {ex.label}
                    </span>
                    <code className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                      {ex.code}
                    </code>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {ex.meaning}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm">
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white mb-1.5">
                  Standards &amp; équivalents compatibles
                </h4>
                <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc pl-5">
                  {sheet.partReferences.compatibleStandards.map((std, i) => (
                    <li key={i}>{std}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white mb-1.5">
                  Dimensions &amp; repères clés
                </h4>
                <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc pl-5">
                  {sheet.partReferences.keyDimensions.map((dim, i) => (
                    <li key={i}>{dim}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Tutoriels vidéo */}
        {resourceTab === 'videos' && (
          <div className="space-y-3">
            {sheet.videoTutorials.map((vid, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{vid.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{vid.duration}</span>
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                    {vid.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {vid.focus} — <span className="font-medium">À retenir :</span> {vid.keyTakeaway}
                  </p>
                </div>

                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(vid.searchQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <PlayCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  <span>Voir le tutoriel</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                </a>
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: Sources Web recoupées */}
        {resourceTab === 'web' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Recoupement en direct sur iFixit, forums techniques StackExchange et Wikipédia.
              </p>
              <button
                type="button"
                onClick={handleLoadWebSources}
                disabled={webLoading}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                {webLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Recherche...</span>
                  </>
                ) : (
                  <>
                    <Globe className="w-3.5 h-3.5" />
                    <span>Actualiser le web</span>
                  </>
                )}
              </button>
            </div>

            {webError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200">
                {webError}
              </div>
            )}

            {webLoading && webSources.length === 0 ? (
              <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Recoupement des guides et forums en cours...</span>
              </div>
            ) : webSources.length === 0 ? (
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                Aucune source externe trouvée pour cet intitulé précis. Essayez d’actualiser ou utilisez l’onglet Tutoriels vidéo ci-contre.
              </div>
            ) : (
              <div className="space-y-2.5">
                {webSources.map((src, idx) => (
                  <a
                    key={idx}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-600/50 dark:hover:border-emerald-500/50 transition-colors space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                      <span>{src.source}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </div>
                    <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      {src.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {src.snippet}
                    </p>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 7. Réparer soi-même ou confier à un pro */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Scale className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              7. Réparer soi-même ou confier à un pro
            </h2>
            <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400 mt-0.5">
              {sheet.diyVsPro.verdictLabel}
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-sm">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Réparer vs Remplacer
            </div>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              {sheet.diyVsPro.repairVsReplace}
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Budget estimé
            </div>
            <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
              {sheet.diyVsPro.costEstimate}
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Quand déléguer ({sheet.diyVsPro.recommendedProType})
            </div>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              {sheet.diyVsPro.whenToDelegate}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
