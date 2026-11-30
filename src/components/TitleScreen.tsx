import {PROMPT_COMPONENTS} from '../data/promptGameData';
import {DifficultyFilter, GameMode} from '../types/game';
import {UselessButton} from './UselessButton';

interface TitleScreenProps {
  mode: GameMode;
  onChangeMode: (mode: GameMode) => void;
  difficultyFilter: DifficultyFilter;
  onChangeDifficultyFilter: (filter: DifficultyFilter) => void;
  categories: string[];
  selectedCategory: string;
  onChangeSelectedCategory: (category: string) => void;
  totalPrompts: number;
  onStart: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const DIFFICULTY_OPTIONS: {id: DifficultyFilter; label: string}[] = [
  {id: 'PROGRESSIVE', label: 'Guided (Easy → Hard)'},
  {id: 'Easy', label: 'Easy'},
  {id: 'Medium', label: 'Medium'},
  {id: 'Hard', label: 'Hard'},
];

export function TitleScreen({
  mode,
  onChangeMode,
  difficultyFilter,
  onChangeDifficultyFilter,
  categories,
  selectedCategory,
  onChangeSelectedCategory,
  totalPrompts,
  onStart,
  soundEnabled,
  onToggleSound,
}: TitleScreenProps) {
  return (
    <section className="mx-auto flex w-full max-w-[1060px] flex-col items-center px-6 py-12 sm:py-16">
      {/* Classic Useless Web stacked center stage */}
      <div className="flex w-full max-w-[780px] flex-col items-center text-center">
        <p className="text-xs font-medium text-zinc-500 mb-5 tabular-nums">
          {totalPrompts.toLocaleString()} Student Challenges · {categories.length} Subjects · Easy, Medium & Hard · Solved With Hints
        </p>

        <h1 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[0.98] tracking-tight text-zinc-900 text-balance">
          TAKE ME TO A
          <span className="block text-rose-600 my-1">RANDOM PROMPT</span>
          CHALLENGE
        </h1>

        <p className="mt-5 max-w-[58ch] text-base sm:text-lg leading-relaxed text-zinc-600">
          Press the button to spin up a real-world prompt challenge with step-by-step hints—starting
          easy with 3 core blocks and leveling up through Medium and Hard.
        </p>

        {/* Giant Tactile Push Button */}
        <div className="mt-9 mb-6 flex flex-col items-center gap-4">
          <UselessButton label="Please" onClick={onStart} size="hero" ariaLabel="Start Random Prompt Game" />

          {/* Difficulty Selector */}
          <div className="flex flex-col items-center gap-2 pt-3">
            <div
              role="group"
              aria-label="Difficulty Level"
              className="inline-flex flex-wrap items-center justify-center gap-1 rounded-lg bg-[#EAE8DF] p-1 border border-[#DCD9CE]"
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeDifficultyFilter(opt.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                    difficultyFilter === opt.id
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-zinc-500">
              Easy: 3 required components · Medium: 4 required · Hard: 5 required
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <label className="sr-only" htmlFor="title-subject-select">
              Choose Subject
            </label>
            <select
              id="title-subject-select"
              value={selectedCategory}
              onChange={(e) => onChangeSelectedCategory(e.target.value)}
              className="px-3.5 py-2 text-xs font-semibold text-zinc-700 bg-white border border-[#DCD9CE] rounded-lg min-h-[40px] max-w-[230px] cursor-pointer focus:border-rose-600 focus:outline-none"
            >
              <option value="All">All Subjects ({categories.length})</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div
              role="group"
              aria-label="Game Mode"
              className="inline-flex items-center gap-1 rounded-lg bg-[#EAE8DF] p-1 border border-[#DCD9CE]"
            >
              <button
                type="button"
                onClick={() => onChangeMode(GameMode.RUN_5)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                  mode === GameMode.RUN_5
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                5-Round Run
              </button>
              <button
                type="button"
                onClick={() => onChangeMode(GameMode.ENDLESS)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                  mode === GameMode.ENDLESS
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Endless Freeplay
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              className="px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:text-zinc-900 bg-white border border-[#E2E0D8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              Sound: {soundEnabled ? 'On' : 'Off'}
            </button>
          </div>
        </div>
      </div>

      {/* Clean architectural strip introducing the 6 Prompt Components */}
      <div className="mt-8 w-full border-t border-[#E2E0D8] pt-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-xl font-bold text-zinc-900">
              Built With 6 Prompt Components
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Every random question pairs with live component hints on the page so you can learn and assemble prompts step by step.
            </p>
          </div>
          <span className="font-mono text-xs text-zinc-500 tabular-nums whitespace-nowrap shrink-0">
            01–06 Anatomy Blocks
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PROMPT_COMPONENTS.map((comp, idx) => (
            <div
              key={comp.id}
              className="rounded-xl bg-white border border-[#E2E0D8] p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 font-mono tabular-nums mb-2">
                  <span>0{idx + 1}. {comp.shortLabel}</span>
                  <span>&lt;{comp.htmlElementTag}&gt;</span>
                </div>
                <h3 className="font-display text-base font-bold text-zinc-900">
                  {comp.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                  {comp.description}
                </p>
              </div>
              <p className="mt-3 pt-3 border-t border-zinc-100 text-xs text-zinc-500">
                Asks: {comp.questionPrompt}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
