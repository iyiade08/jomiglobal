function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-7 w-7 fill-none stroke-[#C88E20] stroke-[1.4]"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" />
    </svg>
  );
}

export function InstagramSection() {
  return (
    <section className="bg-white px-5 pb-0 pt-20 text-center sm:px-10 lg:pt-24">
      <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#9A6A0A]">
        Follow the journey
      </p>

      <h2 className="mt-4 font-serif text-5xl font-medium leading-none text-[#17110A] sm:text-6xl">
        @jomiglobal
      </h2>

      <div className="mx-auto mt-12 grid max-w-[1280px] grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, index) => (
          <a
            key={index}
            href="https://www.instagram.com/"
            target="_blank"
            rel="noreferrer"
            aria-label={`Open Jomi Global Instagram post ${index + 1}`}
            className="flex aspect-square flex-col items-center justify-center gap-3 bg-[linear-gradient(160deg,#FFF8E1,#F0DCA6)] transition hover:brightness-95"
          >
            <InstagramIcon />
            <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#9A6A0A]">
              Instagram post
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
