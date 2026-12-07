import { Injectable, computed, signal } from '@angular/core';
import {
  AmbiguityAnalysis,
  ClarityStage,
  IntentOption,
  NavSection,
  OptimizationLedgerEntry,
  PresetPrompt,
  PromptSegment,
  RuleCatalogEntry,
  SessionTelemetry,
} from '../models/clarity.models';

interface PresetBlueprint {
  id: string;
  label: string;
  prompt: string;
  category: string;
  triggerPhrase: string;
  detectionRuleId: string;
  ambiguityReason: string;
  intents: Array<
    Omit<
      IntentOption,
      'verboseTokens' | 'optimizedTokens' | 'compressionEfficiencyPct' | 'bloatReductionPct'
    >
  >;
}

interface CustomRuleBlueprint {
  keywords: string[];
  ruleId: string;
  domain: string;
  reason: string;
  samplePrompt: string;
  intents: (
    prompt: string,
    trigger: string,
  ) => Array<
    Omit<
      IntentOption,
      'verboseTokens' | 'optimizedTokens' | 'compressionEfficiencyPct' | 'bloatReductionPct'
    >
  >;
}

const PRESET_BLUEPRINTS: PresetBlueprint[] = [
  {
    id: 'preset-colourful',
    label: 'Make it more colourful',
    prompt: 'Make it more colourful',
    category: 'UI & Visuals',
    triggerPhrase: 'colourful',
    detectionRuleId: 'CLR-VIS-01',
    ambiguityReason:
      "Subjective modifier ('colourful') spans accessibility, KPI contrast hierarchy, and multi-hue palette expansion — raw prompts average 1–2 failed drafts.",
    intents: [
      {
        id: 'colourful-accessibility',
        title: 'Accessibility',
        categoryTag: 'WCAG / CVD Safe',
        description:
          'Ensure the palette is colorblind-friendly across deuteranopia, protanopia, and tritanopia.',
        recommended: true,
        verboseHumanPrompt:
          'Ensure the colour palette is colour blind friendly for all different forms',
        optimizedPrompt: 'Apply Okabe-Ito colorblind-safe palette; max 5 high-contrast hues.',
        estimatedRegenTokensSaved: 1450,
        wastedCyclesAvoided: 1,
        precisionScore: 100,
        appliedRule: 'Okabe-Ito 8-color CVD standard + 5-hue ceiling',
      },
      {
        id: 'colourful-hierarchy',
        title: 'Data Hierarchy',
        categoryTag: 'Focal Contrast',
        description:
          'Apply high-contrast vibrant accents only to key KPIs while muting secondary data.',
        recommended: false,
        verboseHumanPrompt:
          'Could you make the interface more colourful by adding bright highlight accents only to key KPIs while keeping secondary data muted?',
        optimizedPrompt:
          'Mute baseline UI to #64748B; reserve #6366F1 & #10B981 strictly for KPI deltas.',
        estimatedRegenTokensSaved: 1620,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: '60-30-10 semantic contrast with muted slate baseline',
      },
      {
        id: 'colourful-vibrancy',
        title: 'Brand Vibrancy',
        categoryTag: 'Multi-Hue Ramp',
        description: 'Use a rich, multi-hue categorical palette for visual variety.',
        recommended: false,
        verboseHumanPrompt:
          'I want the visual design to feel much more colourful using a rich, multi-hue categorical palette for clear visual variety.',
        optimizedPrompt:
          'Assign 6-step categorical palette (WCAG AA >=4.5:1) across distinct series.',
        estimatedRegenTokensSaved: 1340,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Bounded multi-hue categorical scale with AA contrast floor',
      },
    ],
  },
  {
    id: 'preset-report',
    label: 'Make the quarterly report look better',
    prompt: 'Make the quarterly report look better',
    category: 'Executive Docs',
    triggerPhrase: 'look better',
    detectionRuleId: 'CLR-DOC-04',
    ambiguityReason:
      "Generic quality directive ('look better') omits audience, density, and structure — typically triggering 2–3 full document rewrites.",
    intents: [
      {
        id: 'report-executive',
        title: 'Executive Scannability',
        categoryTag: 'C-Suite Brief',
        description:
          'Restructure into a 60-second leadership brief with top-line KPIs, risk callouts, and bulleted takeaways.',
        recommended: true,
        verboseHumanPrompt:
          'Please rewrite and reorganize the quarterly report so executives can scan top-line KPIs, key risks, and concise takeaways in under a minute.',
        optimizedPrompt:
          'Format Q-report: 3-bullet TL;DR, KPI delta table, Top-3 Risks. Max 250 words.',
        estimatedRegenTokensSaved: 2180,
        wastedCyclesAvoided: 3,
        precisionScore: 100,
        appliedRule: 'BLUF executive brief + strict 250-word budget',
      },
      {
        id: 'report-typography',
        title: 'Visual Hierarchy & Typography',
        categoryTag: 'Editorial Polish',
        description:
          'Standardize heading scale, tabular numeric alignment, and whitespace pacing for publication polish.',
        recommended: false,
        verboseHumanPrompt:
          'Improve the visual hierarchy and typography of the quarterly report by fixing heading sizes, aligning table numbers cleanly, and pacing section spacing.',
        optimizedPrompt:
          'Apply 1.25 type scale, tabular-nums on financial columns, 24px section rhythm.',
        estimatedRegenTokensSaved: 1540,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Modular typographic grid & tabular financial alignment',
      },
      {
        id: 'report-density',
        title: 'Data Density & Charts',
        categoryTag: 'QoQ / YoY Tables',
        description:
          'Convert dense prose paragraphs into comparative QoQ/YoY tables with concise variance annotations.',
        recommended: false,
        verboseHumanPrompt:
          'Make the quarterly report look better by converting long prose paragraphs of numbers into comparative quarter-over-quarter and year-over-year tables.',
        optimizedPrompt:
          'Convert metric prose to QoQ/YoY table + 1-line variance notes; drop filler.',
        estimatedRegenTokensSaved: 1890,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Prose-to-tabular compression + variance delta schema',
      },
    ],
  },
  {
    id: 'preset-optimize',
    label: 'Optimize this code',
    prompt: 'Optimize this code',
    category: 'Engineering',
    triggerPhrase: 'Optimize',
    detectionRuleId: 'CLR-ENG-02',
    ambiguityReason:
      "Unbounded engineering verb ('Optimize') conflicts across latency, heap allocations, and readability — often causing unsafe over-engineering.",
    intents: [
      {
        id: 'optimize-speed',
        title: 'Time Complexity & Hot Paths',
        categoryTag: 'Latency / Big-O',
        description:
          'Eliminate O(n²) loops, redundant lookups in tight loops, and unnecessary re-computations.',
        recommended: true,
        verboseHumanPrompt:
          'Please optimize this code specifically to improve runtime speed by replacing quadratic nested loops with indexed lookups without breaking the public API.',
        optimizedPrompt:
          'Target O(n) runtime: replace nested loops with Map lookups; preserve public API.',
        estimatedRegenTokensSaved: 1760,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Big-O hot-path reduction with API invariance guard',
      },
      {
        id: 'optimize-memory',
        title: 'Memory Footprint & Allocations',
        categoryTag: 'Heap / Zero-Copy',
        description:
          'Minimize heap churn, intermediate array copies, and retained closures for constrained runtimes.',
        recommended: false,
        verboseHumanPrompt:
          'Optimize this code to minimize memory usage by streaming data in place, avoiding intermediate array copies, and preventing retained heap closures.',
        optimizedPrompt:
          'Minimize heap churn: stream/in-place mutate buffers; drop intermediate copies.',
        estimatedRegenTokensSaved: 1680,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Zero-copy / bounded-heap allocation constraint',
      },
      {
        id: 'optimize-readability',
        title: 'Readability & Maintainability',
        categoryTag: 'Clean Architecture',
        description:
          'Flatten deep nesting with early returns, extract cohesive helpers, and tighten TypeScript types.',
        recommended: false,
        verboseHumanPrompt:
          'Refactor and optimize this code for long-term readability using guard-clause early returns, single-purpose helper functions, and strict typing.',
        optimizedPrompt:
          'Refactor for clarity: early returns, single-purpose helpers, strict types; same behavior.',
        estimatedRegenTokensSaved: 1390,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Cyclomatic complexity cap + behavioral equivalence lock',
      },
    ],
  },
];

