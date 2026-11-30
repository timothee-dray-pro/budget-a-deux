import {
  percent,
  personalBudget,
  personalRemaining,
  remaining,
  type Budgets,
  type Expense,
  type Member,
} from "@/lib/budget";
import { formatEuro } from "@/lib/money";

const R = 112;
const TOP = 2;
const HEIGHT = 2 * R;
const LEFT = 112;
const RIGHT = 248;

/**
 * The household as two overlapping circles: one personal budget each, and the
 * shared groceries in between. Each area drains as its money is spent.
 */
export function DuoHero({
  me,
  partner,
  expenses,
  budgets,
}: {
  me: Member;
  partner: Member;
  expenses: Expense[];
  budgets: Budgets;
}) {
  const areas = [
    {
      key: "me",
      name: me.name,
      tone: me.id,
      x: 68,
      size: 25,
      left: personalRemaining(expenses, budgets, me.id),
      total: personalBudget(budgets),
      clip: "url(#duo-left)",
      mask: "url(#duo-not-right)",
    },
    {
      key: "partner",
      name: partner.name,
      tone: partner.id,
      x: 292,
      size: 25,
      left: personalRemaining(expenses, budgets, partner.id),
      total: personalBudget(budgets),
      clip: "url(#duo-right)",
      mask: "url(#duo-not-left)",
    },
    {
      key: "shared",
      name: "Courses",
      tone: "duo",
      x: 180,
      size: 19,
      left: remaining(expenses, budgets, "courses", me.id),
      total: budgets.courses,
      clip: "url(#duo-lens)",
      mask: undefined,
    },
  ];

  return (
    <svg
      className="duo"
      viewBox="0 0 360 228"
      role="img"
      aria-label={areas
        .map((a) => `${a.name} : ${formatEuro(a.left)} restants sur ${formatEuro(a.total)}`)
        .join(". ")}
    >
      <defs>
        <clipPath id="duo-left">
          <circle cx={LEFT} cy={TOP + R} r={R} />
        </clipPath>
        <clipPath id="duo-right">
          <circle cx={RIGHT} cy={TOP + R} r={R} />
        </clipPath>
        <clipPath id="duo-lens" clipPath="url(#duo-left)">
          <circle cx={RIGHT} cy={TOP + R} r={R} />
        </clipPath>
        {/* The 2px extra radius leaves a thin gap between the three areas. */}
        <mask id="duo-not-right" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="228">
          <rect width="360" height="228" fill="#fff" />
          <circle cx={RIGHT} cy={TOP + R} r={R + 2} fill="#000" />
        </mask>
        <mask id="duo-not-left" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="228">
          <rect width="360" height="228" fill="#fff" />
          <circle cx={LEFT} cy={TOP + R} r={R + 2} fill="#000" />
        </mask>
      </defs>
      {areas.map((area) => {
        const level = percent(area.left, area.total) / 100;
        return (
          <g key={area.key} className={`tone-${area.tone}`}>
            <g mask={area.mask}>
              <g clipPath={area.clip}>
                <rect className="duo-base" y={TOP} width="360" height={HEIGHT} />
                <rect
                  className="duo-level"
                  y={TOP}
                  width="360"
                  height={HEIGHT}
                  style={{ transform: `translateY(${(1 - level) * HEIGHT}px)` }}
                />
              </g>
            </g>
            <text className="duo-name" x={area.x} y={TOP + R - 18}>
              {area.name}
            </text>
            <text
              className={`duo-amount ${area.left < 0 ? "over" : ""}`}
              x={area.x}
              y={TOP + R + 12}
              fontSize={area.size}
            >
              {formatEuro(area.left)}
            </text>
            <text className="duo-total" x={area.x} y={TOP + R + 34}>
              sur {formatEuro(area.total)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
