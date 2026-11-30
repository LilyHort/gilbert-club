#!/usr/bin/env python3
"""
Сборщик статей Gilbert Club.

Скачивает все статьи с gilbert-club.ru, очищает старую разметку
и собирает страницы в новом дизайне:
  articles/<рубрика>/<статья>.html   — страницы статей
  assets/js/articles-data.js         — список статей для главной, поиска и раздела «Статьи»

Запуск (из папки сайта):   python3 tools/build_articles.py
Повторный запуск берёт страницы из кэша tools/.cache; чтобы скачать заново:  --fresh
Только стандартная библиотека Python 3.
"""
import html, json, os, re, sys, time, urllib.request
from html.parser import HTMLParser

ORIGIN = "https://gilbert-club.ru"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, "tools", ".cache")
OUT_DIR = os.path.join(ROOT, "articles")
FRESH = "--fresh" in sys.argv
FEATURED = ["shejla-sherlok", "pechen-i-beremennost", "do-svidaniya-nazhbp"]   # блок «Вечная классика»

# ---------------------------------------------------------------- загрузка
def fetch(path):
    os.makedirs(CACHE, exist_ok=True)
    key = os.path.join(CACHE, re.sub(r"[^a-zA-Z0-9._-]", "_", path.strip("/")) or "index")
    if not FRESH and os.path.exists(key):
        return open(key, encoding="utf-8").read()
    req = urllib.request.Request(ORIGIN + path, headers={"User-Agent": "Mozilla/5.0 (GilbertClub site builder)"})
    for attempt in range(3):
        try:
            data = urllib.request.urlopen(req, timeout=40).read().decode("utf-8", "ignore")
            break
        except Exception:
            if attempt == 2: raise
            time.sleep(2)
    open(key, "w", encoding="utf-8").write(data)
    time.sleep(0.3)   # бережём сервер
    return data

def collect_article_paths():
    listing = fetch("/articless.html")
    cats = sorted(set(re.findall(r'href="(/articles/[^/"?#]+\.html)"', listing)))
    arts = set()
    for c in cats:
        base, queue, seen = c[:-5], [c], set()
        while queue:
            p = queue.pop(0)
            if p in seen: continue
            seen.add(p)
            h = fetch(p)
            arts |= set(re.findall(r'href="(%s/[^"?#]+\.html)"' % re.escape(base), h))
            queue += [s for s in set(re.findall(r'href="(%s\.html\?start=\d+)"' % re.escape(base), h)) if s not in seen]
    return sorted(arts)

# ---------------------------------------------------------------- разбор
def between(h, start_pat, tag="div"):
    """Внутренний HTML элемента, найденного по регулярке открывающего тега (с учётом вложенности)."""
    m = re.search(start_pat, h)
    if not m: return ""
    i, depth = m.end(), 1
    rx = re.compile(r"<(/?)%s\b[^>]*>" % tag, re.I)
    for t in rx.finditer(h, i):
        depth += -1 if t.group(1) else 1
        if depth == 0:
            return h[i:t.start()]
    return h[i:]

def text(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()

def slugify(s):
    tr = dict(zip("абвгдеёжзийклмнопрстуфхцчшщъыьэюя", ["a","b","v","g","d","e","e","zh","z","i","j","k","l","m","n","o","p","r","s","t","u","f","kh","ts","ch","sh","shch","","y","","e","yu","ya"]))
    s = "".join(tr.get(ch, ch) for ch in s.lower())
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:60] or "section"

ALLOWED = {"p","h1","h2","h3","h4","h5","h6","ul","ol","li","strong","b","em","i","u","a","sup","sub","br",
           "table","thead","tbody","tr","th","td","blockquote","figure","figcaption","img","hr","iframe","caption"}
VOID = {"br","img","hr"}
DROP_SUBTREE_CLASSES = ("rl_quickindex",)
EMBED_HOSTS = ("youtube.com", "youtube-nocookie.com", "rutube.ru", "vk.com", "vkvideo.ru", "music.yandex", "player.vimeo.com", "kinescope.io")

