(function () {
  try {
    var stored = localStorage.getItem('localkit-theme');
    var dark =
      stored === 'dark' ||
      (stored !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  } catch (_) {
    // ignore storage errors
  }
})();
