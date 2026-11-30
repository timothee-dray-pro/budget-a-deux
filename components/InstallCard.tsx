"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<unknown> };
type Mode = "hidden" | "ios" | "android" | "ready";

/** Explains how to put the app on the home screen, without any store. */
export function InstallCard() {
  const [mode, setMode] = useState<Mode>("hidden");
  const [install, setInstall] = useState<InstallEvent | null>(null);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) return;
    const ios =
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.userAgent.includes("Mac") && navigator.maxTouchPoints > 1);
    if (ios) setMode("ios");
    else if (navigator.userAgent.includes("Android")) setMode("android");

    const ready = (event: Event) => {
      event.preventDefault();
      setInstall(event as InstallEvent);
      setMode("ready");
    };
    const done = () => setMode("hidden");
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", done);
    };
  }, []);

  if (mode === "hidden") return null;
  return (
    <section className="card">
      <h2>Installer l’application</h2>
      {mode === "ios" && (
        <ol className="steps">
          <li>Ouvre cette page dans Safari.</li>
          <li>
            Touche <strong>Partager</strong> (le carré avec une flèche).
          </li>
          <li>
            Choisis <strong>Sur l’écran d’accueil</strong>, puis <strong>Ajouter</strong>.
          </li>
        </ol>
      )}
      {mode === "android" && (
        <ol className="steps">
          <li>Ouvre cette page dans Chrome.</li>
          <li>
            Touche le menu <strong>⋮</strong> en haut à droite.
          </li>
          <li>
            Choisis <strong>Ajouter à l’écran d’accueil</strong>, puis <strong>Installer</strong>.
          </li>
        </ol>
      )}
      {mode === "ready" && (
        <>
          <p className="muted">L’icône rejoint tes applications, sans passer par un store.</p>
          <button className="primary install" onClick={() => install?.prompt()}>
            Installer l’application
          </button>
        </>
      )}
    </section>
  );
}
