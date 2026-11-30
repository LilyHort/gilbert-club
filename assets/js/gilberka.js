/* Жильберка — талисман Gilbert Club. Фото выглядывает из-за правого края контейнера. */
window.GC_gilberka = (cls = "") => `<img class="peek is-in ${cls}" src="${window.GC_R ? GC_R("assets/img/gilberka-peek-full.webp") : "assets/img/gilberka-peek-full.webp"}" alt="" aria-hidden="true">`;

(function () {
  // следим за контейнером: сама картинка спрятана за краем и «невидима» для браузера
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.querySelectorAll(":scope > .peek:not(.is-in)").forEach(p => p.classList.add("is-in"));
    io.unobserve(e.target);
  }), { threshold: 0.3 });
  const watch = () => document.querySelectorAll(".peek:not(.is-in)").forEach(el => el.parentElement && io.observe(el.parentElement));
  watch();
  new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
})();
