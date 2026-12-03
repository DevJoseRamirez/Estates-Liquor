(function () {
  'use strict';

  if (window.cwcAdventInit) return;
  window.cwcAdventInit = true;

  const RETRY_MS = 30000;
  const MAX_TRIES = 6;

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function openCartDrawer() {
    const bus = window.eventBus;
    const listeners = bus && bus.listeners && bus.listeners['open:cart:drawer'];
    if (!listeners || listeners.size === 0) return false;
    bus.emit('render:cart:drawer');
    bus.emit('open:cart:drawer', { scrollToTop: true });
    return true;
  }

  function addToCart(sectionEl, button) {
    if (button.disabled) return;
    const original = button.textContent;
    const live = sectionEl.querySelector('[data-advent-live]');
    const restore = function (text) {
      button.textContent = text;
      if (live) live.textContent = text;
      setTimeout(function () {
        button.textContent = original;
      }, 2200);
    };
    const root = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';

    button.disabled = true;
    button.textContent = 'Adding…';

    fetch(root + 'cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ id: Number(button.dataset.variantId), quantity: 1 }] })
    })
      .then(function (response) {
        if (!response.ok) {
          const err = new Error('Add to cart failed');
          err.status = response.status;
          throw err;
        }
        return response.json();
      })
      .then(function () {
        button.disabled = false;
        document.dispatchEvent(new CustomEvent('cwc:cart:added', { bubbles: true }));
        if (openCartDrawer()) {
          button.textContent = original;
        } else {
          restore('Added');
        }
      })
      .catch(function (err) {
        button.disabled = false;
        restore(err && err.status === 422 ? 'Not enough stock' : 'Try again');
      });
  }

  function initSection(sectionEl) {
    if (!sectionEl || sectionEl.dataset.adventReady) return;
    sectionEl.dataset.adventReady = 'true';

    const designMode = 'designMode' in sectionEl.dataset;
    let tries = 0;
    let nextTry = 0;
    let loading = false;

    sectionEl.addEventListener('click', function (event) {
      const button = event.target.closest('[data-advent-add]');
      if (button) addToCart(sectionEl, button);
    });

    function realDay() {
      const gone = Date.now() / 1000 - Number(sectionEl.dataset.start);
      return gone < 0 ? 0 : Math.floor(gone / 86400) + 1;
    }

    // Past the last door there is one final state, so it only needs one refresh
    function isStale() {
      const last = Number(sectionEl.dataset.total) + 1;
      return Math.min(realDay(), last) > Math.min(Number(sectionEl.dataset.today), last);
    }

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
          const doc = new DOMParser().parseFromString(html, 'text/html');
          const fresh = doc.querySelector('.cwc_advent-calendar');
          if (!fresh || Number(fresh.dataset.today) <= Number(sectionEl.dataset.today)) return;
          sectionEl.dataset.today = fresh.dataset.today;
          sectionEl.dataset.next = fresh.dataset.next;
          sectionEl.innerHTML = fresh.innerHTML;
          tries = 0;
          nextTry = 0;
        })
        .catch(function () {
          /* tries again on a later tick */
        })
        .then(function () {
          loading = false;
        });
    }

    function tick() {
      const next = Number(sectionEl.dataset.next);
      const box = sectionEl.querySelector('[data-advent-countdown]');
      if (box && next) {
        const left = Math.max(0, Math.floor(next - Date.now() / 1000));
        const h = box.querySelector('[data-advent-h]');
        const m = box.querySelector('[data-advent-m]');
        const s = box.querySelector('[data-advent-s]');
        if (h && m && s) {
          h.textContent = pad(Math.floor(left / 3600));
          m.textContent = pad(Math.floor((left % 3600) / 60));
          s.textContent = pad(left % 60);
        }
      }
      if (!designMode && isStale()) refresh();
    }

    tick();
    const timer = setInterval(function () {
      if (!sectionEl.isConnected) {
        clearInterval(timer);
        return;
      }
      tick();
    }, 1000);
  }

  function initAllSections() {
    document.querySelectorAll('.cwc_advent-calendar').forEach(initSection);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllSections);
  } else {
    initAllSections();
  }

  document.addEventListener('shopify:section:load', function (event) {
    const section = event.target.querySelector('.cwc_advent-calendar');
    if (section) initSection(section);
  });
})();
