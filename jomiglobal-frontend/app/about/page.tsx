const pillars = [
  {
    title: "Jomi Elixer",
    description: "Premium fragrances and perfume oils.",
  },
  {
    title: "Jomi Jewels",
    description: "Accessories and eyewear.",
  },
  {
    title: "Jomi X",
    description: "Real gold and luxury accessories.",
  },
  {
    title: "Jomi Hearts",
    description: "Our non-profit initiative.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-white text-[#3a3a3c]">
      <main>
        <section className="relative flex min-h-[750px] items-end overflow-hidden bg-[#17110a] pb-14 text-white sm:items-center sm:pb-0">
          <div
            className="absolute inset-y-0 right-0 w-full bg-cover sm:w-[56%]"
            style={{
              backgroundImage: 'url("/hero.jpg")',
              backgroundPosition: "center 18%",
            }}
          />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,#17110a_5%,transparent_75%),linear-gradient(90deg,#17110a_0%,rgba(23,17,10,0.4)_48%,transparent_80%)] sm:bg-[linear-gradient(90deg,#17110a_0%,rgba(23,17,10,0.35)_45%,transparent_75%)]" />

          <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 sm:px-10">
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#fcc542]">
              About us
            </p>

            <h1 className="mt-5 max-w-[720px] font-[family-name:var(--font-display)] text-6xl font-medium leading-[0.95] sm:text-7xl lg:text-8xl">
              Jomi Global,
              <br />
              <em className="text-[#fcc542]">Adorning Royals.</em>
            </h1>
          </div>
        </section>

        <section className="mx-auto max-w-[1280px] px-5 py-20 sm:px-10 lg:py-28">
          <div className="grid gap-12 md:grid-cols-[1.25fr_0.75fr] lg:gap-24">
            <div className="space-y-6 text-base leading-8 text-[#444] sm:text-lg">
              <p>
                Jomi Global is a thriving retail and wholesale lifestyle company
                with footprints in Ife, Lagos and Ibadan, dedicated to helping
                Royals look their best, feel confident and express their
                individuality.
              </p>

              <p>
                Our passion is to adorn Royals with unique, quality products
                that make them feel exceptional. We believe luxury and quality
                should be accessible, which is why we are committed to offering
                the best value at the best prices.
              </p>
            </div>

            <p className="text-base leading-8 text-[#444] sm:text-lg">
              At Jomi Global, we do not just sell products; we create
              experiences, inspire confidence and celebrate individuality. We
              are here to Adorn Royals.
            </p>
          </div>

          <div className="mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar) => (
              <article
                key={pillar.title}
                className="border-t border-[#c88e20] pt-5"
              >
                <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#17110a]">
                  {pillar.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#555]">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
