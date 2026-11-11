"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";

import { useAuth } from "../../../contexts/auth-context";
import {
  dashboardApi,
  type CategoryInput,
  type DashboardCategory,
} from "../../../lib/dashboard-api";

type CategoryForm = {
  name: string;
  slug: string;
  description: string;
  image_url: string;
  is_active: boolean;
  sort_order: string;
};

const emptyForm: CategoryForm = {
  name: "",
  slug: "",
  description: "",
  image_url: "",
  is_active: true,
  sort_order: "0",
};

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function toForm(category: DashboardCategory): CategoryForm {
  return {
    name: category.name,
    slug: category.slug,
    description: category.description,
    image_url: category.image_url,
    is_active: category.is_active,
    sort_order: category.sort_order.toString(),
  };
}

export default function AdminCategoriesPage() {
  const { user, isLoading } = useAuth();

  const [categories, setCategories] = useState<DashboardCategory[]>([]);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [editingCategory, setEditingCategory] =
    useState<DashboardCategory | null>(null);

  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadCategories() {
    try {
      setCategories(await dashboardApi.categories());
    } catch {
      setError("Could not load categories. Refresh the page and try again.");
    } finally {
      setPageLoading(false);
    }
  }

  useEffect(() => {
    if (isLoading || !user?.is_staff) {
      return;
    }

    const timer = window.setTimeout(() => {
      void loadCategories();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isLoading, user]);

  function updateField<K extends keyof CategoryForm>(
    field: K,
    value: CategoryForm[K],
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
      slug: editingCategory ? current.slug : makeSlug(value),
    }));
  }

  function resetForm() {
    setEditingCategory(null);
    setForm(emptyForm);
    setMessage(null);
    setError(null);
  }

  function buildCategoryInput(): CategoryInput {
    return {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      image_url: form.image_url.trim(),
      is_active: form.is_active,
      sort_order: Number(form.sort_order),
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const input = buildCategoryInput();

      if (editingCategory) {
        await dashboardApi.updateCategory(editingCategory.id, input);
        setMessage("Category updated successfully.");
      } else {
        await dashboardApi.createCategory(input);
        setMessage("Category created successfully.");
      }

      resetForm();
      await loadCategories();
    } catch {
      setError(
        "The category could not be saved. Ensure the name and slug are unique.",
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditing(category: DashboardCategory) {
    setEditingCategory(category);
    setForm(toForm(category));
    setMessage(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteCategory(category: DashboardCategory) {
    const confirmed = window.confirm(
      `Delete "${category.name}"? Products in it will become uncategorised.`,
    );

    if (!confirmed) {
      return;
    }

    setMessage(null);
    setError(null);

    try {
      await dashboardApi.deleteCategory(category.id);

      if (editingCategory?.id === category.id) {
        resetForm();
      }

      setMessage("Category deleted successfully.");
      await loadCategories();
    } catch {
      setError("The category could not be deleted.");
    }
  }

  if (isLoading || (user?.is_staff && pageLoading)) {
    return (
      <main className="mx-auto min-h-[70vh] max-w-[1280px] px-5 py-16">
        <p className="text-sm text-[#6f6861]">Loading category manager…</p>
      </main>
    );
  }

  if (!user?.is_staff) {
    return (
      <main className="mx-auto min-h-[70vh] max-w-[1280px] px-5 py-16">
        <p className="text-sm text-[#6f6861]">
          Staff access is required to manage categories.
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
            Category manager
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
              {editingCategory ? "Edit category" : "Add category"}
            </h2>

            {editingCategory ? (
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
              Description
              <textarea
                rows={4}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                className="mt-1 w-full resize-y border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
              />
            </label>

            <label className="text-sm">
              Category image URL (optional)
              <input
                type="url"
                placeholder="https://..."
                value={form.image_url}
                onChange={(event) =>
                  updateField("image_url", event.target.value)
                }
                className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
              />
            </label>

            <label className="text-sm">
              Display order
              <input
                required
                min="0"
                type="number"
                value={form.sort_order}
                onChange={(event) =>
                  updateField("sort_order", event.target.value)
                }
                className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 outline-none focus:border-[#c88e20]"
              />
              <span className="mt-1 block text-xs text-[#6f6861]">
                Lower numbers appear first.
              </span>
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(event) =>
                  updateField("is_active", event.target.checked)
                }
              />
              Show this category in the storefront
            </label>

            <button
              disabled={saving}
              className="mt-2 rounded-full bg-[#17110a] px-5 py-3 text-xs font-semibold tracking-[0.12em] text-[#fcc542] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "SAVING…"
                : editingCategory
                  ? "SAVE CHANGES"
                  : "CREATE CATEGORY"}
            </button>
          </div>
        </form>

        <section className="border border-[#eadfc4]">
          <div className="flex items-center justify-between border-b border-[#eadfc4] px-5 py-4">
            <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#17110a]">
              All categories
            </h2>
            <span className="text-xs text-[#6f6861]">
              {categories.length} categor{categories.length === 1 ? "y" : "ies"}
            </span>
          </div>

          <div className="divide-y divide-[#eee7dc]">
            {categories.map((category) => (
              <article
                key={category.id}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-[#17110a]">
                      {category.name}
                    </p>
                    {!category.is_active ? (
                      <span className="rounded-full border border-[#d8ccbc] px-2 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-[#6f6861]">
                        HIDDEN
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-1 text-xs text-[#6f6861]">
                    /{category.slug} · Display order {category.sort_order}
                  </p>

                  {category.description ? (
                    <p className="mt-2 max-w-md text-sm text-[#514940]">
                      {category.description}
                    </p>
                  ) : null}
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => startEditing(category)}
                    className="rounded-full border border-[#17110a] px-4 py-2 text-xs font-semibold tracking-[0.08em]"
                  >
                    EDIT
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteCategory(category)}
                    className="rounded-full border border-red-300 px-4 py-2 text-xs font-semibold tracking-[0.08em] text-red-700"
                  >
                    DELETE
                  </button>
                </div>
              </article>
            ))}

            {categories.length === 0 ? (
              <p className="p-5 text-sm text-[#6f6861]">
                No categories have been added yet.
              </p>
            ) : null}
          </div>
        </section>
      </section>
    </main>
  );
}
