import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUp, ArrowUpRight, ExternalLink, Mail, MapPin, Menu, X } from 'lucide-react';
import { companyConfig } from '../config/company';
import { CookieNotice } from '../components/common/CookieNotice';
import { FloatingWhatsApp } from '../components/common/FloatingWhatsApp';
import { useRfqModal } from '../context/RfqModalContext';
import { RequestQuoteModal } from '../components/rfq/RequestQuoteModal';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about-us', label: 'About Us' },
  { to: '/products', label: 'Products & Sourcing' },
  { to: '/contact-us', label: 'Contact Us' },
];

export function SiteLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const { pathname } = useLocation();
  const { openRfq } = useRfqModal();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onScroll() {
      const y = window.scrollY;
      setScrolled(y > 8);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F8] text-[#334155]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-[#0B1220] focus:text-white focus:text-sm focus:rounded-xl"
      >
        Skip to main content
      </a>

      {/* Executive Full-Width Navigation Bar with Segmented Dock */}
      <header
        className={`sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b transition-colors duration-200 no-print relative ${
          scrolled ? 'border-[#CBD5E1] shadow-[0_4px_24px_rgba(11,18,32,0.06)]' : 'border-[#E2E6EC]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-[82px] flex items-center justify-between gap-4">
          {/* Left Zone: Unaltered Logo + Part of Terra Axis Group + Quiet Office Metadata */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="flex flex-col items-start shrink-0">
              <Link
                to="/"
                aria-label="Gulf Minerals International Trading LLC — Home"
                className="flex items-center shrink-0 focus-visible:outline-offset-4"
              >
                <img
                  src={companyConfig.logoPath}
                  alt={companyConfig.logoAlt}
                  className="h-9 sm:h-10 lg:h-[42px] w-auto object-contain block mix-blend-multiply"
                  loading="eager"
                  decoding="sync"
                />
              </Link>
              <a
                href={companyConfig.parentGroup.url}
                target="_blank"
                rel="noopener"
                className="mt-0.5 pl-0.5 text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A5F0E] hover:text-[#0B1220] transition-colors whitespace-nowrap leading-none"
              >
                Part of {companyConfig.parentGroup.name}
              </a>
            </div>
          </div>

          {/* Right Zone: Right-Aligned Minimalist Underline Navigation + Request for Quote */}
          <div className="flex items-center gap-5 lg:gap-7 shrink-0 ml-auto">
            <nav
              aria-label="Primary"
              className="hidden lg:flex items-center gap-7"
            >
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `relative py-2 text-[14px] whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'text-[#0B1220] font-semibold'
                        : 'text-[#5A6578] font-medium hover:text-[#0B1220]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{item.label}</span>
                      {isActive && (
                        <motion.span
                          layoutId="nav-underline-bar"
                          transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                          className="absolute left-0 right-0 -bottom-[1px] h-[2px] rounded-full bg-[#8A5F0E]"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <span className="hidden lg:block h-5 w-px bg-[#E2E6EC]" aria-hidden="true" />

            <button
              type="button"
              onClick={() => openRfq()}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-semibold text-white bg-[#0B1220] hover:bg-[#162238] rounded-xl transition-colors whitespace-nowrap shrink-0 group cursor-pointer"
            >
              <span>Request for Quote</span>
              <ArrowUpRight
                className="w-4 h-4 text-[#E0AE48] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E2E6EC] text-[#0B1220] hover:bg-[#F5F6F8] transition-colors cursor-pointer"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Subtle Bottom Scroll-Progress Hairline */}
        <div className="absolute left-0 right-0 bottom-0 h-[2px] bg-transparent pointer-events-none">
          <div
            className="h-full bg-[#8A5F0E] transition-[width] duration-75"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div
            id="mobile-nav-drawer"
            className="lg:hidden border-t border-[#E2E6EC] bg-white"
          >
            <nav aria-label="Mobile navigation" className="px-5 py-4 flex flex-col">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `py-3 text-base font-medium border-b border-[#E2E6EC] transition-colors ${
                      isActive ? 'text-[#0B1220] font-semibold' : 'text-[#5A6578] hover:text-[#0B1220]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="pt-4 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openRfq();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0B1220] rounded-xl hover:bg-[#162238] transition-colors cursor-pointer"
                >
                  <span>Request for Quote</span>
                  <ArrowUpRight className="w-4 h-4 text-[#E0AE48]" aria-hidden="true" />
                </button>
                <a
                  href={`mailto:${companyConfig.publicEmail}`}
                  className="flex items-center justify-center gap-2 text-xs text-[#5A6578] py-1"
                >
                  <Mail className="w-3.5 h-3.5 text-[#8A5F0E]" aria-hidden="true" />
                  <span>{companyConfig.publicEmail} · Sohar, Oman</span>
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Ultra-Modern Obsidian Carbon Footer */}
      <footer className="bg-[#0B1220] text-slate-300 mt-10 rounded-t-[28px] overflow-hidden no-print obsidian-mesh">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-12 gap-12 lg:gap-10">
            {/* Brand column */}
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-block bg-white px-4 py-3 rounded-xl">
                <img
                  src={companyConfig.logoPath}
                  alt={companyConfig.logoAlt}
                  className="h-10 w-auto object-contain block"
                  loading="lazy"
                />
              </div>
              <p className="text-sm leading-relaxed max-w-sm text-slate-300">
                Oman-based mineral trading and international procurement company supplying industrial commodities and sourcing solutions from Sohar.
              </p>
              <a
                href={companyConfig.parentGroup.url}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E0AE48] hover:text-white transition-colors"
              >
                <span>Part of {companyConfig.parentGroup.name}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-3">
              <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#E0AE48] mb-5">
                Quick Links
              </h2>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link
                    to="/products"
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    Products &amp; Sourcing
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact-us"
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    Contact Us
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openRfq()}
                    className="font-semibold text-[#E0AE48] hover:text-white transition-colors cursor-pointer"
                  >
                    Request for Quote
                  </button>
                </li>
              </ul>
            </div>

            {/* Sohar Office */}
            <div className="lg:col-span-4 space-y-4">
              <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#E0AE48] mb-5">
                Sohar Office
              </h2>
              <address className="not-italic text-sm leading-relaxed space-y-1 text-slate-300">
                <p className="font-semibold text-white">{companyConfig.addressLine1}</p>
                <p>{companyConfig.addressLine2}</p>
                <p>{companyConfig.addressLine3}</p>
              </address>
              <div className="space-y-2.5 pt-2 text-sm">
                <a
                  href={`mailto:${companyConfig.publicEmail}`}
                  className="flex items-center gap-2 text-white font-semibold hover:text-[#E0AE48] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#E0AE48] shrink-0" aria-hidden="true" />
                  <span>{companyConfig.publicEmail}</span>
                </a>
                <a
                  href={companyConfig.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-200 hover:text-[#E0AE48] underline underline-offset-4 transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#E0AE48] shrink-0" aria-hidden="true" />
                  <span>View Location</span>
                </a>
                {companyConfig.showGroupWhatsApp && (
                  <div className="pt-2 border-t border-white/10 text-xs">
                    <p className="text-slate-400">{companyConfig.groupWhatsApp.label}</p>
                    <a
                      href={companyConfig.groupWhatsApp.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white font-semibold hover:text-[#E0AE48]"
                    >
                      {companyConfig.groupWhatsApp.displayNumber}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <p>All rights reserved © {currentYear} {companyConfig.legalName}</p>
            <div className="flex flex-wrap items-center gap-6">
              <Link to="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
                Terms &amp; Conditions
              </Link>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 text-white font-semibold hover:text-[#E0AE48] transition-colors cursor-pointer"
              >
                <span>Back to Top</span>
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
          <p className="mt-3 text-left sm:text-right text-[11px] text-slate-400">
            Digital Experience by Azaroth Tech-Hive
          </p>
        </div>
      </footer>

      <RequestQuoteModal />
      <FloatingWhatsApp />
      <CookieNotice />
    </div>
  );
}
