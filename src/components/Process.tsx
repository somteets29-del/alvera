import { PROCESS_STEPS } from '../data/content';
import { useReveal } from '../lib/useReveal';
import { SectionHeader } from './SectionHeader';

export function Process() {
  const { ref: gridRef, revealed: gridRevealed } = useReveal<HTMLDivElement>(0.1);

  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 py-20 sm:py-28 lg:py-32 px-5 sm:px-8 lg:px-12 bg-[#E7DED2]"
    >
      <div className="mx-auto max-w-7xl space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <SectionHeader
            eyebrow="How It Works"
            title="A Clearer Way to Bring a Space Together."
            description="From bare to breathtaking — transforming empty apartments into fully furnished, design-led, move-in ready homes."
          />
          <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-[#51463D] shrink-0">
            Delivered picture-perfect · Guest-ready from day one
          </p>
        </div>

        <div
          ref={gridRef}
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px bg-[#B7A99A]/45 border border-[#B7A99A]/45 editorial-stagger ${
            gridRevealed ? 'is-revealed' : ''
          }`}
        >
          {PROCESS_STEPS.map((item) => (
            <article
              key={item.step}
              className="bg-[#F5F2EC] p-6 sm:p-7 flex flex-col justify-between gap-8"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif text-3xl text-[#B7A99A]">{item.step}</span>
                  <span className="font-sans text-[10px] uppercase tracking-[0.16em] text-[#51463D]">
                    {item.highlightTag}
                  </span>
                </div>

                <h3 className="font-serif text-2xl text-[#292824] leading-snug">
                  {item.title}
                </h3>

                <p className="font-sans text-sm font-light leading-relaxed text-[#51463D]">
                  {item.description}
                </p>
              </div>

              <div className="h-px w-10 bg-[#B7A99A]" aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
