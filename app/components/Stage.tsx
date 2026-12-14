"use client";

import { useRef, type CSSProperties } from "react";
import { useMountEffect } from "../hooks/useMountEffect";
import { describe, frames, photoSrcSet, photoUrl, type Frame } from "../work";
import { hideLabel, showLabel } from "./cursorLabel";

type StageProps = {
  sequence: number[];
  index: number;
  onChange: (index: number) => void;
};

const pad = (value: number) => String(value).padStart(2, "0");

const stageSizes = ({ width, height }: Frame) =>
  `min(94vw, calc((100vh - 180px) * ${(width / height).toFixed(3)}))`;

function preload(frame: Frame) {
  new Image().src = photoUrl(frame.slug, "-640");
  const image = new Image();
  image.decoding = "async";
  image.sizes = stageSizes(frame);
  image.srcset = photoSrcSet(frame);
}

export function Stage({ sequence, index, onChange }: StageProps) {
  const swipeStart = useRef<number | null>(null);
  const previousButton = useRef<HTMLButtonElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);

  const frame = frames[index];
  const position = sequence.indexOf(index);
  const neighbour = (step: number) =>
    sequence[(position + step + sequence.length) % sequence.length];

  const go = (step: number) => {
    onChange(neighbour(step));
    preload(frames[neighbour(step * 2)]);
  };

  const stepFromSwipe = (fallback: number, clientX: number) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (start === null) return fallback;
    const distance = clientX - start;
    if (Math.abs(distance) < 40) return fallback;
    return distance < 0 ? 1 : -1;
  };

  useMountEffect(() => {
    preload(frames[neighbour(1)]);
    preload(frames[neighbour(-1)]);

    const stepWithArrows = (event: KeyboardEvent) => {
      const button =
        event.key === "ArrowRight"
          ? nextButton.current
          : event.key === "ArrowLeft"
            ? previousButton.current
            : null;
      if (button && !button.closest("[inert]")) button.click();
    };

    window.addEventListener("keydown", stepWithArrows);
    return () => {
      window.removeEventListener("keydown", stepWithArrows);
      hideLabel();
    };
  });

  return (
    <section
      className="stage"
      aria-roledescription="carousel"
      aria-label="Selected work"
      onPointerDown={(event) => {
        swipeStart.current = event.clientX;
      }}
    >
      <figure
        className="stage-frame"
        style={{ "--ar": `${frame.width} / ${frame.height}` } as CSSProperties}
        onAnimationEnd={() => {
          document.documentElement.dataset.splash = "seen";
        }}
      >
        <img
          key={frame.slug}
          className="stage-image"
          data-slug={frame.slug}
          src={photoUrl(frame.slug)}
          srcSet={photoSrcSet(frame)}
          sizes={stageSizes(frame)}
          width={frame.width}
          height={frame.height}
          alt={`${describe(frame)}. Photograph by Finn Waring.`}
          fetchPriority="high"
          style={{
            viewTransitionName: "frame",
            backgroundImage: `url("${photoUrl(frame.slug, "-640")}")`,
          }}
        />
        <figcaption className="caption" aria-live="polite">
          <span className="caption-title">{frame.title}</span>
          <span className="caption-detail">{frame.detail}</span>
          <span className="caption-count">
            {pad(position + 1)} / {pad(sequence.length)}
          </span>
        </figcaption>
      </figure>
      {sequence.length > 1 && (
        <>
          <button
            ref={previousButton}
            type="button"
            className="stage-hit stage-hit-prev"
            aria-label="Previous photograph"
            onPointerEnter={(event) => showLabel("Prev", event)}
            onPointerLeave={hideLabel}
            onClick={(event) => go(stepFromSwipe(-1, event.clientX))}
          />
          <button
            ref={nextButton}
            type="button"
            className="stage-hit stage-hit-next"
            aria-label="Next photograph"
            onPointerEnter={(event) => showLabel("Next", event)}
            onPointerLeave={hideLabel}
            onClick={(event) => go(stepFromSwipe(1, event.clientX))}
          />
        </>
      )}
    </section>
  );
}
