import Link from "next/link";

export function AnniversarySaleSection() {
  return (
    <section className="bg-[#FCC542] px-5 py-20 text-center text-[#17110A] sm:px-10 lg:py-24">
      <div className="mx-auto max-w-[1200px] border border-[#17110A] px-5 py-14 sm:px-10 lg:py-16">
        <p className="text-xs font-medium uppercase tracking-[0.2em]">
          Special anniversary sales · 5th–8th November
        </p>

        <h2 className="mt-4 font-serif text-6xl font-medium leading-none sm:text-7xl lg:text-8xl">
          Up to 15% off.
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 sm:text-base">
          Free gifts on all orders above ₦20,000 · Luxury accessories, glasses &
          shades, perfumes and perfume oil.
        </p>

        <Link
          href="/shop"
          className="mt-8 inline-block rounded-full bg-[#17110A] px-8 py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#FCC542] transition hover:bg-[#3A3A3C]"
        >
          Shop the sale
        </Link>
      </div>
    </section>
  );
}
