(() => {
  const bar = document.getElementById('cookie-bar'); if (!bar) return;
  let seen = false;
  try { seen = document.cookie.split('; ').some(c => c === 'arcnova_aviso=1'); } catch (e) {}
  if (!seen) bar.hidden = false;
  document.getElementById('cookie-ok').addEventListener('click', () => {
    try { document.cookie = 'arcnova_aviso=1; max-age=31536000; path=/; SameSite=Lax'; } catch (e) {}
    bar.hidden = true;
  });
})();
