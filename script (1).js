/* =============== EASY EDIT AREA =============== */
const SOCIAL = {
  instagram: "https://www.instagram.com/anime_spirit.awakened/",
  discord: "", // Add your Discord invite URL when ready.
  email: ""    // Add an email address when ready, e.g. "hello@example.com".
};

// Keep image paths blank to use the built-in character-symbol artwork.
// Add only image files you own or have permission to use.
const ANIME = [
  {
    title: "Naruto",
    genre: "Action, adventure",
    symbol: "忍",
    image: "https://i.pinimg.com/736x/6d/11/d4/6d11d48173bd0d3e7420b86ea4b0b93b.jpg",
    text: "A lonely young ninja works to earn his village's respect.",
    more: "Start here for a long story about rivalry, friendship and never giving up.",
  },

  {
    title: "Naruto: Shippuden",
    genre: "Action, adventure",
    symbol: "忍",
    image: "https://i.pinimg.com/736x/a8/4e/79/a84e79ad5d11991ee4a827ebd3284d70.jpg",
    text: "A lonely young ninja works to earn his village's respect.",
    more: "Start here for a long story about rivalry, friendship and never giving up."
  },
  {
    title: "Jujutsu Kaisen",
    genre: "Action, dark fantasy",
    symbol: "呪",
    image: "https://i.pinimg.com/1200x/99/ef/83/99ef837028463d4f940b63c2b288222b.jpg",
    text: "A student is pulled into a world of curses and sorcerers.",
    more: "A good pick if you like sharp fights and a darker mood."
  },
  {
    title: "One Piece",
    genre: "Adventure, fantasy",
    symbol: "海",
    image: "https://i.pinimg.com/736x/45/90/b0/4590b028f7473f6c91abcf14e58c6da8.jpg",
    text: "Luffy and his crew sail in search of a legendary treasure.",
    more: "Pick this for huge world-building and a crew you grow attached to."
  }
];

// // ===== SLIDER SECTION: one block = one slide =====
// // image = background, logo = left panel, about = right panel, color = glow
// const SLIDES = [
//   {
//     title: "Naruto", genre: "Action, adventure", color: "#f97316",
//     image: "https://i.pinimg.com/736x/6d/11/d4/6d11d48173bd0d3e7420b86ea4b0b93b.jpg",
//     logo: "",
//     about: "A lonely young ninja works to earn his village's respect. A long story about rivalry and friendship."
//   },
//   {
//     title: "Naruto: Shippuden", genre: "Action, adventure", color: "#38bdf8",
//     image: "https://i.pinimg.com/736x/a8/4e/79/a84e79ad5d11991ee4a827ebd3284d70.jpg",
//     logo: "",
//     about: "Naruto returns older and stronger. The stakes rise as he fights to bring back his friend."
//   },
//   {
//     title: "Jujutsu Kaisen", genre: "Action, dark fantasy", color: "#a855f7",
//     image: "https://i.pinimg.com/1200x/99/ef/83/99ef837028463d4f940b63c2b288222b.jpg",
//     logo: "",
//     about: "A student is pulled into a world of curses and sorcerers. Expect sharp fights and a darker mood."
//   },
//   {
//     title: "One Piece", genre: "Adventure, fantasy", color: "#e50914",
//     image: "https://i.pinimg.com/736x/45/90/b0/4590b028f7473f6c91abcf14e58c6da8.jpg",
//     logo: "",
//     about: "Luffy and his crew sail in search of a legendary treasure across a huge world."
//   }
// ];

// Anime characters for the 2nd section. Copy a block to add more, with a new slug.
const ARTICLES = [
  {
    slug: "naruto-uzumaki", title: "Naruto Uzumaki", from: "Naruto", symbol: "忍", image: "https://i.pinimg.com/736x/0a/5a/d4/0a5ad48884e7b8660792f7e53c47e3c0.jpg",
    text: "A cheerful ninja who never gives up.",
    body: "He dreams of becoming Hokage and earning his village's respect."
  },
  {
    slug: "satoru-gojo", title: "Satoru Gojo", from: "Jujutsu Kaisen", symbol: "呪", image: "https://i.pinimg.com/736x/30/80/0e/30800ebf6193a2a3ae19c7050948dd8e.jpg",
    text: "A playful and very powerful sorcerer.",
    body: "He teaches at Jujutsu High and wants to raise a stronger generation."
  },
  {
    slug: "monkey-d-luffy", title: "Monkey D. Luffy", from: "One Piece", symbol: "海", image: "https://i.pinimg.com/736x/39/79/ef/3979efc9ca08b9224256e7bdffa02dfc.jpg",
    text: "A rubber-bodied pirate chasing a big dream.",
    body: "He sails with his crew to find the One Piece and become King of the Pirates."
  }
];

