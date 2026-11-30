import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Member } from "./budget";
import { query } from "./db";
import { SESSION_COOKIE } from "./session-cookie";

const SESSION_DAYS = 90;

const cookieOptions = (maxAge: number) =>
  ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  }) as const;

// Only the hash is stored: a leaked database does not give usable sessions.
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  await query("delete from sessions where expires_at < now()");
  await query(
    `insert into sessions (token_hash, user_id, expires_at)
     values ($1, $2, now() + interval '${SESSION_DAYS} days')`,
    [hashToken(token), userId],
  );
  (await cookies()).set(SESSION_COOKIE, token, cookieOptions(SESSION_DAYS * 86_400));
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await query("delete from sessions where token_hash = $1", [hashToken(token)]);
  jar.set(SESSION_COOKIE, "", cookieOptions(0));
}

export async function destroyAllSessions(userId: string): Promise<void> {
  await query("delete from sessions where user_id = $1", [userId]);
}

export const getUser = cache(async (): Promise<Member | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [user] = await query<Member>(
    `select users.id, users.name from sessions join users on users.id = sessions.user_id
     where token_hash = $1 and expires_at > now()`,
    [hashToken(token)],
  );
  return user ?? null;
});

/** Guards every page and every action: the proxy alone is not trusted. */
export async function requireUser(): Promise<Member> {
  return (await getUser()) ?? redirect("/connexion");
}

const PER_IP = 8; // attempts per 15 minutes from one address
const PER_ACCOUNT = 40; // attempts per hour on one account, all addresses combined

/**
 * Records an attempt before the password is checked, so that parallel requests
 * cannot slip through. Returns false once the limit is reached.
 */
export async function allowAttempt(userId: string): Promise<boolean> {
  const list = await headers();
  const ip =
    list.get("x-real-ip") ?? list.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  await query("delete from login_attempts where attempted_at < now() - interval '1 day'");
  const [attempt] = await query<{ id: string }>(
    "insert into login_attempts (ip, user_id) values ($1, $2) returning id::text",
    [ip, userId],
  );
  const [count] = await query<{ ip: number; account: number }>(
    `select
       count(*) filter (where ip = $1 and attempted_at > now() - interval '15 minutes')::int as ip,
       count(*) filter (where user_id = $2 and attempted_at > now() - interval '1 hour')::int as account
     from login_attempts`,
    [ip, userId],
  );
  if (count.ip <= PER_IP && count.account <= PER_ACCOUNT) return true;
  await query("delete from login_attempts where id = $1", [attempt.id]);
  return false;
}

export async function clearAttempts(userId: string): Promise<void> {
  await query("delete from login_attempts where user_id = $1", [userId]);
}
