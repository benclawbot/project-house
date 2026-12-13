// Browsers without scroll timelines get a short, once-only reveal.
// Images and links render normally with JS disabled or reduced motion enabled.
export function wirePress(root) {
  if (CSS.supports('animation-timeline:view()') ||
      matchMedia('(prefers-reduced-motion:reduce)').matches ||
      !('IntersectionObserver' in window)) return null;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < .14) continue;
      entry.target.closest('.press-plate')?.classList.add('is-revealing');
      observer.unobserve(entry.target);
    }
  }, {threshold: .14});
  root.querySelectorAll('.press-plate:not(:first-child) .press-frame').forEach(frame => observer.observe(frame));
  return () => observer.disconnect();
}
