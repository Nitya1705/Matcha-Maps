export const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Smooth scrolling, unless the person has asked their device to reduce motion. */
export function scrollBehavior() {
  return prefersReducedMotion() ? 'auto' : 'smooth';
}

export function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior() });
}

/** Scrolls a place card into view and moves keyboard focus to its title. */
export function revealCard(placeId) {
  const card = document.getElementById(`place-${placeId}`);
  if (!card) return;
  card.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
  card.querySelector('.card-title-btn')?.focus({ preventScroll: true });
}
