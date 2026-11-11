"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "../../contexts/auth-context";
import { ordersApi, type CustomerOrder } from "../../lib/orders-api";
import { SiteFooter } from "../../src/components/landing/site-footer";

function formatPrice(price: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(price));
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function orderNumber(publicId: string) {
  return `#${publicId.split("-")[0].toUpperCase()}`;
}

export default function AccountPage() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, router, user]);

  useEffect(() => {
    if (!user) return;

    let active = true;

    void ordersApi
      .mine()
      .then((loadedOrders) => {
        if (active) {
          setOrders(loadedOrders);
          setOrdersError(false);
        }
      })
      .catch(() => {
        if (active) setOrdersError(true);
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  async function handleLogout() {
    if (signingOut) return;

    setSigningOut(true);

    try {
      await logout();
      router.replace("/");
    } finally {
      setSigningOut(false);
    }
  }

  if (isLoading || !user) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-[1280px] items-center justify-center px-5 sm:px-10">
        <p className="text-sm text-[#666]">Loading your account…</p>
      </main>
    );
  }

  return (
    <div className="bg-white text-[#3a3a3c]">
      <main className="mx-auto max-w-[1280px] px-5 py-8 sm:px-10 lg:py-12">
        <p className="text-xs text-[#666]">Home / Account</p>

        <h1 className="mt-3 font-[family:var(--font-display)] text-5xl font-medium leading-none text-[#17110a] sm:text-6xl">
          My orders
        </h1>

        <div className="mt-10 grid gap-10 min-[820px]:grid-cols-[230px_1fr] min-[900px]:gap-12">
          <aside>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#9a6a0a]">
              My account
            </p>

            <div className="mt-5 border-y border-[#e6e6e6] py-4">
              <p className="font-medium text-[#17110a]">{user.full_name}</p>
              <p className="mt-1 text-sm text-[#666]">{user.email}</p>
            </div>

            <nav className="mt-5 space-y-3 text-sm">
              <span className="block font-semibold text-[#9a6a0a]">Orders</span>
              <span className="block text-[#999]">Wishlist · Coming soon</span>
              <span className="block text-[#999]">Addresses · Coming soon</span>
            </nav>

            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="mt-8 border-b border-[#17110a] pb-1 text-xs font-medium uppercase tracking-[0.14em] text-[#17110a] disabled:opacity-60"
            >
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </aside>

          <section>
            {ordersLoading ? (
              <p className="py-12 text-sm text-[#666]">Loading your orders…</p>
            ) : ordersError ? (
              <p className="rounded-md bg-red-50 p-4 text-sm text-red-800">
                Your orders could not load. Please refresh the page.
              </p>
            ) : orders.length === 0 ? (
              <div className="border-y border-[#e6e6e6] py-16 text-center">
                <h2 className="font-[family:var(--font-display)] text-4xl text-[#17110a]">
                  No orders yet.
                </h2>

                <Link
                  href="/shop"
                  className="mt-5 inline-block rounded-full bg-[#17110a] px-6 py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#fcc542]"
                >
                  Start shopping
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto border border-[#e6e6e6]">
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-[#e6e6e6] bg-[#fff8e1] text-[11px] uppercase tracking-[0.12em] text-[#666]">
                    <tr>
                      <th className="px-4 py-4 font-medium">Order</th>
                      <th className="px-4 py-4 font-medium">Date</th>
                      <th className="px-4 py-4 font-medium">Status</th>
                      <th className="px-4 py-4 text-right font-medium">
                        Total
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {orders.map((order) => (
                      <tr
                        key={order.public_id}
                        className="border-b border-[#f0f0f0] last:border-b-0"
                      >
                        <td className="px-4 py-5 font-medium text-[#17110a]">
                          {orderNumber(order.public_id)}
                        </td>
                        <td className="px-4 py-5 text-[#555]">
                          {formatDate(order.created_at)}
                        </td>
                        <td className="px-4 py-5">
                          <span className="rounded-full bg-[#fff1c2] px-3 py-1 text-xs font-medium capitalize text-[#17110a]">
                            {order.status}
                          </span>
                        </td>
                        <td className="px-4 py-5 text-right font-medium text-[#17110a]">
                          {formatPrice(order.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
