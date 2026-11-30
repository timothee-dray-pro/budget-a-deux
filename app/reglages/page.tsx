import { cookies } from "next/headers";
import { logout } from "@/app/actions";
import { Header } from "@/components/Header";
import { InstallCard } from "@/components/InstallCard";
import { BudgetForm, PasswordForm } from "@/components/SettingsForms";
import { ThemePicker } from "@/components/ThemePicker";
import { requireUser } from "@/lib/auth";
import { getBudgets } from "@/lib/data";
import { parseTheme, THEME_COOKIE } from "@/lib/theme";
import { startOfWeek, today } from "@/lib/week";

export default async function SettingsPage() {
  const user = await requireUser();
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  const budgets = await getBudgets(startOfWeek(today()));
  return (
    <>
      <Header current="settings" />
      <main className="page narrow">
        <h1>Réglages</h1>
        <section className="card">
          <h2>Budgets de la semaine</h2>
          <p className="muted">
            Le changement vaut pour vous deux à partir de cette semaine. Les semaines passées ne
            bougent pas.
          </p>
          <BudgetForm budgets={budgets} />
        </section>
        <section className="card">
          <h2>Thème</h2>
          <ThemePicker theme={theme} />
        </section>
        <section className="card">
          <h2>Mot de passe</h2>
          <PasswordForm />
        </section>
        <InstallCard />
        <form action={logout} className="logout">
          <span>
            Connecté en tant que <strong>{user.name}</strong>
          </span>
          <button className="secondary">Se déconnecter</button>
        </form>
      </main>
    </>
  );
}
