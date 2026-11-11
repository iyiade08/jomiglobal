"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

import { useAuth } from "../../../contexts/auth-context";
import { ApiError } from "../../../lib/api-client";
import {
  dashboardApi,
  type DashboardCategory,
  type DashboardProduct,
  type ProductInput,
} from "../../../lib/dashboard-api";

type ProductForm = {
  name: string;
  slug: string;
  sku: string;
  category: string;
  product_type: ProductInput["product_type"];
  brand: string;
  gender: ProductInput["gender"];
  material: ProductInput["material"];
  short_description: string;
  description: string;
  price: string;
  compare_at_price: string;
  stock_quantity: string;
  is_active: boolean;
  is_featured: boolean;
};

const emptyForm: ProductForm = {
  name: "",
  slug: "",
  sku: "",
  category: "",
  product_type: "other",
  brand: "Jomi Global",
  gender: "unisex",
  material: "",
  short_description: "",
  description: "",
  price: "",
  compare_at_price: "",
  stock_quantity: "0",
  is_active: true,
  is_featured: false,
};

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function toForm(product: DashboardProduct): ProductForm {
  return {
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    category: product.category?.toString() ?? "",
    product_type: product.product_type,
    brand: product.brand,
    gender: product.gender,
    material: product.material,
    short_description: product.short_description,
    description: product.description,
    price: product.price,
    compare_at_price: product.compare_at_price ?? "",
    stock_quantity: product.stock_quantity.toString(),
    is_active: product.is_active,
    is_featured: product.is_featured,
  };
}

