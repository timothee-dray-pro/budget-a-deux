import Link from "next/link";
import { HistoryIcon, SettingsIcon, WeekIcon } from "./icons";

const links = [
  { id: "week", href: "/", label: "Semaine", Icon: WeekIcon },
  { id: "history", href: "/historique", label: "Historique", Icon: HistoryIcon },
  { id: "settings", href: "/reglages", label: "Réglages", Icon: SettingsIcon },
] as const;

export function Header({ current }: { current: (typeof links)[number]["id"] }) {
  return (
    <header className="header">
      <nav aria-label="Navigation">
        {links.map(({ id, href, label, Icon }) => (
          <Link key={id} href={href} aria-current={id === current ? "page" : undefined}>
            <Icon />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </header>
  );
}
