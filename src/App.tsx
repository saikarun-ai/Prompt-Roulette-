/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import {GameOverView} from './components/GameOverView';
import {ComponentsGuideView, QuestionDeckView, RulesView} from './components/GuideViews';
import {PlayArena} from './components/PlayArena';
import {RoundSummaryView} from './components/RoundSummaryView';
import {TitleScreen} from './components/TitleScreen';
import {TopBar} from './components/TopBar';
import {FALLBACK_CATEGORIES, FALLBACK_COMPACT_ITEMS} from './data/promptGameData';
import {
  CompactPromptItem,
  CompletedRound,
  DifficultyFilter,
  GameMode,
  GameState,
  NavSection,
  PromptQuestion,
  QuestionDifficulty,
  RoundEvaluation,
  StudentPromptsDataset,
} from './types/game';
import {evaluatePrompt} from './utils/evaluator';
import {hydratePromptItem} from './utils/promptHydrator';
import {playButtonPress, playRerollTick, playSubmitFanfare} from './utils/sound';

const TOTAL_STANDARD_ROUNDS = 5;
const DIFFICULTY_INDEX_MAP: Record<QuestionDifficulty, 0 | 1 | 2> = {
  Easy: 0,
  Medium: 1,
  Hard: 2,
};

function resolveTargetDifficulty(
  filter: DifficultyFilter,
  roundNumber: number
): QuestionDifficulty {
  if (filter !== 'PROGRESSIVE') return filter;
  const step = ((roundNumber - 1) % 5) + 1;
  if (step <= 2) return 'Easy';
  if (step <= 4) return 'Medium';
  return 'Hard';
}

function pickRandomQuestionFromPool(
  items: CompactPromptItem[],
  categories: string[],
  excludeIds: string[],
  filter: DifficultyFilter,
  selectedCategory: string,
  roundNumber: number
): PromptQuestion {
  const targetDifficulty = resolveTargetDifficulty(filter, roundNumber);
  const targetDiffIdx = DIFFICULTY_INDEX_MAP[targetDifficulty];
  const catIdx = selectedCategory === 'All' ? -1 : categories.indexOf(selectedCategory);

  const categoryPool =
    catIdx === -1 ? items : items.filter((item) => item[1] === catIdx);
  const activePool = categoryPool.length > 0 ? categoryPool : items;

  const difficultyPool = activePool.filter((item) => item[3] === targetDiffIdx);
  const poolToSearch = difficultyPool.length > 0 ? difficultyPool : activePool;

  const excludeSet = new Set(excludeIds);
  const unseen = poolToSearch.filter((item) => !excludeSet.has(`csv-${item[0]}`));
  const candidates = unseen.length > 0 ? unseen : poolToSearch;

  const picked = candidates[Math.floor(Math.random() * candidates.length)];
  return hydratePromptItem(picked, categories);
}

