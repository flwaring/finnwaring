"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { useMountEffect } from "../hooks/useMountEffect";
import {
  archiveSequence,
  categories,
  describe,
  frames,
  photoUrl,
  projects,
  sequenceFor,
} from "../work";
import { hideLabel, showLabel } from "./cursorLabel";
import { Site } from "./Site";
import { Stage } from "./Stage";

const archivePath = "/archive";

const photoPath = (place: number) => `${archivePath}#${frames[place].slug}`;

const placeFromHash = () =>
  frames.findIndex(({ slug }) => slug === window.location.hash.slice(1));

function transition(update: () => void) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduced) update();
  else document.startViewTransition(update);
}

export function Archive() {
  const [openPhoto, setOpenPhoto] = useState<number | null>(null);
  const [lastPhoto, setLastPhoto] = useState<number | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [focusedProject, setFocusedProject] = useState<string | null>(null);

  const visible = sequenceFor(category);

  const showPhoto = (place: number) => {
    hideLabel();
    flushSync(() => {
      setLastPhoto(place);
      setFocusedProject(null);
    });
    transition(() => {
      flushSync(() => setOpenPhoto(place));
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  };

  const showGrid = () => {
    const slug = document.querySelector<HTMLElement>(".stage-image")?.dataset.slug;
    transition(() => {
      flushSync(() => setOpenPhoto(null));
      document.getElementById(`photo-${slug}`)?.scrollIntoView({
        block: "center",
        behavior: "instant",
      });
    });
  };

  const openFromGrid = (place: number) => {
    window.history.pushState(null, "", photoPath(place));
    showPhoto(place);
  };

  const stepTo = (place: number) => {
    window.history.replaceState(null, "", photoPath(place));
    setLastPhoto(place);
    setOpenPhoto(place);
  };

  const backToGrid = () => {
    window.history.pushState(null, "", archivePath);
    showGrid();
  };

  const startAgain = () => {
    window.history.pushState(null, "", archivePath);
    hideLabel();
    flushSync(() => {
      setOpenPhoto(null);
      setLastPhoto(null);
      setCategory(null);
      setFocusedProject(null);
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const toggleCategory = (key: string) => {
    flushSync(() => {
      setFocusedProject(null);
      setLastPhoto(null);
      setCategory(key === category ? null : key);
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  useMountEffect(() => {
    const followAddress = () => {
      const place = placeFromHash();
      if (place >= 0) showPhoto(place);
      else if (document.querySelector(".stage-image")) showGrid();
    };
    const linkedPhoto = placeFromHash();
    if (linkedPhoto >= 0) {
      setLastPhoto(linkedPhoto);
      setOpenPhoto(linkedPhoto);
    }
    window.addEventListener("popstate", followAddress);
    return () => window.removeEventListener("popstate", followAddress);
  });

  const aside = (
    <div className="bar-filter" role="group" aria-label="Show category">
      {openPhoto === null ? (
        categories.map(({ key, title }) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === category}
            onClick={() => toggleCategory(key)}
          >
            {title}
          </button>
        ))
      ) : (
        <button type="button" onClick={backToGrid}>
          Back to archive
        </button>
      )}
    </div>
  );

  return (
    <Site
      view={openPhoto === null ? "grid" : "stage"}
      page="/archive"
      aside={aside}
      onArchive={startAgain}
    >
      <h1 className="visually-hidden">Archive, photographs by Finn Waring</h1>
      {openPhoto !== null ? (
        <Stage
          sequence={visible.includes(openPhoto) ? visible : archiveSequence}
          index={openPhoto}
          onChange={stepTo}
        />
      ) : (
        <ul
          className="thumbs-grid"
          onPointerLeave={() => setFocusedProject(null)}
          onPointerOver={(event) => {
            if (event.target === event.currentTarget) setFocusedProject(null);
          }}
        >
          {visible.map((place, order) => {
            const photo = frames[place];
            const previous = frames[place - 1];
            const project = projects[photo.project];
            const section = categories.find(({ key }) => key === photo.category);
            const opensCategory = previous?.category !== photo.category;
            const opensProject =
              previous?.project !== photo.project && project.title !== section?.title;
            const dimmed = focusedProject !== null && focusedProject !== photo.project;
            return [
              opensCategory && (
                <li key={photo.category} className="thumbs-category">
                  <h2>{section?.title}</h2>
                </li>
              ),
              opensProject && (
                <li
                  key={project.key}
                  className="thumbs-title"
                  data-dimmed={dimmed || undefined}
                  onPointerEnter={() => setFocusedProject(project.key)}
                >
                  <h3>{project.title}</h3>
                  <span className="thumbs-count">
                    {project.count} {project.count === 1 ? "image" : "images"}
                  </span>
                  {project.detail && <p>{project.detail}</p>}
                </li>
              ),
              <li
                key={photo.slug}
                id={`photo-${photo.slug}`}
                className="thumbs-cell"
                data-dimmed={dimmed || undefined}
              >
                <button
                  type="button"
                  className="thumb"
                  aria-label={`Open ${describe(photo)}`}
                  onPointerEnter={(event) => {
                    setFocusedProject(photo.project);
                    showLabel("View", event);
                  }}
                  onPointerLeave={hideLabel}
                  onClick={() => openFromGrid(place)}
                >
                  <img
                    src={photoUrl(photo.slug, "-640")}
                    width={photo.width}
                    height={photo.height}
                    alt=""
                    loading={order < 12 || place === lastPhoto ? "eager" : "lazy"}
                    decoding="async"
                    style={place === lastPhoto ? { viewTransitionName: "frame" } : undefined}
                  />
                </button>
              </li>,
            ];
          })}
        </ul>
      )}
    </Site>
  );
}
