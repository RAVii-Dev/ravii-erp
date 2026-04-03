"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type OrderRow = Record<string, unknown>;

export default function Home() {
  const [orders, setOrders] = useState<OrderRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const supabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !anonKey) {
      return null;
    }

    return createClient(url, anonKey);
  }, []);

  useEffect(() => {
    async function fetchOrders() {
      if (!supabase) {
        setError("Missing Supabase environment variables.");
        setLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from("orders_table")
        .select("*");

      if (fetchError) {
        setError(fetchError.message);
        setLoading(false);
        return;
      }

      setOrders(data ?? []);
      setLoading(false);
    }

    fetchOrders();
  }, [supabase]);

  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>Database Connection Test</h1>
      {loading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}
      {!loading && !error && (
        <pre>{JSON.stringify(orders, null, 2)}</pre>
      )}
    </main>
  );
}
