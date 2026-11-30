"use client";

import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import {
  CATEGORIES,
  remaining,
  type Budgets,
  type CategoryId,
  type Expense,
  type Member,
} from "@/lib/budget";
import { formatEuro, parseAmount, toInput } from "@/lib/money";
import { addDays } from "@/lib/week";
import { CategoryIcon, CloseIcon } from "./icons";

export type Draft = { expense?: Expense; category?: CategoryId; defaultDate: string };

/** Mounted on open only, inside the tap itself, so phones show their keypad. */
export function ExpenseDialog({
  draft,
  me,
  today,
  expenses,
  budgets,
  onSave,
  onDelete,
  onClose,
}: {
  draft: Draft;
  me: Member;
  today: string;
  expenses: Expense[];
  budgets: Budgets;
  onSave: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  onClose: () => void;
}) {
  const editing = draft.expense;
  const dialog = useRef<HTMLDialogElement>(null);
  const amountInput = useRef<HTMLInputElement>(null);
  const [amount, setAmount] = useState(editing ? toInput(editing.amount) : "");
  const [category, setCategory] = useState(editing?.category ?? draft.category);
  const [note, setNote] = useState(editing?.note ?? "");
  const [date, setDate] = useState(editing?.spentOn ?? draft.defaultDate);
  const [error, setError] = useState("");
  const [id] = useState(() => editing?.id ?? crypto.randomUUID());

  useLayoutEffect(() => {
    dialog.current?.showModal();
    if (!editing) amountInput.current?.focus();
  }, [editing]);

  const cents = parseAmount(amount);
  const others = expenses.filter((expense) => expense.id !== id);
  const after = (target: CategoryId) =>
    remaining(others, budgets, target, me.id) - (target === category ? (cents ?? 0) : 0);
  const name = CATEGORIES.find((c) => c.id === category)?.name;
  const yesterday = addDays(today, -1);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!cents) {
      setError("Entre un montant, par exemple 12,50.");
      amountInput.current?.focus();
    } else if (!category) {
      setError("Choisis une catégorie.");
    } else if (!date || date > today) {
      setError("La date ne peut pas être dans le futur.");
    } else {
      onSave({ id, userId: me.id, category, amount: cents, note: note.trim(), spentOn: date });
    }
  }

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <form onSubmit={submit} noValidate>
        <div className="sheet-head">
          <h2 id="sheet-title">{editing ? "Modifier la dépense" : "Nouvelle dépense"}</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Fermer"
            onClick={() => dialog.current?.close()}
          >
            <CloseIcon />
          </button>
        </div>

        <label className="amount">
          <span className="sr-only">Montant en euros</span>
          <input
            ref={amountInput}
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              setError("");
            }}
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="done"
            placeholder="0"
            maxLength={8}
            style={{ width: `${Math.max(1, amount.length) + 0.35}ch` }}
          />
          <span aria-hidden="true">€</span>
        </label>

        <fieldset className="chips">
          <legend className="sr-only">Catégorie</legend>
          {CATEGORIES.map((c) => {
            const left = after(c.id);
            return (
              <label key={c.id} className="chip">
                <input
                  type="radio"
                  name="category"
                  checked={category === c.id}
                  onChange={() => {
                    setCategory(c.id);
                    setError("");
                  }}
                />
                <CategoryIcon id={c.id} />
                <span>
                  {c.name}
                  <small className={left < 0 ? "over" : ""}>
                    {left < 0 ? `dépassé de ${formatEuro(-left)}` : `reste ${formatEuro(left)}`}
                  </small>
                </span>
              </label>
            );
          })}
        </fieldset>

        <div className="dates" role="group" aria-label="Date">
          <button type="button" aria-pressed={date === today} onClick={() => setDate(today)}>
            Aujourd’hui
          </button>
          <button
            type="button"
            aria-pressed={date === yesterday}
            onClick={() => setDate(yesterday)}
          >
            Hier
          </button>
          <input
            type="date"
            aria-label="Autre date"
            value={date}
            min={addDays(today, -366)}
            max={today}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>

        <input
          className="note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Note (facultatif)"
          aria-label="Note, facultatif"
          autoComplete="off"
          enterKeyHint="done"
          maxLength={80}
        />

        <p className="form-message error" role="alert">
          {error}
        </p>
        <div className="sheet-actions">
          {editing && (
            <button type="button" className="secondary danger" onClick={() => onDelete(editing)}>
              Supprimer
            </button>
          )}
          <button className="primary">
            {editing ? "Enregistrer" : name ? `Ajouter en ${name}` : "Ajouter"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
