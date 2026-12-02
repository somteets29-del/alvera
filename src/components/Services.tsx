import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND, SERVICES } from '../data/content';
import { useReveal } from '../lib/useReveal';
import { SectionHeader } from './SectionHeader';

interface ServicesProps {
  onSelectService: (serviceType: string) => void;
}

export function Services({ onSelectService }: ServicesProps) {
  const [activeServiceId, setActiveServiceId] = useState<string>(SERVICES[0].id);
  const activeService = SERVICES.find((s) => s.id === activeServiceId) ?? SERVICES[0];
  const { ref: listRef, revealed: listRevealed } = useReveal<HTMLDivElement>(0.12);
  const { ref: previewRef, revealed: previewRevealed } = useReveal<HTMLDivElement>(0.12);

  return (
    <section
      id="services"
      className="scroll-mt-24 py-20 sm:py-28 lg:py-32 px-5 sm:px-8 lg:px-12 bg-[#FFFFFF]"
    >
      <div className="mx-auto max-w-7xl space-y-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <SectionHeader
            eyebrow="What We Do"
            title="Spaces, Considered From the Start."
            description="Turnkey interior furnishing and finish solutions tailored for holiday homes and investment properties."
          />

          <div className="max-w-md space-y-2">
            <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#51463D]">
              All-Inclusive Coverage
            </p>
            <p className="font-sans text-xs sm:text-sm font-light leading-relaxed text-[#51463D]">
              {BRAND.allInclusiveScope.join(' · ')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Editorial Service List */}
          <div
            ref={listRef}
            className={`lg:col-span-7 divide-y divide-[#B7A99A]/35 border-t border-b border-[#B7A99A]/35 editorial-stagger ${
              listRevealed ? 'is-revealed' : ''
            }`}
          >
            {SERVICES.map((service) => {
              const isSelected = service.id === activeServiceId;
              return (
                <div
                  key={service.id}
                  onMouseEnter={() => setActiveServiceId(service.id)}
                  onFocus={() => setActiveServiceId(service.id)}
                  className={`py-7 sm:py-8 px-2 sm:px-4 -mx-2 sm:-mx-4 transition-colors duration-300 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start ${
                    isSelected ? 'bg-[#F5F2EC]/75' : ''
                  }`}
                >
                  <div className="sm:col-span-2 flex items-center justify-between sm:block">
                    <span className="font-serif text-2xl text-[#B7A99A]">{service.number}</span>
                    <span className="sm:hidden font-sans text-[10px] uppercase tracking-[0.18em] text-[#51463D]">
                      {service.highlightRef}
                    </span>
                  </div>

                  <div className="sm:col-span-7 space-y-2">
                    <h3 className="font-serif text-2xl sm:text-[26px] text-[#292824]">
                      {service.title}
                    </h3>
                    <p className="font-sans text-sm sm:text-[15px] font-light leading-relaxed text-[#51463D]">
                      {service.description}
                    </p>
                  </div>

                  <div className="sm:col-span-3 flex sm:justify-end items-start pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectService(service.formOptionValue)}
                      className="group inline-flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.16em] text-[#292824] hover:text-[#51463D] underline underline-offset-4 decoration-[#B7A99A] transition-colors"
                    >
                      <span>Enquire</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Supporting Authentic Photograph (updates dynamically on hover/focus) */}
          <div
            ref={previewRef}
            className={`lg:col-span-5 lg:sticky lg:top-28 editorial-float ${
              previewRevealed ? 'is-revealed' : ''
            }`}
          >
            <figure className="bg-[#F5F2EC] p-5 sm:p-6 border border-[#B7A99A]/30 space-y-4">
              <div className="overflow-hidden bg-[#E7DED2]">
                <img
                  key={activeService.imageSrc}
                  src={activeService.imageSrc}
                  alt={activeService.imageAlt}
                  loading="lazy"
                  className="w-full aspect-[4/3] object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.02]"
                />
              </div>
              <figcaption className="space-y-1.5">
                <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#51463D]">
                  {activeService.number} · {activeService.highlightRef}
                </p>
                <p className="font-serif text-2xl text-[#292824]">{activeService.title}</p>
                <p className="font-sans text-sm font-light text-[#51463D] leading-relaxed">
                  {activeService.description}
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
