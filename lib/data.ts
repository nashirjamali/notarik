import { createClient } from "@/lib/supabase/server";
import type { Item, Transaction } from "./types";

type TransactionRow = {
  id: string;
  user_id: string;
  merchant: string;
  date: string;
  total: number;
  currency: "IDR";
  category: string;
  items: unknown;
  created_at: string;
  image_thumb: string | null;
};

function rowToTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    merchant: row.merchant,
    date: row.date.slice(0, 10),
    total: row.total,
    currency: "IDR",
    category: row.category as Transaction["category"],
    items: Array.isArray(row.items) ? (row.items as Transaction["items"]) : [],
    createdAt: row.created_at,
    ...(row.image_thumb ? { imageThumb: row.image_thumb } : {}),
  };
}

export async function listTransactions(): Promise<Transaction[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transactions")
    .select("id, user_id, merchant, date, total, currency, category, items, created_at, image_thumb")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(rowToTransaction);
}

export async function insertTransaction(tx: Transaction, userId: string): Promise<Transaction> {
  const supabase = await createClient();
  const { error } = await supabase.from("transactions").insert({
    id: tx.id,
    user_id: userId,
    merchant: tx.merchant,
    date: tx.date,
    total: tx.total,
    currency: tx.currency,
    category: tx.category,
    items: tx.items,
    created_at: tx.createdAt,
    image_thumb: tx.imageThumb ?? null,
  });

  if (error) throw error;
  return tx;
}

export async function deleteTransaction(id: string): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("transactions").delete().eq("id", id).select("id");

  if (error) throw error;
  return (data?.length ?? 0) > 0;
}

export async function updateTransactionItems(
  id: string,
  items: Item[],
): Promise<Transaction | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transactions")
    .update({ items })
    .eq("id", id)
    .select("id, user_id, merchant, date, total, currency, category, items, created_at, image_thumb")
    .maybeSingle();

  if (error) throw error;
  return data ? rowToTransaction(data) : null;
}

export async function replaceTransactions(
  txs: Transaction[],
  userId: string,
): Promise<Transaction[]> {
  const supabase = await createClient();
  const { error: deleteError } = await supabase
    .from("transactions")
    .delete()
    .eq("user_id", userId);

  if (deleteError) throw deleteError;

  if (txs.length === 0) return [];

  const { error: insertError } = await supabase.from("transactions").insert(
    txs.map((tx) => ({
      id: tx.id,
      user_id: userId,
      merchant: tx.merchant,
      date: tx.date,
      total: tx.total,
      currency: tx.currency,
      category: tx.category,
      items: tx.items,
      created_at: tx.createdAt,
      image_thumb: tx.imageThumb ?? null,
    })),
  );

  if (insertError) throw insertError;
  return txs;
}

export async function mergeTransactions(
  txs: Transaction[],
  userId: string,
): Promise<Transaction[]> {
  const supabase = await createClient();
  const { error } = await supabase.from("transactions").insert(
    txs.map((tx) => ({
      id: tx.id,
      user_id: userId,
      merchant: tx.merchant,
      date: tx.date,
      total: tx.total,
      currency: tx.currency,
      category: tx.category,
      items: tx.items,
      created_at: tx.createdAt,
      image_thumb: tx.imageThumb ?? null,
    })),
  );

  if (error) throw error;
  return listTransactions();
}

export async function loadBudget(): Promise<number | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("budget")
    .select("monthly_total")
    .maybeSingle();

  if (error) throw error;
  const val = data?.monthly_total;
  return typeof val === "number" && val > 0 ? val : null;
}

export async function saveBudget(monthlyTotal: number | null): Promise<number | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const next = monthlyTotal != null && monthlyTotal > 0 ? monthlyTotal : null;
  const { error } = await supabase.from("budget").upsert({
    user_id: user.id,
    monthly_total: next,
  });

  if (error) throw error;
  return next;
}
