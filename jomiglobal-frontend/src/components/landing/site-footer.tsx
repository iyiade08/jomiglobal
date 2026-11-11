import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer
      id="footer"
      className="mt-0 bg-[#17110A] px-5 pb-8 pt-20 text-sm text-[#E9DFCF] sm:px-10 lg:pt-24"
    >
      <div className="mx-auto grid max-w-[1280px] gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:gap-14">
        <div>
          <Link
            href="/"
            aria-label="Jomi Global home"
            className="inline-block rounded-md bg-white px-3 py-2"
          >
            <Image
              src="/jomi-logo.png"
              alt="Jomi Global"
              width={122}
              height={36}
              className="h-9 w-auto"
            />
          </Link>

          <p className="mt-5 max-w-[260px] leading-7 text-[#CFC3AE]">
            Adorning Royals.
            <br />
            Maintenance, Ede Road,
            <br />
            Ile-Ife, Osun State
          </p>
        </div>

        <div>
          <h2 className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#FCC542]">
            Contact
          </h2>

          <div className="mt-5 space-y-2 text-[#CFC3AE]">
            <a href="tel:+2348163195023" className="block hover:text-white">
              +234 816 319 5023
            </a>
            <a
              href="https://wa.me/2348065239959"
              target="_blank"
              rel="noreferrer"
              className="block hover:text-white"
            >
              WhatsApp +234 806 523 9959
            </a>
            <a
              href="mailto:jomijewels11@gmail.com"
              className="block hover:text-white"
            >
              jomijewels11@gmail.com
            </a>
          </div>
        </div>

        <div>
          <h2 className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#FCC542]">
            Help
          </h2>

          <div className="mt-5 space-y-2 text-[#CFC3AE]">
            <Link href="/shipping" className="block hover:text-white">
              Shipping & delivery
            </Link>
            <Link href="/tracking" className="block hover:text-white">
              Track an order
            </Link>
            <Link href="/returns" className="block hover:text-white">
              Returns & exchanges
            </Link>
            <Link href="/terms" className="block hover:text-white">
              Terms & conditions
            </Link>
            <Link href="/privacy" className="block hover:text-white">
              Privacy policy
            </Link>
          </div>
        </div>

        <div>
          <h2 className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#FCC542]">
            Newsletter
          </h2>

          <p className="mt-5 text-[#CFC3AE]">New arrivals and offers, first.</p>

          <input
            type="email"
            aria-label="Email address for newsletter"
            placeholder="Your email"
            className="mt-4 w-full border-b border-[#FCC542] bg-transparent py-3 text-sm text-white outline-none placeholder:text-[#8D8270]"
          />
        </div>
      </div>

      <p className="mx-auto mt-16 max-w-[1280px] border-t border-[#2C2216] pt-7 text-center text-xs text-[#8D8270]">
        © Jomi Global. All rights reserved.
      </p>
    </footer>
  );
}
