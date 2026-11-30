"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  allowAttempt,
  clearAttempts,
  createSession,
  destroyAllSessions,
  destroySession,
  requireUser,
} from "@/lib/auth";
import { CATEGORIES, isCategory, type Expense } from "@/lib/budget";
import { query } from "@/lib/db";
import { MAX_AMOUNT, parseAmount } from "@/lib/money";
import {
  hashPassword,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  verifyPassword,
} from "@/lib/password";
import { addDays, isIsoDate, startOfWeek, today } from "@/lib/week";

export type Result = { ok: true; message?: string } | { ok: false; error: string };
export type ExpenseInput = Omit<Expense, "userId">;

const fail = (error: string): Result => ({ ok: false, error });
const TOO_MANY = "Trop de tentatives. Réessaie dans un quart d’heure.";
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

const passwordHash = async (userId: string) =>
  (
    await query<{ password_hash: string }>("select password_hash from users where id = $1", [
      userId,
    ])
  )[0]?.password_hash;

/* ---------- Account ---------- */

export async function login(_: Result | null, form: FormData): Promise<Result> {
  const userId = text(form, "user");
  const password = text(form, "password");
  if (userId !== "a" && userId !== "b") return fail("Choisis d’abord qui tu es.");
  if (!password || password.length > MAX_PASSWORD_LENGTH) return fail("Mot de passe incorrect.");
  if (!(await allowAttempt(userId))) return fail(TOO_MANY);

  const hash = await passwordHash(userId);
  if (!hash || !(await verifyPassword(password, hash))) return fail("Mot de passe incorrect.");
  await clearAttempts(userId);
  await createSession(userId);
  redirect("/");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/connexion");
}

export async function changePassword(_: Result | null, form: FormData): Promise<Result> {
  const user = await requireUser();
  const current = text(form, "current");
  const next = text(form, "next");
  if (next.length < MIN_PASSWORD_LENGTH || next.length > MAX_PASSWORD_LENGTH) {
    return fail(`Le nouveau mot de passe doit faire au moins ${MIN_PASSWORD_LENGTH} caractères.`);
  }
  if (!current || current.length > MAX_PASSWORD_LENGTH) {
    return fail("Mot de passe actuel incorrect.");
  }
  if (!(await allowAttempt(user.id))) return fail(TOO_MANY);
  const hash = await passwordHash(user.id);
  if (!hash || !(await verifyPassword(current, hash))) {
    return fail("Mot de passe actuel incorrect.");
  }
  await query("update users set password_hash = $1 where id = $2", [
    await hashPassword(next),
    user.id,
  ]);
  await clearAttempts(user.id);
  await destroyAllSessions(user.id);
  await createSession(user.id);
  return { ok: true, message: "Mot de passe changé. Tes autres appareils sont déconnectés." };
}

/* ---------- Expenses ---------- */

/** Nothing sent by the browser is trusted: every field is checked again here. */
function checkExpense(input: ExpenseInput): string | null {
  if (!input || typeof input.id !== "string" || !UUID.test(input.id)) return "Dépense invalide.";
  if (!isCategory(input.category)) return "Choisis une catégorie.";
  if (!Number.isInteger(input.amount) || input.amount < 1 || input.amount > MAX_AMOUNT) {
    return "Le montant n’est pas valide.";
  }
  if (typeof input.note !== "string" || input.note.length > 80) return "La note est trop longue.";
  const now = today();
  if (!isIsoDate(input.spentOn) || input.spentOn > now || input.spentOn < addDays(now, -366)) {
    return "La date n’est pas valide.";
  }
  return null;
}

export async function addExpense(input: ExpenseInput): Promise<Result> {
  const user = await requireUser();
  const error = checkExpense(input);
  if (error) return fail(error);
  // The id comes from the browser: a request sent twice is only saved once.
  await query(
    `insert into expenses (id, user_id, category, amount, note, spent_on)
     values ($1, $2, $3, $4, $5, $6) on conflict (id) do nothing`,
    [input.id, user.id, input.category, input.amount, input.note.trim(), input.spentOn],
  );
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function updateExpense(input: ExpenseInput): Promise<Result> {
  const user = await requireUser();
  const error = checkExpense(input);
  if (error) return fail(error);
  const rows = await query(
    `update expenses set category = $3, amount = $4, note = $5, spent_on = $6
     where id = $1 and user_id = $2 returning id`,
    [input.id, user.id, input.category, input.amount, input.note.trim(), input.spentOn],
  );
  revalidatePath("/", "layout");
  return rows.length ? { ok: true } : fail("Cette dépense n’est plus modifiable.");
}

export async function deleteExpense(id: string): Promise<Result> {
  const user = await requireUser();
  if (typeof id !== "string" || !UUID.test(id)) return fail("Dépense invalide.");
  await query("delete from expenses where id = $1 and user_id = $2", [id, user.id]);
  revalidatePath("/", "layout");
  return { ok: true };
}

/* ---------- Budgets ---------- */

export async function saveBudgets(_: Result | null, form: FormData): Promise<Result> {
  await requireUser();
  const amounts: number[] = [];
  for (const category of CATEGORIES) {
    const amount = parseAmount(text(form, category.id));
    if (amount === null) return fail(`Le budget ${category.name} n’est pas valide.`);
    amounts.push(amount);
  }
  await query(
    `insert into budgets (category, effective_week, amount)
     select category, $1::date, amount from unnest($2::text[], $3::int[]) as t(category, amount)
     on conflict (category, effective_week) do update set amount = excluded.amount`,
    [startOfWeek(today()), CATEGORIES.map((c) => c.id), amounts],
  );
  revalidatePath("/", "layout");
  return { ok: true, message: "Budgets enregistrés, dès cette semaine." };
}
