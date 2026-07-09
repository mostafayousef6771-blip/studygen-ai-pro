import { useEffect, useRef, useCallback } from "react";

/**
 * 20. Accessibility Helpers
 * Standard dynamic aria announcer hooks and reactive focus trapping for portals and overlays
 */

export function useAriaAnnouncer() {
  const announce = useCallback((message: string, priority: "polite" | "assertive" = "polite") => {
    let announcer = document.getElementById("aria-announcer");
    
    if (!announcer) {
      announcer = document.createElement("div");
      announcer.id = "aria-announcer";
      announcer.style.position = "absolute";
      announcer.style.width = "1px";
      announcer.style.height = "1px";
      announcer.style.padding = "0";
      announcer.style.margin = "-1px";
      announcer.style.overflow = "hidden";
      announcer.style.clip = "rect(0, 0, 0, 0)";
      announcer.style.whiteSpace = "nowrap";
      announcer.style.border = "0";
      document.body.appendChild(announcer);
    }

    announcer.setAttribute("aria-live", priority);
    announcer.innerText = "";
    
    // Tiny delay to force DOM updates for screen readers
    setTimeout(() => {
      if (announcer) {
        announcer.innerText = message;
      }
    }, 100);
  }, []);

  return announce;
}

export function useFocusTrap<T extends HTMLElement>() {
  const containerRef = useRef<T | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const focusableElements = container.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    };

    container.addEventListener("keydown", handleKeyDown);
    return () => container.removeEventListener("keydown", handleKeyDown);
  }, []);

  return containerRef;
}
