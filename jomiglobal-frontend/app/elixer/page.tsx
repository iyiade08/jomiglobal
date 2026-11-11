"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { catalogApi, type Product } from "../../lib/catalog-api";
import { useCartStore } from "../../store/cart-store";
import { useWishlistStore } from "../../store/wishlist-store";

const productFilters = [
  { label: "All", value: "" },
  { label: "Eau de Parfum", value: "eau de parfum" },
  { label: "Perfume Oils", value: "perfume oil" },
  { label: "Body Mists", value: "body mist" },
  { label: "Roll-ons", value: "roll-on" },
  { label: "Candles & Diffusers", value: "candles-diffusers" },
  { label: "Gift Sets", value: "gift set" },
] as const;

function formatPrice(price: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(price));
}

function getProductBadge(product: Product) {
  if (product.stock_quantity === 0) return "Sold out";
  if (product.compare_at_price) return "Sale";
  if (product.is_featured) return "New";
  if (product.stock_quantity <= 3) return "Low stock";

  return null;
}

function getPageNumber(nextUrl: string | null) {
  if (!nextUrl) return null;

  const url = new URL(nextUrl, "http://localhost");
  const page = Number(url.searchParams.get("page") ?? "1");

  return Number.isInteger(page) && page > 0 ? page : null;
}

function HeartIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill={filled ? "currentColor" : "none"}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z" />
    </svg>
  );
}

