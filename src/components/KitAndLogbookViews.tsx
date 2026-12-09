import React, { useState } from 'react';
import {
  Wrench,
  Plus,
  CheckCircle2,
  Circle,
  Search,
  BookMarked,
  Trash2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { CategoryId, KitTool, LogbookEntry, PlatformView, TrackedAsset } from '../types';
import { REPAIR_CATEGORIES } from '../data/repairLibrary';

interface MonKitViewProps {
  platform: PlatformView;
  tools: KitTool[];
  onToggleTool: (id: string) => void;
  onAddTool: (name: string, category: KitTool['category']) => void;
}

const TOOL_CATEGORIES: KitTool['category'][] = [
  'Essentiels maison',
  'Informatique & Précision',
  'Auto & Moto',
  'Couture & Textile',
];

export const MonKitView: React.FC<MonKitViewProps> = ({
  platform,
  tools,
  onToggleTool,
  onAddTool,
}) => {
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState<KitTool['category'] | 'Tous'>('Tous');
  const [newToolName, setNewToolName] = useState('');
  const [newToolCat, setNewToolCat] = useState<KitTool['category']>('Essentiels maison');

  const isCompact = platform === 'ios' || platform === 'android';
  const ownedCount = tools.filter((t) => t.owned).length;

  const filteredTools = tools.filter((t) => {
    const matchesCat = activeCat === 'Tous' || t.category === activeCat;
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newToolName.trim()) return;
    onAddTool(newToolName.trim(), newToolCat);
    setNewToolName('');
  };

  return (
    <div className={`mx-auto w-full ${isCompact ? 'px-4 py-5 pb-24' : 'max-w-5xl px-6 py-8'} space-y-6`}>
      <header className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Mon kit d’outils
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Cochez ce que vous avez déjà chez vous pour savoir immédiatement si une réparation est prête à être lancée.
          </p>
        </div>
        <div className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
          {ownedCount} / {tools.length} outils disponibles
        </div>
      </header>

      {/* Search & Category Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un outil (ex. multimètre, Torx, clé 10 mm)..."
            className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['Tous', ...TOOL_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCat(cat)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeCat === cat
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Tools Checklist */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
        {filteredTools.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Aucun outil ne correspond à votre recherche.
          </div>
        ) : (
          filteredTools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => onToggleTool(tool.id)}
              className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors min-h-[56px]"
            >
              <div className="flex items-center gap-3 min-w-0">
                {tool.owned ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 shrink-0" />
                )}
                <div className="min-w-0">
                  <div
                    className={`text-sm font-medium truncate ${
                      tool.owned
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {tool.name}
                  </div>
                  <div className="text-xs text-slate-400 dark:text-slate-500">{tool.category}</div>
                </div>
              </div>
              <span
                className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                  tool.owned
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {tool.owned ? 'Possédé' : 'À prévoir'}
              </span>
            </button>
          ))
        )}
      </div>

      {/* Add Custom Tool */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <Wrench className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <span>Ajouter un outil personnel à mon kit</span>
        </div>
        <div className="grid sm:grid-cols-12 gap-2.5">
          <input
            type="text"
            value={newToolName}
            onChange={(e) => setNewToolName(e.target.value)}
            placeholder="Ex. : Fer à souder, démonte-pneus vélo, cric..."
            className="sm:col-span-6 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
          <select
            value={newToolCat}
            onChange={(e) => setNewToolCat(e.target.value as KitTool['category'])}
            className="sm:col-span-4 min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {TOOL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="sm:col-span-2 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter</span>
          </button>
        </div>
      </form>
    </div>
  );
};

interface CarnetSuiviViewProps {
  platform: PlatformView;
  assets: TrackedAsset[];
  onAddAsset: (asset: Omit<TrackedAsset, 'id' | 'entries'>) => void;
  onAddEntry: (assetId: string, entry: Omit<LogbookEntry, 'id'>) => void;
  onDeleteAsset: (assetId: string) => void;
}

export const CarnetSuiviView: React.FC<CarnetSuiviViewProps> = ({
  platform,
  assets,
  onAddAsset,
  onAddEntry,
  onDeleteAsset,
}) => {
  const [expandedAssetId, setExpandedAssetId] = useState<string | null>(assets[0]?.id ?? null);
  const [showNewAssetForm, setShowNewAssetForm] = useState(false);

  // New Asset Form
  const [assetName, setAssetName] = useState('');
  const [assetCategory, setAssetCategory] = useState<CategoryId>('ordinateurs');
  const [assetBrand, setAssetBrand] = useState('');
  const [assetRef, setAssetRef] = useState('');
  const [assetNotes, setAssetNotes] = useState('');

  // New Entry Form per asset
  const [addingEntryFor, setAddingEntryFor] = useState<string | null>(null);
  const [entryTitle, setEntryTitle] = useState('');
  const [entryAction, setEntryAction] = useState('');
  const [entryParts, setEntryParts] = useState('');
  const [entryCost, setEntryCost] = useState('0 €');
  const [entryStatus, setEntryStatus] = useState<LogbookEntry['status']>('Résolu');

  const isCompact = platform === 'ios' || platform === 'android';

  const handleCreateAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetName.trim()) return;
    onAddAsset({
      name: assetName.trim(),
      category: assetCategory,
      brandModel: assetBrand.trim() || 'Modèle non renseigné',
      referenceCode: assetRef.trim() || 'À compléter',
      notes: assetNotes.trim(),
    });
    setAssetName('');
    setAssetBrand('');
    setAssetRef('');
    setAssetNotes('');
    setShowNewAssetForm(false);
  };

  const handleCreateEntry = (e: React.FormEvent, assetId: string) => {
    e.preventDefault();
    if (!entryTitle.trim()) return;
    onAddEntry(assetId, {
      date: new Date().toISOString().slice(0, 10),
      title: entryTitle.trim(),
      action: entryAction.trim() || 'Contrôle et intervention enregistrés.',
      partReferencesUsed: entryParts.trim() || 'Aucune pièce remplacée',
      cost: entryCost.trim() || '0 €',
      status: entryStatus,
    });
    setEntryTitle('');
    setEntryAction('');
    setEntryParts('');
    setEntryCost('0 €');
    setAddingEntryFor(null);
  };

  return (
    <div className={`mx-auto w-full ${isCompact ? 'px-4 py-5 pb-24' : 'max-w-5xl px-6 py-8'} space-y-6`}>
      <header className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Carnet de suivi
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Gardez les références exactes et l’historique d’entretien de vos ordinateurs, véhicules et appareils.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewAssetForm((v) => !v)}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un objet / PC / véhicule</span>
        </button>
      </header>

      {/* New Asset Form */}
      {showNewAssetForm && (
        <form
          onSubmit={handleCreateAsset}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3"
        >
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Nouvel équipement à suivre
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
              placeholder="Nom familier (ex. : PC Fixe Salon, Clio, Lave-linge)"
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
            <select
              value={assetCategory}
              onChange={(e) => setAssetCategory(e.target.value as CategoryId)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            >
              {REPAIR_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={assetBrand}
              onChange={(e) => setAssetBrand(e.target.value)}
              placeholder="Marque & Modèle"
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={assetRef}
              onChange={(e) => setAssetRef(e.target.value)}
              placeholder="Références clés (RAM, SSD, Batterie, E-Nr, Huile...)"
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <textarea
            rows={2}
            value={assetNotes}
            onChange={(e) => setAssetNotes(e.target.value)}
            placeholder="Notes utiles (pression pneus, date de garantie, dernière vidange...)"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewAssetForm(false)}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold"
            >
              Enregistrer
            </button>
          </div>
        </form>
      )}

      {/* Assets List */}
      {assets.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
          <BookMarked className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Votre carnet est vide. Ajoutez votre premier ordinateur, véhicule ou appareil pour conserver ses références.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {assets.map((asset) => {
            const isOpen = expandedAssetId === asset.id;
            const catLabel =
              REPAIR_CATEGORIES.find((c) => c.id === asset.category)?.shortLabel || asset.category;
            return (
              <div
                key={asset.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setExpandedAssetId(isOpen ? null : asset.id)}
                    className="flex-1 text-left space-y-1 min-w-0"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{catLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{asset.brandModel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{asset.entries.length} intervention(s)</span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {asset.name}
                    </h2>
                    <p className="font-mono text-xs text-slate-600 dark:text-slate-300 truncate">
                      {asset.referenceCode}
                    </p>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedAssetId(isOpen ? null : asset.id)}
                      aria-label={isOpen ? 'Replier' : 'Déplier'}
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAsset(asset.id)}
                      aria-label={`Supprimer ${asset.name}`}
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-4">
                    {asset.notes && (
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl">
                        {asset.notes}
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Historique des réparations &amp; entretiens
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          setAddingEntryFor(addingEntryFor === asset.id ? null : asset.id)
                        }
                        className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Ajouter une intervention</span>
                      </button>
                    </div>

                    {addingEntryFor === asset.id && (
                      <form
                        onSubmit={(e) => handleCreateEntry(e, asset.id)}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2.5"
                      >
                        <input
                          type="text"
                          required
                          value={entryTitle}
                          onChange={(e) => setEntryTitle(e.target.value)}
                          placeholder="Titre (ex. : Remplacement SSD NVMe 1 To)"
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs sm:text-sm"
                        />
                        <input
                          type="text"
                          value={entryAction}
                          onChange={(e) => setEntryAction(e.target.value)}
                          placeholder="Geste effectué"
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs sm:text-sm"
                        />
                        <div className="grid sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={entryParts}
                            onChange={(e) => setEntryParts(e.target.value)}
                            placeholder="Référence pièce utilisée"
                            className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                          />
                          <input
                            type="text"
                            value={entryCost}
                            onChange={(e) => setEntryCost(e.target.value)}
                            placeholder="Coût (ex. 59 €)"
                            className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                          />
                          <select
                            value={entryStatus}
                            onChange={(e) =>
                              setEntryStatus(e.target.value as LogbookEntry['status'])
                            }
                            className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                          >
                            <option value="Résolu">Résolu</option>
                            <option value="En cours">En cours</option>
                            <option value="Confié à un pro">Confié à un pro</option>
                          </select>
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setAddingEntryFor(null)}
                            className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300"
                          >
                            Annuler
                          </button>
                          <button
                            type="submit"
                            className="px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold"
                          >
                            Enregistrer
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {asset.entries.map((entry) => (
                        <div key={entry.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">
                              {entry.title}
                            </span>
                            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                              <span>{entry.date}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono">{entry.cost}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-emerald-700 dark:text-emerald-400">
                                {entry.status}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                            {entry.action}
                          </p>
                          <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                            Pièce / Référence : {entry.partReferencesUsed}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
