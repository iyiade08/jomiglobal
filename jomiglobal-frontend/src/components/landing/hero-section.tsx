import Link from "next/link";

export function HeroSection() {
  return (
    <section className="relative flex min-h-[680px] items-end overflow-hidden bg-[#17110A] pb-14 text-white min-[900px]:min-h-[760px] min-[900px]:items-center min-[900px]:pb-0">
      <div
        className="absolute inset-y-0 right-0 w-full bg-cover bg-center min-[900px]:w-[56%] min-[900px]:bg-[center_18%]"
        style={{ backgroundImage: "url('/hero.jpg')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-[#17110A] via-[#17110A]/30 to-transparent min-[900px]:bg-gradient-to-r min-[900px]:from-[#17110A] min-[900px]:via-[#17110A]/25 min-[900px]:to-transparent" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 sm:px-10">
        <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#FCC542]">
          The Royal Collection
        </p>

        <h1 className="mt-5 max-w-[720px] font-serif text-[56px] font-medium leading-[0.95] sm:text-[76px] min-[900px]:text-[112px]">
          Adorning <i className="text-[#FCC542]">Royals.</i>
        </h1>

        <p className="mt-7 max-w-[400px] text-sm font-light leading-7 text-[#E9DFCF] sm:text-base">
          Fine fragrance, luxury accessories and real gold. Made for those who
          express themselves with confidence.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
          <Link
            href="/shop"
            className="rounded-full bg-[#FCC542] px-10 py-4 text-[12px] font-medium uppercase tracking-[0.12em] text-[#17110A] transition hover:bg-[#ffe082]"
          >
            Shop the collection
          </Link>

          <Link
            href="/gifts"
            className="border-b border-[#FCC542] pb-1 text-[12px] font-medium uppercase tracking-[0.12em] text-white transition hover:text-[#FCC542]"
          >
            Gift boxes
          </Link>
        </div>
      </div>

      <p className="absolute bottom-8 left-10 z-10 hidden text-[11px] uppercase tracking-[0.2em] text-[#E9DFCF] min-[900px]:block">
        Jomi Global · Ife · Lagos · Ibadan
      </p>
    </section>
  );
}
