"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useCartStore } from "@/store/cart-store";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  const [giftNote, setGiftNote] = useState("");

  useEffect(() => {
    setGiftNote(sessionStorage.getItem("jomi-gift-note") ?? "");
  }, []);

  function updateGiftNote(value: string) {
    setGiftNote(value);

    if (value.trim()) {
      sessionStorage.setItem("jomi-gift-note", value);
    } else {
      sessionStorage.removeItem("jomi-gift-note");
    }
  }

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const freeGiftThreshold = 20000;
  const amountToGift = Math.max(0, freeGiftThreshold - subtotal);

  if (items.length === 0) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-[1280px] flex-col items-center justify-center px-5 py-16 text-center sm:px-10">
        <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#9A6A0A]">
          Your bag
        </p>

        <h1 className="mt-4 font-serif text-5xl font-medium text-[#17110A] sm:text-6xl">
          Your cart is empty.
        </h1>

        <p className="mt-4 max-w-md text-sm leading-7 text-[#555]">
          Discover premium pieces selected to make every entrance memorable.
        </p>

        <Link
          href="/shop"
          className="mt-8 rounded-full bg-[#17110A] px-7 py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#FCC542]"
        >
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-8 sm:px-10 lg:py-12">
      <h1 className="mt-3 font-serif text-5xl font-medium leading-none text-[#17110A] sm:text-6xl">
        Your cart
      </h1>

      <div className="mt-8 grid gap-10 min-[900px]:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]">
        <section>
          <div className="border border-[#FCC542] bg-[#FFF8E1] px-5 py-4 text-sm text-[#3A3A3C]">
            {amountToGift > 0
              ? `You are ${formatPrice(amountToGift)} away from a free gift.`
              : "You qualify for a free gift with this order."}
          </div>

          <div className="mt-2 divide-y divide-[#EEE]">
            {items.map((item) => (
              <article
                key={item.productId}
                className="grid grid-cols-[80px_minmax(0,1fr)] gap-4 py-6 sm:grid-cols-[96px_minmax(0,1fr)] sm:gap-5"
              >
                <div className="flex aspect-square items-end overflow-hidden bg-[#FFF8E1] p-3">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <p className="font-serif text-lg text-[#17110A]">Jomi</p>
                  )}
                </div>

                <div className="flex min-w-0 flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-medium text-[#17110A]">{item.name}</h2>

                    <p className="mt-1 text-xs text-[#666]">
                      {formatPrice(item.price)} each
                    </p>

                    <div className="mt-3 inline-flex items-center rounded-full border border-[#CFCFCF]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        className="px-4 py-2 text-base transition hover:text-[#9A6A0A]"
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        −
                      </button>

                      <span className="min-w-8 text-center text-sm">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                        className="px-4 py-2 text-base transition hover:text-[#9A6A0A]"
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-medium text-[#17110A]">
                      {formatPrice(item.price * item.quantity)}
                    </p>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="mt-3 text-xs text-[#9A6A0A] transition hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <label className="mt-7 block text-sm font-medium text-[#17110A]">
            Order note
            <textarea
              rows={4}
              value={giftNote}
              onChange={(event) => updateGiftNote(event.target.value)}
              placeholder="Gift message or delivery instructions"
              className="mt-3 w-full resize-y border border-[#D9C79A] bg-white px-4 py-3 text-sm font-normal outline-none transition focus:border-[#C88E20]"
            />
          </label>

          <Link
            href="/shop"
            className="mt-8 inline-block text-xs font-medium uppercase tracking-[0.14em] text-[#9A6A0A]"
          >
            ← Continue shopping
          </Link>
        </section>

        <aside className="h-fit border border-[#FCC542] bg-[#FFF8E1] p-6 sm:p-7">
          <h2 className="font-serif text-3xl font-medium text-[#17110A]">
            Order summary
          </h2>

          <div className="mt-6 space-y-3 border-y border-[#D9C79A] py-4 text-sm">
            <div className="flex justify-between gap-4">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            <div className="flex justify-between gap-4 text-[#666]">
              <span>Delivery</span>
              <span>At checkout</span>
            </div>

            <div className="flex justify-between gap-4 pt-2 font-semibold text-[#17110A]">
              <span>Total</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="mt-6 block rounded-full bg-[#3A3A3C] px-6 py-4 text-center text-xs font-semibold uppercase tracking-[0.14em] text-[#FCC542] transition hover:bg-[#17110A]"
          >
            Checkout
          </Link>

          <p className="mt-4 text-center text-xs leading-5 text-[#555]">
            Secure checkout · Paystack or WhatsApp ordering available.
          </p>
        </aside>
      </div>
    </main>
  );
}
