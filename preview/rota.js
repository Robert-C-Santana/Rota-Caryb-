(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const rawPhotos = Array.isArray(window.ROTA_PHOTOS) ? window.ROTA_PHOTOS : [];

  // O catálogo é validado antes de qualquer URL ser usada no DOM.
  const photos = rawPhotos.filter((photo) => {
    if (!photo || typeof photo.src !== "string") return false;
    try {
      const url = new URL(photo.src, window.location.href);
      const allowedPath =
        url.pathname.startsWith("/n9kagb4pl/Rota%20Caryb%C3%A9/") ||
        url.pathname.startsWith("/n9kagb4pl/Rota-Carybe-Otimizadas/");
      return url.protocol === "https:" &&
        url.hostname === "ik.imagekit.io" &&
        allowedPath &&
        /\.(?:jpe?g|png|webp)$/i.test(url.pathname);
    } catch {
      return false;
    }
  });

  const imageKitVariant = (source, width, quality) => {
    try {
      const url = new URL(source);
      if (url.hostname !== "ik.imagekit.io" || !url.pathname.startsWith("/n9kagb4pl/")) return source;
      url.pathname = url.pathname.replace(/^\/n9kagb4pl\//, "/n9kagb4pl/tr:w-" + width + ",q-" + quality + ",f-auto/");
      return url.href;
    } catch {
      return source;
    }
  };

  const photoAt = (index) => photos.length ? photos[((index % photos.length) + photos.length) % photos.length] : null;
  const setImage = (image, photo, width = 900, quality = 78) => {
    if (!image || !photo) return;
    image.loading = "lazy";
    image.decoding = "async";
    image.referrerPolicy = "strict-origin-when-cross-origin";
    image.src = imageKitVariant(photo.src, width, quality);
    image.alt = photo.alt || "Fotografia da viagem Rota Carybé";
    image.addEventListener("error", () => {
      if (image.dataset.fallbackUsed === "1") return;
      image.dataset.fallbackUsed = "1";
      image.src = photo.src;
    }, { once: true });
  };

  // Cabeçalho: logotipo/Menu no início; controles circulares durante a rolagem.
  const header = $("#site-header");
  const homeButton = $("#home-orbit");
  const menuButton = $("#menu-trigger");
  const menuPanel = $("#menu-panel");
  let menuOpen = false;

  const setMenu = (open) => {
    menuOpen = Boolean(open);
    header.classList.toggle("menu-is-open", menuOpen);
    menuPanel.classList.toggle("is-open", menuOpen);
    menuButton.setAttribute("aria-expanded", String(menuOpen));
    menuPanel.setAttribute("aria-hidden", String(!menuOpen));
    menuPanel.inert = !menuOpen;
    document.body.classList.toggle("menu-open", menuOpen);
  };

  menuButton.addEventListener("click", () => setMenu(!menuOpen));
  menuPanel.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("click", (event) => {
    if (menuOpen && !menuPanel.contains(event.target) && !header.contains(event.target)) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOpen) {
      setMenu(false);
      menuButton.focus();
    }
  });
  homeButton.addEventListener("click", () => {
    setMenu(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const updateHeader = () => {
    const threshold = Math.max(180, window.innerHeight * 0.55);
    const scrolled = window.scrollY > threshold;
    header.classList.toggle("is-scrolled", scrolled);
    if (scrolled && menuOpen) setMenu(false);
  };
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("resize", updateHeader, { passive: true });
  updateHeader();

  // Troca entre paletas completas sem alterar o banner de abertura.
  const palettes = ["solar", "ocean", "tropical", "night"];
  const paletteNames = { solar: "Solar", ocean: "Oceano", tropical: "Tropical", night: "Noturna" };
  const themeButton = $("#theme-trigger");
  let paletteIndex = Math.max(0, palettes.indexOf(document.body.dataset.theme || "solar"));
  const updatePalette = () => {
    const name = palettes[paletteIndex];
    document.body.dataset.theme = name;
    themeButton.setAttribute("aria-label", "Paleta atual: " + paletteNames[name] + ". Toque para mudar");
    themeButton.title = "Paleta " + paletteNames[name] + " — mudar";
    const themeColor = name === "solar" ? "#f5c943" : name === "ocean" ? "#b7d8dc" : name === "tropical" ? "#bfe4c8" : "#282622";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = themeColor;
  };
  themeButton.addEventListener("click", () => {
    paletteIndex = (paletteIndex + 1) % palettes.length;
    updatePalette();
  });
  updatePalette();

  // Elementos decorativos carregam apenas fotografias reais do catálogo.
  $$("[data-photo-index]").forEach((image) => {
    const photo = photoAt(Number(image.dataset.photoIndex));
    setImage(image, photo, 850, 77);
  });

  // Animações de entrada leves e desativadas quando o sistema pede menos movimento.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealElements = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px 45px 0px" });
    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  }

  // Carrossel: rolagem horizontal por toque, mouse, teclado ou setas.
  const track = $("#moment-track");
  const progress = $("#carousel-progress");
  const updateCarousel = () => {
    const max = Math.max(1, track.scrollWidth - track.clientWidth);
    const ratio = Math.min(1, track.scrollLeft / max);
    progress.style.width = (25 + ratio * 75) + "%";
    const center = track.scrollLeft + track.clientWidth / 2;
    $$(".moment-card", track).forEach((card) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const relative = (cardCenter - center) / Math.max(1, track.clientWidth);
      card.style.setProperty("--turn", Math.max(-9, Math.min(9, relative * -13)) + "deg");
    });
  };
  const scrollCarousel = (direction) => {
    const card = $(".moment-card", track);
    track.scrollBy({ left: direction * (card ? card.offsetWidth + 18 : 280), behavior: "smooth" });
  };
  $("#carousel-prev").addEventListener("click", () => scrollCarousel(-1));
  $("#carousel-next").addEventListener("click", () => scrollCarousel(1));
  track.addEventListener("scroll", updateCarousel, { passive: true });
  window.addEventListener("resize", updateCarousel, { passive: true });
  updateCarousel();

  // Galeria progressiva: inicia com 12 imagens e adiciona novos lotes sob demanda.
  const grid = $("#photo-grid");
  const loadMore = $("#load-more");
  const total = $("#photo-total");
  const batchSize = 12;
  let shown = 0;
  let activePhoto = 0;
  const viewer = $("#photo-viewer");
  const viewerImage = $("#viewer-image");
  const viewerCount = $("#viewer-count");
  const viewerCaption = $("#viewer-caption");

  total.textContent = photos.length + " FOTOGRAFIAS";
  const revealCard = (card) => {
    if (!("IntersectionObserver" in window) || reduceMotion) {
      card.classList.add("is-visible");
      return;
    }
    const observer = new IntersectionObserver((entries, current) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          current.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px 45px 0px" });
    observer.observe(card);
  };

  const openPhoto = (index) => {
    if (!photos.length) return;
    activePhoto = ((index % photos.length) + photos.length) % photos.length;
    const photo = photos[activePhoto];
    viewerImage.src = imageKitVariant(photo.src, 2000, 84);
    viewerImage.alt = photo.alt || "Fotografia da viagem Rota Carybé";
    viewerImage.referrerPolicy = "strict-origin-when-cross-origin";
    viewerImage.onerror = () => { viewerImage.onerror = null; viewerImage.src = photo.src; };
    viewerCount.textContent = (activePhoto + 1) + " / " + photos.length;
    viewerCaption.textContent = photo.caption || "Rota Carybé · Salvador, Bahia";
    if (!viewer.open) viewer.showModal();
  };
  const renderBatch = () => {
    const end = Math.min(shown + batchSize, photos.length);
    for (let index = shown; index < end; index += 1) {
      const photo = photos[index];
      const card = document.createElement("article");
      card.className = "photo-card";
      const button = document.createElement("button");
      button.type = "button";
      button.className = "photo-open";
      button.setAttribute("aria-label", "Ampliar fotografia " + (index + 1));
      const image = document.createElement("img");
      image.alt = photo.alt || "Fotografia " + (index + 1) + " da viagem Rota Carybé";
      image.loading = index < 2 ? "eager" : "lazy";
      image.fetchPriority = index === 0 ? "high" : "low";
      image.decoding = "async";
      image.sizes = "(max-width: 760px) 50vw, 33vw";
      image.srcset = [
        imageKitVariant(photo.src, 420, 70) + " 420w",
        imageKitVariant(photo.src, 720, 75) + " 720w",
        imageKitVariant(photo.src, 1100, 78) + " 1100w"
      ].join(", ");
      image.src = imageKitVariant(photo.src, 720, 75);
      image.referrerPolicy = "strict-origin-when-cross-origin";
      image.addEventListener("error", () => {
        if (image.dataset.fallbackUsed === "1") return;
        image.dataset.fallbackUsed = "1";
        image.src = photo.src;
      }, { once: true });
      const number = document.createElement("span");
      number.className = "photo-index";
      number.textContent = String(index + 1).padStart(2, "0");
      button.append(image);
      button.addEventListener("click", () => openPhoto(index));
      card.append(button, number);
      grid.append(card);
      revealCard(card);
    }
    shown = end;
    loadMore.hidden = shown >= photos.length;
    if (!photos.length) {
      const message = document.createElement("p");
      message.textContent = "As fotografias não foram carregadas. Atualize a página para tentar novamente.";
      grid.append(message);
    }
  };
  loadMore.addEventListener("click", renderBatch);
  if (photos.length) renderBatch();
  else {
    total.textContent = "ACERVO INDISPONÍVEL";
    loadMore.hidden = true;
    renderBatch();
  }

  $("#viewer-close").addEventListener("click", () => viewer.close());
  $("#viewer-prev").addEventListener("click", () => openPhoto(activePhoto - 1));
  $("#viewer-next").addEventListener("click", () => openPhoto(activePhoto + 1));
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
  document.addEventListener("keydown", (event) => {
    if (!viewer.open) return;
    if (event.key === "ArrowLeft") openPhoto(activePhoto - 1);
    if (event.key === "ArrowRight") openPhoto(activePhoto + 1);
  });

  $("#share-button").addEventListener("click", async () => {
    const photo = photos[activePhoto];
    const shareData = {
      title: "Rota Carybé",
      text: (photo?.caption || "Uma fotografia da Rota Carybé") + " — Salvador, Bahia",
      url: window.location.href.split("#")[0]
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareData.url);
        $("#share-button").lastChild.textContent = " Link copiado";
      } else {
        window.prompt("Copie o link da demonstração:", shareData.url);
      }
    } catch (error) {
      if (error?.name !== "AbortError" && navigator.clipboard?.writeText) {
        try { await navigator.clipboard.writeText(shareData.url); } catch {}
      }
    }
  });

  // Progresso por seção: cada ponto funciona como atalho e indica a área ativa.
  const dotLinks = $$(".section-dots a");
  const sections = dotLinks.map((link) => $(link.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      dotLinks.forEach((link) => {
        const active = link.getAttribute("href") === "#" + visible.target.id;
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-35% 0px -48% 0px", threshold: [0, .1, .3, .6] });
    sections.forEach((section) => sectionObserver.observe(section));
  }

  // Enquanto não houver arquivos de vídeo reais, os cards explicam o estado do conteúdo.
  const videoDialog = $("#video-dialog");
  $$(".video-poster").forEach((poster) => {
    poster.tabIndex = 0;
    poster.setAttribute("role", "button");
    poster.setAttribute("aria-label", "Informações sobre os vídeos da viagem");
    const showNotice = () => videoDialog.showModal();
    poster.addEventListener("click", showNotice);
    poster.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showNotice();
      }
    });
  });
  $$("[data-close-video]").forEach((button) => button.addEventListener("click", () => videoDialog.close()));
  videoDialog.addEventListener("click", (event) => {
    if (event.target === videoDialog) videoDialog.close();
  });
})();