"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Menu } from "lucide-react";

/**
 * The small-screen menu: a native disclosure, so it works before JavaScript loads. Once it has,
 * the menu also closes when a link is chosen, on Escape, and on a tap outside it.
 */
export function MobileMenu({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const menu = ref.current;
    if (!menu) return;
    const close = () => {
      menu.open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menu.open) {
        close();
        menu.querySelector("summary")?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (menu.open && !menu.contains(e.target as Node)) close();
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest("a")) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    menu.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      menu.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <details ref={ref} className="group relative md:hidden">
      <summary className="grid size-10 cursor-pointer place-items-center rounded-full text-muted hover:text-fg" aria-label="Menu">
        <Menu size={20} aria-hidden="true" />
      </summary>
      {children}
    </details>
  );
}
