"use client";

import { useActionState } from "react";
import { changePassword, saveBudgets, type Result } from "@/app/actions";
import { CATEGORIES, type Budgets } from "@/lib/budget";
import { toInput } from "@/lib/money";
import { CategoryIcon } from "./icons";
import { keepFields } from "./keep-fields";

function Message({ result, pending }: { result: Result | null; pending: boolean }) {
  const visible = result && !pending;
  return (
    <p className={`form-message ${visible && !result.ok ? "error" : ""}`} role="status">
      {visible ? (result.ok ? result.message : result.error) : ""}
    </p>
  );
}

export function BudgetForm({ budgets }: { budgets: Budgets }) {
  const [result, action, pending] = useActionState(saveBudgets, null);
  return (
    // Remounted when the saved amounts change, so the fields always show them.
    <form
      action={action}
      onSubmit={keepFields(action)}
      key={JSON.stringify(budgets)}
    >
      <div className="budget-fields">
        {CATEGORIES.map((category) => (
          <label key={category.id} className="budget-field">
            <CategoryIcon id={category.id} />
            <span>
              {category.name}
              <small>{category.shared ? "à deux" : "chacun"}</small>
            </span>
            <span className="euro-input">
              <input
                name={category.id}
                defaultValue={toInput(budgets[category.id])}
                inputMode="decimal"
                autoComplete="off"
                required
                maxLength={8}
                onFocus={(event) => event.currentTarget.select()}
              />
              €
            </span>
          </label>
        ))}
      </div>
      <Message result={result} pending={pending} />
      <button className="primary" disabled={pending}>
        Enregistrer les budgets
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [result, action, pending] = useActionState(changePassword, null);
  return (
    // Emptied on success only.
    <form action={action} onSubmit={keepFields(action)} key={result?.ok ? "done" : "edit"}>
      <label className="field">
        Mot de passe actuel
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label className="field">
        Nouveau mot de passe
        <input
          name="next"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          maxLength={200}
        />
        <small>10 caractères minimum. Une phrase de quelques mots, c’est parfait.</small>
      </label>
      <Message result={result} pending={pending} />
      <button className="primary" disabled={pending}>
        Changer le mot de passe
      </button>
    </form>
  );
}
