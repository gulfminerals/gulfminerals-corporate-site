import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { ProductItem } from '../../data/products';
import { SmartImage, type VisualIconKey } from '../common/SmartImage';
import { useRfqModal } from '../../context/RfqModalContext';

interface ProductCardProps {
  product: ProductItem;
}

const iconForSlug: Record<string, VisualIconKey> = {
  sulphur: 'flask',
  'chrome-ore': 'mountain',
  bitumen: 'droplets',
  urea: 'box',
  'manganese-ore': 'layers',
  'iron-ore': 'mountain',
  'other-minerals': 'compass',
};

export function ProductCard({ product }: ProductCardProps) {
  const { openRfq } = useRfqModal();
  return (
    <article className="group bg-white border border-[#E2E6EC] rounded-2xl overflow-hidden flex flex-col hover:border-[#0B1220]/45 transition-colors">
      <Link to={`/products/${product.slug}`} className="block relative overflow-hidden">
        <SmartImage
          src={product.image}
          alt={product.imageAlt}
          tone={product.visualTone}
          icon={iconForSlug[product.slug] || 'layers'}
          label={product.motifLabel}
          className="aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#8A5F0E] tracking-wide">
              {product.categoryLabel}
            </span>
          </div>
          <h3 className="font-display text-xl font-bold text-[#0B1220] leading-snug">
            <Link to={`/products/${product.slug}`} className="hover:text-[#0B1220]/80 transition-colors">
              {product.name}
            </Link>
          </h3>
          <p className="text-sm text-[#4A5568] leading-relaxed">
            {product.shortApplications}
          </p>
          <p className="text-xs text-[#5A6578] pt-1">
            Specifications &amp; availability: <span className="text-[#0B1220]">Available upon enquiry</span>
          </p>
        </div>

        <div className="pt-4 border-t border-[#E7E4DC] flex items-center justify-between gap-2">
          <Link
            to={`/products/${product.slug}`}
            className="text-sm font-semibold text-[#0B1220] hover:text-[#8A5F0E] transition-colors whitespace-nowrap"
          >
            View Product
          </Link>
          <button
            type="button"
            onClick={() => openRfq({ type: 'minerals', product: product.slug })}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1220] hover:text-[#8A5F0E] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Request for Quote</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
