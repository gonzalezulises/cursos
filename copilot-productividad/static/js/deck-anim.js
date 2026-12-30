/*
 * Typewriter for prompt parts ([data-type]) when their build step is revealed.
 * Ported from 21st.dev "Code Block" (skyleen77, #18590) to plain JS.
 * Fixed 500 ms per part whatever its length, so it reads well over Teams.
 * Respects prefers-reduced-motion: the text simply appears.
 */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const DURATION = 500;

  function type(el) {
    const full = el.dataset.full || el.textContent;
    el.dataset.full = full;
    if (reduce.matches) { el.textContent = full; return; }
    const start = performance.now();
    el.classList.add('typing');
    function frame(now) {
      const t = Math.min(1, (now - start) / DURATION);
      el.textContent = full.slice(0, Math.round(full.length * t));
      if (t < 1) requestAnimationFrame(frame);
      else el.classList.remove('typing');
    }
    requestAnimationFrame(frame);
  }

  function onShown(step) {
    if (!step.closest('[data-deck-active]')) return;
    // Coming back from a later slide: show the text at once, do not retype.
    if (step.hasAttribute('data-instant')) {
      step.querySelectorAll('[data-type]').forEach((el) => { if (el.dataset.full) el.textContent = el.dataset.full; });
      return;
    }
    step.querySelectorAll('[data-type]').forEach(type);
  }

  new MutationObserver((records) => {
    for (const r of records) {
      const el = r.target;
      if (r.attributeName === 'data-shown' && el.hasAttribute('data-shown')) onShown(el);
    }
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-shown'] });
})();
