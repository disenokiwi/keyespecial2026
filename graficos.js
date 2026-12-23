/* Los gráficos se animan una vez, cuando llegan a la pantalla: las líneas se dibujan, las barras crecen y la dona se llena.
   Todo parte del gráfico ya dibujado; el script solo le pone un estado inicial (g-pre) y lo suelta al verlo (g-go). */
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const juegos = [...document.querySelectorAll('.juego')].filter(j => !j.querySelector('.mapa-viajes'));   // el mapa de viajes ya tiene su animación
  const NS = 'http://www.w3.org/2000/svg';

  const preparar = j => {
    j.classList.add('g-pre');
    let n = 0;
    const paso = (el, d) => el.style.setProperty('--d', (d ?? n++ * 0.07).toFixed(2) + 's');

    // barras horizontales (listas): crecen desde la izquierda, una tras otra
    j.querySelectorAll('.barra, .fichero').forEach(b => { b.classList.add('g-x'); paso(b, n++ * 0.09); });
    n = 0;
    j.querySelectorAll('.fila b, .fila .pista b').forEach(b => { b.classList.add('g-fade'); paso(b, 0.5 + n++ * 0.09); });

    // barras divergentes (previsión por industria): salen desde la línea del cero
    j.querySelectorAll('.drow').forEach((fila, k) => {
      const cero = fila.querySelector('.dtr s'), v = fila.querySelector('.dv'), num = fila.querySelector('.dn');
      if (!cero || !v) return;
      const sobreCero = Math.abs(parseFloat(v.style.left) - parseFloat(cero.style.left)) < 0.5;
      v.classList.add('g-x'); v.style.transformOrigin = sobreCero ? 'left center' : 'right center'; paso(v, k * 0.07);
      if (num) { num.classList.add('g-fade'); paso(num, 0.45 + k * 0.07); }
    });

    // gráficos de ejes (svg)
    j.querySelectorAll('svg').forEach(svg => {
      if (svg.closest('.circ, .peones, .dona')) return;
      const lineas = svg.querySelectorAll('polyline');
      const eje = svg.querySelector('path[d^="M"][stroke]');
      const y0 = eje ? parseFloat((eje.getAttribute('d').match(/^M[\d.]+ ([\d.]+)H/) || [])[1]) : NaN;
      let k = 0;
      lineas.forEach((l, i) => { l.setAttribute('pathLength', '1'); l.classList.add('g-linea'); paso(l, i * 0.35); });
      svg.querySelectorAll('rect').forEach(r => {
        if (lineas.length) { r.classList.add('g-fade'); paso(r, 0); return; }   // en un gráfico de líneas, los rectángulos son fondos
        const y = parseFloat(r.getAttribute('y')), h = parseFloat(r.getAttribute('height'));
        if (!(h > 0)) return;
        const cuelga = !isNaN(y0) && Math.abs(y - y0) < 1;                       // barras negativas cuelgan del eje
        r.classList.add('g-y'); r.style.transformOrigin = cuelga ? 'center top' : 'center bottom'; paso(r, k++ * 0.07);
      });
      svg.querySelectorAll('circle').forEach((c, i) => { c.classList.add('g-punto'); paso(c, 0.5 + (i % 12) * 0.07); });
      svg.querySelectorAll('text.gval, text.gpct').forEach((t, i) => { t.classList.add('g-fade'); paso(t, 0.6 + i * 0.05); });
    });

    // dona: cada tramo se dibuja a continuación del anterior
    j.querySelectorAll('.dona svg > circle[stroke-dasharray]').forEach(c => {
      const [a, b] = c.getAttribute('stroke-dasharray').split(/\s+/).map(Number);
      c._final = c.getAttribute('stroke-dasharray'); c._largo = a;
      c.setAttribute('stroke-dasharray', `0 ${a + b}`);
    });

    // reparto (barra apilada): se descubre de izquierda a derecha
    j.querySelectorAll('.reparto > div').forEach(d => d.classList.add('g-barrido'));
    // peones: aparecen de uno en uno
    j.querySelectorAll('.peon').forEach((p, i) => { p.classList.add('g-punto'); paso(p, i * 0.06); });
    // mapas
    j.querySelectorAll('.mapas img').forEach((m, i) => { m.classList.add('g-mapa'); paso(m, i * 0.2); });
  };

  const soltar = j => {
    j.classList.remove('g-pre'); j.classList.add('g-go');
    let t = 0;
    j.querySelectorAll('.dona svg > circle[stroke-dasharray]').forEach(c => {
      c.style.transition = `stroke-dasharray .7s ease ${t}s`; t += 0.55;
      requestAnimationFrame(() => requestAnimationFrame(() => c.setAttribute('stroke-dasharray', c._final)));
    });
  };

  juegos.forEach(preparar);
  const ver = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    ver.unobserve(e.target);
    soltar(e.target);
  }), { threshold: 0.3 });
  juegos.forEach(j => ver.observe(j));
})();
