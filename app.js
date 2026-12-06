(() => {
  // Aceita somente fotografias locais do próprio acervo; descarta URLs externas
  // ou caminhos inesperados caso o catálogo seja alterado indevidamente.
  const photos = Array.isArray(window.ROTA_PHOTOS)
    ? window.ROTA_PHOTOS.filter((photo) => {
        if (!photo || typeof photo.src !== "string") return false;
        try {
          const url = new URL(photo.src, window.location.href);
          return (
            (url.origin === window.location.origin
              && url.pathname.startsWith("/Rota-Caryb-/assets/photos/"))
            || (url.origin === "https://ik.imagekit.io"
              && (
                url.pathname.startsWith("/n9kagb4pl/Rota%20Caryb%C3%A9/")
                || url.pathname.startsWith("/n9kagb4pl/Rota-Carybe-Otimizadas/")
              ))
          ) && /\.(?:jpe?g|png|webp)$/i.test(url.pathname);
        } catch {
          return false;
        }
      })
    : [];
  const grid = document.getElementById("grid");
  const status = document.getElementById("status");
  const moreButton = document.getElementById("load-more");
  const moreLabel = document.getElementById("load-more-label");
  const dialog = document.getElementById("lightbox");
  const largeImage = document.getElementById("large-image");
  const INITIAL = 18;
  const BATCH = 15;
  let shown = 0;
  let active = 0;
  let touchStart = null;
  let openingAnimation = null;

  if (!photos.length) {
    status.hidden = false;
    status.textContent = "Não foi possível carregar as fotografias. Atualize a página em alguns instantes.";
    moreButton.hidden = true;
    return;
  }

  const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      }), { threshold: 0.08, rootMargin: "0px 0px 55px 0px" })
    : null;

  function addPhoto(photo, index) {
    const card = document.createElement("article");
    card.className = "photo-card reveal-card";
    card.style.setProperty("--reveal-delay", Math.min(index % BATCH, 8) * 35 + "ms");
    const open = document.createElement("button");
    open.type = "button";
    open.className = "photo-open";
    open.setAttribute("aria-label", "Ampliar fotografia " + (index + 1));
    const figure = document.createElement("figure");
    const image = document.createElement("img");
    image.referrerPolicy = "strict-origin-when-cross-origin";
    image.alt = photo.alt || "Fotografia da viagem Rota Carybé";
    image.loading = index < 3 ? "eager" : "lazy";
    if (index === 0) image.fetchPriority = "high";
    image.decoding = "async";
    image.src = photo.src;
    image.draggable = false;
    image.addEventListener("error", () => {
      // Segunda tentativa sem o parâmetro de versão gerado pelo ImageKit.
      // Evita falhas causadas por URL antiga em cache ou metadado de atualização.
      if (!image.dataset.retryWithoutUpdatedAt) {
        image.dataset.retryWithoutUpdatedAt = "1";
        try {
          const retryUrl = new URL(photo.src);
          retryUrl.searchParams.delete("updatedAt");
          if (retryUrl.href !== image.src) {
            image.src = retryUrl.href;
            return;
          }
        } catch {}
      }
      card.classList.add("image-error");
    });
    figure.append(image);
    open.append(figure);
    open.addEventListener("click", () => openPhoto(index, image));
    card.append(open);
    grid.append(card);
    if (revealObserver) revealObserver.observe(card);
    else card.classList.add("is-visible");
  }

  function renderMore(amount) {
    const end = Math.min(shown + amount, photos.length);
    for (let i = shown; i < end; i++) addPhoto(photos[i], i);
    shown = end;
    const remaining = photos.length - shown;
    moreButton.hidden = remaining <= 0;
    if (moreLabel && remaining > 0) moreLabel.textContent = "Mostrar mais fotografias";
  }

  moreButton.addEventListener("click", () => {
    if (moreButton.disabled) return;
    moreButton.disabled = true;
    moreButton.classList.add("is-loading");
    if (moreLabel) moreLabel.textContent = "Carregando fotografias...";
    window.setTimeout(() => {
      renderMore(BATCH);
      moreButton.disabled = false;
      moreButton.classList.remove("is-loading");
    }, 420);
  });

  function targetRect(image) {
    const ratio = (image.naturalWidth || 4) / (image.naturalHeight || 3);
    const maxWidth = Math.max(180, window.innerWidth - (window.innerWidth <= 760 ? 104 : 190));
    const maxHeight = Math.max(180, window.innerHeight - 112);
    let width = maxWidth;
    let height = width / ratio;
    if (height > maxHeight) { height = maxHeight; width = height * ratio; }
    return { left:(window.innerWidth-width)/2, top:(window.innerHeight-height)/2, width, height };
  }

  function animateFromTile(sourceImage) {
    const start = sourceImage.getBoundingClientRect();
    const finish = targetRect(sourceImage);
    const clone = sourceImage.cloneNode();
    Object.assign(clone.style, {
      position:"fixed", zIndex:"1001", left:start.left+"px", top:start.top+"px",
      width:start.width+"px", height:start.height+"px", objectFit:"contain",
      margin:"0", pointerEvents:"none", userSelect:"none", borderRadius:"3px"
    });
    document.body.append(clone);
    openingAnimation = clone.animate([
      { left:start.left+"px", top:start.top+"px", width:start.width+"px", height:start.height+"px", opacity:1 },
      { left:finish.left+"px", top:finish.top+"px", width:finish.width+"px", height:finish.height+"px", opacity:1 }
    ], { duration:430, easing:"cubic-bezier(.2,.75,.25,1)" });
    openingAnimation.onfinish = () => { clone.remove(); openingAnimation = null; };
    openingAnimation.oncancel = () => clone.remove();
  }

  function openPhoto(index, sourceImage) {
    active = (index + photos.length) % photos.length;
    const photo = photos[active];
    largeImage.classList.remove("photo-changing");
    largeImage.referrerPolicy = "strict-origin-when-cross-origin";
    largeImage.src = photo.src;
    largeImage.alt = photo.alt || "Fotografia da viagem Rota Carybé";
    if (!dialog.open) {
      dialog.showModal();
      if (sourceImage && sourceImage.complete) animateFromTile(sourceImage);
    } else {
      void largeImage.offsetWidth;
      largeImage.classList.add("photo-changing");
    }
  }

  function changePhoto(direction) { openPhoto(active + direction); }
  function closePhoto() {
    if (openingAnimation) openingAnimation.cancel();
    if (dialog.open) dialog.close();
  }
  document.getElementById("close").addEventListener("click", closePhoto);
  document.getElementById("prev").addEventListener("click", () => changePhoto(-1));
  document.getElementById("next").addEventListener("click", () => changePhoto(1));
  largeImage.addEventListener("click", closePhoto);
  dialog.addEventListener("click", event => { if (event.target === dialog) closePhoto(); });
  document.addEventListener("keydown", event => {
    if (!dialog.open) return;
    if (event.key === "ArrowLeft") changePhoto(-1);
    if (event.key === "ArrowRight") changePhoto(1);
  });
  dialog.addEventListener("touchstart", event => { touchStart = event.changedTouches[0].clientX; }, { passive:true });
  dialog.addEventListener("touchend", event => {
    if (touchStart === null) return;
    const distance = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(distance) > 55) changePhoto(distance < 0 ? 1 : -1);
    touchStart = null;
  }, { passive:true });

  document.addEventListener("contextmenu", event => {
    if (event.target.closest(".photo-card, .lightbox-figure")) event.preventDefault();
  });
  document.addEventListener("dragstart", event => {
    if (event.target.matches("img")) event.preventDefault();
  });
  document.addEventListener("selectstart", event => {
    if (event.target.closest(".photo-card, .lightbox-figure")) event.preventDefault();
  });

  renderMore(INITIAL);
})();