(() => {
  "use strict";

  // Proteção contra cópia casual. Não impede captura de tela nem acesso
  // aos arquivos que o navegador precisa baixar para exibir o site.
  document.documentElement.classList.add("rota-protection-active");

  const style = document.createElement("style");
  style.textContent = `
    html.rota-protection-active body,
    html.rota-protection-active body * {
      -webkit-user-select: none !important;
      user-select: none !important;
      -webkit-touch-callout: none !important;
    }
    html.rota-protection-active img,
    html.rota-protection-active picture,
    html.rota-protection-active svg {
      -webkit-user-drag: none !important;
      user-drag: none !important;
      -webkit-touch-callout: none !important;
    }
    html.rota-protection-active input,
    html.rota-protection-active textarea,
    html.rota-protection-active [contenteditable="true"] {
      -webkit-user-select: text !important;
      user-select: text !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);

  document.addEventListener("contextmenu", event => {
    event.preventDefault();
  }, true);

  document.addEventListener("dragstart", event => {
    if (event.target && event.target.closest && event.target.closest("img, picture, svg")) {
      event.preventDefault();
    }
  }, true);

  document.addEventListener("selectstart", event => {
    const target = event.target;
    if (target && target.closest && target.closest("input, textarea, [contenteditable='true']")) return;
    event.preventDefault();
  }, true);

  document.addEventListener("copy", event => {
    const target = event.target;
    if (target && target.closest && target.closest("input, textarea, [contenteditable='true']")) return;
    event.preventDefault();
  }, true);

  document.addEventListener("cut", event => {
    const target = event.target;
    if (target && target.closest && target.closest("input, textarea, [contenteditable='true']")) return;
    event.preventDefault();
  }, true);

  document.querySelectorAll("img").forEach(image => {
    image.draggable = false;
    image.setAttribute("draggable", "false");
    image.setAttribute(" 보호", ""); 
  });
})();
