/* Gilbert Club — общие компоненты и поведение */
(function () {
  const page = document.body.dataset.page || "";
  const ROOT = document.body.dataset.root || "";
  const R = h => (!h || /^(https?:|mailto:|tel:|#)/.test(h)) ? h : ROOT + h;
  window.GC_R = R;

  /* ---------- Иконки ---------- */
  const I = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    moon: '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    sun: '<svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 7h6"/></svg>',
    calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h3l3-7 4 14 3-7h7"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor"/></svg>',
    cap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/></svg>',
    tg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.4 4.1 2.9 11.3c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5zM8.7 13.9l9.4-5.9c.5-.3.9-.1.5.2l-7.7 7-.3 3.4z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    flask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3M7 15h10"/></svg>',
  };
  window.GC_ICONS = I;

  const NAV = [
    { href: "articles.html", label: "Статьи", key: "articles" },
    { href: "calculators.html", label: "Калькуляторы", key: "calc" },
    { href: "https://gilbert-club.ru/elastometriya-pecheni.html", label: "Эластометрия" },
    { href: "https://gilbert-club.ru/video.html", label: "Видео" },
    { href: "https://gilbertclub.getcourse.ru/page0", label: "Лекции" },
    { href: "about.html", label: "О клубе", key: "about" },
    { href: "contacts.html", label: "Контакты", key: "contacts" },
  ];
  const cur = k => (k && k === page ? ' aria-current="page"' : "");
  const ext = h => (h.startsWith("http") ? ' target="_blank" rel="noopener"' : "");
  const REG = "https://gilbert-club.ru/stranitsa-registratsii.html";
  const LOGIN = "https://gilbert-club.ru/authorization.html";

  /* ---------- Шапка ---------- */
  const header = document.getElementById("header");
  if (header) {
    header.className = "header";
    header.innerHTML = `
      <div class="container header__inner">
        <a class="logo" href="${R("index.html")}" aria-label="Gilbert Club — на главную"><img src="${R("assets/img/logo-gc.png")}" alt="Gilbert Club" width="290" height="52"></a>
        <nav class="nav" aria-label="Основное меню">
          ${NAV.map(n => `<a href="${R(n.href)}"${cur(n.key)}${ext(n.href)}>${n.label}</a>`).join("")}
        </nav>
        <div class="header__actions">
          <button class="icon-btn" data-search aria-label="Поиск">${I.search}</button>
          <button class="icon-btn theme-toggle" aria-label="Сменить тему">${I.moon}${I.sun}</button>
          <a class="btn btn--sm btn--ghost" href="${LOGIN}">Войти</a>
          <button class="icon-btn burger" aria-label="Меню">${I.menu}</button>
        </div>
      </div>`;

    const drawer = document.createElement("div");
    drawer.className = "drawer";
    drawer.innerHTML = `
      <div class="drawer__top">
        <a class="logo" href="${R("index.html")}"><img src="${R("assets/img/logo-gc.png")}" alt="Gilbert Club"></a>
        <button class="icon-btn" data-close aria-label="Закрыть">${I.close}</button>
      </div>
      <nav>${[{ href: "index.html", label: "Главная", key: "home" }, ...NAV].map(n => `<a href="${R(n.href)}"${cur(n.key)}${ext(n.href)}>${n.label}</a>`).join("")}</nav>
      <a class="btn btn--primary" href="${REG}">Вступить в клуб</a>
      <a class="btn btn--ghost" href="${LOGIN}" style="margin-top:10px">Войти</a>`;
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-label", "Меню сайта");
    drawer.id = "site-menu";
    document.body.appendChild(drawer);
    const burger = header.querySelector(".burger");
    burger.setAttribute("aria-controls", "site-menu");
    burger.setAttribute("aria-expanded", "false");
    const focusables = () => [...drawer.querySelectorAll("a[href], button")];
    const openMenu = () => {
      drawer.classList.add("is-open"); document.body.style.overflow = "hidden";
      burger.setAttribute("aria-expanded", "true");
      setTimeout(() => drawer.querySelector("nav a")?.focus(), 50);
    };
    const closeMenu = () => {
      if (!drawer.classList.contains("is-open")) return;
      drawer.classList.remove("is-open"); document.body.style.overflow = "";
      burger.setAttribute("aria-expanded", "false"); burger.focus();
    };
    burger.onclick = openMenu;
    drawer.querySelector("[data-close]").onclick = closeMenu;
    drawer.addEventListener("keydown", e => {
      if (e.key === "Escape") { e.preventDefault(); closeMenu(); }
      if (e.key === "Tab") {                         // фокус не уходит из открытого меню
        const f = focusables(), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    matchMedia("(min-width: 1101px)").addEventListener("change", e => { if (e.matches) closeMenu(); });

    window.addEventListener("scroll", () => header.classList.toggle("is-scrolled", scrollY > 8), { passive: true });
  }

  /* ---------- Тема ---------- */
  document.addEventListener("click", e => {
    if (!e.target.closest(".theme-toggle")) return;
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("gc-theme", next);
  });

  /* ---------- Нижняя панель (телефон) ---------- */
  const tabbar = document.createElement("nav");
  tabbar.className = "tabbar";
  tabbar.setAttribute("aria-label", "Быстрая навигация");
  tabbar.innerHTML = [
    ["index.html", "Главная", I.home, "home"],
    ["articles.html", "Статьи", I.book, "articles"],
    ["calculators.html", "Калькуляторы", I.calc, "calc"],
    ["about.html", "Клуб", I.users, "about"],
  ].map(([h, l, ic, k]) => `<a href="${R(h)}"${cur(k)}>${ic}<span>${l}</span></a>`).join("");
  document.body.appendChild(tabbar);

  /* ---------- Подвал ---------- */
  const footer = document.getElementById("footer");
  if (footer) {
    footer.className = "footer";
    footer.innerHTML = `
      <div class="container">
        <div class="footer__grid">
          <div class="footer__about">
            <a class="logo" href="${R("index.html")}"><img src="${R("assets/img/logo-gc.png")}" alt="Gilbert Club"></a>
            <p>Профессиональный гепатологический хаб, созданный врачами для врачей. С 2022 года.</p>
            <div class="stores"><span class="store">RuStore</span><span class="store">App Store</span><span class="store">Google Play</span></div>
          </div>
          <div><h4>Разделы</h4><ul>
            <li><a href="${R("articles.html")}">Статьи</a></li>
            <li><a href="${R("calculators.html")}">Калькуляторы</a></li>
            <li><a href="https://gilbert-club.ru/elastometriya-pecheni.html">Эластометрия</a></li>
            <li><a href="https://gilbert-club.ru/doctors/searching.html">Врачи</a></li>
            <li><a href="${R("about.html")}">О клубе</a></li>
          </ul></div>
          <div><h4>Мы в сети</h4><ul>
            <li><a href="https://t.me/Gilbertclub" target="_blank" rel="noopener">Telegram</a></li>
            <li><a href="https://vk.ru/im/channels/-236100016" target="_blank" rel="noopener">ВКонтакте</a></li>
            <li><a href="https://music.yandex.ru/album/22777948" target="_blank" rel="noopener">Подкасты</a></li>
            <li><a href="https://www.youtube.com/gilbertclub" target="_blank" rel="noopener">YouTube</a></li>
            <li><a href="mailto:gilbert.club@yandex.ru">gilbert.club@yandex.ru</a></li>
          </ul></div>
          <div><h4>Документы</h4><ul>
            <li><a href="#">Пользовательское соглашение</a></li>
            <li><a href="#">Политика обработки персональных данных</a></li>
            <li><a href="#">Политика cookie</a></li>
            <li><a href="#">Правила использования материалов</a></li>
          </ul></div>
        </div>
        <div class="footer__bottom"><span>© 2026 Gilbert Club</span><span>Материалы сайта предназначены для медицинских специалистов</span></div>
      </div>`;
  }

  /* ---------- Поиск ---------- */
  const overlay = document.createElement("div");
  overlay.className = "search-overlay";
  overlay.innerHTML = `
    <div style="width:100%;max-width:640px">
      <div class="search-box">${I.search}<input type="search" placeholder="Поиск по статьям…" aria-label="Поиск"><button class="icon-btn" data-close aria-label="Закрыть">${I.close}</button></div>
      <div class="search-results" style="margin-top:8px;background:var(--surface);border-radius:var(--r);box-shadow:var(--shadow-lg);overflow:hidden"></div>
    </div>`;
  document.body.appendChild(overlay);
  const sInput = overlay.querySelector("input"), sRes = overlay.querySelector(".search-results");
  const openSearch = () => { overlay.classList.add("is-open"); setTimeout(() => sInput.focus(), 30); };
  const closeSearch = () => { overlay.classList.remove("is-open"); sInput.value = ""; sRes.innerHTML = ""; };
  document.addEventListener("click", e => { if (e.target.closest("[data-search]")) openSearch(); });
  overlay.addEventListener("click", e => { if (e.target === overlay || e.target.closest("[data-close]")) closeSearch(); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeSearch();
    if ((e.key === "/" || (e.key === "k" && (e.metaKey || e.ctrlKey))) && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
  });
  sInput.addEventListener("input", () => {
    const q = sInput.value.trim().toLowerCase();
    if (!q) { sRes.innerHTML = ""; return; }
    const found = (window.GC_ARTICLES || []).filter(a => (a.title + a.text + a.topic + a.author).toLowerCase().includes(q)).slice(0, 6);
    sRes.innerHTML = found.length
      ? found.map(a => `<a href="${R(a.url)}" style="display:block;padding:14px 20px;border-bottom:1px solid var(--line)"><small style="color:var(--text-3)">${a.topic}</small><div style="font-weight:600">${a.title}</div></a>`).join("")
      : `<div class="empty">${window.GC_gilberka ? GC_gilberka() : ""}<b style="color:var(--text)">Ничего не нашлось</b><span>Жильберка советует попробовать другое слово</span></div>`;
  });

  /* ---------- Рендер карточек ---------- */
  const initials = n => n.split(" ").map(s => s[0]).join("").slice(0, 2);
  const avatar = a => a.photo
    ? `<img src="${a.photo}" alt="" loading="lazy">`
    : `<span style="width:28px;height:28px;border-radius:50%;background:var(--yellow-soft);display:grid;place-items:center;font-size:11px;font-weight:700;color:var(--text)">${initials(a.author)}</span>`;
  const toneClass = { yellow: "bg-yellow", green: "bg-green", coral: "bg-coral" };

  window.GC_card = (a, feature = false) => `
    <a class="card${feature ? " card--feature" : ""} reveal" href="${R(a.url)}"${ext(a.url)}>
      ${a.img
        ? `<div class="card__img"><img src="${a.img}" alt="" loading="lazy"></div>`
        : `<div class="card__img card__img--gen ${toneClass[a.tone] || "bg-yellow"}"><span>${a.topic}</span></div>`}
      <div class="card__body">
        <span class="tag">${a.topic}</span>
        <h3>${a.title}</h3>
        <p>${a.text}</p>
        <div class="card__meta">${avatar(a)}<b>${a.author}</b> · ${a.date}</div>
      </div>
    </a>`;

  window.GC_author = a => `
    <div class="author reveal">
      <div class="author__photo"><img src="${a.photo}" alt="${a.name}" loading="lazy"></div>
      <b>${a.name.split(" ")[0]}<br>${a.name.split(" ")[1]}</b>
      <small>${a.role}</small>
    </div>`;

  /* ---------- Внешние ссылки — всегда в новой вкладке ---------- */
  const markExternal = root => root.querySelectorAll('a[href^="http"]').forEach(a => {
    if (a.host === location.host) return;
    a.target = "_blank";
    const rel = new Set((a.rel || "").split(" ").filter(Boolean)); rel.add("noopener"); a.rel = [...rel].join(" ");
  });
  markExternal(document);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && markExternal(n.matches?.("a") ? n.parentNode : n))))
    .observe(document.body, { childList: true, subtree: true });

  /* ---------- Битые картинки: обложка → фирменная заглушка, остальное прячем ---------- */
  document.addEventListener("error", e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || img.dataset.failed) return;
    img.dataset.failed = "1";
    const box = img.closest(".card__img, .article-cover");
    if (box) {
      const card = img.closest(".card");
      const topic = card?.querySelector(".tag")?.textContent || document.querySelector(".article-head .tag")?.textContent || "Gilbert Club";
      if (box.classList.contains("article-cover")) { box.parentElement.style.display = "none"; return; }
      box.className = "card__img card__img--gen bg-yellow";
      box.innerHTML = `<span>${topic}</span>`;
    } else if (img.closest(".prose figure")) {
      img.closest("figure").style.display = "none";
    } else if (img.closest(".avatar")) {
      img.remove();
    }
  }, true);

  /* ---------- Появление при скролле ---------- */
  window.GC_reveal = () => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".reveal:not(.is-in)").forEach(el => io.observe(el));
  };
  document.addEventListener("DOMContentLoaded", () => window.GC_reveal());
})();
