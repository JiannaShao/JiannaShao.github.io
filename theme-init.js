/* Sets the colour theme before the page paints (no flash).
   Light by default; a visitor's saved choice from the toggle wins. */
(function () {
  var t = null;
  try { t = localStorage.getItem('theme'); } catch (e) {}
  document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
})();
