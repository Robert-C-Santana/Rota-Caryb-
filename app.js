(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rawPhotos = Array.isArray(window.ROTA_PHOTOS) ? window.ROTA_PHOTOS : [];
const allowedPhoto = (photo) => {
  if (!photo || typeof photo.src !== "string") return false;
  try {
    const url = new URL(photo.src, location.href);
    return url.protocol === "https:" &&
      url.hostname === "ik.imagekit.io" &&
      (url.pathname.startsWith("/n9kagb4pl/Rota%20Caryb%C3%A9/") ||
       url.pathname.startsWith("/n9kagb4pl/Rota-Carybe-Otimizadas/")) &&
      /\.(?:jpe?g|png|webp)$/i.test(url.pathname);
  } catch { return false; }
};
const photos = rawPhotos.filter(allowedPhoto);
const photoAt = (index) => photos.length ? photos[((index % photos.length) + photos.length) % photos.length] : null;
const imageVariant = (src, width, quality) => {
  try {
    const url = new URL(src);
    if (url.hostname !== "ik.imagekit.io" || !url.pathname.startsWith("/n9kagb4pl/")) return src;
    url.pathname = url.pathname.replace(/^\/n9kagb4pl\//, "/n9kagb4pl/tr:w-" + width + ",q-" + quality + ",f-auto/");
    return url.href;
  } catch { return src; }
};
const assignPhoto = (image, index, width = 1000, quality = 78) => {
  const photo = photoAt(index);
  if (!image || !photo) return;
  image.loading = "lazy";
  image.decoding = "async";
  image.referrerPolicy = "strict-origin-when-cross-origin";
  image.src = imageVariant(photo.src, width, quality);
  image.addEventListener("error", () => {
    if (image.dataset.originalFallback) return;
    image.dataset.originalFallback = "true";
    image.src = photo.src;
  }, { once: true });
};
$$("[data-photo-index]").forEach((image) => {
  const index = Number(image.dataset.photoIndex);
  const photo = photoAt(index);
  if (!photo) return;
  assignPhoto(image, index, 1000, 78);
  if (!image.alt) image.alt = photo.alt || "Fotografia da Rota Carybé";
});

const header = $("#site-header");
const menuButton = $("#menu-trigger");
const menuPanel = $("#menu-panel");
const menuClose = $("#menu-close");
const homeButton = $("#home-orbit");
let menuOpen = false;
const setMenu = (open) => {
  menuOpen = Boolean(open);
  menuPanel.classList.toggle("is-open", menuOpen);
  header.classList.toggle("menu-is-open", menuOpen);
  menuButton.setAttribute("aria-expanded", String(menuOpen));
  menuPanel.setAttribute("aria-hidden", String(!menuOpen));
  menuPanel.inert = !menuOpen;
  document.body.classList.toggle("menu-is-open", menuOpen);
  if (menuOpen) {
    const first = $("a,button", menuPanel);
    first?.focus({ preventScroll: true });
  } else {
    menuButton.focus({ preventScroll: true });
  }
};
menuButton.addEventListener("click", () => setMenu(!menuOpen));
menuClose.addEventListener("click", () => setMenu(false));
menuPanel.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("click", (event) => {
  if (menuOpen && !menuPanel.contains(event.target) && !header.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuOpen) setMenu(false);
});
homeButton.addEventListener("click", () => {
  setMenu(false);
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Navbar adapta contraste ao plano visual que está atrás dela.
const toneSections = $$("[data-header-tone]");
const hero = $("#hero");
const updateHeader = () => {
  const heroEnd = Math.max(120, (hero?.offsetHeight || window.innerHeight) - 76);
  const scrolled = window.scrollY > heroEnd;
  header.classList.toggle("is-scrolled", scrolled);
  if (scrolled && menuOpen) {
    menuPanel.classList.remove("is-open");
    menuPanel.setAttribute("aria-hidden", "true");
    menuPanel.inert = true;
    menuButton.setAttribute("aria-expanded", "false");
    header.classList.remove("menu-is-open");
    menuOpen = false;
  }
  let active = toneSections[0];
  for (const section of toneSections) {
    if (section.getBoundingClientRect().top <= 110) active = section;
  }
  const isLight = active?.dataset.headerTone === "light";
  header.classList.toggle("header-on-light", Boolean(isLight));
  header.classList.toggle("header-on-dark", !isLight);
};
window.addEventListener("scroll", updateHeader, { passive: true });
window.addEventListener("resize", updateHeader, { passive: true });
updateHeader();

const palettes = ["solar", "ocean", "tropical", "night"];
const paletteLabels = { solar: "Solar", ocean: "Oceano", tropical: "Tropical", night: "Noturna" };
const themeButton = $("#theme-trigger");
let paletteIndex = 0;
const applyPalette = () => {
  const name = palettes[paletteIndex];
  document.body.dataset.theme = name;
  themeButton.setAttribute("aria-label", "Paleta " + paletteLabels[name] + ". Toque para mudar");
  themeButton.title = "Paleta " + paletteLabels[name] + " — mudar cor";
  const colors = { solar: "#f3c84d", ocean: "#b9d8dc", tropical: "#c3dfc7", night: "#292722" };
  $('meta[name="theme-color"]').content = colors[name];
};
themeButton.addEventListener("click", () => {
  paletteIndex = (paletteIndex + 1) % palettes.length;
  applyPalette();
});
applyPalette();

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealEls = $$(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .08, rootMargin: "0px 0px 50px 0px" });
  revealEls.forEach((el) => revealObserver.observe(el));
} else revealEls.forEach((el) => el.classList.add("is-visible"));

// Featured experience cards are a true horizontal carousel, not vertical scroll cards.
const track = $("#moment-track");
const momentCards = $$(".moment-card", track);
const updateMomentRotation = () => {
  const centre = track.scrollLeft + track.clientWidth / 2;
  momentCards.forEach((card, index) => {
    if (card.hidden) return;
    const cardCentre = card.offsetLeft + card.offsetWidth / 2;
    const relative = (cardCentre - centre) / Math.max(1, track.clientWidth);
    const baseTilt = index % 2 === 0 ? -7 : 7;
    const tilt = Math.max(-11, Math.min(11, baseTilt + relative * 2));
    card.style.setProperty("--card-tilt", tilt.toFixed(2) + "deg");
    card.style.setProperty("--carousel-y", Math.max(-9, Math.min(9, relative * -13)).toFixed(2) + "deg");
    card.classList.toggle("is-near", Math.abs(relative) < .5);
  });
};
track.addEventListener("scroll", updateMomentRotation, { passive: true });
window.addEventListener("resize", updateMomentRotation, { passive: true });
const moveMoment = (direction) => {
  const first = momentCards.find((card) => !card.hidden);
  track.scrollBy({ left: direction * ((first?.offsetWidth || 300) + 14), behavior: "smooth" });
};
// Mouse/trackpad drag for desktop; native horizontal touch gestures remain available on mobile.
let dragStart = null;
let suppressMomentClick = false;
track.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "touch" || event.button !== 0) return;
  dragStart = { x: event.clientX, scroll: track.scrollLeft, moved: false };
  track.setPointerCapture?.(event.pointerId);
});
track.addEventListener("pointermove", (event) => {
  if (!dragStart) return;
  const delta = event.clientX - dragStart.x;
  if (Math.abs(delta) > 6) dragStart.moved = true;
  if (dragStart.moved) track.scrollLeft = dragStart.scroll - delta;
});
const stopDrag = () => {
  if (dragStart?.moved) {
    suppressMomentClick = true;
    setTimeout(() => { suppressMomentClick = false; }, 80);
  }
  dragStart = null;
};
track.addEventListener("pointerup", stopDrag);
track.addEventListener("pointercancel", stopDrag);
track.addEventListener("lostpointercapture", stopDrag);
track.addEventListener("click", (event) => {
  if (suppressMomentClick) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);
$("#carousel-prev").addEventListener("click", () => moveMoment(-1));
$("#carousel-next").addEventListener("click", () => moveMoment(1));
updateMomentRotation();

$("#moment-categories").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  const filter = button.dataset.filter;
  $$(".category-chip").forEach((chip) => chip.classList.toggle("is-active", chip === button));
  momentCards.forEach((card) => {
    card.hidden = filter !== "all" && card.dataset.category !== filter;
  });
  track.scrollTo({ left: 0, behavior: "smooth" });
  requestAnimationFrame(updateMomentRotation);
});

