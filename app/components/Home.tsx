"use client";

import { useState } from "react";
import { frontSequence } from "../work";
import { Site } from "./Site";
import { Stage } from "./Stage";

export function Home() {
  const [index, setIndex] = useState(frontSequence[0]);

  return (
    <Site
      view="stage"
      page="/"
      aside={<p className="bar-role">Photographer, London</p>}
      onHome={() => setIndex(frontSequence[0])}
    >
      <h1 className="visually-hidden">Finn Waring, fashion and portrait photographer in London</h1>
      <Stage sequence={frontSequence} index={index} onChange={setIndex} />
    </Site>
  );
}