class Cleaner(HTMLParser):
    def __init__(self, link_map):
        super().__init__(convert_charrefs=False)
        self.out, self.stack, self.skip, self.link_map = [], [], 0, link_map
        self.skip_tag = None
        self.pending_id = None
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = a.get("class") or ""
        if self.skip:
            if tag == self.skip_tag: self.skip += 1
            return
        if tag in ("div", "nav", "script", "style") and any(c in cls for c in DROP_SUBTREE_CLASSES) or tag in ("script", "style"):
            self.skip, self.skip_tag = 1, tag; return
        if tag == "span" and "anchor" in cls and a.get("id"):
            self.pending_id = a["id"]; return
        if tag not in ALLOWED:
            return
        keep = {}
        if tag == "b": tag = "strong"
        if tag == "i": tag = "em"
        if tag == "a":
            href = (a.get("href") or "").strip()
            if href.startswith(ORIGIN): href = href[len(ORIGIN):]
            path, _, frag = href.partition("#")
            if path in self.link_map:
                href = "{ROOT}" + self.link_map[path] + ("#" + frag if frag else "")
            elif href.startswith("/"):
                href = ORIGIN + href
            if not href: return
            keep["href"] = href
            if href.startswith("http"): keep.update(target="_blank", rel="noopener")
        elif tag == "img":
            src = a.get("data-src") or a.get("src") or ""
            if not src or src.startswith("data:"): return
            if src.startswith("/"): src = ORIGIN + src
            elif not src.startswith("http"): src = ORIGIN + "/" + src
            keep.update(src=src, alt=a.get("alt", ""), loading="lazy")
            for k in ("width", "height"):
                if (a.get(k) or "").isdigit(): keep[k] = a[k]
        elif tag == "iframe":
            src = a.get("data-src") or a.get("src") or ""
            if not any(hst in src for hst in EMBED_HOSTS): self.skip, self.skip_tag = 1, "iframe"; return
            keep.update(src=src, allowfullscreen="", loading="lazy", frameborder="0")
        elif tag in ("td", "th"):
            for k in ("colspan", "rowspan"):
                if a.get(k): keep[k] = a[k]
        elif tag in ("h1","h2","h3","h4","h5","h6") and a.get("id"):
            keep["id"] = a["id"]
        attr = "".join(' %s="%s"' % (k, html.escape(v, quote=True)) for k, v in keep.items())
        self.out.append("<%s%s>" % (tag, attr))
        if tag not in VOID: self.stack.append(tag)
    def handle_startendtag(self, tag, attrs):
        if self.skip: return
        self.handle_starttag(tag, attrs)
        if self.skip and self.skip_tag == tag:   # самозакрытый пропускаемый тег
            self.skip = 0; return
        if tag in self.stack and tag not in VOID and self.stack[-1] == tag:
            self.stack.pop(); self.out.append("</%s>" % tag)
    def handle_endtag(self, tag):
        if self.skip:
            if tag == self.skip_tag: self.skip -= 1
            return
        if tag == "b": tag = "strong"
        if tag == "i": tag = "em"
        if tag in self.stack:
            while self.stack:
                t = self.stack.pop()
                self.out.append("</%s>" % t)
                if t == tag: break
    def handle_data(self, d):
        if not self.skip: self.out.append(d)
    def handle_entityref(self, n):
        if not self.skip: self.out.append("&%s;" % n)
    def handle_charref(self, n):
        if not self.skip: self.out.append("&#%s;" % n)
    def result(self):
        while self.stack: self.out.append("</%s>" % self.stack.pop())
        return "".join(self.out)

