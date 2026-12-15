"use client";

import { useState } from "react";
import { role } from "../settings";
import { home } from "../work";
import { Site } from "./Site";
import { Stage } from "./Stage";

export function Home() {
  const [position, setPosition] = useState(0);

  return (
    <Site
      view="stage"
      page="/"
      aside={<p className="bar-role">{role}</p>}
      onHome={() => setPosition(0)}
    >
      <h1 className="visually-hidden">Finn Waring, fashion and portrait photographer in London</h1>
      <Stage frames={home} position={position} onChange={setPosition} />
    </Site>
  );
}
