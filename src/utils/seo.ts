import { companyConfig, SITE_URL } from '../config/company';

export interface StructuredDataBlock {
  '@context': 'https://schema.org';
  '@type': string;
  [key: string]: unknown;
}

export function buildOrganizationJsonLd(): StructuredDataBlock {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: companyConfig.legalName,
    alternateName: companyConfig.shortName,
    url: SITE_URL || undefined,
    email: companyConfig.publicEmail,
    logo: SITE_URL ? `${SITE_URL}${companyConfig.logoPath}` : companyConfig.logoPath,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'North Al Batinah Governorate, P.O. Box 80',
      addressLocality: companyConfig.city,
      postalCode: companyConfig.postalCode,
      addressCountry: 'OM',
    },
    parentOrganization: {
      '@type': 'Organization',
      name: companyConfig.parentGroup.name,
      url: companyConfig.parentGroup.url,
    },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>): StructuredDataBlock {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: SITE_URL ? `${SITE_URL}${item.path}` : item.path,
    })),
  };
}

export function buildProductJsonLd(product: {
  name: string;
  overview: string;
  slug: string;
  categoryLabel: string;
  image?: string;
}): StructuredDataBlock {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.overview,
    category: product.categoryLabel,
    url: SITE_URL ? `${SITE_URL}/products/${product.slug}` : `/products/${product.slug}`,
    ...(product.image
      ? { image: SITE_URL ? `${SITE_URL}${product.image}` : product.image }
      : {}),
    brand: {
      '@type': 'Brand',
      name: companyConfig.legalName,
    },
  };
}
