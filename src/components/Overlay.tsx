"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

type Side = "center" | "right" | "bottom" | "top";

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Khung dùng chung cho modal / drawer / bottom sheet:
 * Esc để đóng, khoá cuộn nền, giữ focus bên trong, trả focus khi đóng.
 */
export function Overlay({
  open,
  onClose,
  side,
  label,
  children,
  className = "",
  hideClose,
}: {
  open: boolean;
  onClose: () => void;
  side: Side;
  label: string;
  children: React.ReactNode;
  className?: string;
  hideClose?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      const el = panel.current;
      if (el && !el.contains(document.activeElement)) {
        (el.querySelector<HTMLElement>("[data-autofocus]") ?? el).focus();
      }
    }, 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      } else if (e.key === "Tab" && panel.current) {
        const nodes = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null);
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [open, onClose]);

  if (!mounted) return null;

  const pos =
    side === "top"
      ? "inset-x-0 top-0 max-h-[92svh] rounded-b-3xl md:left-1/2 md:top-16 md:w-[min(680px,94vw)] md:-translate-x-1/2 md:rounded-lg"
      : side === "right"
      ? "inset-y-0 right-0 w-full max-w-md rounded-l-3xl"
      : side === "bottom"
        ? "inset-x-0 bottom-0 max-h-[88svh] rounded-t-3xl"
        : // modal giữa màn hình trên desktop, bottom sheet trên mobile
          "inset-x-0 bottom-0 max-h-[92svh] rounded-t-3xl md:inset-auto md:left-1/2 md:top-1/2 md:w-[min(960px,94vw)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-lg";
  const initial = side === "right" ? { x: "100%" } : side === "top" ? { y: -40, opacity: 0 } : { y: 48, opacity: 0 };
  const shown = side === "right" ? { x: 0 } : { y: 0, opacity: 1 };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="shop-portal fixed inset-0 z-[100]" style={{ colorScheme: "dark" }}>
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            initial={initial}
            animate={shown}
            exit={initial}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className={`absolute overflow-y-auto border border-slate-200 bg-deep text-ink shadow-2xl outline-none ${pos} ${className}`}
          >
            {!hideClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-ink backdrop-blur transition hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-glow"
              >
                <X size={20} />
              </button>
            )}
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
