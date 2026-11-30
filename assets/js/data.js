/* Контент сайта. Позже эти данные будут приходить из CMS. */
const GC_ORIGIN = "https://gilbert-club.ru";

window.GC_AUTHORS = [
  { name: "Валерий Луньков",       photo: "/images/pages/home/user-lunkov-vd.jpg",         role: "Сооснователь" },
  { name: "Екатерина Люсина",      photo: "/images/pages/home/user-lusina-eo.jpg",          role: "Сооснователь" },
  { name: "Игорь Тихонов",         photo: "/files/sppagebuilder/pages/home/dr-tixonov-in.webp", role: "Сооснователь" },
  { name: "Наталья Трофимовская",  photo: "/images/pages/home/user-trofimovskaya-ni.jpg",   role: "Сооснователь" },
  { name: "Александр Аверин",      photo: "/files/sppagebuilder/pages/home/dr-averin-aa.jpg", role: "Команда сайта" },
  { name: "Мария Дюжева",          photo: "/images/pages/home/user-dujeva-m.jpg",           role: "Команда сайта" },
  { name: "Станислава Захарова",   photo: "/images/pages/home/user-zaxarova-sa.jpg",        role: "Команда клуба" },
  { name: "Павел Гележе",          photo: "/files/sppagebuilder/pages/home/authors/dr-gelege-p.jpg", role: "Автор" },
  { name: "Кирилл Нежданов",       photo: "/images/pages/home/user-nejdanov-ks.jpg",        role: "Автор" },
  { name: "Екатерина Пазенко",     photo: "/images/pages/home/user-pazenko-ev.jpg",         role: "Автор" },
  { name: "Мария Прашнова",        photo: "/files/sppagebuilder/pages/home/dr-prashnova-mk.jpg", role: "Автор" },
  { name: "Вероника Гомонова",     photo: "/files/sppagebuilder/pages/home/dr-gomonova-vp.jpg", role: "Автор" },
  { name: "Александр Сушков",      photo: "/files/sppagebuilder/pages/home/authors/dr-sushkov-ai.jpg", role: "Автор" },
  { name: "Екатерина Федосьина",   photo: "/files/sppagebuilder/pages/home/authors/dr-fedosins-ea.jpg", role: "Автор" },
  { name: "Олжас Абдрахманов",     photo: "/files/sppagebuilder/pages/home/authors/dr-abdraxmanov-ob.jpg", role: "Автор" },
  { name: "Наталья Воронкова",     photo: "/images/pages/home/user-voronkova.nv.jpg",       role: "Автор" },
  { name: "Нино Вачеишвили",       photo: "/images/pages/home/user-vacheshvili-ng.jpg",     role: "Автор" },
  { name: "Юлия Малиновская",      photo: "/images/pages/home/user-malinovskaya-jo.jpg",    role: "Автор" },
  { name: "Екатерина Старостина",  photo: "/images/pages/home/user-starostina-ei.jpg",      role: "Автор" },
].map(a => ({ ...a, photo: GC_ORIGIN + a.photo }));

window.GC_photoOf = name => (window.GC_AUTHORS.find(a => a.name.split(" ")[1] && name.includes(a.name.split(" ")[1])) || {}).photo;

window.GC_PARTNERS = [
  "logo-rheumatologist-talks-750x500.png", "logo-fond-xolangiokarcinoma-750x500.png",
  "logo-iqdoc-750x500.png", "logo-ropip-750x500.png", "logo-mosop-750x500.png",
].map(f => GC_ORIGIN + "/files/sppagebuilder/pages/home/partners/" + f);
