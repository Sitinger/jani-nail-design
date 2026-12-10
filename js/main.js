const WA = '5544988231979';
window.waLink = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

$$('[data-wa]').forEach((a) => { a.href = waLink(a.dataset.wa); });
$('#ano').textContent = new Date().getFullYear();

// ---------- topo: fica sólido ao rolar, some ao descer, volta ao subir ----------
const topo = $('#topo');
const flut = $('.wa-flut');
let ultimoY = 0;
const aoRolar = () => {
  const y = scrollY;
  topo.classList.toggle('solido', y > 30);
  topo.classList.toggle('some', y > 600 && y > ultimoY && !nav.classList.contains('aberto'));
  flut.classList.toggle('vis', y > 700);
  ultimoY = y;
};
addEventListener('scroll', aoRolar, { passive: true });

// ---------- menu mobile ----------
const nav = $('#nav');
const menuBtn = $('#menu-btn');
const fecharMenu = () => { nav.classList.remove('aberto'); menuBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
menuBtn.addEventListener('click', () => {
  const abre = !nav.classList.contains('aberto');
  nav.classList.toggle('aberto', abre);
  menuBtn.setAttribute('aria-expanded', abre);
  menuBtn.setAttribute('aria-label', abre ? 'Fechar menu' : 'Abrir menu');
  document.body.style.overflow = abre ? 'hidden' : '';
});
$$('a', nav).forEach((a) => a.addEventListener('click', fecharMenu));
addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharMenu(); });
aoRolar();

// ---------- link ativo no menu ----------
const secoes = $$('#sobre, #servicos, #monte, #galeria, #cuidados, #visite');
const ioNav = new IntersectionObserver((ents) => {
  ents.forEach((e) => {
    if (e.isIntersecting) $$('a', nav).forEach((a) => a.classList.toggle('ativo', a.hash === `#${e.target.id}`));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
secoes.forEach((s) => ioNav.observe(s));

// ---------- entrada do topo + revelar ao rolar ----------
$$('.hero__txt > *, .hero__vitrine').forEach((el, i) => { el.classList.add('anima'); el.style.animationDelay = `${0.1 + i * 0.12}s`; });
const alvos = $$('.sobre__fotos, .sobre__txt, .cab, .cartao, .arte, .previa, .opcoes, .filtros, .cuidados__img, .cuidados__txt, .passos li, .faq details, .visite__card, .visite__mapa, .final > *');
alvos.forEach((el) => el.classList.add('rev'));
const io = new IntersectionObserver((ents) => {
  ents.forEach((e) => {
    if (!e.isIntersecting) return;
    const irmaos = [...e.target.parentElement.children].filter((x) => x.classList.contains('rev'));
    e.target.style.transitionDelay = `${Math.min(irmaos.indexOf(e.target), 4) * 90}ms`;
    e.target.classList.add('in');
    setTimeout(() => { e.target.style.transitionDelay = ''; }, 1600);
    io.unobserve(e.target);
  });
}, { rootMargin: '0px 0px -10% 0px' });
alvos.forEach((el) => io.observe(el));

// ---------- serviços -> monte sua unha ----------
$$('.cartao__ag').forEach((b) => b.addEventListener('click', () => {
  window.escolherTecnica?.(b.dataset.tecnica);
  $('#monte').scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' });
}));

// ---------- galeria ----------
const mural = $('#mural');
const fotos = $$('.foto', mural);
const verMais = $('#ver-mais');
const visiveis = () => fotos.filter((f) => f.offsetParent);
const animar = (lista) => {
  if (reduz) return;
  lista.forEach((f, i) => {
    f.classList.remove('entra'); void f.offsetWidth;
    f.style.animationDelay = `${Math.min(i, 14) * 55}ms`;
    f.classList.add('entra');
  });
};
const extras = fotos.filter((f) => f.hasAttribute('data-extra')).length;
$('#n-todas').textContent = fotos.length;
$('#n-resto').textContent = `(+${extras})`;
verMais.addEventListener('click', () => {
  mural.classList.add('aberto');
  verMais.hidden = true;
  animar(fotos.filter((f) => f.hasAttribute('data-extra') && f.offsetParent));
});
$$('.filtro').forEach((b) => b.addEventListener('click', () => {
  $$('.filtro').forEach((x) => { x.classList.toggle('ativo', x === b); x.setAttribute('aria-pressed', x === b); });
  const f = b.dataset.f;
  if (f !== 'todas') { mural.classList.add('aberto'); verMais.hidden = true; }
  fotos.forEach((el) => el.classList.toggle('oculta', f !== 'todas' && !el.dataset.tags.split(' ').includes(f)));
  animar(visiveis());
}));
new IntersectionObserver((ents, obs) => {
  if (ents[0].isIntersecting) { animar(visiveis()); obs.disconnect(); }
}, { rootMargin: '0px 0px -15% 0px' }).observe(mural);

// ---------- lightbox ----------
const lb = $('#lb');
const lbImg = $('#lb-img');
let atual = 0;
const mostrar = (i, dir = 0) => {
  const lista = visiveis();
  atual = (i + lista.length) % lista.length;
  const f = lista[atual];
  const img = $('img', f);
  const cap = $('figcaption', f).textContent;
  const trocar = () => {
    lbImg.src = img.dataset.full;
    lbImg.alt = img.alt;
    $('#lb-cap').textContent = cap;
    $('#lb-n').textContent = `${atual + 1} / ${lista.length}`;
    $('#lb-pedir').href = waLink(`Oi, Jani! Vi no seu site a unha "${cap}" e quero uma assim ✨ Qual horário você tem?`);
    lbImg.classList.remove('troca');
  };
  if (dir && !reduz) { lbImg.classList.add('troca'); setTimeout(trocar, 180); } else trocar();
  // pré-carrega a próxima
  const prox = lista[(atual + 1) % lista.length];
  if (prox) new Image().src = $('img', prox).dataset.full;
};
fotos.forEach((f) => $('button', f).addEventListener('click', () => {
  mostrar(visiveis().indexOf(f));
  lb.showModal();
  document.body.style.overflow = 'hidden';
}));
lb.addEventListener('close', () => { document.body.style.overflow = ''; });
$('.lb__x').addEventListener('click', () => lb.close());
$('.lb__ant').addEventListener('click', () => mostrar(atual - 1, -1));
$('.lb__prox').addEventListener('click', () => mostrar(atual + 1, 1));
let arrastou = false;
lb.addEventListener('click', (e) => { if (arrastou) { arrastou = false; return; } if (e.target === lb || e.target.classList.contains('lb__palco')) lb.close(); });
lb.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') mostrar(atual - 1, -1);
  if (e.key === 'ArrowRight') mostrar(atual + 1, 1);
});
// deslizar no celular
let x0 = null;
const palco = $('.lb__palco');
palco.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
palco.addEventListener('pointerup', (e) => {
  if (x0 === null) return;
  const dx = e.clientX - x0;
  x0 = null;
  if (Math.abs(dx) > 50) arrastou = true;
  if (Math.abs(dx) > 50) mostrar(atual + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
});
