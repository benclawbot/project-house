// The mount never moves or vanishes. Its print drifts in response to the
// actual scroll position, so even a slow drag or its reversal is visible.
export function wirePress(root, selector = '.press-plate .press-frame') {
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const viewport = window.visualViewport;
  const cards = 'article[data-project-id], .press-room';
  let pending = 0;
  let frames = [];
  let rescan = true;
  let spot = null;
  let preference = null;
  let preferenceOrigin;

  function spotlight(card) {
    if (card === spot) return;
    spot?.removeAttribute('data-spotlit');
    if (card) card.dataset.spotlit = 'true';
    spot = card;
  }

  function measure() {
    pending = 0;
    if (rescan) {
      frames = Array.from(root.querySelectorAll(selector), frame => ({
        frame, card: frame.closest(cards)
      })).filter(item => item.card);
      rescan = false;
    }
    const height = viewport?.height || window.innerHeight;
    const width = viewport?.width || window.innerWidth;
    const top = viewport?.offsetTop || 0;
    const left = viewport?.offsetLeft || 0;
    const line = top + height * .48;
    const reduced = motion?.matches;
    const scroll = window.scrollY + top;

    // Let keyboard focus and a freshly opened permalink win initially.
    // A deep-link heading can retain focus for the entire visit: don't
    // let it lock the spot to the old print once the reader scrolls on.
    if (preferenceOrigin == null) preferenceOrigin = scroll;
    if (Math.abs(scroll - preferenceOrigin) > 24) preference = null;

    // Keep all geometry reads ahead of writes, including those on Find.
    let best, incumbent, preferred;
    for (const item of frames) {
      const rect = item.frame.getBoundingClientRect();
      item.progress = null;
      if (!rect.height || !rect.width || rect.bottom <= top || rect.top >= top + height ||
          rect.right <= left || rect.left >= left + width) continue;
      const center = rect.top + rect.height / 2;
      item.distance = Math.abs(center - line);
      if (item.card === preference) preferred = item;
      if (item.card === spot) incumbent = item;
      if (!best || item.distance < best.distance) best = item;
      if (!reduced) {
        const progress = (line - center) / Math.max(1, height * .36);
        item.progress = Math.max(-1, Math.min(1, progress)).toFixed(4);
      }
    }

    // Require a clear win at row boundaries, particularly when Chrome's
    // address bar is sliding or an image has just finished decoding.
    if (incumbent && incumbent.distance <= best.distance + 20) best = incumbent;
    spotlight((preferred || best)?.card || null);
    for (const { frame, progress } of frames) {
      if (progress === null) {
        if (frame.style.getPropertyValue('--glide-progress')) frame.style.removeProperty('--glide-progress');
      } else if (frame.style.getPropertyValue('--glide-progress') !== progress) {
        frame.style.setProperty('--glide-progress', progress);
      }
    }
  }

  function queue() {
    if (!pending) pending = requestAnimationFrame(measure);
  }
  function scan() { rescan = true; queue(); }
  function prefer(event) {
    if (event.type === 'pointermove' && event.pointerType !== 'mouse') return;
    const card = event.type === 'focusout' ? null : event.target.closest?.(cards);
    // Merely passing over whitespace shouldn't interfere with keyboard focus.
    if (event.type === 'pointermove' && !card) return;
    if (preference === card && event.type === 'pointermove') return;
    preference = card;
    preferenceOrigin = null;
    queue();
  }

  const listeners = [
    [window, 'scroll'], [window, 'resize'], [window, 'pageshow'],
    [viewport, 'scroll'], [viewport, 'resize'], [motion, 'change']
  ];
  for (const [target, type] of listeners) target?.addEventListener?.(type, queue, {passive:true});
  const events = [['load',queue], ['error',queue], ['input',scan],
    ['focusin',prefer], ['focusout',prefer], ['pointermove',prefer]];
  for (const [type, fn] of events) root.addEventListener(type, fn, {capture:true, passive:true});
  const observer = window.MutationObserver && new MutationObserver(scan);
  observer?.observe(root, {subtree:true, childList:true, attributes:true, attributeFilter:['hidden']});
  const resize = window.ResizeObserver && new ResizeObserver(queue);
  resize?.observe(root);
  // The router restores position and focus synchronously after mounting.
  queue();
  return () => {
    cancelAnimationFrame(pending);
    observer?.disconnect();
    resize?.disconnect();
    for (const [target, type] of listeners) target?.removeEventListener?.(type, queue);
    for (const [type, fn] of events) root.removeEventListener(type, fn, true);
    spotlight(null);
    for (const {frame} of frames) frame.style.removeProperty('--glide-progress');
  };
}
