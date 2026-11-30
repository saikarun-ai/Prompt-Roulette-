import {ArrowRight, Check, X} from 'lucide-react';
import {PROMPT_COMPONENT_MAP} from '../data/promptGameData';
import {GameMode, PromptQuestion, RoundEvaluation} from '../types/game';
import {UselessButton} from './UselessButton';

interface RoundSummaryViewProps {
  question: PromptQuestion;
  userPrompt: string;
  evaluation: RoundEvaluation;
  mode: GameMode;
  roundNumber: number;
  totalRounds: number;
  onNextRound: () => void;
  onFinishRun: () => void;
}

export function RoundSummaryView({
  question,
  userPrompt,
  evaluation,
  mode,
  roundNumber,
  totalRounds,
  onNextRound,
  onFinishRun,
}: RoundSummaryViewProps) {
  const isFinalStandardRound = mode === GameMode.RUN_5 && roundNumber >= totalRounds;

  return (
    <section className="mx-auto w-full max-w-[1060px] px-6 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E0D8] pb-4">
        <div className="flex items-center gap-3 text-sm text-zinc-600 tabular-nums">
          <span className="font-display font-bold text-zinc-900">
            Round {roundNumber} Complete
          </span>
          <span aria-hidden="true">·</span>
          <span>{question.uselessSiteTitle}</span>
        </div>

        <span className="font-mono text-sm font-semibold text-zinc-900 tabular-nums">
          +{evaluation.totalScore} / 100 pts
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Score Breakdown & Simulated Useless Web Preview */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="rounded-xl bg-white border border-[#E2E0D8] p-6 sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-rose-700">Round Score</p>
                <h1 className="font-display text-4xl font-extrabold text-zinc-900 tabular-nums mt-1">
                  {evaluation.totalScore}{' '}
                  <span className="text-lg font-semibold text-zinc-400">/ 100</span>
                </h1>
              </div>

              <div className="flex flex-wrap gap-5 text-xs text-zinc-600 tabular-nums">
                <div>
                  <span className="block text-zinc-400">Required</span>
                  <span className="font-mono font-semibold text-zinc-900">
                    {evaluation.requiredPoints}/60
                  </span>
                </div>
                <div>
                  <span className="block text-zinc-400">Bonus</span>
                  <span className="font-mono font-semibold text-zinc-900">
                    {evaluation.bonusPoints}/20
                  </span>
                </div>
                <div>
                  <span className="block text-zinc-400">Craft</span>
                  <span className="font-mono font-semibold text-zinc-900">
                    {evaluation.craftPoints}/20
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-zinc-700">
              {evaluation.feedbackSummary}
            </p>

            <div className="mt-5 pt-5 border-t border-zinc-100">
              <p className="text-xs font-semibold text-zinc-500 mb-2">
                Your Submitted Prompt ({evaluation.wordCount} words)
              </p>
              <p className="rounded-lg bg-[#FAF9F5] border border-[#E2E0D8] p-4 text-sm leading-relaxed text-zinc-800 whitespace-pre-wrap">
                {userPrompt}
              </p>
            </div>

            <div className="mt-4 pt-4 border-t border-zinc-100">
              <p className="text-xs font-semibold text-rose-700 mb-1.5">
                Solved Model Prompt Reference ({question.category} · {question.difficulty})
              </p>
              <p className="text-xs leading-relaxed text-zinc-600">
                {question.examplePrompt}
              </p>
            </div>
          </div>

          {/* Simulated Useless Web Output Preview */}
          <div className="rounded-xl bg-white border border-[#E2E0D8] overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-[#E2E0D8] bg-[#FAF9F5] px-5 py-3">
              <span className="font-mono text-xs text-zinc-600">
                Simulated Output · {question.uselessSiteTitle}
              </span>
              <span className="text-xs text-zinc-500">Component Preview</span>
            </div>
            <div className="p-6">
              <h2 className="font-display text-lg font-bold text-zinc-900">
                {evaluation.simulatedHeadline}
              </h2>
              <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-700">
                {evaluation.simulatedLines.map((line, i) => (
                  <p key={i} className={i > 0 ? 'text-xs text-zinc-500 pt-1' : ''}>
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Component Checklist & Next Round Action */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="rounded-xl bg-white border border-[#E2E0D8] p-6">
            <h2 className="font-display text-lg font-bold text-zinc-900 pb-3 border-b border-zinc-100">
              Component Audit
            </h2>

            <div className="mt-3 divide-y divide-zinc-100">
              {[...question.requiredComponents, ...question.bonusComponents].map((compId) => {
                const def = PROMPT_COMPONENT_MAP[compId];
                const match = evaluation.matches[compId];
                const isReq = question.requiredComponents.includes(compId);

                return (
                  <div key={compId} className="py-3 flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        {match.detected ? (
                          <Check className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                        ) : (
                          <X className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                        )}
                        <span className="text-sm font-semibold text-zinc-900">
                          {def.name}
                        </span>
                      </div>
                      <p className="pl-6 text-xs text-zinc-500 mt-0.5">
                        {isReq ? 'Required' : 'Bonus'} ·{' '}
                        {match.detected
                          ? match.matchedPhrase
                            ? `Matched "${match.matchedPhrase}"`
                            : 'Included'
                          : 'Not detected'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {isFinalStandardRound ? (
              <UselessButton
                label="View Final Score"
                onClick={onFinishRun}
                size="compact"
                ariaLabel="View final run scorecard"
              />
            ) : (
              <button
                type="button"
                onClick={onNextRound}
                className="useless-push-btn-sm font-display inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-base font-bold uppercase tracking-wide cursor-pointer min-h-[52px]"
              >
                <span>Next Random Prompt</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            {mode === GameMode.ENDLESS && (
              <button
                type="button"
                onClick={onFinishRun}
                className="px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:text-zinc-900 bg-white border border-[#E2E0D8] rounded-lg transition-colors cursor-pointer min-h-[42px]"
              >
                End Freeplay & View Summary
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
