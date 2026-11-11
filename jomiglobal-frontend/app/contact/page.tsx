import { SiteFooter } from "../../src/components/landing/site-footer";

export default function ContactPage() {
  return (
    <div className="bg-white text-[#3a3a3c]">
      <main className="mx-auto max-w-[1280px] px-5 pb-24 sm:px-10">
        <p className="pt-7 text-[13px] text-[#666]">Home / Contact</p>

        <h1 className="mt-2 font-[family:var(--font-display)] text-5xl font-medium leading-none sm:text-6xl">
          Contact us
        </h1>

        <div className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]">
          <form className="rounded-md border border-[#e3e3e3] bg-white p-6 sm:p-7">
            <h2 className="mb-5 font-[family:var(--font-display)] text-3xl font-medium">
              Send us a message
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-[13px] font-medium">
                Name
                <input
                  className="mt-1.5 w-full rounded-md border border-[#cfcfcf] bg-white p-3.5 text-sm outline-none focus:border-[#c88e20]"
                  type="text"
                  placeholder="Your name"
                />
              </label>

              <label className="text-[13px] font-medium">
                Phone
                <input
                  className="mt-1.5 w-full rounded-md border border-[#cfcfcf] bg-white p-3.5 text-sm outline-none focus:border-[#c88e20]"
                  type="tel"
                  placeholder="+234"
                />
              </label>
            </div>

            <label className="mt-4 block text-[13px] font-medium">
              Email
              <input
                className="mt-1.5 w-full rounded-md border border-[#cfcfcf] bg-white p-3.5 text-sm outline-none focus:border-[#c88e20]"
                type="email"
                placeholder="you@email.com"
              />
            </label>

            <label className="mt-4 block text-[13px] font-medium">
              Message
              <textarea
                className="mt-1.5 min-h-40 w-full resize-y rounded-md border border-[#cfcfcf] bg-white p-3.5 text-sm outline-none focus:border-[#c88e20]"
                placeholder="How can we help?"
              />
            </label>

            <button
              className="mt-5 w-full rounded-full bg-[#3a3a3c] px-6 py-4 text-[13px] font-semibold uppercase tracking-[0.12em] text-[#fcc542]"
              type="button"
            >
              Send message
            </button>
          </form>

          <div className="space-y-6">
            <section className="rounded-md border border-[#e3e3e3] bg-white p-6 sm:p-7">
              <h2 className="mb-4 font-[family:var(--font-display)] text-3xl font-medium">
                Visit or call
              </h2>

              <div className="space-y-3 text-[15px] leading-6 text-[#555]">
                <p>
                  Maintenance, Ede Road,
                  <br />
                  Ile-Ife, Osun State
                </p>
                <p>
                  <a className="hover:text-[#9a6a0a]" href="tel:+2348163195023">
                    +234 816 319 5023
                  </a>
                </p>
                <p>
                  <a
                    className="hover:text-[#9a6a0a]"
                    href="https://wa.me/2348065239959"
                    rel="noreferrer"
                    target="_blank"
                  >
                    WhatsApp +234 806 523 9959
                  </a>
                </p>
                <p>
                  <a
                    className="hover:text-[#9a6a0a]"
                    href="mailto:jomijewels11@gmail.com"
                  >
                    jomijewels11@gmail.com
                  </a>
                </p>
              </div>
            </section>

            <div className="flex min-h-80 items-center justify-center rounded-md bg-[#3a3a3c] px-6 text-center text-xs uppercase tracking-[0.16em] text-[#fcc542]">
              Jomi Global location
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
