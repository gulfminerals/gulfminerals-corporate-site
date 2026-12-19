"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  formula: string;
  category: string;
  summary: string;
  forms: string;
  packagingOptions: string;
  imageUrl: string;
}

export default function ProductsCatalog({ products }: { products: CatalogProduct[] }) {
  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category));
    return ["All", ...Array.from(set)];
  }, [products]);

  const [selected, setSelected] = useState("All");

  const filtered =
    selected === "All" ? products : products.filter((p) => p.category === selected);

  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Filter commodities by category">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selected === cat}
            className={`tab ${selected === cat ? "active" : ""}`}
            onClick={() => setSelected(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid">
        {filtered.map((product) => (
          <article
            className="card product-card"
            key={product.id}
            style={{ padding: 0, overflow: "hidden" }}
          >
            <a href={`/products/${product.slug}`} style={{ display: "block" }}>
              <Image
                src={product.imageUrl}
                alt={product.name}
                width={600}
                height={360}
                style={{ width: "100%", height: 180, objectFit: "cover", display: "block" }}
              />
            </a>
            <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
              <div className="product-meta">
                <span className="category-tag">{product.category}</span>
                <span className="formula-tag">{product.formula}</span>
              </div>
              <h3>
                <a href={`/products/${product.slug}`}>{product.name}</a>
              </h3>
              <p style={{ fontSize: 14 }}>{product.summary}</p>
              <p style={{ fontSize: 12, fontWeight: 600, color: "var(--ink)" }}>
                Forms: {product.forms}
              </p>
              <div style={{ display: "flex", gap: 10, marginTop: "auto", paddingTop: 8 }}>
                <a className="btn sm secondary" href={`/products/${product.slug}`}>
                  View Specs
                </a>
                <a
                  className="btn sm"
                  href={`/quote?product=${encodeURIComponent(product.name)}`}
                >
                  Request Quote
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
