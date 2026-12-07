export type ClarityStage = 'input' | 'challenge' | 'output';
export type NavSection = 'sandbox' | 'rules' | 'telemetry';

export interface PresetPrompt {
  id: string;
  label: string;
  prompt: string;
  category: string;
}

export interface IntentOption {
  id: string;
  title: string;
  categoryTag: string;
  description: string;
  recommended?: boolean;
  verboseHumanPrompt: string;
  verboseTokens: number;
  optimizedPrompt: string;
  optimizedTokens: number;
  estimatedRegenTokensSaved: number;
  compressionEfficiencyPct: number;
  bloatReductionPct: number;
  wastedCyclesAvoided: number;
  precisionScore: number;
  appliedRule: string;
}

export interface PromptSegment {
  text: string;
  isTrigger: boolean;
}

export interface AmbiguityAnalysis {
  originalPrompt: string;
  originalTokens: number;
  triggerPhrase: string;
  ambiguityReason: string;
  detectionRuleId: string;
  segments: PromptSegment[];
  intents: IntentOption[];
  isPreset: boolean;
}

export interface SessionTelemetry {
  promptsOptimized: number;
  totalRegenTokensSaved: number;
  totalBloatTokensRemoved: number;
  averageCompressionPct: number;
  wastedCyclesAvoided: number;
  estimatedCostSavedUsd: number;
}

export interface OptimizationLedgerEntry {
  analysisId: number;
  prompt: string;
  triggerPhrase: string;
  ruleId: string;
  intentTitle: string;
  intentId: string;
  verboseTokens: number;
  optimizedTokens: number;
  regenSaved: number;
  bloatRemoved: number;
  compressionPct: number;
  bloatReductionPct: number;
  cyclesAvoided: number;
}

export interface RuleCatalogEntry {
  ruleId: string;
  domain: string;
  triggers: string[];
  summary: string;
  samplePrompt: string;
}
