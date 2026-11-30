/* Поведение страницы статьи (общий для всех статей) */
(function () {
  const I = window.GC_ICONS;
  const url = location.href, title = document.querySelector("h1").textContent.trim();

  // поделиться
  document.querySelectorAll("[data-tg-share]").forEach(a => {
    a.href = "https://t.me/share/url?url=" + encodeURIComponent(url) + "&text=" + encodeURIComponent(title);
    a.insertAdjacentHTML("afterbegin", I.tg);
  });
  document.querySelectorAll("[data-tg-btn]").forEach(a => a.insertAdjacentHTML("afterbegin", I.tg));
  document.querySelectorAll("[data-share]").forEach(b => {
    b.innerHTML = I.share;
    b.onclick = async () => {
      if (navigator.share) { try { await navigator.share({ title, url }); } catch (e) {} }
      else { await navigator.clipboard.writeText(url); b.title = "Ссылка скопирована"; alert("Ссылка скопирована"); }
    };
  });

  // фото автора, если он есть в списке авторов клуба
  document.querySelectorAll(".avatar[data-author]").forEach(el => {
    const photo = window.GC_photoOf && GC_photoOf(el.dataset.author);
    if (photo) el.innerHTML = `<img src="${photo}" alt="">`;
  });

  // оглавление: подсветка текущего раздела
  const heads = [...document.querySelectorAll(".prose h2[id]")];
  const links = [...document.querySelectorAll(".toc a")];
  if (links.length) {
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(l => l.classList.toggle("is-active", l.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-20% 0px -70% 0px" });
    heads.forEach(h => spy.observe(h));
  }
  document.querySelectorAll(".toc-mobile a").forEach(a => a.addEventListener("click", () => a.closest("details").open = false));

  // прогресс чтения
  const prose = document.getElementById("prose"), bar = document.getElementById("progress");
  const onScroll = () => {
    const r = prose.getBoundingClientRect();
    bar.style.width = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))) * 100 + "%";
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // таблицы прокручиваются по горизонтали на телефоне
  document.querySelectorAll(".prose table").forEach(t => {
    const w = document.createElement("div"); w.className = "table-wrap";
    t.parentNode.insertBefore(w, t); w.appendChild(t);
  });

  // читайте также
  const more = document.getElementById("more");
  if (more && window.GC_ARTICLES) {
    const slugs = JSON.parse(more.dataset.related || "[]");
    more.innerHTML = slugs.map(s => GC_ARTICLES.find(a => a.slug === s)).filter(Boolean).map(a => GC_card(a)).join("");
    window.GC_reveal && GC_reveal();
  }
})();
