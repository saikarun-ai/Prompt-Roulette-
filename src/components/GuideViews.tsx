import {ArrowLeft, ChevronLeft, ChevronRight, Play, Search} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {PROMPT_COMPONENTS} from '../data/promptGameData';
import {
  CompactPromptItem,
  PromptQuestion,
  QuestionDifficulty,
} from '../types/game';
import {hydratePromptItem} from '../utils/promptHydrator';

const DIFFICULTIES: ('All' | QuestionDifficulty)[] = ['All', 'Easy', 'Medium', 'Hard'];
const DIFFICULTY_LABELS: QuestionDifficulty[] = ['Easy', 'Medium', 'Hard'];
const PAGE_SIZE = 24;

export function ComponentsGuideView({onBackToArena}: {onBackToArena: () => void}) {
  return (
    <section className="mx-auto w-full max-w-[1060px] px-6 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E0D8] pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900">
            Prompt Components Field Guide
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            The 6 structural HTML blocks that accompany every random prompt challenge.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToArena}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-800 bg-white border border-[#E2E0D8] hover:bg-zinc-50 rounded-lg transition-colors cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Arena</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PROMPT_COMPONENTS.map((comp, idx) => (
          <article
            key={comp.id}
            className="rounded-xl bg-white border border-[#E2E0D8] p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-3 font-mono text-xs text-zinc-500 mb-2">
                <span>0{idx + 1}. {comp.shortLabel}</span>
                <span>&lt;{comp.htmlElementTag}&gt;</span>
              </div>
              <h2 className="font-display text-xl font-bold text-zinc-900">
                {comp.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                {comp.description}
              </p>

              <div className="mt-4 pt-4 border-t border-zinc-100">
                <p className="text-xs font-semibold text-zinc-500 mb-1.5">Examples</p>
                <ul className="space-y-1 text-xs text-zinc-700">
                  {comp.examples.map((ex, i) => (
                    <li key={i}>&bull; {ex}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 rounded-lg bg-[#FAF9F5] border border-[#E2E0D8] px-3.5 py-2.5">
              <span className="block text-[11px] font-semibold text-zinc-500">
                Starter Snippet
              </span>
              <code className="font-mono text-xs text-zinc-800">{comp.snippetTemplate}</code>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function QuestionDeckView({
  compactItems,
  categories,
  difficultyCounts,
  isLoadingDataset,
  onSelectQuestion,
  onBackToArena,
}: {
  compactItems: CompactPromptItem[];
  categories: string[];
  difficultyCounts: Record<QuestionDifficulty, number>;
  isLoadingDataset: boolean;
  onSelectQuestion: (q: PromptQuestion) => void;
  onBackToArena: () => void;
}) {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | QuestionDifficulty>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [page, setPage] = useState<number>(1);

  const selectedCategoryIdx = useMemo(
    () => (categoryFilter === 'All' ? -1 : categories.indexOf(categoryFilter)),
    [categories, categoryFilter]
  );

  const filteredCompact = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return compactItems.filter((item) => {
      if (selectedCategoryIdx !== -1 && item[1] !== selectedCategoryIdx) return false;
      const diff = DIFFICULTY_LABELS[item[3]];
      if (difficultyFilter !== 'All' && diff !== difficultyFilter) return false;
      if (q) {
        const catName = categories[item[1]]?.toLowerCase() || '';
        if (!item[2].toLowerCase().includes(q) && !catName.includes(q) && !item[0].includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [categories, compactItems, difficultyFilter, searchQuery, selectedCategoryIdx]);

  useEffect(() => {
    setPage(1);
  }, [categoryFilter, difficultyFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredCompact.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pageQuestions = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredCompact
      .slice(start, start + PAGE_SIZE)
      .map((item) => hydratePromptItem(item, categories));
  }, [categories, filteredCompact, safePage]);

  return (
    <section className="mx-auto w-full max-w-[1180px] px-6 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E0D8] pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900">
            Student Prompt Deck
          </h1>
          <p className="mt-1 text-sm text-zinc-600 tabular-nums">
            {isLoadingDataset
              ? 'Loading student prompt library...'
              : `${compactItems.length.toLocaleString()} prompts across ${categories.length} subjects · Easy (${difficultyCounts.Easy.toLocaleString()}), Medium (${difficultyCounts.Medium.toLocaleString()}), Hard (${difficultyCounts.Hard.toLocaleString()})`}
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToArena}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-800 bg-white border border-[#E2E0D8] hover:bg-zinc-50 rounded-lg transition-colors cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Arena</span>
        </button>
      </div>

      {/* Search, Difficulty & Subject Filters */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Filter by Difficulty"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EAE8DF] p-1 border border-[#DCD9CE]"
          >
            {DIFFICULTIES.map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficultyFilter(diff)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                  difficultyFilter === diff
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {diff === 'All' ? 'All Levels' : diff}
              </button>
            ))}
          </div>

          <label className="sr-only" htmlFor="deck-subject-select">
            Filter by Subject
          </label>
          <select
            id="deck-subject-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3.5 py-2 text-xs font-semibold text-zinc-700 bg-white border border-[#DCD9CE] rounded-lg min-h-[42px] max-w-[260px] cursor-pointer focus:border-rose-600 focus:outline-none"
          >
            <option value="All">All Subjects ({categories.length})</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="relative flex-1 min-w-[240px] max-w-[340px]">
          <Search
            className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topic, keyword, or #..."
            aria-label="Search prompts"
            className="w-full rounded-lg border border-[#DCD9CE] bg-white pl-9 pr-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-rose-600 focus:outline-none min-h-[42px]"
          />
        </div>
      </div>

      {/* Results summary & Pagination Top */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 tabular-nums">
        <span>
          Showing {filteredCompact.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
          {Math.min(safePage * PAGE_SIZE, filteredCompact.length)} of{' '}
          {filteredCompact.length.toLocaleString()} matching prompts
        </span>
        {totalPages > 1 && (
          <span>
            Page {safePage} of {totalPages.toLocaleString()}
          </span>
        )}
      </div>

      {pageQuestions.length === 0 ? (
        <div className="rounded-xl bg-white border border-[#E2E0D8] p-10 text-center">
          <p className="font-display text-lg font-bold text-zinc-900">
            No prompts match that filter
          </p>
          <p className="mt-1 text-sm text-zinc-600">
            Try clearing your search keyword or switching back to All Subjects.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('All');
              setDifficultyFilter('All');
              setSearchQuery('');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {pageQuestions.map((q) => {
            const diffColor =
              q.difficulty === 'Easy'
                ? 'text-emerald-700 font-semibold'
                : q.difficulty === 'Medium'
                  ? 'text-amber-700 font-semibold'
                  : 'text-rose-700 font-semibold';

            return (
              <article
                key={q.id}
                className="rounded-xl bg-white border border-[#E2E0D8] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 mb-2">
                    <span className="font-mono truncate">{q.category}</span>
                    <span className={`shrink-0 ${diffColor}`}>{q.difficulty}</span>
                  </div>
                  <h2 className="font-display text-base font-bold text-zinc-900">
                    {q.headline}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-600">{q.question}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-zinc-500 tabular-nums">
                    {q.id.replace('csv-', '#')} · {q.requiredComponents.length} req · 3 hints
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectQuestion(q)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px]"
                  >
                    <Play className="h-3 w-3" aria-hidden="true" />
                    <span>Play</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-zinc-800 bg-white border border-[#E2E0D8] hover:bg-zinc-50 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[40px]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <span className="font-mono text-xs text-zinc-600 tabular-nums px-2">
            {safePage} / {totalPages.toLocaleString()}
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-zinc-800 bg-white border border-[#E2E0D8] hover:bg-zinc-50 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[40px]"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}

export function RulesView({onBackToArena}: {onBackToArena: () => void}) {
  return (
    <section className="mx-auto w-full max-w-[820px] px-6 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E0D8] pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900">
            How Learning &amp; Scoring Work
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Step-by-step hints and Easy, Medium, and Hard progression to make prompt engineering click.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToArena}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-800 bg-white border border-[#E2E0D8] hover:bg-zinc-50 rounded-lg transition-colors cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Arena</span>
        </button>
      </div>

      <div className="space-y-5">
        <div className="rounded-xl bg-white border border-[#E2E0D8] p-6">
          <h2 className="font-display text-lg font-bold text-zinc-900">
            Easy · Medium · Hard Progression
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Easy questions focus on 3 foundational blocks (Role, Task, and Tone or Context) so
            students build confidence quickly. Medium questions step up to 4 required blocks, and
            Hard questions challenge you to combine 5 components with strict rules and formats.
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#E2E0D8] p-6">
          <h2 className="font-display text-lg font-bold text-zinc-900">
            Solve With 3-Step Hints on Every Question
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Every challenge includes Hint 1 (Strategy Blueprint), Hint 2 (a fill-in-the-blank
            Guided Scaffold you can apply with one click), and Hint 3 (a complete Solved Prompt),
            plus subject-specific tips beside each Prompt Component.
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#E2E0D8] p-6">
          <h2 className="font-display text-lg font-bold text-zinc-900">
            01. Required Prompt Components (60 Points)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Each round highlights its required prompt components in the companion panel. Write
            naturally or click &ldquo;+ Insert&rdquo; to scaffold each block, replacing any bracketed
            placeholders with your own concrete instructions.
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#E2E0D8] p-6">
          <h2 className="font-display text-lg font-bold text-zinc-900">
            02. Bonus Prompt Components (20 Points)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Any remaining components are optional bonus blocks. Weaving in extra format cues,
            constraints, or context pushes your score from solid into master territory.
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#E2E0D8] p-6">
          <h2 className="font-display text-lg font-bold text-zinc-900">
            03. Specificity &amp; Prompt Craft (20 Points)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Clear multi-sentence structure, concrete numeric limits (such as &ldquo;under 120 words&rdquo; or
            &ldquo;3 steps&rdquo;), and vivid detail earn the final 20 craft points.
          </p>
        </div>
      </div>
    </section>
  );
}