// Add real people here when you are ready, e.g. { name: "Name", role: "Founder" }.
const TEAM = [];
/* ============= END OF EDIT AREA ============= */

const $ = (selector) => document.querySelector(selector);
const art = (item) => item.image
  ? `<img class="art" src="${item.image}" alt="${item.title || "Anime"} artwork" loading="lazy" onerror="this.outerHTML='<div class=&quot;art&quot; aria-hidden=&quot;true&quot;>${item.symbol}</div>'">`
  : `<div class="art" aria-hidden="true">${item.symbol}</div>`;

// Anime search and genre filter.
let selectedGenre = "All";
const genres = ["All", ...new Set(ANIME.flatMap((anime) =>
  anime.genre.split(",").map((part) => part.trim().toLowerCase())
))];

$("#filters").innerHTML = genres.map((value) => {
  const label = value === "All" ? "All" : value.replace(/\b\w/g, (letter) => letter.toUpperCase());
  return `<button class="btn ghost" type="button" data-genre="${value}" aria-pressed="${value === selectedGenre}">${label}</button>`;
}).join("");

function showAnime() {
  const query = $("#top-search-input").value.trim().toLowerCase();
  // Keep the original blank-title data entry intact, but do not show an empty card.
  const matches = ANIME.filter((anime) => {
    const title = String(anime.title || "").trim();
    if (!title) return false;
    const genreList = anime.genre.toLowerCase().split(",").map((part) => part.trim());
    return `${title} ${anime.genre} ${anime.text}`.toLowerCase().includes(query) &&
      (selectedGenre === "All" || genreList.includes(selectedGenre));
  });

  $("#anime-grid").innerHTML = matches.map((anime) => `
    <article class="card">
      ${art(anime)}
      <h3>${anime.title}</h3>
      <span class="genre">${anime.genre}</span>
      <p>${anime.text}</p>
      <button class="btn ghost" type="button" data-anime="${ANIME.indexOf(anime)}">Explore ${anime.title}</button>
    </article>
  `).join("");
  $("#empty").hidden = matches.length > 0;
}

$("#top-search-input").addEventListener("input", showAnime);
$("#top-search-input").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    location.hash = "#anime";
    $("#top-search-input").focus();
  }
});
document.querySelectorAll("[data-focus-search]").forEach((control) => {
  control.addEventListener("click", (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => $("#top-search-input").focus(), 350);
  });
});
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    $("#top-search-input").focus();
  }
});
showAnime();

// Anime characters.
document.head.insertAdjacentHTML("beforeend", "<style>#article-list .art { aspect-ratio: 3/3.6 }</style>");
$("#article-list").innerHTML = ARTICLES.map((article) => `
  <article class="card">
    ${art(article)}
    <span class="genre">${article.from}</span>
    <h3>${article.title}</h3>
    <p>${article.text}</p>
    <a class="btn ghost" href="#article/${article.slug}">About ${article.title}</a>
  </article>
`).join("");

// Team section remains optional until real team details are supplied.
$("#team").innerHTML = TEAM.map((member) =>
  `<div class="member"><h3>${member.name}</h3><p>${member.role}</p></div>`
).join("");

