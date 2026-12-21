import { Link } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import { Seo } from '../components/common/Seo';

export default function NotFoundPage() {
  return (
    <>
      <Seo
        title="Page Not Found | Gulf Minerals International Trading LLC"
        description="The requested page could not be found on the Gulf Minerals International Trading LLC website."
        path="/404"
      />
      <section className="py-24 lg:py-32 bg-[#F5F6F8] topo-pattern">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <p className="font-mono text-sm font-medium text-[#8A5F0E] tracking-wider">404</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1220] tracking-tight">
            Page not found
          </h1>
          <p className="text-base text-[#4A5568] leading-relaxed">
            The page you requested could not be located. You can return to the homepage or explore our mineral commodities and sourcing pages.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#0B1220] text-white rounded hover:bg-[#162238] transition-colors"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Return Home</span>
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[#E2E6EC] bg-white text-[#0B1220] rounded hover:bg-[#EEF1F5] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>View Products</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
