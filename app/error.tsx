"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="page narrow">
      <h1>Impossible de charger le budget</h1>
      <p className="muted">Vérifie ta connexion, puis réessaie. Rien n’a été perdu.</p>
      <button className="primary" onClick={reset}>
        Réessayer
      </button>
    </main>
  );
}
