(() => {
  "use strict";

  const allowedPhoto = (photo) => {
    if (!photo || typeof photo.src !== "string") return false;
    try {
      const url = new URL(photo.src, window.location.href);
      return (
        (url.origin === window.location.origin &&
          url.pathname.startsWith("/Rota-Caryb-/assets/photos/")) ||
        (url.origin === "https://ik.imagekit.io" &&
          (url.pathname.startsWith("/n9kagb4pl/Rota%20Caryb%C3%A9/") ||
            url.pathname.startsWith("/n9kagb4pl/Rota-Carybe-Otimizadas/")))
      ) && /\.(?:jpe?g|png|webp)$/i.test(url.pathname);
    } catch {
      return false;
    }
  };

  const photos = Array.isArray(window.ROTA_PHOTOS)
    ? window.ROTA_PHOTOS.filter(allowedPhoto)
    : [];

  const grid = document.getElementById("grid");
  const status = document.getElementById("status");
  const moreButton = document.getElementById("load-more");
  const moreLabel = document.getElementById("load-more-label");
  const dialog = document.getElementById("lightbox");
  const largeImage = document.getElementById("large-image");
  const photoCaption = document.getElementById("photo-caption");
  const photoCount = document.getElementById("photo-count");
  const shareButton = document.getElementById("share");
  const collage = document.getElementById("story-collage");

  const INITIAL_BATCH = 18;
  const NEXT_BATCH = 15;
  let shown = 0;
  let activeIndex = 0;
  let touchStartX = null;
  let scrollFrame = 0;

  function imageKitVariant(source, width, quality) {
    const url = new URL(source, window.location.href);
    if (url.origin !== "https://ik.imagekit.io" || !url.pathname.startsWith("/n9kagb4pl/")) {
      return source;
    }
    url.pathname = url.pathname.replace(
      /^\/n9kagb4pl\//,
      "/n9kagb4pl/tr:w-" + width + ",q-" + quality + ",f-auto/"
    );
    return url.href;
  }

  function addImageFallback(image, source, card) {
    image.addEventListener("error", () => {
      if (!image.dataset.originalRetry) {
        image.dataset.originalRetry = "1";
        try {
          const retryUrl = new URL(source);
          retryUrl.searchParams.delete("updatedAt");
          if (retryUrl.href !== image.src) {
            image.srcset = "";
            image.src = retryUrl.href;
            return;
          }
        } catch {}
      }
      card.classList.add("image-error");
      image.remove();
    }, { once: false });
  }

  const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: "0px 0px 70px 0px" })
    : null;

  function makeResponsiveImage(photo, index, sizes) {
    const image = document.createElement("img");
    image.alt = photo.alt || "Fotografia da viagem Rota Carybé";
    image.referrerPolicy = "strict-origin-when-cross-origin";
    image.loading = index < 3 ? "eager" : "lazy";
    image.fetchPriority = index === 0 ? "high" : "auto";
    image.decoding = "async";
    image.draggable = false;
    image.sizes = sizes;
    image.srcset = [
      imageKitVariant(photo.src, 420, 72) + " 420w",
      imageKitVariant(photo.src, 760, 76) + " 760w",
      imageKitVariant(photo.src, 1200, 80) + " 1200w"
    ].join(", ");
    image.src = imageKitVariant(photo.src, index < 3 ? 760 : 600, 76);
    return image;
  }

  function addPhoto(photo, index) {
    const card = document.createElement("article");
    card.className = "photo-card";
    card.style.setProperty("--reveal-delay", Math.min(index % NEXT_BATCH, 7) * 28 + "ms");

    const open = document.createElement("button");
    open.type = "button";
    open.className = "photo-open";
    open.setAttribute("aria-label", "Abrir fotografia " + (index + 1) + " de " + photos.length);

    const figure = document.createElement("figure");
    const image = makeResponsiveImage(photo, index, "(max-width: 640px) 50vw, 25vw");
    addImageFallback(image, photo.src, card);

    figure.append(image);
    open.append(figure);
    open.addEventListener("click", () => openPhoto(index));
    card.append(open);
    grid.append(card);

    if (revealObserver) revealObserver.observe(card);
    else card.classList.add("is-visible");
  }

  function renderMore(amount) {
    const end = Math.min(shown + amount, photos.length);
    for (let i = shown; i < end; i += 1) addPhoto(photos[i], i);
    shown = end;

    const remaining = photos.length - shown;
    moreButton.hidden = remaining <= 0;
    if (moreLabel && remaining > 0) {
      moreLabel.textContent = "Mostrar mais fotografias";
    }
  }

  function setImage(index) {
    activeIndex = (index + photos.length) % photos.length;
    const photo = photos[activeIndex];

    largeImage.classList.remove("photo-changing");
    largeImage.referrerPolicy = "strict-origin-when-cross-origin";
    largeImage.src = imageKitVariant(photo.src, 2200, 86);
    largeImage.alt = photo.alt || "Fotografia da viagem Rota Carybé";
    photoCaption.textContent = photo.caption || "Rota Carybé · Salvador, Bahia";
    photoCount.textContent = String(activeIndex + 1).padStart(2, "0") + " / " + String(photos.length).padStart(2, "0");

    void largeImage.offsetWidth;
    largeImage.classList.add("photo-changing");
  }

  function openPhoto(index) {
    if (!photos.length) return;
    setImage(index);
    if (!dialog.open) dialog.showModal();
  }

  function closePhoto() {
    if (dialog.open) dialog.close();
  }

  function changePhoto(direction) {
    setImage(activeIndex + direction);
  }

  async function shareCurrentPhoto() {
    const photo = photos[activeIndex];
    if (!photo) return;

    const shareData = {
      title: "Rota Carybé",
      text: "Um registro da viagem Rota Carybé.",
      url: photo.src
    };

    try {
      if (navigator.share && navigator.canShare?.(shareData) !== false) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(photo.src);
        photoCaption.textContent = "Link da fotografia copiado.";
      } else {
        photoCaption.textContent = "Compartilhamento não disponível neste navegador.";
      }
    } catch (error) {
      if (error && error.name !== "AbortError") {
        photoCaption.textContent = "Não foi possível compartilhar esta fotografia.";
      }
    }
  }

  function addStoryCollage() {
    if (!collage || !photos.length) return;

    const picks = [4, 13, 27, 46, 72].map((n) => photos[Math.min(n, photos.length - 1)]);
    picks.forEach((photo, index) => {
      const figure = document.createElement("figure");
      figure.className = "collage-piece";
      figure.style.setProperty("--piece-index", index);
      const image = makeResponsiveImage(photo, index + 1, "(max-width: 640px) 35vw, 20vw");
      image.alt = "Registro da viagem Rota Carybé";
      image.loading = "lazy";
      image.fetchPriority = "low";
      addImageFallback(image, photo.src, figure);
      figure.append(image);
      collage.append(figure);
      if (revealObserver) revealObserver.observe(figure);
      else figure.classList.add("is-visible");
    });
  }

  function updateCollageMotion() {
    if (!collage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = collage.getBoundingClientRect();
    const viewport = window.innerHeight || 1;
    if (rect.bottom < -100 || rect.top > viewport + 100) return;

    const centerOffset = (rect.top + rect.height / 2 - viewport / 2) / viewport;
    collage.querySelectorAll(".collage-piece").forEach((piece, index) => {
      const speed = (index % 2 === 0 ? 1 : -1) * (5 + index * 1.6);
      piece.style.setProperty("--collage-shift", (centerOffset * speed).toFixed(2) + "px");
    });
  }

  function onScroll() {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      updateCollageMotion();
      scrollFrame = 0;
    });
  }

  if (!grid || !moreButton || !dialog || !largeImage) return;

  if (!photos.length) {
    status.hidden = false;
    status.textContent = "Não foi possível carregar as fotografias. Atualize a página em alguns instantes.";
    moreButton.hidden = true;
    return;
  }

  moreButton.addEventListener("click", () => {
    if (moreButton.disabled || shown >= photos.length) return;
    moreButton.disabled = true;
    moreButton.classList.add("is-loading");
    if (moreLabel) moreLabel.textContent = "Carregando fotografias...";
    window.setTimeout(() => {
      renderMore(NEXT_BATCH);
      moreButton.disabled = false;
      moreButton.classList.remove("is-loading");
    }, 180);
  });

  document.getElementById("close")?.addEventListener("click", closePhoto);
  document.getElementById("prev")?.addEventListener("click", () => changePhoto(-1));
  document.getElementById("next")?.addEventListener("click", () => changePhoto(1));
  shareButton?.addEventListener("click", shareCurrentPhoto);

  largeImage.addEventListener("click", closePhoto);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closePhoto();
  });
  dialog.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0]?.clientX ?? null;
  }, { passive: true });
  dialog.addEventListener("touchend", (event) => {
    if (touchStartX === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX;
    const distance = endX - touchStartX;
    if (Math.abs(distance) > 55) changePhoto(distance < 0 ? 1 : -1);
    touchStartX = null;
  }, { passive: true });

  document.addEventListener("keydown", (event) => {
    if (!dialog.open) return;
    if (event.key === "ArrowLeft") changePhoto(-1);
    if (event.key === "ArrowRight") changePhoto(1);
  });

  document.addEventListener("contextmenu", (event) => {
    if (event.target.closest(".photo-card, .lightbox-figure, .collage-piece")) {
      event.preventDefault();
    }
  });
  document.addEventListener("dragstart", (event) => {
    if (event.target.matches("img")) event.preventDefault();
  });

  addStoryCollage();
  renderMore(INITIAL_BATCH);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateCollageMotion();
})();