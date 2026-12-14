import type { PointerEvent as ReactPointerEvent } from "react";

export const cursorId = "cursor-label";

const findCursor = () => document.getElementById(cursorId);

export function moveLabel({ clientX, clientY }: { clientX: number; clientY: number }) {
  const cursor = findCursor();
  if (cursor) {
    cursor.style.transform = `translate3d(${clientX}px, ${clientY}px, 0) translate(-50%, -50%)`;
  }
}

export function showLabel(text: string, event: ReactPointerEvent) {
  const cursor = findCursor();
  if (!cursor) return;
  moveLabel(event);
  cursor.textContent = text;
  cursor.dataset.visible = "true";
}

export function hideLabel() {
  delete findCursor()?.dataset.visible;
}
