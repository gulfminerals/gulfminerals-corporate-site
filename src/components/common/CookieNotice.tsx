import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';

export const COOKIE_NOTICE_STORAGE_KEY = 'gm_cookie_notice_dismissed_v1';
export const COOKIE_NOTICE_DISMISSED_EVENT = 'gm-cookie-notice-dismissed';

export function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const dismissed = window.localStorage.getItem(COOKIE_NOTICE_STORAGE_KEY);
      if (!dismissed) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  function dismiss() {
    setVisible(false);
    try {
      window.localStorage.setItem(COOKIE_NOTICE_STORAGE_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
    window.dispatchEvent(new Event(COOKIE_NOTICE_DISMISSED_EVENT));
  }

  if (!visible) return null;

  return (
    <div
      data-cookie-banner="true"
      role="region"
      aria-label="Cookie notice"
      className="fixed bottom-2.5 left-3 right-3 z-40 no-print pointer-events-none"
    >
      <div className="max-w-[1440px] mx-auto pointer-events-auto rounded-2xl bg-[#0B1220]/95 backdrop-blur-md text-slate-200 border border-white/15 shadow-[0_12px_36px_rgba(11,18,32,0.22)] px-4 sm:px-5 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="text-xs leading-relaxed">
          We use essential storage only to support site functionality. No analytics or advertising cookies are enabled by default.{' '}
          <Link to="/privacy-policy" className="text-[#E0AE48] font-semibold underline underline-offset-2 hover:text-white">
            Privacy Policy
          </Link>
          .
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={dismiss}
            className="px-3.5 py-1.5 text-xs font-semibold bg-[#E0AE48] text-[#0B1220] hover:bg-[#EBC066] rounded-full transition-colors cursor-pointer"
          >
            Understood
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close cookie notice"
            className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
