import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { BRAND, buildWhatsAppUrl } from '../data/content';
import { useReveal } from '../lib/useReveal';

interface HeroProps {
  imageSrc: string;
  imageAlt: string;
}

function HeroTypewriter() {
  const sentences = BRAND.heroTypewriterSentences;
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [charCount, setCharCount] = useState(sentences[0].length);
  const [phase, setPhase] = useState<'pause' | 'deleting' | 'typing'>('pause');
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const currentText = sentences[sentenceIdx];
    let timeoutId: number;

    if (phase === 'pause') {
      timeoutId = window.setTimeout(() => {
        setPhase('deleting');
      }, 2800);
    } else if (phase === 'deleting') {
      if (charCount > 0) {
        timeoutId = window.setTimeout(() => {
          setCharCount((c) => c - 1);
        }, 16);
      } else {
        timeoutId = window.setTimeout(() => {
          setSentenceIdx((idx) => (idx + 1) % sentences.length);
          setPhase('typing');
        }, 280);
      }
    } else {
      if (charCount < currentText.length) {
        timeoutId = window.setTimeout(() => {
          setCharCount((c) => c + 1);
        }, 30);
      } else {
        setPhase('pause');
        return;
      }
    }

    return () => window.clearTimeout(timeoutId);
  }, [charCount, phase, sentenceIdx, sentences, reducedMotion]);

  const displayedText = reducedMotion
    ? sentences[0]
    : sentences[sentenceIdx].slice(0, charCount);

  return (
    <div className="min-h-[5.5rem] sm:min-h-[4.5rem] max-w-xl flex items-start">
      <p
        className="font-sans text-base sm:text-lg font-light leading-relaxed text-[#51463D]"
        aria-live="polite"
      >
        <span>{displayedText}</span>
        {!reducedMotion && <span className="typewriter-cursor" aria-hidden="true" />}
      </p>
    </div>
  );
}

export function Hero({ imageSrc, imageAlt }: HeroProps) {
  const { ref: imgRef, revealed: imgRevealed } = useReveal<HTMLDivElement>(0.05);

  return (
    <section
      id="home"
      className="relative pt-28 pb-20 sm:pt-36 sm:pb-28 lg:pt-40 lg:pb-32 px-5 sm:px-8 lg:px-12 bg-[#F5F2EC]"
    >
      <div className="mx-auto max-w-7xl">
        {/* Top Positioning Line */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#B7A99A]/35">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-sans uppercase tracking-[0.22em] text-[#51463D]">
            <span className="w-1.5 h-1.5 bg-[#51463D]" aria-hidden="true" />
            <span>{BRAND.trustStatus}</span>
          </div>
          <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-[#51463D]">
            Furnishing Interiors · Holiday Homes · Investment Interiors · Modern Finishes
          </p>
        </div>

        {/* Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 pt-10 lg:pt-14 items-center">
          <div className="lg:col-span-6 xl:col-span-7 space-y-7 reveal-up">
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-[64px] font-normal leading-[1.06] tracking-[-0.015em] text-[#292824]">
              Interiors Designed Around the Way You Live.
            </h1>

            <HeroTypewriter />

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
              <a
                href="#contact"
                className="group inline-flex items-center justify-center gap-3 px-7 py-4 bg-[#292824] text-[#F5F2EC] hover:bg-[#51463D] transition-colors duration-300 font-sans text-xs uppercase tracking-[0.2em] font-medium"
              >
                <span>Discuss Your Project</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>

              <a
                href="#projects"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 border border-[#292824]/30 text-[#292824] hover:border-[#292824] hover:bg-[#E7DED2]/50 transition-colors duration-300 font-sans text-xs uppercase tracking-[0.2em] font-medium"
              >
                <span>Explore Our Work</span>
              </a>
            </div>

            <div className="pt-1">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-sans text-xs text-[#51463D] hover:text-[#292824] transition-colors underline underline-offset-4 decoration-[#B7A99A]"
              >
                <span>Or message directly on WhatsApp ({BRAND.whatsappDisplay})</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Authentic Hero Interior Photograph with Architectural Curtain Reveal */}
          <div className="lg:col-span-6 xl:col-span-5">
            <figure
              ref={imgRef}
              className={`relative bg-[#E7DED2] p-3 sm:p-4 editorial-float ${
                imgRevealed ? 'is-revealed' : ''
              }`}
            >
              <div className={`editorial-img-wrap bg-[#E7DED2] ${imgRevealed ? 'is-revealed' : ''}`}>
                <img
                  src={imageSrc}
                  alt={imageAlt}
                  className="w-full aspect-[4/3] sm:aspect-[5/4] lg:aspect-[4/5] object-cover object-[center_58%]"
                  width={720}
                  height={1060}
                />
              </div>
              <figcaption className="pt-3.5 flex items-center justify-between gap-4 text-[11px] font-sans uppercase tracking-[0.18em] text-[#51463D]">
                <span>Selected Interior</span>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#292824] hover:text-[#51463D] underline underline-offset-4"
                >
                  {BRAND.instagramHandle}
                </a>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
