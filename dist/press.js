// A scroll crossing starts a complete print pass. Playback is timed, not scrubbed:
// even a short swipe or a fast flick leaves a visible animation after scrolling stops.
export function wirePress(root, selector = '.press-plate .press-frame') {
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const viewport = window.visualViewport;
  let queued = 0;
  let frames = [];
  let needsScan = true;
  const clear = frame => {
    if (frame.hasAttribute('data-print')) frame.removeAttribute('data-print');
  };
  const show = frame => {
    if (frame.dataset.print !== 'shown') frame.dataset.print = 'shown';
  };
  function measure() {
    queued = 0;
    if (needsScan) {
      frames = Array.from(root.querySelectorAll(selector));
      needsScan = false;
    }
    if (motion?.matches) {
      frames.forEach(clear);
      return;
    }
    const height = viewport?.height || window.innerHeight;
    const offset = viewport?.offsetTop || 0;
    const scroller = document.scrollingElement || document.documentElement;
    const end = scroller.scrollHeight - scroller.clientHeight - window.scrollY <= 2;
    const bounds = frames.map(frame => frame.getBoundingClientRect());
    const first = bounds.find(rect => rect.height > 0);
    // All geometry is read before mutations. The opening row, direct links,
    // keyboard focus and failed-image labels must never wait for a scroll.
    frames.forEach((frame, i) => {
      const rect = bounds[i];
      const top = rect.top - offset;
      if (!rect.height) { clear(frame); return; }
      if (rect.top <= first.top + 4 || rect.bottom <= offset ||
          frame.closest('[data-linked="true"]') ||
          frame.closest('article,.press-room')?.contains(document.activeElement)) {
        show(frame);
        return;
      }
      const state = frame.dataset.print;
      // Rearm only once the entire frame is below the screen. Small reversals
      // and mobile browser chrome changes must not interrupt an active pass.
      if (top > height + 8) {
        if (state !== 'ready') frame.dataset.print = 'ready';
        return;
      }
      if (state === 'shown' || state === 'printing') return;
      const image = frame.querySelector('img');
      if (!image || (image.complete && !image.naturalWidth)) { show(frame); return; }
      const trigger = Math.min(height * 0.78, top + offset + window.scrollY - 16);
      if ((!end && top > trigger) || !image.complete) {
        if (state !== 'ready') frame.dataset.print = 'ready';
        return;
      }
      frame.dataset.print = 'printing';
    });
  }
  function queue() {
    if (!queued) queued = requestAnimationFrame(measure);
  }
  function scan() { needsScan = true; queue(); }
  function finish(event) {
    if (event.animationName === 'house-ink-pull' && event.target.dataset.print === 'printing') {
      show(event.target);
    }
  }
  const scrollEvents = [[window,'scroll'],[window,'resize'],[window,'pageshow'],
    [viewport,'resize'],[viewport,'scroll'],[motion,'change']];
  for (const [target, type] of scrollEvents) target?.addEventListener?.(type,queue,{passive:true});
  const events = [['load',queue],['error',queue],['animationend',finish],
    ['input',scan],['focusin',queue],['focusout',queue]];
  for (const [type, fn] of events) root.addEventListener(type,fn,true);
  const observer = window.MutationObserver && new MutationObserver(scan);
  observer?.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
  // The router restores scroll and focus synchronously just after mounting.
  // Sample at the next frame, rather than animating from the previous route's scroll.
  queue();
  return () => {
    cancelAnimationFrame(queued);
    observer?.disconnect();
    for (const [target,type] of scrollEvents) target?.removeEventListener?.(type,queue);
    for (const [type,fn] of events) root.removeEventListener(type,fn,true);
    frames.forEach(clear);
  };
}
