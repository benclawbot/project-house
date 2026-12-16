// The mount never moves or vanishes. Its print drifts in response to the
// actual scroll position, so even a slow drag or its reversal is visible.
export function wirePress(root, selector = '.press-plate .press-frame') {
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const viewport = window.visualViewport;
  const cards = 'article[data-project-id], .press-room';
  let pending = 0;
  const frames = new Map();
  const byCard = new Map();
  const nearby = new Set();
  const painted = new Set();
  let disposed = false;
  // A generous overscan keeps movement smooth before the plate enters view.
  // This is just a shortlist; the visual viewport still decides the spotlight.
  const intersection = window.IntersectionObserver && new window.IntersectionObserver(entries => {
    if (disposed) return;
    for (const entry of entries) {
      const item = frames.get(entry.target);
      if (!item) continue;
      if (entry.isIntersecting && !item.card.hidden) nearby.add(item);
      else nearby.delete(item);
    }
    queue();
  }, {rootMargin: '420px 0px'});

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
      // Reconcile only on structural changes, not on scroll or image decode.
      const current = new Set(root.querySelectorAll(selector));
      for (const [frame, item] of frames) {
        if (current.has(frame) && !item.card.hidden) continue;
        intersection?.unobserve(frame);
        nearby.delete(item);
        byCard.delete(item.card);
        frames.delete(frame);
      }
      for (const frame of current) {
        if (frames.has(frame)) continue;
        const card = frame.closest(cards);
        if (!card || card.hidden) continue;
        const item = {frame, card};
        frames.set(frame, item);
        byCard.set(card, item);
        if (intersection) intersection.observe(frame);
        else nearby.add(item);
      }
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
    // A focus jump or a permalink can precede the observer by a frame.
    const candidates = new Set(nearby);
    const focused = byCard.get(preference);
    if (focused) candidates.add(focused);
    for (const item of candidates) {
      item.progress = null;
      if (item.card.hidden) continue;
      const rect = item.frame.getBoundingClientRect();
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
    for (const item of painted) {
      if (candidates.has(item) && item.progress !== null) continue;
      item.frame.style.removeProperty('--glide-progress');
      painted.delete(item);
    }
    for (const item of candidates) {
      const {frame, progress} = item;
      if (progress === null) continue;
      painted.add(item);
      if (frame.style.getPropertyValue('--glide-progress') !== progress) {
        frame.style.setProperty('--glide-progress', progress);
      }
    }
  }

  function queue() {
    if (!disposed && !pending) pending = requestAnimationFrame(measure);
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
  const observer = window.MutationObserver && new MutationObserver(records => {
    for (const change of records) {
      if (change.type === 'attributes') return scan();
      for (const node of [...change.addedNodes, ...change.removedNodes]) {
        if (frames.has(node) || node.matches?.(selector) || node.matches?.(cards) ||
            node.querySelector?.(selector)) return scan();
      }
    }
  });
  observer?.observe(root, {subtree:true, childList:true, attributes:true, attributeFilter:['hidden']});
  const resize = window.ResizeObserver && new ResizeObserver(queue);
  resize?.observe(root);
  // The router restores position and focus synchronously after mounting.
  queue();
  return () => {
    disposed = true;
    cancelAnimationFrame(pending);
    intersection?.disconnect();
    observer?.disconnect();
    resize?.disconnect();
    for (const [target, type] of listeners) target?.removeEventListener?.(type, queue);
    for (const [type, fn] of events) root.removeEventListener(type, fn, true);
    spotlight(null);
    for (const {frame} of painted) frame.style.removeProperty('--glide-progress');
  };
}