def tidy(body):
    """Нормализация очищенного HTML: заголовки, пустые абзацы, картинки, оглавление."""
    # заголовки, ошибочно вложенные в <p>
    body = re.sub(r"<p>\s*(<h[1-6][^>]*>.*?</h[1-6]>)\s*</p>", r"\1", body, flags=re.S)
    # пустые элементы
    for _ in range(3):
        body = re.sub(r"<(p|strong|em|u|sup|sub|li|h[1-6])(?: [^>]*)?>(\s|&nbsp;|<br>)*</\1>", "", body)
    body = re.sub(r"(<br>\s*){2,}", "<br>", body)
    # абзац с одной картинкой → figure
    body = re.sub(r"<p>\s*(?:<(?:strong|em)>\s*)*(<img [^>]+>)\s*(?:</(?:strong|em)>\s*)*</p>", r"<figure>\1</figure>", body)
    body = re.sub(r"<p>\s*(<iframe .*?</iframe>)\s*</p>", r'<figure class="embed">\1</figure>', body, flags=re.S)
    # уровни заголовков: самый крупный в тексте → h2
    levels = sorted({int(x) for x in re.findall(r"<h([1-6])", body)})
    if levels:
        # уровни подряд, без пропусков: самый крупный → h2, следующий → h3 и т.д.
        remap = {lvl: min(6, 2 + i) for i, lvl in enumerate(levels)}
        body = re.sub(r"<(/?)h([1-6])", lambda m: "<%sh%d" % (m.group(1), remap[int(m.group(2))]), body)
        # каждый заголовок — не глубже предыдущего + 1 (заголовок страницы h1 считается предыдущим)
        state = {"prev": 1, "open": []}
        def clamp(m):
            closing, lvl = m.group(1), int(m.group(2))
            if closing:
                return "</h%d" % (state["open"].pop() if state["open"] else lvl)
            lvl = min(lvl, state["prev"] + 1)
            state["prev"] = lvl; state["open"].append(lvl)
            return "<h%d" % lvl
        body = re.sub(r"<(/?)h([1-6])", clamp, body)
    # жирный текст внутри заголовков не нужен
    def clean_h(m):
        inner = re.sub(r"</?strong>", "", m.group(3))
        return "<h%s%s>%s</h%s>" % (m.group(1), m.group(2), inner.strip(), m.group(1))
    body = re.sub(r"<h([2-6])((?: [^>]*)?)>(.*?)</h\1>", clean_h, body, flags=re.S)
    return body.strip()

def assign_ids(body):
    used = set()
    def rep(m):
        lvl, attrs, inner = m.group(1), m.group(2), m.group(3)
        idm = re.search(r'id="([^"]+)"', attrs)
        hid = idm.group(1) if idm else slugify(text(inner))
        base, n = hid, 2
        while hid in used: hid = "%s-%d" % (base, n); n += 1
        used.add(hid)
        return '<h%s id="%s">%s</h%s>' % (lvl, hid, inner, lvl)
    return re.sub(r"<h([2-3])((?: [^>]*)?)>(.*?)</h\1>", rep, body, flags=re.S)

class IdCatcher(HTMLParser):
    pass

def parse_article(path, raw, link_map):
    title = text(between(raw, r'<h1 itemprop="headline">', "h1"))
    author = text(re.search(r'itemprop="author".*?<span itemprop="name">(.*?)</span>', raw, re.S).group(1)) if 'itemprop="author"' in raw else "Gilbert Club"
    cm = re.search(r'class="category-name"[^>]*>\s*<a href="([^"]+)">(.*?)</a>', raw, re.S)
    cat_path, cat = (cm.group(1), text(cm.group(2))) if cm else ("", "Статьи")
    dm = re.search(r'<time datetime="([^"]+)" itemprop="datePublished">\s*(.*?)\s*</time>', raw, re.S)
    iso, date = (dm.group(1)[:10], text(dm.group(2))) if dm else ("", "")
    summary = text(between(raw, r'<li class="field-entry article-summary[^"]*">', "li"))
    hm = re.search(r"Просмотров:\s*(\d+)", raw)
    hits = int(hm.group(1)) if hm else 0
    og = re.search(r'<meta property="og:image" content="([^"]+)"', raw)

    body_raw = between(raw, r'<div class="com-content-article__body"[^>]*>')
    if len(text(body_raw).split()) < 40:
        # битая разметка старого сайта: блок тела закрыт сразу, текст идёт следом — берём всё до конца статьи
        m0 = re.search(r'<div class="com-content-article__body"[^>]*>', raw)
        end = raw.find('<div class="article-info"', m0.end())
        if end > 0: body_raw = raw[m0.end():end]
    # якоря из старого оглавления: <span id=".." class="anchor"> перед текстом заголовка
    body_raw = re.sub(r'(<h[1-6][^>]*)>\s*<span id="([^"]+)" class="anchor"></span>', r'\1 id="\2">', body_raw)
    members = "доступен после регистрации" in body_raw
    c = Cleaner(link_map); c.feed(body_raw); body = tidy(c.result())
    # служебные абзацы старого сайта про вход
    body = re.sub(r"<p>(?:(?!</p>).)*?(?:доступен после регистрации|authorization\.html)(?:(?!</p>).)*?</p>", "", body, flags=re.S | re.I)

    # обложка: первая картинка в самом начале текста
    cover = None
    fm = re.match(r"\s*(?:<p>.{0,200}?</p>\s*)?<figure>(<img [^>]+>)</figure>", body, re.S)
    if fm:
        cover = re.search(r'src="([^"]+)"', fm.group(1)).group(1)
        body = body.replace(fm.group(0), fm.group(0).replace("<figure>%s</figure>" % fm.group(1), ""), 1).strip()
    elif og and "logo" not in og.group(1):
        cover = og.group(1)
    body = assign_ids(body)

    words = len(text(body).split())
    if not summary:
        first = re.search(r"<p>(.*?)</p>", body, re.S)
        summary = text(first.group(1))[:220] if first else ""
        if len(summary) == 220: summary = summary.rsplit(" ", 1)[0] + "…"
    slug = path.rsplit("/", 1)[1][:-5]
    return dict(path=path, slug=slug, title=title, author=author, topic=cat, topic_path=cat_path,
                iso=iso, date=date, summary=summary, hits=hits, cover=cover, body=body,
                minutes=max(1, round(words / 180)), words=words, members=members)

