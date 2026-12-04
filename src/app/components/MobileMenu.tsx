import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ActionButton } from "./ActionButton";
import { BrandMark } from "./BrandMark";
import { Grid } from "./Grid";
import { goToSection, MENU_STATE_EVENT } from "./navigation";

const SECTIONS = [
  { id: "hero", label: "Intro" },
  { id: "projects", label: "Work" },
  { id: "about", label: "About" },
  { id: "services", label: "Skills" },
  { id: "footer", label: "Contact" },
];

type Props = { onClose: () => void; animate: boolean };

/** Native modal focus handling, with the site's ghost buttons within thumb reach. */
export function MobileMenu({ onClose, animate }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const current = (window as any).__currentSnapIdx ?? 0;

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    window.dispatchEvent(new CustomEvent(MENU_STATE_EVENT, { detail: true }));
    const context = gsap.context(() => {
      if (!animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo("[data-menu-action]", { autoAlpha: 0, y: 20 }, {
        autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06, ease: "power2.out",
      });
    }, dialog);
    return () => {
      context.revert();
      dialog.close();
      window.dispatchEvent(new CustomEvent(MENU_STATE_EVENT, { detail: false }));
    };
  }, [animate]);

  const selectSection = (id: string) => {
    onClose();
    // Let the modal release focus and resume the scroll engine first.
    requestAnimationFrame(() => goToSection(id));
  };

  return (
    <dialog ref={ref} id="mobile-navigation" className="mobile-menu" aria-label="Site navigation"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button"))
          .filter((button) => !button.disabled && getComputedStyle(button).visibility !== "hidden");
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}>
      <Grid dark showAccent={false} />
      <div className="mobile-menu-content">
        <BrandMark className="mobile-menu-brand" />
        <nav className="mobile-menu-options" aria-label="Sections">
          {SECTIONS.map((section, index) => (
            <div key={section.id} data-menu-action>
              <ActionButton className="mobile-menu-action" type="button" tone="light" size="nav"
                aria-current={index === current ? "page" : undefined}
                onClick={() => selectSection(section.id)}>
                {section.label}
              </ActionButton>
            </div>
          ))}
        </nav>
        <div className="mobile-menu-close" data-menu-action>
          <ActionButton className="mobile-menu-action" type="button" tone="light" size="nav" variant="outline"
            aria-label="Close menu" onClick={onClose}>
            <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </ActionButton>
        </div>
      </div>
    </dialog>
  );
}
