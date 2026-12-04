(() => {
  "use strict";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  document.documentElement.classList.add("page-transition-ready");
  requestAnimationFrame(() => {
    document.documentElement.classList.add("page-transition-enter");
    requestAnimationFrame(() => {
      window.setTimeout(() => document.documentElement.classList.remove("page-transition-enter"), 520);
    });
  });

  let navigating = false;
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || navigating || event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target && link.target !== "_self") return;
    if (link.hasAttribute("download")) return;

    let destination;
    try { destination = new URL(link.href, window.location.href); } catch (_) { return; }
    if (destination.origin !== window.location.origin) return;
    if (!/^https?:$/.test(destination.protocol)) return;

    const currentPath = window.location.pathname.replace(/index\.html$/, "");
    const nextPath = destination.pathname.replace(/index\.html$/, "");
    if (currentPath === nextPath && destination.hash) return;
    if (currentPath === nextPath && !destination.hash) return;

    event.preventDefault();
    navigating = true;
    document.documentElement.classList.add("page-transition-leave");
    window.setTimeout(() => { window.location.href = destination.href; }, 390);
  });
})();