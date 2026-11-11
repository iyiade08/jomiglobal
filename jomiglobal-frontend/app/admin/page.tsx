"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "../../contexts/auth-context";
import { dashboardApi, type DashboardOverview } from "../../lib/dashboard-api";

function formatMoney(amount: string, currency: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: currency || "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

export default function AdminDashboardPage() {
  const { user, isLoading } = useAuth();
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    if (isLoading || !user?.is_staff) {
      return;
    }

    async function loadOverview() {
      setIsFetching(true);
      setError(null);

      try {
        setOverview(await dashboardApi.overview());
      } catch {
        setError(
          "We could not load the dashboard data. Please refresh and try again.",
        );
      } finally {
        setIsFetching(false);
      }
    }

    void loadOverview();
  }, [isLoading, user]);

  if (isLoading) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-[1280px] items-center px-5 py-16">
        <p className="text-sm text-[#6f6861]">Checking your access…</p>
      </main>
    );
  }

  if (!user?.is_staff) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-[1280px] items-center px-5 py-16">
        <section className="max-w-md border border-[#eadfc4] bg-[#fff8e1] p-8">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#9a6a0a]">
            JOMI GLOBAL ADMIN
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl text-[#17110a]">
            Access restricted
          </h1>
          <p className="mt-4 text-sm leading-6 text-[#514940]">
            This area is available only to Jomi Global staff members.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-full bg-[#17110a] px-5 py-3 text-xs font-semibold tracking-[0.12em] text-[#fcc542]"
          >
            RETURN HOME
          </Link>
        </section>
      </main>
    );
  }

  const stats = overview?.stats;

  return (
    <main className="mx-auto min-h-screen max-w-[1280px] px-5 py-10 sm:px-10 lg:px-16">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-[#eadfc4] pb-7">
        <div>
          <p className="text-xs font-semibold tracking-[0.22em] text-[#9a6a0a]">
            JOMI GLOBAL ADMIN
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl text-[#17110a]">
            Store overview
          </h1>
        </div>

        <Link
          href="/"
          className="text-xs font-semibold tracking-[0.1em] text-[#17110a] underline underline-offset-4"
        >
          VIEW STOREFRONT
        </Link>
      </div>

      {error ? (
        <div className="mt-8 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["Total orders", stats?.total_orders],
          ["Orders today", stats?.orders_today],
          ["Pending orders", stats?.pending_orders],
          ["Products", stats?.total_products],
          ["Low stock", stats?.low_stock_count],
        ].map(([label, value]) => (
          <article
            key={String(label)}
            className="border border-[#eadfc4] bg-[#fff8e1] p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9a6a0a]">
              {label}
            </p>
            <p className="mt-4 font-[family-name:var(--font-display)] text-5xl text-[#17110a]">
              {isFetching ? "–" : (value ?? "–")}
            </p>
          </article>
        ))}
      </section>
      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/orders"
          className="border border-[#17110a] bg-[#17110a] p-6 text-white transition hover:bg-[#3a3a3c]"
        >
          <p className="text-xs font-semibold tracking-[0.18em] text-[#fcc542]">
            FULFILMENT
          </p>
          <p className="mt-3 font-[family-name:var(--font-display)] text-3xl">
            Manage orders →
          </p>
          <p className="mt-2 text-sm text-white/70">
            Review customer details and update delivery status.
          </p>
        </Link>

        <Link
          href="/admin/products"
          className="border border-[#eadfc4] bg-[#fff8e1] p-6 text-[#17110a] transition hover:border-[#c88e20]"
        >
          <p className="text-xs font-semibold tracking-[0.18em] text-[#9a6a0a]">
            CATALOGUE
          </p>
          <p className="mt-3 font-[family-name:var(--font-display)] text-3xl">
            Manage products →
          </p>
          <p className="mt-2 text-sm text-[#6f6861]">
            Add products, set stock, and manage hosted images.
          </p>
        </Link>
        <Link
          href="/admin/categories"
          className="border border-[#eadfc4] bg-white p-6 text-[#17110a] transition hover:border-[#c88e20]"
        >
          <p className="text-xs font-semibold tracking-[0.18em] text-[#9a6a0a]">
            COLLECTIONS
          </p>
          <p className="mt-3 font-[family-name:var(--font-display)] text-3xl">
            Manage categories →
          </p>
          <p className="mt-2 text-sm text-[#6f6861]">
            Control category names, display order, and storefront visibility.
          </p>
        </Link>
      </section>
      <section className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="border border-[#eadfc4]">
          <div className="flex items-center justify-between border-b border-[#eadfc4] px-5 py-4">
            <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#17110a]">
              Recent orders
            </h2>
            <span className="text-xs text-[#6f6861]">Latest 5</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-[#fff8e1] text-xs uppercase tracking-[0.08em] text-[#6f6861]">
                <tr>
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Method</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {overview?.recent_orders.map((order) => (
                  <tr
                    key={order.public_id}
                    className="border-t border-[#eee7dc] text-[#3a3a3c]"
                  >
                    <td className="px-5 py-4 font-medium">
                      #{order.public_id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="px-5 py-4">
                      <p>{order.full_name}</p>
                      <p className="mt-1 text-xs text-[#6f6861]">
                        {order.email}
                      </p>
                    </td>
                    <td className="px-5 py-4 capitalize">
                      {order.payment_method}
                    </td>
                    <td className="px-5 py-4 capitalize">
                      {formatStatus(order.status)}
                    </td>
                    <td className="px-5 py-4 text-right font-semibold">
                      {formatMoney(order.total, order.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!isFetching && overview?.recent_orders.length === 0 ? (
              <p className="p-5 text-sm text-[#6f6861]">No orders yet.</p>
            ) : null}
          </div>
        </div>

        <aside className="border border-[#eadfc4] bg-[#17110a] p-6 text-white">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#fcc542]">
            INVENTORY ALERT
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl">
            Low stock products
          </h2>

          <div className="mt-6 space-y-3">
            {overview?.low_stock_products.map((product) => (
              <div
                key={product.id}
                className="border-b border-white/15 pb-3 text-sm"
              >
                <p className="font-medium">{product.name}</p>
                <p className="mt-1 text-xs text-white/65">
                  {product.sku} · {product.stock_quantity} left
                </p>
              </div>
            ))}

            {!isFetching && overview?.low_stock_products.length === 0 ? (
              <p className="text-sm text-white/70">
                No products are currently low in stock.
              </p>
            ) : null}
          </div>
        </aside>
      </section>
    </main>
  );
}
