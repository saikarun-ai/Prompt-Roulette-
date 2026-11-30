export enum GameState {
  TITLE_MENU = 'TITLE_MENU',
  PLAYING = 'PLAYING',
  ROUND_SUMMARY = 'ROUND_SUMMARY',
  GAME_OVER = 'GAME_OVER',
}

export enum NavSection {
  ARENA = 'ARENA',
  COMPONENTS = 'COMPONENTS',
  DECK = 'DECK',
  RULES = 'RULES',
}

export enum GameMode {
  RUN_5 = 'RUN_5',
  ENDLESS = 'ENDLESS',
}

export type PromptComponentId =
  | 'persona'
  | 'task'
  | 'context'
  | 'tone'
  | 'constraints'
  | 'format';

export interface PromptComponentDef {
  id: PromptComponentId;
  name: string;
  shortLabel: string;
  questionPrompt: string;
  description: string;
  examples: string[];
  snippetTemplate: string;
  htmlElementTag: string;
}

export type QuestionCategory = string;

export type QuestionDifficulty = 'Easy' | 'Medium' | 'Hard';

export type DifficultyFilter = 'PROGRESSIVE' | QuestionDifficulty;

export interface QuestionHintGuide {
  blueprint: string;
  scaffoldPrompt: string;
}

export interface PromptQuestion {
  id: string;
  uselessSiteTitle: string;
  category: QuestionCategory;
  difficulty: QuestionDifficulty;
  headline: string;
  question: string;
  requiredComponents: PromptComponentId[];
  bonusComponents: PromptComponentId[];
  componentTips: Record<PromptComponentId, string>;
  hintGuide: QuestionHintGuide;
  examplePrompt: string;
  simulatedOutputTitle: string;
  simulatedOutputBody: string;
}

/**
 * Compact tuple stored in /public/data/student-prompts.json:
 * [promptNumber, categoryIndex, promptText, difficultyIndex (0=Easy, 1=Medium, 2=Hard)]
 */
export type CompactPromptItem = [string, number, string, 0 | 1 | 2];

export interface StudentPromptsDataset {
  total: number;
  categories: string[];
  difficultyCounts: Record<QuestionDifficulty, number>;
  items: CompactPromptItem[];
}

export interface ComponentMatchResult {
  id: PromptComponentId;
  detected: boolean;
  confidence: 'strong' | 'partial' | 'missing';
  matchedPhrase: string | null;
}

export interface RoundEvaluation {
  totalScore: number;
  requiredPoints: number;
  bonusPoints: number;
  craftPoints: number;
  requiredTotal: number;
  requiredMet: number;
  bonusMet: number;
  wordCount: number;
  matches: Record<PromptComponentId, ComponentMatchResult>;
  feedbackSummary: string;
  simulatedHeadline: string;
  simulatedLines: string[];
}

export interface CompletedRound {
  roundNumber: number;
  question: PromptQuestion;
  userPrompt: string;
  evaluation: RoundEvaluation;
}
