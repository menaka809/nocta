"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useLenis } from "./SmoothScroll";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Modal behaviour for a menu or dialog while `open`:
 * - focus moves inside (to `initialFocus`, or the first focusable element),
 * - Tab and Shift+Tab cycle within `containers` (in DOM order),
 * - Escape calls `onClose`,
 * - page scrolling is frozen,
 * - on close, focus returns to whatever had it before opening.
 */
export function useDialog({
  open,
  onClose,
  containers,
  initialFocus,
}: {
  open: boolean;
  onClose: () => void;
  containers: RefObject<HTMLElement | null>[];
  initialFocus?: RefObject<HTMLElement | null>;
}) {
  const { lock } = useLenis();
  // Read the latest values inside the effect without re-running it.
  const latest = useRef({ onClose, containers, initialFocus });
  useEffect(() => {
    latest.current = { onClose, containers, initialFocus };
  });

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    lock(true);

    const focusables = () =>
      latest.current.containers
        .flatMap((r) => (r.current ? [...r.current.querySelectorAll<HTMLElement>(FOCUSABLE)] : []))
        .filter((el) => el.offsetParent !== null || el === document.activeElement);

    // Wait a frame so the dialog is mounted and painted.
    const raf = requestAnimationFrame(() => {
      const target = latest.current.initialFocus?.current ?? focusables()[0];
      target?.focus({ preventScroll: true });
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        latest.current.onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const list = focusables();
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const inside = active && list.includes(active);
      if (e.shiftKey && (active === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      lock(false);
      // Restore focus only if it's still inside the dialog or was lost; a
      // link that moved focus on purpose (e.g. to a section) keeps it there.
      const active = document.activeElement;
      const lost =
        !active ||
        active === document.body ||
        latest.current.containers.some((r) => r.current?.contains(active));
      if (lost && opener && document.contains(opener)) opener.focus({ preventScroll: true });
    };
  }, [open, lock]);
}
