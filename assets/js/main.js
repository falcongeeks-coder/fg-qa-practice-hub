(function () {
  const buttons = document.querySelectorAll('[data-theme-toggle]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const root = document.documentElement;
      const current = root.dataset.theme || 'light';
      root.dataset.theme = current === 'dark' ? 'light' : 'dark';
    });
  });
})();