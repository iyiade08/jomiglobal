const sections = [
  {
    title: "Information we collect",
    text: "When you create an account or place an order, Jomi Global may collect your name, email address, phone number, delivery address, order details, and payment-related order status.",
  },
  {
    title: "How we use your information",
    text: "We use this information to process orders, arrange delivery, provide customer support, maintain your account, and communicate essential updates about your purchase.",
  },
  {
    title: "Payments",
    text: "Online payments are processed by Paystack. Jomi Global does not store your full card details on its own systems.",
  },
  {
    title: "Sharing information",
    text: "We only share the information needed to fulfil your order with trusted services involved in payment processing, delivery, or customer support.",
  },
  {
    title: "Your choices",
    text: "You may contact Jomi Global to ask about the personal information connected to your account or to request an update to inaccurate information.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto min-h-[70vh] max-w-[980px] px-5 py-12 sm:px-10 lg:py-16">
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#9A6A0A]">
        Legal
      </p>

      <h1 className="mt-3 font-serif text-5xl leading-none text-[#17110A] sm:text-6xl">
        Privacy policy
      </h1>

      <p className="mt-6 max-w-2xl text-sm leading-7 text-[#555] sm:text-base">
        This policy explains how Jomi Global uses and protects the information
        you share when visiting our store, creating an account, or placing an
        order.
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
        Last updated: November 2026. Review this policy with the client before
        public launch to ensure it reflects Jomi Global’s final operations.
      </p>
    </main>
  );
}
