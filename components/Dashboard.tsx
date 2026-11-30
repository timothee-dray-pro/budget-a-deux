"use client";

import Link from "next/link";
import { unstable_rethrow, useRouter } from "next/navigation";
import { startTransition, useEffect, useOptimistic, useState } from "react";
import { flushSync } from "react-dom";
import { addExpense, deleteExpense, updateExpense, type Result } from "@/app/actions";
import { CATEGORIES, type Budgets, type Expense, type Member } from "@/lib/budget";
import { formatEuro } from "@/lib/money";
import { addDays, daysLeft, startOfWeek, weekLabel } from "@/lib/week";
import { CategoryCard } from "./CategoryCard";
import { DuoHero } from "./DuoHero";
import { ExpenseDialog, type Draft } from "./ExpenseDialog";
import { ExpenseList } from "./ExpenseList";
import { LeftIcon, PlusIcon, RightIcon } from "./icons";

type Change = { type: "save"; expense: Expense } | { type: "delete"; id: string };
type Toast = { message: string; action?: { label: string; run: () => void } };

const REFRESH_MS = 30_000;
const TOAST_MS = 6_000;

export function Dashboard({
  me,
  partner,
  week,
  today,
  expenses: saved,
  budgets,
}: {
  me: Member;
  partner: Member;
  week: string;
  today: string;
  expenses: Expense[];
  budgets: Budgets;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  // Changes show at once, then the server's answer replaces them.
  const [expenses, change] = useOptimistic(saved, (list, next: Change) => {
    if (next.type === "delete") return list.filter((expense) => expense.id !== next.id);
    const rest = list.filter((expense) => expense.id !== next.expense.id);
    return startOfWeek(next.expense.spentOn) === week ? [next.expense, ...rest] : rest;
  });

  const isCurrent = week === startOfWeek(today);
  const days = daysLeft(today);

  // Keeps both phones in sync.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  function run(optimistic: Change, send: () => Promise<Result>, success: Toast) {
    setDraft(null);
    startTransition(async () => {
      change(optimistic);
      try {
        const result = await send();
        setToast(result.ok ? success : { message: result.error });
      } catch (error) {
        unstable_rethrow(error);
        setToast({
          message: "Pas de connexion, rien n’a été enregistré.",
          action: { label: "Réessayer", run: () => run(optimistic, send, success) },
        });
      }
    });
  }

  const add = (expense: Expense, message: string) =>
    run({ type: "save", expense }, () => addExpense(expense), { message });

  const save = (expense: Expense) =>
    draft?.expense
      ? run({ type: "save", expense }, () => updateExpense(expense), {
          message: "Dépense modifiée",
        })
      : add(expense, `${formatEuro(expense.amount)} ajoutés`);

  const remove = (expense: Expense) =>
    run({ type: "delete", id: expense.id }, () => deleteExpense(expense.id), {
      message: "Dépense supprimée",
      action: { label: "Annuler", run: () => add(expense, "Dépense rétablie") },
    });

  // flushSync opens the dialog within the tap: iOS only shows the keypad then.
  const open = (next: Omit<Draft, "defaultDate">) =>
    flushSync(() => setDraft({ ...next, defaultDate: isCurrent ? today : addDays(week, 6) }));

  return (
    <main className="page dashboard">
      <div className="week-nav">
        <Link
          className="icon-button"
          href={`/?semaine=${addDays(week, -7)}`}
          aria-label="Semaine précédente"
        >
          <LeftIcon />
        </Link>
        <h1>
          {isCurrent ? "Cette semaine" : "Semaine passée"}
          <small>
            {weekLabel(week)}
            {isCurrent && (days === 1 ? ", dernier jour" : `, encore ${days} jours`)}
          </small>
        </h1>
        {isCurrent ? (
          <span className="icon-button placeholder" />
        ) : (
          <Link
            className="icon-button"
            href={`/?semaine=${addDays(week, 7)}`}
            aria-label="Semaine suivante"
          >
            <RightIcon />
          </Link>
        )}
      </div>

      <div className="hero">
        <p className="hero-caption">{isCurrent ? "Ce qu’il reste" : "Ce qu’il restait"}</p>
        <DuoHero me={me} partner={partner} expenses={expenses} budgets={budgets} />
      </div>

      <div className="categories">
        {CATEGORIES.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            me={me}
            partner={partner}
            expenses={expenses}
            budgets={budgets}
            onAdd={() => open({ category: category.id })}
          />
        ))}
      </div>

      <section className="expenses">
        <h2>Dépenses</h2>
        <ExpenseList
          expenses={expenses}
          me={me}
          partner={partner}
          today={today}
          onEdit={(expense) => open({ expense })}
        />
      </section>

      <div className="add-bar">
        <button className="primary" onClick={() => open({})}>
          <PlusIcon /> Ajouter une dépense
        </button>
      </div>

      {draft && (
        <ExpenseDialog
          draft={draft}
          me={me}
          today={today}
          expenses={expenses}
          budgets={budgets}
          onSave={save}
          onDelete={remove}
          onClose={() => setDraft(null)}
        />
      )}

      <div className="toast-region" role="status">
        {toast && (
          <div className="toast">
            {toast.message}
            {toast.action && (
              <button
                onClick={() => {
                  setToast(null);
                  toast.action?.run();
                }}
              >
                {toast.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
