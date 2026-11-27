(() => {
  const menuToggle = document.querySelector('[data-site-menu-toggle]');
  const mobileMenu = menuToggle
    ? document.getElementById(menuToggle.getAttribute('aria-controls'))
    : null;

  if (menuToggle && mobileMenu) {
    const setMenuOpen = open => {
      mobileMenu.hidden = !open;
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    };

    menuToggle.addEventListener('click', () => {
      setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    mobileMenu.addEventListener('click', event => {
      if (event.target.closest('a')) setMenuOpen(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  if (document.getElementById('vision')) return;

  const backButton = document.createElement('a');
  backButton.className = 'site-back-button';
  backButton.href = 'index.html';
  backButton.setAttribute('aria-label', 'Go back to the previous page');
  backButton.title = 'Go back to the previous page';
  backButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="m12 19-7-7 7-7"></path></svg><span class="site-back-button__label">Back</span>';
  backButton.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || window.history.length <= 1) return;
    event.preventDefault();
    window.history.back();
  });
  document.body.append(backButton);
})();
