// Fills the LOCAL database with a fictional couple. Never touches a remote one.
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { migrate, query } from "../lib/db.ts";
import { hashPassword } from "../lib/password.ts";
import { addDays, startOfWeek, today } from "../lib/week.ts";

if (process.env.DATABASE_URL) throw new Error("La démo ne s’installe que sur la base locale.");
if (existsSync("./.data") && !process.argv.includes("--reset")) {
  throw new Error("Une base locale existe déjà : relance avec « -- --reset » pour la remplacer.");
}

const DEMO_PASSWORD = "demo-budget-2026";

await migrate();
for (const table of ["login_attempts", "sessions", "expenses", "budgets", "users"]) {
  await query(`delete from ${table}`);
}
for (const [id, name] of [["a", "Alex"], ["b", "Lou"]]) {
  await query("insert into users (id, name, password_hash) values ($1, $2, $3)", [
    id,
    name,
    await hashPassword(DEMO_PASSWORD),
  ]);
}

// member, category, cents, note, weeks ago, weekday (0 = Monday)
const samples: [string, string, number, string, number, number][] = [
  ["a", "courses", 1240, "Marché", 0, 0],
  ["b", "loisirs", 950, "Cinéma", 0, 0],
  ["a", "transport", 430, "Métro", 0, 0],
  ["b", "imprevus", 2350, "Pharmacie", 0, 0],
  ["a", "loisirs", 700, "Café et livre", 0, 0],
  ["b", "courses", 680, "Boulangerie", 0, 0],
  ["b", "transport", 860, "Train", 0, 0],
];
for (let week = 1; week <= 7; week++) {
  samples.push(
    ["a", "courses", 1400 + ((week * 310) % 900), "Supermarché", week, 5],
    ["b", "courses", 700 + ((week * 530) % 900), "Primeur", week, 2],
    ["a", "loisirs", 900 + ((week * 470) % 1300), "Sortie", week, 4],
    ["b", "loisirs", 600 + ((week * 610) % 1500), "Concert", week, 5],
    ["a", "transport", 800 + ((week * 290) % 800), "Essence", week, 1],
    ["b", "transport", 500 + ((week * 370) % 1100), "Train", week, 3],
    ["b", "imprevus", 300 + ((week * 770) % 2300), "Réparation", week, 6],
    ["a", "imprevus", 2600 + ((week * 990) % 5100), "Cadeau", week, 0],
  );
}

const monday = startOfWeek(today());
for (const [user, category, amount, note, weeksAgo, weekday] of samples) {
  await query(
    "insert into expenses (id, user_id, category, amount, note, spent_on) values ($1, $2, $3, $4, $5, $6)",
    [randomUUID(), user, category, amount, note, addDays(monday, -7 * weeksAgo + weekday)],
  );
}

console.log(`Démo prête : Alex et Lou, mot de passe « ${DEMO_PASSWORD} ».`);
process.exit(0);
