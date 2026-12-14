"use client";

import { useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { flushSync } from "react-dom";
import { useMountEffect } from "../hooks/useMountEffect";
import { categories, frames, photoSrcSet, photoUrl, projects, type Project } from "../work";
import { hideLabel, showLabel } from "./cursorLabel";
import { Site } from "./Site";
import { Stage } from "./Stage";

const archivePath = "/archive";

const photoPath = (place: number) => `${archivePath}#${frames[place].slug}`;

const placeFromHash = () =>
  frames.findIndex(({ slug }) => slug === window.location.hash.slice(1));

const projectOf = (place: number) =>
  projects.find(({ key }) => key === frames[place].project) ?? projects[0];

const rowId = ({ key }: Project) => `project-${key}`;

const opensElsewhere = ({ metaKey, ctrlKey, shiftKey, altKey }: ReactMouseEvent) =>
  metaKey || ctrlKey || shiftKey || altKey;

function transition(update: () => void) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduced) update();
  else document.startViewTransition(update);
}

export function Archive() {
  const [openPhoto, setOpenPhoto] = useState<number | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState(projects[0].sequence[0]);
  const [focusedProject, setFocusedProject] = useState<string | null>(null);
  const previewsRequested = useRef(false);

  const preview = frames[previewPhoto];

  const requestPreviews = () => {
    if (previewsRequested.current) return;
    previewsRequested.current = true;
    projects.forEach(({ sequence }) => {
      new Image().src = photoUrl(frames[sequence[0]].slug, "-640");
    });
  };

  const focusProject = ({ key, sequence }: Project) => {
    setFocusedProject(key);
    if (projectOf(previewPhoto).key !== key) setPreviewPhoto(sequence[0]);
  };

  const showPhoto = (place: number) => {
    hideLabel();
    flushSync(() => {
      setPreviewPhoto(place);
      setFocusedProject(null);
    });
    transition(() => {
      flushSync(() => setOpenPhoto(place));
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  };

  const showList = () => {
    const slug = document.querySelector<HTMLElement>(".stage-image")?.dataset.slug;
    const place = frames.findIndex((frame) => frame.slug === slug);
    transition(() => {
      flushSync(() => setOpenPhoto(null));
      document
        .getElementById(rowId(projectOf(place)))
        ?.scrollIntoView({ block: "center", behavior: "instant" });
    });
  };

  const openProject = (place: number) => {
    window.history.pushState(null, "", photoPath(place));
    showPhoto(place);
  };

  const stepTo = (place: number) => {
    window.history.replaceState(null, "", photoPath(place));
    setPreviewPhoto(place);
    setOpenPhoto(place);
  };

  const backToList = () => {
    window.history.pushState(null, "", archivePath);
    showList();
  };

  const startAgain = () => {
    window.history.pushState(null, "", archivePath);
    hideLabel();
    flushSync(() => {
      setOpenPhoto(null);
      setPreviewPhoto(projects[0].sequence[0]);
      setFocusedProject(null);
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  useMountEffect(() => {
    const followAddress = () => {
      const place = placeFromHash();
      if (place >= 0) showPhoto(place);
      else if (document.querySelector(".stage-image")) showList();
    };
    const linkedPhoto = placeFromHash();
    if (linkedPhoto >= 0) {
      setPreviewPhoto(linkedPhoto);
      setOpenPhoto(linkedPhoto);
    }
    window.addEventListener("popstate", followAddress);
    return () => window.removeEventListener("popstate", followAddress);
  });

  if (openPhoto !== null) {
    const { key, sequence } = projectOf(openPhoto);
    return (
      <Site
        view="stage"
        page="/archive"
        onArchive={startAgain}
        aside={
          <button type="button" className="bar-back" onClick={backToList}>
            Back to archive
          </button>
        }
      >
        <h1 className="visually-hidden">Archive, photographs by Finn Waring</h1>
        <Stage key={key} sequence={sequence} index={openPhoto} onChange={stepTo} />
      </Site>
    );
  }

  return (
    <Site
      view="list"
      page="/archive"
      onArchive={startAgain}
      aside={<p className="bar-role">Photographer, London</p>}
    >
      <h1 className="visually-hidden">Archive, photographs by Finn Waring</h1>
      <div className="index">
        <div
          className="index-list"
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") requestPreviews();
          }}
          onPointerLeave={() => setFocusedProject(null)}
        >
          {categories.map((category) => {
            const entries = projects.filter((project) => project.category === category.key);
            const namesItself = entries.length === 1 && entries[0].title === category.title;
            return (
              <section key={category.key} className="index-category">
                <h2 className={namesItself ? "visually-hidden" : undefined}>{category.title}</h2>
                <ul>
                  {entries.map((project) => (
                    <li key={project.key} id={rowId(project)}>
                      <a
                        href={photoPath(project.sequence[0])}
                        className="index-project"
                        data-dimmed={
                          (focusedProject !== null && focusedProject !== project.key) || undefined
                        }
                        onPointerEnter={(event) => {
                          if (event.pointerType === "mouse") focusProject(project);
                        }}
                        onFocus={() => focusProject(project)}
                        onBlur={() => setFocusedProject(null)}
                        onClick={(event) => {
                          if (opensElsewhere(event)) return;
                          event.preventDefault();
                          openProject(project.sequence[0]);
                        }}
                      >
                        <span className="index-title">{project.title}</span>
                        <span>{project.detail}</span>
                        <span className="index-count">
                          {project.sequence.length}
                          <span className="visually-hidden">
                            {project.sequence.length === 1 ? " photograph" : " photographs"}
                          </span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
        <div className="index-preview" aria-hidden="true">
          <img
            key={preview.slug}
            src={photoUrl(preview.slug, "-640")}
            srcSet={photoSrcSet(preview)}
            sizes="38vw"
            width={preview.width}
            height={preview.height}
            alt=""
            loading="lazy"
            onPointerEnter={(event) => showLabel("View", event)}
            onPointerLeave={hideLabel}
            onClick={() => openProject(previewPhoto)}
            style={{
              aspectRatio: `${preview.width} / ${preview.height}`,
              viewTransitionName: "frame",
              backgroundImage: `url("${photoUrl(preview.slug, "-640")}")`,
            }}
          />
        </div>
      </div>
    </Site>
  );
}
