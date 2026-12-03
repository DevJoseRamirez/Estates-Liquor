(function () {
  'use strict';

  if (window.cwcAdventStripInit) return;
  window.cwcAdventStripInit = true;

  const RETRY_MS = 30000;
  const MAX_TRIES = 6;

  // Where the doors scroll sideways, start with today's door in the middle
  function centerToday(sectionEl) {
    const track = sectionEl.querySelector('[data-advent-track]');
    if (!track) return;
    const door = track.querySelector('.cwc_advent-strip__card--today, .cwc_advent-strip__door--today');
    if (door) track.scrollLeft = door.offsetLeft - (track.clientWidth - door.offsetWidth) / 2;
  }

  function initSection(sectionEl) {
    if (!sectionEl || sectionEl.dataset.adventReady) return;
    sectionEl.dataset.adventReady = 'true';
    centerToday(sectionEl);

    // On the section, so it still works after a refresh swaps the HTML
    sectionEl.addEventListener('click', function (event) {
      const button = event.target.closest('[data-advent-scroll]');
      const track = sectionEl.querySelector('[data-advent-track]');
      if (!button || !track) return;
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.scrollBy({
        left: Number(button.dataset.adventScroll) * track.clientWidth * 0.8,
        behavior: calm ? 'auto' : 'smooth'
      });
    });

    if ('designMode' in sectionEl.dataset) return;

    let tries = 0;
    let nextTry = 0;
    let loading = false;

    // The new door's bottle isn't in the page yet, so ask the server for it
    function refresh() {
      if (loading || tries >= MAX_TRIES || Date.now() < nextTry) return;
      loading = true;
      tries += 1;
      nextTry = Date.now() + RETRY_MS;

      const url = new URL(window.location.href);
      url.hash = '';
      url.searchParams.set('section_id', sectionEl.dataset.sectionId);
      url.searchParams.set('advent', String(Date.now()));

      fetch(url.toString())
        .then(function (response) {
          if (!response.ok) throw new Error('Refresh failed');
          return response.text();
        })
        .then(function (html) {
          const fresh = new DOMParser().parseFromString(html, 'text/html').querySelector('.cwc_advent-strip');
          // No strip in the response means the last door's day is over
          if (!fresh) {
            sectionEl.hidden = true;
            return;
          }
          if (Number(fresh.dataset.today) <= Number(sectionEl.dataset.today)) return;
          sectionEl.dataset.today = fresh.dataset.today;
          sectionEl.innerHTML = fresh.innerHTML;
          tries = 0;
          nextTry = 0;
          centerToday(sectionEl);
        })
        .catch(function () {
          /* tries again on a later tick */
        })
        .then(function () {
          loading = false;
        });
    }

    function tick() {
      const gone = Date.now() / 1000 - Number(sectionEl.dataset.start);
      const day = gone < 0 ? 0 : Math.floor(gone / 86400) + 1;
      if (!sectionEl.hidden && day > Number(sectionEl.dataset.today)) refresh();
    }

    tick();
    const timer = setInterval(function () {
      if (!sectionEl.isConnected) {
        clearInterval(timer);
        return;
      }
      tick();
    }, 5000);
  }

  function initAllSections() {
    document.querySelectorAll('.cwc_advent-strip').forEach(initSection);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllSections);
  } else {
    initAllSections();
  }

  document.addEventListener('shopify:section:load', function (event) {
    const section = event.target.querySelector('.cwc_advent-strip');
    if (section) initSection(section);
  });
})();