const CUSTOM_RULES: CustomRuleBlueprint[] = [
  {
    keywords: ['colourful', 'colorful', 'color', 'colour', 'palette', 'theme'],
    ruleId: 'CLR-VIS-02',
    domain: 'Visual & Color Systems',
    reason:
      'Color directives without contrast ratios, hue caps, or accessibility targets produce inconsistent palettes.',
    samplePrompt: 'Give the dashboard a more colorful theme',
    intents: (prompt, trigger) => [
      {
        id: 'custom-color-a11y',
        title: 'Accessibility-First Contrast',
        categoryTag: 'WCAG AA / CVD',
        description: `Resolve "${trigger}" using a colorblind-safe palette with guaranteed text contrast.`,
        recommended: true,
        verboseHumanPrompt: `Update the prompt "${prompt}" to strictly apply an accessible, colorblind-safe palette with WCAG AA contrast ratios across all UI elements.`,
        optimizedPrompt: `Apply Okabe-Ito CVD-safe palette; enforce >=4.5:1 contrast for "${prompt}".`,
        estimatedRegenTokensSaved: 1450,
        wastedCyclesAvoided: 1,
        precisionScore: 100,
        appliedRule: 'WCAG AA contrast + CVD-safe hue constraint',
      },
      {
        id: 'custom-color-semantic',
        title: 'Semantic Token Accents',
        categoryTag: 'State Encoding',
        description: 'Map hues strictly to semantic states (focus, success, warning) on a neutral base.',
        recommended: false,
        verboseHumanPrompt: `Clarify "${prompt}" so colors are only applied semantically for interactive focus, success, and warning states on a neutral surface.`,
        optimizedPrompt:
          'Keep neutral base; map primary=focus, success=savings, warning=ambiguity.',
        estimatedRegenTokensSaved: 1380,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Semantic role binding over decorative coloring',
      },
      {
        id: 'custom-color-brand',
        title: 'Controlled Brand Ramp',
        categoryTag: '3-Hue Limit',
        description: 'Expand visual energy while capping primary, secondary, and surface tints to 3 hues.',
        recommended: false,
        verboseHumanPrompt: `Refine "${prompt}" by introducing a cohesive 3-hue brand color ramp without overwhelming the primary content readability.`,
        optimizedPrompt:
          'Apply 3-hue brand ramp (primary/accent/tint); cap saturation <=70% on surfaces.',
        estimatedRegenTokensSaved: 1290,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: '3-hue saturation-capped visual hierarchy',
      },
    ],
  },
  {
    keywords: ['faster', 'speed', 'performance', 'slow', 'latency', 'optimize', 'optimise'],
    ruleId: 'CLR-ENG-05',
    domain: 'Engineering & Runtime',
    reason:
      'Performance words without a bottleneck target (CPU, I/O, render, or memory) cause speculative rewrites.',
    samplePrompt: 'Make this API endpoint faster',
    intents: (prompt, trigger) => [
      {
        id: 'custom-perf-latency',
        title: 'Critical-Path Latency',
        categoryTag: 'Execution Speed',
        description: `Target "${trigger}" by cutting algorithmic complexity and blocking I/O on the hot path.`,
        recommended: true,
        verboseHumanPrompt: `Execute "${prompt}" by prioritizing critical-path latency reduction, eliminating redundant passes, and caching expensive lookups.`,
        optimizedPrompt:
          'Profile hot path: reduce to O(n), memoize pure lookups, batch async I/O.',
        estimatedRegenTokensSaved: 1720,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Hot-path algorithmic & I/O batching target',
      },
      {
        id: 'custom-perf-bundle',
        title: 'Payload & Render Budget',
        categoryTag: 'Frontend Perf',
        description: 'Reduce bundle weight, lazy-load secondary views, and prevent unnecessary re-renders.',
        recommended: false,
        verboseHumanPrompt: `Address "${prompt}" for frontend rendering by deferring non-critical modules and minimizing DOM reflows and re-renders.`,
        optimizedPrompt:
          'Cut render cost: lazy-load secondary chunks, signal/memoize derived state.',
        estimatedRegenTokensSaved: 1510,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Render-cycle & payload budget constraint',
      },
      {
        id: 'custom-perf-safe',
        title: 'Safe Refactor + Benchmark',
        categoryTag: 'Verified Gains',
        description: 'Preserve exact outputs and include measurable before/after complexity notes.',
        recommended: false,
        verboseHumanPrompt: `Perform "${prompt}" safely while keeping identical behavior and documenting measurable time and space complexity improvements.`,
        optimizedPrompt:
          'Preserve exact I/O behavior; optimize bottlenecks + state before/after Big-O.',
        estimatedRegenTokensSaved: 1410,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Behavioral invariance + Big-O verification',
      },
    ],
  },
  {
    keywords: ['better', 'nicer', 'good', 'improve', 'polish', 'clean', 'cleaner', 'modern', 'professional'],
    ruleId: 'CLR-QUA-03',
    domain: 'Editorial & Quality',
    reason:
      'Open-ended quality adjectives leave acceptance criteria undefined, forcing the LLM to guess tone, depth, and format.',
    samplePrompt: 'Make the onboarding copy cleaner',
    intents: (prompt, trigger) => [
      {
        id: 'custom-qual-concise',
        title: 'Concise & High-Signal',
        categoryTag: 'Zero Fluff',
        description: `Replace "${trigger}" with strict brevity, clear action items, and scannable structure.`,
        recommended: true,
        verboseHumanPrompt: `Improve "${prompt}" by making the output concise, direct, and easy to scan with clear headings and zero filler wording.`,
        optimizedPrompt: `Refine "${prompt}": cut filler 40%, lead with key takeaway, use bullet hierarchy.`,
        estimatedRegenTokensSaved: 1580,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Signal-to-noise compression + scannable hierarchy',
      },
      {
        id: 'custom-qual-rigor',
        title: 'Production Rigor & Edge Cases',
        categoryTag: 'Completeness',
        description: 'Prioritize edge-case handling, explicit assumptions, and verifiable precision.',
        recommended: false,
        verboseHumanPrompt: `Upgrade "${prompt}" to production quality by explicitly handling edge cases, validating inputs, and stating key constraints.`,
        optimizedPrompt: `Harden "${prompt}": cover edge cases, validate inputs, state constraints explicitly.`,
        estimatedRegenTokensSaved: 1640,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Edge-case completeness + explicit constraint header',
      },
      {
        id: 'custom-qual-exec',
        title: 'Executive Polish & Tone',
        categoryTag: 'Audience Fit',
        description: 'Standardize tone for decision-makers with crisp framing and quantified outcomes.',
        recommended: false,
        verboseHumanPrompt: `Polish "${prompt}" with an executive-ready, objective tone that highlights measurable impact and next steps.`,
        optimizedPrompt: `Rewrite "${prompt}" in objective exec tone: quantify impact + 3 next steps.`,
        estimatedRegenTokensSaved: 1420,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Decision-maker register + quantified outcome framing',
      },
    ],
  },
];

