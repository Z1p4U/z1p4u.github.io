// Delegate to support server-rendered links and controls added by filters.
export function trackButtonPointer() {
  const selector =
    ".site-filled-button, .site-outline-button, .site-ghost-button, .mobile-trigger, .menu-close";
  function move(event: PointerEvent) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLElement>(selector);
    if (!button || button.matches(":disabled")) return;

    const rect = button.getBoundingClientRect();
    button.style.setProperty("--outline-x", `${event.clientX - rect.left}px`);
    button.style.setProperty("--outline-y", `${event.clientY - rect.top}px`);
  }
  document.addEventListener("pointerover", move, { passive: true });
  document.addEventListener("pointermove", move, { passive: true });
  return () => {
    document.removeEventListener("pointerover", move);
    document.removeEventListener("pointermove", move);
  };
}
