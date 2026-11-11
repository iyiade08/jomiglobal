"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/contexts/auth-context";
import { useCartStore } from "@/store/cart-store";
import { type WishlistItem, useWishlistStore } from "@/store/wishlist-store";

function formatPrice(price: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(price));
}

function HeartIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.6"
      className="h-4 w-4"
    >
      <path d="M20.8 4.9a5.5 5.5 0 0 0-7.8 0L12 6l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.3a5.5 5.5 0 0 0 0-7.8Z" />
    </svg>
  );
}

function SavedProductCard({
  item,
  onRemove,
}: {
  item: WishlistItem;
  onRemove: (productId: number) => void;
}) {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  function handleQuickAdd() {
    addItem({
      productId: item.productId,
      slug: item.slug,
      name: item.name,
      price: Number(item.price),
      imageUrl: item.imageUrl,
    });

    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  return (
    <article className="group min-w-0">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#f8e7ac]">
        <Link
          href={`/products/${item.slug}`}
          aria-label={`View ${item.name}`}
          className="absolute inset-0"
        >
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.name}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_70%_75%,#f0c659,transparent_22%),linear-gradient(135deg,#fff8df,#f4d370)]">
              <span className="font-serif text-2xl text-[#7a5311]">Jomi</span>
            </div>
          )}
        </Link>

        <span className="absolute left-3 top-3 rounded-full bg-[#1c1209] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#ffca40]">
          New
        </span>

        <button
          type="button"
          onClick={() => onRemove(item.productId)}
          aria-label={`Remove ${item.name} from wishlist`}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white text-[#1c1209] shadow-sm transition hover:scale-105"
        >
          <HeartIcon filled />
        </button>

        <button
          type="button"
          onClick={handleQuickAdd}
          className="absolute bottom-3 left-3 right-3 translate-y-14 bg-[#1c1209] px-4 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#ffca40] opacity-0 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100"
        >
          {added ? "Added to cart" : "Quick add"}
        </button>
      </div>

      <div className="flex items-start justify-between gap-3 pt-4">
        <Link
          href={`/products/${item.slug}`}
          className="font-serif text-xl leading-tight text-[#1c1209] hover:underline"
        >
          {item.name}
        </Link>
        <p className="shrink-0 text-sm font-semibold text-[#1c1209]">
          {formatPrice(item.price)}
        </p>
      </div>
    </article>
  );
}

export default function WishlistPage() {
  const router = useRouter();
  const { logout } = useAuth();
  const items = useWishlistStore((state) => state.items);
  const removeItem = useWishlistStore((state) => state.removeItem);

  async function handleLogout() {
    try {
      await logout();
    } finally {
      router.push("/");
    }
  }

  return (
    <main className="min-h-[60vh] bg-white px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
      <div className="mx-auto max-w-[1400px]">
        <p className="text-xs text-[#776f67]">
          <Link href="/" className="hover:text-[#1c1209]">
            Home
          </Link>
          <span className="px-1">/</span>
          Wishlist
        </p>

        <h1 className="mt-4 font-serif text-5xl leading-none text-[#1c1209] sm:text-6xl">
          Wishlist
        </h1>

        <div className="mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="h-fit border-t border-[#ded6cd] pt-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#a97009]">
              My account
            </p>

            <nav className="mt-5 flex flex-col text-sm text-[#413a34]">
              <Link href="/account" className="border-b border-[#eee8e1] py-3">
                Orders
              </Link>
              <Link
                href="/wishlist"
                className="border-b border-[#eee8e1] py-3 font-semibold text-[#1c1209]"
              >
                Wishlist
              </Link>
              <Link href="/account" className="border-b border-[#eee8e1] py-3">
                Addresses
              </Link>
              <Link href="/account" className="border-b border-[#eee8e1] py-3">
                Details
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="border-b border-[#eee8e1] py-3 text-left"
              >
                Sign out
              </button>
            </nav>
          </aside>

          <section>
            <div className="flex items-end justify-between gap-4 border-b border-[#ded6cd] pb-4">
              <p className="text-sm text-[#665c54]">
                {items.length} {items.length === 1 ? "piece" : "pieces"} saved
              </p>
              <Link
                href="/shop"
                className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#1c1209] underline underline-offset-4"
              >
                Continue shopping
              </Link>
            </div>

            {items.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
                {items.map((item) => (
                  <SavedProductCard
                    key={item.productId}
                    item={item}
                    onRemove={removeItem}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-8 border border-[#e4d9c4] bg-[#fff8e8] px-6 py-14 text-center">
                <p className="font-serif text-3xl text-[#1c1209]">
                  Your wishlist is waiting.
                </p>
                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#665c54]">
                  Save the pieces that catch your eye, then come back when
                  you&apos;re ready.
                </p>
                <Link
                  href="/shop"
                  className="mt-7 inline-flex bg-[#1c1209] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#ffca40]"
                >
                  Explore the collection
                </Link>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
