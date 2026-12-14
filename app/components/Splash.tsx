"use client";

import { useState } from "react";
import { Wordmark } from "./Wordmark";

export function Splash() {
  const [skipped, setSkipped] = useState(false);

  return (
    <div
      className="splash"
      data-skipped={skipped || undefined}
      aria-hidden="true"
      onClick={() => setSkipped(true)}
      onAnimationEnd={(event) => {
        const root = document.documentElement;
        if (event.target === event.currentTarget && root.dataset.splash !== "seen") {
          root.dataset.splash = "lifted";
        }
      }}
    >
      <div className="splash-inner">
        <Wordmark className="splash-mark" />
        <p className="splash-line">Photographer, London</p>
      </div>
    </div>
  );
}
