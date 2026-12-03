(() => {
  const photos = Array.isArray(window.ROTA_PHOTOS) ? window.ROTA_PHOTOS : [];
  const progressBar = document.getElementById("scroll-progress");
  let progressTicking = false;
  function updateScrollProgress() {
    if (!progressBar) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    progressBar.style.setProperty("--scroll-progress", progress);
    progressTicking = false;
  }
  window.addEventListener("scroll", () => {
    if (!progressTicking) { window.requestAnimationFrame(updateScrollProgress); progressTicking = true; }
  }, { passive: true });
  window.addEventListener("resize", updateScrollProgress, { passive: true });
  updateScrollProgress();
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  const status = document.getElementById("status");
  const moreButton = document.getElementById("load-more");
  const moreLabel = document.getElementById("load-more-label");
  const dialog = document.getElementById("lightbox");
  const largeImage = document.getElementById("large-image");
  const caption = document.getElementById("photo-caption");
  const number = document.getElementById("photo-number");
  const INITIAL = 30;
  const BATCH = 15;
  let shown = 0;
  let active = 0;
  let touchStart = 0;
  let openingAnimation = null;

  if (!photos.length) {
    count.textContent = "coleção indisponível";
    status.hidden = false;
    status.textContent = "Não foi possível carregar o catálogo de fotografias. Atualize a página em alguns instantes.";
    if (moreButton) moreButton.hidden = true;
    return;
  }

  count.textContent = String(photos.length).padStart(2, "0") + " FOTOGRAFIAS";

  function downloadPhoto(photo, button) {
    if (button.classList.contains("is-downloading")) return;
    button.classList.add("is-downloading");
    button.disabled = true;
    const label = button.querySelector(".download-label");
    if (label) label.textContent = "Preparando";
    const link = document.createElement("a");
    link.href = photo.src;
    const filename = photo.src.split("/").pop() || "rota-carybe.jpg";
    link.download = filename;
    document.body.append(link);
    window.setTimeout(() => {
      link.click();
      link.remove();
      if (label) label.textContent = "Foto salva!";
      button.classList.add("is-done");
      window.setTimeout(() => {
        button.classList.remove("is-downloading", "is-done");
        button.disabled = false;
        if (label) label.textContent = "Baixar foto";
      }, 1800);
    }, 1050);
  }

  function addPhoto(photo, index) {
    const card = document.createElement("article");
    card.className = "photo-card reveal-card";
    card.style.setProperty("--reveal-delay", Math.min(index % BATCH, 8) * 45 + "ms");

    const open = document.createElement("button");
    open.type = "button";
    open.className = "photo-open";
    open.setAttribute("aria-label", "Ampliar fotografia " + (index + 1));
    const figure = document.createElement("figure");
    const image = document.createElement("img");
    image.src = photo.src;
    image.alt = photo.alt || "Fotografia da viagem Rota Carybé";
    image.loading = index < 6 ? "eager" : "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
      card.classList.add("image-error");
      image.alt = "Não foi possível carregar esta fotografia";
    }, { once: true });
    const legend = document.createElement("figcaption");
    const left = document.createElement("span");
    left.textContent = "ROTA CARYBÉ";
    const right = document.createElement("span");
    right.textContent = String(index + 1).padStart(2, "0");
    legend.append(left, right);
    figure.append(image, legend);
    open.append(figure);
    open.addEventListener("click", () => openPhoto(index, image));

    const download = document.createElement("button");
    download.type = "button";
    download.className = "download-button";
    download.setAttribute("aria-label", "Baixar fotografia " + (index + 1));
    download.innerHTML = '<span class="download-drone" aria-hidden="true"><svg viewBox="0 0 40 32"><path d="M13 12h14l-2 6H15zM5 7h8m14 0h8M8 5l-3 4 3 4m24-8 3 4-3 4M17 18l-2 9m10-9 2 9M15 27h12"/></svg></span><span class="download-label">Baixar foto</span><span class="download-check" aria-hidden="true">✓</span>';
    download.addEventListener("click", () => downloadPhoto(photo, download));
    card.append(open, download);
    grid.append(card);
    revealObserver ? revealObserver.observe(card) : card.classList.add("is-visible");
  }

  const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(entries => entries.forEach(entry => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      }), { threshold: 0.08, rootMargin: "0px 0px 60px 0px" })
    : null;

  function renderMore(amount) {
    const end = Math.min(shown + amount, photos.length);
    for (let i = shown; i < end; i++) addPhoto(photos[i], i);
    shown = end;
    if (moreButton) {
      const remaining = photos.length - shown;
      moreButton.hidden = remaining <= 0;
      if (moreLabel) moreLabel.textContent = remaining > 0
        ? "Mostrar mais fotografias (" + remaining + ")"
        : "Todas as fotografias exibidas";
    }
  }

  if (moreButton) moreButton.addEventListener("click", () => {
    if (moreButton.classList.contains("is-loading")) return;
    moreButton.classList.add("is-loading");
    moreButton.disabled = true;
    if (moreLabel) moreLabel.textContent = "Revelando memórias...";
    window.setTimeout(() => {
      renderMore(BATCH);
      moreButton.classList.remove("is-loading");
      moreButton.disabled = false;
      if (shown >= photos.length && moreLabel) moreLabel.textContent = "Você viu todas as fotografias";
    }, 650);
  });

  function targetRect(image) {
    const ratio = (image.naturalWidth || 4) / (image.naturalHeight || 3);
    const maxWidth = window.innerWidth * 0.84;
    const maxHeight = window.innerHeight * 0.78;
    let width = maxWidth;
    let height = width / ratio;
    if (height > maxHeight) { height = maxHeight; width = height * ratio; }
    return { left:(window.innerWidth-width)/2, top:(window.innerHeight-height)/2, width, height };
  }

  function openPhoto(index, sourceImage) {
    active = (index + photos.length) % photos.length;
    const photo = photos[active];
    largeImage.src = photo.src;
    largeImage.alt = photo.alt || "";
    caption.textContent = photo.caption || "Rota Carybé · Salvador, Bahia";
    number.textContent = String(active + 1).padStart(2, "0") + " / " + String(photos.length).padStart(2, "0");
    if (!dialog.open) {
      dialog.showModal();
      if (sourceImage && sourceImage.complete) animateFromTile(sourceImage);
    }
  }

  function animateFromTile(sourceImage) {
    const start = sourceImage.getBoundingClientRect();
    const finish = targetRect(sourceImage);
    const clone = sourceImage.cloneNode();
    Object.assign(clone.style, { position:"fixed", zIndex:"1001", left:start.left+"px", top:start.top+"px", width:start.width+"px", height:start.height+"px", objectFit:"cover", margin:"0", pointerEvents:"none" });
    document.body.append(clone);
    largeImage.classList.add("is-transitioning");
    openingAnimation = clone.animate([
      { left:start.left+"px", top:start.top+"px", width:start.width+"px", height:start.height+"px", borderRadius:"8px" },
      { left:finish.left+"px", top:finish.top+"px", width:finish.width+"px", height:finish.height+"px", borderRadius:"3px" }
    ], { duration:460, easing:"cubic-bezier(.2,.75,.25,1)", fill:"forwards" });
    openingAnimation.onfinish = () => { clone.remove(); largeImage.classList.remove("is-transitioning"); openingAnimation = null; };
  }

  function changePhoto(direction) { openPhoto(active + direction); }
  function closePhoto() { if (openingAnimation) openingAnimation.cancel(); dialog.close(); }
  document.getElementById("close").addEventListener("click", closePhoto);
  document.getElementById("prev").addEventListener("click", () => changePhoto(-1));
  document.getElementById("next").addEventListener("click", () => changePhoto(1));
  largeImage.addEventListener("click", closePhoto);
  dialog.addEventListener("click", event => { if (event.target === dialog) closePhoto(); });
  document.addEventListener("keydown", event => {
    if (!dialog.open) return;
    if (event.key === "ArrowLeft") changePhoto(-1);
    if (event.key === "ArrowRight") changePhoto(1);
    if (event.key === "Escape") closePhoto();
  });
  dialog.addEventListener("touchstart", event => { touchStart = event.changedTouches[0].clientX; }, { passive:true });
  dialog.addEventListener("touchend", event => {
    const distance = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(distance) > 55) changePhoto(distance < 0 ? 1 : -1);
  }, { passive:true });

  renderMore(INITIAL);
})();