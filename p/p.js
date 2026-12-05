(function () {
  var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var b = document.body;
  if (reduz || !('IntersectionObserver' in window)) { b.classList.add('pronto', 'sem-anim'); return; }

  // Abertura: entra em sequência
  requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add('pronto'); }); });

  // Nota do Google sobe contando
  var n = document.querySelector('.nota-n');
  if (n) {
    var alvo = parseFloat(n.getAttribute('data-n')), t0 = null, dur = 1100;
    n.textContent = '0,0';
    setTimeout(function () {
      requestAnimationFrame(function passo(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
        n.textContent = (alvo * e).toFixed(1).replace('.', ',');
        if (p < 1) requestAnimationFrame(passo);
      });
    }, 900);
  }

  // Seções aparecem ao rolar
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  document.querySelectorAll('.r').forEach(function (el) { io.observe(el); });

  // Barra de contato do celular sobe depois que o topo saiu da tela
  var barra = document.querySelector('.barra'), hero = document.querySelector('.acoes');
  if (barra && hero) {
    new IntersectionObserver(function (es) {
      barra.classList.toggle('mostra', !es[0].isIntersecting);
    }).observe(hero);
  }
})();
