import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { getProductBySlug, getRelatedProducts } from '../data/products';
import { buildBreadcrumbJsonLd, buildProductJsonLd } from '../utils/seo';
import { Seo } from '../components/common/Seo';
import { PageHeader } from '../components/common/PageHeader';
import { SmartImage, type VisualIconKey } from '../components/common/SmartImage';
import { ProductCard } from '../components/products/ProductCard';
import NotFoundPage from './NotFoundPage';
import { useRfqModal } from '../context/RfqModalContext';

const iconForSlug: Record<string, VisualIconKey> = {
  sulphur: 'flask',
  'chrome-ore': 'mountain',
  bitumen: 'droplets',
  urea: 'box',
  'manganese-ore': 'layers',
  'iron-ore': 'mountain',
  'other-minerals': 'compass',
};

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { openRfq } = useRfqModal();
  const product = slug ? getProductBySlug(slug) : undefined;

  const related = useMemo(() => (slug ? getRelatedProducts(slug, 3) : []), [slug]);

  const jsonLd = useMemo(() => {
    if (!product) return [];
    return [
      buildProductJsonLd({
        name: product.name,
        overview: product.overview,
        slug: product.slug,
        categoryLabel: product.categoryLabel,
        image: product.image,
      }),
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Products', path: '/products' },
        { name: product.name, path: `/products/${product.slug}` },
      ]),
    ];
  }, [product]);

  if (!product) {
    return <NotFoundPage />;
  }

  return (
    <>
      <Seo
        title={product.seoTitle}
        description={product.seoDescription}
        path={`/products/${product.slug}`}
        jsonLd={jsonLd}
      />

      <PageHeader
        kicker={product.categoryLabel}
        title={product.name}
        description={product.shortApplications}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Products', to: '/products' },
          { label: product.name },
        ]}
      />

      <section className="py-14 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B1220] hover:text-[#8A5F0E] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to All Products</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <SmartImage
                src={product.image}
                alt={product.imageAlt}
                tone={product.visualTone}
                icon={iconForSlug[product.slug] || 'layers'}
                label={product.motifLabel}
                className="aspect-[4/3] w-full rounded-2xl border border-[#E2E6EC]"
                loading="eager"
              />
            </div>

            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#0B1220]">Overview</h2>
                <p className="text-base text-[#4A5568] leading-relaxed">
                  {product.overview}
                </p>
              </div>

              <div className="space-y-3 pt-6 border-t border-[#E2E6EC]">
                <h2 className="font-display text-lg font-bold text-[#0B1220]">
                  Common Applications
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#4A5568]">
                  {product.applications.map((app) => (
                    <li key={app} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#8A5F0E] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{app}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#F5F6F8] border border-[#E2E6EC] rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-[#0B1220]">
                    Enquiry Options
                  </h2>
                  <span className="text-xs text-[#8A5F0E] font-medium">
                    Subject to commercial confirmation
                  </span>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
                  <div>
                    <dt className="text-xs text-[#5A6578]">Specification &amp; Grades</dt>
                    <dd className="font-bold text-[#0B1220] mt-0.5">
                      {product.enquiryMeta.grades}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6578]">Preferred Packaging Options</dt>
                    <dd className="font-bold text-[#0B1220] mt-0.5">
                      {product.packagingOptions.join(', ')} (subject to confirmation)
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6578]">Quantity &amp; Frequency</dt>
                    <dd className="font-bold text-[#0B1220] mt-0.5">
                      Customer requirement — available upon enquiry
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6578]">Origin &amp; Availability</dt>
                    <dd className="font-bold text-[#0B1220] mt-0.5">
                      {product.enquiryMeta.origin}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6578]">Certificates</dt>
                    <dd className="font-bold text-[#0B1220] mt-0.5">
                      {product.enquiryMeta.certificates}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openRfq({ type: 'minerals', product: product.slug })}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#0B1220] text-white rounded hover:bg-[#162238] transition-colors cursor-pointer"
                >
                  <span>Request for Quote ({product.name})</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <Link
                  to="/contact-us"
                  className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold border border-[#E2E6EC] text-[#0B1220] rounded hover:bg-[#EEF1F5] transition-colors"
                >
                  General Enquiry
                </Link>
              </div>
            </div>
          </div>

          {/* Related Commodities */}
          <div className="mt-20 pt-14 border-t border-[#E2E6EC]">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="font-display text-2xl font-bold text-[#0B1220]">
                Related Commodities
              </h2>
              <Link
                to="/products"
                className="text-sm font-semibold text-[#0B1220] hover:text-[#8A5F0E] transition-colors"
              >
                All Products
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
