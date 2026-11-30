import Link from "next/link";
import { Header } from "@/components/Header";
import { requireUser } from "@/lib/auth";
import { householdBudget } from "@/lib/budget";
import { getHistory, getMembers } from "@/lib/data";
import { formatEuro } from "@/lib/money";
import { startOfWeek, today, weekLabel } from "@/lib/week";

export default async function HistoryPage() {
  await requireUser();
  const current = startOfWeek(today());
  const [members, weeks] = await Promise.all([getMembers(), getHistory(current, 26)]);
  const rows = weeks.map((week) => {
    const total = week.a + week.b;
    const budget = householdBudget(week.budgets);
    return { ...week, total, budget };
  });
  // One scale for every row, so the bars can be compared with each other.
  const scale = Math.max(1, ...rows.map((row) => Math.max(row.total, row.budget)));
  const width = (cents: number) => `${(cents / scale) * 100}%`;

  return (
    <>
      <Header current="history" />
      <main className="page narrow">
        <div className="title-row">
          <h1>Historique</h1>
          <ul className="legend">
            {members.map((member) => (
              <li key={member.id}>
                <span className={`dot member-${member.id}`} />
                {member.name}
              </li>
            ))}
            <li>
              <span className="tick-key" />
              Budget
            </li>
          </ul>
        </div>
        <ol className="history">
          {rows.map((row) => {
            const gap = row.budget - row.total;
            return (
              <li key={row.week}>
                <Link href={`/?semaine=${row.week}`} className="history-row">
                  <span className="history-head">
                    <span className="history-week">
                      {row.week === current ? "Cette semaine" : weekLabel(row.week)}
                    </span>
                    <span className="num">
                      <strong>{formatEuro(row.total)}</strong>
                      <span className="muted"> sur {formatEuro(row.budget)}</span>
                    </span>
                  </span>
                  <span className="history-bar" aria-hidden="true">
                    {row.a > 0 && <span className="member-a" style={{ width: width(row.a) }} />}
                    {row.b > 0 && <span className="member-b" style={{ width: width(row.b) }} />}
                    <i style={{ left: width(row.budget) }} />
                  </span>
                  <span className="history-foot">
                    <span className="muted num">
                      {members
                        .map((member) => `${member.name} ${formatEuro(row[member.id])}`)
                        .join(", ")}
                    </span>
                    <span className={`num ${gap < 0 ? "over" : "muted"}`}>
                      {gap < 0 ? `Dépassé de ${formatEuro(-gap)}` : `Reste ${formatEuro(gap)}`}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </main>
    </>
  );
}
