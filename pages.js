(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const header = $("#site-header");
  const menuButton = $("#menu-trigger");
  const menuPanel = $("#menu-panel");
  const menuClose = $("#menu-close");
  const themeButton = $("#theme-trigger");
  let menuOpen = false;

  const setMenu = (open) => {
    menuOpen = Boolean(open);
    menuPanel?.classList.toggle("is-open", menuOpen);
    header?.classList.toggle("menu-is-open", menuOpen);
    menuButton?.setAttribute("aria-expanded", String(menuOpen));
    menuPanel?.setAttribute("aria-hidden", String(!menuOpen));
    if (menuPanel) menuPanel.inert = !menuOpen;
  };
  menuButton?.addEventListener("click", () => setMenu(!menuOpen));
  menuClose?.addEventListener("click", () => setMenu(false));
  menuPanel?.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("click", (event) => {
    if (menuOpen && !menuPanel?.contains(event.target) && !header?.contains(event.target)) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  const palettes = ["solar", "ocean", "tropical", "night"];
  const labels = { solar: "Solar", ocean: "Oceano", tropical: "Tropical", night: "Noturna" };
  const colors = { solar: "#f3c84d", ocean: "#b9d8dc", tropical: "#c3dfc7", night: "#292722" };
  let paletteIndex = 0;
  const applyPalette = () => {
    const name = palettes[paletteIndex];
    document.body.dataset.theme = name;
    if (themeButton) {
      themeButton.setAttribute("aria-label", "Paleta " + labels[name] + ". Toque para mudar");
      themeButton.title = "Paleta " + labels[name] + " — mudar cor";
    }
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = colors[name];
  };
  themeButton?.addEventListener("click", () => {
    paletteIndex = (paletteIndex + 1) % palettes.length;
    applyPalette();
  });
  applyPalette();

  const items = $$(".reveal");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries, current) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        current.unobserve(entry.target);
      });
    }, { threshold: .08, rootMargin: "0px 0px 45px 0px" });
    items.forEach((item) => observer.observe(item));
  } else {
    items.forEach((item) => item.classList.add("is-visible"));
  }
})();