# ---------------------------------------------------------------- шаблон
def initials(name):
    parts = [p for p in re.split(r"[\s.]+", name) if p]
    return (parts[0][0] + (parts[1][0] if len(parts) > 1 else "")).upper() if parts else "GC"

def render(a, related):
    e = lambda s: html.escape(s or "", quote=True)
    root = "../../"
    body = a["body"].replace("{ROOT}", root)
    heads = re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body, re.S)
    toc = "".join('<li><a href="#%s">%s</a></li>' % (i, e(text(t))) for i, t in heads)
    cover = ('<div class="container" style="max-width:1120px"><div class="article-cover"><img src="%s" alt=""></div></div>' % e(a["cover"])) if a["cover"] else ""
    short = a["members"]
    notice = ('<div class="members"><b>Продолжение — для участников клуба</b>'
              '<p>Полный текст статьи доступен после входа на сайт. Регистрация бесплатная для медицинских специалистов.</p>'
              '<div class="members__btns"><a class="btn btn--primary" href="%s/authorization.html">Войти</a>'
              '<a class="btn btn--ghost" href="%s/stranitsa-registratsii.html">Зарегистрироваться</a></div></div>'
              % (ORIGIN, ORIGIN)) if short else ""
    toc_aside = ('<aside class="toc" aria-label="Содержание"><p class="toc__title">Содержание</p><ol>%s</ol></aside>' % toc) if len(heads) >= 2 else '<aside class="toc"></aside>'
    toc_mobile = ('<details class="toc-mobile"><summary>Содержание</summary><ol>%s</ol></details>' % toc) if len(heads) >= 2 else ""
    rel = json.dumps([r["slug"] for r in related], ensure_ascii=False)
    return f"""<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{e(a['title'])} — Gilbert Club</title>
  <meta name="description" content="{e(a['summary'][:200])}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="{e(a['title'])}">
  <meta property="og:description" content="{e(a['summary'][:200])}">
  {'<meta property="og:image" content="%s">' % e(a['cover']) if a['cover'] else ''}
  <link rel="canonical" href="{ORIGIN}{e(a['path'])}">
  <meta name="theme-color" content="#FFC928">
  <link rel="icon" href="{root}favicon.ico" sizes="48x48">
  <link rel="icon" type="image/png" sizes="32x32" href="{root}assets/icons/favicon-32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="{root}assets/icons/favicon-16.png">
  <link rel="apple-touch-icon" href="{root}assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="{root}site.webmanifest">
  <script>document.documentElement.dataset.theme=localStorage.getItem('gc-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&family=Unbounded:wght@500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="{root}assets/css/style.css">
</head>
<body data-page="articles" data-root="{root}">
  <div class="progress" id="progress"></div>
  <header id="header"></header>
  <main>
    <section class="article-head">
      <div class="container">
        <nav class="crumbs" aria-label="Навигация"><a href="{root}index.html">Главная</a><span>/</span><a href="{root}articles.html">Статьи</a><span>/</span><a href="{root}articles.html?topic={e(a['topic'])}">{e(a['topic'])}</a></nav>
        <a class="tag" href="{root}articles.html?topic={e(a['topic'])}">{e(a['topic'])}</a>
        <h1>{e(a['title'])}</h1>
        <div class="article-byline">
          <span class="avatar" data-author="{e(a['author'])}">{e(initials(a['author']))}</span>
          <div><b>{e(a['author'])}</b><small>{e(a['date'])} · {a['minutes']} мин чтения</small></div>
          <div class="actions">
            <a class="btn btn--sm btn--ghost" data-tg-share target="_blank" rel="noopener">Обсудить в Telegram</a>
            <button class="icon-btn" data-share aria-label="Поделиться"></button>
          </div>
        </div>
      </div>
    </section>
    {cover}
    <div class="article-wrap">
      {toc_aside}
      <article class="prose" id="prose">
        {toc_mobile}
        {('<p class="lead">%s</p>' % e(a['summary'])) if a['summary'] and not short else ''}
        {body}
        {notice}
        <div class="share-box">
          <div><b>Понравилась статья?</b><div style="color:var(--text-2);font-size:15px;margin-top:4px">Обсудите её с коллегами в нашем Telegram</div></div>
          <a class="btn btn--primary" href="https://t.me/Gilbertclub" target="_blank" rel="noopener" data-tg-btn>Перейти в Telegram</a>
        </div>
        <div class="author-card">
          <span class="avatar avatar--lg" data-author="{e(a['author'])}">{e(initials(a['author']))}</span>
          <div><b>{e(a['author'])}</b><small>Автор Gilbert Club</small></div>
        </div>
      </article>
    </div>
    <section class="section">
      <div class="container">
        <div class="section-head"><div><span class="eyebrow">Дальше</span><h2 style="margin-top:12px">Читайте также</h2></div></div>
        <div class="articles" id="more" data-related='{e(rel)}'></div>
      </div>
    </section>
  </main>
  <footer id="footer"></footer>
  <script src="{root}assets/js/data.js"></script>
  <script src="{root}assets/js/articles-data.js"></script>
  <script src="{root}assets/js/main.js"></script>
  <script src="{root}assets/js/gilberka.js"></script>
  <script src="{root}assets/js/article.js"></script>
</body>
</html>
"""

