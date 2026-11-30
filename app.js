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
    const btnS = f.querySelector('button[type=submit]');
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const name = f.nombre.value.trim(), email = f.email.value.trim();
      if (!name || !/^\S+@\S+\.\S+$/.test(email)) {
        msg.className = 'form-msg err'; msg.textContent = 'Revisa tu nombre y tu correo electrónico.';
        (!name ? f.nombre : f.email).focus(); return;
      }
      if (!f.privacidad.checked) {
        msg.className = 'form-msg err'; msg.textContent = 'Necesitamos que aceptes la política de privacidad para responderte.';
        f.privacidad.focus(); return;
      }
      if (f._honey.value) return;
      const ints = [...f.querySelectorAll('input[name=interes]:checked')].map(c => c.value).join(', ') || 'Sin especificar';
      const data = {
        _subject: 'Consulta desde la web: ' + name, _template: 'table', _captcha: 'false',
        nombre: name, empresa: f.empresa.value.trim() || '-', email, interes: ints,
        mensaje: f.mensaje.value.trim() || '-', privacidad: 'Aceptada'
      };
      btnS.disabled = true; msg.className = 'form-msg'; msg.textContent = 'Enviando…';
      try {
        const r = await fetch('https://formsubmit.co/ajax/info@arcnova.es', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data)
        });
        if (!r.ok) throw new Error(r.status);
        f.reset(); msg.textContent = '';
        const ok = document.getElementById('form-ok');
        document.getElementById('form-ok-txt').textContent = 'Gracias, ' + name + '. Hemos recibido tu mensaje y nos pondremos en contacto contigo lo antes posible.';
        f.hidden = true; ok.hidden = false; ok.focus();
      } catch (err) {
        const body = `Nombre: ${name}\nEmpresa: ${data.empresa}\nCorreo: ${email}\nInterés: ${ints}\n\n${data.mensaje}`;
        msg.className = 'form-msg err';
        msg.innerHTML = 'No se ha podido enviar. Escríbenos directamente a <a href="mailto:info@arcnova.es?subject=' +
          encodeURIComponent(data._subject) + '&body=' + encodeURIComponent(body) + '">info@arcnova.es</a>.';
      } finally { btnS.disabled = false; }
    });
    document.getElementById('form-again').addEventListener('click', () => {
      document.getElementById('form-ok').hidden = true; f.hidden = false; f.nombre.focus();
    });
  }
})();
