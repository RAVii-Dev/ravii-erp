"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

/** Row from `items_table` joined via `orders_table.sku` → `items_table.sku`. */
export interface Item {
  sku: string;
  english_name?: string | null;
  thai_name?: string | null;
  /** Variant / color */
  variant?: string | null;
  /** Detail / size */
  detail?: string | null;
  qty?: number | null;
}

/** Row from `orders_table` with optional embedded item from the FK join. */
export interface Order {
  sku?: string | null;
  custom_id?: string | null;
  customer?: string | null;
  channel?: string | null;
  order_date?: string | null;
  type?: string | null;
  due_date?: string | null;
  cut_status?: string | null;
  cut_date?: string | null;
  assigned_sew?: string | null;
  sew_status?: string | null;
  sewed_qty?: number | null;
  remaining?: number | null;
  ot?: string | null;
  delivery_date?: string | null;
  fabric_1?: string | null;
  amt_1?: string | number | null;
  fabric_2?: string | null;
  amt_2?: string | number | null;
  fabric_3?: string | null;
  amt_3?: string | number | null;
  fabric_4?: string | null;
  amt_4?: string | number | null;
  qc_status?: string | null;
  actual_shipping_date?: string | null;
  days?: number | null;
  logs?: string | null;
  items_table?: Item | Item[] | null;
}

const cell =
  "whitespace-nowrap border-b border-slate-200/80 px-3 py-2 text-left text-sm text-slate-800";

const headerCell =
  "whitespace-nowrap border-b border-slate-300 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-700";

const groupHeader =
  "whitespace-nowrap border-b border-slate-300 px-3 py-2 text-center text-xs font-bold uppercase tracking-wider text-slate-800";

function normalizeItem(order: Order): Item | null {
  const raw = order.items_table;
  if (raw == null) return null;
  if (Array.isArray(raw)) return raw[0] ?? null;
  return raw;
}

function display(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string" && value.trim() === "") return "—";
  return String(value);
}

