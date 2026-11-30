import {
  percent,
  remaining,
  spent,
  type Budgets,
  type CATEGORIES,
  type Expense,
  type Member,
} from "@/lib/budget";
import { formatEuro } from "@/lib/money";
import { CategoryIcon, PlusIcon, WarnIcon } from "./icons";

export function CategoryCard({
  category,
  me,
  partner,
  expenses,
  budgets,
  onAdd,
}: {
  category: (typeof CATEGORIES)[number];
  me: Member;
  partner: Member;
  expenses: Expense[];
  budgets: Budgets;
  onAdd: () => void;
}) {
  const budget = budgets[category.id];
  const left = remaining(expenses, budgets, category.id, me.id);
  const partnerLeft = remaining(expenses, budgets, category.id, partner.id);
  const mine = spent(expenses, category.id, me.id);
  const theirs = spent(expenses, category.id, partner.id);
  // Once the shared budget is exceeded, the bar shows how the total is split.
  const scale = category.shared ? Math.max(budget, mine + theirs) : budget;

  return (
    <button className="category" onClick={onAdd} aria-label={`Ajouter en ${category.name}`}>
      <span className="category-head">
        <CategoryIcon id={category.id} />
        <span className="category-name">{category.name}</span>
        {category.shared && <span className="tag">à deux</span>}
        <span className="category-add">
          <PlusIcon />
        </span>
      </span>
      <span className="category-left">
        <strong className={left < 0 ? "over" : ""}>{formatEuro(left)}</strong>
        {left < 0 ? (
          <span className="over">
            <WarnIcon /> dépassé
          </span>
        ) : (
          <span className="muted">restants</span>
        )}
        <span className="muted">sur {formatEuro(budget)}</span>
      </span>
      <span className="meter" aria-hidden="true">
        {mine > 0 && (
          <span className={`member-${me.id}`} style={{ width: `${percent(mine, scale)}%` }} />
        )}
        {category.shared && theirs > 0 && (
          <span
            className={`member-${partner.id}`}
            style={{ width: `${percent(theirs, scale)}%` }}
          />
        )}
      </span>
      {category.shared ? (
        <span className="category-foot">
          <span>
            <span className={`dot member-${me.id}`} />
            {me.name} {formatEuro(mine)}
          </span>
          <span>
            <span className={`dot member-${partner.id}`} />
            {partner.name} {formatEuro(theirs)}
          </span>
        </span>
      ) : (
        <span className="category-foot">
          <span>
            <span className={`dot member-${partner.id}`} />
            {partner.name} :{" "}
            {partnerLeft < 0 ? (
              <span className="over">
                <WarnIcon /> dépassé de {formatEuro(-partnerLeft)}
              </span>
            ) : (
              `${formatEuro(partnerLeft)} restants`
            )}
          </span>
        </span>
      )}
    </button>
  );
}
