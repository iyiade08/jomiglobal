"use client";

import { FormEvent, useState } from "react";

import { trackingApi, type TrackedOrder } from "@/lib/tracking-api";

const timelineSteps = [
  "Pending",
  "Paid",
  "Processing",
  "Shipped",
  "Delivered",
] as const;

const completedStepByStatus: Record<TrackedOrder["status"], number> = {
  pending: 0,
  paid: 1,
  processing: 2,
  shipped: 3,
  delivered: 4,
  cancelled: 0,
};

function statusMessage(order: TrackedOrder) {
  if (order.status === "delivered") {
    return "Your order has been delivered. Thank you for choosing Jomi.";
  }

  if (order.status === "shipped") {
    return "Your order has shipped and is on its way to you.";
  }

  if (order.status === "processing") {
    return "Your order is being prepared with care.";
  }

  if (order.status === "paid") {
    return "Your payment has been confirmed. We will begin preparing your order shortly.";
  }

  if (order.status === "cancelled") {
    return "This order has been cancelled. Please contact us if you need help.";
  }

  return "Your order has been received and is awaiting payment confirmation.";
}

export default function TrackingPage() {
  const [reference, setReference] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setOrder(null);
    setIsLoading(true);

    try {
      const result = await trackingApi.find(
        reference.trim(),
        phoneNumber.trim(),
      );
      setOrder(result);
    } catch {
      setError(
        "We could not find an order with that reference and phone number.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  const completedStep = order ? completedStepByStatus[order.status] : -1;

  return (
    <main className="mx-auto min-h-[70vh] max-w-[1080px] px-5 py-12 sm:px-10 lg:py-16">
      <h1 className="mt-5 font-serif text-5xl leading-none text-[#17110A] sm:text-6xl">
        Track your order
      </h1>

      <p className="mt-5 max-w-xl text-sm leading-7 text-[#555] sm:text-base">
        Enter your order reference and the phone number you used at checkout.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-9 border border-[#DECFAF] bg-white p-5 sm:p-7"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-medium text-[#17110A]">
            Order number
            <input
              type="text"
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="JOMI-0000"
              required
              className="mt-2 w-full border border-[#CFC6B8] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#C88E20]"
            />
          </label>

          <label className="block text-sm font-medium text-[#17110A]">
            Phone used at checkout
            <input
              type="tel"
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.target.value)}
              placeholder="+234"
              required
              className="mt-2 w-full border border-[#CFC6B8] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#C88E20]"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="mt-5 w-full rounded-full bg-[#17110A] px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#FCC542] transition hover:bg-[#3A3A3C] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Checking order…" : "Track"}
        </button>
      </form>

      {error ? (
        <p
          role="alert"
          className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      {order ? (
        <section className="mt-9 border border-[#DECFAF] bg-white p-6 sm:p-8">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#9A6A0A]">
            Order #{order.public_id.slice(0, 8).toUpperCase()}
          </p>

          <div className="mt-8 grid grid-cols-5 gap-1">
            {timelineSteps.map((step, index) => {
              const isComplete = index <= completedStep;

              return (
                <div key={step} className="min-w-0 text-center">
                  <div className="flex items-center">
                    <span
                      className={[
                        "mx-auto block h-4 w-4 rounded-full border",
                        isComplete
                          ? "border-[#C88E20] bg-[#C88E20]"
                          : "border-[#CFC6B8] bg-white",
                      ].join(" ")}
                    />
                  </div>

                  <div
                    className={[
                      "mt-3 text-[10px] uppercase tracking-[0.1em] sm:text-xs",
                      isComplete ? "text-[#17110A]" : "text-[#999]",
                    ].join(" ")}
                  >
                    {step}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 grid grid-cols-5">
            {timelineSteps.slice(0, -1).map((step, index) => (
              <span
                key={step}
                className={[
                  "h-px",
                  index < completedStep ? "bg-[#C88E20]" : "bg-[#DDD5C6]",
                ].join(" ")}
              />
            ))}
          </div>

          <p className="mt-9 max-w-2xl text-sm leading-7 text-[#555]">
            {statusMessage(order)}
          </p>

          <div className="mt-7 border-t border-[#E6E0D5] pt-5 text-sm text-[#555]">
            <p>
              Delivery:{" "}
              <span className="font-medium text-[#17110A]">
                {order.delivery_summary}
              </span>
            </p>
            <p className="mt-2">
              Payment method:{" "}
              <span className="font-medium capitalize text-[#17110A]">
                {order.payment_method}
              </span>
            </p>
          </div>
        </section>
      ) : null}
    </main>
  );
}
