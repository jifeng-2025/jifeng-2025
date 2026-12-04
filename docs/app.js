const games = window.GAMES.filter(game => game.availability !== 'maintenance');
const pageSize = 9;
const featured = ['fable-173', 'fable-398', 'fable-379', 'fable-401', 'fable-131', 'fable-329'];
const featuredGames = featured.map(art => games.find(game => game.art === art)).filter(Boolean);
const directoryGames = games.filter(game => game.collection === 'threejs');
const topPicks = [...directoryGames.slice(0, 6), ...featuredGames];
const orderedGames = [...topPicks, ...games.filter(game => !topPicks.includes(game))];

const grid = document.querySelector('#games');
const search = document.querySelector('#search');
const more = document.querySelector('#more');
const random = document.querySelector('#random');
const filters = [...document.querySelectorAll('[data-filter]')];
let filter = 'all';
let limit = pageSize;

function matchingGames() {
  const term = search.value.trim().toLocaleLowerCase();
  return orderedGames.filter(game => {
    let matchesFilter = filter === 'all' || game.category === filter;
    if (filter === 'fable') matchesFilter = game.model === 'Fable 5.2';
    if (filter === 'threejs') matchesFilter = game.collection === 'threejs';
    const text = [game.title, game.genre, game.author, game.mode, game.model, game.collection].join(' ');
    return matchesFilter && text.toLocaleLowerCase().includes(term);
  });
}

function gameCard(game) {
  const card = document.createElement('article');
  card.className = 'game-card';
  const image = game.image || (game.art === 'hex' ? 'hex-art' : game.art) + '.jpg';
  const label = game.model || game.mode;
  const model = label ? `<span class="model-badge">${label}</span>` : '';
  card.innerHTML = `
    <a class="game-cover cover-${game.art}" href="${game.url}" target="_blank" rel="noopener noreferrer" aria-label="试玩 ${game.title}">
      <img src="images/${image}" alt="${game.title}${game.art === 'hex' ? '角色原画' : '游戏画面'}" loading="lazy">
    </a>
    <div class="card-body">
      <div class="game-meta"><span>${game.genre}</span>${model}</div>
      <h3>${game.title}</h3>
      <p>${game.desc}</p>
      <div class="game-links">
        <a class="play-link" href="${game.url}" target="_blank" rel="noopener noreferrer" aria-label="在线试玩 ${game.title}">在线试玩 ↗</a>
        <a class="author-link" href="${game.source}" target="_blank" rel="noopener noreferrer" title="${game.mode}">${game.author} ↗</a>
      </div>
    </div>`;
  return card;
}

function render({ append = false } = {}) {
  const matching = matchingGames();
  const visible = matching.slice(0, limit);
  if (append) {
    const added = visible.slice(grid.children.length).map(gameCard);
    grid.append(...added);
    added[0]?.querySelector('a').focus();
  } else {
    grid.replaceChildren(...visible.map(gameCard));
  }
  document.querySelector('#empty').hidden = matching.length > 0;
  document.querySelector('#count').textContent = `已显示 ${visible.length} / ${matching.length} 款`;
  random.disabled = matching.length === 0;
  more.hidden = visible.length === matching.length;
  more.textContent = `加载更多游戏（还有 ${matching.length - visible.length} 款）`;
}

function restart() {
  limit = pageSize;
  render();
}

filters.forEach(button => button.addEventListener('click', () => {
  filter = button.dataset.filter;
  filters.forEach(option => {
    option.classList.toggle('active', option === button);
    option.setAttribute('aria-pressed', String(option === button));
  });
  restart();
}));
search.addEventListener('input', restart);
more.addEventListener('click', () => {
  limit += pageSize;
  render({ append: true });
});
random.addEventListener('click', () => {
  const matching = matchingGames();
  if (matching.length) {
    const chosen = matching[Math.floor(Math.random() * matching.length)];
    window.open(chosen.url, '_blank', 'noopener,noreferrer');
  }
});
const maintenance = document.querySelector('#maintenance');
const offlineGames = window.GAMES.filter(game => game.availability === 'maintenance');
if (offlineGames.length) {
  maintenance.hidden = false;
  maintenance.append('站点维护中：');
  offlineGames.forEach((game, index) => {
    if (index) maintenance.append('、');
    const link = document.createElement('a');
    link.href = game.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = game.title;
    maintenance.append(link);
  });
}
document.querySelector('[data-total]').textContent = games.length;
document.querySelector('[data-threejs-total]').textContent = directoryGames.length;
document.querySelector('[data-fable-total]').textContent = games.filter(game => game.model === 'Fable 5.2').length;
render();
