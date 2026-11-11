import Link from "next/link";

import { SiteFooter } from "../../src/components/landing/site-footer";

const outreaches = [
  {
    title: "Community outreach",
    description:
      "Supporting meaningful moments and practical needs within our communities.",
  },
  {
    title: "Giving with purpose",
    description:
      "Creating thoughtful opportunities for Royals to give back together.",
  },
  {
    title: "Growing impact",
    description:
      "Building a lasting culture of care, confidence and shared progress.",
  },
];

export default function HeartsPage() {
  return (
    <div className="bg-white text-[#3a3a3c]">
      <main>
        <section className="bg-[#17110a] px-5 py-24 text-center text-white sm:px-10 sm:py-28">
          <div className="mx-auto max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#fcc542]">
              Jomi Hearts
            </p>

            <h1 className="mt-4 font-[family:var(--font-display)] text-5xl font-medium leading-tight sm:text-6xl">
              Beyond commerce, we give back.
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base font-light leading-7 text-[#e9dfcf]">
              Our non-profit initiative extends the Jomi vision through
              community outreaches, giving back and making meaningful impact in
              the lives of others.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-10 sm:py-24">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#9a6a0a]">
            Our outreaches
          </p>

          <h2 className="mt-4 font-[family:var(--font-display)] text-5xl font-medium leading-none text-[#17110a] sm:text-6xl">
            Moments of impact
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {outreaches.map((outreach) => (
              <article
                key={outreach.title}
                className="rounded-md border border-[#e3e3e3] bg-white p-5"
              >
                <div className="flex aspect-[4/3] items-center justify-center bg-[linear-gradient(160deg,#fff8e1,#f0dca6)] px-6 text-center text-xs uppercase tracking-[0.16em] text-[#9a6a0a]">
                  Outreach photo
                </div>

                <h3 className="mt-5 font-[family:var(--font-display)] text-3xl font-medium text-[#17110a]">
                  {outreach.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-[#555]">
                  {outreach.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-[#fcc542] px-5 py-16 sm:px-10 sm:py-18">
          <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-8 md:flex-row md:items-center">
            <div>
              <h2 className="font-[family:var(--font-display)] text-5xl font-medium leading-none text-[#17110a]">
                Want to partner or support?
              </h2>

              <p className="mt-4 text-[#3a3a3c]">
                Reach out and join the work.
              </p>
            </div>

            <Link
              href="/contact"
              className="w-fit rounded-full bg-[#17110a] px-7 py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#fcc542]"
            >
              Contact Jomi Hearts
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
