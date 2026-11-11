const sections = [
  {
    title: "Using this store",
    text: "You agree to provide accurate information when creating an account or placing an order. Jomi Global may contact you using the details supplied to confirm or fulfil your order.",
  },
  {
    title: "Products and availability",
    text: "Product images, descriptions, and prices are presented as accurately as possible. Availability is subject to stock, and we may contact you if an item becomes unavailable after an order is placed.",
  },
  {
    title: "Orders and payment",
    text: "An order is subject to confirmation. Online payments are processed through Paystack, while WhatsApp orders are confirmed directly with our team before payment or dispatch.",
  },
  {
    title: "Delivery",
    text: "Delivery fees and dispatch arrangements are confirmed for each order. Delivery timing may depend on your location, courier availability, and order confirmation.",
  },
  {
    title: "Returns and support",
    text: "Return or exchange requests are reviewed individually. Please contact Jomi Global promptly and provide your order reference and checkout email so we can assist you.",
  },
];

export default function TermsPage() {
  return (
    <main className="mx-auto min-h-[70vh] max-w-[980px] px-5 py-12 sm:px-10 lg:py-16">
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#9A6A0A]">
        Legal
      </p>

      <h1 className="mt-3 font-serif text-5xl leading-none text-[#17110A] sm:text-6xl">
        Terms & conditions
      </h1>

      <p className="mt-6 max-w-2xl text-sm leading-7 text-[#555] sm:text-base">
        These terms outline how Jomi Global accepts, confirms, and fulfils
        orders placed through this store.
      </p>

      <section className="mt-12 divide-y divide-[#DECFAF] border-y border-[#DECFAF]">
        {sections.map((section, index) => (
          <article
            key={section.title}
            className="grid gap-4 py-7 sm:grid-cols-[70px_minmax(0,1fr)]"
          >
            <p className="text-xs font-medium tracking-[0.16em] text-[#9A6A0A]">
              0{index + 1}
            </p>

            <div>
              <h2 className="font-serif text-3xl text-[#17110A]">
                {section.title}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[#555]">
                {section.text}
              </p>
            </div>
          </article>
        ))}
      </section>

      <p className="mt-8 text-xs leading-6 text-[#777]">
        Last updated: November 2026. Review this page with the client before
        public launch, especially the delivery and returns terms.
      </p>
    </main>
  );
}
