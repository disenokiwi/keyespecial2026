/* Mapa interactivo de acuerdos comerciales: clic en un país (mapa o botón) muestra su estado y hecho clave. */
(function () {
  document.querySelectorAll('.acuerdos-mapa').forEach(function (raiz) {
    var ini = raiz.querySelector('.acu-ini');
    function elegir(k) {
      raiz.querySelectorAll('[data-k]').forEach(function (n) {
        var on = n.getAttribute('data-k') === k;
        if (n.classList.contains('acu-card')) n.hidden = !on;
        else n.classList.toggle('sel', on);
      });
      if (ini) ini.hidden = true;
    }
    raiz.addEventListener('click', function (ev) {
      var n = ev.target.closest('.pin,.chip,.dest');
      if (n && raiz.contains(n)) elegir(n.getAttribute('data-k'));
    });
    raiz.addEventListener('keydown', function (ev) {
      if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('pin')) {
        ev.preventDefault(); elegir(ev.target.getAttribute('data-k'));
      }
    });
  });
})();