export default function Home() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const supabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) return null;
    return createClient(url, anonKey);
  }, []);

  useEffect(() => {
    async function load() {
      if (!supabase) {
        setError("Missing Supabase environment variables.");
        setLoading(false);
        return;
      }

      const { data, error: qError } = await supabase
        .from("orders_table")
        .select("*, items_table(*)");

      if (qError) {
        setError(qError.message);
        setLoading(false);
        return;
      }

      setOrders((data as Order[]) ?? []);
      setLoading(false);
    }

    load();
  }, [supabase]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <header className="border-b border-slate-200 bg-white px-6 py-4 shadow-sm">
          <div className="mx-auto flex max-w-[100vw] items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Glass Factory
              </p>
              <h1 className="text-xl font-semibold text-slate-900">
                Orders & production
              </h1>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <span
                className="inline-block size-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600"
                aria-hidden
              />
              Loading…
            </div>
          </div>
        </header>
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="w-full max-w-md space-y-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="h-3 w-3/4 animate-pulse rounded bg-slate-200" />
            <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-slate-100" />
            <p className="pt-2 text-center text-sm text-slate-500">
              Syncing with Supabase…
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="max-w-lg rounded-xl border border-red-200 bg-red-50 px-6 py-4 text-red-800 shadow-sm">
          <p className="font-semibold">Could not load orders</p>
          <p className="mt-1 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="shrink-0 border-b border-slate-200 bg-white px-6 py-4 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Glass Factory ERP
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Orders & production sheet
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              {orders.length} row{orders.length === 1 ? "" : "s"} · scroll
              horizontally for all columns
            </p>
          </div>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-x-auto p-4 md:p-6">
        <div className="inline-block min-w-full rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="w-max min-w-full border-collapse text-sm">
            <thead className="sticky top-0 z-10 shadow-[0_1px_0_0_rgb(226_232_240)]">
              <tr>
                <th
                  colSpan={6}
                  className={`${groupHeader} bg-blue-100`}
                  scope="colgroup"
                >
                  Order basics
                </th>
                <th
                  colSpan={6}
                  className={`${groupHeader} bg-indigo-100`}
                  scope="colgroup"
                >
                  Item details
                </th>
                <th
                  colSpan={8}
                  className={`${groupHeader} bg-purple-100`}
                  scope="colgroup"
                >
                  Production
                </th>
                <th
                  colSpan={8}
                  className={`${groupHeader} bg-pink-100`}
                  scope="colgroup"
                >
                  Fabrics / BOM
                </th>
                <th
                  colSpan={4}
                  className={`${groupHeader} bg-green-100`}
                  scope="colgroup"
                >
                  Logistics
                </th>
              </tr>
              <tr>
                <th className={`${headerCell} bg-blue-50`}>Custom ID</th>
                <th className={`${headerCell} bg-blue-50`}>Customer</th>
                <th className={`${headerCell} bg-blue-50`}>Channel</th>
                <th className={`${headerCell} bg-blue-50`}>Order date</th>
                <th className={`${headerCell} bg-blue-50`}>Type</th>
                <th className={`${headerCell} bg-blue-50`}>Due date</th>

                <th className={`${headerCell} bg-indigo-50`}>SKU</th>
                <th className={`${headerCell} bg-indigo-50`}>English name</th>
                <th className={`${headerCell} bg-indigo-50`}>Thai name</th>
                <th className={`${headerCell} bg-indigo-50`}>
                  Variant (color)
                </th>
                <th className={`${headerCell} bg-indigo-50`}>Detail (size)</th>
                <th className={`${headerCell} bg-indigo-50`}>QTY</th>

                <th className={`${headerCell} bg-purple-50`}>Cut status</th>
                <th className={`${headerCell} bg-purple-50`}>Cut date</th>
                <th className={`${headerCell} bg-purple-50`}>Assigned sew</th>
                <th className={`${headerCell} bg-purple-50`}>Sew status</th>
                <th className={`${headerCell} bg-purple-50`}>Sewed QTY</th>
                <th className={`${headerCell} bg-purple-50`}>Remaining</th>
                <th className={`${headerCell} bg-purple-50`}>OT</th>
                <th className={`${headerCell} bg-purple-50`}>Delivery date</th>

                <th className={`${headerCell} bg-pink-50`}>Fabric 1</th>
                <th className={`${headerCell} bg-pink-50`}>Amt 1</th>
                <th className={`${headerCell} bg-pink-50`}>Fabric 2</th>
                <th className={`${headerCell} bg-pink-50`}>Amt 2</th>
                <th className={`${headerCell} bg-pink-50`}>Fabric 3</th>
                <th className={`${headerCell} bg-pink-50`}>Amt 3</th>
                <th className={`${headerCell} bg-pink-50`}>Fabric 4</th>
                <th className={`${headerCell} bg-pink-50`}>Amt 4</th>

                <th className={`${headerCell} bg-green-50`}>QC status</th>
                <th className={`${headerCell} bg-green-50`}>
                  Actual shipping date
                </th>
                <th className={`${headerCell} bg-green-50`}>Days</th>
                <th className={`${headerCell} bg-green-50`}>Logs</th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {orders.map((order, rowIndex) => {
                const item = normalizeItem(order);
                return (
                  <tr
                    key={`${display(order.custom_id)}-${display(order.sku)}-${rowIndex}`}
                    className="hover:bg-slate-50/80"
                  >
                    <td className={`${cell} bg-blue-50/40`}>
                      {display(order.custom_id)}
                    </td>
                    <td className={`${cell} bg-blue-50/40`}>
                      {display(order.customer)}
                    </td>
                    <td className={`${cell} bg-blue-50/40`}>
                      {display(order.channel)}
                    </td>
                    <td className={`${cell} bg-blue-50/40`}>
                      {display(order.order_date)}
                    </td>
                    <td className={`${cell} bg-blue-50/40`}>
                      {display(order.type)}
                    </td>
                    <td className={`${cell} bg-blue-50/40`}>
                      {display(order.due_date)}
                    </td>

                    <td className={`${cell} bg-indigo-50/40`}>
                      {display(order.sku ?? item?.sku)}
                    </td>
                    <td className={`${cell} bg-indigo-50/40`}>
                      {display(item?.english_name)}
                    </td>
                    <td className={`${cell} bg-indigo-50/40`}>
                      {display(item?.thai_name)}
                    </td>
                    <td className={`${cell} bg-indigo-50/40`}>
                      {display(item?.variant)}
                    </td>
                    <td className={`${cell} bg-indigo-50/40`}>
                      {display(item?.detail)}
                    </td>
                    <td className={`${cell} bg-indigo-50/40`}>
                      {display(item?.qty)}
                    </td>

                    <td className={`${cell} bg-purple-50/30`}>
                      {display(order.cut_status)}
                    </td>
                    <td className={`${cell} bg-purple-50/30`}>
                      {display(order.cut_date)}
                    </td>
                    <td className={`${cell} bg-purple-50/30`}>
                      {display(order.assigned_sew)}
                    </td>
                    <td className={`${cell} bg-purple-50/30`}>
                      {display(order.sew_status)}
                    </td>
                    <td className={`${cell} bg-purple-50/30`}>
                      {display(order.sewed_qty)}
                    </td>
                    <td className={`${cell} bg-purple-50/30`}>
                      {display(order.remaining)}
                    </td>
                    <td className={`${cell} bg-purple-50/30`}>
                      {display(order.ot)}
                    </td>
                    <td className={`${cell} bg-purple-50/30`}>
                      {display(order.delivery_date)}
                    </td>

                    <td className={`${cell} bg-pink-50/30`}>
                      {display(order.fabric_1)}
                    </td>
                    <td className={`${cell} bg-pink-50/30`}>
                      {display(order.amt_1)}
                    </td>
                    <td className={`${cell} bg-pink-50/30`}>
                      {display(order.fabric_2)}
                    </td>
                    <td className={`${cell} bg-pink-50/30`}>
                      {display(order.amt_2)}
                    </td>
                    <td className={`${cell} bg-pink-50/30`}>
                      {display(order.fabric_3)}
                    </td>
                    <td className={`${cell} bg-pink-50/30`}>
                      {display(order.amt_3)}
                    </td>
                    <td className={`${cell} bg-pink-50/30`}>
                      {display(order.fabric_4)}
                    </td>
                    <td className={`${cell} bg-pink-50/30`}>
                      {display(order.amt_4)}
                    </td>

                    <td className={`${cell} bg-green-50/40`}>
                      {display(order.qc_status)}
                    </td>
                    <td className={`${cell} bg-green-50/40`}>
                      {display(order.actual_shipping_date)}
                    </td>
                    <td className={`${cell} bg-green-50/40`}>
                      {display(order.days)}
                    </td>
                    <td className={`${cell} bg-green-50/40`}>
                      {display(order.logs)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
