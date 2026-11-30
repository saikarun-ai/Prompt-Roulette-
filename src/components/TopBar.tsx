import {NavSection} from '../types/game';

interface TopBarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  onStartNewRun: () => void;
}

const NAV_ITEMS: {id: NavSection; label: string}[] = [
  {id: NavSection.ARENA, label: 'Arena'},
  {id: NavSection.COMPONENTS, label: 'Components'},
  {id: NavSection.DECK, label: 'Question Deck'},
  {id: NavSection.RULES, label: 'Rules'},
];

export function TopBar({activeNav, onSelectNav, onStartNewRun}: TopBarProps) {
  return (
    <header className="w-full border-b border-[#E2E0D8] bg-[#F6F5F0]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-8 px-6 py-4">
        <button
          type="button"
          onClick={() => onSelectNav(NavSection.ARENA)}
          className="font-display text-lg font-extrabold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-600 rounded"
        >
          Prompt Roulette
        </button>

        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-600 rounded ${
                  isActive
                    ? 'text-zinc-900 border-b-2 border-rose-600'
                    : 'text-zinc-600 hover:text-zinc-900 border-b-2 border-transparent hover:border-zinc-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onStartNewRun}
            className="px-4 py-2 text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 min-h-[40px]"
          >
            New Game
          </button>
        </div>
      </div>

      {/* Mobile navigation row */}
      <nav
        aria-label="Mobile Navigation"
        className="flex md:hidden items-center justify-center gap-5 border-t border-[#E2E0D8] px-4 py-2.5 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectNav(item.id)}
              className={`text-xs font-semibold whitespace-nowrap shrink-0 py-1 cursor-pointer ${
                isActive ? 'text-rose-600 underline underline-offset-4' : 'text-zinc-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
