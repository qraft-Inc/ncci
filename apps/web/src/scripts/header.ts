/**
 * Header behaviour (BRAND §6.1). Minimal vanilla JS, loaded as an external module
 * (the CSP forbids inline scripts).
 *  - Mobile menu: button with aria-expanded/aria-controls, focus moves into the
 *    panel, focus is kept inside while open, Esc closes and returns focus.
 *  - "Resources" <details> menu: Esc and outside clicks close it.
 */
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function initHeader(): void {
  const header = document.querySelector<HTMLElement>("[data-site-header]");
  const button = header?.querySelector<HTMLButtonElement>("[data-menu-button]");
  const panel = header?.querySelector<HTMLElement>("[data-mobile-panel]");
  const label = header?.querySelector<HTMLElement>("[data-menu-label]");
  if (!header || !button || !panel) return;

  const isOpen = () => button.getAttribute("aria-expanded") === "true";

  function open() {
    button!.setAttribute("aria-expanded", "true");
    if (label) label.textContent = "Close";
    panel!.hidden = false;
    panel!.querySelector<HTMLElement>(FOCUSABLE)?.focus();
  }

  function close(returnFocus = true) {
    button!.setAttribute("aria-expanded", "false");
    if (label) label.textContent = "Menu";
    panel!.hidden = true;
    if (returnFocus) button!.focus();
  }

  button.addEventListener("click", () => (isOpen() ? close() : open()));

  header.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      event.preventDefault();
      close();
      return;
    }
    // Keep focus within the button + panel while the menu is open
    if (event.key === "Tab" && isOpen()) {
      const items = [button!, ...panel!.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // Close the mobile menu when the layout switches to the desktop bar
  const desktop = window.matchMedia("(min-width: 1240px)");
  desktop.addEventListener("change", (e) => {
    if (e.matches && isOpen()) close(false);
  });

  // "Resources" disclosure: Esc and outside click close it
  const more = header.querySelector<HTMLDetailsElement>("[data-nav-more]");
  if (more) {
    document.addEventListener("click", (event) => {
      if (more.open && !more.contains(event.target as Node)) more.open = false;
    });
    more.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && more.open) {
        more.open = false;
        more.querySelector("summary")?.focus();
      }
    });
    more.addEventListener("focusout", (event) => {
      if (more.open && !more.contains(event.relatedTarget as Node)) more.open = false;
    });
  }
}
