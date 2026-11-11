import Link from "next/link";

const details = [
  {
    title: "Delivery coverage",
    text: "Jomi Global delivers across Nigeria. Delivery availability, timing, and fees are confirmed for each order before dispatch.",
  },
  {
    title: "Delivery fees",
    text: "Delivery cost is calculated separately from your product total. Our team will confirm the applicable delivery fee before your order is sent out.",
  },
  {
    title: "Order processing",
    text: "Orders are prepared after payment confirmation for Paystack orders, or after our team confirms a WhatsApp order. You will receive an update before dispatch.",
  },
  {
    title: "Tracking and updates",
    text: "Use your order reference and checkout email to check the latest progress of your order online.",
  },
];

export default function ShippingPage() {
  return (
    <main className="mx-auto min-h-[70vh] max-w-[980px] px-5 py-12 sm:px-10 lg:py-16">
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#9A6A0A]">
        Customer care
      </p>

      <h1 className="mt-3 font-serif text-5xl leading-none text-[#17110A] sm:text-6xl">
        Shipping & delivery
      </h1>

      <p className="mt-6 max-w-2xl text-sm leading-7 text-[#555] sm:text-base">
        Every Jomi order is handled with care. We confirm delivery details
        before dispatch so your pieces arrive safely and clearly accounted for.
      </p>

      <section className="mt-12 divide-y divide-[#DECFAF] border-y border-[#DECFAF]">
        {details.map((detail, index) => (
          <article
            key={detail.title}
            className="grid gap-4 py-7 sm:grid-cols-[70px_minmax(0,1fr)]"
          >
            <p className="text-xs font-medium tracking-[0.16em] text-[#9A6A0A]">
              0{index + 1}
            </p>

            <div>
              <h2 className="font-serif text-3xl text-[#17110A]">
                {detail.title}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[#555]">
                {detail.text}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-12 bg-[#17110A] px-6 py-9 text-[#FFF8E1] sm:flex sm:items-center sm:justify-between sm:gap-8 sm:px-9">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#FCC542]">
            Need an update?
          </p>
          <h2 className="mt-3 font-serif text-3xl">Track an existing order.</h2>
        </div>

        <Link
          href="/tracking"
          className="mt-6 inline-block rounded-full bg-[#FCC542] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#17110A] sm:mt-0"
        >
          Track order
        </Link>
      </section>
    </main>
  );
}
