interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}: SectionHeaderProps) {
  const alignClasses = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`max-w-2xl space-y-4 ${alignClasses} ${className}`}>
      <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#51463D]">
        {eyebrow}
      </p>
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-normal leading-[1.12] tracking-[-0.01em] text-[#292824]">
        {title}
      </h2>
      {description && (
        <p className="font-sans text-base sm:text-[17px] font-light leading-relaxed text-[#51463D]">
          {description}
        </p>
      )}
    </div>
  );
}
