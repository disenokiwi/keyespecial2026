/* El tablero termina siempre en una fila completa, con su número. Medidas sobre 1288 de ancho. */
for (const hoja of document.querySelectorAll('.hoja')) {
  const Y0 = 86, C = (1288 - 67 - 20) / 14, MARGEN = 20;
  const main = hoja.querySelector('main');
  const plano = hoja.querySelector('.plano');
  const ajustar = () => {
    const u = hoja.clientWidth / 1288;
    if (!u) return;
    const fin = main.offsetTop + main.offsetHeight;
    const filas = Math.max(5, Math.ceil((fin / u - Y0) / C));
    hoja.style.setProperty('--filas', filas);
    hoja.style.height = (Y0 + filas * C + MARGEN) * u + 'px';
    plano.querySelectorAll('.fila-n').forEach(n => n.remove());
    for (let n = 1; n <= filas; n++) {
      const s = document.createElement('span');
      s.className = 'fila-n';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = n;
      s.style.top = (Y0 + (n - .5) * C) / 12.88 + 'cqw';
      plano.append(s);
    }
  };
  new ResizeObserver(ajustar).observe(main);
  addEventListener('resize', ajustar);
  ajustar();
}

/* Las fichas del título caen cuando llegan a la pantalla (no al cargar la página, cuando están fuera de vista). */
for (const fichas of document.querySelectorAll('.plano > img.fichas')) {
  const base = fichas.getAttribute('src');
  if (!('IntersectionObserver' in window)) continue;
  fichas.style.visibility = 'hidden';
  const ver = () => { fichas.style.visibility = ''; };
  new IntersectionObserver((entradas, obs) => {
    if (!entradas.some(x => x.isIntersecting)) return;
    obs.disconnect();
    // otra dirección => el navegador vuelve a cargar el dibujo y la animación empieza ahora
    fichas.addEventListener('load', ver, { once: true });
    fichas.src = base + (base.includes('?') ? '&' : '?') + 'caer=' + Date.now();
    setTimeout(ver, 1500);
  }, { threshold: 0.4 }).observe(fichas);
}
