import { startTransition, type FormEvent } from "react";

/**
 * React empties a form once its action has run. Submitting this way keeps what
 * was typed, so a mistake can be corrected instead of entered all over again.
 */
export function keepFields(action: (form: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => action(form));
  };
}
