/* Общие функции страницы мероприятий и админки.
   Данные лежат в data/events.json, фото — в media/<id мероприятия>/. */
window.GCE = (() => {
  /* Где лежат данные в репозитории (админка — admin/sec-events.js) */
  const CONFIG = {
    owner: "LilyHort",
    repo: "gilbert-club",
    branch: "main",
    folder: "prototip-meropriyatiya",      // папка страницы в репозитории
    dataFile: "data/events.json",          // путь внутри папки
    mediaDir: "media",                     // фото: media/<id>/<файл>
  };

  const MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  const MONTHS_SHORT = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];

  const parseDate = iso => { const [y, m, d] = (iso || "").split("-").map(Number); return { y, m, d }; };
  const fmtDate = iso => { const { y, m, d } = parseDate(iso); return y ? `${d} ${MONTHS[m - 1]} ${y}` : ""; };
  const dayMonth = iso => { const { m, d } = parseDate(iso); return { d: String(d || "").padStart(2, "0"), m: MONTHS_SHORT[(m || 1) - 1] }; };

  /* «1:32:40» / «58:47» → секунды */
  const durSec = s => (s || "").split(":").map(Number).reduce((a, n) => a * 60 + (n || 0), 0);

  /* Склонение: plural(5, ["мероприятие","мероприятия","мероприятий"]) */
  const plural = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; return f[a > 10 && a < 20 ? 2 : b > 1 && b < 5 ? 1 : b === 1 ? 0 : 2]; };

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Транслитерация для id и имён файлов */
  const TR = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "j", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya" };
  const slug = s => (s || "").toLowerCase().split("").map(c => TR[c] ?? c).join("").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

  /* Видео: ссылка → адрес для встраивания (YouTube, Rutube, VK Видео). Иначе null — тогда просто ссылка */
  function embedUrl(url) {
    if (!url) return null;
    let m;
    if ((m = url.match(/(?:youtube\.com\/(?:watch\?v=|live\/|shorts\/)|youtu\.be\/)([\w-]{11})/))) return `https://www.youtube.com/embed/${m[1]}`;
    if ((m = url.match(/rutube\.ru\/video\/([\w]+)/))) return `https://rutube.ru/play/embed/${m[1]}`;
    if ((m = url.match(/vk(?:video)?\.(?:com|ru)\/video(-?\d+)_(\d+)/))) return `https://vk.com/video_ext.php?oid=${m[1]}&id=${m[2]}&hd=2`;
    return null;
  }

  /* Опубликованные мероприятия, новые сверху */
  const published = data => (data.events || []).filter(e => !e.draft).sort((a, b) => b.date.localeCompare(a.date));

  /* Главное мероприятие: закреплённое, иначе самое свежее */
  const featured = list => list.find(e => e.pinned) || list[0];

  /* Цифры в шапке страницы — считаются из данных */
  function stats(list) {
    const people = list.reduce((s, e) => s + (Number(e.participants) || 0), 0);
    const sec = list.reduce((s, e) => s + durSec(e.video?.duration), 0);
    const cities = new Set(list.filter(e => !e.online && e.city).map(e => e.city.trim()));
    return { count: list.length, people, hours: Math.round(sec / 3600), cities: cities.size, hasOnline: list.some(e => e.online) };
  }

  const hasVideo = e => !!(e.video && (e.video.url || e.video.duration));

  return { CONFIG, MONTHS, fmtDate, dayMonth, durSec, plural, esc, slug, embedUrl, published, featured, stats, hasVideo, parseDate };
})();
