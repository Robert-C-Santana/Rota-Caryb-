(() => {
  const photos = Array.isArray(window.ROTA_PHOTOS) ? window.ROTA_PHOTOS : [];
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  const status = document.getElementById("status");
  const dialog = document.getElementById("lightbox");
  const largeImage = document.getElementById("large-image");
  const caption = document.getElementById("photo-caption");
  const number = document.getElementById("photo-number");
  let active = 0;
  let touchStart = 0;
  let openingAnimation = null;

  if (!photos.length) {
    count.textContent = "coleção indisponível";
    status.hidden = false;
    status.textContent = "Não foi possível carregar o catálogo de fotografias. Atualize a página em alguns instantes.";
    return;
  }

  count.textContent = String(photos.length).padStart(2, "0") + " FOTOGRAFIAS";

  photos.forEach((photo, index) => {
    const link = document.createElement("button");
    link.type = "button";
    link.className = "photo-card";
    link.setAttribute("aria-label", "Ampliar fotografia " + (index + 1));

    const figure = document.createElement("figure");
    const image = document.createElement("img");
    image.src = photo.src;
    image.alt = photo.alt || "Fotografia da viagem Rota Carybé";
    image.loading = index < 6 ? "eager" : "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
      link.classList.add("image-error");
      image.alt = "Não foi possível carregar esta fotografia";
    }, { once: true });

    const legend = document.createElement("figcaption");
    const left = document.createElement("span");
    left.textContent = "ROTA CARYBÉ";
    const right = document.createElement("span");
    right.textContent = String(index + 1).padStart(2, "0");
    legend.append(left, right);
    figure.append(image, legend);
    link.append(figure);
    link.addEventListener("click", () => openPhoto(index, image));
    grid.append(link);
  });

  function targetRect(image) {
    const naturalRatio = (image.naturalWidth || 4) / (image.naturalHeight || 3);
    const maxWidth = window.innerWidth * 0.84;
    const maxHeight = window.innerHeight * 0.78;
    let width = maxWidth;
    let height = width / naturalRatio;
    if (height > maxHeight) {
      height = maxHeight;
      width = height * naturalRatio;
    }
    return {
      left: (window.innerWidth - width) / 2,
      top: (window.innerHeight - height) / 2,
      width,
      height
    };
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
    clone.className = "gallery-transition-image";
    Object.assign(clone.style, {
      position: "fixed",
      zIndex: "1001",
      left: start.left + "px",
      top: start.top + "px",
      width: start.width + "px",
      height: start.height + "px",
      objectFit: "cover",
      margin: "0",
      pointerEvents: "none"
    });
    document.body.append(clone);
    largeImage.classList.add("is-transitioning");
    openingAnimation = clone.animate([
      { left: start.left + "px", top: start.top + "px", width: start.width + "px", height: start.height + "px", borderRadius: "2px" },
      { left: finish.left + "px", top: finish.top + "px", width: finish.width + "px", height: finish.height + "px", borderRadius: "3px" }
    ], { duration: 460, easing: "cubic-bezier(.2,.75,.25,1)", fill: "forwards" });

    openingAnimation.onfinish = () => {
      clone.remove();
      largeImage.classList.remove("is-transitioning");
      openingAnimation = null;
    };
  }

  function changePhoto(direction) {
    openPhoto(active + direction);
  }

  function closePhoto() {
    if (openingAnimation) openingAnimation.cancel();
    dialog.close();
  }

  document.getElementById("close").addEventListener("click", closePhoto);
  document.getElementById("prev").addEventListener("click", () => changePhoto(-1));
  document.getElementById("next").addEventListener("click", () => changePhoto(1));
  largeImage.addEventListener("click", closePhoto);
  dialog.addEventListener("click", event => {
    if (event.target === dialog) closePhoto();
  });
  document.addEventListener("keydown", event => {
    if (!dialog.open) return;
    if (event.key === "ArrowLeft") changePhoto(-1);
    if (event.key === "ArrowRight") changePhoto(1);
    if (event.key === "Escape") closePhoto();
  });
  dialog.addEventListener("touchstart", event => {
    touchStart = event.changedTouches[0].clientX;
  }, { passive: true });
  dialog.addEventListener("touchend", event => {
    const distance = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(distance) > 55) changePhoto(distance < 0 ? 1 : -1);
  }, { passive: true });
})();