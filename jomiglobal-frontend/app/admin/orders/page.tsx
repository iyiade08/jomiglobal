"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "../../../contexts/auth-context";
import { dashboardApi, type DashboardOrder } from "../../../lib/dashboard-api";

const orderStatuses: DashboardOrder["status"][] = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const paymentStatuses: DashboardOrder["payment_status"][] = [
  "pending",
  "paid",
  "failed",
  "not_required",
];

function formatMoney(amount: string, currency: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: currency || "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

function formatLabel(value: string) {
  return value.replaceAll("_", " ");
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function AdminOrdersPage() {
  const { user, isLoading } = useAuth();

  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<DashboardOrder | null>(
    null,
  );
  const [status, setStatus] = useState<DashboardOrder["status"]>("pending");
  const [paymentStatus, setPaymentStatus] =
    useState<DashboardOrder["payment_status"]>("pending");

  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadOrders() {
    try {
      const data = await dashboardApi.orders();

      setOrders(data);

      if (selectedOrder) {
        const refreshedOrder = data.find(
          (order) => order.public_id === selectedOrder.public_id,
        );

        if (refreshedOrder) {
          setSelectedOrder(refreshedOrder);
        }
      }
    } catch {
      setError("Could not load orders. Refresh the page and try again.");
    } finally {
      setPageLoading(false);
    }
  }

  useEffect(() => {
    if (isLoading || !user?.is_staff) {
      return;
    }

    const timer = window.setTimeout(() => {
      void loadOrders();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isLoading, user]);

  function selectOrder(order: DashboardOrder) {
    setSelectedOrder(order);
    setStatus(order.status);
    setPaymentStatus(order.payment_status);
    setMessage(null);
    setError(null);
  }

  async function saveOrderStatus() {
    if (!selectedOrder) {
      return;
    }

    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const updated = await dashboardApi.updateOrderStatus(
        selectedOrder.public_id,
        {
          status,
          payment_status: paymentStatus,
        },
      );

      const refreshedOrder = {
        ...selectedOrder,
        ...updated,
      };

      setSelectedOrder(refreshedOrder);
      setOrders((current) =>
        current.map((order) =>
          order.public_id === selectedOrder.public_id ? refreshedOrder : order,
        ),
      );

      setMessage("Order status updated successfully.");
    } catch {
      setError("The order status could not be updated.");
    } finally {
      setSaving(false);
    }
  }

  if (isLoading || (user?.is_staff && pageLoading)) {
    return (
      <main className="mx-auto min-h-[70vh] max-w-[1280px] px-5 py-16">
        <p className="text-sm text-[#6f6861]">Loading orders…</p>
      </main>
    );
  }

  if (!user?.is_staff) {
    return (
      <main className="mx-auto min-h-[70vh] max-w-[1280px] px-5 py-16">
        <p className="text-sm text-[#6f6861]">
          Staff access is required to manage orders.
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
            Order manager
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

      <section className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.85fr)]">
        <div className="border border-[#eadfc4]">
          <div className="flex items-center justify-between border-b border-[#eadfc4] px-5 py-4">
            <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#17110a]">
              All orders
            </h2>
            <span className="text-xs text-[#6f6861]">
              {orders.length} order{orders.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="divide-y divide-[#eee7dc]">
            {orders.map((order) => {
              const selected = selectedOrder?.public_id === order.public_id;

              return (
                <button
                  key={order.public_id}
                  type="button"
                  onClick={() => selectOrder(order)}
                  className={`block w-full p-5 text-left transition ${
                    selected ? "bg-[#fff8e1]" : "hover:bg-[#fdfaf4]"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#17110a]">
                        #{order.public_id.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="mt-1 text-sm">{order.full_name}</p>
                      <p className="mt-1 text-xs text-[#6f6861]">
                        {formatDate(order.created_at)}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-semibold text-[#17110a]">
                        {formatMoney(order.total, order.currency)}
                      </p>
                      <p className="mt-2 text-xs capitalize text-[#9a6a0a]">
                        {formatLabel(order.status)} · {order.payment_method}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}

            {orders.length === 0 ? (
              <p className="p-5 text-sm text-[#6f6861]">No orders yet.</p>
            ) : null}
          </div>
        </div>

        <aside className="border border-[#eadfc4] bg-[#fff8e1] p-6">
          {selectedOrder ? (
            <>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#9a6a0a]">
                ORDER #{selectedOrder.public_id.slice(0, 8).toUpperCase()}
              </p>

              <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl text-[#17110a]">
                {selectedOrder.full_name}
              </h2>

              <p className="mt-2 text-sm text-[#6f6861]">
                {selectedOrder.email}
                <br />
                {selectedOrder.phone_number}
              </p>

              <section className="mt-6 border-t border-[#d8ccbc] pt-5">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#9a6a0a]">
                  DELIVERY ADDRESS
                </p>
                <p className="mt-3 text-sm leading-6">
                  {selectedOrder.address_line_1}
                  {selectedOrder.address_line_2 ? (
                    <>
                      <br />
                      {selectedOrder.address_line_2}
                    </>
                  ) : null}
                  <br />
                  {selectedOrder.city}, {selectedOrder.state}
                  <br />
                  {selectedOrder.country}
                </p>
              </section>

              <section className="mt-6 border-t border-[#d8ccbc] pt-5">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#9a6a0a]">
                  ORDER ITEMS
                </p>

                <div className="mt-3 space-y-3">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-4 text-sm"
                    >
                      <p>
                        {item.product_name}
                        <span className="block text-xs text-[#6f6861]">
                          {item.product_sku} · ×{item.quantity}
                        </span>
                      </p>
                      <p className="font-semibold">
                        {formatMoney(item.line_total, selectedOrder.currency)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex justify-between border-t border-[#d8ccbc] pt-4 text-sm font-semibold">
                  <span>Total</span>
                  <span>
                    {formatMoney(selectedOrder.total, selectedOrder.currency)}
                  </span>
                </div>
              </section>

              {selectedOrder.notes ? (
                <section className="mt-6 border-t border-[#d8ccbc] pt-5">
                  <p className="text-xs font-semibold tracking-[0.14em] text-[#9a6a0a]">
                    CUSTOMER NOTE
                  </p>
                  <p className="mt-3 text-sm leading-6">
                    {selectedOrder.notes}
                  </p>
                </section>
              ) : null}

              <section className="mt-6 border-t border-[#d8ccbc] pt-5">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#9a6a0a]">
                  FULFILMENT
                </p>

                <div className="mt-4 grid gap-4">
                  <label className="text-sm">
                    Order status
                    <select
                      value={status}
                      onChange={(event) =>
                        setStatus(
                          event.target.value as DashboardOrder["status"],
                        )
                      }
                      className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 capitalize outline-none focus:border-[#c88e20]"
                    >
                      {orderStatuses.map((item) => (
                        <option key={item} value={item}>
                          {formatLabel(item)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-sm">
                    Payment status
                    <select
                      value={paymentStatus}
                      onChange={(event) =>
                        setPaymentStatus(
                          event.target
                            .value as DashboardOrder["payment_status"],
                        )
                      }
                      className="mt-1 w-full border border-[#d8ccbc] bg-white px-3 py-2.5 capitalize outline-none focus:border-[#c88e20]"
                    >
                      {paymentStatuses.map((item) => (
                        <option key={item} value={item}>
                          {formatLabel(item)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void saveOrderStatus()}
                    className="rounded-full bg-[#17110a] px-5 py-3 text-xs font-semibold tracking-[0.12em] text-[#fcc542] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? "SAVING…" : "SAVE ORDER STATUS"}
                  </button>
                </div>
              </section>
            </>
          ) : (
            <div className="flex min-h-80 items-center justify-center text-center">
              <p className="max-w-52 text-sm leading-6 text-[#6f6861]">
                Select an order to view delivery details and update its status.
              </p>
            </div>
          )}
        </aside>
      </section>
    </main>
  );
}
