import { useMemo, useState } from 'react';
import { ArrowUpRight, Maximize2 } from 'lucide-react';
import {
  BRAND,
  GALLERY_CATEGORIES,
  type ProjectCategory,
} from '../data/content';
import type { StudioItem } from '../lib/studioStore';
import { useReveal } from '../lib/useReveal';
import { Lightbox } from './Lightbox';
import { SectionHeader } from './SectionHeader';

interface ProjectsProps {
  items: StudioItem[];
}

function ProjectCard({
  item,
  colSpan,
  onOpen,
}: {
  item: StudioItem;
  colSpan: string;
  onOpen: () => void;
}) {
  const { ref, revealed } = useReveal<HTMLElement>(0.1);

  return (
    <article
      ref={ref}
      className={`${colSpan} flex flex-col justify-between bg-[#FFFFFF] border border-[#B7A99A]/25 editorial-float ${
        revealed ? 'is-revealed' : ''
      }`}
    >
      <button
        type="button"
        onClick={onOpen}
        className={`group relative block w-full text-left bg-[#E7DED2] focus-visible:outline-2 focus-visible:outline-[#51463D] editorial-img-wrap ${
          revealed ? 'is-revealed' : ''
        }`}
        aria-label={`Open full view: ${item.label}`}
      >
        <img
          src={item.imageSrc}
          alt={item.alt}
          loading="lazy"
          className={`w-full ${item.aspectClass} object-cover object-center`}
          width={item.width}
          height={item.height}
        />
        <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F5F2EC]/95 text-[#292824] font-sans text-[10px] uppercase tracking-[0.16em] transition-transform duration-300 group-hover:-translate-y-0.5">
          <Maximize2 className="w-3 h-3" aria-hidden="true" />
          <span>View</span>
        </span>
      </button>

      <div className="p-6 space-y-2">
        <div className="flex items-center justify-between gap-2 text-[11px] font-sans uppercase tracking-[0.16em] text-[#51463D]">
          <span>{item.category}</span>
          <span>{item.highlightRef}</span>
        </div>
        <h3 className="font-serif text-2xl text-[#292824]">{item.label}</h3>
        <p className="font-sans text-sm font-light leading-relaxed text-[#51463D]">
          {item.caption}
        </p>
      </div>
    </article>
  );
}

export function Projects({ items }: ProjectsProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visibleItems = useMemo(() => {
    if (selectedCategory === 'All') return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  const openLightboxForItem = (id: string) => {
    const idx = visibleItems.findIndex((item) => item.id === id);
    if (idx !== -1) {
      setLightboxIndex(idx);
    }
  };

  return (
    <section
      id="projects"
      className="scroll-mt-24 py-20 sm:py-28 lg:py-32 px-5 sm:px-8 lg:px-12 bg-[#F5F2EC]"
    >
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <SectionHeader
            eyebrow="Selected Work &amp; Details"
            title="Spaces That Speak Through Design."
            description="Authentic interior furnishing, feature walls, bespoke woodwork, and finish details by ALVERA Interiors."
          />

          <a
            href={BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start lg:self-end px-5 py-3 border border-[#292824]/30 text-[#292824] hover:bg-[#E7DED2]/60 transition-colors duration-300 font-sans text-[11px] uppercase tracking-[0.18em]"
          >
            <span>View {BRAND.instagramHandle}</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex flex-wrap items-center gap-2 border-b border-[#B7A99A]/35 pb-4"
          role="tablist"
          aria-label="Filter gallery by category"
        >
          {GALLERY_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedCategory(category);
                  setLightboxIndex(null);
                }}
                className={`px-4 py-2 font-sans text-[11px] uppercase tracking-[0.16em] transition-colors duration-300 ${
                  active
                    ? 'bg-[#292824] text-[#F5F2EC]'
                    : 'text-[#51463D] hover:text-[#292824] hover:bg-[#E7DED2]/60'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Asymmetrical Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 lg:gap-9">
          {visibleItems.map((item, idx) => {
            const colSpan =
              visibleItems.length === 1
                ? 'md:col-span-8'
                : item.featured || idx === 3 || idx === 6
                  ? 'md:col-span-7'
                  : 'md:col-span-5';

            return (
              <ProjectCard
                key={item.id}
                item={item}
                colSpan={colSpan}
                onOpen={() => openLightboxForItem(item.id)}
              />
            );
          })}
        </div>
      </div>

      <Lightbox
        items={visibleItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </section>
  );
}