export default function App() {
  const [compactItems, setCompactItems] =
    useState<CompactPromptItem[]>(FALLBACK_COMPACT_ITEMS);
  const [categories, setCategories] = useState<string[]>(FALLBACK_CATEGORIES);
  const [difficultyCounts, setDifficultyCounts] = useState<
    Record<QuestionDifficulty, number>
  >({Easy: 3, Medium: 3, Hard: 2});
  const [isLoadingDataset, setIsLoadingDataset] = useState<boolean>(true);

  const [gameState, setGameState] = useState<GameState>(GameState.TITLE_MENU);
  const [activeNav, setActiveNav] = useState<NavSection>(NavSection.ARENA);
  const [mode, setMode] = useState<GameMode>(GameMode.RUN_5);
  const [difficultyFilter, setDifficultyFilter] =
    useState<DifficultyFilter>('PROGRESSIVE');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const [currentQuestion, setCurrentQuestion] = useState<PromptQuestion>(() =>
    pickRandomQuestionFromPool(
      FALLBACK_COMPACT_ITEMS,
      FALLBACK_CATEGORIES,
      [],
      'PROGRESSIVE',
      'All',
      1
    )
  );
  const [usedQuestionIds, setUsedQuestionIds] = useState<string[]>([]);
  const [promptText, setPromptText] = useState<string>('');
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [history, setHistory] = useState<CompletedRound[]>([]);
  const [lastEvaluation, setLastEvaluation] = useState<RoundEvaluation | null>(null);
  const [streak, setStreak] = useState<number>(0);

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;
  const difficultyFilterRef = useRef(difficultyFilter);
  difficultyFilterRef.current = difficultyFilter;
  const selectedCategoryRef = useRef(selectedCategory);
  selectedCategoryRef.current = selectedCategory;

  useEffect(() => {
    let cancelled = false;

    fetch('/data/student-prompts.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load dataset');
        return res.json() as Promise<StudentPromptsDataset>;
      })
      .then((dataset) => {
        if (cancelled || !dataset.items?.length) return;
        setCompactItems(dataset.items);
        setCategories(dataset.categories);
        setDifficultyCounts(dataset.difficultyCounts);
        setIsLoadingDataset(false);

        // Upgrade the preloaded question seamlessly if the user is still on Title Menu
        setCurrentQuestion((prev) => {
          if (gameStateRef.current !== GameState.TITLE_MENU) return prev;
          return pickRandomQuestionFromPool(
            dataset.items,
            dataset.categories,
            [],
            difficultyFilterRef.current,
            selectedCategoryRef.current,
            1
          );
        });
      })
      .catch(() => {
        if (!cancelled) setIsLoadingDataset(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const totalScore = history.reduce((sum, item) => sum + item.evaluation.totalScore, 0);

  const startNewRun = useCallback(
    (
      selectedMode: GameMode = mode,
      selectedDiff: DifficultyFilter = difficultyFilter,
      categoryChoice: string = selectedCategory
    ) => {
      playButtonPress(soundEnabled);
      const firstQuestion = pickRandomQuestionFromPool(
        compactItems,
        categories,
        [],
        selectedDiff,
        categoryChoice,
        1
      );
      setCurrentQuestion(firstQuestion);
      setUsedQuestionIds([firstQuestion.id]);
      setPromptText('');
      setRoundNumber(1);
      setHistory([]);
      setLastEvaluation(null);
      setStreak(0);
      setMode(selectedMode);
      setDifficultyFilter(selectedDiff);
      setSelectedCategory(categoryChoice);
      setActiveNav(NavSection.ARENA);
      setGameState(GameState.PLAYING);
    },
    [categories, compactItems, difficultyFilter, mode, selectedCategory, soundEnabled]
  );

  const handleRerollQuestion = useCallback(() => {
    playRerollTick(soundEnabled);
    const nextQ = pickRandomQuestionFromPool(
      compactItems,
      categories,
      [...usedQuestionIds, currentQuestion.id],
      difficultyFilter,
      selectedCategory,
      roundNumber
    );
    setCurrentQuestion(nextQ);
    setUsedQuestionIds((prev) =>
      prev.length >= compactItems.length - 1 ? [nextQ.id] : [...prev, nextQ.id]
    );
    setPromptText('');
  }, [
    categories,
    compactItems,
    currentQuestion.id,
    difficultyFilter,
    roundNumber,
    selectedCategory,
    soundEnabled,
    usedQuestionIds,
  ]);

  const handleChangeDifficultyInPlay = useCallback(
    (nextFilter: DifficultyFilter) => {
      playRerollTick(soundEnabled);
      setDifficultyFilter(nextFilter);
      const nextQ = pickRandomQuestionFromPool(
        compactItems,
        categories,
        [currentQuestion.id],
        nextFilter,
        selectedCategory,
        roundNumber
      );
      setCurrentQuestion(nextQ);
      setUsedQuestionIds((prev) =>
        prev.includes(nextQ.id) ? prev : [...prev, nextQ.id]
      );
      setPromptText('');
    },
    [
      categories,
      compactItems,
      currentQuestion.id,
      roundNumber,
      selectedCategory,
      soundEnabled,
    ]
  );

  const handleChangeCategoryInPlay = useCallback(
    (nextCategory: string) => {
      playRerollTick(soundEnabled);
      setSelectedCategory(nextCategory);
      const nextQ = pickRandomQuestionFromPool(
        compactItems,
        categories,
        [currentQuestion.id],
        difficultyFilter,
        nextCategory,
        roundNumber
      );
      setCurrentQuestion(nextQ);
      setUsedQuestionIds((prev) =>
        prev.includes(nextQ.id) ? prev : [...prev, nextQ.id]
      );
      setPromptText('');
    },
    [
      categories,
      compactItems,
      currentQuestion.id,
      difficultyFilter,
      roundNumber,
      soundEnabled,
    ]
  );

  const handleSubmitPrompt = useCallback(() => {
    const evaluation = evaluatePrompt(promptText, currentQuestion);
    playSubmitFanfare(soundEnabled);

    const completed: CompletedRound = {
      roundNumber,
      question: currentQuestion,
      userPrompt: promptText.trim(),
      evaluation,
    };

    setHistory((prev) => [...prev, completed]);
    setLastEvaluation(evaluation);
    setStreak((prev) => (evaluation.requiredMet === evaluation.requiredTotal ? prev + 1 : 0));
    setGameState(GameState.ROUND_SUMMARY);
  }, [currentQuestion, promptText, roundNumber, soundEnabled]);

  const handleNextRound = useCallback(() => {
    playButtonPress(soundEnabled);
    const nextRound = roundNumber + 1;
    const nextQ = pickRandomQuestionFromPool(
      compactItems,
      categories,
      usedQuestionIds,
      difficultyFilter,
      selectedCategory,
      nextRound
    );
    setCurrentQuestion(nextQ);
    setUsedQuestionIds((prev) =>
      prev.length >= compactItems.length - 1 ? [nextQ.id] : [...prev, nextQ.id]
    );
    setPromptText('');
    setLastEvaluation(null);
    setRoundNumber(nextRound);
    setGameState(GameState.PLAYING);
  }, [
    categories,
    compactItems,
    difficultyFilter,
    roundNumber,
    selectedCategory,
    soundEnabled,
    usedQuestionIds,
  ]);

  const handleFinishRun = useCallback(() => {
    playButtonPress(soundEnabled);
    setGameState(GameState.GAME_OVER);
  }, [soundEnabled]);

  const handlePlayFromDeck = useCallback(
    (selectedQuestion: PromptQuestion) => {
      playButtonPress(soundEnabled);
      setCurrentQuestion(selectedQuestion);
      setUsedQuestionIds((prev) =>
        prev.includes(selectedQuestion.id) ? prev : [...prev, selectedQuestion.id]
      );
      setPromptText('');
      setLastEvaluation(null);
      if (gameState === GameState.TITLE_MENU || gameState === GameState.GAME_OVER) {
        setHistory([]);
        setRoundNumber(1);
        setStreak(0);
      } else if (gameState === GameState.ROUND_SUMMARY) {
        setRoundNumber((prev) => prev + 1);
      }
      setActiveNav(NavSection.ARENA);
      setGameState(GameState.PLAYING);
    },
    [gameState, soundEnabled]
  );

  const renderArenaContent = () => {
    if (gameState === GameState.TITLE_MENU) {
      return (
        <TitleScreen
          mode={mode}
          onChangeMode={setMode}
          difficultyFilter={difficultyFilter}
          onChangeDifficultyFilter={setDifficultyFilter}
          categories={categories}
          selectedCategory={selectedCategory}
          onChangeSelectedCategory={setSelectedCategory}
          totalPrompts={compactItems.length}
          onStart={() => startNewRun(mode, difficultyFilter, selectedCategory)}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
        />
      );
    }

    if (gameState === GameState.PLAYING) {
      return (
        <PlayArena
          question={currentQuestion}
          promptText={promptText}
          onChangePrompt={setPromptText}
          onRerollQuestion={handleRerollQuestion}
          onSubmitPrompt={handleSubmitPrompt}
          mode={mode}
          difficultyFilter={difficultyFilter}
          onChangeDifficultyFilter={handleChangeDifficultyInPlay}
          categories={categories}
          selectedCategory={selectedCategory}
          onChangeSelectedCategory={handleChangeCategoryInPlay}
          roundNumber={roundNumber}
          totalRounds={TOTAL_STANDARD_ROUNDS}
          totalScore={totalScore}
          streak={streak}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          onEndRunEarly={handleFinishRun}
        />
      );
    }

    if (gameState === GameState.ROUND_SUMMARY && lastEvaluation) {
      return (
        <RoundSummaryView
          question={currentQuestion}
          userPrompt={promptText.trim()}
          evaluation={lastEvaluation}
          mode={mode}
          roundNumber={roundNumber}
          totalRounds={TOTAL_STANDARD_ROUNDS}
          onNextRound={handleNextRound}
          onFinishRun={handleFinishRun}
        />
      );
    }

    return (
      <GameOverView
        history={history}
        mode={mode}
        onPlayAgain={() => startNewRun(mode, difficultyFilter, selectedCategory)}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F0] text-zinc-900">
      <TopBar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        onStartNewRun={() => startNewRun(mode, difficultyFilter, selectedCategory)}
      />

      <main className="flex-1">
        {activeNav === NavSection.ARENA && renderArenaContent()}
        {activeNav === NavSection.COMPONENTS && (
          <ComponentsGuideView onBackToArena={() => setActiveNav(NavSection.ARENA)} />
        )}
        {activeNav === NavSection.DECK && (
          <QuestionDeckView
            compactItems={compactItems}
            categories={categories}
            difficultyCounts={difficultyCounts}
            isLoadingDataset={isLoadingDataset}
            onSelectQuestion={handlePlayFromDeck}
            onBackToArena={() => setActiveNav(NavSection.ARENA)}
          />
        )}
        {activeNav === NavSection.RULES && (
          <RulesView onBackToArena={() => setActiveNav(NavSection.ARENA)} />
        )}
      </main>

      <footer className="border-t border-[#E2E0D8] py-5 px-6">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 text-xs text-zinc-500">
          <span>Prompt Roulette · Student Prompt Engineering Practice</span>
          <button
            type="button"
            onClick={() => setActiveNav(NavSection.COMPONENTS)}
            className="hover:text-zinc-900 underline underline-offset-4 cursor-pointer"
          >
            Inspect Prompt Components
          </button>
        </div>
      </footer>
    </div>
  );
}
