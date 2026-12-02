import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND, NAV_ITEMS } from '../data/content';
import { Wordmark } from './Wordmark';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('#home');
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      const scrollPos = window.scrollY + 140;
      for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
        const id = NAV_ITEMS[i].href.slice(1);
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveHash(NAV_ITEMS[i].href);
          break;
        }
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    document.body.style.overflow = 'hidden';
    firstMobileLinkRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const closeMenu = () => {
    setMobileOpen(false);
  };

  return (
    <header
      className={`site-header fixed top-0 inset-x-0 z-40 ${
        scrolled || mobileOpen ? 'is-solid' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 h-20 flex items-center justify-between gap-6">
        <a
          href="#home"
          className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-[#51463D]"
          aria-label={`${BRAND.name} — Back to top`}
          onClick={closeMenu}
        >
          <Wordmark />
        </a>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isCurrent = activeHash === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isCurrent ? 'page' : undefined}
                className={`nav-link font-sans text-[12px] uppercase tracking-[0.16em] transition-colors duration-300 ${
                  isCurrent
                    ? 'text-[#292824] font-medium'
                    : 'text-[#51463D] hover:text-[#292824]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 bg-[#292824] text-[#F5F2EC] hover:bg-[#51463D] transition-colors duration-300 font-sans text-[11px] uppercase tracking-[0.18em] font-medium"
          >
            Discuss Your Project
          </a>

          <button
            ref={toggleBtnRef}
            type="button"
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#292824] hover:bg-[#E7DED2]/60 transition-colors"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <div
        id="mobile-navigation"
        hidden={!mobileOpen}
        className="lg:hidden fixed inset-x-0 top-20 bottom-0 z-40 bg-[#F5F2EC] border-t border-[#B7A99A]/30 px-6 py-8 flex flex-col justify-between overflow-y-auto"
      >
        <nav className="flex flex-col divide-y divide-[#B7A99A]/25" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item, idx) => (
            <a
              key={item.href}
              ref={idx === 0 ? firstMobileLinkRef : undefined}
              href={item.href}
              onClick={closeMenu}
              className="py-4 font-serif text-2xl text-[#292824] hover:text-[#51463D] transition-colors flex items-center justify-between"
            >
              <span>{item.label}</span>
              <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-[#B7A99A]">
                0{idx + 1}
              </span>
            </a>
          ))}
        </nav>

        <div className="pt-8 space-y-4 border-t border-[#B7A99A]/30">
          <a
            href="#contact"
            onClick={closeMenu}
            className="w-full inline-flex items-center justify-center px-6 py-3.5 bg-[#292824] text-[#F5F2EC] hover:bg-[#51463D] transition-colors font-sans text-xs uppercase tracking-[0.18em]"
          >
            Discuss Your Project
          </a>
          <div className="flex items-center justify-between text-xs text-[#51463D]">
            <a href={`mailto:${BRAND.email}`} className="underline underline-offset-4">
              {BRAND.email}
            </a>
            <span>{BRAND.trustStatus}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
