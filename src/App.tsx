import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { RfqModalProvider, useRfqModal } from './context/RfqModalContext';
import { SiteLayout } from './layouts/SiteLayout';
import type { RequirementTypeId } from './data/quotationOptions';

const HomePage = lazy(() => import('./pages/HomePage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RfqRouteRedirect() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { openRfq } = useRfqModal();

  useEffect(() => {
    const rawType = searchParams.get('type');
    const type: RequirementTypeId | undefined =
      rawType === 'china-sourcing' || rawType === 'other' || rawType === 'minerals'
        ? rawType
        : undefined;
    openRfq({
      type,
      product: searchParams.get('product'),
      category: searchParams.get('category'),
    });
    navigate('/', { replace: true });
  }, [searchParams, navigate, openRfq]);

  return null;
}

function RouteFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-white" role="status" aria-live="polite">
      <div className="flex items-center gap-3 text-sm text-[#5A6B80]">
        <span className="w-4 h-4 border-2 border-[#0B284D]/20 border-t-[#0B284D] rounded-full animate-spin" aria-hidden="true" />
        <span>Loading page…</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <RfqModalProvider>
          <BrowserRouter>
            <ScrollToTop />
            <SiteLayout>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about-us" element={<AboutPage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/products/:slug" element={<ProductDetailPage />} />
                  <Route path="/china-sourcing" element={<Navigate to="/products#sourcing" replace />} />
                  <Route path="/sourcing" element={<Navigate to="/products#sourcing" replace />} />
                  <Route path="/request-quote" element={<RfqRouteRedirect />} />
                  <Route path="/contact-us" element={<ContactPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms-and-conditions" element={<TermsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </SiteLayout>
          </BrowserRouter>
        </RfqModalProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
