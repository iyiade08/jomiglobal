"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { catalogApi, type Product } from "../../../lib/catalog-api";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";

function formatPrice(price: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(price));
}

function getProductBadge(product: Product) {
  if (product.stock_quantity <= 0) {
    return "Sold out";
  }

  if (
    product.compare_at_price &&
    Number(product.compare_at_price) > Number(product.price)
  ) {
    return "Sale";
  }

  if (product.is_featured) {
    return "New";
  }

  if (product.stock_quantity <= 5) {
    return "Low stock";
  }

  return null;
}

function HeartIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      className="h-[18px] w-[18px]"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"
      />
    </svg>
  );
}

export function FeaturedProductsSection() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState(false);
  const [quickAddedProductId, setQuickAddedProductId] = useState<number | null>(
    null,
  );

  const carouselRef = useRef<HTMLDivElement>(null);

  const addCartItem = useCartStore((state) => state.addItem);
  const addWishlistItem = useWishlistStore((state) => state.addItem);
  const removeWishlistItem = useWishlistStore((state) => state.removeItem);
  const wishlistItems = useWishlistStore((state) => state.items);

  useEffect(() => {
    void catalogApi
      .products({ featured: true })
      .then(setProducts)
      .catch(() => setError(true));
  }, []);

  function isWishlisted(productId: number) {
    return wishlistItems.some((item) => item.productId === productId);
  }

  function handleQuickAdd(product: Product) {
    addCartItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      imageUrl: product.primary_image?.image_url ?? null,
    });

    setQuickAddedProductId(product.id);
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
      imageUrl: product.primary_image?.image_url ?? null,
    });
  }

  function moveCarousel(direction: "left" | "right") {
    const carousel = carouselRef.current;

    if (!carousel) {
      return;
    }

    carousel.scrollBy({
      left:
        direction === "right" ? carousel.clientWidth : -carousel.clientWidth,
      behavior: "smooth",
    });
  }

  return (
    <section id="featured" className="bg-white px-5 py-20 sm:px-10 lg:py-32">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#9A6A0A]">
              Just in
            </p>

            <h2 className="mt-4 font-serif text-5xl font-medium leading-none text-[#17110A] sm:text-[64px]">
              New arrivals
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {products.length > 4 && (
              <div className="hidden items-center gap-2 sm:flex">
                <button
                  type="button"
                  onClick={() => moveCarousel("left")}
                  aria-label="Show previous products"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#17110A] text-sm text-[#17110A] transition hover:bg-[#17110A] hover:text-[#FCC542]"
                >
                  ←
                </button>

                <button
                  type="button"
                  onClick={() => moveCarousel("right")}
                  aria-label="Show next products"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#17110A] text-sm text-[#17110A] transition hover:bg-[#17110A] hover:text-[#FCC542]"
                >
                  →
                </button>
              </div>
            )}

            <Link
              href="/shop"
              className="border-b border-[#17110A] pb-1 text-xs font-medium uppercase tracking-[0.14em] text-[#17110A] transition hover:border-[#C88E20] hover:text-[#9A6A0A]"
            >
              View all pieces
            </Link>
          </div>
        </div>

        {error ? (
          <p className="text-sm text-red-700">
            Products could not load. Please refresh the page.
          </p>
        ) : products.length === 0 ? (
          <p className="text-sm text-[#3A3A3C]">
            New arrivals are coming soon.
          </p>
        ) : (
          <div
            ref={carouselRef}
            className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {products.map((product) => {
              const badge = getProductBadge(product);
              const saved = isWishlisted(product.id);
              const isOutOfStock = product.stock_quantity <= 0;

              return (
                <article
                  key={product.id}
                  className="group w-[84%] shrink-0 snap-start sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-72px)/4)]"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#EEE7DD]">
                    <Link
                      href={`/products/${product.slug}`}
                      className="block h-full"
                      aria-label={`View ${product.name}`}
                    >
                      {product.primary_image ? (
                        <img
                          src={product.primary_image.image_url}
                          alt={product.primary_image.alt_text || product.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-end bg-[radial-gradient(circle_at_75%_80%,rgba(252,197,66,0.65),transparent_22%),linear-gradient(135deg,#EEE7DD_0%,#F8F1E8_65%,#D9C59A_100%)] p-6">
                          <p className="font-serif text-3xl text-[#17110A]">
                            {product.brand || "Jomi Global"}
                          </p>
                        </div>
                      )}
                    </Link>

                    {badge && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#17110A] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FCC542]">
                        {badge}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleWishlist(product)}
                      aria-label={
                        saved
                          ? `Remove ${product.name} from wishlist`
                          : `Add ${product.name} to wishlist`
                      }
                      className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white transition hover:text-[#9A6A0A] ${
                        saved ? "text-[#C88E20]" : "text-[#3A3A3C]"
                      }`}
                    >
                      <HeartIcon filled={saved} />
                    </button>

                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => handleQuickAdd(product)}
                      className="absolute bottom-3 left-3 right-3 bg-[#17110A] py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#FCC542] opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100 disabled:cursor-not-allowed disabled:opacity-100 disabled:text-[#E9DFCF]"
                    >
                      {isOutOfStock
                        ? "Sold out"
                        : quickAddedProductId === product.id
                          ? "Added to cart"
                          : "Quick add"}
                    </button>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          href={`/products/${product.slug}`}
                          className="text-[15px] font-medium text-[#17110A] transition hover:text-[#9A6A0A]"
                        >
                          {product.name}
                        </Link>

                        {product.short_description && (
                          <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#555]">
                            {product.short_description}
                          </p>
                        )}
                      </div>

                      <p className="shrink-0 text-sm font-medium text-[#17110A]">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
