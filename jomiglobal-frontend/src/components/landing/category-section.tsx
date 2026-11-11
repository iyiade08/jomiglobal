import Image from "next/image";
import Link from "next/link";

export function CategorySection() {
  return (
    <section id="categories" className="bg-white px-5 py-20 sm:px-10 lg:py-32">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-12 max-w-[560px]">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#9A6A0A]">
            Discover Jomi
          </p>

          <h2 className="mt-4 font-serif text-5xl font-medium leading-none text-[#17110A] sm:text-6xl">
            Three ways to wear your confidence.
          </h2>

          <p className="mt-5 max-w-[460px] text-sm leading-7 text-[#3A3A3C]">
            From signature scents to statement pieces, discover collections made
            for every kind of entrance.
          </p>
        </div>

        <div className="grid gap-4 min-[900px]:grid-cols-2">
          <Link
            href="/shop?category=fragrances"
            className="group relative min-h-[550px] overflow-hidden bg-[#17110A] sm:min-h-[650px]"
          >
            <Image
              src="/elixer.jpg"
              alt="Jomi Elixer fragrance collection"
              fill
              className="object-cover transition duration-500 group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#17110A]/90 via-[#17110A]/10 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-7 text-white sm:p-10">
              <p className="text-xs uppercase tracking-[0.24em] text-[#FCC542]">
                Jomi Elixer
              </p>
              <h3 className="mt-3 font-serif text-4xl sm:text-5xl">
                Fragrance, remembered.
              </h3>
              <span className="mt-5 inline-block border-b border-[#FCC542] pb-1 text-xs font-medium uppercase tracking-[0.14em]">
                Explore fragrances
              </span>
            </div>
          </Link>

          <div className="grid gap-4">
            <Link
              href="/shop?category=accessories"
              className="group relative min-h-[280px] overflow-hidden bg-[#17110A] sm:min-h-[315px]"
            >
              <Image
                src="/jewels.jpg"
                alt="Jomi Jewels accessories collection"
                fill
                className="object-cover transition duration-500 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#17110A]/90 via-[#17110A]/15 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                <p className="text-xs uppercase tracking-[0.24em] text-[#FCC542]">
                  Jomi Jewels
                </p>
                <h3 className="mt-2 font-serif text-4xl">
                  The finishing touch.
                </h3>
              </div>
            </Link>

            <Link
              href="/shop?category=eyewear"
              className="group relative min-h-[280px] overflow-hidden bg-[#C88E20] sm:min-h-[315px]"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(255,248,225,0.75),transparent_25%),linear-gradient(135deg,#5d3a12_0%,#C88E20_48%,#17110A_100%)] transition duration-500 group-hover:scale-105" />

              <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                <p className="text-xs uppercase tracking-[0.24em] text-[#FFF8E1]">
                  Jomi X
                </p>
                <h3 className="mt-2 font-serif text-4xl">Seen your way.</h3>
                <span className="mt-4 inline-block border-b border-[#FCC542] pb-1 text-xs font-medium uppercase tracking-[0.14em]">
                  Explore eyewear
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
