(() => {
  "use strict";

  const header = document.querySelector(".site-header");
  const menuButton = document.getElementById("menu-toggle");
  const menuPanel = document.getElementById("site-menu");
  const closeButton = document.getElementById("menu-close");
  const themeButton = document.getElementById("theme-toggle");
  const dots = [...document.querySelectorAll(".section-dots a[href^='#']")];

  function setMenu(open) {
    if (!header || !menuButton || !menuPanel) return;
    header.classList.toggle("menu-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuPanel.setAttribute("aria-hidden", String(!open));
  }

  menuButton?.addEventListener("click", () => {
    setMenu(menuButton.getAttribute("aria-expanded") !== "true");
  });
  closeButton?.addEventListener("click", () => setMenu(false));

  menuPanel?.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (link) setMenu(false);
  });

  document.addEventListener("click", (event) => {
    if (!header?.classList.contains("menu-open")) return;
    if (!event.target.closest(".site-header")) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  function setTheme(dark, animate) {
    document.body.classList.toggle("dark-theme", dark);
    themeButton?.classList.toggle("is-awake", Boolean(animate));
    themeButton?.setAttribute("aria-label", dark ? "Ativar tema claro" : "Ativar tema escuro");
    themeButton?.setAttribute("aria-pressed", String(dark));
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#24201d" : "#ffdc4e");
    if (animate && themeButton) {
      window.setTimeout(() => themeButton.classList.remove("is-awake"), 700);
    }
  }

  let initialDark = false;
  try {
    initialDark = localStorage.getItem("rota-carybe-theme") === "dark";
  } catch {}
  setTheme(initialDark, false);

  themeButton?.addEventListener("click", () => {
    const dark = !document.body.classList.contains("dark-theme");
    setTheme(dark, true);
    try {
      localStorage.setItem("rota-carybe-theme", dark ? "dark" : "light");
    } catch {}
  });

  const revealItems = [...document.querySelectorAll(".reveal")];
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px 45px 0px" });

    revealItems.forEach((item, index) => {
      item.style.setProperty("--reveal-delay", Math.min(index % 4, 3) * 75 + "ms");
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  if (dots.length && "IntersectionObserver" in window) {
    const sections = dots
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;

      dots.forEach((link) => {
        const active = link.getAttribute("href") === "#" + visible.target.id;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-23% 0px -46% 0px", threshold: [0.05, 0.2, 0.45, 0.7] });

    sections.forEach((section) => sectionObserver.observe(section));
  }

  window.addEventListener("scroll", () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 18);
  }, { passive: true });
})();