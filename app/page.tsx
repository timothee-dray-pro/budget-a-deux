import { Dashboard } from "@/components/Dashboard";
import { Header } from "@/components/Header";
import { requireUser } from "@/lib/auth";
import { getBudgets, getExpenses, getMembers } from "@/lib/data";
import { isIsoDate, startOfWeek, today } from "@/lib/week";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ semaine?: string | string[] }>;
}) {
  const user = await requireUser();
  const { semaine } = await searchParams;
  const now = today();
  const currentWeek = startOfWeek(now);
  const requested = isIsoDate(semaine) ? startOfWeek(semaine) : currentWeek;
  const week = requested > currentWeek ? currentWeek : requested;
  const [members, expenses, budgets] = await Promise.all([
    getMembers(),
    getExpenses(week),
    getBudgets(week),
  ]);
  const partner = members.find((member) => member.id !== user.id);
  if (!partner) throw new Error("Two members are required: run the setup script.");

  return (
    <>
      <Header current="week" />
      <Dashboard
        key={week}
        me={user}
        partner={partner}
        week={week}
        today={now}
        expenses={expenses}
        budgets={budgets}
      />
    </>
  );
}