function formatMoney(amount: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export default function AdminProductsPage() {
  const { user, isLoading } = useAuth();

  const [products, setProducts] = useState<DashboardProduct[]>([]);
  const [categories, setCategories] = useState<DashboardCategory[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingProduct, setEditingProduct] = useState<DashboardProduct | null>(
    null,
  );

  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAltText, setImageAltText] = useState("");
  const [imageSaving, setImageSaving] = useState(false);

  async function loadProducts() {
    try {
      const [productData, categoryData] = await Promise.all([
        dashboardApi.products(),
        dashboardApi.categories(),
      ]);

      setProducts(productData);
      setCategories(categoryData);
    } catch {
      setError("Could not load products. Refresh the page and try again.");
    } finally {
      setPageLoading(false);
    }
  }

  useEffect(() => {
    if (isLoading || !user?.is_staff) {
      return;
    }

    const timer = window.setTimeout(() => {
      void loadProducts();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isLoading, user]);

  function updateField<K extends keyof ProductForm>(
    field: K,
    value: ProductForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleNameChange(value: string) {
    setForm((current) => ({
      ...current,
      name: value,
      slug: editingProduct ? current.slug : makeSlug(value),
    }));
  }

  async function refreshProductImages(productId: number) {
    const images = await dashboardApi.productImages(productId);

    setProducts((current) =>
      current.map((product) =>
        product.id === productId ? { ...product, images } : product,
      ),
    );

    setEditingProduct((current) =>
      current?.id === productId ? { ...current, images } : current,
    );
  }

  async function addProductImage() {
    if (!editingProduct || !imageUrl.trim()) {
      return;
    }

    setImageSaving(true);
    setError(null);
    setMessage(null);

    try {
      await dashboardApi.addProductImage(editingProduct.id, {
        image_url: imageUrl.trim(),
        alt_text: imageAltText.trim(),
        sort_order: editingProduct.images.length,
        is_primary: editingProduct.images.length === 0,
      });

      setImageUrl("");
      setImageAltText("");

      await refreshProductImages(editingProduct.id);
      setMessage("Product image added successfully.");
    } catch {
      setError("The image could not be added. Check that the URL is valid.");
    } finally {
      setImageSaving(false);
    }
  }

  async function makePrimaryImage(imageId: number) {
    if (!editingProduct) {
      return;
    }

    setError(null);
    setMessage(null);

    try {
      await dashboardApi.updateProductImage(editingProduct.id, imageId, {
        is_primary: true,
      });

      await refreshProductImages(editingProduct.id);
      setMessage("Primary image updated.");
    } catch {
      setError("The primary image could not be updated.");
    }
  }

  async function deleteProductImage(imageId: number) {
    if (!editingProduct) {
      return;
    }

    const confirmed = window.confirm(
      "Delete this product image? This cannot be undone.",
    );

    if (!confirmed) {
      return;
    }

    setError(null);
    setMessage(null);

    try {
      await dashboardApi.deleteProductImage(editingProduct.id, imageId);
      await refreshProductImages(editingProduct.id);
      setMessage("Product image deleted.");
    } catch {
      setError("The image could not be deleted.");
    }
  }

  function resetForm() {
    setEditingProduct(null);
    setForm(emptyForm);
    setImageUrl("");
    setImageAltText("");
    setError(null);
    setMessage(null);
  }

  function buildProductInput(): ProductInput {
    return {
      name: form.name.trim(),
      slug: form.slug.trim(),
      sku: form.sku.trim(),
      category: form.category ? Number(form.category) : null,
      product_type: form.product_type,
      brand: form.brand.trim(),
      gender: form.gender,
      material: form.material,
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      price: form.price,
      compare_at_price: form.compare_at_price || null,
      stock_quantity: Number(form.stock_quantity),
      is_active: form.is_active,
      is_featured: form.is_featured,
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const input = buildProductInput();

      if (editingProduct) {
        await dashboardApi.updateProduct(editingProduct.id, input);
        setMessage("Product updated successfully.");
      } else {
        await dashboardApi.createProduct(input);
        setMessage("Product created successfully.");
      }

      resetForm();
      await loadProducts();
    } catch (caught) {
      if (
        caught instanceof ApiError &&
        typeof caught.data === "object" &&
        caught.data !== null
      ) {
        const details = Object.values(caught.data)
          .flatMap((value) =>
            Array.isArray(value) ? value.map(String) : [String(value)],
          )
          .join(" ");

        setError(details || "The product could not be saved.");
      } else {
        setError(
          "The product could not be saved. Check the slug, SKU, and required fields.",
        );
      }
    } finally {
      setSaving(false);
    }
  }

  function startEditing(product: DashboardProduct) {
    setEditingProduct(product);
    setForm(toForm(product));
    setError(null);
    setMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteProduct(product: DashboardProduct) {
    const confirmed = window.confirm(
      `Delete "${product.name}"? This cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setError(null);
    setMessage(null);

    try {
      await dashboardApi.deleteProduct(product.id);

      if (editingProduct?.id === product.id) {
        resetForm();
      }

      setMessage("Product deleted successfully.");
      await loadProducts();
    } catch {
      setError("The product could not be deleted.");
    }
  }

  if (isLoading || (user?.is_staff && pageLoading)) {
    return (
      <main className="mx-auto min-h-[70vh] max-w-[1280px] px-5 py-16">
        <p className="text-sm text-[#6f6861]">Loading product manager…</p>
      </main>
    );
  }

  if (!user?.is_staff) {
    return (
      <main className="mx-auto min-h-[70vh] max-w-[1280px] px-5 py-16">
        <p className="text-sm text-[#6f6861]">
          Staff access is required to manage products.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-[1280px] px-5 py-10 sm:px-10 lg:px-16">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-[#eadfc4] pb-7">
        <div>
          <p className="text-xs font-semibold tracking-[0.22em] text-[#9a6a0a]">
            JOMI GLOBAL ADMIN
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl text-[#17110a]">
            Product manager
          </h1>
        </div>

        <Link
          href="/admin"
          className="text-xs font-semibold tracking-[0.1em] text-[#17110a] underline underline-offset-4"
        >
          ← STORE OVERVIEW
        </Link>
      </div>

      {message ? (
        <div className="mt-6 border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          {message}
        </div>
      ) : null}

      {error ? (
        <div className="mt-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <section className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <form
          onSubmit={handleSubmit}
          className="border border-[#eadfc4] bg-[#fff8e1] p-6"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#17110a]">
              {editingProduct ? "Edit product" : "Add product"}
            </h2>

            {editingProduct ? (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold tracking-[0.1em] underline underline-offset-4"
              >
                CANCEL
              </button>
            ) : null}
          </div>

          <div className="mt-6 grid gap-4">
            <label className="text-sm">
              Name
              <input
                required
                value={form.name}
                onChange={(event) => handleNameChange(event.target.value)}
                className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm">
                Slug
                <input
                  required
                  value={form.slug}
                  onChange={(event) => updateField("slug", event.target.value)}
                  className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
                />
              </label>

              <label className="text-sm">
                SKU
                <input
                  required
                  value={form.sku}
                  onChange={(event) => updateField("sku", event.target.value)}
                  className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm">
                Category
                <select
                  value={form.category}
                  onChange={(event) =>
                    updateField("category", event.target.value)
                  }
                  className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
                >
                  <option value="">No category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm">
                Product type
                <select
                  value={form.product_type}
                  onChange={(event) =>
                    updateField(
                      "product_type",
                      event.target.value as ProductInput["product_type"],
                    )
                  }
                  className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
                >
                  <option value="fragrance">Fragrance</option>
                  <option value="accessory">Accessory</option>
                  <option value="eyewear">Eyewear</option>
                  <option value="gold">Real Gold</option>
                  <option value="other">Other</option>
                </select>
              </label>
            </div>

            <label className="text-sm">
              Brand
              <input
                value={form.brand}
                onChange={(event) => updateField("brand", event.target.value)}
                className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm">
                For
                <select
                  value={form.gender}
                  onChange={(event) =>
                    updateField(
                      "gender",
                      event.target.value as ProductInput["gender"],
                    )
                  }
                  className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
                >
                  <option value="unisex">Unisex</option>
                  <option value="him">Him</option>
                  <option value="her">Her</option>
                </select>
              </label>

              <label className="text-sm">
                Material
                <select
                  value={form.material}
                  onChange={(event) =>
                    updateField(
                      "material",
                      event.target.value as ProductInput["material"],
                    )
                  }
                  className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
                >
                  <option value="">Not specified</option>
                  <option value="gold">Gold</option>
                  <option value="silver">Silver</option>
                  <option value="stainless">Stainless steel</option>
                  <option value="plated">Gold plated</option>
                  <option value="leather">Leather</option>
                  <option value="other">Other</option>
                </select>
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm">
                Selling price (₦)
                <input
                  required
                  min="0"
                  step="0.01"
                  type="number"
                  value={form.price}
                  onChange={(event) => updateField("price", event.target.value)}
                  className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
                />
              </label>

              <label className="text-sm">
                Compare-at price (optional)
                <input
                  min="0"
                  step="0.01"
                  type="number"
                  value={form.compare_at_price}
                  onChange={(event) =>
                    updateField("compare_at_price", event.target.value)
                  }
                  className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
                />
              </label>
            </div>

            <label className="text-sm">
              Stock quantity
              <input
                required
                min="0"
                type="number"
                value={form.stock_quantity}
                onChange={(event) =>
                  updateField("stock_quantity", event.target.value)
                }
                className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
              />
            </label>

            <label className="text-sm">
              Short description
              <input
                value={form.short_description}
                onChange={(event) =>
                  updateField("short_description", event.target.value)
                }
                className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
              />
            </label>

            <label className="text-sm">
              Full description
              <textarea
                rows={4}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                className="mt-1 w-full resize-y border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
              />
            </label>

            <div className="flex flex-wrap gap-5 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(event) =>
                    updateField("is_active", event.target.checked)
                  }
                />
                Available in store
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(event) =>
                    updateField("is_featured", event.target.checked)
                  }
                />
                Feature on homepage
              </label>
            </div>
            {editingProduct ? (
              <section className="mt-2 border-t border-[#d8ccbc] pt-6">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.16em] text-[#9a6a0a]">
                      PRODUCT IMAGES
                    </p>
                    <p className="mt-1 text-sm text-[#6f6861]">
                      Paste a hosted image URL. The first image becomes primary
                      automatically.
                    </p>
                  </div>

                  <span className="text-xs text-[#6f6861]">
                    {editingProduct.images.length} image
                    {editingProduct.images.length === 1 ? "" : "s"}
                  </span>
                </div>

                <div className="mt-4 grid gap-3">
                  <label className="text-sm">
                    Image URL
                    <input
                      type="url"
                      placeholder="https://..."
                      value={imageUrl}
                      onChange={(event) => setImageUrl(event.target.value)}
                      className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
                    />
                  </label>

                  <label className="text-sm">
                    Alt text
                    <input
                      placeholder="Describe the product image"
                      value={imageAltText}
                      onChange={(event) => setImageAltText(event.target.value)}
                      className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
                    />
                  </label>

                  <button
                    type="button"
                    disabled={imageSaving || !imageUrl.trim()}
                    onClick={() => void addProductImage()}
                    className="w-fit rounded-full border border-[#17110a] px-4 py-2 text-xs font-semibold tracking-[0.1em] text-[#17110a] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {imageSaving ? "ADDING IMAGE…" : "ADD IMAGE"}
                  </button>
                </div>

                {editingProduct.images.length > 0 ? (
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    {editingProduct.images.map((image) => (
                      <article
                        key={image.id}
                        className="overflow-hidden border border-[#d8ccbc] bg-white"
                      >
                        <div
                          className="aspect-square bg-[#f6f0e7] bg-cover bg-center"
                          style={{
                            backgroundImage: `url("${image.image_url}")`,
                          }}
                        />

                        <div className="p-3">
                          <p className="truncate text-xs text-[#6f6861]">
                            {image.alt_text || "No alt text"}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            {image.is_primary ? (
                              <span className="rounded-full bg-[#17110a] px-3 py-1.5 text-[10px] font-semibold tracking-[0.08em] text-[#fcc542]">
                                PRIMARY
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => void makePrimaryImage(image.id)}
                                className="rounded-full border border-[#17110a] px-3 py-1.5 text-[10px] font-semibold tracking-[0.08em]"
                              >
                                MAKE PRIMARY
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => void deleteProductImage(image.id)}
                              className="rounded-full border border-red-300 px-3 py-1.5 text-[10px] font-semibold tracking-[0.08em] text-red-700"
                            >
                              DELETE
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : null}
              </section>
            ) : null}
            <button
              disabled={saving}
              className="mt-2 rounded-full bg-[#17110a] px-5 py-3 text-xs font-semibold tracking-[0.12em] text-[#fcc542] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "SAVING…"
                : editingProduct
                  ? "SAVE CHANGES"
                  : "CREATE PRODUCT"}
            </button>
          </div>
        </form>

        <section className="border border-[#eadfc4]">
          <div className="flex items-center justify-between border-b border-[#eadfc4] px-5 py-4">
            <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#17110a]">
              All products
            </h2>
            <span className="text-xs text-[#6f6861]">
              {products.length} product{products.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="divide-y divide-[#eee7dc]">
            {products.map((product) => (
              <article
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div>
                  <p className="font-semibold text-[#17110a]">{product.name}</p>
                  <p className="mt-1 text-xs text-[#6f6861]">
                    {product.sku} · {product.category_name || "Uncategorised"} ·{" "}
                    {product.stock_quantity} in stock
                  </p>
                  <p className="mt-2 text-sm font-medium">
                    {formatMoney(product.price)}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => startEditing(product)}
                    className="rounded-full border border-[#17110a] px-4 py-2 text-xs font-semibold tracking-[0.08em]"
                  >
                    EDIT
                  </button>
                  <button
                    onClick={() => void deleteProduct(product)}
                    className="rounded-full border border-red-300 px-4 py-2 text-xs font-semibold tracking-[0.08em] text-red-700"
                  >
                    DELETE
                  </button>
                </div>
              </article>
            ))}

            {products.length === 0 ? (
              <p className="p-5 text-sm text-[#6f6861]">
                No products have been added yet.
              </p>
            ) : null}
          </div>
        </section>
      </section>
    </main>
  );
}
