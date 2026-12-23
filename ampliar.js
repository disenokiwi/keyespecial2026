/* Clic en un gráfico: se abre a pantalla completa. Otro clic, la X o Esc: se cierra. */
const dlg = document.querySelector('dialog.completa');
const zona = dlg.querySelector('div');
const abrir = juego => {
  const copia = juego.cloneNode(true);
  copia.querySelector('.ampliar')?.remove();
  zona.replaceChildren(copia);
  zona.style.cssText = '';
  dlg.showModal();
  dlg.scrollTop = 0;
  if (innerWidth > 700) {
    // escritorio: el gráfico se rehace en formato horizontal (1280 px; las listas de barras, 860 px) y se reduce hasta que quepa entero en pantalla
    const D = copia.querySelector('.fila, .drow, .podio') ? 860 : 1280;   // listas de barras: más angostas; gráficos de ejes: horizontales
    zona.style.cssText = `padding:0;width:${D}px`;
    const k = Math.max(.45, Math.min((innerWidth - 70) / D, (innerHeight - 70) / copia.offsetHeight, 1.2));
    zona.style.zoom = k;
  } else {
    // móvil: ancho de la pantalla y se desplaza hacia abajo
    const k = Math.max((innerWidth - 28) / copia.offsetWidth, 1);
    zona.style.zoom = k;
    zona.style.width = 100 / k + '%';
  }
  window.iniciarViaje?.(copia);   // el mapa de viajes vuelve a recorrerse en pantalla completa
};
document.querySelectorAll('.juego').forEach(j => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'ampliar'; b.textContent = '⤢';
  b.setAttribute('aria-label', 'Ver en pantalla completa');
  j.prepend(b);
  j.addEventListener('click', () => abrir(j));
});
dlg.addEventListener('click', () => dlg.close());