@Injectable({
  providedIn: 'root',
})
export class ClarityEngineService {
  readonly presets: readonly PresetPrompt[] = PRESET_BLUEPRINTS.map(
    ({ id, label, prompt, category }) => ({ id, label, prompt, category }),
  );

  readonly techTags: readonly string[] = [
    'Deterministic NLP',
    'Zero-LLM',
    'Token Compression',
    'Okabe-Ito',
  ];

  readonly ruleCatalog: readonly RuleCatalogEntry[] = [
    ...PRESET_BLUEPRINTS.map((preset) => ({
      ruleId: preset.detectionRuleId,
      domain: preset.category,
      triggers: [preset.triggerPhrase],
      summary: preset.ambiguityReason,
      samplePrompt: preset.prompt,
    })),
    ...CUSTOM_RULES.map((rule) => ({
      ruleId: rule.ruleId,
      domain: rule.domain,
      triggers: rule.keywords,
      summary: rule.reason,
      samplePrompt: rule.samplePrompt,
    })),
    {
      ruleId: 'CLR-GEN-00',
      domain: 'General Fallback Guard',
      triggers: ['<unconstrained directive>'],
      summary:
        'Catches prompts missing output schema, audience, or length ceiling and binds deterministic execution contracts.',
      samplePrompt: 'Summarize the architecture doc',
    },
  ];

