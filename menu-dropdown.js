(() => {
  // O mesmo controlador atende o menu principal da página inicial e da galeria.
  // As páginas institucionais permanecem sem menu, conforme o layout definido.
  document.querySelectorAll('.nav, .info-nav').forEach((nav) => {
    const header = nav.closest('.info-header');
    const button = nav.querySelector('.hamburger');
    const list = nav.querySelector('.nav-list');
    if (!button || !list) return;

    const setMenu = (open) => {
      nav.classList.toggle('active', open);
      header?.classList.toggle('menu-open', open);
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      list.setAttribute('aria-hidden', String(!open));
    };

    setMenu(false);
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
      if (nav.classList.contains('active') && !nav.contains(event.target)) {
        setMenu(false);
      }
    });
  });
})();

// Ajusta o contraste do botão conforme a área que está atrás dele.
(() => {
  const navs = [...document.querySelectorAll('.nav, .info-nav')];
  if (!navs.length) return;

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });

  const isLight = (r, g, b) => {
    const linear = [r, g, b].map(value => {
      value /= 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2] > 0.52;
  };

  const colorIsLight = color => {
    const values = color.match(/[\\d.]+/g);
    if (!values || values.length < 3) return false;
    return isLight(Number(values[0]), Number(values[1]), Number(values[2]));
  };

  const inspectBackground = (x, y) => {
    const hidden = navs.map(nav => [nav, nav.style.visibility]);
    navs.forEach(nav => nav.style.visibility = 'hidden');
    const target = document.elementFromPoint(x, y);
    hidden.forEach(([nav, visibility]) => nav.style.visibility = visibility);

    if (!target) return false;
    const image = target.closest('picture')?.querySelector('img') ||
      (target.tagName === 'IMG' ? target : null);

    if (image?.complete && image.naturalWidth && context) {
      try {
        const rect = image.getBoundingClientRect();
        const scaleX = image.naturalWidth / rect.width;
        const scaleY = image.naturalHeight / rect.height;
        const px = Math.max(0, Math.min(image.naturalWidth - 1, Math.floor((x - rect.left) * scaleX)));
        const py = Math.max(0, Math.min(image.naturalHeight - 1, Math.floor((y - rect.top) * scaleY)));
        canvas.width = canvas.height = 1;
        context.drawImage(image, px, py, 1, 1, 0, 0, 1, 1);
        const pixel = context.getImageData(0, 0, 1, 1).data;
        return isLight(pixel[0], pixel[1], pixel[2]);
      } catch (_) {}
    }

    let element = target;
    while (element && element !== document.documentElement) {
      const background = getComputedStyle(element).backgroundColor;
      if (background && !background.includes('rgba(0, 0, 0, 0)') && background !== 'transparent') {
        return colorIsLight(background);
      }
      element = element.parentElement;
    }
    return colorIsLight(getComputedStyle(document.body).backgroundColor);
  };

  let scheduled = false;
  const update = () => {
    scheduled = false;
    navs.forEach(nav => {
      const button = nav.querySelector('.hamburger');
      if (!button) return;
      const rect = button.getBoundingClientRect();
      const light = inspectBackground(rect.left + rect.width / 2, rect.top + rect.height / 2);
      nav.classList.toggle('light-underlay', light);
    });
  };
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  document.querySelectorAll('.hero-artwork').forEach(image => image.addEventListener('load', schedule));
  schedule();
})();