// Progressive photo mosaic: 12 photos per batch, with ImageKit breakpoints.
const grid = $("#photo-grid");
const loadMore = $("#load-more");
const total = $("#photo-total");
const batch = 12;
let displayed = 0;
let activePhoto = 0;
const viewer = $("#photo-viewer");
const viewerImage = $("#viewer-image");
const viewerBlur = $("#viewer-backdrop-image");
const viewerCount = $("#viewer-count");
const viewerCaption = $("#viewer-caption");
total.textContent = photos.length + " FOTOGRAFIAS";

const watchPhoto = (element) => {
  if (!("IntersectionObserver" in window) || reduceMotion) {
    element.classList.add("is-visible");
    return;
  }
  const observer = new IntersectionObserver((entries, current) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        current.unobserve(entry.target);
      }
    });
  }, { threshold: .08, rootMargin: "0px 0px 40px 0px" });
  observer.observe(element);
};
const openPhoto = (index) => {
  if (!photos.length) return;
  activePhoto = (index + photos.length) % photos.length;
  const photo = photos[activePhoto];
  const large = imageVariant(photo.src, 2000, 86);
  viewerImage.src = large;
  viewerImage.alt = photo.alt || "Fotografia da viagem Rota Carybé";
  viewerImage.referrerPolicy = "strict-origin-when-cross-origin";
  viewerImage.onerror = () => { viewerImage.onerror = null; viewerImage.src = photo.src; };
  viewerBlur.style.backgroundImage = 'url("' + large.replace(/["\\]/g, "") + '")';
  viewerCount.textContent = String(activePhoto + 1).padStart(2, "0") + " / " + String(photos.length).padStart(3, "0");
  viewerCaption.textContent = photo.caption || "ROTA CARYBÉ · SALVADOR, BAHIA";
  if (!viewer.open) viewer.showModal();
};
const renderBatch = () => {
  const end = Math.min(displayed + batch, photos.length);
  for (let index = displayed; index < end; index++) {
    const photo = photos[index];
    const figure = document.createElement("figure");
    figure.className = "gallery-photo";
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", "Abrir fotografia " + (index + 1));
    const image = document.createElement("img");
    image.alt = photo.alt || "Fotografia " + (index + 1) + " da Rota Carybé";
    image.loading = index < 2 ? "eager" : "lazy";
    image.decoding = "async";
    image.sizes = "(max-width:760px) 50vw, 50vw";
    image.srcset = [
      imageVariant(photo.src, 420, 70) + " 420w",
      imageVariant(photo.src, 720, 75) + " 720w",
      imageVariant(photo.src, 1100, 80) + " 1100w"
    ].join(", ");
    image.src = imageVariant(photo.src, 720, 75);
    image.referrerPolicy = "strict-origin-when-cross-origin";
    image.addEventListener("error", () => {
      if (image.dataset.originalFallback) return;
      image.dataset.originalFallback = "true";
      image.src = photo.src;
    }, { once: true });
    const indexLabel = document.createElement("span");
    indexLabel.className = "photo-index";
    indexLabel.textContent = String(index + 1).padStart(2, "0");
    button.append(image);
    button.addEventListener("click", () => openPhoto(index));
    figure.append(button, indexLabel);
    grid.append(figure);
    watchPhoto(figure);
  }
  displayed = end;
  loadMore.hidden = displayed >= photos.length;
};
if (photos.length) renderBatch();
else {
  total.textContent = "ACERVO INDISPONÍVEL";
  loadMore.hidden = true;
  const note = document.createElement("p");
  note.textContent = "Não foi possível carregar o catálogo de fotografias.";
  grid.append(note);
}
loadMore.addEventListener("click", renderBatch);

$("#viewer-close").addEventListener("click", () => viewer.close());
$("#viewer-prev").addEventListener("click", () => openPhoto(activePhoto - 1));
$("#viewer-next").addEventListener("click", () => openPhoto(activePhoto + 1));
viewer.addEventListener("click", (event) => {
  if (event.target === viewer) viewer.close();
});
let touchStartX = 0;
viewer.addEventListener("touchstart", (event) => { touchStartX = event.changedTouches[0]?.clientX || 0; }, { passive: true });
viewer.addEventListener("touchend", (event) => {
  const endX = event.changedTouches[0]?.clientX || 0;
  const delta = endX - touchStartX;
  if (Math.abs(delta) > 65) openPhoto(activePhoto + (delta < 0 ? 1 : -1));
}, { passive: true });
document.addEventListener("keydown", (event) => {
  if (!viewer.open) return;
  if (event.key === "ArrowLeft") openPhoto(activePhoto - 1);
  if (event.key === "ArrowRight") openPhoto(activePhoto + 1);
});

$("#share-button").addEventListener("click", async () => {
  const current = photos[activePhoto];
  const data = {
    title: "Rota Carybé",
    text: (current?.caption || "Rota Carybé · Salvador, Bahia") + " — fotografia " + (activePhoto + 1),
    url: location.href.split("#")[0]
  };
  try {
    if (navigator.share) await navigator.share(data);
    else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(data.url);
      $("#share-button").lastChild.textContent = " Link copiado";
    } else window.prompt("Copie o link da demonstração:", data.url);
  } catch (error) {
    if (error?.name !== "AbortError") {
      try { await navigator.clipboard?.writeText(data.url); } catch {}
    }
  }
});

// Vertical page progress: dots and current long marker stay aligned with the sections.
const progressLinks = $$(".section-progress a");
const progressTargets = progressLinks.map((link) => $(link.getAttribute("href"))).filter(Boolean);
if ("IntersectionObserver" in window) {
  const progressObserver = new IntersectionObserver((entries) => {
    const current = entries.filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!current) return;
    progressLinks.forEach((link) => {
      const active = link.hash === "#" + current.target.id;
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-42% 0px -48% 0px", threshold: [0, .1, .25, .5] });
  progressTargets.forEach((target) => progressObserver.observe(target));
}

// Video placeholders are honest and open a clear modal until media files are supplied.
const videoDialog = $("#video-dialog");
$$("[data-video-open]").forEach((button) => button.addEventListener("click", () => videoDialog.showModal()));
$$("[data-video-close]").forEach((button) => button.addEventListener("click", () => videoDialog.close()));
videoDialog.addEventListener("click", (event) => {
  if (event.target === videoDialog) videoDialog.close();
});
})();