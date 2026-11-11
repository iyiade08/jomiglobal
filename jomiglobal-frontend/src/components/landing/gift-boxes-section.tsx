import Link from "next/link";

export function GiftBoxesSection() {
  return (
    <section
      id="gift-boxes"
      className="bg-[#17110A] px-5 py-20 text-white sm:px-10 lg:py-32"
    >
      <div className="mx-auto grid max-w-[1280px] gap-12 min-[900px]:grid-cols-2 min-[900px]:items-center min-[900px]:gap-20">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#FCC542]">
            Customized gift boxes
          </p>

          <h2 className="mt-4 font-serif text-5xl font-medium leading-none sm:text-6xl">
            The art of giving.
          </h2>

          <p className="mt-6 max-w-[440px] text-sm font-light leading-7 text-[#E9DFCF]">
            We curate the very best gift boxes for him and her. Choose the box,
            pick every piece, add your message. We wrap it beautifully.
          </p>

          <div className="mt-8 grid max-w-[440px] grid-cols-2 gap-4">
            <Link
              href="/shop"
              className="border border-[#FCC542] px-4 py-5 text-center text-xs font-medium uppercase tracking-[0.14em] text-[#FCC542] transition hover:bg-[#FCC542] hover:text-[#17110A]"
            >
              For him
            </Link>

            <Link
              href="/shop"
              className="border border-[#FCC542] px-4 py-5 text-center text-xs font-medium uppercase tracking-[0.14em] text-[#FCC542] transition hover:bg-[#FCC542] hover:text-[#17110A]"
            >
              For her
            </Link>
          </div>
        </div>

        <div className="relative min-h-[380px] overflow-hidden border border-[#C88E20] bg-[radial-gradient(circle_at_70%_25%,rgba(252,197,66,0.55),transparent_20%),linear-gradient(135deg,#211507_0%,#5A3D10_55%,#17110A_100%)] sm:min-h-[520px]">
          <p className="absolute left-6 top-6 text-[10px] uppercase tracking-[0.2em] text-[#FCC542]">
            Custom gift box collection
          </p>

          <div className="absolute bottom-8 left-8 h-44 w-44 rotate-[-8deg] border border-[#FCC542]/70 bg-[#17110A]/70 shadow-2xl sm:h-56 sm:w-56" />

          <div className="absolute bottom-14 right-10 h-36 w-36 rotate-[11deg] border border-[#FFF8E1]/60 bg-[#C88E20]/30 sm:h-48 sm:w-48" />
        </div>
      </div>
    </section>
  );
}
