"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useWishlistStore } from "@/store/wishlist-store";

import { useCartStore } from "@/store/cart-store";

const navigation = [
  { label: "Shop", href: "/shop" },
  { label: "Jomi Elixer", href: "/elixer" },
  { label: "Jomi Jewels", href: "/jewels" },
  { label: "Jomi X", href: "/x" },
  { label: "Gift Boxes", href: "/gifts" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1-5 15-5 16 0" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20S4 15 4 9a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11Z" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 8h14l-1 12H6L5 8Z" />
      <path d="M9 8a3 3 0 0 1 6 0" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  const cartItemCount = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0),
  );
  const wishlistItemCount = useWishlistStore((state) => state.items.length);
  const iconStyles =
    "[&_svg]:h-[22px] [&_svg]:w-[22px] [&_svg]:fill-none [&_svg]:stroke-[#3A3A3C] [&_svg]:stroke-[1.4] [&_svg]:stroke-linecap-round [&_svg]:stroke-linejoin-round";

  return (
    <header className="relative z-30 border-b border-[#EADFC4] bg-white text-[#3A3A3C]">
      <div className="mx-auto flex h-[78px] max-w-[1280px] items-center justify-between gap-5 px-5 sm:px-10">
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
          className={`min-[900px]:hidden ${iconStyles}`}
        >
          <MenuIcon />
        </button>

        <Link href="/" aria-label="Jomi Global home" className="shrink-0">
          <Image
            src="/jomi-logo.png"
            alt="Jomi Global"
            width={150}
            height={46}
            priority
            className="h-[42px] w-auto sm:h-[46px]"
          />
        </Link>

        <nav className="hidden items-center gap-7 text-[11px] font-medium uppercase tracking-[0.16em] min-[900px]:flex">
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="transition-colors hover:text-[#9A6A0A]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div
          className={`flex shrink-0 items-center gap-4 sm:gap-5 ${iconStyles}`}
        >
          <Link href="/search" aria-label="Search products">
            <SearchIcon />
          </Link>

          <Link
            href="/account"
            aria-label="Your account"
            className="hidden sm:block"
          >
            <AccountIcon />
          </Link>

          <Link
            href="/wishlist"
            aria-label={`Wishlist with ${wishlistItemCount} saved items`}
            className="relative hidden sm:block"
          >
            <HeartIcon />
            {wishlistItemCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FCC542] px-1 text-[9px] font-semibold text-[#17110A]">
                {wishlistItemCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label={`Cart with ${cartItemCount} items`}
            className="relative"
          >
            <BagIcon />
            {cartItemCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FCC542] px-1 text-[9px] font-semibold text-[#17110A]">
                {cartItemCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-50 min-[900px]:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-[#17110A]/45"
            onClick={() => setMenuOpen(false)}
          />

          <aside className="relative flex h-full w-[min(88vw,390px)] flex-col bg-[#FFF8E1] px-6 py-7 shadow-2xl">
            <div className="flex items-center justify-between">
              <Image
                src="/jomi-logo.png"
                alt="Jomi Global"
                width={130}
                height={40}
                className="h-10 w-auto"
              />

              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                className={iconStyles}
              >
                <CloseIcon />
              </button>
            </div>

            <nav className="mt-12 border-t border-[#D9C79A]">
              {navigation.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block border-b border-[#D9C79A] py-5 font-serif text-3xl text-[#17110A] transition hover:text-[#9A6A0A]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-auto border-t border-[#D9C79A] pt-6">
              <Link
                href="/account"
                onClick={() => setMenuOpen(false)}
                className="block text-xs font-medium uppercase tracking-[0.16em] text-[#17110A]"
              >
                My account
              </Link>

              <Link
                href="/wishlist"
                onClick={() => setMenuOpen(false)}
                className="mt-4 block text-xs font-medium uppercase tracking-[0.16em] text-[#17110A]"
              >
                Wishlist ({wishlistItemCount})
              </Link>

              <Link
                href="/cart"
                onClick={() => setMenuOpen(false)}
                className="mt-4 block text-xs font-medium uppercase tracking-[0.16em] text-[#17110A]"
              >
                Shopping bag ({cartItemCount})
              </Link>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
