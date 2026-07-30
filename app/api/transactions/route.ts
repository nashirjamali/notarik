import { requireAuth, requireUser } from "@/lib/auth-request";
import {
  deleteTransaction,
  insertTransaction,
  listTransactions,
  mergeTransactions,
  replaceTransactions,
  updateTransactionItems,
} from "@/lib/data";
import type { Item, Transaction } from "@/lib/types";

export const runtime = "nodejs";

function isTransaction(value: unknown): value is Transaction {
  if (!value || typeof value !== "object") return false;
  const tx = value as Record<string, unknown>;
  return (
    typeof tx.id === "string" &&
    typeof tx.merchant === "string" &&
    typeof tx.date === "string" &&
    typeof tx.total === "number" &&
    tx.currency === "IDR" &&
    typeof tx.category === "string" &&
    Array.isArray(tx.items) &&
    typeof tx.createdAt === "string"
  );
}

function isItem(value: unknown): value is Item {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.name === "string" &&
    (item.qty === undefined || typeof item.qty === "number") &&
    (item.price === undefined || typeof item.price === "number")
  );
}

export async function GET(): Promise<Response> {
  const denied = await requireAuth();
  if (denied) return denied;

  try {
    const transactions = await listTransactions();
    return Response.json({ transactions });
  } catch (err) {
    console.error("list transactions", err);
    return Response.json(
      { error: "Could not load expenses.", code: "db_error" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  const denied = await requireAuth();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body.", code: "bad_request" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid request body.", code: "bad_request" }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;

  if (payload.mode === "merge" || payload.mode === "replace") {
    if (!Array.isArray(payload.transactions)) {
      return Response.json({ error: "Invalid transactions.", code: "bad_request" }, { status: 400 });
    }
    const txs = payload.transactions.filter(isTransaction);
    if (txs.length === 0) {
      return Response.json({ error: "No valid transactions.", code: "bad_request" }, { status: 400 });
    }
    try {
      const user = await requireUser();
      const transactions =
        payload.mode === "replace"
          ? await replaceTransactions(txs, user.id)
          : await mergeTransactions(txs, user.id);
      return Response.json({ transactions });
    } catch (err) {
      console.error("bulk transactions", err);
      return Response.json(
        { error: "Could not save expenses.", code: "db_error" },
        { status: 500 },
      );
    }
  }

  if (!isTransaction(payload)) {
    return Response.json({ error: "Invalid transaction.", code: "bad_request" }, { status: 400 });
  }

  try {
    const user = await requireUser();
    await insertTransaction(payload, user.id);
    const transactions = await listTransactions();
    return Response.json({ transactions });
  } catch (err) {
    console.error("insert transaction", err);
    return Response.json(
      { error: "Could not save expense.", code: "db_error" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request): Promise<Response> {
  const denied = await requireAuth();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body.", code: "bad_request" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid request body.", code: "bad_request" }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const id = payload.id;
  const items = payload.items;

  if (typeof id !== "string" || !Array.isArray(items) || !items.every(isItem)) {
    return Response.json({ error: "Invalid request body.", code: "bad_request" }, { status: 400 });
  }

  try {
    const updated = await updateTransactionItems(id, items);
    if (!updated) {
      return Response.json({ error: "Expense not found.", code: "not_found" }, { status: 404 });
    }
    const transactions = await listTransactions();
    return Response.json({ transactions });
  } catch (err) {
    console.error("update transaction items", err);
    return Response.json(
      { error: "Could not update expense.", code: "db_error" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const denied = await requireAuth();
  if (denied) return denied;

  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return Response.json({ error: "Missing id.", code: "bad_request" }, { status: 400 });
  }

  try {
    const removed = await deleteTransaction(id);
    if (!removed) {
      return Response.json({ error: "Expense not found.", code: "not_found" }, { status: 404 });
    }
    const transactions = await listTransactions();
    return Response.json({ transactions });
  } catch (err) {
    console.error("delete transaction", err);
    return Response.json(
      { error: "Could not delete expense.", code: "db_error" },
      { status: 500 },
    );
  }
}
