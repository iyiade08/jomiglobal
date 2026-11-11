import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-5 py-16 text-center">
      <section>
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#9A6A0A]">
          Error 404
        </p>

        <h1 className="mt-4 font-serif text-6xl leading-none text-[#17110A] sm:text-8xl">
          This piece is
          <br />
          not here.
        </h1>

        <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-[#555] sm:text-base">
          The page you are looking for may have moved, or it may no longer be
          available in the Jomi collection.
        </p>

        <Link
          href="/"
          className="mt-8 inline-block rounded-full bg-[#17110A] px-7 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#FCC542]"
        >
          Return home
        </Link>
      </section>
    </main>
  );
}