  readonly activeNav = signal<NavSection>('sandbox');
  readonly promptInput = signal<string>(PRESET_BLUEPRINTS[0].prompt);
  readonly stage = signal<ClarityStage>('input');
  readonly currentAnalysis = signal<AmbiguityAnalysis | null>(null);
  readonly selectedIntentId = signal<string | null>(null);

  private analysisSequence = 0;
  private currentAnalysisId = 0;
  private readonly ledgerSignal = signal<OptimizationLedgerEntry[]>([]);

  readonly ledger = this.ledgerSignal.asReadonly();

  readonly selectedIntent = computed<IntentOption | null>(() => {
    const analysis = this.currentAnalysis();
    const intentId = this.selectedIntentId();
    if (!analysis || !intentId) {
      return null;
    }
    return analysis.intents.find((intent) => intent.id === intentId) ?? null;
  });

  readonly telemetry = computed<SessionTelemetry>(() => {
    const entries = this.ledgerSignal();
    if (entries.length === 0) {
      return {
        promptsOptimized: 0,
        totalRegenTokensSaved: 0,
        totalBloatTokensRemoved: 0,
        averageCompressionPct: 0,
        wastedCyclesAvoided: 0,
        estimatedCostSavedUsd: 0,
      };
    }

    const totalRegenTokensSaved = entries.reduce((sum, item) => sum + item.regenSaved, 0);
    const totalBloatTokensRemoved = entries.reduce((sum, item) => sum + item.bloatRemoved, 0);
    const averageCompressionPct = Number(
      (
        entries.reduce((sum, item) => sum + item.bloatReductionPct, 0) / entries.length
      ).toFixed(1),
    );
    const wastedCyclesAvoided = entries.reduce((sum, item) => sum + item.cyclesAvoided, 0);

    return {
      promptsOptimized: entries.length,
      totalRegenTokensSaved,
      totalBloatTokensRemoved,
      averageCompressionPct,
      wastedCyclesAvoided,
      estimatedCostSavedUsd: 0,
    };
  });

