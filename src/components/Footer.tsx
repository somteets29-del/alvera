import { BRAND, NAV_ITEMS, buildWhatsAppUrl } from '../data/content';
import { Wordmark } from './Wordmark';

interface FooterProps {
  onNavigateAdmin: () => void;
}

export function Footer({ onNavigateAdmin }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#292824] text-[#F5F2EC] border-t border-[#51463D]/40 px-5 sm:px-8 lg:px-12 py-16">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-4">
            <Wordmark inverted />
            <p className="font-sans text-sm font-light leading-relaxed text-[#E7DED2]/80 max-w-sm">
              {BRAND.instagramDisplayName}. Thoughtfully furnished interiors, holiday homes,
              investment interiors, and modern finishes.
            </p>
            <p className="inline-block font-sans text-[10px] uppercase tracking-[0.22em] text-[#B7A99A] border border-[#B7A99A]/35 px-3 py-1.5">
              {BRAND.trustStatus}
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-4">
            <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-[#B7A99A]">
              Navigation
            </p>
            <nav aria-label="Footer navigation" className="flex flex-col space-y-2.5">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="font-sans text-sm font-light text-[#E7DED2]/85 hover:text-[#FFFFFF] transition-colors w-fit"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Contact & Social */}
          <div className="md:col-span-4 space-y-4">
            <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-[#B7A99A]">
              Direct Channels
            </p>
            <ul className="space-y-3 font-sans text-sm font-light text-[#E7DED2]/90">
              <li>
                <a
                  href={`mailto:${BRAND.email}`}
                  className="hover:text-[#FFFFFF] underline underline-offset-4 decoration-[#B7A99A]/50 transition-colors"
                >
                  {BRAND.email}
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFFFFF] underline underline-offset-4 decoration-[#B7A99A]/50 transition-colors"
                >
                  WhatsApp: {BRAND.whatsappDisplay}
                </a>
              </li>
              <li>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFFFFF] underline underline-offset-4 decoration-[#B7A99A]/50 transition-colors"
                >
                  Instagram: {BRAND.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-[#51463D]/45 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-sans text-xs text-[#B7A99A]">
          <p>
            © {year} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <span className="uppercase tracking-[0.16em] text-[10px]">{BRAND.trustStatus}</span>
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="uppercase tracking-[0.16em] text-[10px] text-[#E7DED2]/70 hover:text-[#FFFFFF] underline underline-offset-4 transition-colors"
            >
              Studio Admin
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
