"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { apiFetch } from "../../../lib/api-client";
import { useCartStore } from "@/store/cart-store";

type PaymentItem = {
  name: string;
  quantity: number;
  line_total: string;
};

type PaymentResult = {
  public_id: string;
  full_name: string;
  status: string;
  payment_status: string;
  delivery_summary: string;
  items: PaymentItem[];
  total: string;
  currency: string;
};

function formatPrice(price: string, currency = "NGN") {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(price));
}

function getOrderNumber(publicId: string) {
  return publicId.split("-")[0].toUpperCase();
}

export default function PaymentVerifyPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[70vh] items-center justify-center px-4 text-neutral-600">
          Verifying payment…
        </main>
      }
    >
      <PaymentVerifyContent />
    </Suspense>
  );
}

function PaymentVerifyContent() {
  const searchParams = useSearchParams();
  const clearCart = useCartStore((state) => state.clearCart);
  const hasVerified = useRef(false);

  const [result, setResult] = useState<PaymentResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reference = searchParams.get("reference");

  useEffect(() => {
    if (!reference || hasVerified.current) {
      return;
    }

    hasVerified.current = true;

    void apiFetch<PaymentResult>(
      `/api/orders/paystack/verify/?reference=${encodeURIComponent(reference)}`,
    )
      .then((paymentResult) => {
        setResult(paymentResult);

        if (paymentResult.payment_status === "paid") {
          clearCart();
        }
      })
      .catch(() => {
        setError(
          "We could not verify your payment right now. Please contact support with your Paystack reference.",
        );
      });
  }, [clearCart, reference]);

  if (!reference) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
        <h1 className="font-serif text-4xl text-[#17110A]">
          Payment reference missing
        </h1>

        <Link href="/cart" className="mt-6 underline underline-offset-4">
          Return to cart
        </Link>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
        <h1 className="font-serif text-4xl text-[#17110A]">
          Payment verification pending
        </h1>

        <p className="mt-5 max-w-lg leading-7 text-neutral-600">{error}</p>

        <Link href="/" className="mt-8 underline underline-offset-4">
          Return home
        </Link>
      </main>
    );
  }

  if (!result) {
    return (
      <main className="mx-auto flex min-h-[70vh] items-center justify-center px-4 text-neutral-600">
        Verifying payment…
      </main>
    );
  }

  const paid = result.payment_status === "paid";
  const orderNumber = getOrderNumber(result.public_id);

  if (!paid) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#A66D12]">
          Payment pending
        </p>

        <h1 className="mt-4 font-serif text-4xl text-[#17110A] sm:text-5xl">
          Your payment is pending.
        </h1>

        <p className="mt-5 max-w-lg leading-7 text-neutral-600">
          Order #{orderNumber} has not been confirmed as paid. Return to
          Paystack or contact us if you were charged.
        </p>

        <Link
          href="/cart"
          className="mt-8 rounded-full bg-[#17110A] px-6 py-4 text-sm font-semibold uppercase tracking-wider text-[#FCC542]"
        >
          Return to cart
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
      <section className="mx-auto max-w-2xl text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FCC542] text-3xl font-semibold text-[#17110A]">
          ✓
        </div>

        <p className="mt-7 text-xs font-semibold uppercase tracking-[0.24em] text-[#A66D12]">
          Order confirmed
        </p>

        <h1 className="mt-4 font-serif text-4xl text-[#17110A] sm:text-6xl">
          Thank you, {result.full_name.split(" ")[0]}.
        </h1>

        <p className="mt-5 leading-7 text-neutral-600">
          Your payment is confirmed for order #{orderNumber}. Keep this
          reference safe for order updates.
        </p>
      </section>

      <section className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#A66D12]">
            What happens next
          </p>

          <div className="mt-5 space-y-3">
            <article className="flex gap-5 border border-[#E6D6AE] bg-[#FFF8E6] p-5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FCC542] text-sm font-semibold text-[#17110A]">
                1
              </div>

              <div>
                <h2 className="font-serif text-2xl text-[#17110A]">
                  We confirm payment and pack your order
                </h2>
                <p className="mt-2 text-sm leading-6 text-neutral-600">
                  Our team will prepare your selected pieces with care.
                </p>
              </div>
            </article>

            <article className="flex gap-5 border border-[#E6D6AE] p-5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D4C39C] text-sm font-semibold text-[#17110A]">
                2
              </div>

              <div>
                <h2 className="font-serif text-2xl text-[#17110A]">
                  We dispatch and send tracking updates
                </h2>
                <p className="mt-2 text-sm leading-6 text-neutral-600">
                  You can use your order reference to check progress at any
                  time.
                </p>
              </div>
            </article>

            <article className="flex gap-5 border border-[#E6D6AE] p-5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D4C39C] text-sm font-semibold text-[#17110A]">
                3
              </div>

              <div>
                <h2 className="font-serif text-2xl text-[#17110A]">
                  {result.delivery_summary.startsWith("Pick up")
                    ? "Your order will be ready for collection"
                    : `Delivered to ${result.delivery_summary}`}
                </h2>
                <p className="mt-2 text-sm leading-6 text-neutral-600">
                  We will contact you if we need any further delivery details.
                </p>
              </div>
            </article>
          </div>

          <a
            href={`https://wa.me/2348065239959?text=${encodeURIComponent(
              `Hello Jomi, I need help with order #${orderNumber}.`,
            )}`}
            target="_blank"
            rel="noreferrer"
            className="mt-7 inline-flex rounded-full border border-[#17110A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#17110A] transition-colors hover:bg-[#17110A] hover:text-[#FCC542]"
          >
            Chat with us on WhatsApp
          </a>
        </div>

        <aside className="h-fit border border-[#E6D6AE] bg-[#FFF8E6] p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#A66D12]">
            Order summary
          </p>

          <div className="mt-5 divide-y divide-[#E6D6AE]">
            {result.items.map((item, index) => (
              <div key={`${item.name}-${index}`} className="flex gap-3 py-4">
                <div className="flex h-14 w-12 shrink-0 items-center justify-center bg-[#F5E9C9] text-xs font-semibold text-[#A66D12]">
                  {item.quantity}×
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[#17110A]">{item.name}</p>
                  <p className="mt-1 text-xs text-neutral-600">
                    Quantity {item.quantity}
                  </p>
                </div>

                <p className="whitespace-nowrap text-sm font-semibold text-[#17110A]">
                  {formatPrice(item.line_total, result.currency)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-3 border-t border-[#D9C89E] pt-5 text-sm">
            <div className="flex justify-between">
              <span>Delivery</span>
              <span>{result.delivery_summary}</span>
            </div>

            <div className="flex justify-between text-base font-semibold text-[#17110A]">
              <span>Total paid</span>
              <span>{formatPrice(result.total, result.currency)}</span>
            </div>
          </div>

          <Link
            href={`/tracking?reference=${orderNumber}`}
            className="mt-6 block rounded-full bg-[#17110A] px-5 py-4 text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#FCC542]"
          >
            Track my order
          </Link>

          <p className="mt-4 text-center text-xs leading-5 text-neutral-600">
            Need help? Contact Jomi with your order reference.
          </p>
        </aside>
      </section>

      <div className="mt-12 text-center">
        <Link
          href="/shop"
          className="text-xs font-semibold uppercase tracking-[0.16em] text-[#17110A] underline underline-offset-4"
        >
          Continue shopping
        </Link>
      </div>
    </main>
  );
}
