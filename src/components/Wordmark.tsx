interface WordmarkProps {
  className?: string;
  inverted?: boolean;
}

export function Wordmark({ className = '', inverted = false }: WordmarkProps) {
  const primaryText = inverted ? 'text-[#F5F2EC]' : 'text-[#292824]';
  const secondaryText = inverted ? 'text-[#B7A99A]' : 'text-[#51463D]';
  const ruleColor = inverted ? 'bg-[#B7A99A]/40' : 'bg-[#B7A99A]/60';

  return (
    <span className={`inline-flex items-baseline gap-2.5 select-none ${className}`}>
      <span
        className={`font-serif text-2xl sm:text-[26px] tracking-[0.18em] font-medium uppercase leading-none ${primaryText}`}
      >
        ALVERA
      </span>
      <span className={`hidden sm:inline-block h-3.5 w-px self-center ${ruleColor}`} aria-hidden="true" />
      <span
        className={`font-sans text-[10px] tracking-[0.26em] uppercase font-medium leading-none ${secondaryText}`}
      >
        Interiors
      </span>
    </span>
  );
}
