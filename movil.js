/* Celular: cada gráfico conserva el diseño de computadora (666 px) y se reduce al ancho disponible. */
(function () {
  var raiz = document.documentElement, ANCHO = 666;
  if (Math.min(screen.width, innerWidth || screen.width) > 700) return;
  raiz.classList.add('movil');
  function ajustar() {
    document.querySelectorAll('.juego').forEach(function (j) {
      if (j.closest('dialog')) return;
      var p = j.parentElement, e = getComputedStyle(p),
          libre = p.clientWidth - parseFloat(e.paddingLeft) - parseFloat(e.paddingRight);
      if (libre <= 0) return;
      j.style.width = ANCHO + 'px';
      j.style.zoom = Math.min(1, libre / ANCHO);
    });
  }
  document.addEventListener('DOMContentLoaded', ajustar);
  addEventListener('load', ajustar);
  addEventListener('resize', ajustar);
})();
