"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { catalogApi, type Product } from "../../lib/catalog-api";
import { useCartStore } from "../../store/cart-store";

type BoxSize = "Mini" | "Midi" | "Maxi";
type Recipient = "For Him" | "For Her";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function GiftsPage() {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [boxSize, setBoxSize] = useState<BoxSize>("Midi");
  const [recipient, setRecipient] = useState<Recipient>("For Him");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    void catalogApi
      .products()
      .then((loadedProducts) => {
        if (active) setProducts(loadedProducts);
      })
      .catch(() => {
        if (active) {
          setError("Gift items could not load. Please refresh the page.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const selectedProducts = useMemo(
    () => products.filter((product) => selectedIds.includes(product.id)),
    [products, selectedIds],
  );

  const total = selectedProducts.reduce(
    (sum, product) => sum + Number(product.price),
    0,
  );

  function toggleProduct(productId: number) {
    setError("");

    setSelectedIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  }

  function handleAddToCart() {
    if (selectedProducts.length === 0) {
      setError("Choose at least one item for the gift box.");
      return;
    }

    selectedProducts.forEach((product) => {
      addItem({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: Number(product.price),
        imageUrl: product.primary_image?.image_url ?? null,
      });
    });

    sessionStorage.setItem(
      "jomi-gift-note",
      [
        `Gift box: ${boxSize} · ${recipient}`,
        message.trim() ? `Gift card message: ${message.trim()}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    );

    router.push("/cart");
  }

  return (
    <main className="bg-white text-[#3a3a3c]">
      <section className="bg-[#fff8e1]">
        <div className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8 sm:py-14 lg:py-16">
          <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#9a6a0a]">
            Customized gift boxes
          </p>

          <h1 className="mt-2 max-w-3xl font-[family:var(--font-display)] text-[42px] font-medium leading-[1.02] text-[#17110a] sm:text-5xl lg:text-[58px]">
            We curate the very best gift boxes for him &amp; her.
          </h1>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1200px] gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)] lg:gap-12 lg:py-14">
        <div className="space-y-8">
          <section>
            <div className="flex items-center gap-3">
              <span className="flex size-7 items-center justify-center rounded-full bg-[#fcc542] text-xs font-semibold text-[#17110a]">
                1
              </span>
              <h2 className="font-[family:var(--font-display)] text-2xl font-medium text-[#17110a]">
                Choose your box
              </h2>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {(["Mini", "Midi", "Maxi"] as BoxSize[]).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setBoxSize(size)}
                  className={`rounded-full border px-4 py-2 text-xs transition ${
                    boxSize === size
                      ? "border-[#3a3a3c] bg-[#3a3a3c] text-[#fcc542]"
                      : "border-[#cfcfcf] bg-white text-[#3a3a3c] hover:border-[#c88e20]"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3">
              <span className="flex size-7 items-center justify-center rounded-full bg-[#fcc542] text-xs font-semibold text-[#17110a]">
                2
              </span>
              <h2 className="font-[family:var(--font-display)] text-2xl font-medium text-[#17110a]">
                Who is it for?
              </h2>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {(["For Him", "For Her"] as Recipient[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setRecipient(option)}
                  className={`rounded-full border px-4 py-2 text-xs transition ${
                    recipient === option
                      ? "border-[#3a3a3c] bg-[#3a3a3c] text-[#fcc542]"
                      : "border-[#cfcfcf] bg-white text-[#3a3a3c] hover:border-[#c88e20]"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3">
              <span className="flex size-7 items-center justify-center rounded-full bg-[#fcc542] text-xs font-semibold text-[#17110a]">
                3
              </span>
              <h2 className="font-[family:var(--font-display)] text-2xl font-medium text-[#17110a]">
                Pick your items
              </h2>
            </div>

            {isLoading ? (
              <p className="mt-4 text-sm text-[#666]">Loading gift items…</p>
            ) : products.length === 0 ? (
              <p className="mt-4 text-sm text-[#666]">
                No gift items are available right now.
              </p>
            ) : (
              <>
                <div className="mt-4 flex flex-wrap gap-2">
                  {products.map((product) => {
                    const selected = selectedIds.includes(product.id);

                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => toggleProduct(product.id)}
                        className={`rounded-full border px-4 py-2 text-xs transition ${
                          selected
                            ? "border-[#3a3a3c] bg-[#3a3a3c] text-[#fcc542]"
                            : "border-[#cfcfcf] bg-white text-[#3a3a3c] hover:border-[#c88e20]"
                        }`}
                      >
                        {product.name}
                      </button>
                    );
                  })}
                </div>

                <p className="mt-3 text-xs text-[#777]">
                  Select one or more pieces for your gift box.
                </p>
              </>
            )}
          </section>

          <section>
            <div className="flex items-center gap-3">
              <span className="flex size-7 items-center justify-center rounded-full bg-[#fcc542] text-xs font-semibold text-[#17110a]">
                4
              </span>
              <h2 className="font-[family:var(--font-display)] text-2xl font-medium text-[#17110a]">
                Add a gift card message
              </h2>
            </div>

            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={4}
              placeholder="Write your message"
              className="mt-4 w-full rounded-sm border border-[#cfcfcf] bg-white p-4 text-sm outline-none transition focus:border-[#c88e20]"
            />
          </section>
        </div>

        <aside className="h-fit border border-[#fcc542] bg-[#fff8e1] p-5 sm:p-6">
          <h2 className="font-[family:var(--font-display)] text-2xl font-medium text-[#17110a]">
            Your gift box
          </h2>

          <div className="mt-4 border-y border-[#d9c79a] py-3 text-xs">
            <div className="flex justify-between gap-3">
              <span>
                {boxSize} box · {recipient}
              </span>
              <span>{selectedProducts.length} item(s)</span>
            </div>

            {selectedProducts.length > 0 ? (
              selectedProducts.map((product) => (
                <div
                  key={product.id}
                  className="mt-3 flex justify-between gap-3 text-[#555]"
                >
                  <span>{product.name}</span>
                  <span>{formatPrice(Number(product.price))}</span>
                </div>
              ))
            ) : (
              <p className="mt-3 text-[#777]">Choose your gift pieces.</p>
            )}
          </div>

          <div className="mt-4 flex justify-between gap-3 text-sm font-semibold text-[#17110a]">
            <span>Items total</span>
            <span>{formatPrice(total)}</span>
          </div>

          {error && (
            <p className="mt-4 rounded-sm bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={isLoading}
            onClick={handleAddToCart}
            className="mt-5 w-full rounded-full bg-[#3a3a3c] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#fcc542] transition hover:bg-[#17110a] disabled:opacity-60"
          >
            Add box items to cart
          </button>

          <p className="mt-3 text-center text-[11px] leading-5 text-[#555]">
            To shop: @jomi_jewels_ · 08065239959
          </p>
        </aside>
      </section>
    </main>
  );
}
