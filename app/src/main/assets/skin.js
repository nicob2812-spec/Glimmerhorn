// skin.js – hält den Feed unter dem Auftrags-Tracker, damit nichts überlappt
(function () {
  const feed = document.getElementById('feed'), tr = document.getElementById('tracker'), info = document.querySelector('.info'), game = document.getElementById('game');
  if (!feed || !tr) return;
  function place() {
    if (game.classList.contains('lefty')) { feed.style.top = ''; return; }
    const g = game.getBoundingClientRect();
    const r = (tr.offsetParent && !tr.hidden && tr.offsetHeight) ? tr.getBoundingClientRect() : info.getBoundingClientRect();
    const top = Math.round(r.bottom - g.top + 6);
    if (feed.__t !== top) { feed.__t = top; feed.style.top = top + 'px'; }
  }
  setInterval(place, 300); window.addEventListener('resize', place); place();
})();
