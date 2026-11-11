import Image from "next/image";
import Link from "next/link";

const houseLinks = [
  {
    number: "01",
    name: "Jomi Elixer",
    description: "Fragrance & oils",
    href: "/shop?category=fragrances",
  },
  {
    number: "02",
    name: "Jomi Jewels",
    description: "Accessories & eyewear",
    href: "/shop?category=accessories",
  },
  {
    number: "03",
    name: "Jomi X",
    description: "Real gold",
    href: "/shop?category=real-gold",
  },
  {
    number: "04",
    name: "Jomi Hearts",
    description: "Giving back",
    href: "/#jomi-hearts",
  },
];

export function BrandStorySection() {
  return (
    <section
      id="our-story"
      className="bg-[#FFF8E1] px-5 py-20 sm:px-10 lg:py-32"
    >
      <div className="mx-auto grid max-w-[1280px] gap-16 min-[900px]:grid-cols-2 min-[900px]:items-center">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#9A6A0A]">
            The House of Jomi
          </p>

          <h2 className="mt-4 font-serif text-5xl font-medium leading-[0.95] text-[#17110A] sm:text-6xl">
            Luxury and quality
            <br />
            should be accessible.
          </h2>

          <div className="mt-12">
            {houseLinks.map((item) => (
              <Link
                key={item.number}
                href={item.href}
                className="group grid grid-cols-[42px_1fr_auto] items-center gap-3 border-t border-[#D9C79A] py-5 last:border-b"
              >
                <span className="text-xs text-[#9A6A0A]">{item.number}</span>

                <span className="font-serif text-2xl text-[#17110A]">
                  {item.name}
                </span>

                <span className="text-right text-xs text-[#3A3A3C] transition group-hover:text-[#9A6A0A]">
                  {item.description} →
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="relative h-[440px] sm:h-[560px]">
          <div className="absolute right-0 top-0 h-[78%] w-[78%] overflow-hidden">
            <Image
              src="/jewels.jpg"
              alt="Jomi Jewels collection"
              fill
              className="object-cover"
            />
          </div>

          <div className="absolute bottom-0 left-0 h-[46%] w-[50%] overflow-hidden border-[10px] border-[#FFF8E1]">
            <Image
              src="/elixer.jpg"
              alt="Jomi Elixer collection"
              fill
              className="object-cover object-center"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
