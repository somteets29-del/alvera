import { ShieldCheck } from 'lucide-react';
import { BRAND } from '../data/content';
import { useReveal } from '../lib/useReveal';

export function TrustSection() {
  const { ref: leftRef, revealed: leftRevealed } = useReveal<HTMLDivElement>(0.12);
  const { ref: rightRef, revealed: rightRevealed } = useReveal<HTMLDivElement>(0.12);

  return (
    <section
      aria-labelledby="trust-heading"
      className="py-16 sm:py-24 px-5 sm:px-8 lg:px-12 bg-[#292824] text-[#F5F2EC]"
    >
      <div className="mx-auto max-w-7xl flex flex-col lg:flex-row lg:items-center justify-between gap-10">
        <div
          ref={leftRef}
          className={`max-w-2xl space-y-4 editorial-slide-left ${
            leftRevealed ? 'is-revealed' : ''
          }`}
        >
          <div className="inline-flex items-center gap-2.5 font-sans text-[11px] uppercase tracking-[0.22em] text-[#B7A99A]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>{BRAND.trustStatus}</span>
          </div>

          <h2
            id="trust-heading"
            className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal leading-[1.14] text-[#F5F2EC]"
          >
            Confidence in Every Detail.
          </h2>

          <p className="font-sans text-base font-light leading-relaxed text-[#E7DED2]/85">
            ALVERA Interiors operates as a DTCM Approved interior design and furnishing studio,
            supporting holiday homes, investment properties, and private residences with considered
            execution.
          </p>
        </div>

        <div
          ref={rightRef}
          className={`border border-[#B7A99A]/35 px-8 py-6 bg-[#51463D]/25 shrink-0 space-y-1.5 editorial-float ${
            rightRevealed ? 'is-revealed' : ''
          }`}
        >
          <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-[#B7A99A]">
            Recognised Status
          </p>
          <p className="font-serif text-2xl sm:text-3xl text-[#F5F2EC]">{BRAND.trustStatus}</p>
          <p className="font-sans text-xs text-[#E7DED2]/80">
            Furnishing · Holiday Homes · Investment Interiors
          </p>
        </div>
      </div>
    </section>
  );
}
