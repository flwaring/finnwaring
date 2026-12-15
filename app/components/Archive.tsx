"use client";

import { useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { flushSync } from "react-dom";
import { useMountEffect } from "../hooks/useMountEffect";
import { categories, photoSrcSet, photoUrl, projects, type Frame, type Project } from "../work";
import { role } from "../settings";
import { hideLabel, showLabel } from "./cursorLabel";
import { Site } from "./Site";
import { Stage } from "./Stage";

const archivePath = "/archive";

const firstPhoto = projects[0].frames[0];

const photoPath = ({ slug }: Frame) => `${archivePath}#${slug}`;

const photoWithSlug = (wanted?: string) =>
  projects.flatMap(({ frames }) => frames).find(({ slug }) => slug === wanted) ?? null;

const photoFromHash = () => photoWithSlug(window.location.hash.slice(1));

const projectOf = (photo: Frame) =>
  projects.find(({ frames }) => frames.includes(photo)) ?? projects[0];

const rowId = ({ key }: Project) => `row-${key}`;

const opensElsewhere = ({ metaKey, ctrlKey, shiftKey, altKey }: ReactMouseEvent) =>
  metaKey || ctrlKey || shiftKey || altKey;

function transition(update: () => void) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduced) update();
  else document.startViewTransition(update);
}

export function Archive() {
  const [openPhoto, setOpenPhoto] = useState<Frame | null>(null);
  const [preview, setPreview] = useState(firstPhoto);
  const [focusedProject, setFocusedProject] = useState<string | null>(null);
  const previewsRequested = useRef(false);

  const requestPreviews = () => {
    if (previewsRequested.current) return;
    previewsRequested.current = true;
    projects.forEach(({ frames }) => {
      new Image().src = photoUrl(frames[0], "-640");
    });
  };

  const focusProject = ({ key, frames }: Project) => {
    setFocusedProject(key);
    if (projectOf(preview).key !== key) setPreview(frames[0]);
  };

  const showPhoto = (photo: Frame) => {
    hideLabel();
    flushSync(() => {
      setPreview(photo);
      setFocusedProject(null);
    });
    transition(() => {
      flushSync(() => setOpenPhoto(photo));
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  };

  const showList = () => {
    const slug = document.querySelector<HTMLElement>(".stage-image")?.dataset.slug;
    const photo = photoWithSlug(slug) ?? firstPhoto;
    transition(() => {
      flushSync(() => setOpenPhoto(null));
      document
        .getElementById(rowId(projectOf(photo)))
        ?.scrollIntoView({ block: "center", behavior: "instant" });
    });
  };

  const openProject = (photo: Frame) => {
    window.history.pushState(null, "", photoPath(photo));
    showPhoto(photo);
  };

  const stepTo = (photo: Frame) => {
    window.history.replaceState(null, "", photoPath(photo));
    setPreview(photo);
    setOpenPhoto(photo);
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
      setPreview(firstPhoto);
      setFocusedProject(null);
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  useMountEffect(() => {
    const followAddress = () => {
      const photo = photoFromHash();
      if (photo) showPhoto(photo);
      else if (document.querySelector(".stage-image")) showList();
    };
    const linkedPhoto = photoFromHash();
    if (linkedPhoto) {
      setPreview(linkedPhoto);
      setOpenPhoto(linkedPhoto);
    }
    window.addEventListener("popstate", followAddress);
    return () => window.removeEventListener("popstate", followAddress);
  });

  if (openPhoto !== null) {
    const { key, frames } = projectOf(openPhoto);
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
        <Stage
          key={key}
          frames={frames}
          position={frames.indexOf(openPhoto)}
          onChange={(position) => stepTo(frames[position])}
        />
      </Site>
    );
  }

  return (
    <Site
      view="list"
      page="/archive"
      onArchive={startAgain}
      aside={<p className="bar-role">{role}</p>}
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
                        href={photoPath(project.frames[0])}
                        className="index-project"
                        data-heading={namesItself || undefined}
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
                          openProject(project.frames[0]);
                        }}
                      >
                        <span className="index-title">{project.title}</span>
                        <span>{project.detail}</span>
                        <span className="index-count">
                          {project.frames.length}
                          <span className="visually-hidden">
                            {project.frames.length === 1 ? " photograph" : " photographs"}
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
            src={photoUrl(preview, "-640")}
            srcSet={photoSrcSet(preview)}
            sizes="38vw"
            width={preview.width}
            height={preview.height}
            alt=""
            loading="lazy"
            onPointerEnter={(event) => showLabel("View", event)}
            onPointerLeave={hideLabel}
            onClick={() => openProject(preview)}
            style={{
              aspectRatio: `${preview.width} / ${preview.height}`,
              viewTransitionName: "frame",
              backgroundImage: `url("${photoUrl(preview, "-640")}")`,
            }}
          />
        </div>
      </div>
    </Site>
  );
}
