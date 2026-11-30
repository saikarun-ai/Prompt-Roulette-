import {
  Check,
  Circle,
  Compass,
  Lightbulb,
  PenLine,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {PROMPT_COMPONENT_MAP} from '../data/promptGameData';
import {DifficultyFilter, GameMode, PromptComponentId, PromptQuestion} from '../types/game';
import {analyzePromptComponents, countWords} from '../utils/evaluator';
import {playComponentDing} from '../utils/sound';
import {UselessButton} from './UselessButton';

interface PlayArenaProps {
  question: PromptQuestion;
  promptText: string;
  onChangePrompt: (nextText: string) => void;
  onRerollQuestion: () => void;
  onSubmitPrompt: () => void;
  mode: GameMode;
  difficultyFilter: DifficultyFilter;
  onChangeDifficultyFilter: (filter: DifficultyFilter) => void;
  categories: string[];
  selectedCategory: string;
  onChangeSelectedCategory: (category: string) => void;
  roundNumber: number;
  totalRounds: number;
  totalScore: number;
  streak: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onEndRunEarly: () => void;
}

const ARENA_DIFFICULTY_OPTIONS: {id: DifficultyFilter; label: string}[] = [
  {id: 'PROGRESSIVE', label: 'Guided'},
  {id: 'Easy', label: 'Easy'},
  {id: 'Medium', label: 'Medium'},
  {id: 'Hard', label: 'Hard'},
];

export function PlayArena({
  question,
  promptText,
  onChangePrompt,
  onRerollQuestion,
  onSubmitPrompt,
  mode,
  difficultyFilter,
  onChangeDifficultyFilter,
  categories,
  selectedCategory,
  onChangeSelectedCategory,
  roundNumber,
  totalRounds,
  totalScore,
  streak,
  soundEnabled,
  onToggleSound,
  onEndRunEarly,
}: PlayArenaProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [hintStep, setHintStep] = useState<0 | 1 | 2 | 3>(0);

  const matches = useMemo(() => analyzePromptComponents(promptText), [promptText]);
  const words = useMemo(() => countWords(promptText), [promptText]);

  const orderedComponents: PromptComponentId[] = useMemo(
    () => [...question.requiredComponents, ...question.bonusComponents],
    [question]
  );

  const requiredDetectedCount = useMemo(
    () => question.requiredComponents.filter((id) => matches[id].detected).length,
    [question, matches]
  );

  const prevDetectedRef = useRef<number>(0);

  useEffect(() => {
    setHintStep(0);
    prevDetectedRef.current = 0;
  }, [question.id]);

  useEffect(() => {
    if (requiredDetectedCount > prevDetectedRef.current && promptText.trim().length > 0) {
      playComponentDing(soundEnabled);
    }
    prevDetectedRef.current = requiredDetectedCount;
  }, [requiredDetectedCount, promptText, soundEnabled]);

  const handleInsertSnippet = (compId: PromptComponentId) => {
    const def = PROMPT_COMPONENT_MAP[compId];
    const snippet = def.snippetTemplate;
    const el = textareaRef.current;

    if (!el) {
      const separator = promptText.trim().length > 0 && !promptText.endsWith(' ') ? ' ' : '';
      onChangePrompt(`${promptText}${separator}${snippet}`);
      return;
    }

    const start = el.selectionStart ?? promptText.length;
    const end = el.selectionEnd ?? promptText.length;
    const before = promptText.slice(0, start);
    const after = promptText.slice(end);
    const needsLeadingSpace = before.length > 0 && !/\s$/.test(before);
    const inserted = `${needsLeadingSpace ? ' ' : ''}${snippet}`;
    const updated = `${before}${inserted}${after}`;

    onChangePrompt(updated);

    requestAnimationFrame(() => {
      el.focus();
      const cursorPos = before.length + inserted.length;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const toggleHintStep = (step: 1 | 2 | 3) => {
    setHintStep((prev) => (prev === step ? 0 : step));
  };

  const applyDraftToEditor = (text: string) => {
    onChangePrompt(text);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const canSubmit = promptText.trim().length >= 8;
  const coveragePct = Math.round(
    (requiredDetectedCount / Math.max(question.requiredComponents.length, 1)) * 100
  );

  const difficultyToneClass =
    question.difficulty === 'Easy'
      ? 'text-emerald-700 font-semibold'
      : question.difficulty === 'Medium'
        ? 'text-amber-700 font-semibold'
        : 'text-rose-700 font-semibold';

  return (
    <section className="mx-auto w-full max-w-[1180px] px-6 py-8">
      {/* Unobtrusive Game HUD Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E0D8] pb-4">
        <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-700 tabular-nums">
          <span className="font-display font-bold text-zinc-900">
            {mode === GameMode.RUN_5 ? `Round ${roundNumber} of ${totalRounds}` : `Round ${roundNumber}`}
          </span>
          <span aria-hidden="true" className="text-zinc-400">·</span>
          <span>Score: {totalScore} pts</span>
          <span aria-hidden="true" className="text-zinc-400">·</span>
          <span>Streak: {streak}</span>
          <span aria-hidden="true" className="text-zinc-400">·</span>
          <span className="text-zinc-500">
            {mode === GameMode.RUN_5 ? '5-Round Run' : 'Endless Freeplay'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="sr-only" htmlFor="arena-subject-select">
            Filter subject
          </label>
          <select
            id="arena-subject-select"
            value={selectedCategory}
            onChange={(e) => onChangeSelectedCategory(e.target.value)}
            className="px-3 py-2 text-xs font-semibold text-zinc-700 bg-white border border-[#DCD9CE] rounded-lg min-h-[40px] max-w-[200px] cursor-pointer focus:border-rose-600 focus:outline-none"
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
            aria-label="Practice Difficulty"
            className="inline-flex items-center gap-1 rounded-lg bg-[#EAE8DF] p-1 border border-[#DCD9CE]"
          >
            {ARENA_DIFFICULTY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeDifficultyFilter(opt.id)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[32px] ${
                  difficultyFilter === opt.id
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            className="px-3 py-2 text-xs font-medium text-zinc-700 hover:text-zinc-900 bg-white border border-[#E2E0D8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            Sound: {soundEnabled ? 'On' : 'Off'}
          </button>
          {mode === GameMode.ENDLESS && roundNumber > 1 && (
            <button
              type="button"
              onClick={onEndRunEarly}
              className="px-3 py-2 text-xs font-medium text-zinc-700 hover:text-zinc-900 bg-white border border-[#E2E0D8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              Finish Run
            </button>
          )}
        </div>
      </div>

      {/* Main Two-Column Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Random Question + Guided Hints + Prompt Writing Studio */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Random Question Card (Useless Web Browser Window Style) */}
          <article className="rounded-xl bg-white border border-[#E2E0D8] overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E0D8] bg-[#FAF9F5] px-5 py-3">
              <span className="font-mono text-xs text-zinc-600 truncate max-w-[260px]">
                https://{question.uselessSiteTitle}
              </span>
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                <span>{question.category}</span>
                <span aria-hidden="true">·</span>
                <span className={difficultyToneClass}>{question.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{question.requiredComponents.length} Required</span>
              </div>
            </div>

            <div className="p-6 sm:p-7">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-rose-700 mb-1.5">
                    Random Prompt Challenge · {question.id.replace('csv-', '#')}
                  </p>
                  <h1 className="font-display text-2xl sm:text-[1.65rem] font-extrabold leading-tight text-zinc-900 text-balance">
                    {question.headline}
                  </h1>
                </div>
                <div className="shrink-0">
                  <UselessButton
                    label="Spin Another"
                    onClick={onRerollQuestion}
                    size="compact"
                    ariaLabel="Spin another random prompt question"
                  />
                </div>
              </div>

              <p className="mt-4 text-base sm:text-[1.0625rem] leading-relaxed text-zinc-800">
                {question.question}
              </p>

              {/* Step-by-Step Solve With Hints Bar */}
              <div className="mt-5 pt-4 border-t border-zinc-100">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-semibold text-zinc-700">
                    Solve With Step-by-Step Hints
                  </span>
                  <span className="text-xs text-zinc-500">
                    Click a hint level below whenever you need guidance
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleHintStep(1)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                      hintStep === 1
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-[#FAF9F5] text-zinc-700 border-[#DCD9CE] hover:text-zinc-900'
                    }`}
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hint 1 · Blueprint</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleHintStep(2)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                      hintStep === 2
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-[#FAF9F5] text-zinc-700 border-[#DCD9CE] hover:text-zinc-900'
                    }`}
                  >
                    <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hint 2 · Guided Scaffold</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleHintStep(3)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                      hintStep === 3
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-[#FAF9F5] text-zinc-700 border-[#DCD9CE] hover:text-zinc-900'
                    }`}
                  >
                    <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hint 3 · Solved Prompt</span>
                  </button>
                </div>

                {hintStep === 1 && (
                  <div className="mt-3 rounded-lg bg-[#F6F5F0] border border-[#E2E0D8] p-4 text-sm leading-relaxed text-zinc-700">
                    <p className="text-xs font-semibold text-zinc-500 mb-1">
                      Step 1 · Strategy Blueprint
                    </p>
                    <p>{question.hintGuide.blueprint}</p>
                  </div>
                )}

                {hintStep === 2 && (
                  <div className="mt-3 rounded-lg bg-[#F6F5F0] border border-[#E2E0D8] p-4 text-sm leading-relaxed text-zinc-700">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <p className="text-xs font-semibold text-zinc-500">
                        Step 2 · Fill-in-the-Blank Scaffold (replace [brackets] with your ideas)
                      </p>
                      <button
                        type="button"
                        onClick={() => applyDraftToEditor(question.hintGuide.scaffoldPrompt)}
                        className="px-2.5 py-1 text-xs font-semibold text-zinc-900 bg-white border border-[#DCD9CE] hover:bg-zinc-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Apply Scaffold
                      </button>
                    </div>
                    <p className="font-mono text-xs text-zinc-800 bg-white border border-[#E2E0D8] rounded-md p-3">
                      {question.hintGuide.scaffoldPrompt}
                    </p>
                  </div>
                )}

                {hintStep === 3 && (
                  <div className="mt-3 rounded-lg bg-[#F6F5F0] border border-[#E2E0D8] p-4 text-sm leading-relaxed text-zinc-700">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <p className="text-xs font-semibold text-rose-700">
                        Step 3 · Complete Solved Model Prompt
                      </p>
                      <button
                        type="button"
                        onClick={() => applyDraftToEditor(question.examplePrompt)}
                        className="px-2.5 py-1 text-xs font-semibold text-zinc-900 bg-white border border-[#DCD9CE] hover:bg-zinc-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Load Into Editor
                      </button>
                    </div>
                    <p className="text-zinc-800">{question.examplePrompt}</p>
                  </div>
                )}
              </div>
            </div>
          </article>

          {/* Prompt Composer */}
          <div className="rounded-xl bg-white border border-[#E2E0D8] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <label
                htmlFor="prompt-composer-textarea"
                className="font-display text-base font-bold text-zinc-900"
              >
                Your Prompt
              </label>

              <div className="flex items-center gap-3 text-xs text-zinc-500 font-mono tabular-nums">
                <span>{words} words</span>
                <span aria-hidden="true">·</span>
                <span>
                  {requiredDetectedCount}/{question.requiredComponents.length} required
                </span>
              </div>
            </div>

            {/* Live Coverage Progress Bar */}
            <div className="mb-4 h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
              <div
                className="h-full bg-rose-600 transition-all duration-200"
                style={{width: `${coveragePct}%`}}
              />
            </div>

            <textarea
              ref={textareaRef}
              id="prompt-composer-textarea"
              value={promptText}
              onChange={(e) => onChangePrompt(e.target.value)}
              rows={7}
              placeholder="Write your prompt here—or use the Hints above or click '+ Insert' on any component beside this box..."
              className="w-full rounded-lg border border-[#DCD9CE] bg-[#FAF9F5] px-4 py-3.5 text-base leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus:border-rose-600 focus:bg-white focus:outline-none transition-colors resize-y min-h-[180px]"
            />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangePrompt('')}
                  disabled={promptText.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:text-zinc-900 bg-[#F6F5F0] hover:bg-[#EAE8DF] border border-[#E2E0D8] rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[40px]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onSubmitPrompt}
                disabled={!canSubmit}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Submit Prompt</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Prompt Components Companion of this HTML Page */}
        <aside
          aria-label="Prompt Components Companion"
          className="lg:col-span-5 rounded-xl bg-white border border-[#E2E0D8] p-6"
        >
          <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-zinc-100">
            <div>
              <h2 className="font-display text-lg font-bold text-zinc-900">
                Prompt Components
              </h2>
              <p className="mt-0.5 text-xs text-zinc-600">
                Subject-tailored hints for each structural block. Live detection updates as you type.
              </p>
            </div>
            <span className="font-mono text-xs text-zinc-500 tabular-nums whitespace-nowrap shrink-0">
              {requiredDetectedCount}/{question.requiredComponents.length} Ready
            </span>
          </div>

          <div className="mt-4 divide-y divide-zinc-100">
            {orderedComponents.map((compId) => {
              const def = PROMPT_COMPONENT_MAP[compId];
              const isRequired = question.requiredComponents.includes(compId);
              const match = matches[compId];
              const tip = question.componentTips[compId];

              return (
                <div key={compId} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {match.detected ? (
                          <Check
                            className="h-4 w-4 text-emerald-700 shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="h-4 w-4 text-zinc-300 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <h3 className="font-display text-sm font-bold text-zinc-900">
                          {def.name}
                        </h3>
                        <span className="font-mono text-[11px] text-zinc-400">
                          &lt;{def.htmlElementTag}&gt;
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-1.5 pl-6 text-xs">
                        <span
                          className={
                            isRequired
                              ? 'font-semibold text-zinc-800'
                              : 'font-medium text-zinc-500'
                          }
                        >
                          {isRequired ? 'Required' : 'Bonus'}
                        </span>
                        <span aria-hidden="true" className="text-zinc-400">·</span>
                        <span
                          className={
                            match.detected
                              ? 'font-semibold text-emerald-700'
                              : isRequired
                                ? 'text-rose-700 font-medium'
                                : 'text-zinc-500'
                          }
                        >
                          {match.detected
                            ? match.confidence === 'strong'
                              ? 'Detected'
                              : 'Partial match'
                            : isRequired
                              ? 'Needed'
                              : 'Optional'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleInsertSnippet(compId)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:text-zinc-900 bg-[#F6F5F0] hover:bg-[#EAE8DF] border border-[#E2E0D8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Insert</span>
                    </button>
                  </div>

                  <p className="mt-2 pl-6 text-xs leading-relaxed text-zinc-600">{tip}</p>

                  {match.detected && match.matchedPhrase && (
                    <p className="mt-1.5 pl-6 font-mono text-[11px] text-emerald-800 truncate">
                      Matched: &ldquo;{match.matchedPhrase}&rdquo;
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </section>
  );
}