  constructor() {
    // Seed the live Bento sandbox with the default preset resolved to its recommended intent
    const initial = this.analyzePrompt(PRESET_BLUEPRINTS[0].prompt);
    const recommended = initial.intents.find((intent) => intent.recommended) ?? initial.intents[0];
    this.selectIntent(recommended.id);
  }

  setNav(section: NavSection): void {
    this.activeNav.set(section);
  }

  selectPreset(prompt: string): void {
    this.activeNav.set('sandbox');
    this.promptInput.set(prompt);
    this.analyzePrompt(prompt);
  }

  analyzePrompt(rawPrompt?: string): AmbiguityAnalysis {
    const normalized = (rawPrompt ?? this.promptInput()).trim() || PRESET_BLUEPRINTS[0].prompt;
    this.promptInput.set(normalized);

    const analysis = this.buildDeterministicAnalysis(normalized);
    this.analysisSequence += 1;
    this.currentAnalysisId = this.analysisSequence;

    this.currentAnalysis.set(analysis);
    this.selectedIntentId.set(null);
    this.stage.set('challenge');
    return analysis;
  }

  selectIntent(intentId: string): void {
    const analysis = this.currentAnalysis();
    if (!analysis) {
      return;
    }
    const chosen = analysis.intents.find((item) => item.id === intentId);
    if (!chosen) {
      return;
    }

    this.selectedIntentId.set(chosen.id);
    this.stage.set('output');

    const bloatRemoved = Math.max(0, chosen.verboseTokens - chosen.optimizedTokens);
    const entry: OptimizationLedgerEntry = {
      analysisId: this.currentAnalysisId,
      prompt: analysis.originalPrompt,
      triggerPhrase: analysis.triggerPhrase,
      ruleId: analysis.detectionRuleId,
      intentTitle: chosen.title,
      intentId: chosen.id,
      verboseTokens: chosen.verboseTokens,
      optimizedTokens: chosen.optimizedTokens,
      regenSaved: chosen.estimatedRegenTokensSaved,
      bloatRemoved,
      compressionPct: chosen.compressionEfficiencyPct,
      bloatReductionPct: chosen.bloatReductionPct,
      cyclesAvoided: chosen.wastedCyclesAvoided,
    };

    this.ledgerSignal.update((items) => {
      const existingIndex = items.findIndex((i) => i.analysisId === this.currentAnalysisId);
      if (existingIndex === -1) {
        return [...items, entry];
      }
      const next = [...items];
      next[existingIndex] = entry;
      return next;
    });
  }

