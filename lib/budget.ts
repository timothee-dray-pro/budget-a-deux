export const CATEGORIES = [
  { id: "loisirs", name: "Loisirs", shared: false, defaultBudget: 2000 },
  { id: "courses", name: "Courses", shared: true, defaultBudget: 3000 },
  { id: "transport", name: "Transport", shared: false, defaultBudget: 2000 },
  { id: "imprevus", name: "Imprévus", shared: false, defaultBudget: 2000 },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];
export type MemberId = "a" | "b";
export type Budgets = Record<CategoryId, number>;

export type Member = { id: MemberId; name: string };

export type Expense = {
  id: string;
  userId: MemberId;
  category: CategoryId;
  amount: number;
  note: string;
  spentOn: string;
};

export const isCategory = (value: unknown): value is CategoryId =>
  CATEGORIES.some((category) => category.id === value);

export const defaultBudgets = (): Budgets =>
  Object.fromEntries(CATEGORIES.map((c) => [c.id, c.defaultBudget])) as Budgets;

export function spent(expenses: Expense[], category: CategoryId, member?: MemberId): number {
  return expenses
    .filter((e) => e.category === category && (!member || e.userId === member))
    .reduce((total, e) => total + e.amount, 0);
}

/** What is left for a member: their own envelope, or the common one if shared. */
export function remaining(
  expenses: Expense[],
  budgets: Budgets,
  category: CategoryId,
  member: MemberId,
): number {
  const shared = CATEGORIES.find((c) => c.id === category)!.shared;
  return budgets[category] - spent(expenses, category, shared ? undefined : member);
}

const personal = CATEGORIES.filter((c) => !c.shared);

export function personalBudget(budgets: Budgets): number {
  return personal.reduce((total, c) => total + budgets[c.id], 0);
}

export function personalRemaining(expenses: Expense[], budgets: Budgets, member: MemberId): number {
  return personal.reduce((total, c) => total + remaining(expenses, budgets, c.id, member), 0);
}

/** Whole household budget for a week: personal envelopes count twice. */
export function householdBudget(budgets: Budgets): number {
  return CATEGORIES.reduce((total, c) => total + budgets[c.id] * (c.shared ? 1 : 2), 0);
}

/** 0–100, safe when the budget is zero. */
export function percent(part: number, whole: number): number {
  if (whole <= 0) return part > 0 ? 100 : 0;
  return Math.max(0, Math.min(100, (part / whole) * 100));
}
