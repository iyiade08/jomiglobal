"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { catalogApi, type Category, type Product } from "../../lib/catalog-api";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { SiteFooter } from "@/src/components/landing/site-footer";

type SortOption = "newest" | "price-low" | "price-high";

const genderOptions = [
  { value: "him", label: "Him" },
  { value: "her", label: "Her" },
  { value: "unisex", label: "Unisex" },
];

const materialOptions = [
  { value: "gold", label: "Gold" },
  { value: "silver", label: "Silver" },
  { value: "stainless", label: "Stainless steel" },
  { value: "plated", label: "Gold plated" },
  { value: "leather", label: "Leather" },
];

function formatPrice(price: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(price));
}

function getProductBadge(product: Product) {
  if (product.stock_quantity <= 0) return "Sold out";

  if (
    product.compare_at_price &&
    Number(product.compare_at_price) > Number(product.price)
  ) {
    return "Sale";
  }

  if (product.is_featured) return "New";
  if (product.stock_quantity <= 5) return "Low stock";

  return null;
}

function HeartIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      className="h-[18px] w-[18px]"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"
      />
    </svg>
  );
}

function FilterCheckbox({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-[#3A3A3C]">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 accent-[#17110A]"
      />
      {label}
    </label>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-[1280px] px-5 py-20 sm:px-10">
          Loading shop…
        </main>
      }
    >
      <ShopContent />
    </Suspense>
  );
}

function ShopContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [categories, setCategories] = useState<Category[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [quickAddedProductId, setQuickAddedProductId] = useState<number | null>(
    null,
  );

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") ?? "",
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedGenders, setSelectedGenders] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");

  const addCartItem = useCartStore((state) => state.addItem);
  const addWishlistItem = useWishlistStore((state) => state.addItem);
  const removeWishlistItem = useWishlistStore((state) => state.removeItem);
  const wishlistItems = useWishlistStore((state) => state.items);

  useEffect(() => {
    setSelectedCategory(searchParams.get("category") ?? "");
  }, [searchParams]);

  useEffect(() => {
    void Promise.all([catalogApi.categories(), catalogApi.products()])
      .then(([loadedCategories, loadedProducts]) => {
        setCategories(loadedCategories);
        setAllProducts(loadedProducts);
      })
      .catch(() => {
        // The main filtered request below provides the visible error state.
      });
  }, []);

  useEffect(() => {
    let active = true;

    setIsLoading(true);

    void catalogApi
      .products({
        category: selectedCategory || undefined,
        brands: selectedBrands,
        genders: selectedGenders,
        materials: selectedMaterials,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
      })
      .then((loadedProducts) => {
        if (!active) return;

        setProducts(loadedProducts);
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    selectedCategory,
    selectedBrands,
    selectedGenders,
    selectedMaterials,
    minPrice,
    maxPrice,
  ]);

  const activeCategory = categories.find(
    (category) => category.slug === selectedCategory,
  );

  const brands = useMemo(() => {
    const sourceBrands = ["Jomi Elixer", "Jomi Jewels", "Jomi X"];

    const productBrands = allProducts
      .map((product) => product.brand.trim())
      .filter(Boolean);

    return Array.from(new Set([...sourceBrands, ...productBrands]));
  }, [allProducts]);

  const sortedProducts = useMemo(() => {
    const result = [...products];

    if (sort === "price-low") {
      result.sort(
        (first, second) => Number(first.price) - Number(second.price),
      );
    }

    if (sort === "price-high") {
      result.sort(
        (first, second) => Number(second.price) - Number(first.price),
      );
    }

    return result;
  }, [products, sort]);

  function isWishlisted(productId: number) {
    return wishlistItems.some((item) => item.productId === productId);
  }

  function toggleFilter(
    value: string,
    selectedValues: string[],
    setSelectedValues: (values: string[]) => void,
  ) {
    if (selectedValues.includes(value)) {
      setSelectedValues(selectedValues.filter((item) => item !== value));
      return;
    }

    setSelectedValues([...selectedValues, value]);
  }

  function selectCategory(categorySlug: string) {
    setSelectedCategory(categorySlug);

    router.replace(
      categorySlug
        ? `/shop?category=${encodeURIComponent(categorySlug)}`
        : "/shop",
      { scroll: false },
    );
  }

  function clearFilters() {
    setSelectedCategory("");
    setSelectedBrands([]);
    setSelectedGenders([]);
    setSelectedMaterials([]);
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    router.replace("/shop", { scroll: false });
  }

  function handleQuickAdd(product: Product) {
    addCartItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      imageUrl: product.primary_image?.image_url ?? null,
    });

    setQuickAddedProductId(product.id);
  }

  function handleWishlist(product: Product) {
    if (isWishlisted(product.id)) {
      removeWishlistItem(product.id);
      return;
    }

    addWishlistItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      imageUrl: product.primary_image?.image_url ?? null,
    });
  }

  return (
    <>
      <main className="mx-auto max-w-[1280px] px-5 py-10 sm:px-10 lg:py-14">
        <p className="text-xs text-[#666]">Home / Shop</p>

        <h1 className="mt-3 font-serif text-5xl font-medium leading-none text-[#17110A] sm:text-[64px]">
          {activeCategory ? activeCategory.name : "All Products"}
        </h1>

        <p className="mt-4 text-sm text-[#555]">
          Perfumes, accessories, eyewear and gifts.
        </p>

        <div className="mt-10 grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-12">
          <aside className="border-b border-[#E6E0D6] pb-8 lg:border-b-0 lg:pb-0">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[#9A6A0A]">
                Filters
              </h2>

              <button
                type="button"
                onClick={clearFilters}
                className="text-[11px] uppercase tracking-[0.12em] text-[#555] underline transition hover:text-[#9A6A0A]"
              >
                Clear all
              </button>
            </div>

            <div className="mt-7">
              <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#9A6A0A]">
                Brand
              </h3>

              <div className="mt-4 space-y-3">
                {brands.map((brand) => (
                  <FilterCheckbox
                    key={brand}
                    label={brand}
                    checked={selectedBrands.includes(brand)}
                    onChange={() =>
                      toggleFilter(brand, selectedBrands, setSelectedBrands)
                    }
                  />
                ))}
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#9A6A0A]">
                Category
              </h3>

              <div className="mt-4 space-y-3">
                <FilterCheckbox
                  label="All products"
                  checked={!selectedCategory}
                  onChange={() => selectCategory("")}
                />

                {categories.map((category) => (
                  <FilterCheckbox
                    key={category.id}
                    label={category.name}
                    checked={selectedCategory === category.slug}
                    onChange={() => selectCategory(category.slug)}
                  />
                ))}
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#9A6A0A]">
                For
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">
                {genderOptions.map((gender) => {
                  const selected = selectedGenders.includes(gender.value);

                  return (
                    <button
                      key={gender.value}
                      type="button"
                      onClick={() =>
                        toggleFilter(
                          gender.value,
                          selectedGenders,
                          setSelectedGenders,
                        )
                      }
                      className={`rounded-full border px-4 py-2 text-sm transition ${
                        selected
                          ? "border-[#17110A] bg-[#17110A] text-[#FCC542]"
                          : "border-[#CFCFCF] text-[#3A3A3C] hover:border-[#17110A]"
                      }`}
                    >
                      {gender.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#9A6A0A]">
                Material
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">
                {materialOptions.map((material) => {
                  const selected = selectedMaterials.includes(material.value);

                  return (
                    <button
                      key={material.value}
                      type="button"
                      onClick={() =>
                        toggleFilter(
                          material.value,
                          selectedMaterials,
                          setSelectedMaterials,
                        )
                      }
                      className={`rounded-full border px-4 py-2 text-sm transition ${
                        selected
                          ? "border-[#17110A] bg-[#17110A] text-[#FCC542]"
                          : "border-[#CFCFCF] text-[#3A3A3C] hover:border-[#17110A]"
                      }`}
                    >
                      {material.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#9A6A0A]">
                Price
              </h3>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <label className="text-xs text-[#555]">
                  Min ₦
                  <input
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(event) => setMinPrice(event.target.value)}
                    placeholder="0"
                    className="mt-2 w-full border border-[#D8D0C5] px-3 py-2 text-sm text-[#17110A] outline-none transition focus:border-[#9A6A0A]"
                  />
                </label>

                <label className="text-xs text-[#555]">
                  Max ₦
                  <input
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(event) => setMaxPrice(event.target.value)}
                    placeholder="Any"
                    className="mt-2 w-full border border-[#D8D0C5] px-3 py-2 text-sm text-[#17110A] outline-none transition focus:border-[#9A6A0A]"
                  />
                </label>
              </div>
            </div>
          </aside>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E0D6] pb-4">
              <p className="text-sm text-[#555]">
                {isLoading
                  ? "Loading products…"
                  : `${sortedProducts.length} ${
                      sortedProducts.length === 1 ? "product" : "products"
                    }`}
              </p>

              <label className="flex items-center gap-2 text-sm text-[#555]">
                Sort:
                <select
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value as SortOption)
                  }
                  className="cursor-pointer border-0 bg-transparent font-medium text-[#17110A] outline-none"
                >
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                </select>
              </label>
            </div>

            {error ? (
              <p className="mt-12 text-sm text-red-700">
                Products could not load. Please refresh the page.
              </p>
            ) : !isLoading && sortedProducts.length === 0 ? (
              <div className="mt-12 border-y border-[#E6E0D6] py-16 text-center">
                <h2 className="font-serif text-3xl text-[#17110A]">
                  No products match these filters.
                </h2>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 border-b border-[#C88E20] pb-1 text-xs font-medium uppercase tracking-[0.14em] text-[#17110A]"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="mt-7 grid gap-x-6 gap-y-12 sm:grid-cols-2 min-[1180px]:grid-cols-4">
                {sortedProducts.map((product) => {
                  const badge = getProductBadge(product);
                  const saved = isWishlisted(product.id);
                  const isOutOfStock = product.stock_quantity <= 0;

                  return (
                    <article key={product.id} className="group">
                      <div className="relative aspect-[4/5] overflow-hidden bg-[#FFF8E1]">
                        <Link
                          href={`/products/${product.slug}`}
                          className="block h-full"
                          aria-label={`View ${product.name}`}
                        >
                          {product.primary_image ? (
                            <img
                              src={product.primary_image.image_url}
                              alt={
                                product.primary_image.alt_text || product.name
                              }
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-end bg-[radial-gradient(circle_at_75%_80%,rgba(252,197,66,0.65),transparent_22%),linear-gradient(135deg,#FFF8E1_0%,#F8F1E8_65%,#D9C59A_100%)] p-6">
                              <p className="font-serif text-3xl text-[#17110A]">
                                {product.brand || "Jomi Global"}
                              </p>
                            </div>
                          )}
                        </Link>

                        {badge && (
                          <span className="absolute left-3 top-3 rounded-full bg-[#17110A] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FCC542]">
                            {badge}
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => handleWishlist(product)}
                          aria-label={
                            saved
                              ? `Remove ${product.name} from wishlist`
                              : `Add ${product.name} to wishlist`
                          }
                          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white transition hover:text-[#9A6A0A] ${
                            saved ? "text-[#C88E20]" : "text-[#3A3A3C]"
                          }`}
                        >
                          <HeartIcon filled={saved} />
                        </button>

                        <button
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => handleQuickAdd(product)}
                          className="absolute bottom-3 left-3 right-3 bg-[#17110A] py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#FCC542] opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100 disabled:cursor-not-allowed disabled:opacity-100 disabled:text-[#E9DFCF]"
                        >
                          {isOutOfStock
                            ? "Sold out"
                            : quickAddedProductId === product.id
                              ? "Added to cart"
                              : "Quick add"}
                        </button>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <Link
                              href={`/products/${product.slug}`}
                              className="text-[15px] font-medium text-[#17110A] transition hover:text-[#9A6A0A]"
                            >
                              {product.name}
                            </Link>

                            {product.short_description && (
                              <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#555]">
                                {product.short_description}
                              </p>
                            )}
                          </div>

                          <p className="shrink-0 text-sm font-medium text-[#17110A]">
                            {formatPrice(product.price)}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
