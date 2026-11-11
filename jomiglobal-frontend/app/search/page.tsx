"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { catalogApi, type Product } from "@/lib/catalog-api";

function formatPrice(price: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(price));
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void catalogApi
      .products()
      .then(setProducts)
      .finally(() => setIsLoading(false));
  }, []);

  const results = useMemo(() => {
    const search = query.trim().toLowerCase();

    if (!search) {
      return [];
    }

    return products.filter((product) =>
      [
        product.name,
        product.brand,
        product.product_type,
        product.category?.name,
        product.short_description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(search),
    );
  }, [products, query]);

  return (
    <main className="mx-auto min-h-[70vh] max-w-[1280px] px-5 py-12 sm:px-10 lg:py-16">
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#9A6A0A]">
        Find your piece
      </p>

      <h1 className="mt-3 font-serif text-5xl leading-none text-[#17110A] sm:text-6xl">
        Search Jomi
      </h1>

      <label className="mt-10 block max-w-2xl">
        <span className="sr-only">Search products</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search fragrances, accessories, eyewear, or gold"
          className="w-full border-b-2 border-[#17110A] bg-transparent px-0 py-4 text-xl text-[#17110A] outline-none placeholder:text-[#888] focus:border-[#C88E20]"
        />
      </label>

      {isLoading ? (
        <p className="mt-10 text-sm text-[#555]">Loading products…</p>
      ) : null}

      {!isLoading && !query.trim() ? (
        <p className="mt-10 text-sm text-[#555]">
          Start typing to search the collection.
        </p>
      ) : null}

      {!isLoading && query.trim() && results.length === 0 ? (
        <p className="mt-10 text-sm text-[#555]">
          No pieces match “{query}”. Try another search.
        </p>
      ) : null}

      {results.length > 0 ? (
        <section className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((product) => {
            const imageUrl =
              product.primary_image?.image_url ??
              product.images?.[0]?.image_url ??
              null;

            return (
              <article key={product.id}>
                <Link
                  href={`/products/${product.slug}`}
                  className="group block overflow-hidden bg-[#FFF8E1]"
                >
                  {imageUrl ? (
                    <div
                      role="img"
                      aria-label={product.name}
                      className="aspect-[4/5] bg-cover bg-center transition duration-500 group-hover:scale-[1.03]"
                      style={{ backgroundImage: `url("${imageUrl}")` }}
                    />
                  ) : (
                    <div className="flex aspect-[4/5] items-end bg-[radial-gradient(circle_at_70%_75%,rgba(252,197,66,0.65),transparent_22%),linear-gradient(135deg,#FFF8E1_0%,#F8F1E8_65%,#D9C59A_100%)] p-5">
                      <span className="font-serif text-2xl text-[#17110A]">
                        {product.brand || "Jomi Global"}
                      </span>
                    </div>
                  )}
                </Link>

                <div className="pt-4">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#9A6A0A]">
                    {product.category?.name || product.product_type}
                  </p>
                  <div className="mt-2 flex items-start justify-between gap-3">
                    <Link
                      href={`/products/${product.slug}`}
                      className="font-serif text-2xl leading-tight text-[#17110A] hover:text-[#9A6A0A]"
                    >
                      {product.name}
                    </Link>
                    <p className="shrink-0 text-sm font-semibold text-[#17110A]">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : null}
    </main>
  );
}
