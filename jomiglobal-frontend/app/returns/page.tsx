import Link from "next/link";

const steps = [
  {
    title: "Contact us first",
    text: "Before sending any item back, contact Jomi Global with your order reference, the email used at checkout, and a brief description of the issue.",
  },
  {
    title: "Return review",
    text: "Our team will review the request and confirm whether the item is eligible for a return, exchange, or another resolution.",
  },
  {
    title: "Keep the item protected",
    text: "Where a return is approved, keep the item unused, in its original condition, and with its packaging until our team shares the next steps.",
  },
];

export default function ReturnsPage() {
  return (
    <main className="mx-auto min-h-[70vh] max-w-[980px] px-5 py-12 sm:px-10 lg:py-16">
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#9A6A0A]">
        Customer care
      </p>

      <h1 className="mt-3 font-serif text-5xl leading-none text-[#17110A] sm:text-6xl">
        Returns & exchanges
      </h1>

      <p className="mt-6 max-w-2xl text-sm leading-7 text-[#555] sm:text-base">
        We want every Jomi piece to feel right for you. If there is a problem
        with your order, contact us promptly so we can review it with care.
      </p>

      <section className="mt-12 grid gap-5 md:grid-cols-3">
        {steps.map((step, index) => (
          <article
            key={step.title}
            className="border border-[#DECFAF] bg-[#FFF8E1] p-6"
          >
            <p className="text-xs font-medium tracking-[0.16em] text-[#9A6A0A]">
              0{index + 1}
            </p>
            <h2 className="mt-8 font-serif text-3xl text-[#17110A]">
              {step.title}
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#555]">{step.text}</p>
          </article>
        ))}
      </section>

      <section className="mt-12 border-t border-[#DECFAF] pt-8">
        <h2 className="font-serif text-3xl text-[#17110A]">
          Request help with an order
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#555]">
          Please include your order reference and checkout email when you
          contact us. This lets the team find your order quickly.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/contact"
            className="rounded-full bg-[#17110A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FCC542]"
          >
            Contact Jomi
          </Link>

          <Link
            href="/tracking"
            className="rounded-full border border-[#17110A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#17110A]"
          >
            Track order
          </Link>
        </div>
      </section>
    </main>
  );
}
