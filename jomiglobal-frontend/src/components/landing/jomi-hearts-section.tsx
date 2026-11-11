import Link from "next/link";

export function JomiHeartsSection() {
  return (
    <section
      id="jomi-hearts"
      className="bg-[#FFF8E1] px-5 py-24 text-center sm:px-10 lg:py-28"
    >
      <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#9A6A0A]">
        Jomi Hearts
      </p>

      <h2 className="mx-auto mt-4 max-w-[760px] font-serif text-5xl font-medium leading-[1.05] text-[#17110A] sm:text-6xl">
        Beyond commerce, we give back.
      </h2>

      <p className="mx-auto mt-5 max-w-[540px] text-sm leading-7 text-[#3A3A3C] sm:text-base">
        Our non-profit initiative reaches communities through outreach and
        meaningful impact in the lives of others.
      </p>

      <Link
        href="#footer"
        className="mt-7 inline-block border-b border-[#C88E20] pb-1 text-xs font-medium uppercase tracking-[0.14em] text-[#17110A] transition hover:text-[#9A6A0A]"
      >
        Our impact
      </Link>
    </section>
  );
}
