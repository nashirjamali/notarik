import { ensureDb } from "./db";
import { newId } from "./id";
import { hashPassword, verifyPassword } from "./password";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

type UserRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

export async function createUser(
  name: string,
  email: string,
  password: string,
): Promise<AuthUser> {
  const db = await ensureDb();
  const id = newId();
  const normalized = normalizeEmail(email);
  const passwordHash = await hashPassword(password);
  await db.query(
    `INSERT INTO users (id, name, email, password_hash)
     VALUES ($1, $2, $3, $4)`,
    [id, name.trim(), normalized, passwordHash],
  );
  return { id, name: name.trim(), email: normalized };
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const db = await ensureDb();
  const { rows } = await db.query<UserRow>(
    `SELECT id, name, email, password_hash FROM users WHERE email = $1`,
    [normalizeEmail(email)],
  );
  return rows[0] ?? null;
}

export async function verifyUserCredentials(
  email: string,
  password: string,
): Promise<AuthUser | null> {
  const user = await findUserByEmail(email);
  if (!user) return null;
  const ok = await verifyPassword(password, user.password_hash);
  if (!ok) return null;
  return { id: user.id, name: user.name, email: user.email };
}
