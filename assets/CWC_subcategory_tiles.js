/* Sub-category tiles: filters carried into the next collection, and the scrollbar.

   iOS ignores scrollbar styling and hides its own bar until you swipe, so the
   bar under the tiles is drawn by us. On mobile it only follows the swipe (CSS
   turns its pointer events off); on desktop it can be clicked and dragged. */
(function () {
  'use strict';

  /* Filters that follow the shopper into a sub-category. Type, brand and the
     rest are left behind: they may not exist there and could empty the page. */
  const CARRIED_FILTERS = ['filter.v.availability', 'filter.v.price.gte', 'filter.v.price.lte'];

  /* Tells the next page its filters came from here, not from the shopper's own
     choice there, so CWC_collection_grid.js may loosen them if nothing matches.
     A hash never reaches the server, and the grid removes it on arrival. */
  const CARRIED_HASH = '#cwc-carried';

  function carryFilters(link) {
    const current = new URLSearchParams(window.location.search);
    const url = new URL(link.href, window.location.origin);
    let carried = false;
    CARRIED_FILTERS.forEach(function (name) {
      url.searchParams.delete(name);
      current.getAll(name).forEach(function (value) {
        if (value === '') return;
        url.searchParams.append(name, value);
        carried = true;
      });
    });
    url.hash = carried ? CARRIED_HASH : '';
    link.href = url.toString();
  }

  /* The grid filters without a page load, so read the address bar when a tile is
     about to be used. pointerdown comes before the click, and also covers
     middle-click, "open in new tab" and long-press; focusin covers the keyboard. */
  function setupCarriedFilters(sectionEl) {
    if (sectionEl.dataset.cwcCarryReady === 'true') return;
    sectionEl.dataset.cwcCarryReady = 'true';

    ['pointerdown', 'focusin', 'click'].forEach(function (type) {
      sectionEl.addEventListener(type, function (event) {
        const link = event.target.closest('.cwc_subcategory-tiles__card');
        if (link) carryFilters(link);
      }, true);
    });
  }

  function initSection(sectionEl) {
    if (!sectionEl) return;
    setupCarriedFilters(sectionEl);
    if (sectionEl.dataset.cwcTilesReady === 'true') return;

    const nav = sectionEl.querySelector('.cwc_subcategory-tiles__nav');
    const grid = sectionEl.querySelector('.cwc_subcategory-tiles__grid');
    const bar = sectionEl.querySelector('[data-cwc-tiles-scrollbar]');
    const thumb = bar && bar.firstElementChild;
    if (!nav || !grid || !thumb) return;
    sectionEl.dataset.cwcTilesReady = 'true';

    let frame = 0;

    function update() {
      frame = 0;
      const max = nav.scrollWidth - nav.clientWidth;
      const scrollable = max > 4 && getComputedStyle(nav).overflowX === 'auto';
      bar.hidden = !scrollable;
      if (!scrollable) return;

      const size = Math.max(nav.clientWidth / nav.scrollWidth, 0.15);
      /* clamped: iOS reports past-the-end positions while it rubber-bands */
      const progress = Math.min(Math.max(nav.scrollLeft / max, 0), 1);
      thumb.style.width = size * 100 + '%';
      thumb.style.transform = 'translateX(' + (progress * (1 - size) / size) * 100 + '%)';
    }

    function queue() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    function setupDrag() {
      let grab = 0;

      function moveTo(clientX) {
        const track = bar.getBoundingClientRect();
        const free = track.width - thumb.offsetWidth;
        if (free <= 0) return;
        const ratio = Math.min(Math.max((clientX - track.left - grab) / free, 0), 1);
        nav.scrollLeft = ratio * (nav.scrollWidth - nav.clientWidth);
      }

      function stop() {
        bar.classList.remove('cwc_subcategory-tiles__scrollbar--dragging');
      }

      bar.addEventListener('pointerdown', function (event) {
        if (event.button !== 0) return;
        event.preventDefault();
        const rect = thumb.getBoundingClientRect();
        const onThumb = event.clientX >= rect.left && event.clientX <= rect.right;
        /* clicking the track centres the thumb on the cursor */
        grab = onThumb ? event.clientX - rect.left : rect.width / 2;
        bar.classList.add('cwc_subcategory-tiles__scrollbar--dragging');
        try { bar.setPointerCapture(event.pointerId); } catch (e) { /* pointer already gone */ }
        moveTo(event.clientX);
      });
      bar.addEventListener('pointermove', function (event) {
        if (bar.classList.contains('cwc_subcategory-tiles__scrollbar--dragging')) moveTo(event.clientX);
      });
      bar.addEventListener('pointerup', stop);
      bar.addEventListener('pointercancel', stop);
      bar.addEventListener('lostpointercapture', stop);
    }

    setupDrag();
    nav.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(queue);
      observer.observe(nav);
      /* chips change width when the web font arrives */
      grid.querySelectorAll('.cwc_subcategory-tiles__item').forEach(function (item) {
        observer.observe(item);
      });
    }
    update();
  }

  function initAllSections() {
    document.querySelectorAll('.cwc_subcategory-tiles').forEach(initSection);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllSections);
  } else {
    initAllSections();
  }

  document.addEventListener('shopify:section:load', function (event) {
    event.target.querySelectorAll('.cwc_subcategory-tiles').forEach(initSection);
  });
})();
