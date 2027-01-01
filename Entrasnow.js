/* Anime Spirit extras: load after "script (1).js" */
document.head.insertAdjacentHTML('beforeend', `<style>
  .card { position: relative; }
  #anime-grid .card, #article-list .card { transition: transform .15s, box-shadow .2s; }
  .card:hover { box-shadow: 0 0 24px #a855f7; }
</style>`);

// ---------- filters, Explore and Surprise me ----------
(() => {
  const grid = document.querySelector('#anime-grid');
  document.querySelector('#filters').addEventListener('click', e => {
    const chosen = e.target.closest('[data-genre]');
    if (!chosen) return;
    selectedGenre = chosen.dataset.genre;
    document.querySelectorAll('[data-genre]').forEach(b => b.setAttribute('aria-pressed', b === chosen));
    showAnime();
  });
  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-anime]');
    if (b) openReader(ANIME[b.dataset.anime].title, ANIME[b.dataset.anime].more);
  });
  const spin = document.createElement('button');
  spin.type = 'button'; spin.className = 'btn'; spin.textContent = '🎲 Surprise me';
  document.querySelector('.tools').append(spin);
  spin.onclick = () => {
    spin.disabled = true;
    let turns = 14;
    const timer = setInterval(() => {
      const pick = ANIME[Math.floor(Math.random() * ANIME.length)];
      spin.textContent = '🎲 ' + pick.title;
      if (--turns) return;
      clearInterval(timer);
      spin.disabled = false;
      openReader('Watch this: ' + pick.title, pick.more);
    }, 90);
  };
})();

// ---------- 3D tilt for EVERY card, including ones you add later ----------
(() => {
  document.addEventListener('pointermove', e => {
    const card = e.target.closest('.card');
    if (!card || e.pointerType !== 'mouse') return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `perspective(700px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) scale(1.02)`;
  });
  document.addEventListener('pointerout', e => {
    const card = e.target.closest('.card');
    if (card && !card.contains(e.relatedTarget)) card.style.transform = '';
  });
})();