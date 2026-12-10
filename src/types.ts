export type PlatformView = 'desktop' | 'ios' | 'android';

export type AuthProvider = 'google' | 'apple';

export type BiometricMethod = 'faceid' | 'touchid' | 'fingerprint' | 'desktop_bio';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  provider: AuthProvider;
  avatarInitials: string;
  hideEmail?: boolean;
}

export interface LocalSecurityConfig {
  pin: string | null;
  pinLength: 4 | 6;
  biometricEnabled: boolean;
  biometricMethod: BiometricMethod;
}

export type CategoryId =
  | 'ordinateurs'
  | 'auto-moto'
  | 'maison'
  | 'electromenager'
  | 'vetements'
  | 'mobilite'
  | 'outils';

export interface RepairCategory {
  id: CategoryId;
  label: string;
  shortLabel: string;
  subtitle: string;
  examples: string[];
  accentColor: string;
  imageUrl?: string;
}

export type SafetyLevel = 'vert' | 'orange' | 'rouge';

export interface ClarifyingQuestion {
  id: string;
  question: string;
  suggestions: string[];
}

export interface ProbableCause {
  title: string;
  likelihood: 'Très probable' | 'Fréquente' | 'Possible';
  explanation: string;
}

export interface ToolRequirement {
  name: string;
  level: 'base' | 'courant' | 'avance';
  purpose: string;
  alternativeIfMissing: string;
  doNotImproviseNote: string;
}

export interface RepairStep {
  stepNumber: number;
  title: string;
  instruction: string;
  vigilance: string;
}

export interface DocumentationResource {
  title: string;
  summary: string;
  checkpoints: string[];
  precautions: string[];
  nominalValues: string[];
}

export interface PartReferenceResource {
  howToReadLabel: string;
  examples: {
    label: string;
    code: string;
    meaning: string;
  }[];
  compatibleStandards: string[];
  keyDimensions: string[];
}

export interface VideoTutorialItem {
  title: string;
  focus: string;
  duration: string;
  difficulty: 'Débutant' | 'Intermédiaire' | 'Avancé';
  searchQuery: string;
  keyTakeaway: string;
}

export interface WebSource {
  title: string;
  url: string;
  source: string;
  snippet: string;
}

export interface DiagnosticSheet {
  id: string;
  title: string;
  category: CategoryId;
  summary: string;
  createdAt: string;
  isFromAI?: boolean;
  // 1. Niveau de sécurité & urgence
  safetyLevel: SafetyLevel;
  safetyTitle: string;
  safetyAlert: string;
  // 2. Questions pour affiner
  needsClarification: boolean;
  clarifyingQuestions: ClarifyingQuestion[];
  // 3. Causes probables
  probableCauses: ProbableCause[];
  // 4. Outils & matériel nécessaires
  toolsNeeded: ToolRequirement[];
  // 5. Étapes pas à pas
  steps: RepairStep[];
  // 6. Documentation, références de pièces, sources web & tutoriels vidéo
  documentation: DocumentationResource;
  partReferences: PartReferenceResource;
  videoTutorials: VideoTutorialItem[];
  webSources?: WebSource[];
  // 7. Réparer soi-même ou confier à un pro
  diyVsPro: {
    verdict: 'soi-meme' | 'mitige' | 'pro';
    verdictLabel: string;
    repairVsReplace: string;
    costEstimate: string;
    whenToDelegate: string;
    recommendedProType: string;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface KitTool {
  id: string;
  name: string;
  category: 'Essentiels maison' | 'Informatique & Précision' | 'Auto & Moto' | 'Couture & Textile';
  owned: boolean;
  note?: string;
}

export interface LogbookEntry {
  id: string;
  date: string;
  title: string;
  action: string;
  partReferencesUsed: string;
  cost: string;
  status: 'Résolu' | 'En cours' | 'Confié à un pro';
}

export interface TrackedAsset {
  id: string;
  name: string;
  category: CategoryId;
  brandModel: string;
  referenceCode: string;
  notes: string;
  entries: LogbookEntry[];
}