  resetSandbox(): void {
    this.promptInput.set(PRESET_BLUEPRINTS[0].prompt);
    this.stage.set('input');
    this.currentAnalysis.set(null);
    this.selectedIntentId.set(null);
  }

  /**
   * Deterministic client-side subword token estimator.
   * Splits whitespace, hyphenated compounds, and long unhyphenated words (>= 8 letters).
   */
  estimateTokens(text: string): number {
    const words = text.trim().split(/\s+/).filter(Boolean);
    let total = 0;
    for (const word of words) {
      const parts = word.split('-').filter(Boolean);
      total += parts.length;
      if (!word.includes('-')) {
        const alpha = word.replace(/[^A-Za-z]/g, '');
        if (alpha.length >= 8) {
          total += 1;
        }
      }
    }
    return total;
  }

  private buildDeterministicAnalysis(prompt: string): AmbiguityAnalysis {
    const originalTokens = this.estimateTokens(prompt);
    const lower = prompt.toLowerCase();
    const matchedPreset = PRESET_BLUEPRINTS.find(
      (preset) => preset.prompt.toLowerCase() === lower,
    );

    if (matchedPreset) {
      const intents = matchedPreset.intents.map((intent) =>
        this.hydrateIntentMetrics(intent, originalTokens),
      );
      return {
        originalPrompt: prompt,
        originalTokens,
        triggerPhrase: matchedPreset.triggerPhrase,
        ambiguityReason: matchedPreset.ambiguityReason,
        detectionRuleId: matchedPreset.detectionRuleId,
        segments: this.highlightTrigger(prompt, matchedPreset.triggerPhrase),
        intents,
        isPreset: true,
      };
    }

    for (const rule of CUSTOM_RULES) {
      const matchedKeyword = rule.keywords.find((kw) =>
        new RegExp(`\\b${this.escapeRegex(kw)}\\b`, 'i').test(prompt),
      );
      if (matchedKeyword) {
        const actualMatch =
          prompt.match(new RegExp(`\\b${this.escapeRegex(matchedKeyword)}\\b`, 'i'))?.[0] ??
          matchedKeyword;
        const intents = rule
          .intents(prompt, actualMatch)
          .map((intent) => this.hydrateIntentMetrics(intent, originalTokens));

        return {
          originalPrompt: prompt,
          originalTokens,
          triggerPhrase: actualMatch,
          ambiguityReason: rule.reason,
          detectionRuleId: rule.ruleId,
          segments: this.highlightTrigger(prompt, actualMatch),
          intents,
          isPreset: false,
        };
      }
    }

    const fallbackTrigger = this.extractFallbackTrigger(prompt);
    const fallbackIntents = [
      {
        id: 'custom-general-constrained',
        title: 'Constraint-Bound Execution',
        categoryTag: 'Zero Guesswork',
        description:
          'Lock output format, length ceiling, and verifiable success criteria before generation.',
        recommended: true,
        verboseHumanPrompt: `Please complete "${prompt}" with clear structure, strict scope boundaries, concise formatting, and no speculative filler text.`,
        optimizedPrompt: `Execute "${prompt}": structured output, max 180 words, zero filler.`,
        estimatedRegenTokensSaved: 1480,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Format + token-ceiling pre-constraint',
      },
      {
        id: 'custom-general-checklist',
        title: 'Step-by-Step Actionable Spec',
        categoryTag: 'Checklist',
        description: 'Return numbered, immediately executable steps with explicit assumptions.',
        recommended: false,
        verboseHumanPrompt: `Carry out "${prompt}" as a prioritized, numbered action plan listing prerequisites, concrete steps, and validation checks.`,
        optimizedPrompt: `Output numbered steps for "${prompt}": prerequisites, actions, verification.`,
        estimatedRegenTokensSaved: 1320,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Ordered procedural schema',
      },
      {
        id: 'custom-general-comparison',
        title: 'Trade-off Matrix',
        categoryTag: 'Decision Ready',
        description: 'Compare 2–3 concrete options with pros, cons, and a clear recommendation.',
        recommended: false,
        verboseHumanPrompt: `Evaluate "${prompt}" by presenting a concise comparison of viable options with trade-offs and one clear recommended choice.`,
        optimizedPrompt: `Compare 3 options for "${prompt}": table (pros/cons/effort) + 1 recommendation.`,
        estimatedRegenTokensSaved: 1550,
        wastedCyclesAvoided: 2,
        precisionScore: 100,
        appliedRule: 'Bounded decision-matrix output contract',
      },
    ].map((intent) => this.hydrateIntentMetrics(intent, originalTokens));

    return {
      originalPrompt: prompt,
      originalTokens,
      triggerPhrase: fallbackTrigger,
      ambiguityReason:
        'Unconstrained directive lacks output schema, target audience, and length ceiling — high risk of multi-turn clarification.',
      detectionRuleId: 'CLR-GEN-00',
      segments: this.highlightTrigger(prompt, fallbackTrigger),
      intents: fallbackIntents,
      isPreset: false,
    };
  }

