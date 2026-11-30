import {useEffect, useRef, useState} from 'react';

interface UselessButtonProps {
  label: string;
  onClick: () => void;
  size?: 'hero' | 'compact';
  disabled?: boolean;
  ariaLabel?: string;
}

export function UselessButton({
  label,
  onClick,
  size = 'hero',
  disabled = false,
  ariaLabel,
}: UselessButtonProps) {
  const [pressed, setPressed] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleClick = () => {
    if (disabled) return;
    setPressed(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setPressed(false), 140);
    onClick();
  };

  if (size === 'compact') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled}
        aria-label={ariaLabel || label}
        className="useless-push-btn-sm font-display inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-bold tracking-wide uppercase whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900 min-h-[42px]"
      >
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-label={ariaLabel || label}
      className={`useless-push-btn font-display inline-flex items-center justify-center rounded-2xl px-12 py-5 text-2xl sm:text-3xl font-extrabold tracking-wider uppercase whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900 min-h-[68px] ${
        pressed ? 'is-pressed' : ''
      }`}
    >
      {label}
    </button>
  );
}
