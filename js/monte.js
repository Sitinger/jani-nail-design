// "Monte sua unha": desenha uma mão com 4 unhas em SVG e monta a mensagem do WhatsApp.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.getElementById('previa-svg');
  if (!svg) return;
  const defs = document.getElementById('previa-defs');
  const grupo = document.getElementById('previa-unhas');
  const form = document.getElementById('monte-form');
  const resumo = document.getElementById('previa-resumo');
  const corNome = document.getElementById('cor-nome');
  const coresBox = document.getElementById('cores');

  const CORES = [
    ['Rosa bebê', '#F2BCCA'], ['Nude', '#E6C0AC'], ['Branco', '#F8F6F3'], ['Pink', '#E2457A'],
    ['Vermelho', '#B3122E'], ['Marsala', '#6E1A2E'], ['Lilás', '#B7A0D8'], ['Azul royal', '#2F55C0'],
    ['Azul céu', '#8EC2EC'], ['Sálvia', '#7FA39A'], ['Verde-limão', '#9BCF2E'], ['Caramelo', '#C8834A'],
    ['Dourado', '#CFAE62'], ['Prata', '#C3C7CF'], ['Preto', '#1D1A1F'],
  ];
  const NOMES = {
    tecnica: { f1: 'Molde F1', banho: 'Banho em gel', gel: 'Esmaltação em gel' },
    formato: { amendoada: 'Amendoada', bailarina: 'Bailarina', quadrada: 'Quadrada', oval: 'Oval' },
    acabamento: { lisa: 'Cor lisa', francesinha: 'Francesinha', glitter: 'Glitter', cromado: 'Cromado' },
  };

  // swatches
  CORES.forEach(([nome, hex], i) => {
    const l = document.createElement('label');
    l.className = 'cor';
    l.title = nome;
    l.innerHTML = `<input type="radio" name="cor" value="${i}" aria-label="${nome}" ${i === 0 ? 'checked' : ''}><span style="--c:${hex}"></span>`;
    coresBox.appendChild(l);
  });

  // ---------- cores utilitárias ----------
  const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const rgb2hex = (r) => '#' + r.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => rgb2hex(hex2rgb(a).map((v, i) => v + (hex2rgb(b)[i] - v) * t));

  // ---------- geometria ----------
  // todas as formas usam a MESMA sequência de comandos, para o "d" poder animar entre elas
  function unha(forma, w, L) {
    const a = w / 2, b = w * 0.16;
    let p1, c1, c2;
    switch (forma) {
      case 'quadrada': p1 = [a, -L + 7]; c1 = [a, -L]; c2 = [a * 0.4, -L]; break;
      case 'oval': p1 = [a, -L + w * 0.5]; c1 = [a, -L + w * 0.08]; c2 = [a * 0.56, -L]; break;
      case 'bailarina': p1 = [a * 0.93, -L * 0.46]; c1 = [a * 0.52, -L * 0.93]; c2 = [a * 0.46, -L]; break;
      default: p1 = [a * 0.96, -L * 0.48]; c1 = [a * 0.84, -L * 0.88]; c2 = [w * 0.15, -L]; // amendoada
    }
    const f = (n) => n.toFixed(1);
    return `M ${f(-a)} 0 Q ${f(-a)} ${f(b)} 0 ${f(b)} Q ${f(a)} ${f(b)} ${f(a)} 0 L ${f(p1[0])} ${f(p1[1])} ` +
      `C ${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} 0 ${f(-L)} ` +
      `C ${f(-c2[0])} ${f(c2[1])} ${f(-c1[0])} ${f(c1[1])} ${f(-p1[0])} ${f(p1[1])} Z`;
  }
  const ponta = (w, L, longa) => {
    const a = w / 2 + 2;
    const lado = longa ? -L * 0.46 : -L * 0.6, meio = longa ? -L * 0.7 : -L * 0.8;
    const ctrl = 2 * meio - lado; // o meio da curva passa exatamente em "meio"
    return `M ${-a} ${lado.toFixed(1)} Q 0 ${ctrl.toFixed(1)} ${a} ${lado.toFixed(1)} L ${a} ${(-L - 30).toFixed(1)} L ${-a} ${(-L - 30).toFixed(1)} Z`;
  };
  const brilho = (w, L) => `M ${(-w * 0.24).toFixed(1)} ${(-L * 0.16).toFixed(1)} Q ${(-w * 0.34).toFixed(1)} ${(-L * 0.5).toFixed(1)} ${(-w * 0.14).toFixed(1)} ${(-L * 0.84).toFixed(1)}`;
  const dedo = (w) => {
    const a = w / 2 + 9;
    return `M ${-a} 160 L ${-a} ${-w * 0.5} C ${-a} ${-w * 1.22} ${a} ${-w * 1.22} ${a} ${-w * 0.5} L ${a} 160 Z`;
  };

  const DEDOS = [ // x, y, rotação, largura
    [-108, 22, -11, 48], [-37, -6, -3.5, 55], [36, 0, 3.5, 54], [104, 34, 11, 44],
  ];

  // ---------- defs ----------
  const el = (tag, attrs = {}, pai) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(e);
    return e;
  };
  defs.innerHTML = `
    <filter id="sombra" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#14040f" flood-opacity=".45"/></filter>
    <linearGradient id="pele" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7B596"/><stop offset=".55" stop-color="#D59C7C"/><stop offset="1" stop-color="#C08465"/></linearGradient>
    <linearGradient id="dedoLuz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="mDedos" maskUnits="userSpaceOnUse" x="-200" y="-190" width="400" height="250"><rect x="-200" y="-190" width="400" height="250" fill="url(#fade)"/></mask>
    <linearGradient id="gGlit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".55"/><stop offset=".9" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="gCromo" x1="0" y1="0" x2="1" y2="0"></linearGradient>
    <linearGradient id="gVolume" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>`;
  // glitter: padrão de pontinhos
  const pat = el('pattern', { id: 'glit', width: 34, height: 34, patternUnits: 'userSpaceOnUse' }, defs);
  let s = 7;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 46; i++) {
    const tons = ['#fff', '#FFF3D6', '#EBD5A2', '#F7D9E4', '#ffffff'];
    el('circle', { cx: (rnd() * 34).toFixed(1), cy: (rnd() * 34).toFixed(1), r: (0.5 + rnd() * 1.5).toFixed(2), fill: tons[i % tons.length], opacity: (0.55 + rnd() * 0.45).toFixed(2) }, pat);
  }

  // ---------- montar a mão ----------
  const camadaDedos = el('g', { mask: 'url(#mDedos)' }, grupo);
  const partes = DEDOS.map(([x, y, r, w], i) => {
    const gDedo = el('g', { transform: `translate(${x} ${y}) rotate(${r})` }, camadaDedos);
    el('path', { d: dedo(w), fill: 'url(#pele)' }, gDedo);
    el('path', { d: dedo(w), fill: 'url(#dedoLuz)' }, gDedo);

    const g = el('g', { class: 'unha', transform: `translate(${x} ${y}) rotate(${r})`, filter: 'url(#sombra)' }, grupo);
    const clip = el('clipPath', { id: `clip${i}` }, defs);
    const clipPath = el('path', {}, clip);
    const base = el('path', {}, g);
    const tip = el('path', { 'clip-path': `url(#clip${i})` }, g);
    const glit = el('path', { 'clip-path': `url(#clip${i})`, fill: 'url(#glit)' }, g);
    const vol = el('path', { fill: 'url(#gVolume)' }, g);
    const luz = el('path', { fill: 'none', stroke: '#fff', 'stroke-linecap': 'round', opacity: '.6' }, g);
    const borda = el('path', { fill: 'none', stroke: 'rgba(60,20,30,.18)', 'stroke-width': '1' }, g);
    // máscara do glitter (mais forte na ponta)
    const mk = el('mask', { id: `mg${i}`, maskContentUnits: 'objectBoundingBox' }, defs);
    el('rect', { width: 1, height: 1, fill: 'url(#gGlit)' }, mk);
    glit.setAttribute('mask', `url(#mg${i})`);
    return { w, clipPath, base, tip, glit, vol, luz, borda };
  });

  const temD = CSS.supports && CSS.supports('d', 'path("M0 0")');
  const setD = (p, d) => { if (temD) p.style.d = `path("${d}")`; p.setAttribute('d', d); };

  function desenhar() {
    const d = new FormData(form);
    const tecnica = d.get('tecnica'), formato = d.get('formato'), acab = d.get('acabamento');
    const [cNome, cor] = CORES[+d.get('cor')];
    const longa = tecnica === 'f1';
    grupo.style.transform = longa ? '' : 'translateY(-36px)';

    // cromado: gradiente metálico da cor escolhida
    const cromo = document.getElementById('gCromo');
    cromo.innerHTML = [[0, mix(cor, '#000', .45)], [.22, cor], [.42, mix(cor, '#fff', .85)], [.5, '#fff'], [.62, mix(cor, '#fff', .55)], [.82, cor], [1, mix(cor, '#000', .35)]]
      .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');

    partes.forEach((p) => {
      const L = p.w * (longa ? 2.25 : tecnica === 'banho' ? 1.32 : 1.42);
      const forma = unha(formato, p.w, L);
      [p.clipPath, p.base, p.tip, p.glit, p.vol, p.borda].forEach((x) => setD(x, forma));
      setD(p.tip, ponta(p.w, L, longa));
      setD(p.luz, brilho(p.w, L));
      p.luz.setAttribute('stroke-width', (p.w * 0.09).toFixed(1));

      const nudeBase = '#F2CFCB';
      p.base.setAttribute('fill', acab === 'francesinha' ? nudeBase : acab === 'cromado' ? 'url(#gCromo)' : cor);
      p.base.setAttribute('fill-opacity', acab === 'francesinha' ? '.92' : '1');
      p.tip.setAttribute('fill', cor);
      p.tip.style.opacity = acab === 'francesinha' ? 1 : 0;
      p.glit.style.opacity = acab === 'glitter' ? 1 : 0;
      p.luz.setAttribute('opacity', acab === 'cromado' ? '.85' : '.55');
    });

    const desc = `${NOMES.tecnica[tecnica]} · ${NOMES.formato[formato]} · ${NOMES.acabamento[acab]} ${cNome.toLowerCase()}`;
    corNome.textContent = cNome;
    resumo.innerHTML = `${NOMES.formato[formato]}, ${NOMES.acabamento[acab].toLowerCase()} em ${cNome.toLowerCase()}<small>${NOMES.tecnica[tecnica]}</small>`;
    document.getElementById('previa-desc').textContent = `Prévia: ${desc}`;
  }

  form.addEventListener('change', desenhar);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const obs = (d.get('obs') || '').trim();
    const msg = [
      'Oi, Jani! Montei minha unha no seu site ✨',
      `• Técnica: ${NOMES.tecnica[d.get('tecnica')]}`,
      `• Formato: ${NOMES.formato[d.get('formato')]}`,
      `• Acabamento: ${NOMES.acabamento[d.get('acabamento')]}`,
      `• Cor: ${CORES[+d.get('cor')][0]}`,
      obs ? `• Detalhe: ${obs}` : null,
      'Quero agendar! Qual horário você tem?',
    ].filter(Boolean).join('\n');
    window.open(window.waLink(msg), '_blank', 'noopener');
  });

  // API para os botões "Quero essa" dos serviços
  window.escolherTecnica = (t) => {
    const r = form.querySelector(`input[name=tecnica][value=${t}]`);
    if (r) { r.checked = true; if (t !== 'f1' && form.formato.value === 'bailarina') form.querySelector('input[value=oval]').checked = true; desenhar(); }
  };

  desenhar();
})();
