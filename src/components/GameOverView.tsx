import {PROMPT_COMPONENTS} from '../data/promptGameData';
import {CompletedRound, GameMode, PromptComponentId} from '../types/game';
import {UselessButton} from './UselessButton';

interface GameOverViewProps {
  history: CompletedRound[];
  mode: GameMode;
  onPlayAgain: () => void;
}

function getRankTitle(averageScore: number): string {
  if (averageScore >= 88) return 'Grand Prompt Architect';
  if (averageScore >= 72) return 'Useless Web Whisperer';
  if (averageScore >= 55) return 'Curated Wordsmith';
  return 'Button Enthusiast';
}

export function GameOverView({history, mode, onPlayAgain}: GameOverViewProps) {
  const totalScore = history.reduce((sum, item) => sum + item.evaluation.totalScore, 0);
  const maxPossible = history.length * 100;
  const averageScore = history.length > 0 ? Math.round(totalScore / history.length) : 0;
  const rank = getRankTitle(averageScore);

  const bestRound = history.reduce<CompletedRound | null>(
    (best, curr) =>
      !best || curr.evaluation.totalScore > best.evaluation.totalScore ? curr : best,
    null
  );

  const componentCounts: Record<PromptComponentId, number> = {
    persona: 0,
    task: 0,
    context: 0,
    tone: 0,
    constraints: 0,
    format: 0,
  };

  history.forEach((round) => {
    (Object.keys(componentCounts) as PromptComponentId[]).forEach((compId) => {
      if (round.evaluation.matches[compId]?.detected) {
        componentCounts[compId] += 1;
      }
    });
  });

  return (
    <section className="mx-auto w-full max-w-[960px] px-6 py-12">
      <div className="rounded-xl bg-white border border-[#E2E0D8] p-8 text-center">
        <p className="text-xs font-semibold text-rose-700">
          {mode === GameMode.RUN_5 ? '5-Round Run Complete' : 'Freeplay Session Complete'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-zinc-900 mt-2 text-balance">
          {rank}
        </h1>
        <p className="mt-3 font-mono text-2xl font-bold text-zinc-900 tabular-nums">
          {totalScore} <span className="text-base font-normal text-zinc-400">/ {maxPossible} pts</span>
        </p>
        <p className="mt-1 text-sm text-zinc-600 tabular-nums">
          Average {averageScore} pts across {history.length} round{history.length === 1 ? '' : 's'}
        </p>

        <div className="mt-7 flex justify-center">
          <UselessButton
            label="Play Again"
            onClick={onPlayAgain}
            size="hero"
            ariaLabel="Play Again"
          />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Component Mastery */}
        <div className="rounded-xl bg-white border border-[#E2E0D8] p-6">
          <h2 className="font-display text-lg font-bold text-zinc-900 mb-4">
            Prompt Component Mastery
          </h2>
          <div className="space-y-3.5">
            {PROMPT_COMPONENTS.map((comp) => {
              const count = componentCounts[comp.id];
              const pct = history.length > 0 ? Math.round((count / history.length) * 100) : 0;
              return (
                <div key={comp.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-zinc-800">{comp.name}</span>
                    <span className="font-mono text-zinc-500 tabular-nums">
                      {count}/{history.length} rounds
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-zinc-100 overflow-hidden">
                    <div className="h-full bg-zinc-900" style={{width: `${pct}%`}} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Best Round Highlight */}
        <div className="rounded-xl bg-white border border-[#E2E0D8] p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-zinc-900 mb-4">
              Round Log
            </h2>
            <div className="divide-y divide-zinc-100">
              {history.map((item) => (
                <div
                  key={`${item.roundNumber}-${item.question.id}`}
                  className="py-2.5 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-zinc-900 truncate">
                      {item.roundNumber}. {item.question.headline}
                    </p>
                    <p className="text-xs text-zinc-500 font-mono truncate">
                      {item.question.uselessSiteTitle}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-zinc-900 tabular-nums shrink-0">
                    {item.evaluation.totalScore} pts
                  </span>
                </div>
              ))}
            </div>
          </div>

          {bestRound && (
            <div className="mt-5 pt-4 border-t border-zinc-100">
              <p className="text-xs font-semibold text-zinc-500">
                Top Scoring Prompt · {bestRound.evaluation.totalScore} pts
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-700 line-clamp-3">
                {bestRound.userPrompt}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
