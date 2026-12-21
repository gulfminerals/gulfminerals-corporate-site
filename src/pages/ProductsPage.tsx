import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { companyConfig } from '../config/company';
import {
  PRODUCT_FILTER_CATEGORIES,
  products,
  type ProductCategoryFilter,
} from '../data/products';
import { CHINA_SOURCING_CATEGORIES } from '../data/quotationOptions';
import { chinaSourcingCapabilities, routeSeoMap } from '../data/siteContent';
import { buildBreadcrumbJsonLd } from '../utils/seo';
import { Seo } from '../components/common/Seo';
import { PageHeader } from '../components/common/PageHeader';
import { SmartImage } from '../components/common/SmartImage';
import { ProductCard } from '../components/products/ProductCard';
import { useRfqModal } from '../context/RfqModalContext';

const sourcingCategoriesDisplay = CHINA_SOURCING_CATEGORIES.filter((c) => c !== 'Other');

export default function ProductsPage() {
  const [activeFilter, setActiveFilter] = useState<ProductCategoryFilter>('All');
  const { openRfq } = useRfqModal();
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    }
  }, [hash]);

  const seo = routeSeoMap['/products'];
  const jsonLd = useMemo(
    () => [
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Products & Sourcing', path: '/products' },
      ]),
    ],
    [],
  );

  const catalogProducts = useMemo(
    () => products.filter((p) => p.isCoreCommodity),
    [],
  );

  const filterCategories = useMemo(
    () => PRODUCT_FILTER_CATEGORIES.filter((c) => c !== 'Custom Requirements'),
    [],
  );

  const filteredProducts = useMemo(() => {
    if (activeFilter === 'All') return catalogProducts;
    return catalogProducts.filter((p) => p.filterGroup === activeFilter);
  }, [activeFilter, catalogProducts]);

  return (
    <>
      <Seo title={seo.title} description={seo.description} path="/products" jsonLd={jsonLd} />

      <PageHeader
        kicker="Portfolio & Procurement"
        title="Products & Sourcing"
        description="Six core mineral and industrial commodities alongside requirement-based international product sourcing coordinated from Sohar, Sultanate of Oman. All specifications, grades, packaging, origins and availability remain subject to confirmation."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Products & Sourcing' },
        ]}
      />

      {/* Section 1: Core Commodities */}
      <section id="commodities" className="py-12 lg:py-16 bg-white scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#E2E6EC]">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#8A5F0E] mb-1.5">
                01 · Core Portfolio
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220] tracking-tight">
                Minerals &amp; Industrial Commodities
              </h2>
            </div>
            <a
              href="#sourcing"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8A5F0E] hover:text-[#0B1220] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Jump to Sourcing</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          {/* Interactive category filter controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div
              role="tablist"
              aria-label="Filter products by category"
              className="flex flex-wrap items-center gap-2"
            >
              {filterCategories.map((category) => {
                const isActive = category === activeFilter;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(category)}
                    className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#0B1220] border-[#0B1220] text-white'
                        : 'bg-white border-[#E2E6EC] text-[#4A5568] hover:border-[#0B1220] hover:text-[#0B1220]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#5A6578] font-mono tabular-nums whitespace-nowrap">
              Showing {filteredProducts.length} of {catalogProducts.length}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: International Sourcing (merged cleanly with zero redundancy) */}
      <section
        id="sourcing"
        className="py-14 lg:py-20 bg-[#F5F6F8] border-t border-[#E2E6EC] scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Split Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 space-y-5 flex flex-col justify-center">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#8A5F0E]">
                02 · Procurement
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1220] tracking-tight">
                Requirement-Based Sourcing
              </h2>
              <p className="text-base text-[#4A5568] leading-relaxed">
                Alongside our six core commodities, Gulf Minerals coordinates supplier identification and bulk product sourcing from China and international manufacturing hubs based on your exact specifications, target quantities and destination.
              </p>
              <p className="text-sm text-[#5A6578] leading-relaxed">
                Lead times, sample availability, pricing and compliance documentation are confirmed in writing per enquiry prior to order commitment.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => openRfq({ type: 'china-sourcing' })}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#0B1220] text-white rounded-xl hover:bg-[#162238] transition-colors cursor-pointer"
                >
                  <span>Submit Sourcing Requirement</span>
                  <ArrowRight className="w-4 h-4 text-[#E0AE48]" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <SmartImage
                src={companyConfig.assets.heroChinaSourcing}
                alt="International container port handling export shipments from manufacturing hubs"
                tone="steel"
                icon="boxes"
                className="w-full h-full min-h-[280px] rounded-2xl border border-[#E2E6EC]"
              />
            </div>
          </div>

          {/* 6 Sourcing Capabilities */}
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220] mb-6">
              Sourcing Capabilities
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {chinaSourcingCapabilities.map((cap, idx) => (
                <div
                  key={cap.title}
                  className="bg-white border border-[#E2E6EC] rounded-2xl p-6 space-y-2"
                >
                  <span className="font-mono text-xs font-medium text-[#8A5F0E] tabular-nums">
                    0{idx + 1}
                  </span>
                  <h4 className="font-display text-lg font-bold text-[#0B1220]">
                    {cap.title}
                  </h4>
                  <p className="text-sm text-[#4A5568] leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Product Categories Covered */}
          <div>
            <div className="max-w-2xl mb-6">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220]">
                Product Categories Covered
              </h3>
              <p className="text-sm sm:text-base text-[#4A5568] mt-1.5 leading-relaxed">
                Select any category below to open the Request for Quote popup with your category preselected.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {sourcingCategoriesDisplay.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => openRfq({ type: 'china-sourcing', category })}
                  className="group bg-white border border-[#E2E6EC] rounded-xl px-5 py-3.5 flex items-center justify-between gap-3 hover:border-[#0B1220] transition-colors text-left cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#0B1220]">
                    <CheckCircle2 className="w-4 h-4 text-[#8A5F0E] shrink-0" aria-hidden="true" />
                    <span>{category}</span>
                  </span>
                  <ArrowRight
                    className="w-4 h-4 text-[#5A6578] group-hover:text-[#0B1220] shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
