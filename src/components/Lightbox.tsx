import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem } from '../data/content';

interface LightboxProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export function Lightbox({ items, activeIndex, onClose, onSelectIndex }: LightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;
  const activeItem = isOpen ? items[activeIndex] : null;
  const canNavigate = items.length > 1;

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && canNavigate && activeIndex !== null) {
        onSelectIndex((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft' && canNavigate && activeIndex !== null) {
        onSelectIndex((activeIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus();
    };
  }, [isOpen, activeIndex, items.length, canNavigate, onClose, onSelectIndex]);

  if (!isOpen || !activeItem || !activeItem.imageSrc) return null;

  const handlePrev = () => {
    if (activeIndex === null) return;
    onSelectIndex((activeIndex - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    if (activeIndex === null) return;
    onSelectIndex((activeIndex + 1) % items.length);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      className="fixed inset-0 z-50 bg-[#292824]/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#F5F2EC] max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-[#B7A99A]/40">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#B7A99A]/35 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-[#51463D]">
              {activeItem.category}
            </span>
            <span className="text-[#B7A99A]" aria-hidden="true">
              /
            </span>
            <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-[#51463D]">
              {activeItem.highlightRef}
            </span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close image viewer"
            className="w-10 h-10 inline-flex items-center justify-center text-[#292824] hover:bg-[#E7DED2] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Image Stage */}
        <div className="relative bg-[#E7DED2] flex items-center justify-center overflow-hidden max-h-[62vh]">
          <img
            src={activeItem.imageSrc}
            alt={activeItem.alt}
            className="w-full h-full max-h-[62vh] object-contain"
          />

          {canNavigate && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-[#F5F2EC]/90 text-[#292824] hover:bg-[#FFFFFF] inline-flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-[#F5F2EC]/90 text-[#292824] hover:bg-[#FFFFFF] inline-flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Caption & Mobile Controls */}
        <div className="p-5 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#F5F2EC]">
          <div className="space-y-1">
            <h3 id="lightbox-title" className="font-serif text-xl sm:text-2xl text-[#292824]">
              {activeItem.label}
            </h3>
            <p className="font-sans text-sm text-[#51463D] font-light">{activeItem.caption}</p>
          </div>

          {canNavigate && activeIndex !== null && (
            <div className="flex items-center gap-2 sm:hidden">
              <button
                type="button"
                onClick={handlePrev}
                className="px-4 py-2 border border-[#B7A99A] text-xs uppercase tracking-widest text-[#292824]"
              >
                Prev
              </button>
              <span className="text-xs text-[#51463D] px-2">
                {activeIndex + 1} / {items.length}
              </span>
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 border border-[#B7A99A] text-xs uppercase tracking-widest text-[#292824]"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
