"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";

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

export default function ProductPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-[1280px] px-5 py-24 text-[#555] sm:px-10">
          Loading product…
        </main>
      }
    >
      <ProductDetailPage />
    </Suspense>
  );
}

function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const addItem = useCartStore((state) => state.addItem);
  const addWishlistItem = useWishlistStore((state) => state.addItem);
  const removeWishlistItem = useWishlistStore((state) => state.removeItem);
  const hasWishlistItem = useWishlistStore((state) => state.hasItem);

  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState(false);
  const [added, setAdded] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const timer = window.setTimeout(() => {
      setProduct(null);
      setError(false);
      setAdded(false);
      setQuantity(1);
      setSelectedImageUrl(null);

      void catalogApi
        .product(params.slug)
        .then((data) => {
          if (!active) {
            return;
          }

          setProduct(data);
          setSelectedImageUrl(
            data.primary_image?.image_url ??
              data.images?.[0]?.image_url ??
              null,
          );
        })
        .catch(() => {
          if (active) {
            setError(true);
          }
        });
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [params.slug]);

  if (error) {
    return (
      <main className="mx-auto max-w-[1280px] px-5 py-24 sm:px-10">
        <h1 className="font-serif text-4xl text-[#17110A]">
          Product not found
        </h1>

        <Link
          href="/shop"
          className="mt-6 inline-block border-b border-[#C88E20] pb-1 text-xs font-medium uppercase tracking-[0.14em]"
        >
          Return to shop
        </Link>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-[1280px] px-5 py-24 text-[#555] sm:px-10">
        Loading product…
      </main>
    );
  }

  const currentProduct = product;
  const inStock = product.stock_quantity > 0;
  const maximumQuantity = Math.min(product.stock_quantity, 10);
  const galleryImages = product.images ?? [];

  const displayedImage =
    galleryImages.find((image) => image.image_url === selectedImageUrl) ??
    product.primary_image ??
    galleryImages[0] ??
    null;

  function handleAddToCart() {
    if (!inStock) {
      return;
    }

    for (let index = 0; index < quantity; index += 1) {
      addItem({
        productId: currentProduct.id,
        slug: currentProduct.slug,
        name: currentProduct.name,
        price: Number(currentProduct.price),
        imageUrl: displayedImage?.image_url ?? null,
      });
    }

    setAdded(true);
  }

  const isWishlisted = hasWishlistItem(currentProduct.id);

  function handleWishlist() {
    if (isWishlisted) {
      removeWishlistItem(currentProduct.id);
      return;
    }

    addWishlistItem({
      productId: currentProduct.id,
      slug: currentProduct.slug,
      name: currentProduct.name,
      price: currentProduct.price,
      imageUrl: displayedImage?.image_url ?? null,
    });
  }

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-7 sm:px-10 lg:py-10">
      <p className="text-xs text-[#666]">
        Home / {product.category?.name || product.product_type} / {product.name}
      </p>

      <div className="mt-8 grid gap-12 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)] min-[900px]:gap-16">
        <div>
          <div className="relative aspect-square overflow-hidden bg-[#FFF8E1]">
            {displayedImage ? (
              <div
                role="img"
                aria-label={displayedImage.alt_text || product.name}
                className="h-full w-full bg-cover bg-center"
                style={{
                  backgroundImage: `url("${displayedImage.image_url}")`,
                }}
              />
            ) : (
              <div className="flex h-full items-end bg-[radial-gradient(circle_at_75%_80%,rgba(252,197,66,0.65),transparent_22%),linear-gradient(135deg,#FFF8E1_0%,#F8F1E8_65%,#D9C59A_100%)] p-8">
                <p className="font-serif text-5xl text-[#17110A]">
                  {product.brand || "Jomi Global"}
                </p>
              </div>
            )}
          </div>

          {galleryImages.length > 1 ? (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {galleryImages.map((image) => (
                <button
                  key={image.id}
                  type="button"
                  aria-label={`View ${image.alt_text || product.name}`}
                  onClick={() => setSelectedImageUrl(image.image_url)}
                  className={`aspect-square bg-cover bg-center ${
                    displayedImage?.id === image.id
                      ? "border-2 border-[#C88E20]"
                      : "border border-transparent"
                  }`}
                  style={{ backgroundImage: `url("${image.image_url}")` }}
                />
              ))}
            </div>
          ) : null}
        </div>

        <section>
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#9A6A0A]">
            {product.brand || "Jomi Global"} ·{" "}
            {product.category?.name || product.product_type}
          </p>

          <h1 className="mt-3 font-serif text-5xl font-medium leading-none text-[#17110A] sm:text-6xl">
            {product.name}
          </h1>

          <p className="mt-5 text-2xl font-semibold text-[#17110A]">
            {formatPrice(product.price)}
          </p>

          {product.short_description ? (
            <p className="mt-6 max-w-[540px] text-sm leading-7 text-[#555] sm:text-base">
              {product.short_description}
            </p>
          ) : null}

          {product.description ? (
            <p className="mt-3 max-w-[540px] text-sm leading-7 text-[#555]">
              {product.description}
            </p>
          ) : null}

          <div className="mt-8">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#17110A]">
              Quantity
            </p>

            <div className="mt-3 inline-flex items-center rounded-full border border-[#CFCFCF]">
              <button
                type="button"
                aria-label="Reduce quantity"
                onClick={() =>
                  setQuantity((current) => Math.max(1, current - 1))
                }
                className="px-5 py-3 text-lg transition hover:text-[#9A6A0A]"
              >
                −
              </button>

              <span className="min-w-10 text-center text-sm">{quantity}</span>

              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  setQuantity((current) =>
                    Math.min(maximumQuantity, current + 1),
                  )
                }
                disabled={!inStock || quantity >= maximumQuantity}
                className="px-5 py-3 text-lg transition hover:text-[#9A6A0A] disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!inStock}
            className="mt-8 block w-full rounded-full bg-[#3A3A3C] px-6 py-4 text-center text-xs font-semibold uppercase tracking-[0.14em] text-[#FCC542] transition hover:bg-[#17110A] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {!inStock
              ? "Out of stock"
              : added
                ? "Added to cart"
                : "Add to cart"}
          </button>
          <button
            type="button"
            onClick={handleWishlist}
            className={`mt-3 block w-full rounded-full border px-6 py-4 text-center text-xs font-medium uppercase tracking-[0.14em] transition ${
              isWishlisted
                ? "border-[#C88E20] bg-[#FFF8E1] text-[#9A6A0A]"
                : "border-[#3A3A3C] text-[#17110A] hover:border-[#C88E20] hover:text-[#9A6A0A]"
            }`}
          >
            {isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
          </button>
          <Link
            href="/cart"
            className="mt-3 block w-full rounded-full border border-[#3A3A3C] px-6 py-4 text-center text-xs font-medium uppercase tracking-[0.14em] text-[#17110A] transition hover:border-[#C88E20] hover:text-[#9A6A0A]"
          >
            View cart & checkout
          </Link>

          <p className="mt-5 text-xs leading-6 text-[#666]">
            {inStock
              ? `In stock · ${product.stock_quantity} available · Delivery across Nigeria`
              : "Currently out of stock"}
            <br />
            Free gifts on orders above ₦20,000.
          </p>

          <div className="mt-8 border-t border-[#E6E6E6] pt-6">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#17110A]">
              Details
            </p>
            <p className="mt-3 text-sm text-[#555]">
              SKU {product.sku} · Category{" "}
              {product.category?.name || product.product_type}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
