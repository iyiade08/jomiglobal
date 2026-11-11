"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { catalogApi, type Product } from "../../lib/catalog-api";
import { useCartStore } from "../../store/cart-store";
import { useWishlistStore } from "../../store/wishlist-store";

const filters = [
  { label: "All eyewear", value: "" },
  { label: "Sunglasses", value: "sunglasses" },
  { label: "Optical frames", value: "optical" },
  { label: "Blue-light frames", value: "blue-light" },
] as const;

function formatPrice(price: string | number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(price));
}

function getPageNumber(nextUrl: string | null) {
  if (!nextUrl) return null;

  const url = new URL(nextUrl, "http://localhost");
  const page = Number(url.searchParams.get("page") ?? "1");

  return Number.isInteger(page) && page > 0 ? page : null;
}

function getProductBadge(product: Product) {
  if (product.stock_quantity <= 3) return "LOW STOCK";
  if (product.compare_at_price) return "SALE";
  return "NEW";
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z" />
    </svg>
  );
}

export default function JomiXPage() {
  const addCartItem = useCartStore((state) => state.addItem);
  const wishlistItems = useWishlistStore((state) => state.items);
  const addWishlistItem = useWishlistStore((state) => state.addItem);
  const removeWishlistItem = useWishlistStore((state) => state.removeItem);

  const [products, setProducts] = useState<Product[]>([]);
  const [nextPage, setNextPage] = useState<number | null>(null);
  const [activeFilter, setActiveFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        setIsLoading(true);
        setError("");

        const response = await catalogApi.productsPage({
          category: "eyewear",
          page: 1,
        });

        if (!active) return;

        setProducts(response.results);
        setNextPage(getPageNumber(response.next));
      } catch {
        if (active) {
          setError("We could not load the Jomi X collection right now.");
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
    if (!activeFilter) return products;

    return products.filter((product) => {
      const searchableText = [
        product.name,
        product.product_type,
        product.short_description,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(activeFilter);
    });
  }, [activeFilter, products]);

  async function loadMoreProducts() {
    if (!nextPage || isLoadingMore) return;

    try {
      setIsLoadingMore(true);

      const response = await catalogApi.productsPage({
        category: "eyewear",
        page: nextPage,
      });

      setProducts((currentProducts) => [
        ...currentProducts,
        ...response.results.filter(
          (product) =>
            !currentProducts.some(
              (currentProduct) => currentProduct.id === product.id,
            ),
        ),
      ]);
      setNextPage(getPageNumber(response.next));
    } catch {
      setError("We could not load more products. Please try again.");
    } finally {
      setIsLoadingMore(false);
    }
  }

  function isWishlisted(productId: number) {
    return wishlistItems.some((item) => item.productId === productId);
  }

  function toggleWishlist(product: Product) {
    if (isWishlisted(product.id)) {
      removeWishlistItem(product.id);
      return;
    }

    addWishlistItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: String(product.price),
      imageUrl: product.primary_image?.image_url ?? "",
    });
  }

  function quickAdd(product: Product) {
    addCartItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      imageUrl: product.primary_image?.image_url ?? "",
    });
  }

  return (
    <main className="bg-white text-[#20160f]">
      <section
        className="relative overflow-hidden bg-[#17110a] text-white"
        style={{
          background:
            "radial-gradient(circle at 75% 45%, #d39b2d 0%, #70470e 22%, #2d1d0d 48%, #17110a 76%)",
        }}
      >
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-10 lg:px-12 lg:py-28">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#ffc43d]">
            Jomi X
          </p>

          <h1 className="mt-4 max-w-xl font-serif text-5xl leading-[0.92] sm:text-6xl">
            Seen your way.
          </h1>

          <p className="mt-6 max-w-md text-sm leading-6 text-[#f6eadb]">
            Eyewear selected to frame every expression, from everyday confidence
            to statement-making moments.
          </p>

          <Link
            className="mt-8 inline-flex rounded-full bg-[#ffc43d] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#20160f] transition hover:bg-white"
            href="#collection"
          >
            Explore eyewear
          </Link>
        </div>
      </section>

      <section
        className="mx-auto max-w-6xl px-6 py-16 sm:px-10 lg:px-12"
        id="collection"
      >
        <div className="flex flex-col justify-between gap-6 border-b border-[#e6dac8] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#ad7000]">
              Jomi X collection
            </p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">
              Eyewear for every entrance.
            </h2>
          </div>

          <Link
            className="text-xs font-semibold uppercase tracking-[0.14em] underline underline-offset-4"
            href="/shop?category=eyewear"
          >
            View all pieces
          </Link>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          {filters.map((filter) => (
            <button
              className={`rounded-full border px-4 py-2 text-xs transition ${
                activeFilter === filter.value
                  ? "border-[#20160f] bg-[#20160f] text-[#ffc43d]"
                  : "border-[#d9cbb8] bg-white hover:border-[#20160f]"
              }`}
              key={filter.label}
              onClick={() => setActiveFilter(filter.value)}
              type="button"
            >
              {filter.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <p className="py-16 text-sm text-[#765f4d]">
            Loading the Jomi X collection...
          </p>
        ) : null}

        {error ? <p className="py-8 text-sm text-red-700">{error}</p> : null}

        {!isLoading && !error && visibleProducts.length === 0 ? (
          <div className="py-16 text-sm text-[#765f4d]">
            No eyewear products are available yet.
          </div>
        ) : null}

        <div className="mt-10 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {visibleProducts.map((product) => {
            const wished = isWishlisted(product.id);
            const imageUrl = product.primary_image?.image_url;

            return (
              <article className="group" key={product.id}>
                <div className="relative aspect-[4/5] overflow-hidden bg-[#fff3cf]">
                  {imageUrl ? (
                    <img
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      src={imageUrl}
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_center,#f4cc68,#f9edc8_46%,#f6df9c)]">
                      <span className="font-serif text-2xl text-[#986100]">
                        Jomi X
                      </span>
                    </div>
                  )}

                  <span className="absolute left-3 top-3 rounded-full bg-[#20160f] px-3 py-1 text-[10px] font-semibold tracking-[0.1em] text-[#ffc43d]">
                    {getProductBadge(product)}
                  </span>

                  <button
                    aria-label={
                      wished
                        ? `Remove ${product.name} from wishlist`
                        : `Add ${product.name} to wishlist`
                    }
                    className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white transition ${
                      wished
                        ? "text-[#b87900]"
                        : "text-[#20160f] hover:text-[#b87900]"
                    }`}
                    onClick={() => toggleWishlist(product)}
                    type="button"
                  >
                    <HeartIcon filled={wished} />
                  </button>

                  <button
                    className="absolute inset-x-3 bottom-3 translate-y-16 bg-[#20160f] py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#ffc43d] opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100"
                    onClick={() => quickAdd(product)}
                    type="button"
                  >
                    Quick add
                  </button>
                </div>

                <div className="mt-4">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      className="font-serif text-xl leading-tight hover:underline"
                      href={`/products/${product.slug}`}
                    >
                      {product.name}
                    </Link>

                    <p className="shrink-0 text-sm font-semibold">
                      {formatPrice(product.price)}
                    </p>
                  </div>

                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ad7000]">
                    {product.category ? (
                      <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ad7000]">
                        {product.category.name}
                      </p>
                    ) : null}
                  </p>

                  {product.short_description ? (
                    <p className="mt-2 text-sm leading-5 text-[#765f4d]">
                      {product.short_description}
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>

        {nextPage ? (
          <div className="mt-14 text-center">
            <button
              className="rounded-full border border-[#20160f] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition hover:bg-[#20160f] hover:text-[#ffc43d] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isLoadingMore}
              onClick={() => void loadMoreProducts()}
              type="button"
            >
              {isLoadingMore ? "Loading..." : "Load more"}
            </button>
          </div>
        ) : null}
      </section>
    </main>
  );
}