// Social links: hide links whose destinations have not been configured.
document.querySelectorAll("[data-social]").forEach((link) => {
  const type = link.dataset.social;
  const destination = SOCIAL[type];
  if (!destination) {
    link.hidden = true;
    return;
  }
  link.href = type === "email" ? `mailto:${destination}` : destination;
  if (type !== "email") {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
});
if (!SOCIAL.discord && !SOCIAL.instagram) $("#community-note").hidden = false;

// Popup and shareable article links.
const reader = $("#reader");
function openReader(title, body) {
  $("#reader-title").textContent = title;
  $("#reader-body").textContent = body;
  if (!reader.open) reader.showModal();
}
function closeReader() {
  if (reader.open) reader.close();
}
function route() {
  const article = ARTICLES.find((item) => location.hash === `#article/${item.slug}`);
  if (article) openReader(article.title, article.body);
  else if (reader.open) closeReader();
}
addEventListener("hashchange", route);
reader.addEventListener("close", () => {
  if (location.hash.startsWith("#article/")) {
    history.replaceState(null, "", `${location.pathname}${location.search}#articles`);
  }
});
$(".reader-close").addEventListener("click", closeReader);
reader.addEventListener("click", (event) => {
  if (event.target === reader) closeReader();
});
route();

// Back-to-top control and footer year.
const toTop = $("#to-top");
addEventListener("scroll", () => {
  toTop.hidden = window.scrollY < 500;
}, { passive: true });
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
$("#year").textContent = new Date().getFullYear();

// Reveal sections as they enter the viewport. Without IntersectionObserver, content stays visible.
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  });
  document.querySelectorAll(".reveal").forEach((section) => observer.observe(section));
} else {
  document.querySelectorAll(".reveal").forEach((section) => section.classList.add("is-visible"));
}
// 3D tilt effect for anime cards
document.addEventListener('pointermove', e => {
  const card = e.target.closest('#anime-grid .card');
  if (!card) return;

  const r = card.getBoundingClientRect();

  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;

  card.style.transform =
    `perspective(800px) rotateY(${x * 15}deg) rotateX(${-y * 15}deg) scale(1.03)`;
});

document.addEventListener('pointerout', e => {
  const card = e.target.closest('#anime-grid .card');

  if (card && !card.contains(e.relatedTarget)) {
    card.style.transform = '';
  }
});
// =============== PERMANENT NAVBAR CONTROLS ===============

(() => {
  // EASY EDIT AREA
  const NAV_BUTTONS = {
    snow: "❄️",
    volume: "🔊",
    snowLabel: "Toggle Snow",
    volumeLabel: "Change Volume"
  };

  const style = document.createElement("style");
  style.textContent = `
        #nav-controls {
            display: flex;
            align-items: center;
            gap: 9px;
            margin-left: 14px;
            flex-shrink: 0;
        }

        #nav-controls button {
            position: relative;
            width: 40px;
            height: 40px;
            display: grid;
            place-items: center;
            border: 1px solid #a855f7;
            border-radius: 50%;
            background: #15131c;
            color: white;
            font-size: 19px;
            cursor: pointer;
            transition: .2s ease;
        }

        #nav-controls button:hover {
            background: #a855f7;
            box-shadow: 0 0 16px #a855f7;
            transform: translateY(-2px);
        }

        #nav-controls button.off::after {
            content: "";
            position: absolute;
            width: 25px;
            height: 3px;
            background: #e50914;
            transform: rotate(45deg);
            border-radius: 5px;
        }

        @media (max-width: 800px) {
            #nav-controls {
                margin-left: auto;
                margin-right: 8px;
                gap: 6px;
            }

            #nav-controls button {
                width: 35px;
                height: 35px;
                font-size: 17px;
            }
        }
    `;
  document.head.appendChild(style);

  const nav = document.querySelector(".nav");
  if (!nav || document.querySelector("#nav-controls")) return;

  const controls = document.createElement("div");
  controls.id = "nav-controls";

  const snowButton = document.createElement("button");
  snowButton.type = "button";
  snowButton.textContent = NAV_BUTTONS.snow;
  snowButton.title = NAV_BUTTONS.snowLabel;
  snowButton.setAttribute("aria-label", NAV_BUTTONS.snowLabel);

  const volumeButton = document.createElement("button");
  volumeButton.type = "button";
  volumeButton.textContent = NAV_BUTTONS.volume;
  volumeButton.title = NAV_BUTTONS.volumeLabel;
  volumeButton.setAttribute("aria-label", NAV_BUTTONS.volumeLabel);

  controls.append(snowButton, volumeButton);
  nav.appendChild(controls);

  function connectWinter() {
    const winter = window.AnimeSpiritWinter;
    if (!winter) return false;

    snowButton.classList.toggle("off", !winter.isSnowOn());
    return true;
  }

  snowButton.addEventListener("click", () => {
    const winter = window.AnimeSpiritWinter;
    if (!winter) return;

    const active = winter.toggleSnow();
    snowButton.classList.toggle("off", !active);
  });

  volumeButton.addEventListener("click", () => {
    const winter = window.AnimeSpiritWinter;
    if (!winter) return;

    const soundOn = winter.toggleSound();
    volumeButton.textContent = soundOn ? "🔊" : "🔇";
    volumeButton.classList.toggle("off", !soundOn);
  });

  window.addEventListener("anime-spirit-winter-ready", connectWinter);
  connectWinter();
})();

