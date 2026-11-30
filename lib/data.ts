import "server-only";
import { defaultBudgets, type Budgets, type CategoryId, type Expense, type Member } from "./budget";
import { query } from "./db";
import { addDays } from "./week";

export function getMembers() {
  return query<Member>("select id, name from users order by id");
}

export function getExpenses(monday: string) {
  return query<Expense>(
    `select id::text, user_id as "userId", category, amount, note, spent_on::text as "spentOn"
     from expenses where spent_on between $1::date and $2::date
     order by spent_on desc, created_at desc`,
    [monday, addDays(monday, 6)],
  );
}

type BudgetChange = { category: CategoryId; week: string; amount: number };

const getBudgetChanges = () =>
  query<BudgetChange>(
    "select category, effective_week::text as week, amount from budgets order by effective_week",
  );

/** The budget in force on a week is the latest change made on or before it. */
function budgetsOn(changes: BudgetChange[], monday: string): Budgets {
  const budgets = defaultBudgets();
  for (const change of changes) {
    if (change.week <= monday) budgets[change.category] = change.amount;
  }
  return budgets;
}

export async function getBudgets(monday: string): Promise<Budgets> {
  return budgetsOn(await getBudgetChanges(), monday);
}

export type WeekSummary = { week: string; budgets: Budgets; a: number; b: number };

export async function getHistory(currentMonday: string, weeks: number): Promise<WeekSummary[]> {
  const first = addDays(currentMonday, -7 * (weeks - 1));
  const [totals, changes] = await Promise.all([
    query<{ week: string; a: number; b: number }>(
      `select date_trunc('week', spent_on::timestamp)::date::text as week,
         coalesce(sum(amount) filter (where user_id = 'a'), 0)::int as a,
         coalesce(sum(amount) filter (where user_id = 'b'), 0)::int as b
       from expenses where spent_on >= $1::date group by 1`,
      [first],
    ),
    getBudgetChanges(),
  ]);
  const byWeek = new Map(totals.map((row) => [row.week, row]));
  const summaries = Array.from({ length: weeks }, (_, index) => {
    const week = addDays(currentMonday, -7 * index);
    const total = byWeek.get(week);
    return { week, budgets: budgetsOn(changes, week), a: total?.a ?? 0, b: total?.b ?? 0 };
  });
  // Drop the empty weeks from before the household started using the app.
  while (summaries.length > 1 && summaries.at(-1)!.a + summaries.at(-1)!.b === 0) summaries.pop();
  return summaries;
}