# ---------------------------------------------------------------- сборка
def main():
    paths = collect_article_paths()
    print("Статей найдено:", len(paths))
    link_map = {p: "articles/" + p[len("/articles/"):] for p in paths}
    arts = []
    for i, p in enumerate(paths, 1):
        try:
            arts.append(parse_article(p, fetch(p), link_map))
        except Exception as ex:
            print("  ! пропущена", p, ex)
        if i % 10 == 0: print("  обработано", i)
    arts.sort(key=lambda a: a["iso"], reverse=True)

    for a in arts:
        same = [r for r in arts if r["topic"] == a["topic"] and r is not a][:3]
        related = same + [r for r in arts if r is not a and r not in same][: 3 - len(same)]
        out = os.path.join(OUT_DIR, a["path"][len("/articles/"):])
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, "w", encoding="utf-8").write(render(a, related))

    new = [a["slug"] for a in arts[:3]]
    popular = [a["slug"] for a in sorted(arts, key=lambda a: -a["hits"]) if a["slug"] not in new][:3]
    tones = ["yellow", "green", "coral"]
    topics = {}
    for a in arts: topics[a["topic"]] = topics.get(a["topic"], 0) + 1
    topic_list = sorted(topics, key=lambda t: -topics[t])
    data = []
    for a in arts:
        tags = [t for t, lst in (("new", new), ("popular", popular), ("featured", FEATURED)) if a["slug"] in lst]
        data.append(dict(slug=a["slug"], title=a["title"], topic=a["topic"], date=a["date"], iso=a["iso"],
                         author=a["author"], img=a["cover"], text=a["summary"], minutes=a["minutes"],
                         url=link_map[a["path"]], tone=tones[topic_list.index(a["topic"]) % 3], tags=tags))
    js = ("/* Сгенерировано tools/build_articles.py — не править вручную */\n"
          "window.GC_ARTICLES = %s.map(a => ({ ...a, photo: window.GC_photoOf ? GC_photoOf(a.author) : null }));\n"
          "window.GC_TOPICS = %s;\n") % (json.dumps(data, ensure_ascii=False, indent=1), json.dumps(["Все"] + topic_list, ensure_ascii=False))
    open(os.path.join(ROOT, "assets", "js", "articles-data.js"), "w", encoding="utf-8").write(js)
    short = [a["slug"] for a in arts if a["members"]]
    print("Готово: %d страниц, %d рубрик. Только для участников: %d" % (len(arts), len(topics), len(short)))
    for s in short: print("   ·", s)

if __name__ == "__main__":
    main()
