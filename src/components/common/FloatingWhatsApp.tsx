import { useEffect, useState } from 'react';
import { companyConfig } from '../../config/company';
import { COOKIE_NOTICE_DISMISSED_EVENT, COOKIE_NOTICE_STORAGE_KEY } from './CookieNotice';

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.76.46 3.49 1.34 5.01L2 22l5.1-1.34a10 10 0 0 0 4.94 1.3h.01c5.52 0 10.01-4.49 10.01-10.02C22.06 6.49 17.56 2 12.04 2Zm5.84 14.12c-.25.7-1.45 1.34-2 1.42-.51.08-1.16.11-1.87-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.3-5.07-4.5-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .39 0 .57.01.18.01.43-.07.67.51.25.6.84 2.06.91 2.21.07.15.12.33.02.53-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.39 1.47.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.96.3.15.5.22.57.35.07.12.07.72-.18 1.42Z" />
    </svg>
  );
}

export function FloatingWhatsApp() {
  const [cookieVisible, setCookieVisible] = useState(false);

  useEffect(() => {
    try {
      setCookieVisible(!window.localStorage.getItem(COOKIE_NOTICE_STORAGE_KEY));
    } catch {
      setCookieVisible(true);
    }

    function onDismissed() {
      setCookieVisible(false);
    }

    window.addEventListener(COOKIE_NOTICE_DISMISSED_EVENT, onDismissed);
    return () => window.removeEventListener(COOKIE_NOTICE_DISMISSED_EVENT, onDismissed);
  }, []);

  const { displayNumber, href } = companyConfig.whatsApp;

  return (
    <div
      className={`fixed right-4 sm:right-6 z-30 no-print transition-[bottom] duration-300 ease-out ${
        cookieVisible ? 'bottom-[120px] sm:bottom-[68px]' : 'bottom-5 sm:bottom-6'
      }`}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Contact via WhatsApp at ${displayNumber}`}
        className="inline-flex items-center justify-center w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-[0_10px_28px_rgba(37,211,102,0.38)] hover:shadow-[0_12px_32px_rgba(37,211,102,0.48)] transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B1220]"
      >
        <WhatsAppIcon className="w-7 h-7 sm:w-[30px] sm:h-[30px]" />
      </a>
    </div>
  );
}
