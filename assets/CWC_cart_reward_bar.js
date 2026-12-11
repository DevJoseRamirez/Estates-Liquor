(function () {
  'use strict';

  // Document-level delegation: the cart drawer body is re-rendered via
  // innerHTML on every cart change, so per-element listeners would be lost.
  if (window.cwcCartRewardInit) return;
  window.cwcCartRewardInit = true;

  function markCopied(button) {
    var original = button.textContent;
    button.textContent = button.getAttribute('data-copied-label') || 'Copied';
    button.classList.add('is-copied');
    setTimeout(function () {
      button.textContent = original;
      button.classList.remove('is-copied');
    }, 2000);
  }

  function fallbackCopy(text) {
    var input = document.createElement('textarea');
    input.value = text;
    input.setAttribute('readonly', '');
    input.style.position = 'absolute';
    input.style.left = '-9999px';
    document.body.appendChild(input);
    input.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(input);
  }

  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-cwc-reward-copy]');
    if (!button) return;
    event.preventDefault();

    var code = button.getAttribute('data-cwc-reward-copy');
    if (!code) return;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(
        function () { markCopied(button); },
        function () { fallbackCopy(code); markCopied(button); }
      );
    } else {
      fallbackCopy(code);
      markCopied(button);
    }
  });
})();
