import { CATEGORIES, type Expense, type Member } from "@/lib/budget";
import { formatEuro } from "@/lib/money";
import { dayLabel } from "@/lib/week";
import { CategoryIcon } from "./icons";

export function ExpenseList({
  expenses,
  me,
  partner,
  today,
  onEdit,
}: {
  expenses: Expense[];
  me: Member;
  partner: Member;
  today: string;
  onEdit: (expense: Expense) => void;
}) {
  if (expenses.length === 0) {
    return <p className="empty muted">Aucune dépense cette semaine-là. Le budget est intact.</p>;
  }
  const days = [...new Set(expenses.map((expense) => expense.spentOn))].sort().reverse();

  return days.map((day) => (
    <section key={day} className="day">
      <h3>{dayLabel(day, today)}</h3>
      <ul>
        {expenses
          .filter((expense) => expense.spentOn === day)
          .map((expense) => {
            const mine = expense.userId === me.id;
            const name = CATEGORIES.find((c) => c.id === expense.category)!.name;
            const content = (
              <>
                <CategoryIcon id={expense.category} />
                <span className="expense-text">
                  <span>{expense.note || name}</span>
                  <small>
                    <span className={`dot member-${expense.userId}`} />
                    {mine ? me.name : partner.name}
                    {expense.note && `, ${name.toLowerCase()}`}
                  </small>
                </span>
                <strong className="num">{formatEuro(expense.amount)}</strong>
              </>
            );
            return (
              <li key={expense.id}>
                {mine ? (
                  <button className="expense" onClick={() => onEdit(expense)} title="Modifier">
                    {content}
                  </button>
                ) : (
                  <div className="expense">{content}</div>
                )}
              </li>
            );
          })}
      </ul>
    </section>
  ));
}
