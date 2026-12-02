interface BrandLogoProps {
  compact?: boolean;
  onClick?: () => void;
}

export function BrandLogo({ compact = false, onClick }: BrandLogoProps) {
  const content = (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#183D30] border border-[#C6A36A]/40 shrink-0"
        aria-hidden="true"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 5.2C9.8 3.9 6.6 3.7 4 4.7V18.3C6.6 17.3 9.8 17.5 12 18.8M12 5.2C14.2 3.9 17.4 3.7 20 4.7V18.3C17.4 17.3 14.2 17.5 12 18.8M12 5.2V18.8"
            stroke="#C6A36A"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 2.5V8.5M9.5 5.2H14.5"
            stroke="#F5E7CB"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="font-display font-bold tracking-tight text-white text-base sm:text-lg leading-none">
        {compact ? 'Acervo do Líder' : 'Acervo do Líder'}
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A36A] rounded-lg"
      >
        {content}
      </button>
    );
  }

  return content;
}
