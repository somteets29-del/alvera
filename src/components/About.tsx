import { BRAND } from '../data/content';
import { useReveal } from '../lib/useReveal';
import { SectionHeader } from './SectionHeader';

interface AboutProps {
  imageSrc: string;
  imageAlt: string;
}

export function About({ imageSrc, imageAlt }: AboutProps) {
  const { ref: copyRef, revealed: copyRevealed } = useReveal<HTMLDivElement>(0.12);
  const { ref: mediaRef, revealed: mediaRevealed } = useReveal<HTMLDivElement>(0.12);

  return (
    <section
      id="about"
      className="scroll-mt-24 py-20 sm:py-28 lg:py-32 px-5 sm:px-8 lg:px-12 bg-[#FFFFFF]"
    >
      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left Column: Editorial Narrative */}
        <div
          ref={copyRef}
          className={`lg:col-span-6 space-y-8 editorial-slide-left ${
            copyRevealed ? 'is-revealed' : ''
          }`}
        >
          <SectionHeader
            eyebrow="About ALVERA"
            title="A More Considered Approach to Interiors."
          />

          <div className="space-y-5 font-sans text-base sm:text-[17px] font-light leading-[1.75] text-[#51463D]">
            <p>
              ALVERA Interiors brings together furnishing, modern finishes, and thoughtful design
              decisions to create spaces that feel complete, cohesive, and considered.
            </p>
            <p>
              Whether furnishing a holiday home or preparing an investment property, the focus is
              on creating interiors that balance visual appeal with everyday functionality — turning
              empty apartments into move-in ready spaces.
            </p>
          </div>

          <div className="pt-4 border-t border-[#B7A99A]/35 space-y-4">
            <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-[#51463D]">
              Tailored For
            </p>
            <div className="flex flex-wrap gap-2">
              {BRAND.whoItsFor.map((audience) => (
                <span
                  key={audience}
                  className="px-3.5 py-2 bg-[#F5F2EC] border border-[#B7A99A]/35 font-sans text-xs text-[#292824]"
                >
                  {audience}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-2 grid grid-cols-2 gap-x-8 gap-y-4">
            {BRAND.positioning.map((item) => (
              <div key={item} className="flex items-center gap-3">
                <span className="w-1.5 h-1.5 bg-[#B7A99A] shrink-0" aria-hidden="true" />
                <span className="font-sans text-xs sm:text-sm uppercase tracking-[0.14em] text-[#292824]">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Supplied Portrait + Supporting Material Study */}
        <div
          ref={mediaRef}
          className={`lg:col-span-6 grid grid-cols-12 gap-4 items-end editorial-slide-right ${
            mediaRevealed ? 'is-revealed' : ''
          }`}
        >
          <div className="col-span-8 bg-[#F5F2EC] p-3 sm:p-4">
            <div className={`editorial-img-wrap ${mediaRevealed ? 'is-revealed' : ''}`}>
              <img
                src={imageSrc}
                alt={imageAlt}
                loading="lazy"
                className="w-full aspect-[3/4] object-cover object-top"
                width={605}
                height={1090}
              />
            </div>
          </div>

          <div className="col-span-4 space-y-4">
            <div className="bg-[#F5F2EC] p-2.5 sm:p-3 border border-[#B7A99A]/30">
              <div className={`editorial-img-wrap ${mediaRevealed ? 'is-revealed' : ''}`}>
                <img
                  src="/images/services/natural-stone-onix-veining.jpg"
                  alt="Natural veined stone material sample curated for interior finishes."
                  loading="lazy"
                  className="w-full aspect-[3/4] object-cover"
                  width={356}
                  height={455}
                />
              </div>
            </div>
            <div className="bg-[#E7DED2] p-4 space-y-1">
              <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#51463D]">
                Every Detail
              </p>
              <p className="font-serif text-lg leading-snug text-[#292824]">
                Every corner considered.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
