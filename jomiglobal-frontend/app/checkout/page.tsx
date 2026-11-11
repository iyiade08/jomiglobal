"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

import { useAuth } from "../../contexts/auth-context";
import { ApiError } from "../../lib/api-client";
import {
  ordersApi,
  type CreatedOrder,
  type DeliveryMethod,
} from "../../lib/orders-api";
import { useCartStore } from "@/store/cart-store";

type PaymentMethod = "paystack" | "whatsapp";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);
}

function readError(error: unknown) {
  if (error instanceof ApiError && error.data) {
    if (typeof error.data === "object" && error.data !== null) {
      const messages = Object.values(error.data as Record<string, unknown>)
        .flatMap((value) => (Array.isArray(value) ? value : [value]))
        .map(String);

      if (messages.length > 0) return messages.join(" ");
    }
  }

  return "Unable to create your order. Please try again.";
}

const inputClass =
  "mt-2 w-full rounded-md border border-[#CFCFCF] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#C88E20]";

const labelClass = "block text-xs font-medium text-[#17110A]";

export default function CheckoutPage() {
  const { user } = useAuth();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("paystack");
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>("standard");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<CreatedOrder | null>(null);

  const [giftNote, setGiftNote] = useState("");

  useEffect(() => {
    const savedGiftNote = sessionStorage.getItem("jomi-gift-note");

    if (savedGiftNote) {
      setGiftNote(savedGiftNote);
    }
  }, []);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy || items.length === 0) return;

    const form = new FormData(event.currentTarget);

    setBusy(true);
    setError(null);

    try {
      const createdOrder = await ordersApi.create({
        full_name: String(form.get("full_name") ?? ""),
        email: String(form.get("email") ?? ""),
        phone_number: String(form.get("phone_number") ?? ""),
        address_line_1: String(form.get("address_line_1") ?? ""),
        address_line_2: String(form.get("address_line_2") ?? ""),
        city: String(form.get("city") ?? ""),
        state: String(form.get("state") ?? ""),
        country: String(form.get("country") ?? "Nigeria"),
        notes: String(form.get("notes") ?? ""),
        delivery_method: deliveryMethod,
        payment_method: paymentMethod,
        items: items.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
        })),
      });
      sessionStorage.removeItem("jomi-gift-note");
      if (
        createdOrder.payment_method === "paystack" &&
        createdOrder.payment_url
      ) {
        window.location.assign(createdOrder.payment_url);
        return;
      }

      setOrder(createdOrder);
      clearCart();
    } catch (requestError) {
      setError(readError(requestError));
    } finally {
      setBusy(false);
    }
  }

  if (order) {
    const orderNumber = order.public_id.split("-")[0].toUpperCase();
    const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(
      /\D/g,
      "",
    );
    const whatsappUrl = whatsappNumber
      ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
          `Hello Jomi Global, I just placed order #${orderNumber}.`,
        )}`
      : null;

    return (
      <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-5 py-16 text-center sm:px-10">
        <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#9A6A0A]">
          Order received
        </p>

        <h1 className="mt-4 font-serif text-5xl font-medium leading-none text-[#17110A] sm:text-6xl">
          Thank you for choosing Jomi.
        </h1>

        <p className="mt-5 max-w-lg text-sm leading-7 text-[#555] sm:text-base">
          Your order reference is{" "}
          <strong className="text-[#17110A]">#{orderNumber}</strong>.
          {order.payment_method === "whatsapp"
            ? " We will confirm your order details through WhatsApp."
            : " Your Paystack payment step will open once it is connected."}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          {order.payment_method === "whatsapp" && whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-[#25D366] px-6 py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#071D0D]"
            >
              Continue in WhatsApp
            </a>
          )}

          <Link
            href="/"
            className="rounded-full bg-[#17110A] px-6 py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#FCC542]"
          >
            Return home
          </Link>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-[1280px] flex-col items-center justify-center px-5 py-16 text-center sm:px-10">
        <h1 className="font-serif text-5xl font-medium text-[#17110A] sm:text-6xl">
          Your cart is empty.
        </h1>

        <Link
          href="/shop"
          className="mt-8 rounded-full bg-[#17110A] px-6 py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#FCC542]"
        >
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-8 sm:px-10 lg:py-12">
      <p className="text-xs text-[#666]">
        <Link href="/cart" className="transition hover:text-[#9A6A0A]">
          Cart
        </Link>
        <span className="px-1">/</span>
        Checkout
      </p>

      <h1 className="mt-3 font-serif text-5xl font-medium leading-none text-[#17110A] sm:text-6xl">
        Checkout
      </h1>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid gap-10 min-[900px]:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]"
      >
        <section className="space-y-6">
          <fieldset className="rounded-md border border-[#E3E3E3] bg-white p-6 sm:p-7">
            <legend className="sr-only">Contact</legend>

            <h2 className="font-serif text-3xl font-medium text-[#17110A]">
              Contact
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Full name
                <input
                  name="full_name"
                  required
                  defaultValue={user?.full_name}
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                Phone
                <input
                  name="phone_number"
                  type="tel"
                  required
                  defaultValue={user?.phone_number}
                  className={inputClass}
                />
              </label>
            </div>

            <label className={`${labelClass} mt-4`}>
              Email
              <input
                name="email"
                type="email"
                required
                defaultValue={user?.email}
                className={inputClass}
              />
            </label>
          </fieldset>
          <fieldset className="rounded-md border border-[#E3E3E3] bg-white p-6 sm:p-7">
            <legend className="sr-only">Delivery method</legend>

            <h2 className="font-serif text-3xl font-medium text-[#17110A]">
              Delivery method
            </h2>

            <label
              className={`mt-6 flex cursor-pointer gap-3 rounded-md border p-4 transition ${
                deliveryMethod === "standard"
                  ? "border-[#C88E20] bg-[#FFF8E1]"
                  : "border-[#E3E3E3]"
              }`}
            >
              <input
                type="radio"
                name="delivery_method"
                value="standard"
                checked={deliveryMethod === "standard"}
                onChange={() => setDeliveryMethod("standard")}
                className="mt-1 accent-[#C88E20]"
              />

              <span>
                <b className="font-medium text-[#17110A]">Standard delivery</b>
                <span className="mt-1 block text-xs leading-5 text-[#666]">
                  Delivery cost will be confirmed before dispatch.
                </span>
              </span>
            </label>

            <label
              className={`mt-3 flex cursor-pointer gap-3 rounded-md border p-4 transition ${
                deliveryMethod === "pickup"
                  ? "border-[#C88E20] bg-[#FFF8E1]"
                  : "border-[#E3E3E3]"
              }`}
            >
              <input
                type="radio"
                name="delivery_method"
                value="pickup"
                checked={deliveryMethod === "pickup"}
                onChange={() => setDeliveryMethod("pickup")}
                className="mt-1 accent-[#C88E20]"
              />

              <span>
                <b className="font-medium text-[#17110A]">Pick up in Ile-Ife</b>
                <span className="mt-1 block text-xs leading-5 text-[#666]">
                  Free pickup. We will confirm collection details with you.
                </span>
              </span>
            </label>
          </fieldset>

          <fieldset className="rounded-md border border-[#E3E3E3] bg-white p-6 sm:p-7">
            <legend className="sr-only">Delivery</legend>

            <h2 className="font-serif text-3xl font-medium text-[#17110A]">
              Delivery
            </h2>

            <label className={`${labelClass} mt-6`}>
              Street address
              <input
                name="address_line_1"
                required
                placeholder="House number, street, area"
                className={inputClass}
              />
            </label>

            <label className={`${labelClass} mt-4`}>
              Address line 2{" "}
              <span className="font-normal text-[#666]">(optional)</span>
              <input name="address_line_2" className={inputClass} />
            </label>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                City
                <input name="city" required className={inputClass} />
              </label>

              <label className={labelClass}>
                State
                <input name="state" required className={inputClass} />
              </label>
            </div>

            <label className={`${labelClass} mt-4`}>
              Country
              <input
                name="country"
                required
                defaultValue="Nigeria"
                className={inputClass}
              />
            </label>

            <label className={`${labelClass} mt-4`}>
              Order note{" "}
              <span className="font-normal text-[#666]">(optional)</span>
              <textarea
                name="notes"
                rows={3}
                placeholder="Gift message or delivery instructions"
                className={inputClass}
                value={giftNote}
                onChange={(event) => setGiftNote(event.target.value)}
              />
            </label>
          </fieldset>

          <fieldset className="rounded-md border border-[#E3E3E3] bg-white p-6 sm:p-7">
            <legend className="sr-only">Payment</legend>

            <h2 className="font-serif text-3xl font-medium text-[#17110A]">
              Payment
            </h2>

            <label
              className={`mt-6 flex cursor-pointer gap-3 rounded-md border p-4 transition ${
                paymentMethod === "paystack"
                  ? "border-[#C88E20] bg-[#FFF8E1]"
                  : "border-[#E3E3E3]"
              }`}
            >
              <input
                type="radio"
                name="payment_method"
                value="paystack"
                checked={paymentMethod === "paystack"}
                onChange={() => setPaymentMethod("paystack")}
                className="mt-1 accent-[#C88E20]"
              />

              <span>
                <b className="font-medium text-[#17110A]">Pay online</b>
                <span className="mt-1 block text-xs leading-5 text-[#666]">
                  Card, bank transfer or USSD through Paystack. You will see a
                  secure payment screen.
                </span>
              </span>
            </label>

            <label
              className={`mt-3 flex cursor-pointer gap-3 rounded-md border p-4 transition ${
                paymentMethod === "whatsapp"
                  ? "border-[#C88E20] bg-[#FFF8E1]"
                  : "border-[#E3E3E3]"
              }`}
            >
              <input
                type="radio"
                name="payment_method"
                value="whatsapp"
                checked={paymentMethod === "whatsapp"}
                onChange={() => setPaymentMethod("whatsapp")}
                className="mt-1 accent-[#C88E20]"
              />

              <span>
                <b className="font-medium text-[#17110A]">Order via WhatsApp</b>
                <span className="mt-1 block text-xs leading-5 text-[#666]">
                  Send your order to us on WhatsApp. We confirm stock and share
                  payment details in chat.
                </span>
              </span>
            </label>
          </fieldset>
        </section>

        <aside className="h-fit rounded-md border border-[#FCC542] bg-[#FFF8E1] p-6 sm:p-7">
          <h2 className="font-serif text-3xl font-medium text-[#17110A]">
            Order summary
          </h2>

          <div className="mt-5 divide-y divide-[#D9C79A]">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex items-start justify-between gap-4 py-4 text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    role="img"
                    aria-label={`${item.name} thumbnail`}
                    className="h-14 w-14 shrink-0 bg-[#F2E8C9] bg-cover bg-center"
                    style={
                      item.imageUrl
                        ? { backgroundImage: `url("${item.imageUrl}")` }
                        : undefined
                    }
                  />

                  <span className="min-w-0">
                    <span className="block font-medium text-[#17110A]">
                      {item.name}
                    </span>
                    <span className="mt-1 block text-xs text-[#666]">
                      Qty {item.quantity}
                    </span>
                  </span>
                </div>

                <b className="shrink-0 font-medium text-[#17110A]">
                  {formatPrice(item.price * item.quantity)}
                </b>
              </div>
            ))}
          </div>

          <div className="mt-2 space-y-3 border-t border-[#D9C79A] pt-4 text-sm">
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

          {error && (
            <p className="mt-5 rounded-md bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-6 w-full rounded-full bg-[#3A3A3C] px-6 py-4 text-center text-xs font-semibold uppercase tracking-[0.14em] text-[#FCC542] transition hover:bg-[#17110A] disabled:opacity-60"
          >
            {busy
              ? "Creating order…"
              : paymentMethod === "whatsapp"
                ? "Place WhatsApp order"
                : `Pay ${formatPrice(subtotal)} securely`}
          </button>

          <p className="mt-4 text-center text-xs leading-5 text-[#555]">
            Secure checkout · Paystack or WhatsApp ordering available.
          </p>
        </aside>
      </form>
    </main>
  );
}