export default function ElixerPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [activeFilter, setActiveFilter] = useState("");
  const [hasMore, setHasMore] = useState(false);
  const [nextPage, setNextPage] = useState<number | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [quickAddedProductId, setQuickAddedProductId] = useState<number | null>(
    null,
  );

  const addCartItem = useCartStore((state) => state.addItem);
  const wishlistItems = useWishlistStore((state) => state.items);
  const addWishlistItem = useWishlistStore((state) => state.addItem);
  const removeWishlistItem = useWishlistStore((state) => state.removeItem);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const response = await catalogApi.productsPage({
          category: "fragrances",
          page: 1,
        });

        if (active) {
          setProducts(response.results);
          setHasMore(Boolean(response.next));
          setNextPage(getPageNumber(response.next));
          setHasError(false);
        }
      } catch {
        if (active) {
          setHasError(true);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const visibleProducts = useMemo(() => {
    if (!activeFilter) {
      return products;
    }

    return products.filter((product) => {
      const searchable = [
        product.product_type,
        product.name,
        product.short_description,
      ]
        .join(" ")
        .toLowerCase();

      if (activeFilter === "candles-diffusers") {
        return searchable.includes("candle") || searchable.includes("diffuser");
      }

      return searchable.includes(activeFilter);
    });
  }, [activeFilter, products]);

  function isWishlisted(productId: number) {
    return wishlistItems.some((item) => item.productId === productId);
  }

  function handleWishlist(product: Product) {
    if (isWishlisted(product.id)) {
      removeWishlistItem(product.id);
      return;
    }

    addWishlistItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      imageUrl: product.primary_image?.image_url ?? "",
    });
  }

  function handleQuickAdd(product: Product) {
    if (product.stock_quantity === 0) return;

    addCartItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      imageUrl: product.primary_image?.image_url ?? "",
    });

    setQuickAddedProductId(product.id);
    window.setTimeout(() => setQuickAddedProductId(null), 1600);
  }

  async function handleLoadMore() {
    if (!nextPage || isLoadingMore) return;

    setIsLoadingMore(true);
    setLoadMoreError(null);

    try {
      const response = await catalogApi.productsPage({
        category: "fragrances",
        page: nextPage,
      });

      setProducts((currentProducts) => [
        ...currentProducts,
        ...response.results,
      ]);
      setHasMore(Boolean(response.next));
      setNextPage(getPageNumber(response.next));
    } catch {
      setLoadMoreError("We could not load more fragrances. Please try again.");
    } finally {
      setIsLoadingMore(false);
    }
  }

  return (
    <main className="bg-white text-[#17110A]">
      <section className="relative min-h-[390px] overflow-hidden bg-[#17110A] text-white sm:min-h-[440px] lg:min-h-[470px]">
        <div
          className="absolute inset-y-0 right-0 w-[68%] bg-cover bg-[center_22%] sm:w-[56%]"
          style={{ backgroundImage: "url('/elixer.jpg')" }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#17110A_0%,#17110A_34%,rgba(23,17,10,0.74)_53%,rgba(23,17,10,0.12)_78%,rgba(23,17,10,0)_100%)]" />

        <div className="relative mx-auto flex min-h-[390px] max-w-[1280px] items-center px-5 py-16 sm:min-h-[440px] sm:px-10 lg:min-h-[470px] lg:px-16">
          <div className="max-w-[510px]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#FFC63D]">
              Jomi Elixer
            </p>

            <h1 className="mt-5 font-serif text-5xl leading-[0.94] tracking-[-0.045em] text-white sm:text-6xl lg:text-7xl">
              Fragrances and
              <br />
              perfume oils.
            </h1>
          </div>
        </div>
      </section>

      <section
        id="elixer-products"
        className="mx-auto max-w-[1280px] px-5 py-16 sm:px-10 sm:py-24 lg:px-16 lg:py-28"
      >
        <div className="flex flex-col justify-between gap-8 border-b border-[#D9CFBF] pb-9 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#A66A00]">
              Jomi Elixer
            </p>

            <h2 className="mt-3 font-serif text-4xl tracking-[-0.035em] sm:text-5xl">
              Find your signature scent.
            </h2>
          </div>

          <Link
            className="text-[11px] font-semibold uppercase tracking-[0.18em] underline underline-offset-4"
            href="/shop?category=fragrances"
          >
            View all fragrances
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {productFilters.map((filter) => {
            const isActive = filter.value === activeFilter;

            return (
              <button
                className={`rounded-full border px-4 py-2 text-xs transition ${
                  isActive
                    ? "border-[#17110A] bg-[#17110A] text-white"
                    : "border-[#CFC5B6] bg-white text-[#17110A] hover:border-[#17110A]"
                }`}
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                type="button"
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <p className="py-20 text-center text-sm text-[#665B51]">
            Loading fragrances…
          </p>
        ) : null}

        {hasError ? (
          <p className="py-20 text-center text-sm text-red-700">
            We could not load fragrances. Please refresh the page.
          </p>
        ) : null}

        {!isLoading && !hasError ? (
          <>
            {visibleProducts.length > 0 ? (
              <div className="mt-10 grid grid-cols-1 gap-x-4 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
                {visibleProducts.map((product) => {
                  const badge = getProductBadge(product);
                  const wishlisted = isWishlisted(product.id);
                  const isSoldOut = product.stock_quantity === 0;

                  return (
                    <article className="group" key={product.id}>
                      <div className="relative overflow-hidden bg-[#F8E9B6]">
                        <Link
                          aria-label={`View ${product.name}`}
                          className="block aspect-[0.78]"
                          href={`/products/${product.slug}`}
                        >
                          {product.primary_image?.image_url ? (
                            <img
                              alt={
                                product.primary_image.alt_text || product.name
                              }
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                              src={product.primary_image.image_url}
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_50%_72%,#F4C54F_0%,#F7D880_13%,#F8E9B6_40%,#F6E7B9_100%)]">
                              <span className="font-serif text-2xl text-[#A66A00]">
                                Jomi
                              </span>
                            </div>
                          )}
                        </Link>

                        {badge ? (
                          <span className="absolute left-3 top-3 rounded-full bg-[#17110A] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#FFC63D]">
                            {badge}
                          </span>
                        ) : null}

                        <button
                          aria-label={
                            wishlisted
                              ? `Remove ${product.name} from wishlist`
                              : `Add ${product.name} to wishlist`
                          }
                          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white transition ${
                            wishlisted
                              ? "text-[#A66A00]"
                              : "text-[#17110A] hover:text-[#A66A00]"
                          }`}
                          onClick={() => handleWishlist(product)}
                          type="button"
                        >
                          <HeartIcon filled={wishlisted} />
                        </button>

                        <button
                          className="absolute bottom-3 left-3 right-3 translate-y-14 bg-[#17110A] px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFC63D] opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-100"
                          disabled={isSoldOut}
                          onClick={() => handleQuickAdd(product)}
                          type="button"
                        >
                          {isSoldOut
                            ? "Sold out"
                            : quickAddedProductId === product.id
                              ? "Added to cart"
                              : "Quick add"}
                        </button>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A66A00]">
                              {product.category?.name ?? "Jomi Elixer"}
                            </p>

                            <h3 className="mt-2 font-serif text-xl leading-tight">
                              <Link
                                className="transition hover:text-[#A66A00]"
                                href={`/products/${product.slug}`}
                              >
                                {product.name}
                              </Link>
                            </h3>
                          </div>

                          <p className="shrink-0 pt-5 text-sm font-semibold">
                            {formatPrice(product.price)}
                          </p>
                        </div>

                        {product.short_description ? (
                          <p className="mt-2 text-sm leading-6 text-[#665B51]">
                            {product.short_description}
                          </p>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="py-20 text-center text-sm text-[#665B51]">
                No fragrances match this filter yet.
              </p>
            )}

            {loadMoreError ? (
              <p className="mt-10 text-center text-sm text-red-700">
                {loadMoreError}
              </p>
            ) : null}

            {hasMore ? (
              <div className="mt-14 flex justify-center">
                <button
                  className="rounded-full border border-[#17110A] px-8 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] transition hover:bg-[#17110A] hover:text-[#FFC63D] disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isLoadingMore}
                  onClick={handleLoadMore}
                  type="button"
                >
                  {isLoadingMore ? "Loading more…" : "Load more"}
                </button>
              </div>
            ) : products.length > 0 ? (
              <p className="mt-14 text-center text-xs uppercase tracking-[0.16em] text-[#665B51]">
                You have seen all available fragrances.
              </p>
            ) : null}
          </>
        ) : null}
      </section>
    </main>
  );
}
