(() => {
  const nav = document.querySelector('.info-nav');
  const header = document.querySelector('.info-header');
  const button = nav?.querySelector('.hamburger');
  const list = nav?.querySelector('.nav-list');
  if (!nav || !header || !button || !list) return;

  const setMenu = (open) => {
    nav.classList.toggle('active', open);
    header.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    list.setAttribute('aria-hidden', String(!open));
  };

  setMenu(false);
  button.addEventListener('click', () => {
    setMenu(button.getAttribute('aria-expanded') !== 'true');
  });
  list.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('active')) {
      setMenu(false);
      button.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (nav.classList.contains('active') && !nav.contains(event.target)) setMenu(false);
  });
})();