// =============== SLIDER (content: SLIDES list at the top) ===============
document.head.insertAdjacentHTML('beforeend', `<style>
  #spotlight { --accent: #e50914; position: relative; isolation: isolate; overflow: hidden; margin-top: 56px;
    display: grid; grid-template-columns: 1fr 1.3fr; gap: 18px; padding: 28px 28px 64px; border-radius: 18px;
    border: 1px solid var(--accent); box-shadow: 0 0 40px -12px var(--accent); transition: border-color .8s, box-shadow .8s; }
  .sl-bg { position: absolute; inset: -30px; z-index: -1; background: center / cover; filter: blur(12px) brightness(.45); }
  .sl-panel { min-height: 230px; display: flex; flex-direction: column; justify-content: center; align-items: flex-start;
    gap: 12px; padding: 24px; border-radius: 14px; background: #0009; border: 1px solid #ffffff22; }
  .sl-logo { align-items: center; text-align: center; text-shadow: 0 0 24px var(--accent);
    font: 800 clamp(2rem, 4.5vw, 3.6rem)/1.05 "Bricolage Grotesque", sans-serif; }
  .sl-logo img { max-width: 100%; max-height: 180px; }
  .sl-nav { position: absolute; bottom: 16px; left: 0; right: 0; display: flex; justify-content: center; gap: 8px; }
  .sl-nav button { min-width: 12px; height: 12px; border: 0; border-radius: 8px; background: #fff6; color: #fff; cursor: pointer; }
  .sl-nav button[aria-current="true"] { min-width: 32px; background: var(--accent); }
  .sl-nav .sl-arrow { width: 32px; height: 32px; margin-top: -10px; background: #000a; font-size: 1.2rem; }
  @media (max-width: 700px) {
    #spotlight { grid-template-columns: 1fr; padding: 16px 16px 64px; }
    .sl-panel { min-height: 170px; }
  }
</style>`);

// ---------- slider under the banner (built from your ANIME list) ----------
(() => {
  const list = SLIDES.filter(a => a.title);
  const hero = document.querySelector('#home');
  if (!hero || !list.length) return;
  const colors = ['#f97316', '#38bdf8', '#a855f7', '#e50914', '#22c55e'];

  hero.insertAdjacentHTML('afterend', `<section id="spotlight" class="wrap" aria-label="Anime spotlight">
    <div class="sl-bg"></div>
    <div class="sl-panel sl-logo"></div>
    <div class="sl-panel sl-about"><h3></h3><span class="genre"></span><p></p><button type="button" class="btn">EXPLORE</button></div>
    <div class="sl-nav"></div>
  </section>`);

  const box = document.querySelector('#spotlight');
  const find = s => box.querySelector(s);
  const bg = find('.sl-bg'), logo = find('.sl-logo'), nav = find('.sl-nav');
  let now = 0;

  function show(i) {
    now = (i + list.length) % list.length;
    const a = list[now], color = a.color || colors[now % colors.length];
    box.style.setProperty('--accent', color);
    bg.style.backgroundImage = `linear-gradient(120deg, ${color}88, transparent), url("${a.image}")`;
    logo.textContent = a.title;
    if (a.logo) {
      const img = new Image();
      img.alt = a.title + ' logo';
      img.onload = () => { if (list[now] === a) logo.replaceChildren(img); };
      img.src = a.logo;
    }
    find('h3').textContent = a.title;
    find('.genre').textContent = a.genre;
    find('p').textContent = a.about;
    bg.animate([{ opacity: 0 }, { opacity: 1 }], 800);
    box.querySelectorAll('.sl-panel').forEach((p, n) => p.animate(
      [{ opacity: 0, translate: n ? '40px' : '-40px' }, { opacity: 1, translate: '0' }], { duration: 600, easing: 'ease-out' }));
    nav.querySelectorAll('[data-slide]').forEach((d, n) => d.setAttribute('aria-current', n === now));
  }

  function control(label, text, fn) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = text; b.setAttribute('aria-label', label); b.onclick = fn;
    nav.append(b);
    return b;
  }
  control('Previous', '‹', () => show(now - 1)).className = 'sl-arrow';
  list.forEach((a, n) => control(a.title, '', () => show(n)).dataset.slide = n);
  control('Next', '›', () => show(now + 1)).className = 'sl-arrow';
  find('.sl-about .btn').onclick = () => openReader(list[now].title, list[now].about);
  show(0);

  // change every 5 seconds, but wait while the visitor is looking at it
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    setInterval(() => { if (!box.matches(':hover, :focus-within') && !document.hidden) show(now + 1); }, 5000);
})();