import assert from "node:assert/strict";
import test from "node:test";
import {
  defaultBudgets,
  householdBudget,
  percent,
  personalRemaining,
  remaining,
  type Expense,
} from "./budget.ts";
import { formatEuro, parseAmount, toInput } from "./money.ts";
import { hashPassword, verifyPassword } from "./password.ts";
import { addDays, daysLeft, isIsoDate, startOfWeek, today, weekLabel } from "./week.ts";

const expense = (
  userId: Expense["userId"],
  category: Expense["category"],
  amount: number,
): Expense => ({ id: "", userId, category, amount, note: "", spentOn: "2026-11-30" });

test("une semaine va du lundi au dimanche", () => {
  assert.equal(startOfWeek("2026-11-30"), "2026-11-30"); // lundi
  assert.equal(startOfWeek("2026-12-06"), "2026-11-30"); // dimanche
  assert.equal(startOfWeek("2027-01-01"), "2026-12-28"); // à cheval sur deux années
  assert.equal(daysLeft("2026-11-30"), 7);
  assert.equal(daysLeft("2026-12-06"), 1);
});

test("le jour courant est celui de Paris", () => {
  assert.equal(today(new Date("2026-11-30T22:59:00Z")), "2026-11-30");
  assert.equal(today(new Date("2026-11-30T23:01:00Z")), "2026-12-01");
  assert.equal(today(new Date("2026-07-12T22:01:00Z")), "2026-07-13"); // heure d’été
});

test("les dates invalides sont refusées", () => {
  assert.ok(isIsoDate("2028-02-29"));
  for (const bad of ["2026-02-29", "2026-13-01", "30/11/2026", "", null, 12]) {
    assert.ok(!isIsoDate(bad));
  }
  assert.equal(addDays("2026-03-28", 2), "2026-03-30"); // changement d’heure
  assert.equal(weekLabel("2026-11-30"), "30 nov. – 6 déc.");
});

test("les montants sont lus en centimes exacts", () => {
  assert.equal(parseAmount("12"), 1200);
  assert.equal(parseAmount("12,5"), 1250);
  assert.equal(parseAmount(" 12.50 € "), 1250);
  assert.equal(parseAmount("0,07"), 7);
  for (const bad of ["", "-5", "1,234", "abc", "1e3", "10000", undefined]) {
    assert.equal(parseAmount(bad), null);
  }
  assert.equal(toInput(1250), "12,50");
  assert.equal(formatEuro(-320), "−3,20 €");
});

test("les enveloppes perso sont séparées, les courses sont communes", () => {
  const budgets = defaultBudgets();
  const expenses = [
    expense("a", "loisirs", 1500),
    expense("a", "courses", 1000),
    expense("b", "courses", 2500),
  ];
  assert.equal(remaining(expenses, budgets, "loisirs", "a"), 500);
  assert.equal(remaining(expenses, budgets, "loisirs", "b"), 2000);
  assert.equal(remaining(expenses, budgets, "courses", "a"), -500);
  assert.equal(remaining(expenses, budgets, "courses", "b"), -500);
  assert.equal(personalRemaining(expenses, budgets, "a"), 4500);
  assert.equal(householdBudget(budgets), 15000);
});

test("un pourcentage reste entre 0 et 100", () => {
  assert.equal(percent(50, 200), 25);
  assert.equal(percent(300, 200), 100);
  assert.equal(percent(-10, 200), 0);
  assert.equal(percent(5, 0), 100);
});

test("les mots de passe sont salés et vérifiables", async () => {
  const first = await hashPassword("correct horse battery");
  const second = await hashPassword("correct horse battery");
  assert.notEqual(first, second);
  assert.ok(await verifyPassword("correct horse battery", first));
  assert.ok(!(await verifyPassword("correct horse batterie", first)));
  assert.ok(!(await verifyPassword("x", "corrompu")));
});
