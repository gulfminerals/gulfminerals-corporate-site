import { useEffect } from 'react';
import { SITE_URL } from '../../config/company';
import type { StructuredDataBlock } from '../../utils/seo';

interface SeoProps {
  title: string;
  description: string;
  path: string;
  jsonLd?: StructuredDataBlock[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function Seo({ title, description, path, jsonLd }: SeoProps) {
  useEffect(() => {
    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', 'website');

    const canonicalHref = SITE_URL ? `${SITE_URL.replace(/\/$/, '')}${path}` : path;
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);
    upsertMeta('property', 'og:url', canonicalHref);

    // Clean previous dynamic JSON-LD nodes
    document.head
      .querySelectorAll('script[data-gm-jsonld="true"]')
      .forEach((node) => node.remove());

    if (jsonLd && jsonLd.length > 0) {
      for (const block of jsonLd) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-gm-jsonld', 'true');
        script.textContent = JSON.stringify(block);
        document.head.appendChild(script);
      }
    }

    return () => {
      document.head
        .querySelectorAll('script[data-gm-jsonld="true"]')
        .forEach((node) => node.remove());
    };
  }, [title, description, path, jsonLd]);

  return null;
}