  private hydrateIntentMetrics(
    blueprint: Omit<
      IntentOption,
      'verboseTokens' | 'optimizedTokens' | 'compressionEfficiencyPct' | 'bloatReductionPct'
    >,
    originalTokens: number,
  ): IntentOption {
    const verboseTokens = this.estimateTokens(blueprint.verboseHumanPrompt);
    const optimizedTokens = this.estimateTokens(blueprint.optimizedPrompt);
    const compressionEfficiencyPct =
      verboseTokens > 0
        ? Number((((verboseTokens - optimizedTokens) / verboseTokens) * 100).toFixed(1))
        : 0;

    // Prompt Bloat Reduction measures single-shot Clarity output vs raw prompt + unclarified follow-up overhead
    const unoptimizedRoundtrip = verboseTokens + Math.max(0, originalTokens - 1);
    const bloatReductionPct =
      unoptimizedRoundtrip > 0
        ? Math.floor(((unoptimizedRoundtrip - optimizedTokens) / unoptimizedRoundtrip) * 100)
        : 0;

    return {
      ...blueprint,
      verboseTokens,
      optimizedTokens,
      compressionEfficiencyPct,
      bloatReductionPct,
    };
  }

  private highlightTrigger(prompt: string, triggerPhrase: string): PromptSegment[] {
    const regex = new RegExp(`(${this.escapeRegex(triggerPhrase)})`, 'i');
    const match = prompt.match(regex);
    if (!match || match.index === undefined) {
      return [{ text: prompt, isTrigger: false }];
    }

    const segments: PromptSegment[] = [];
    if (match.index > 0) {
      segments.push({ text: prompt.slice(0, match.index), isTrigger: false });
    }
    segments.push({
      text: prompt.slice(match.index, match.index + match[0].length),
      isTrigger: true,
    });
    const tailIndex = match.index + match[0].length;
    if (tailIndex < prompt.length) {
      segments.push({ text: prompt.slice(tailIndex), isTrigger: false });
    }
    return segments;
  }

  private extractFallbackTrigger(prompt: string): string {
    const words = prompt.trim().split(/\s+/);
    if (words.length <= 2) {
      return prompt.trim();
    }
    return words[0];
  }

  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
