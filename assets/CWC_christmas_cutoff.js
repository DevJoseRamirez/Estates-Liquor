(function () {
  'use strict';

  // Recounts in the browser, since the server HTML can be cached for a while
  function update(sectionEl) {
    const end = Number(sectionEl.dataset.cutoffEnd) * 1000;
    if (!end) return;

    const left = end - Date.now();
    if (left < 0 && !('designMode' in sectionEl.dataset)) {
      sectionEl.hidden = true;
      return;
    }

    const box = sectionEl.querySelector('.cwc_christmas-cutoff__countdown');
    if (!box) return;
    const number = box.querySelector('.cwc_christmas-cutoff__countdown-number');
    const label = box.querySelector('.cwc_christmas-cutoff__countdown-label');
    if (!number || !label) return;

    // The cutoff is 23:59:59, so whole days left are calendar days
    const days = Math.max(0, Math.floor(left / 86400000));
    const data = sectionEl.dataset;
    number.textContent = String(days);
    label.textContent = days === 0 ? data.labelToday : days === 1 ? data.labelOne : data.labelMany;
    box.classList.toggle('cwc_christmas-cutoff__countdown--today', days === 0);
  }

  function initSection(sectionEl) {
    if (!sectionEl || sectionEl.dataset.cutoffReady) return;
    sectionEl.dataset.cutoffReady = 'true';
    update(sectionEl);

    const timer = setInterval(function () {
      if (!sectionEl.isConnected) {
        clearInterval(timer);
        return;
      }
      update(sectionEl);
    }, 60000);
  }

  function initAllSections() {
    document.querySelectorAll('.cwc_christmas-cutoff').forEach(initSection);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllSections);
  } else {
    initAllSections();
  }

  document.addEventListener('shopify:section:load', function (event) {
    const section = event.target.querySelector('.cwc_christmas-cutoff');
    if (section) initSection(section);
  });
})();
