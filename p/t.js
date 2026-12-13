/* Prévias e demonstrações da Eleven Studio: comportamentos comuns aos modelos. */
(function () {
  var d = document, root = d.documentElement;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm) root.classList.add('calm');

  /* Seções que entram ao rolar. Começa a revelar antes de chegar na tela, e mostra tudo se o
     usuário pular por âncora, para nunca ficar bloco em branco. */
  var items = d.querySelectorAll('.rv');
  function showAll() { items.forEach(function (el) { el.classList.add('on'); }); }
  if (calm || !('IntersectionObserver' in window)) { showAll(); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px 15% 0px', threshold: 0 });
    items.forEach(function (el) { io.observe(el); });
    if (location.hash) showAll();
    d.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a) showAll(); });
    setTimeout(function () { /* rede lenta ou aba em segundo plano: garante que nada fica escondido */
      items.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('on'); });
    }, 1200);
  }
  requestAnimationFrame(function () { d.body.classList.add('pronto'); });

  /* Nota do Google contando até o valor */
  d.querySelectorAll('[data-n]').forEach(function (el) {
    var alvo = parseFloat(el.getAttribute('data-n'));
    if (calm || !alvo) return;
    var t0 = null;
    function passo(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 1100, 1), v = alvo * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(1).replace('.', ',');
      if (p < 1) requestAnimationFrame(passo);
    }
    setTimeout(function () { requestAnimationFrame(passo); }, 500);
  });

  /* Aberto ou fechado agora, pelo fuso da cidade */
  var st = d.querySelector('[data-horario]');
  if (st) {
    try {
      var cfg = JSON.parse(st.getAttribute('data-horario'));
      var txt = st.querySelector('.st-t');
      if (cfg.h24) { st.classList.add('aberto'); txt.textContent = 'Aberto agora · atendimento 24 horas'; }
      else {
        var p = new Intl.DateTimeFormat('en-US', { timeZone: cfg.tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()), o = {};
        p.forEach(function (x) { o[x.type] = x.value; });
        var dia = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
        var m = parseInt(o.hour, 10) * 60 + parseInt(o.minute, 10);
        var hoje = cfg.s[dia] || [], agora = hoje.filter(function (r) { return m >= r[0] && m < r[1]; })[0];
        if (agora) {
          var f = agora[1];
          st.classList.add('aberto');
          txt.textContent = 'Aberto agora · até ' + (f >= 1440 ? 'meia-noite' : Math.floor(f / 60) + 'h' + (f % 60 ? ('0' + f % 60).slice(-2) : ''));
        } else {
          st.classList.add('fechado');
          txt.textContent = cfg.fechado || 'Fechado agora · deixe sua mensagem no WhatsApp';
        }
      }
    } catch (e) {}
  }

  /* Barra fixa de contato no celular: aparece depois da abertura */
  var barra = d.querySelector('.barra'), hero = d.querySelector('.hero');
  if (barra && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { barra.classList.toggle('vis', !es[0].isIntersecting); }, { threshold: 0.1 }).observe(hero);
  } else if (barra) { barra.classList.add('vis'); }

  /* Pedido pelo WhatsApp (modelo Comércio) */
  var ped = d.querySelector('[data-pedido]');
  if (ped) {
    var num = ped.getAttribute('data-pedido'), qtd = {};
    var enviar = ped.querySelector('.ped-enviar'), resumo = ped.querySelector('.ped-resumo');
    function brl(v) { return 'R$ ' + v.toFixed(2).replace('.', ','); }
    function atualiza() {
      var total = 0, linhas = [];
      ped.querySelectorAll('[data-item]').forEach(function (li) {
        var n = qtd[li.getAttribute('data-item')] || 0, pr = parseFloat(li.getAttribute('data-preco'));
        li.querySelector('.q').textContent = n;
        li.classList.toggle('tem', n > 0);
        if (n) { total += n * pr; linhas.push(n + 'x ' + li.getAttribute('data-item')); }
      });
      resumo.textContent = linhas.length ? linhas.length + (linhas.length > 1 ? ' itens · ' : ' item · ') + brl(total) : 'Escolha os itens acima';
      enviar.toggleAttribute('aria-disabled', !linhas.length);
      enviar.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent('Olá! Quero fazer um pedido pelo site:\n' + linhas.join('\n') + '\nTotal: ' + brl(total));
    }
    ped.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-d]');
      if (!b) return;
      var it = b.closest('[data-item]').getAttribute('data-item');
      qtd[it] = Math.max(0, (qtd[it] || 0) + parseInt(b.getAttribute('data-d'), 10));
      atualiza();
    });
    enviar.addEventListener('click', function (e) { if (enviar.hasAttribute('aria-disabled')) e.preventDefault(); });
    atualiza();
  }
})();
