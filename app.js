(() => {
  const photos = Array.isArray(window.ROTA_PHOTOS) ? window.ROTA_PHOTOS : [];
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  const status = document.getElementById("status");
  const dialog = document.getElementById("lightbox");
  const largeImage = document.getElementById("large-image");
  const caption = document.getElementById("photo-caption");
  const number = document.getElementById("photo-number");
  let active = 0, touchStart = 0;

  if (!photos.length) {
    count.textContent = "coleção indisponível";
    status.hidden = false;
    status.textContent = "Não foi possível carregar o catálogo de fotografias. Atualize a página em alguns instantes.";
    return;
  }

  count.textContent = String(photos.length).padStart(2, "0") + " FOTOGRAFIAS";
  photos.forEach((photo, index) => {
    const link = document.createElement("a");
    link.className = "photo-card";
    link.href = photo.src;
    link.setAttribute("aria-label", "Ampliar fotografia " + (index + 1));
    const figure = document.createElement("figure");
    const image = document.createElement("img");
    image.src = photo.src;
    image.alt = photo.alt || "Fotografia da viagem Rota Carybé";
    image.loading = index < 6 ? "eager" : "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
      image.alt = "Não foi possível carregar esta fotografia";
      link.classList.add("image-error");
    }, { once: true });
    const legend = document.createElement("figcaption");
    const left = document.createElement("span");
    left.textContent = "ROTA CARYBÉ";
    const right = document.createElement("span");
    right.textContent = String(index + 1).padStart(2, "0");
    legend.append(left, right);
    figure.append(image, legend);
    link.append(figure);
    link.addEventListener("click", event => { event.preventDefault(); openPhoto(index); });
    grid.append(link);
  });

  function openPhoto(index) {
    active = (index + photos.length) % photos.length;
    const photo = photos[active];
    largeImage.src = photo.src;
    largeImage.alt = photo.alt || "";
    caption.textContent = photo.caption || "Rota Carybé · Salvador, Bahia";
    number.textContent = String(active + 1).padStart(2, "0") + " / " + String(photos.length).padStart(2, "0");
    if (!dialog.open) dialog.showModal();
  }
  document.getElementById("close").addEventListener("click", () => dialog.close());
  document.getElementById("prev").addEventListener("click", () => openPhoto(active - 1));
  document.getElementById("next").addEventListener("click", () => openPhoto(active + 1));
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  document.addEventListener("keydown", event => {
    if (!dialog.open) return;
    if (event.key === "ArrowLeft") openPhoto(active - 1);
    if (event.key === "ArrowRight") openPhoto(active + 1);
  });
  dialog.addEventListener("touchstart", event => { touchStart = event.changedTouches[0].clientX; }, { passive: true });
  dialog.addEventListener("touchend", event => {
    const distance = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(distance) > 55) openPhoto(active + (distance < 0 ? 1 : -1));
  }, { passive: true });
})();