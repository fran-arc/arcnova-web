(() => {
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  // mobile menu
  const btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });

  // reveal
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  document.querySelectorAll('.rv, #timeline').forEach(el => io.observe(el));

  // agent console loop
  const steps = [...document.querySelectorAll('#steps li')], count = document.getElementById('count'), bar = document.getElementById('bar');
  const totals = [12, 27, 41, 58, 68];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0;
  const render = () => {
    steps.forEach((s, k) => { s.className = k < i ? 'on done' : k === i ? 'on now' : ''; });
    const n = i === 0 ? 0 : totals[Math.min(i, totals.length) - 1];
    count.textContent = `${n} / 68`; bar.style.width = `${(n / 68) * 100}%`;
  };
  if (reduce) { i = steps.length; render(); return setupForm(); }
  render();
  setInterval(() => { i = i >= steps.length ? 0 : i + 1; render(); }, 1600);
  setupForm();

  function setupForm() {
    const f = document.getElementById('form'), msg = document.getElementById('form-msg');
    f.addEventListener('submit', e => {
      e.preventDefault();
      const name = f.nombre.value.trim(), email = f.email.value.trim();
      if (!name || !/^\S+@\S+\.\S+$/.test(email)) {
        msg.className = 'form-msg err'; msg.textContent = 'Revisa tu nombre y tu correo electrónico.';
        (!name ? f.nombre : f.email).focus(); return;
      }
      const ints = [...f.querySelectorAll('input[name=interes]:checked')].map(c => c.value).join(', ') || 'Sin especificar';
      const body = `Nombre: ${name}\nEmpresa: ${f.empresa.value.trim() || '-'}\nCorreo: ${email}\nInterés: ${ints}\n\n${f.mensaje.value.trim()}`;
      const href = `mailto:francisco@arcnova.es?subject=${encodeURIComponent('Consulta desde la web · ' + name)}&body=${encodeURIComponent(body)}`;
      msg.className = 'form-msg'; msg.textContent = 'Abriendo tu correo con el mensaje preparado…';
      window.open(href, '_blank') || (location.href = href);
    });
  }
})();
