/* Mapa de viajes: un avión recorre la ruta, deja una banderita en cada destino y sube el marcador. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VEL = 420, PAUSA = .42;                       // unidades del mapa por segundo y pausa en cada escala
  const suave = u => u < .5 ? 2*u*u : 1 - 2*(1-u)*(1-u);

  function iniciar(raiz) {
    const caja = raiz.querySelector('.mapa-viajes');
    if (!caja) return;
    if (raiz._viaje) cancelAnimationFrame(raiz._viaje);
    const svg = caja.querySelector('svg');
    const puntos = svg.querySelector('.puntos');
    const paradas = [...svg.querySelectorAll('.parada')];
    const avion = svg.querySelector('.avion'), giro = svg.querySelector('.giro');
    const cifras = [];                    // las tarjetas por región muestran siempre su cifra final
    const total = raiz.querySelector('[data-total]');
    puntos.replaceChildren();

    const tramos = [...svg.querySelectorAll('.tramo')].map(t => {
      const L = t.getTotalLength(), n = Math.max(2, Math.round(L / 9)), pts = [];
      for (let i = 1; i <= n; i++) {
        const p = t.getPointAtLength(i * L / n), c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', p.y.toFixed(1)); c.setAttribute('r', 2.2); c.setAttribute('class', 'pt');
        puntos.append(c); pts.push(c);
      }
      return { t, L, pts, k: t.dataset.k };
    });
    const mostrarFinal = () => {
      caja.classList.remove('pre');
      puntos.querySelectorAll('.pt').forEach(c => c.classList.add('v'));
      cifras.forEach(b => b.textContent = b.dataset.n);
      if (total) total.textContent = 16;
      const u = tramos[tramos.length - 1], p = u.t.getPointAtLength(u.L), q = u.t.getPointAtLength(u.L - 1);
      avion.style.opacity = 0;
      avion.setAttribute('transform', `translate(${p.x} ${p.y})`);
      giro.setAttribute('transform', `rotate(${Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI})`);
    };
    if (reducir) return mostrarFinal();

    // estado inicial
    caja.classList.add('pre');
    caja.parentElement.scrollLeft = 0;
    paradas.forEach(p => p.classList.remove('on'));
    const cuenta = {}; cifras.forEach(b => { b.textContent = 0; cuenta[b.dataset.reg] = 0; });
    let suma = 0; if (total) total.textContent = 0;
    const inicio = tramos[0].t.getPointAtLength(0);
    avion.style.transition = 'none'; avion.style.opacity = 1;

    let acc = 0.5;
    const ev = tramos.map(d => { const ini = acc, fin = ini + d.L / VEL + .15; acc = fin + PAUSA; return { ini, fin, hecho: false }; });
    const llegar = d => {
      const sube = (p) => {
        p.classList.add('on');
        const n = +p.dataset.n;
        if (n) { cuenta[p.dataset.reg] += n; suma += n;
          const b = cifras.find(x => x.dataset.reg === p.dataset.reg);
          if (b) { b.textContent = cuenta[p.dataset.reg]; b.classList.remove('sube'); void b.offsetWidth; b.classList.add('sube'); }
          if (total) total.textContent = suma; }
      };
      paradas.filter(p => p.dataset.k === d.k || p.dataset.con === d.k).forEach(sube);
    };
    let t0 = null;
    const cuadro = ts => {
      if (!raiz.isConnected) return;
      if (t0 === null) t0 = ts;
      const t = (ts - t0) / 1000;
      let pos = { x: inicio.x, y: inicio.y }, ang = null;
      tramos.forEach((d, i) => {
        const e = ev[i];
        if (t < e.ini) return;
        const u = t >= e.fin ? 1 : suave((t - e.ini) / (e.fin - e.ini));
        const largo = u * d.L, hasta = Math.round(u * d.pts.length);
        for (let j = 0; j < hasta; j++) d.pts[j].classList.add('v');
        const p = d.t.getPointAtLength(largo), q = d.t.getPointAtLength(Math.min(d.L, largo + 1));
        const r = d.t.getPointAtLength(Math.max(0, largo - 1));
        pos = { x: p.x, y: p.y, alt: Math.sin(Math.PI * u) };
        ang = Math.atan2(q.y - r.y, q.x - r.x) * 180 / Math.PI;
        if (u === 1 && !e.hecho) { e.hecho = true; llegar(d); }
      });
      if (ang === null) { const q = tramos[0].t.getPointAtLength(2); ang = Math.atan2(q.y - inicio.y, q.x - inicio.x) * 180 / Math.PI; }
      const rueda = caja.parentElement;                 // en pantallas angostas el mapa se desliza: la cámara sigue al avión
      if (rueda.scrollWidth > rueda.clientWidth + 4) rueda.scrollLeft = pos.x * (svg.getBoundingClientRect().width / svg.viewBox.baseVal.width) - rueda.clientWidth / 2;
      const esc = 1 + .45 * (pos.alt || 0);
      avion.setAttribute('transform', `translate(${pos.x} ${pos.y}) scale(${esc})`);
      giro.setAttribute('transform', `rotate(${ang})`);
      if (t < acc) raiz._viaje = requestAnimationFrame(cuadro);
      else { caja.classList.remove('pre'); caja.classList.add('fin'); avion.style.transition = 'opacity .9s'; avion.style.opacity = 0; }
    };
    caja.classList.remove('fin');
    raiz._viaje = requestAnimationFrame(cuadro);
  }
  window.iniciarViaje = iniciar;

  // el botón "Repetir" también funciona dentro de la vista a pantalla completa
  document.addEventListener('click', e => {
    const b = e.target.closest('.repetir');
    if (!b) return;
    e.stopPropagation();
    iniciar(b.closest('.juego'));
  }, true);

  // arranca solo cuando el mapa entra en pantalla
  document.querySelectorAll('.juego').forEach(j => {
    const caja = j.querySelector('.mapa-viajes');
    if (!caja) return;
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); iniciar(j); } }, { threshold: .5 });
    io.observe(caja);
  });
})();
