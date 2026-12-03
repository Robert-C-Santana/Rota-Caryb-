(() => {
  const nav = document.querySelector('.nav');
  const button = document.querySelector('.hamburger');
  const list = document.querySelector('.nav-list');
  if (!nav || !button || !list) return;

  const setMenu = (open) => {
    nav.classList.toggle('active', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    list.setAttribute('aria-hidden', String(!open));
  };

  button.addEventListener('click', () => {
    setMenu(button.getAttribute('aria-expanded') !== 'true');
  });

  list.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });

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
