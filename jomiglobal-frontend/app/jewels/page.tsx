"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { catalogApi, type Product } from "../../lib/catalog-api";

function formatPrice(price: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(price));
}

function getPageNumber(nextUrl: string | null): number | null {
  if (!nextUrl) return null;

  const page = new URL(nextUrl, "http://localhost").searchParams.get("page");
  const parsedPage = Number(page);

  return Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : null;
}

export default function JewelsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextPage, setNextPage] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    void catalogApi
      .productsPage({
        category: "accessories",
        page: 1,
      })
      .then((response) => {
        if (!active) return;

        setProducts(response.results);
        setHasMore(Boolean(response.next));
        setNextPage(getPageNumber(response.next));
        setHasError(false);
      })
      .catch(() => {
        if (active) {
          setHasError(true);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleLoadMore() {
    if (!hasMore || !nextPage || isLoadingMore) return;

    setIsLoadingMore(true);
    setLoadMoreError(false);

    try {
      const response = await catalogApi.productsPage({
        category: "accessories",
        page: nextPage,
      });

      setProducts((currentProducts) => [
        ...currentProducts,
        ...response.results,
      ]);
      setHasMore(Boolean(response.next));
      setNextPage(getPageNumber(response.next));
    } catch {
      setLoadMoreError(true);
    } finally {
      setIsLoadingMore(false);
    }
  }

  return (
    <div className="bg-white text-[#3a3a3c]">
      <main>
        <section className="relative flex min-h-[800px] items-end overflow-hidden bg-[#17110a] pb-14 text-white sm:items-center sm:pb-0">
          <div
            className="absolute inset-y-0 right-0 w-full bg-cover bg-center sm:w-[56%]"
            style={{
              backgroundImage: 'url("/jewels.jpg")',
              backgroundPosition: "center 18%",
            }}
          />

          <div className="absolute inset-0 bg-[linear-gradient(90deg,#17110a_0%,rgba(23,17,10,0.45)_48%,rgba(23,17,10,0.05)_80%)] sm:hidden" />
          <div className="absolute inset-y-0 left-0 hidden w-[72%] bg-[linear-gradient(90deg,#17110a_0%,rgba(23,17,10,0.72)_50%,transparent_100%)] sm:block" />

          <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 sm:px-10">
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#fcc542]">
              Jomi Jewels
            </p>

            <h1 className="mt-4 max-w-2xl font-[family:var(--font-display)] text-5xl font-medium leading-[0.95] sm:text-7xl lg:text-8xl">
              The finishing
              <br />
              touch.
            </h1>
          </div>
        </section>

        <section className="mx-auto max-w-[1280px] px-5 py-12 sm:px-10 sm:py-16">
          <div className="flex flex-wrap gap-2 border-b border-[#e6e6e6] pb-8">
            <span className="rounded-full bg-[#3a3a3c] px-4 py-2 text-sm text-[#fcc542]">
              All
            </span>

            {["Jewellery", "Accessories", "Watches", "Bags", "Gift Sets"].map(
              (label) => (
                <span
                  key={label}
                  className="rounded-full border border-[#cfcfcf] px-4 py-2 text-sm"
                >
                  {label}
                </span>
              ),
            )}
          </div>

          <div className="mt-8 flex items-center justify-between border-b border-[#e6e6e6] pb-4 text-sm text-[#555]">
            <span>
              {isLoading
                ? "Loading products…"
                : `${products.length} ${
                    products.length === 1 ? "product" : "products"
                  } shown`}
            </span>

            <span>Sort: Newest</span>
          </div>

          {hasError ? (
            <p className="py-16 text-center text-sm text-red-700">
              Products could not load. Please refresh the page.
            </p>
          ) : !isLoading && products.length === 0 ? (
            <div className="py-20 text-center">
              <h2 className="font-[family:var(--font-display)] text-4xl text-[#17110a]">
                New pieces are arriving soon.
              </h2>

              <Link
                className="mt-5 inline-block border-b border-[#c88e20] pb-1 text-xs font-medium uppercase tracking-[0.14em]"
                href="/shop?category=accessories"
              >
                View all accessories
              </Link>
            </div>
          ) : (
            <>
              <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
                {products.map((product) => (
                  <Link
                    key={product.id}
                    className="group block"
                    href={`/products/${product.slug}`}
                  >
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#fff8e1]">
                      {product.primary_image ? (
                        <img
                          alt={product.primary_image.alt_text || product.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          src={product.primary_image.image_url}
                        />
                      ) : (
                        <div className="flex h-full items-end bg-[radial-gradient(circle_at_75%_80%,rgba(252,197,66,0.65),transparent_22%),linear-gradient(135deg,#fff8e1_0%,#f8f1e8_65%,#d9c59a_100%)] p-6">
                          <p className="font-[family:var(--font-display)] text-3xl text-[#17110a]">
                            {product.brand || "Jomi Jewels"}
                          </p>
                        </div>
                      )}

                      {product.is_featured && (
                        <span className="absolute left-3 top-3 rounded-full bg-[#17110a] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#fcc542]">
                          New
                        </span>
                      )}
                    </div>

                    <div className="pt-4">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="font-[family:var(--font-display)] text-2xl leading-tight text-[#17110a] transition group-hover:text-[#9a6a0a]">
                          {product.name}
                        </h2>

                        <p className="shrink-0 text-sm text-[#555]">
                          {formatPrice(product.price)}
                        </p>
                      </div>

                      {product.short_description && (
                        <p className="mt-2 text-xs leading-5 text-[#555]">
                          {product.short_description}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>

              {hasMore && (
                <div className="mt-14 text-center">
                  {loadMoreError && (
                    <p className="mb-4 text-sm text-red-700">
                      More products could not load. Please try again.
                    </p>
                  )}

                  <button
                    className="border border-[#17110a] px-8 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#17110a] transition hover:bg-[#17110a] hover:text-[#fcc542] disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={isLoadingMore}
                    onClick={handleLoadMore}
                    type="button"
                  >
                    {isLoadingMore ? "Loading pieces…" : "Load more pieces"}
                  </button>
                </div>
              )}

              {!isLoading && !hasMore && products.length > 0 && (
                <p className="mt-14 text-center text-xs uppercase tracking-[0.16em] text-[#777]">
                  You have seen the collection.
                </p>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
