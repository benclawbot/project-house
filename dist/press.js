// One scroll-linked reveal for both mobile and desktop. Only artwork moves;
// titles and room links stay usable throughout.
export function wirePress(root, selector = '.press-plate .press-frame') {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!window.CSS?.supports('clip-path', 'inset(0 100% 0 0)')) return null;
  const viewport = window.visualViewport;
  let raf = 0;
  function paint() {
    raf = 0;
    const height = viewport?.height || window.innerHeight;
    const offset = viewport?.offsetTop || 0;
    const scroller = document.scrollingElement;
    const atEnd = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop < 2;
    const canAnimate = !motion.matches && !atEnd;
    // Read every rectangle before writes to avoid layout thrashing.
    const frames = [...root.querySelectorAll(selector)];
    const bounds = frames.map(frame => frame.getBoundingClientRect());
    const first = bounds.find(rect => rect.height>0);
    const clips = bounds.map(rect => {
      if (!canAnimate || !rect.height || rect.top <= (first?.top ?? 0) + 6) return '0%';
      const top = rect.top - offset;
      const start = Math.min(height * 0.78, top + window.scrollY + offset - 24);
      const distance = Math.max(72, Math.min(height * 0.24, 240));
      const progress = Math.min(1, Math.max(0, (start - top) / distance));
      return ((1-progress)*100).toFixed(2) + '%';
    });
    frames.forEach((frame, i) => {
      if(frame.style.getPropertyValue('--unprinted') !== clips[i])frame.style.setProperty('--unprinted',clips[i]);
    });
  }
  function queue() { if (!raf) raf = requestAnimationFrame(paint); }
  const events = [[window,'scroll'],[window,'resize'],[window,'pageshow'],[viewport,'resize'],[viewport,'scroll'],[motion,'change']];
  for (const [target, event] of events) target?.addEventListener?.(event, queue, {passive:true});
  const observer = new MutationObserver(queue);
  observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
  paint();
  queue();
  return () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
    for (const [target, event] of events) target?.removeEventListener?.(event, queue);
  };
}
