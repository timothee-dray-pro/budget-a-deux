"use client";

import { useActionState, useRef, useState } from "react";
import { login } from "@/app/actions";
import type { Member, MemberId } from "@/lib/budget";
import { keepFields } from "./keep-fields";

export function LoginForm({ members }: { members: Member[] }) {
  const [result, action, pending] = useActionState(login, null);
  const [selected, setSelected] = useState<MemberId | null>(null);
  const password = useRef<HTMLInputElement>(null);
  const name = members.find((member) => member.id === selected)?.name;

  return (
    <form action={action} onSubmit={keepFields(action)} className="login-form">
      <fieldset className="people">
        <legend className="sr-only">Qui es-tu ?</legend>
        {members.map((member) => (
          <label key={member.id} className={`person member-${member.id}`}>
            <input
              type="radio"
              name="user"
              value={member.id}
              required
              checked={selected === member.id}
              onChange={() => {
                setSelected(member.id);
                password.current?.focus();
              }}
            />
            <span className="avatar">{member.name.charAt(0)}</span>
            {member.name}
          </label>
        ))}
      </fieldset>
      {/* Lets password managers tell the two accounts apart. */}
      <input
        className="sr-only"
        type="text"
        autoComplete="username"
        value={name ?? ""}
        readOnly
        tabIndex={-1}
        aria-hidden="true"
      />
      <label className="field">
        Mot de passe
        <input
          ref={password}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={200}
        />
      </label>
      <p className="form-message error" role="alert">
        {!pending && result && !result.ok ? result.error : ""}
      </p>
      <button className="primary" disabled={pending}>
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
