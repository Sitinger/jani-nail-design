// Efeitos de acabamento: cursor, inclinação 3D, botões magnéticos, brilhinhos,
// títulos palavra a palavra, barra de progresso, parallax do topo e pílula dos filtros.
(() => {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // ---------- barra de progresso ----------
  const barra = document.createElement('div');
  barra.className = 'progresso';
  document.body.appendChild(barra);
  const prog = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    barra.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', prog, { passive: true });
  prog();

  // ---------- títulos: palavra por palavra ----------
  const dividir = (no) => {
    [...no.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          const w = document.createElement('span');
          w.className = 'pal';
          w.innerHTML = '<span></span>';
          w.firstChild.textContent = p;
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') dividir(n);
    });
  };
  if (!reduz) {
    $$('.sec h2, .monte h2, .visite h2, .final__t').forEach((h) => {
      dividir(h);
      $$('.pal > span', h).forEach((s, i) => { s.style.transitionDelay = `${i * 70}ms`; });
      h.classList.add('divide');
    });
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('mostra'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    $$('.divide').forEach((h) => io.observe(h));
  }

  // ---------- pílula deslizante dos filtros ----------
  const filtros = document.querySelector('.filtros');
  if (filtros) {
    const pill = document.createElement('span');
    pill.className = 'filtros__pill';
    filtros.prepend(pill);
    const mover = () => {
      const a = filtros.querySelector('.filtro.ativo');
      if (!a) return;
      pill.style.width = `${a.offsetWidth}px`;
      pill.style.height = `${a.offsetHeight}px`;
      pill.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop}px)`;
    };
    filtros.addEventListener('click', (e) => { if (e.target.closest('.filtro')) requestAnimationFrame(mover); });
    addEventListener('resize', mover);
    document.fonts?.ready.then(mover);
    mover();
  }

  // ---------- brilhinhos ao clicar ----------
  const faisca = (x, y, n = 9) => {
    if (reduz) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.className = 'faisca';
      s.textContent = i % 3 ? '✦' : '✧';
      const ang = (Math.PI * 2 * i) / n + Math.random() * 0.6;
      const dist = 34 + Math.random() * 38;
      s.style.left = `${x}px`;
      s.style.top = `${y}px`;
      s.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
      s.style.setProperty('--dy', `${Math.sin(ang) * dist}px`);
      s.style.setProperty('--s', (0.6 + Math.random() * 0.8).toFixed(2));
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 900);
    }
  };
  document.addEventListener('click', (e) => {
    const alvo = e.target.closest('.btn--p, .cor, .chips label, .filtro, .cartao__ag');
    if (alvo) faisca(e.clientX, e.clientY, alvo.classList.contains('btn--p') ? 12 : 7);
  });

  if (!fino || reduz) return; // daqui pra baixo: só com mouse

  // ---------- cursor ----------
  const anel = document.createElement('div');
  anel.className = 'cursor';
  const ponto = document.createElement('div');
  ponto.className = 'cursor-ponto';
  document.body.append(anel, ponto);
  let mx = innerWidth / 2, my = innerHeight / 2, ax = mx, ay = my;
  addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    ponto.style.transform = `translate(${mx}px, ${my}px)`;
    document.body.classList.add('com-cursor');
  }, { passive: true });
  document.addEventListener('mouseleave', () => document.body.classList.remove('com-cursor'));
  const seguir = () => {
    ax += (mx - ax) * 0.18; ay += (my - ay) * 0.18;
    anel.style.transform = `translate(${ax}px, ${ay}px)`;
    requestAnimationFrame(seguir);
  };
  seguir();
  document.addEventListener('mouseover', (e) => {
    const foto = e.target.closest('.foto, .vitrine');
    const clic = e.target.closest('a, button, label, input, summary, select');
    anel.classList.toggle('sobre-foto', !!foto);
    anel.classList.toggle('sobre-link', !foto && !!clic);
    anel.dataset.txt = foto ? (foto.classList.contains('vitrine') ? '' : 'ver') : '';
  });
  document.addEventListener('mousedown', () => anel.classList.add('aperta'));
  document.addEventListener('mouseup', () => anel.classList.remove('aperta'));

  // ---------- inclinação 3D com reflexo ----------
  const inclinar = (el, forca = 8) => {
    const luz = document.createElement('span');
    luz.className = 'reflexo';
    el.appendChild(luz);
    el.classList.add('tilt');
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--rx', `${(0.5 - py) * forca}deg`);
      el.style.setProperty('--ry', `${(px - 0.5) * forca}deg`);
      el.style.setProperty('--mx', `${px * 100}%`);
      el.style.setProperty('--my', `${py * 100}%`);
    });
    el.addEventListener('mouseleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  };
  $$('.foto').forEach((el) => inclinar(el, 9));
  $$('.cartao').forEach((el) => inclinar(el, 5));

  // ---------- botões magnéticos ----------
  $$('.btn--p, .btn--l, .wa-flut').forEach((b) => {
    b.addEventListener('mousemove', (e) => {
      const r = b.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      b.style.setProperty('--tx', `${dx * 0.18}px`);
      b.style.setProperty('--ty', `${dy * 0.3}px`);
      b.style.setProperty('--bx', `${((e.clientX - r.left) / r.width) * 100}%`);
    });
    b.addEventListener('mouseleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
  });

  // ---------- parallax do topo ----------
  const hero = document.querySelector('.hero');
  hero?.addEventListener('mousemove', (e) => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  });
})();
