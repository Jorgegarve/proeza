/* Pantallas, guardado y vídeo. La lógica de entrenamiento está en motor.js y el catálogo en datos.js. */
{
const $ = s => document.querySelector(s);
const h = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const co = n => String(Math.round(n * 10) / 10).replace('.', ',');
const hoyISO = () => aISO(new Date());
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const bonita = f => { const d = deISO(f); return `${d.getDate()} de ${MESES[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ' de ' + d.getFullYear() : ''}`; };
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const NRAMA = Object.fromEntries(RAMAS.map(r => [r.id, r]));
const OSCURA = { empuje: '#fff', traccion: '#fff', core: '#2a1a00', pierna: '#fff', equilibrio: '#fff', fuerza: 'var(--bg)', flex: '#1b2400', fondo: '#2a1000', rarezas: '#00262a' };

/* ---------- Estado ---------- */
const VACIO = () => ({ perfil: { peso: 75, dias: [0, 2, 4], mins: 60, mat: ['barra', 'pesas', 'mancuernas'], foco: [], sabe: [], evitar: [], modo: 'mixto', marcas: {}, ciclo: null, sinDescarga: null, listo: false }, logros: {}, sesiones: [] });
let S = VACIO();
const ui = { tab: 'hoy', rama: 'empuje', modo: 'muro', q: '', filtro: 'todos', dia: null, paso: 0, sel: null, buscaFoco: '' };
const PRUEBA = !!window.PROEZA_PRUEBA, MOVIL = window.PROEZA_MOVIL || null;   /* MOVIL: versión instalable, guarda en el teléfono (movil/movil.js) */
const enlaceDe = id => MOVIL ? MOVIL.url(id) : /^(blob|data):/.test(id) ? id : '/_blob/' + id;
let nube = null, assets = null, base = '', arrancada = false;

/* ---------- Guardado: una escritura a la vez por documento ---------- */
const colas = {};
function escribe(ruta, dato) {
  if (!nube) { try { localStorage.setItem('proeza', JSON.stringify(S)); } catch { if (MOVIL) avisa('El teléfono no deja guardar. Haz una copia desde Perfil.'); } if (MOVIL) { MOVIL.nube.toca(); if (!activa()) subePronto(); } return; }
  const q = colas[ruta] || (colas[ruta] = { activo: false });
  q.dato = dato === null ? null : JSON.parse(JSON.stringify(dato)); q.hay = true;
  if (q.activo) return; q.activo = true;
  (async () => {
    while (q.hay) {
      q.hay = false; const d = q.dato, ref = nube.doc(ruta);
      try { await (d === null ? ref.delete() : ref.set(d)); }
      catch (e) {
        if (e.code === 'unavailable' && !q.re) { q.re = 1; await new Promise(r => setTimeout(r, 900)); if (!q.hay) { q.hay = true; q.dato = d; } continue; }
        avisa(e.code === 'quota_exceeded' ? 'Sin espacio para guardar más datos.' : 'No se ha podido guardar. Revisa la conexión y repite el cambio.');
      }
      q.re = 0;
    }
    q.activo = false;
  })();
}
/* Copia automática (solo versión instalable): al terminar la sesión, al cambiar el perfil y al abrir. */
let tNube; const subePronto = (ms = 1200) => { clearTimeout(tNube); tNube = setTimeout(sincroniza, ms); };
async function sincroniza() {
  if (!MOVIL?.nube.hay() || !arrancada || !S.perfil.listo) return;
  const a = await MOVIL.nube.sincroniza(() => S); if (a) aplicaAjuste(a);
  if (ui.tab === 'perfil' && !activa() && $('#nube')) $('#nube').innerHTML = MOVIL.nube.panel();
}
function aplicaAjuste(a) {
  const p = S.perfil; if (!a?.id || p.ajuste?.id === a.id) return;
  const x = a.perfil || {}, n = {}, lista = (v, ok) => Array.isArray(v) && v.every(ok), marcas = v => v && typeof v === 'object' && Object.keys(v).every(e => EJ[e] && typeof v[e] === 'object');
  if (lista(x.dias, d => d >= 0 && d <= 6) && x.dias.length) n.dias = x.dias;
  if (x.mins >= 20 && x.mins <= 150) n.mins = x.mins;
  if (MODOS[x.modo]) n.modo = x.modo;
  if (lista(x.mat, m => MATERIAL[m])) n.mat = x.mat;
  if (lista(x.evitar, k => PATRONES[k])) n.evitar = x.evitar;
  if (lista(x.sabe, r => RETO[r])) n.sabe = x.sabe;
  if (lista(x.foco, r => RETO[r]) && x.foco.length <= 4) n.foco = x.foco;
  if (/^\d{4}-\d\d-\d\d$/.test(x.ciclo)) n.ciclo = x.ciclo;
  if (marcas(x.cargas)) n.cargas = { ...p.cargas, ...Object.fromEntries(Object.entries(x.cargas).map(([e, c]) => [e, { kg: c.kg == null ? undefined : +c.kg, reps: +c.reps || undefined, desde: hoyISO() }])) };
  const antes = {}; for (const k in n) antes[k] = p[k] ?? null;
  Object.assign(p, n, { ajuste: { id: String(a.id), nota: String(a.nota || 'Plan ajustado.'), fecha: hoyISO(), antes } });
  guardaPerfil(); if (!activa()) pinta(); avisa('Tu plan tiene un ajuste nuevo.');
}
addEventListener('online', () => subePronto(500)); document.addEventListener('visibilitychange', () => { if (!document.hidden) subePronto(500); });
const guardaPerfil = () => escribe(base + '/perfil', S.perfil);
const guardaLogro = id => escribe(base + '/perfil/logros/' + id, S.logros[id] || null);
const guardaSesion = s => escribe(base + '/perfil/sesiones/' + s.id, s);
const borraSesion = id => { S.sesiones = S.sesiones.filter(s => s.id !== id); escribe(base + '/perfil/sesiones/' + id, null); };
let tSes, porGuardar = null;
const vacia = () => { clearTimeout(tSes); if (porGuardar && S.sesiones.includes(porGuardar)) guardaSesion(porGuardar); porGuardar = null; };
const guardaPronto = s => { porGuardar = s; if (!nube) return vacia(); clearTimeout(tSes); tSes = setTimeout(vacia, 700); };
addEventListener('pagehide', vacia); document.addEventListener('visibilitychange', () => { if (document.hidden) vacia(); });
const activa = () => S.sesiones.find(s => !s.fin);

function avisa(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(avisa.t); avisa.t = setTimeout(() => a.classList.remove('ver'), 3600); }

/* ---------- Presas ---------- */
const FORMAS = [
  'M-30 4C-32-14-18-27 2-27C22-28 33-14 31 4C29 21 15 28-3 27C-20 26-29 18-30 4Z',
  'M-27-10C-20-27 4-30 19-22C32-14 31 3 25 15C17 29-6 28-19 21C-32 13-33 2-27-10Z',
  'M-31-2C-30-13-12-18 4-19C22-20 32-12 31 1C30 13 17 20-2 20C-19 20-32 12-31-2Z',
  'M-24-17C-14-30 12-30 23-18C32-8 24 4 25 13C24 27 4 25-6 27C-22 29-29 17-27 5C-26-4-30-9-24-17Z',
  'M-4-29C8-32 14-19 22-11C33 0 29 16 16 22C4 28-15 29-25 19C-34 9-26-4-19-13C-14-20-12-27-4-29Z',
  'M0-31C8-29 9-15 17-10C26-7 33 1 27 9C20 17 13 14 8 22C3 31-7 30-11 21C-15 13-27 14-30 5C-32-5-19-7-14-13C-9-19-8-31 0-31Z'
];
const TIZA = '<path d="M-23-9C-15-20-4-21 6-19C1-12-10-11-13-3C-19-1-25-2-23-9Z" fill="#fff" opacity=".92"/><path d="M4 12C12 8 20 1 24 5C25 14 13 22 4 20C-1 19 0 14 4 12Z" fill="#fff" opacity=".85"/><circle cx="14" cy="-13" r="3.4" fill="#fff" opacity=".8"/><circle cx="-16" cy="13" r="4" fill="#fff" opacity=".75"/>';
function presa(r, est, op = {}) {
  const f = FORMAS[r.t - 1], g = Math.round((azar(r.id) - .5) * 70), c = `var(--${r.rama})`;
  const cinta = op.foco ? '<g fill="var(--cinta)"><rect x="-42" y="-33" width="22" height="9" rx="1" transform="rotate(-40 -31 -28)"/><rect x="20" y="-33" width="22" height="9" rx="1" transform="rotate(38 31 -28)"/></g>' : '';
  if (est === 'cerrado') return `${cinta}<g transform="rotate(${g})"><path class="aro" d="${f}" fill="var(--fantasma)" stroke="var(--tuerca)" stroke-width="1.5" stroke-dasharray="5 5"/></g><circle r="4" fill="var(--tuerca)"/>`;
  const marca = est === 'hecho' ? '<g transform="translate(23 21)"><circle r="11" fill="#fff"/><path d="M-5 0L-1.5 4L5.5-4" fill="none" stroke="#1a181f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>'
    : est === 'sabe' ? '<g transform="translate(23 21)"><circle r="11" fill="#1a181f"/><path d="M-6-4H2V4H-6ZM3-1L7-4V4L3 1Z" fill="#fff"/></g>' : '';
  return `${cinta}<path d="${f}" transform="translate(4 7) rotate(${g})" fill="#1a0d00" opacity=".28"/><g transform="rotate(${g})"><path class="aro" d="${f}" fill="${c}" stroke="#000" stroke-opacity=".25" stroke-width="1.5"/></g>
<path d="${f}" transform="translate(-2 -4) rotate(${g}) scale(.74)" fill="#fff" opacity=".2"/><circle r="6" fill="#000" opacity=".42"/><circle r="2.6" fill="#fff" opacity=".55"/>${est === 'hecho' ? `<g class="${op.polvo ? 'polvo' : ''}">${TIZA}</g>` : ''}${marca}`;
}
const icono = (r, est, op = {}) => `<svg class="${op.cls || ''}" viewBox="-48 -44 96 88" aria-hidden="true">${presa(r, est, op)}</svg>`;
const mini = rama => `<svg viewBox="-36 -34 72 68" aria-hidden="true">${presa({ id: rama, t: 1 + RAMAS.findIndex(x => x.id === rama) % 6, rama }, 'abierto')}</svg>`;
const tit = t => h(t).replace(/\S+-\S+/g, '<span style="white-space:nowrap">$&</span>');
const estado = (id, have) => S.logros[id] ? 'hecho' : have.has(id) ? 'sabe' : abierto(RETO[id], have) ? 'abierto' : 'cerrado';
const ESTADO = { hecho: 'Superado', sabe: 'Falta el vídeo', abierto: 'Al alcance', cerrado: 'Más adelante' };

function parte(t, n) { const o = ['']; t.replace(/(\d) (s|min|kg|m|cm|km)\b/g, '$1\u00a0$2').split(' ').forEach(w => { const u = o.length - 1; if (o[u] && (o[u] + ' ' + w).length > n) o.push(w); else o[u] = (o[u] + ' ' + w).trim(); }); return o; }
const rotulo = (t, x, y, n, peso = 500, tam = 13) => parte(t, n).map((l, i) => `<text x="${x}" y="${y + i * (tam + 2)}" font-size="${tam}" font-weight="${peso}">${h(l)}</text>`).join('');

/* ---------- Portada: las rutas hacia tus retos ---------- */
function rutas(have, W) {
  const fs = S.perfil.foco.filter(f => !S.logros[f]); if (!fs.length) return '';
  const n = fs.length, cw = W / n, H = 352; let s = '';
  fs.forEach((f, i) => {
    let via = camino(f, have); const cx = cw * (i + .5);
    if (via.length > 5) { const ini = via.slice(0, 3), quedan = via.length - 4; via = [...ini, { salto: quedan }, via[via.length - 1]]; }
    const y0 = H - 46, y1 = 92, pasoY = via.length > 1 ? (y0 - y1) / (via.length - 1) : 0;
    const pts = via.map((v, k) => [cx + (k === via.length - 1 ? 0 : (k % 2 ? 1 : -1) * Math.min(22, cw * .14)), via.length > 1 ? y0 - k * pasoY : (y0 + y1) / 2]);
    s += `<path d="M${pts.map(p => p.map(Math.round).join(' ')).join('L')}" fill="none" stroke="var(--${RETO[f].rama})" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`;
    via.forEach((v, k) => {
      const [x, y] = pts[k];
      if (v.salto) { s += `<circle cx="${x}" cy="${y}" r="15" fill="var(--tinta)"/><text x="${x}" y="${y + 5}" font-size="14" font-weight="700" style="fill:var(--tabla)">+${v.salto}</text>`; return; }
      const e = estado(v, have), meta = k === via.length - 1, z = meta ? (cw < 110 ? .84 : 1) : .62;
      s += `<g class="presa" tabindex="0" role="button" aria-label="${h(RETO[v].n)}" data-a="reto" data-id="${v}" transform="translate(${x} ${y}) scale(${z})"><rect x="-44" y="-40" width="88" height="80" fill="transparent"/>${presa(RETO[v], meta && e === 'cerrado' ? 'abierto' : e, { foco: meta })}</g>`;
      if (meta) { const L = parte(RETO[v].n, Math.max(10, Math.floor(cw / 7.4))); s += `<rect x="${cx - Math.max(...L.map(l => l.length)) * 3.9 - 4}" y="${y1 - 48 - (L.length - 1) * 16 - 14}" width="${Math.max(...L.map(l => l.length)) * 7.8 + 8}" height="${L.length * 16 + 4}" fill="var(--tabla)"/>` + L.map((l, q) => `<text x="${cx}" y="${y1 - 48 - (L.length - 1 - q) * 16}" font-size="14" font-weight="700">${h(l)}</text>`).join(''); }
    });
    const pr = frontera(f, have)[0] || f;
    s += `<rect x="${cx - 34}" y="${H - 20}" width="68" height="19" fill="var(--tabla)"/><text x="${cx}" y="${H - 6}" font-size="13">${pendientes(f, have) > 1 ? `Faltan ${pendientes(f, have)}` : pr === f ? 'A por él' : ''}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="group" aria-label="Rutas hacia tus retos">${s}</svg>`;
}

/* ---------- Árbol único: tú en el centro, nueve ramas y los requisitos como líneas ---------- */
const TAM = [0, .82, .9, 1, 1.12, 1.26, 1.5], TRAZO = FORMAS.map(f => new Path2D(f)), Ar = { x: 0, y: 0, z: 0, sel: null, col: {}, have: null };
const EXT = Object.values(POS).reduce((m, [x, y]) => [Math.min(m[0], x), Math.min(m[1], y), Math.max(m[2], x), Math.max(m[3], y)], [0, 0, 0, 0]);
/* Dependencias: las de LINEAS se ven siempre; las que ensuciarían el dibujo quedan como un cabo de color y salen al tocar el reto. */
const VIS = new Set(LINEAS.map(l => l.join('>'))), ANT = {}, antes = id => ANT[id] || (ANT[id] = new Set(RETO[id].req.flatMap(q => [q, ...antes(q)])));
const CABOS = {}; RETOS.forEach(r => r.req.forEach(q => { if (!VIS.has(q + '>' + r.id) && !r.req.some(o => o !== q && antes(o).has(q))) (CABOS[r.id] = CABOS[r.id] || []).push(q); }));
const linaje = id => { const v = new Set(), b = x => { if (v.has(x)) return; v.add(x); RETO[x].req.forEach(b); }; b(id); return v; };
function colores() {
  const p = document.createElement('i'); p.hidden = true; document.body.append(p);
  ['tabla', 'tabla2', 'tuerca', 'tinta', 'fantasma', 'cinta', 'cinta-ink', ...RAMAS.map(r => r.id)].forEach(k => { p.style.color = `var(--${k})`; Ar.col[k] = getComputedStyle(p).color; }); p.remove();
}
const zMin = () => Math.min(Ar.w / (EXT[2] - EXT[0] + 300), Ar.h / (EXT[3] - EXT[1] + 330));
function encuadra(ids, z) {
  const q = ids ? ids.map(i => POS[i]).filter(Boolean) : null, m = q ? [Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))] : EXT;
  const tj = Ar.sel ? ($('#tarjeta')?.offsetHeight || 0) + 50 : 0, alto = Ar.h - tj, pad = ids ? 170 : 330;
  const t = z || limita(Math.min(Ar.w / (m[2] - m[0] + (ids ? 360 : 300)), alto / (m[3] - m[1] + pad)), zMin(), 1); vuela((m[0] + m[2]) / 2, (m[1] + m[3]) / 2 + tj / 2 / t, t);
}
function vuela(x, y, z) {
  cancelAnimationFrame(Ar.v); if (!Ar.z || matchMedia('(prefers-reduced-motion:reduce)').matches) { Object.assign(Ar, { x, y, z }); return dibuja(); }
  const a = { x: Ar.x, y: Ar.y, z: Ar.z }, t0 = performance.now();
  const f = t => { const k = limita((t - t0) / 420, 0, 1), e = 1 - (1 - k) ** 3; Ar.z = a.z * (z / a.z) ** e; Ar.x = a.x + (x - a.x) * e; Ar.y = a.y + (y - a.y) * e; pintaLienzo(); if (k < 1) Ar.v = requestAnimationFrame(f); }; Ar.v = requestAnimationFrame(f);
}
let pend = 0; const dibuja = () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; pintaLienzo(); }); };
function pintaLienzo() {
  const cv = Ar.cv; if (!cv || !cv.isConnected || !Ar.w) return;
  const g = cv.getContext('2d'), d = Ar.dpr, C = Ar.col, z = Ar.z, X = x => (x - Ar.x) * z + Ar.w / 2, Y = y => (y - Ar.y) * z + Ar.h / 2, have = Ar.have;
  g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = C.tabla; g.fillRect(0, 0, Ar.w, Ar.h);
  const cam = Ar.sel ? linaje(Ar.sel) : Ar.ruta, hijosSel = Ar.sel ? new Set(RETO[Ar.sel].abre) : null, foco = new Set(S.perfil.foco);
  const seg2 = (a, b) => { const [x1, y1] = [X(a[0]), Y(a[1])], [x2, y2] = [X(b[0]), Y(b[1])]; if (Math.max(x1, x2) < 0 || Math.min(x1, x2) > Ar.w || Math.max(y1, y2) < 0 || Math.min(y1, y2) > Ar.h) return; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  g.lineCap = 'round'; const gz = Math.max(z, .3);
  const linea = (a, b, r, hecho, enCam, abreSel) => {
    g.globalAlpha = 1;
    if (enCam) { g.strokeStyle = C.cinta; g.lineWidth = (Ar.sel ? 9 : 7) * gz; }
    else if (Ar.sel && !abreSel) { g.strokeStyle = hecho ? C[r] : C.tuerca; g.lineWidth = 3 * gz; g.globalAlpha = .14; }
    else if (hecho || abreSel) { g.strokeStyle = C[r]; g.lineWidth = 6 * gz; g.globalAlpha = .9; }
    else { g.strokeStyle = C.tuerca; g.lineWidth = 3 * gz; g.globalAlpha = .38; }
    seg2(a, b); g.globalAlpha = 1;
  };
  const L = LINEAS.map(([a, b]) => { const r = RETO[b]; if (!r) return [a, b, b.slice(1), true, false, false, 0];
    if (a[0] === '@') return [a, b, r.rama, !r.req.length, cam.has(b), false]; return [a, b, RETO[a].rama, have.has(a), cam.has(a) && cam.has(b), Ar.sel === a]; });
  if (Ar.sel) { cam.forEach(b => (CABOS[b] || []).forEach(a => L.push([a, b, RETO[a].rama, have.has(a), true]))); RETOS.forEach(r => { if ((CABOS[r.id] || []).includes(Ar.sel)) L.push([Ar.sel, r.id, RETO[Ar.sel].rama, false, false, true]); }); }
  L.sort((a, b) => a[4] - b[4]).forEach(l => linea(POS[l[0]], POS[l[1]], ...l.slice(2)));
  if (!Ar.sel && z > .3) for (const id in CABOS) CABOS[id].forEach(q => {      /* cabo: color y dirección de lo que también pide */
    const p = POS[id], o = POS[q], d = Math.hypot(o[0] - p[0], o[1] - p[1]), k = TAM[RETO[id].t], x = X(p[0]), y = Y(p[1]); if (x < -60 || x > Ar.w + 60 || y < -60 || y > Ar.h + 60) return;
    const ux = (o[0] - p[0]) / d, uy = (o[1] - p[1]) / d; g.strokeStyle = g.fillStyle = C[RETO[q].rama]; g.lineWidth = 4 * gz; g.beginPath(); g.moveTo(x + ux * 24 * k * z, y + uy * 24 * k * z); g.lineTo(x + ux * 50 * k * z, y + uy * 50 * k * z); g.stroke(); g.beginPath(); g.arc(x + ux * 52 * k * z, y + uy * 52 * k * z, 5.5 * z, 0, 7); g.fill(); });
  const ng = z < .5 ? 1 + (.5 - z) * 1.5 : 1, blob = (x, y, k, t, giro, relleno, cerrado) => {
    g.save(); g.translate(x, y); if (!cerrado && z > .2) { g.save(); g.translate(4 * k, 7 * k); g.rotate(giro); g.scale(k, k); g.fillStyle = 'rgba(26,13,0,.28)'; g.fill(TRAZO[t]); g.restore(); }
    g.rotate(giro); g.scale(k, k); g.fillStyle = relleno; g.fill(TRAZO[t]); g.lineWidth = cerrado ? 2.5 : 1.5; g.strokeStyle = 'rgba(0,0,0,.25)'; if (!cerrado) g.stroke(TRAZO[t]); g.restore();
    if (!cerrado) { g.save(); g.translate(x - 2 * k, y - 4 * k); g.rotate(giro); g.scale(k * .74, k * .74); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(TRAZO[t]); g.restore(); if (z > .3) { g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.arc(x, y, 6 * k, 0, 7); g.fill(); } }
  };
  const rot = (t, x, y, n, tam, peso, alfa = 1) => { const l = parte(t, n); g.font = `${peso} ${tam}px Figtree, system-ui, sans-serif`; g.textAlign = 'center'; const an = Math.max(...l.map(q => g.measureText(q).width)); g.globalAlpha = .88 * alfa; g.fillStyle = C.tabla; g.fillRect(x - an / 2 - 4, y - tam, an + 8, l.length * (tam + 2) + 5); g.globalAlpha = alfa; g.fillStyle = C.tinta; l.forEach((q, i) => g.fillText(q, x, y + i * (tam + 2))); g.globalAlpha = 1; };
  const tarde = [], notas = [], cajas = [], lejos = z < zMin() * 1.35;
  const cabe = (t, x, y, n, tam, peso, fuerza) => { const l = parte(t, n); g.font = `${peso} ${tam}px Figtree, system-ui, sans-serif`; const an = Math.max(...l.map(q => g.measureText(q).width)) + 8, c = [x - an / 2, y - tam, x + an / 2, y + l.length * (tam + 2) - tam + 5]; if (!fuerza && cajas.some(o => c[0] < o[2] && c[2] > o[0] && c[1] < o[3] && c[3] > o[1])) return false; cajas.push(c); return true; };
  RETOS.forEach(r => {
    const x = X(POS[r.id][0]), y = Y(POS[r.id][1]), k = z * TAM[r.t] * ng; if (x < -90 || x > Ar.w + 90 || y < -90 || y > Ar.h + 60) return;
    const e = estado(r.id, have), ap = Ar.sel && !cam.has(r.id) && !hijosSel.has(r.id), giro = Math.round((azar(r.id) - .5) * 70) * Math.PI / 180;
    g.globalAlpha = ap ? .32 : 1;
    if (r.id === Ar.sel || foco.has(r.id)) { g.strokeStyle = C.cinta; g.lineWidth = Math.max(2.5, 5 * z); g.beginPath(); g.arc(x, y, 42 * k, 0, 7); g.stroke(); }
    blob(x, y, k, r.t - 1, giro, e === 'cerrado' ? C.fantasma : C[r.rama], e === 'cerrado');
    if (e === 'cerrado') { g.fillStyle = C[r.rama]; g.beginPath(); g.arc(x, y, 8 * k, 0, 7); g.fill(); }
    if (e === 'hecho') { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 9 * k, y - 11 * k, 13 * k, 5 * k, -.5, 0, 7); g.ellipse(x + 13 * k, y + 13 * k, 10 * k, 4 * k, -.6, 0, 7); g.fill(); }
    if (e === 'hecho' || (e === 'sabe' && z > .3)) { const bx = x + 23 * k, by = y + 21 * k, q = k; g.fillStyle = e === 'hecho' ? '#fff' : '#1a181f'; g.beginPath(); g.arc(bx, by, 11 * q, 0, 7); g.fill(); if (z > .3) { if (e === 'hecho') { g.strokeStyle = '#1a181f'; g.lineWidth = 3 * q; g.beginPath(); g.moveTo(bx - 5 * q, by); g.lineTo(bx - 1.5 * q, by + 4 * q); g.lineTo(bx + 5.5 * q, by - 4 * q); g.stroke(); } else { g.fillStyle = '#fff'; g.fillRect(bx - 6 * q, by - 4 * q, 8 * q, 8 * q); g.beginPath(); g.moveTo(bx + 3 * q, by - q); g.lineTo(bx + 7 * q, by - 4 * q); g.lineTo(bx + 7 * q, by + 4 * q); g.lineTo(bx + 3 * q, by + q); g.fill(); } } }
    g.globalAlpha = 1;
    if (!ap) cajas.push([x - 24 * k, y - 22 * k, x + 24 * k, y + 22 * k]);
    const pr = r.id === Ar.sel ? 0 : Ar.sel && cam.has(r.id) ? 1 : foco.has(r.id) && !lejos ? 2 : Ar.sel ? (hijosSel.has(r.id) ? 3 : 9) : e === 'abierto' ? 4 : e === 'cerrado' ? 6 + r.t / 10 : 5;
    if (pr < 3 || (z > .42 && pr < 9)) notas.push([pr, r.n, x, y + 33 * k + 14, 16, 13, e === 'cerrado' && pr > 2 ? 500 : 700]);
  });
  RAMAS.forEach(r => { const p = POS['@' + r.id], x = X(p[0]), y = Y(p[1]); if (Ar.sel) g.globalAlpha = .6; blob(x, y, z * 1.35 * ng, 0, 0, C[r.id]); g.globalAlpha = 1; const m = Ar.m.ramas.find(q => q.id === r.id);
    if (lejos) { if (!Ar.sel) { const q = Ar.borde[r.id]; tarde.push([r.n, limita(X(q[0]), 44, Ar.w - 44), limita(Y(q[1]) + 5, 20, Ar.h - 26), 12, 14, 800]); } } else if (!Ar.sel || z > .42) tarde.push([`${r.n} ${m.hechos}/${m.total}`, x, y + 50 * z * ng + 14, 14, 14, 800]); });
  const cx = X(0), cy = Y(0), R0 = 62 * z * ng; g.fillStyle = C.tinta; g.beginPath(); g.arc(cx, cy, R0, 0, 7); g.fill(); g.fillStyle = C.tabla; g.font = `900 ${R0 * .8}px Gabarito, Figtree, sans-serif`; g.textAlign = 'center'; g.fillText(Ar.m.n, cx, cy + R0 * .28);
  tarde.forEach(q => { cabe(...q, 1); rot(...q); });
  notas.sort((a, b) => a[0] - b[0]).forEach(([p, ...q]) => { if (cabe(...q, p === 0)) rot(...q); });
}
function montaArbol() {
  const cv = $('#lienzo'); if (!cv) return; const b = cv.getBoundingClientRect(); if (b.width < 50 || b.height < 50) return;
  const nuevo = !Ar.z; Object.assign(Ar, { cv, w: b.width, h: b.height, dpr: Math.min(devicePixelRatio || 1, 2.5), have: dominados(S), m: marcador(S), ruta: new Set() });
  S.perfil.foco.filter(f => !S.logros[f]).forEach(f => linaje(f).forEach(x => Ar.ruta.add(x)));
  if (!Ar.borde) { Ar.borde = {}; RAMAS.forEach(r => { const p = POS['@' + r.id], a = Math.atan2(p[1], p[0]), l = Math.max(...Object.values(POS).filter(q => { const d = Math.atan2(q[1], q[0]) - a; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < .22; }).map(q => Math.hypot(...q))) + 175; Ar.borde[r.id] = [Math.cos(a) * l, Math.sin(a) * l]; }); }
  cv.width = Ar.w * Ar.dpr; cv.height = Ar.h * Ar.dpr; colores(); if (nuevo) encuadra(); else { Ar.z = Math.max(Ar.z, zMin()); pintaLienzo(); }
  const P = new Map(); let mov = 0, dist = 0, vx = 0, vy = 0, tUlt = 0;
  const mundo = (px, py) => [(px - Ar.w / 2) / Ar.z + Ar.x, (py - Ar.h / 2) / Ar.z + Ar.y];
  const zoom = (f, px, py) => { const [mx, my] = mundo(px, py); Ar.z = limita(Ar.z * f, zMin() * .9, 1.7); Ar.x = mx - (px - Ar.w / 2) / Ar.z; Ar.y = my - (py - Ar.h / 2) / Ar.z; tope(); dibuja(); };
  const tope = () => { Ar.x = limita(Ar.x, EXT[0], EXT[2]); Ar.y = limita(Ar.y, EXT[1], EXT[3]); };
  const loc = e => { const q = cv.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; };
  cv.onpointerdown = e => { cancelAnimationFrame(Ar.v); cv.setPointerCapture(e.pointerId); if (!P.size) mov = 0; P.set(e.pointerId, loc(e)); vx = vy = 0; if (P.size === 2) { const [a, c] = [...P.values()]; dist = Math.hypot(a[0] - c[0], a[1] - c[1]); mov = 99; } };
  cv.onpointermove = e => { const a = P.get(e.pointerId); if (!a) return; const n = loc(e), dx = n[0] - a[0], dy = n[1] - a[1]; P.set(e.pointerId, n);
    if (P.size === 1) { mov += Math.abs(dx) + Math.abs(dy); if (mov < 7) return; Ar.x -= dx / Ar.z; Ar.y -= dy / Ar.z; vx = dx; vy = dy; tUlt = performance.now(); tope(); dibuja(); }
    else if (P.size === 2) { const [p, q] = [...P.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); Ar.x -= dx / 2 / Ar.z; Ar.y -= dy / 2 / Ar.z; if (dist) zoom(d / dist, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); dist = d; } };
  cv.onpointercancel = e => P.delete(e.pointerId);
  cv.onpointerup = e => { const p = P.get(e.pointerId); P.delete(e.pointerId); dist = 0; if (!p || P.size) return; if (mov < 7) return toca(...mundo(...p));
    if (performance.now() - tUlt < 60 && mov < 9e3) { const f = () => { vx *= .93; vy *= .93; if (Math.abs(vx) + Math.abs(vy) < .4) return; Ar.x -= vx / Ar.z; Ar.y -= vy / Ar.z; tope(); pintaLienzo(); Ar.v = requestAnimationFrame(f); }; f(); } };
  cv.onwheel = e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), ...loc(e)); };
  cv.onkeydown = e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) { e.preventDefault(); Ar.x += k[0] * 60 / Ar.z; Ar.y += k[1] * 60 / Ar.z; tope(); dibuja(); } else if (e.key === '+' || e.key === '-') zoom(e.key === '+' ? 1.3 : .77, Ar.w / 2, Ar.h / 2); };
  Ar.zoom = f => zoom(f, Ar.w / 2, Ar.h / 2);
  const toca = (mx, my) => { let c = null, m = Math.max(52, 24 / Ar.z); for (const r of RETOS) { const d = Math.hypot(POS[r.id][0] - mx, POS[r.id][1] + 6 - my); if (d < m) { m = d; c = r.id; } } const ra = RAMAS.find(r => Math.hypot(POS['@' + r.id][0] - mx, POS['@' + r.id][1] - my) < Math.min(m, 60 / Math.min(1, Ar.z * 2))); if (ra && !c) return A.rama({ r: ra.id }); elige(c); };
  tarjeta();
}
function elige(id, vuelo) {
  Ar.sel = id; if (id) ui.rama = RETO[id].rama; tarjeta();
  if (id && (vuelo || Ar.z < .42)) { const ids = [...linaje(id)]; encuadra(ids); } else dibuja();
}
function tarjeta() {
  const t = $('#tarjeta'); if (!t) return; const id = Ar.sel; t.hidden = !id; $('#zooms').hidden = !!id && innerWidth < 900; if (!id) return;
  const r = RETO[id], have = Ar.have, e = estado(id, have), f = S.perfil.foco.includes(id), n = pendientes(id, have);
  t.innerHTML = `<div class="fila" style="align-items:start">${icono(r, e, { cls: 'tj' })}<div class="crece"><h3>${tit(r.n)}</h3><p class="sub chico">${NRAMA[r.rama].n}, ${NIVELES[r.t].toLowerCase()}. ${e === 'hecho' ? 'Superado.' : e === 'sabe' ? 'Falta el vídeo.' : n > 1 ? `A ${n} pasos.` : 'Al alcance.'}</p></div><button class="cierra" data-a="suelta" aria-label="Soltar"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 5L19 19M19 5L5 19" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></button></div>
  ${r.req.length ? `<div class="tira" aria-label="Necesita">${r.req.map(x => `<button class="ch req" data-a="salta" data-id="${x}">${icono(RETO[x], estado(x, have))}${h(RETO[x].n)}</button>`).join('')}</div>` : ''}
  <div class="fila"><button class="bt crece" data-a="reto" data-id="${id}">Ver reto</button>${e === 'hecho' ? '' : `<button class="bt ${f ? 'dos' : 'tape'} crece" data-a="foco" data-id="${id}">${f ? 'Quitar de la ruta' : 'Poner en ruta'}</button>`}</div>`;
}

/* ---------- Pantallas ---------- */
const anchoCol = () => Math.max(280, Math.min(720, $('#app').clientWidth) - 32);
const cant = it => { const u = EJ[it.e].u, n = it.sets.length; return `${n > 1 ? n + ' × ' : ''}${it.obj}${u === 's' ? ' s' : u === 'm' ? ' min' : ''}`; };
function porque(it) {
  const r = RETO[it.r];
  if (it.por === 'base') return `<span class="sub chico">Base de ${PATRONES[EJ[it.e].p].g.toLowerCase()}${r ? `, hacia ${h(r.n)}` : ''}</span>`;
  if (!r) return '';
  if (it.por === 'foco') return `<span class="cinta">${h(RETO[it.f || it.r].n)}</span>${it.f && it.f !== it.r ? `<span class="sub chico" style="display:block">Paso: ${h(r.n)}</span>` : ''}`;
  return `<span class="sub chico">${PATRONES[EJ[it.e].p].g}, hacia ${h(r.n)}</span>`;
}
const filaEj = it => `<button class="ej" data-a="ficha" data-e="${it.e}" data-r="${it.r || ''}">${icono(RETO[it.r] || { id: it.e, t: 1, rama: 'fuerza' }, 'abierto')}<span><b>${h(EJ[it.e].n)}</b>${porque(it)}</span><span class="cant">${cant(it)}${it.kg != null ? `<br><span class="sub chico">${co(it.kg)} kg</span>` : ''}</span></button>`;

/* Semana que se ve: la actual o, si ya no queda nada en ella, la siguiente. */
function vistaSemana() {
  const hoy = hoyISO(), i = diaSem(hoy); let w = semana(S, hoy); const quedan = w.dias.some(d => d.plan) || w.dias[i].ses.length;
  const sig = ui.sem ?? (quedan ? 0 : 1); if (!sig) return { w, hi: i, di: i, sig };
  w = semana(S, sumaDias(lunesDe(hoy), 7)); return { w, hi: -1, di: w.dias.find(d => d.plan)?.i ?? 0, sig };
}
/* Aviso de en qué punto del ciclo está la semana que se ve. */
function vCiclo(w) {
  const c = w.C.ciclo; if (!c.n) return '';
  if (!c.toca) return `<p class="sub chico">Semana ${c.n} de 6 del ciclo${c.n === 5 ? '. La próxima es de descarga' : ''}.</p>`;
  return `<div class="fila entre ajusta"><p class="crece" style="flex-basis:220px">${c.desc ? '<b>Semana de descarga.</b> Mismo peso y la mitad de series.' : '<b>Semana 6 de 6,</b> sin descarga.'}</p><button class="bt dos" data-a="descarga" data-s="${c.desc ? w.C.lun : ''}">${c.desc ? 'Entrenar normal' : 'Hacer descarga'}</button></div>`;
}
/* Todos los días de entrenamiento de la semana, de un vistazo. */
/* Lo que se practica fuera del gimnasio para un reto acrobático. */
const fuera = (f, have) => frontera(f, have).flatMap(x => RETO[x].ejs).filter(q => EJ[q.e].eq === 'sitio' && !conMaterial(S, q.e)).map(q => { const e = EJ[q.e]; return `${e.n.toLowerCase()}, ${e.s} × ${e.lo} a ${e.hi}${e.u === 's' ? ' s' : ''}`; }).filter((x, i, a) => a.indexOf(x) === i).join('; ');
function vEntera(w) {
  const ds = w.dias.filter(d => d.plan || d.ses.length); if (!ds.length) return '<p class="sub">Esta semana no queda ningún entrenamiento.</p>';
  return `<div class="entera">${ds.map(d => { const its = d.ses.length ? d.ses.flatMap(s => s.items.filter(i => hechos(i).length)) : d.plan.items;
    return `<div><h3>${DIAS[d.i]} ${deISO(d.fecha).getDate()} <span class="sub chico">${d.ses.length ? 'hecho' : d.plan.min + ' min'}</span></h3><ul>${its.map(i => `<li><i style="background:var(--${i.por === 'foco' ? 'cinta' : 'ink'})"></i><span>${h(EJ[i.e].n)}</span><b class="num">${d.ses.length ? hechos(i).join(' · ') : cant(i)}</b></li>`).join('')}</ul></div>`; }).join('')}</div><p class="sub chico"><i class="pun" style="background:var(--cinta)"></i> camino a tus retos <i class="pun" style="background:var(--ink);margin-inline-start:10px"></i> base de fuerza</p>`;
}
function vHoy() {
  const act = activa(); if (act) return vSesion(act);
  const hoy = hoyISO(), have = dominados(S), v = vistaSemana(), w = v.w, hi = v.hi, di = ui.dia ?? v.di, d = w.dias[di], W = Math.min(anchoCol(), 520);
  const listos = RETOS.filter(r => !S.logros[r.id] && (have.has(r.id) || abierto(r, have)) && listo(S, r, hoy)).slice(0, 4);
  const sinMat = S.perfil.foco.filter(f => !S.logros[f] && !frontera(f, have).some(x => RETO[x].ejs.some(q => conMaterial(S, q.e))) && !have.has(f));
  const foco = rutas(have, W);
  let dia;
  if (d.ses.length) dia = d.ses.map(s => `<h2>${DIAS[di]}: hecho</h2><p class="sub">${plural(s.items.filter(i => hechos(i).length).length, 'ejercicio', 'ejercicios')}${s.min ? `, ${s.min} min` : ''}</p><div>${s.items.filter(i => hechos(i).length).map(i => `<button class="ej" data-a="ficha" data-e="${i.e}" data-r="${i.r || ''}">${icono(RETO[i.r] || { id: i.e, t: 1, rama: 'fuerza' }, 'abierto')}<span><b>${h(EJ[i.e].n)}</b><span class="sub chico">${i.kg != null ? co(i.kg) + ' kg' : ''}</span></span><span class="cant">${hechos(i).join(' · ')}</span></button>`).join('')}</div>`).join('') + (di === hi ? `<button class="bt dos todo" data-a="extra">Entrenar otra vez hoy</button>` : '');
  else if (d.plan) dia = `<div class="fila entre"><div><h2>${di === hi ? 'Hoy' : DIAS[di]}</h2><p class="sub">Unos ${d.plan.min} min, ${plural(d.plan.items.length, 'ejercicio', 'ejercicios')}${d.usual ? '' : '. Es la sesión que tenías pendiente'}</p></div>${di === hi ? '<button class="bt tape" data-a="empezar">Empezar</button>' : ''}</div><div>${d.plan.items.map(filaEj).join('')}</div>${di !== hi ? `<p class="sub chico">Previsión: se ajusta con lo que entrenes antes.</p><button class="bt dos todo" data-a="adelantar" data-d="${di}">Hacer esta sesión hoy</button>` : ''}`;
  else dia = di < hi ? `<h2>${DIAS[di]}</h2><p class="sub">${d.usual ? 'No se entrenó.' + (w.dias.some(x => x.plan) ? ' Lo que faltó ya está repartido en los días que quedan.' : '') : 'Día de descanso.'}</p>`
    : `<h2>${di === hi ? 'Hoy descansas' : DIAS[di] + ': descanso'}</h2><p class="sub">Buen día para salir a correr suave, o para descansar del todo.</p>${di !== hi ? '' : w.dias.some(x => x.plan) ? '<button class="bt todo" data-a="hoysi">Entrenar hoy</button><p class="sub chico">Cuenta como una de las sesiones de la semana y el resto se recoloca.</p><button class="bt liso todo" data-a="extra">Solo 30 min, aparte</button>' : '<button class="bt dos todo" data-a="extra">Entrenar igualmente 30 min</button>'}`;
  return `<section class="muro"><div class="col" style="padding-block:18px 10px"><div class="fila entre"><h1>Proeza</h1><button class="bt liso" data-a="tab" data-t="logros" style="color:var(--tinta)">${Object.keys(S.logros).length} de ${RETOS.length}</button></div>
  <div style="max-width:${W}px;margin:10px auto 0">${foco || `<div class="pila" style="padding-block:46px"><h2>Todavía no persigues ningún reto</h2><p>Elige un reto que te haga ilusión y la semana se organiza alrededor.</p><button class="bt" data-a="tab" data-t="retos">Elegir retos</button></div>`}</div></div></section>
  <div class="hoydos"><div class="col">${S.perfil.ajuste && !S.perfil.ajuste.visto ? `<section class="bloque pila"><h2>Ajuste en tu plan</h2><p>${h(S.perfil.ajuste.nota)}</p><div class="fila ajusta"><button class="bt" data-a="ajusteok">Entendido</button><button class="bt dos" data-a="ajusteno">Deshacer</button></div></section>` : ''}
  <section class="bloque pila"><div class="sem">${w.dias.map(x => `<button data-a="dia" data-d="${x.i}" aria-pressed="${x.i === di}" class="${x.ses.length ? 'hecho' : x.plan ? 'plan' : ''} ${x.i === hi ? 'hoy' : ''}" aria-label="${DIAS[x.i]}${x.ses.length ? ', hecho' : x.plan ? ', toca entrenar' : ', descanso'}"><span>${DIAS[x.i][0] === 'M' && x.i === 2 ? 'X' : DIAS[x.i][0]}</span><i>${deISO(x.fecha).getDate()}</i></button>`).join('')}</div>${vCiclo(w)}${v.sig && ui.sem == null ? '<p>Hoy descansas y esta semana ya no te toca más. Así viene la siguiente.</p>' : ''}${dia}</section>
  <section class="bloque pila"><div class="fila entre ajusta"><h2>${v.sig ? 'La semana que viene' : 'Tu semana entera'}</h2><button class="bt liso" data-a="sem" data-s="${v.sig ? 0 : 1}">${v.sig ? 'Ver esta' : 'Ver la siguiente'}</button></div>${vEntera(w)}</section></div>
  <div class="col">
  ${listos.length ? `<section class="bloque pila"><h2>Listo para intentarlo</h2><p class="sub">Tus registros dicen que puede salir. Calienta, graba y valida.</p>${listos.map(r => `<div class="fila"><button class="enlace crece" style="border:0" data-a="reto" data-id="${r.id}">${icono(r, estado(r.id, have))}<b>${h(r.n)}</b></button><button class="bt" data-a="validar" data-id="${r.id}">Subir vídeo</button></div>`).join('')}</section>` : ''}
  ${sinMat.length ? `<section class="bloque pila">${sinMat.map(f => fuera(f, have) ? `<p><b>${h(RETO[f].n)}</b> no entra en la rutina porque necesita espacio. Practícalo fuera del gimnasio, en césped o colchoneta: ${h(fuera(f, have))}.</p>` : `<p><b>${h(RETO[f].n)}</b> necesita material que no has marcado: ${[...new Set(frontera(f, have).flatMap(x => RETO[x].ejs.map(q => EJ[q.e].eq)).filter(Boolean))].map(m => MATERIAL[m].toLowerCase()).join(' o ')}.</p>`).join('')}<button class="bt dos" data-a="tab" data-t="perfil">Cambiar material</button></section>` : ''}
  <section class="bloque pila"><h2>Equilibrio de la semana</h2><p class="sub">Series hechas en oscuro, previstas en claro.</p><div>${porGrupos(w).map(g => `<div class="barra"><span>${g.g}</span><span class="pista"><i class="pre" style="width:${Math.min(100, g.previsto / g.obj * 100)}%"></i><i class="ya" style="width:${Math.min(100, g.hecho / g.obj * 100)}%"></i></span><span>${g.hecho} de ${g.obj}</span></div>`).join('')}</div></section>
  </div></div>`;
}

function vSesion(s) {
  const hoy = hoyISO();
  return `<section class="muro"><div class="col" style="padding-block:22px"><div class="fila entre"><h1>${s.fecha === hoy ? 'Entrenando' : DIAS[diaSem(s.fecha)] + ' ' + deISO(s.fecha).getDate()}</h1><b class="gor" style="font-size:28px" id="crono">${tiempo(s)}</b></div><p id="cuenta">${cuentaSeries(s)}</p></div></section>
  <div class="col"><section class="bloque pila"><h3>Calienta primero</h3><ul style="margin:0;padding-inline-start:20px">${calentamiento(s.items).map(x => `<li>${x}</li>`).join('')}</ul>${s.items.some(i => i.por === 'base') ? '<p class="sub">En los ejercicios con peso acaba cada serie pudiendo hacer una o dos repeticiones más. Todas las series, con las mismas repeticiones.</p>' : ''}</section>
  ${s.items.map((it, i) => `<section class="bloque pila" id="it${i}">${vItem(it, i)}</section>`).join('')}
  <section class="bloque pila"><button class="bt tape todo" data-a="terminar">Terminar sesión</button><button class="bt liso todo" data-a="descartar">Descartar sesión</button></section></div>`;
}
const tiempo = s => { const m = Math.max(0, Math.floor((Date.now() - s.ini) / 60000)); return m < 240 ? m + ' min' : ''; };
const cuentaSeries = s => `${s.items.reduce((a, i) => a + hechos(i).length, 0)} de ${s.items.reduce((a, i) => a + i.sets.length, 0)} series`;
function vItem(it, i) {
  const ej = EJ[it.e], r = RETO[it.r], rama = r ? r.rama : 'fuerza', sel = ui.sel && ui.sel[0] === i ? ui.sel[1] : null;
  return `<div class="fila entre" style="align-items:start"><div class="pila" style="gap:6px"><h3 style="font-size:21px">${h(ej.n)}</h3><div>${porque(it)}</div></div><span class="gor" style="font-weight:800;font-size:21px;white-space:nowrap;flex:none">${cant(it)}</span></div>
  ${it.tri ? '<p><b>Triserie:</b> una serie de cada uno, seguidas. Descansa al acabar la vuelta.</p>' : ''}<p class="sub">${h(ej.cue)}${it.nota ? ` <b style="color:var(--ink)">${h(it.nota)}</b>` : ''}</p>
  ${ej.u === 'k' ? `<div class="kg"><label for="kg${i}">Peso</label><div class="paso pkg"><button data-a="kilos" data-i="${i}" data-s="-1" data-rep aria-label="Menos peso">−</button><input id="kg${i}" type="text" inputmode="decimal" autocomplete="off" data-kg="${i}" value="${it.kg == null ? '' : co(it.kg)}" placeholder="0"><button data-a="kilos" data-i="${i}" data-s="1" data-rep aria-label="Más peso">+</button></div><span>kg</span></div>` : ''}
  <div class="serie" style="--col:var(--${rama});--sobre:${OSCURA[rama]}">${it.sets.map((v, k) => `<button data-a="serie" data-i="${i}" data-k="${k}" class="${v != null ? 'si' : ''} ${sel === k ? 'sel' : ''}" aria-pressed="${v != null}" aria-label="Serie ${k + 1}: ${v ?? it.obj}">${v ?? it.obj}</button>`).join('')}</div>
  <div class="fila ajusta">${sel != null && it.sets[sel] != null ? `<div class="paso" role="group" aria-label="Ajustar serie ${sel + 1}"><button data-a="menos" data-i="${i}" aria-label="Menos">−</button><b class="num">${it.sets[sel]}${ej.u === 's' ? ' s' : ej.u === 'm' ? ' min' : ''}</b><button data-a="mas" data-i="${i}" aria-label="Más">+</button></div><button class="bt liso" data-a="quita" data-i="${i}">Desmarcar</button>` : ''}
  ${ej.u === 's' && it.sets.includes(null) ? `<button class="bt dos" data-a="cronometrar" data-i="${i}">Cronometrar serie</button>` : ''}${!hechos(it).length ? `<button class="bt liso" data-a="cambiar" data-i="${i}">Cambiar ejercicio</button>` : ''}</div>`;
}
function pintaItem(i) { const s = activa(), n = $('#it' + i); if (n && s) { n.innerHTML = vItem(s.items[i], i); $('#cuenta').textContent = cuentaSeries(s); } }

function vRetos() {
  const have = dominados(S), m = marcador(S), lista = ui.modo === 'lista' || ui.q; document.body.classList.toggle('fijo', !lista);
  const cab = `<div class="col" style="padding-block:18px 12px"><div class="fila entre"><h1>Retos</h1><div class="chs"><button class="ch" data-a="modo" data-m="muro" aria-pressed="${!lista}">Árbol</button><button class="ch" data-a="modo" data-m="lista" aria-pressed="${!!lista}">Lista</button></div></div>
  <div style="margin-top:12px"><input id="busca" type="search" placeholder="Buscar entre ${RETOS.length} retos" aria-label="Buscar retos" value="${h(ui.q)}"></div></div>`;
  const chips = `<div class="col" style="padding-bottom:12px"><div class="tira" id="ramas">${RAMAS.map(r => { const q = m.ramas.find(x => x.id === r.id); return `<button class="ch fila" style="gap:6px;padding-inline:8px 14px" data-a="rama" data-r="${r.id}" aria-pressed="${ui.rama === r.id}"><svg style="width:30px;height:30px" viewBox="-36 -34 72 68" aria-hidden="true">${presa({ id: r.id, t: 1 + RAMAS.indexOf(r) % 6, rama: r.id }, 'abierto')}</svg>${r.n} <span class="num" style="opacity:.7">${q.hechos}/${q.total}</span></button>`; }).join('')}</div></div>`;
  if (!lista) return `<div class="pant">${cab}${chips}<div class="lienzo"><canvas id="lienzo" tabindex="0" role="img" aria-label="Árbol con ${RETOS.length} retos y sus dependencias. La vista de lista tiene los mismos retos en texto."></canvas><div id="zooms"><button data-a="zoom" data-f="1.5" aria-label="Acercar">+</button><button data-a="zoom" data-f="0.66" aria-label="Alejar">−</button><button data-a="entero" aria-label="Ver el árbol entero"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button></div><div id="tarjeta" hidden></div></div></div>`;
  return cab + (ui.q ? '' : chips) + `<div class="col"><div class="tira">${[['todos', 'Todos'], ['abierto', 'Al alcance'], ['sabe', 'Falta el vídeo'], ['hecho', 'Superados'], ['cerrado', 'Más adelante']].map(([k, n]) => `<button class="ch" data-a="filtro" data-f="${k}" aria-pressed="${ui.filtro === k}">${n}</button>`).join('')}</div><div id="lista" style="padding-block:12px">${vLista(have)}</div></div>`;
}
const llano = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function vLista(have = dominados(S)) {
  const q = llano(ui.q.trim());
  const rs = RETOS.filter(r => (q ? llano(r.n + ' ' + NRAMA[r.rama].n + ' ' + NIVELES[r.t]).includes(q) : r.rama === ui.rama) && (ui.filtro === 'todos' || estado(r.id, have) === ui.filtro));
  if (!rs.length) return `<p class="sub" style="padding-block:20px">Ningún reto con ese filtro. Prueba con otro estado o borra la búsqueda.</p>`;
  return rs.slice(0, 80).map(r => { const e = estado(r.id, have); return `<button class="enlace" data-a="reto" data-id="${r.id}">${icono(r, e, { foco: S.perfil.foco.includes(r.id) })}<span><b>${h(r.n)}</b><br><span class="sub chico">${NIVELES[r.t]}, ${PUNTOS[r.t]} puntos</span></span><span class="est">${ESTADO[e]}</span></button>`; }).join('');
}

function vLogros() {
  const m = marcador(S), hoy = hoyISO(), have = dominados(S);
  const casi = RETOS.filter(r => !S.logros[r.id]).map(r => ({ r, a: avance(S, r, hoy) })).filter(x => x.a > .25).sort((a, b) => b.a - a.a).slice(0, 5);
  const hechosL = Object.entries(S.logros).filter(([i]) => RETO[i]).sort((a, b) => a[1].fecha < b[1].fecha ? 1 : -1);
  const ses = terminadas(S);
  return `<section class="muro"><div class="col" style="padding-block:24px"><h1>Logros</h1><div class="fila ajusta" style="align-items:end;margin-top:14px;gap:6px 14px"><span class="total">${m.n}</span><span class="placa" style="margin-bottom:6px;font-size:18px"><b>de ${m.total} proezas</b><br>${m.pts.toLocaleString('es')} de ${m.max.toLocaleString('es')} puntos</span></div></div></section>
  <div class="col"><section class="bloque pila"><h2>Cuándo lograste qué</h2>${hechosL.length ? `<div class="vids">${hechosL.map(([id, l]) => `<button class="vid" data-a="reto" data-id="${id}"><span class="marco muro">${l.foto ? `<img src="${h(enlaceDe(l.foto))}" alt="" loading="lazy">` : icono(RETO[id], 'hecho')}<svg class="play" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#1a181f"/><path d="M15 11L30 20L15 29Z" fill="#fff"/></svg></span><span><b>${h(RETO[id].n)}</b><br><span class="sub chico">${bonita(l.fecha)}</span></span></button>`).join('')}</div>` : `<p class="sub">Aquí se colgará cada vídeo con su fecha. Empieza por algo que ya te salga: grábalo y estrena el árbol.</p><button class="bt" data-a="tab" data-t="retos">Buscar un reto fácil</button>`}</section>
  ${casi.length ? `<section class="bloque pila"><h2>Los que tienes más cerca</h2>${casi.map(({ r, a }) => `<button class="rama" data-a="reto" data-id="${r.id}">${icono(r, estado(r.id, have))}<span><b>${h(r.n)}</b><span class="pista" style="display:block"><i style="width:${a * 100}%;background:var(--${r.rama})"></i></span></span><span class="num">${Math.floor(a * 100)} %</span></button>`).join('')}</section>` : ''}
  <section class="bloque pila"><h2>Completar el árbol</h2><div>${m.ramas.map(r => `<button class="rama" data-a="irrama" data-r="${r.id}">${mini(r.id)}<span><b>${r.n}</b><span class="pista" style="display:block"><i style="width:${r.hechos / r.total * 100}%;background:var(--${r.id})"></i></span></span><span class="num">${r.hechos} de ${r.total}</span></button>`).join('')}</div></section>
  <section class="bloque pila"><h2>Sesiones</h2>${ses.length ? `<div>${ses.slice(0, 20).map(s => `<button class="enlace" data-a="versesion" data-id="${h(s.id)}"><span><b>${DIAS[diaSem(s.fecha)]}, ${bonita(s.fecha)}</b><br><span class="sub chico">${s.items.filter(i => hechos(i).length).map(i => h(EJ[i.e]?.n)).join(', ')}</span></span><span class="est">${s.items.reduce((a, i) => a + hechos(i).length, 0)} series</span></button>`).join('')}</div>` : '<p class="sub">Cuando termines tu primera sesión aparecerá aquí.</p>'}</section></div>`;
}

/* Bloques compartidos por la puesta a punto y el perfil */
const bSemana = p => `<div class="pila"><h3>Qué pesa más</h3><div class="chs">${Object.entries(MODOS).map(([k, m]) => `<button class="ch" data-a="pmodo" data-m="${k}" aria-pressed="${p.modo === k}">${m.n}</button>`).join('')}</div><p class="sub chico">${MODOS[p.modo].d}</p></div>
<div class="pila"><h3>Días habituales</h3><p class="sub chico">${plural(p.dias.length, 'sesión', 'sesiones')} por semana. Si un día no puedes o lo cambias, la sesión se recoloca sola.</p><div class="chs">${DIAS.map((d, i) => `<button class="ch" data-a="pdia" data-d="${i}" aria-pressed="${p.dias.includes(i)}">${d}</button>`).join('')}</div></div>
<div class="pila"><h3>Tiempo por sesión</h3><div class="chs">${[30, 45, 60, 75, 90].map(m => `<button class="ch" data-a="pmin" data-m="${m}" aria-pressed="${p.mins === m}">${m} min</button>`).join('')}</div></div>
<div class="pila"><h3>Piernas</h3><div class="chs"><button class="ch" data-a="ppier" data-v="1" aria-pressed="${!sinPierna(S)}">Entrenarlas</button><button class="ch" data-a="ppier" data-v="" aria-pressed="${sinPierna(S)}">No, ya corro o las hago aparte</button></div></div>
<div class="pila"><h3>Material a mano</h3><p class="sub chico">Marca solo lo que hay donde entrenas.</p><div class="chs">${Object.entries(MATERIAL).map(([k, n]) => `<button class="ch" data-a="pmat" data-m="${k}" aria-pressed="${p.mat.includes(k)}">${n}</button>`).join('')}</div></div>
<div class="pila"><label for="peso">Tu peso en kg</label><div class="paso pkg"><button data-a="mipeso" data-s="-0.5" data-rep aria-label="Menos">−</button><input id="peso" type="text" inputmode="decimal" autocomplete="off" value="${co(p.peso)}"><button data-a="mipeso" data-s="0.5" data-rep aria-label="Más">+</button></div><p class="sub chico">Sirve para calcular los retos de fuerza relativos a tu peso.</p></div>`;
function bSabe(have) {
  return ESCALERAS.map(([n, ids, et], k) => { let alto = -1; ids.forEach((x, i) => { if (have.has(x)) alto = i; });
    return `<div class="pila" style="gap:8px"><h3>${n}</h3><div class="chs"><button class="ch" data-a="esc" data-k="${k}" data-i="-1" aria-pressed="${alto < 0}">Aún no</button>${ids.map((x, i) => `<button class="ch" data-a="esc" data-k="${k}" data-i="${i}" aria-pressed="${alto === i}">${et ? et[i] : co(kilosReto(RETO[x], S.perfil.peso)) + ' kg'}</button>`).join('')}</div></div>`; }).join('');
}
function bFoco(have) {
  const q = llano(ui.buscaFoco.trim());
  const rs = q ? RETOS.filter(r => !S.logros[r.id] && llano(r.n).includes(q)).slice(0, 18) : [...new Set([...S.perfil.foco, ...SUGERIDOS.filter(x => !have.has(x))])].map(x => RETO[x]);
  return rs.map(r => `<button class="enlace" data-a="foco" data-id="${r.id}" aria-pressed="${S.perfil.foco.includes(r.id)}">${icono(r, 'abierto', { foco: S.perfil.foco.includes(r.id) })}<span><b>${h(r.n)}</b><br><span class="sub chico">${NRAMA[r.rama].n}, ${plural(pendientes(r.id, have), 'paso', 'pasos')}</span></span><span class="est">${S.perfil.foco.includes(r.id) ? '<span class="cinta">En ruta</span>' : 'Añadir'}</span></button>`).join('') || '<p class="sub">Nada con ese nombre.</p>';
}
function vInicio() {
  const p = S.perfil, have = dominados(S), T = ['Tu semana', 'Lo que ya te sale', '¿Qué quieres lograr?'];
  const W = Math.min(anchoCol(), 520), deco = ['flex1', 'cuervo10', 'dom1', 'lsit10', 'pist1', 'mu1', 'banf3'];
  const hero = `<svg viewBox="0 0 ${W} 210" height="210" aria-hidden="true"><path d="M${deco.map((_, i) => `${30 + i * (W - 60) / 6} ${176 - i * 22 + (i % 2 ? -12 : 10)}`).join('L')}" fill="none" stroke="var(--tuerca)" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>${deco.map((x, i) => `<g transform="translate(${30 + i * (W - 60) / 6} ${176 - i * 22 + (i % 2 ? -12 : 10)}) scale(.86)">${presa(RETO[x], i < 2 ? 'hecho' : 'abierto', { foco: i === 6 })}</g>`).join('')}</svg>`;
  return `<section class="muro"><div class="col" style="padding-block:22px 14px">${ui.paso === 0 ? `<h1 style="font-size:46px">Proeza</h1><p style="font-size:18px;margin-top:6px">Entrena hacia retos concretos. Los superas cuando hay vídeo.</p>${PRUEBA ? '<p style="font-weight:700;margin-top:8px">Versión de prueba: nada se guarda en tu cuenta.</p>' : ''}${MOVIL ? `<div style="margin-top:12px">${MOVIL.botonTraer('Ya tengo una copia')}</div>` : ''}${hero}` : `<h1>${T[ui.paso]}</h1><p style="margin-top:6px">${ui.paso === 1 ? 'Marca lo máximo que consigues hoy. Así las progresiones arrancan en tu nivel; para que cuenten como superados faltará el vídeo.' : 'Elige de uno a cuatro. Tu semana se reparte entre los pasos que te faltan para llegar.'}</p>`}</div></section>
  <div class="col"><section class="bloque pila" style="gap:26px">${ui.paso === 0 ? `<h2>${T[0]}</h2>${bSemana(p)}` : ui.paso === 1 ? bSabe(have) : `<input id="bfoco" type="search" placeholder="Buscar entre ${RETOS.length} retos" aria-label="Buscar reto" value="${h(ui.buscaFoco)}"><div id="focos">${bFoco(have)}</div>`}
  <div class="fila">${ui.paso ? '<button class="bt dos" data-a="atras">Atrás</button>' : ''}<button class="bt tape crece" data-a="sigue">${ui.paso === 2 ? 'Crear mi semana' : 'Continuar'}</button></div><p class="sub chico">Proeza propone, tú decides. Si algo duele o vienes de una lesión, consulta antes a un profesional.</p></section></div>`;
}
function vPerfil() {
  const p = S.perfil;
  return `<section class="muro"><div class="col" style="padding-block:24px"><h1>Tu entrenamiento</h1><p style="margin-top:6px">Cualquier cambio reorganiza lo que queda de semana.</p></div></section>
  <div class="col"><section class="bloque pila" style="gap:26px">${bSemana(p)}<div class="pila"><h3>Dejar descansar</h3><p class="sub chico">Marca lo que te molesta o no quieras cargar y saldrá de la rutina.</p><div class="chs">${Object.entries(PATRONES).map(([k, x]) => `<button class="ch" data-a="pevi" data-p="${k}" aria-pressed="${(p.evitar || []).includes(k)}">${x.n}</button>`).join('')}</div></div></section>
  <section class="bloque pila"><h2>Retos en ruta</h2>${p.foco.length ? p.foco.map(f => `<div class="fila"><button class="enlace crece" style="border:0" data-a="reto" data-id="${f}">${icono(RETO[f], S.logros[f] ? 'hecho' : 'abierto', { foco: 1 })}<b>${h(RETO[f].n)}</b></button><button class="bt dos" data-a="foco" data-id="${f}">Quitar</button></div>`).join('') : '<p class="sub">Todavía no persigues ninguno.</p>'}<button class="bt dos" data-a="rehacer">Revisar lo que ya me sale</button></section>
  <section class="bloque pila"><h2>Tus datos</h2><p class="sub" id="espacio">${PRUEBA ? 'Versión de prueba: los datos se quedan en este móvil y pueden borrarse al cerrar. Los vídeos no se guardan.' : MOVIL ? MOVIL.texto(S) : nube ? 'Se guardan en tu cuenta y solo los ves tú.' : 'Sin conexión a tu cuenta: se guardan solo en este navegador y no se pueden subir vídeos.'}</p>${MOVIL ? `<div id="nube">${MOVIL.nube.panel()}</div><button class="bt dos" data-a="guardacopia">Guardar una copia</button>${MOVIL.botonTraer('Recuperar una copia')}` : ''}<button class="bt dos" data-a="copia">Copiar mis datos</button></section></div>`;
}

/* ---------- Pintado ---------- */
const ICON = {
  hoy: '<path d="M4 6H20V20H4ZM4 10H20M8 3V7M16 3V7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  retos: '<path d="M12 3C16 3 20 6 20 11C20 17 16 21 11 21C6 21 4 17 4 13C4 7 8 3 12 3Z" fill="none" stroke="currentColor" stroke-width="2"/>',
  logros: '<path d="M4 5H15V19H4ZM15 10L21 6V18L15 14Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  perfil: '<path d="M12 4A4 4 0 1 1 11.9 4ZM4 21C4 16 8 14 12 14C16 14 20 16 20 21Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'
};
function pinta(arriba) {
  if (!arrancada) return;
  const y = scrollY, listo = S.perfil.listo;
  const tira = $('#ramas')?.scrollLeft || 0;
  document.body.classList.remove('fijo');
  $('#app').innerHTML = !listo ? vInicio() : { hoy: vHoy, retos: vRetos, logros: vLogros, perfil: vPerfil }[ui.tab]();
  const nav = $('#nav'); nav.hidden = !listo;
  if (listo) nav.innerHTML = `<div>${[['hoy', activa() ? 'Sesión' : 'Hoy'], ['retos', 'Retos'], ['logros', 'Logros'], ['perfil', 'Perfil']].map(([k, n]) => `<button data-a="tab" data-t="${k}" ${ui.tab === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${n}</button>`).join('')}</div>`;
  if ($('#ramas')) $('#ramas').scrollLeft = tira;
  if (arriba) scrollTo(0, 0); else scrollTo(0, y);
  montaArbol();
}
const chipVisible = () => $('#ramas [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' });

/* ---------- Hojas ---------- */
const X = '<button class="cierra" data-a="cierra" aria-label="Cerrar"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M5 5L19 19M19 5L5 19" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></button>';
function abre(html) { const d = $('#hoja'); limpiaVideo(); d.innerHTML = html; if (!d.open) d.showModal(); d.querySelector('.cuerpo')?.scrollTo(0, 0); }
function cierra() { limpiaVideo(); const d = $('#hoja'); if (d.open) d.close(); d.innerHTML = ''; }
$('#hoja').addEventListener('cancel', e => { if (subiendo) e.preventDefault(); });
$('#hoja').addEventListener('close', () => { limpiaVideo(); $('#hoja').innerHTML = ''; });

const unidad = u => u === 's' ? ' s' : u === 'm' ? ' min' : '';
function barrasHist(e, rama) {
  const v = historia(S, e).slice(0, 10).reverse(); if (v.length < 2) return '';
  const k = EJ[e].u === 'k', val = i => k ? Math.max(...hechos(i).map(r => rmDe(e, i.kg || 0, Math.min(r, 12), S.perfil.peso))) : Math.max(...hechos(i)), m = Math.max(...v.map(val), 1);
  return `<div class="hist" style="--col:var(--${rama})" role="img" aria-label="Evolución">${v.map(i => `<i style="height:${val(i) / m * 100}%"></i>`).join('')}</div><p class="sub chico">${k ? 'Máximo estimado' : 'Mejor serie'}: de ${co(val(v[0]))} a ${co(val(v[v.length - 1]))}${k ? ' kg' : unidad(EJ[e].u)} en ${v.length} sesiones.</p>`;
}
function hojaReto(id) {
  const r = RETO[id], have = dominados(S), e = estado(id, have), l = S.logros[id], hoy = hoyISO(), a = avance(S, r, hoy), foco = S.perfil.foco.includes(id), kg = kilosReto(r, S.perfil.peso);
  const decl = S.perfil.sabe.includes(id);
  const lk = x => `<button class="enlace" data-a="reto" data-id="${x}">${icono(RETO[x], estado(x, have))}<span><b>${h(RETO[x].n)}</b></span><span class="est">${ESTADO[estado(x, have)]}</span></button>`;
  abre(`<div class="cab muro">${icono(r, e, { foco, cls: 'gr' })}<div><h2>${tit(r.n)}</h2><p style="margin-top:4px">${NRAMA[r.rama].n}, nivel ${NIVELES[r.t].toLowerCase()}, ${PUNTOS[r.t]} puntos</p></div>${X}</div><div class="cuerpo">
  ${l ? `<div class="pila">${l.video ? `<video src="${h(enlaceDe(l.video))}" ${l.foto ? `poster="${h(enlaceDe(l.foto))}"` : ''} controls playsinline preload="metadata"></video>` : ''}<p><b>Superado el ${bonita(l.fecha)}</b></p>${l.nota ? `<p>${h(l.nota)}</p>` : ''}</div>` : `
  <div class="pila"><button class="bt tape todo" data-a="validar" data-id="${id}">Subir vídeo y superarlo</button><div class="fila"><button class="bt dos crece" data-a="foco" data-id="${id}">${foco ? 'Quitar de la ruta' : 'Poner en ruta'}</button>${e === 'sabe' && !decl ? '' : `<button class="bt dos crece" data-a="sabe" data-id="${id}">${decl ? 'Ya no me sale' : 'Ya me sale'}</button>`}</div>${e === 'sabe' ? '<p class="sub chico">Tu rutina ya cuenta con que te sale. En el marcador entrará cuando haya vídeo.</p>' : ''}</div>`}
  <div class="pila"><h3>Qué debe verse en el vídeo</h3><p>${h(r.crit)}</p>${kg ? `<p><b>Para ti: ${co(kg)} kg${AÑADIDO[r.lift.e] ? ' añadidos' : ''}.</b>${mejorRM(S, r.lift.e, hoy) ? ` Tu máximo estimado hoy: ${co(mejorRM(S, r.lift.e, hoy))} kg.` : ''}</p>` : ''}${!l && a > 0 ? `<span class="pista" style="display:block"><i style="width:${a * 100}%;background:var(--${r.rama})"></i></span><p class="sub chico">Por tus registros vas al ${Math.floor(a * 100)} %.</p>` : ''}</div>
  <div class="pila"><h3>Cómo se entrena</h3>${r.ejs.map(x => { const rc = receta(S, x.e, x.meta, have), ej = EJ[x.e]; return `<div class="pila" style="gap:6px"><div class="fila entre"><b>${h(ej.n)}</b><span class="gor" style="font-weight:800;white-space:nowrap">${rc.series > 1 ? rc.series + ' × ' : ''}${rc.obj}${unidad(ej.u)}${rc.kg ? `, ${co(rc.kg)} kg` : ''}</span></div><p class="sub chico">${h(ej.cue)}${ej.eq && !S.perfil.mat.includes(ej.eq) ? ` Necesita: ${MATERIAL[ej.eq].toLowerCase()}.` : ''}</p>${barrasHist(x.e, r.rama)}</div>`; }).join('')}</div>
  <button class="bt dos" data-a="enarbol" data-id="${id}">Ver su camino en el árbol</button>
  ${r.req.length ? `<div><h3 style="margin-bottom:8px">Antes conviene tener</h3>${r.req.map(lk).join('')}</div>` : ''}${r.abre.length ? `<div><h3 style="margin-bottom:8px">Te abre</h3>${r.abre.map(lk).join('')}</div>` : ''}
  ${l ? `<button class="bt liso" data-a="borralogro" data-id="${id}">Borrar esta prueba</button>` : ''}</div>`);
}
function hojaEj(e, rid) {
  const ej = EJ[e], r = RETO[rid], rama = r ? r.rama : (RETOS.find(x => x.ejs.some(q => q.e === e)) || { rama: 'fuerza' }).rama;
  const sirve = RETOS.filter(x => x.ejs.some(q => q.e === e) && !S.logros[x.id]).slice(0, 6), have = dominados(S);
  abre(`<div class="cab muro">${icono(r || sirve[0] || { id: e, t: 1, rama: 'fuerza' }, 'abierto', { cls: 'gr' })}<div><h2>${h(ej.n)}</h2><p style="margin-top:4px">${PATRONES[ej.p].n}</p></div>${X}</div><div class="cuerpo"><p>${h(ej.cue)}</p>${barrasHist(e, rama)}${sirve.length ? '' : '<p class="sub">Es parte de tu base: suma músculo y fuerza para todo lo demás.</p>'}<div ${sirve.length ? '' : 'hidden'}><h3 style="margin-bottom:8px">Te acerca a</h3>${sirve.map(x => `<button class="enlace" data-a="reto" data-id="${x.id}">${icono(x, estado(x.id, have))}<b>${h(x.n)}</b><span class="est">${NIVELES[x.t]}</span></button>`).join('')}</div></div>`);
}

/* ---------- Vídeo: elegir, recortar, aligerar y subir ---------- */
const TOPE = 30 * 1024 * 1024;
let clip = null, subiendo = false;
function limpiaVideo() { if (clip && !subiendo) { URL.revokeObjectURL(clip.url); clip = null; } }
function hojaValidar(id) {
  const r = RETO[id];
  abre(`<div class="cab muro">${icono(r, 'abierto', { cls: 'gr' })}<div><h2>${tit(r.n)}</h2></div>${X}</div><div class="cuerpo"><div class="pila"><h3>Debe verse</h3><p>${h(r.crit)}</p>${r.lift ? `<p><b>Para ti: ${co(kilosReto(r, S.perfil.peso))} kg.</b></p>` : ''}</div>
  ${nube && !assets ? '<p>Solo quien creó esta app puede subir vídeos en ella.</p>' : !assets ? '<p>Para subir vídeos abre la app desde claude.ai con tu sesión iniciada. Mientras tanto puedes marcarlo como «Ya me sale».</p>' : `<div class="pila" id="zona"><label class="bt tape todo" for="graba">Grabar ahora</label><input id="graba" type="file" accept="video/*" capture="environment" data-id="${id}" style="position:absolute;opacity:0;width:1px;height:1px"><label class="bt dos todo" for="elige">Elegir un vídeo</label><input id="elige" type="file" accept="video/*" data-id="${id}" style="position:absolute;opacity:0;width:1px;height:1px"><p class="sub chico">Se puede recortar aquí mismo. Si pesa mucho, la app lo aligera antes de guardarlo (tarda lo que dura el trozo y va sin sonido).</p>${PRUEBA ? '<p><b>Versión de prueba:</b> el vídeo solo se ve hasta que cierres la app. Guarda el original.</p>' : ''}</div>`}</div>`);
}
const seg = s => `${Math.floor(s / 60)}:${dos(Math.floor(s % 60))}`;
function cargaVideo(id, f) {
  limpiaVideo(); clip = { id, f, url: URL.createObjectURL(f), a: 0, b: 0, dur: 0 };
  const deCuando = f.lastModified && f.lastModified < Date.now() ? aISO(new Date(f.lastModified)) : hoyISO();
  $('#zona').innerHTML = `<video id="previa" src="${clip.url}" controls playsinline muted preload="auto"></video><p id="vmal" hidden>Este navegador no puede leer ese vídeo. Prueba a grabarlo desde aquí o conviértelo a MP4.</p>
  <div id="corte" hidden><div class="fila entre"><b>Trozo que se guarda</b><span class="num" id="tramo"></span></div><label class="chico" for="va" style="font-weight:500">Empieza</label><input id="va" type="range" min="0" step="0.1" value="0"><label class="chico" for="vb" style="font-weight:500">Acaba</label><input id="vb" type="range" min="0" step="0.1"></div>
  <div class="pila" style="gap:6px"><label for="vf">Cuándo lo lograste</label><input id="vf" type="date" value="${deCuando}" max="${hoyISO()}"></div><div class="pila" style="gap:6px"><label for="vn">Nota (opcional)</label><textarea id="vn" maxlength="400" placeholder="Cómo te has sentido, qué ha hecho clic"></textarea></div>
  <button class="bt tape todo" id="sube" data-a="subir" disabled>Dar por superado</button><div id="vp" hidden class="pila"><span class="pista" style="display:block"><i id="vpi" style="width:0;background:var(--cinta)"></i></span><p id="vpt" class="num"></p></div>`;
  const v = $('#previa'), ok = d => { if (!clip) return; clip.dur = clip.b = d; $('#corte').hidden = false; ['va', 'vb'].forEach(x => { $('#' + x).max = d; }); $('#vb').value = d; $('#sube').disabled = false; tramo(); };
  v.onerror = () => { if (v.isConnected && clip) { $('#vmal').hidden = false; $('#sube').disabled = true; } };
  v.onloadedmetadata = () => {
    if (isFinite(v.duration)) return ok(v.duration);
    v.ondurationchange = () => { if (isFinite(v.duration)) { v.ondurationchange = null; v.currentTime = 0; ok(v.duration); } }; v.currentTime = 1e7;
  };
}
function tramo() { if (clip) $('#tramo').textContent = `${seg(clip.a)} a ${seg(clip.b)}, ${Math.round(clip.b - clip.a)} s`; }
const ve = (v, ev) => new Promise((si, no) => { v.addEventListener(ev, si, { once: true }); setTimeout(() => no(new Error('El vídeo no responde.')), 15000); });
async function irA(v, t) { if (Math.abs(v.currentTime - t) < .05 && v.readyState >= 2) return; const p = ve(v, 'seeked'); v.currentTime = t; await p; }
function lienzo(v, lado) { const k = Math.min(1, lado / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * k / 2) * 2; c.height = Math.round(v.videoHeight * k / 2) * 2; return c; }
async function foto(v, t) { await irA(v, t); const c = lienzo(v, 520); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', .72)); }
async function aligera(v, a, b, avance) {
  const mime = ['video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
  const c = lienzo(v, 1280); if (!mime || !c.captureStream) throw new Error('Este navegador no puede recortar vídeo. Elige un MP4 de menos de 30 MB.');
  const g = c.getContext('2d'); await irA(v, a); g.drawImage(v, 0, 0, c.width, c.height);
  const rec = new MediaRecorder(c.captureStream(30), { mimeType: mime, videoBitsPerSecond: Math.min(3e6, TOPE * 7 / (b - a)) }), trozos = [];
  rec.ondataavailable = e => e.data.size && trozos.push(e.data); const fin = new Promise(r => rec.onstop = r);
  v.muted = true; v.playbackRate = 1; rec.start(1000); await v.play();
  await new Promise((si, no) => {
    let ultimo = v.currentTime, quieto = Date.now();
    const t = setInterval(() => {
      if (v.readyState >= 2) g.drawImage(v, 0, 0, c.width, c.height);
      avance(limita((v.currentTime - a) / (b - a), 0, 1));
      if (v.currentTime !== ultimo) { ultimo = v.currentTime; quieto = Date.now(); }
      if (v.currentTime >= b || v.ended) { clearInterval(t); si(); }
      else if (Date.now() - quieto > 12000) { clearInterval(t); no(new Error('La conversión se ha parado. Mantén la app abierta mientras se prepara.')); }
    }, 33);
  }).finally(() => { v.pause(); rec.stop(); });
  await fin; return new Blob(trozos, { type: mime.split(';')[0] });
}
async function sube() {
  if (subiendo || !clip) return; const { id, f, a, b, dur } = clip, v = $('#previa');
  const fecha = $('#vf').value || hoyISO(), nota = $('#vn').value.trim(); subiendo = true;
  document.querySelectorAll('#zona input,#zona textarea,#sube').forEach(x => x.disabled = true); $('.cierra').disabled = true; v.controls = false; $('#vp').hidden = false;
  const di = (p, t) => { $('#vpi').style.width = p * 100 + '%'; $('#vpt').textContent = t; };
  try {
    v.pause(); di(.02, 'Preparando el vídeo…');
    const img = await foto(v, a + (b - a) / 2).catch(() => null);
    const entero = b - a > dur - .3, tipo = f.type.split(';')[0];
    let blob = entero && f.size <= TOPE && ['video/mp4', 'video/webm'].includes(tipo) ? f : await aligera(v, a, b, p => di(p * .85, `Preparando el vídeo, ${Math.round(p * 100)} %. No cierres la app.`));
    if (blob.size > 32 * 1024 * 1024) throw new Error('Sigue pesando demasiado. Recorta un trozo más corto.');
    di(.9, `${PRUEBA ? 'Listo:' : 'Subiendo'} ${co(blob.size / 1048576)} MB…`);
    const pon = async (x, t) => { try { return await assets.upload(x, { type: t }); } catch (e) { if (e.code !== 'store_unavailable') throw e; await new Promise(r => setTimeout(r, 1200)); return assets.upload(x, { type: t }); } };
    const uv = await pon(blob, blob === f ? tipo : blob.type), ui_ = img ? await pon(img, 'image/jpeg').catch(() => null) : null;
    S.logros[id] = { video: uv.id, foto: ui_ ? ui_.id : null, fecha, nota, creado: Date.now() };
    guardaLogro(id); if (S.perfil.foco.includes(id)) { S.perfil.foco = S.perfil.foco.filter(x => x !== id); guardaPerfil(); }
    subiendo = false; fiesta(id);
  } catch (e) {
    subiendo = false; const m = { quota_or_state: 'No queda espacio para más vídeos. Borra alguno o recorta este.', too_large: 'Pesa demasiado. Recorta un trozo más corto.', rate_limited: 'Demasiados intentos seguidos. Espera un minuto.' }[e.code] || e.message || 'No se ha podido subir. Revisa la conexión.';
    if ($('#vpt')) { di(0, m); document.querySelectorAll('#zona input,#zona textarea,#sube').forEach(x => x.disabled = false); v.controls = true; } if ($('.cierra')) $('.cierra').disabled = false;
  }
}
function fiesta(id) {
  const r = RETO[id], have = dominados(S), abreN = r.abre.filter(x => abierto(RETO[x], have));
  abre(`<div class="muro" style="padding:28px 16px 22px;text-align:center"><svg viewBox="-60 -52 120 104" style="width:200px;margin:auto" aria-hidden="true">${presa(r, 'hecho', { polvo: 1 })}</svg><h1 style="margin:14px auto 0">${tit(r.n)}</h1><p style="font-size:18px;margin:6px auto 0">Superado. Sumas ${PUNTOS[r.t]} puntos y van ${Object.keys(S.logros).length} de ${RETOS.length}.</p></div><div class="cuerpo">${abreN.length ? `<div><h3 style="margin-bottom:8px">Ahora tienes al alcance</h3>${abreN.map(x => `<button class="enlace" data-a="foco" data-id="${x}">${icono(RETO[x], 'abierto')}<b>${h(RETO[x].n)}</b><span class="est">${S.perfil.foco.includes(x) ? 'En ruta' : 'Poner en ruta'}</span></button>`).join('')}</div>` : ''}<button class="bt todo" data-a="cierra">Seguir</button></div>`);
  pinta();
}

/* ---------- Relojes ---------- */
let reloj = null, audio = null;
function pita(f = 880) { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.2, audio.currentTime); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .35); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + .36); navigator.vibrate?.(120); } catch { } }
function paraReloj() { if (reloj) clearInterval(reloj.t); reloj = null; $('#reloj').hidden = true; }
function descanso(s) {
  paraReloj(); const fin = { x: Date.now() + s * 1000 };
  $('#reloj').innerHTML = `<div class="col"><b id="rn"></b><span class="crece">Descanso</span><button data-a="masdesc">+30 s</button><button data-a="paradesc">Saltar</button></div>`; $('#reloj').hidden = false;
  const tic = () => { const q = Math.ceil((fin.x - Date.now()) / 1000); if (q <= 0) { pita(); paraReloj(); return; } $('#rn').textContent = seg(q); };
  reloj = { fin, t: setInterval(tic, 250) }; tic();
}
function cronometra(i) {
  paraReloj(); pita(600); const ini = Date.now() + 5000, s = activa(), it = s.items[i]; let sono = false, meta = false;
  $('#reloj').innerHTML = `<div class="col"><b id="rn"></b><span class="crece" id="rt">Prepárate</span><button data-a="paracrono" data-i="${i}">Parar y anotar</button></div>`; $('#reloj').hidden = false;
  const tic = () => { const q = (Date.now() - ini) / 1000; if (q >= 0 && !sono) { sono = true; pita(); $('#rt').textContent = `Objetivo ${it.obj} s`; } if (q >= it.obj && !meta) { meta = true; pita(1200); } $('#rn').textContent = q < 0 ? Math.ceil(-q) : seg(q); };
  reloj = { ini, t: setInterval(tic, 100) }; tic();
}
/* En la triserie solo se descansa al cerrar la vuelta: cuando los tres llevan las mismas series. */
const pausa = i => { const s = activa(), it = s.items[i], t = s.items.filter(x => x.tri); if (!it.tri || t.length < 2) return it.sets.includes(null) ? descansoDe(EJ[it.e]) : 0; const n = t.map(x => hechos(x).length); return n.every(x => x === n[0]) && t.some(x => x.sets.includes(null)) ? 75 : 0; };
const descansoDe = ej => ej.p === 'fl' ? 0 : ej.p === 'ai' ? 75 : ej.u === 'k' ? (ej.eq === 'maquinas' ? 120 : 150) : ej.p === 'co' || ej.p === 'ag' || ej.p === 'in' ? 60 : ej.u === 'm' ? 90 : 120;

/* ---------- Acciones ---------- */
function empieza(items, extra) {
  const f = hoyISO(); const s = { id: f + '-' + Date.now().toString(36), fecha: f, ini: Date.now(), fin: false, ...(extra ? { extra: 1 } : {}), items: JSON.parse(JSON.stringify(items)) };
  S.sesiones.push(s); guardaSesion(s); ui.sel = null; ui.dia = null; ui.sem = null; pinta(true); navigator.wakeLock?.request('screen').catch(() => { });
}
function ponSerie(i, k, v) {
  const s = activa(), it = s.items[i]; it.sets[k] = v; ui.sel = v == null ? null : [i, k]; const ant = document.querySelector('.serie .sel'); pintaItem(i);
  if (ant && ant.isConnected && +ant.dataset.i !== i) pintaItem(+ant.dataset.i); guardaPronto(s);
}
const toggle = (arr, v) => arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];
const A = {
  tab: d => { ui.tab = d.t; ui.dia = null; ui.sem = null; pinta(true); if (d.t === 'perfil') espacio(); },
  dia: d => { if (ui.sem == null) ui.sem = vistaSemana().sig; ui.dia = +d.d; pinta(); }, sem: d => { ui.sem = +d.s; ui.dia = null; pinta(); }, modo: d => { ui.modo = d.m; if (d.m === 'muro') ui.q = ''; pinta(true); },
  rama: d => { ui.rama = d.r; Ar.sel = null; if ($('#lienzo')) { document.querySelectorAll('#ramas .ch').forEach(x => x.setAttribute('aria-pressed', x.dataset.r === d.r)); tarjeta(); const q = RETOS.filter(r => r.rama === d.r && estado(r.id, Ar.have) === 'abierto').sort((a, b) => a.t - b.t || Math.hypot(...POS[a.id]) - Math.hypot(...POS[b.id])).slice(0, 4).map(r => POS[r.id]), c = q.length ? q : [POS['@' + d.r]]; vuela(c.reduce((a, p) => a + p[0], 0) / c.length, c.reduce((a, p) => a + p[1], 0) / c.length, .82); } else pinta(); chipVisible(); },
  irrama: d => { ui.tab = 'retos'; ui.modo = 'muro'; ui.q = ''; pinta(true); A.rama(d); },
  zoom: d => Ar.zoom(+d.f), entero: () => encuadra(), suelta: () => elige(null), salta: d => elige(d.id, 1),
  enarbol: d => { cierra(); ui.tab = 'retos'; ui.modo = 'muro'; ui.q = ''; pinta(true); elige(d.id, 1); },
  filtro: d => { ui.filtro = d.f; pinta(); }, reto: d => hojaReto(d.id), ficha: d => hojaEj(d.e, d.r), cierra, validar: d => hojaValidar(d.id), subir: sube,
  empezar: () => empieza(semana(S, hoyISO()).dias[diaSem(hoyISO())].plan.items),
  adelantar: d => empieza(vistaSemana().w.dias[+d.d].plan.items),
  hoysi: () => { const p = semana(S, hoyISO(), true).dias[diaSem(hoyISO())].plan; p ? empieza(p.items) : avisa('Hoy ya has cubierto todo lo que tocaba. Descansa.'); },
  extra: () => { const it = sesionExtra(S, hoyISO(), 30).items; it.length ? empieza(it, 1) : avisa('Hoy ya has cubierto todo lo que tocaba. Descansa.'); },
  serie: d => { const it = activa().items[+d.i], k = +d.k; if (it.sets[k] == null) { ponSerie(+d.i, k, it.obj); const q = pausa(+d.i); if (q) descanso(q); } else { const a = ui.sel; ui.sel = [+d.i, k]; pintaItem(+d.i); if (a && a[0] !== +d.i) pintaItem(a[0]); } },
  mas: d => ajusta(+d.i, 1), menos: d => ajusta(+d.i, -1), quita: d => ponSerie(+d.i, ui.sel[1], null),
  /* cambian el valor en el sitio, sin repintar: el botón puede estar mantenido */
  kilos: d => { const s = activa(), it = s.items[+d.i], ej = EJ[it.e], kg = it.kg || 0; it.kg = +d.s > 0 ? sigueKg(ej, kg) : antesKg(ej, kg); $('#kg' + d.i).value = co(it.kg); guardaPronto(s); },
  mipeso: d => { const n = limita(Math.round((S.perfil.peso + +d.s) * 2) / 2, 30, 250); S.perfil.peso = n; $('#peso').value = co(n); clearTimeout(A.tp); A.tp = setTimeout(guardaPerfil, 300); },
  cronometrar: d => cronometra(+d.i),
  paracrono: d => { const q = Math.floor((Date.now() - reloj.ini) / 1000), i = +d.i, it = activa().items[i], k = it.sets.indexOf(null); paraReloj(); if (q > 0 && k >= 0) { ponSerie(i, k, q); const r = pausa(i); if (r) descanso(r); } },
  masdesc: () => { if (reloj?.fin) reloj.fin.x += 30000; }, paradesc: paraReloj,
  cambiar: d => { const s = activa(), i = +d.i, op = alternativas(S, s.items[i], [...s.items.map(x => x.e), ...(s.items[i].ya || [])]); if (!op.length) { if (s.items[i].ya?.length) { s.items[i].ya = []; return A.cambiar(d); } return avisa('No hay otro ejercicio de ese tipo con tu material.'); } const ya = [...(s.items[i].ya || []), s.items[i].e]; s.items[i] = { ...op[0], ya }; pintaItem(i); guardaPronto(s); },
  terminar: () => {
    const s = activa(); if (!s.items.some(i => hechos(i).length)) return avisa('Marca al menos una serie, o descarta la sesión.');
    clearTimeout(tSes); paraReloj(); s.fin = true; s.min = Math.min(240, Math.max(1, Math.round((Date.now() - s.ini) / 60000))); s.items.forEach(i => delete i.ya); guardaSesion(s); ui.sel = null; pinta(true);
    const have = dominados(S), hoy = hoyISO(), L = s.items.filter(i => RETO[i.r] && !S.logros[i.r] && listo(S, RETO[i.r], hoy)).map(i => i.r).filter((x, i, q) => q.indexOf(x) === i);
    abre(`<div class="cab muro">${icono(RETO[s.items[0].r] || RETOS[0], 'hecho', { cls: 'gr', polvo: 1 })}<div><h2>Sesión guardada</h2><p style="margin-top:4px">${cuentaSeries(s)} en ${s.min} min</p></div>${X}</div><div class="cuerpo">${L.length ? `<div><h3 style="margin-bottom:8px">Listo para intentarlo</h3>${L.map(x => `<button class="enlace" data-a="validar" data-id="${x}">${icono(RETO[x], 'abierto')}<b>${h(RETO[x].n)}</b><span class="est">Subir vídeo</span></button>`).join('')}</div>` : ''}<div><h3 style="margin-bottom:8px">La próxima vez</h3>${s.items.filter(i => hechos(i).length).map(i => { const x = RETO[i.r]?.ejs.find(q => q.e === i.e), rc = receta(S, i.e, x && x.meta, have); return `<div class="enlace" style="cursor:default"><span><b>${h(EJ[i.e].n)}</b><br><span class="sub chico">${h(rc.nota)}</span></span><span class="est gor" style="font-size:18px;font-weight:800;color:var(--ink)">${rc.series > 1 ? rc.series + ' × ' : ''}${rc.obj}${unidad(EJ[i.e].u)}${rc.kg ? `<br>${co(rc.kg)} kg` : ''}</span></div>`; }).join('')}</div><button class="bt todo" data-a="cierra">Hecho</button></div>`);
  },
  descartar: (d, b) => confirma(b, '¿Seguro? Se pierde lo marcado', () => { paraReloj(); clearTimeout(tSes); borraSesion(activa().id); ui.sel = null; pinta(true); }),
  foco: d => {
    const p = S.perfil; if (!p.foco.includes(d.id) && p.foco.filter(x => !S.logros[x]).length >= 4) return avisa('Ya persigues cuatro retos. Quita uno para hacer sitio.');
    p.foco = toggle(p.foco, d.id); guardaPerfil(); const f = $('#focos'); if (f) { f.innerHTML = bFoco(dominados(S)); return; }
    pinta(); if ($('#hoja').open) { if ($('#hoja .polvo')) fiesta(RETO[d.id].req.find(x => S.logros[x]) || d.id); else hojaReto(d.id); } avisa(p.foco.includes(d.id) ? 'En ruta. Tu semana ya cuenta con él.' : 'Fuera de la ruta.');
  },
  sabe: d => { S.perfil.sabe = toggle(S.perfil.sabe, d.id); guardaPerfil(); pinta(); hojaReto(d.id); },
  esc: d => { const ids = ESCALERAS[+d.k][1], i = +d.i; const fuera = new Set(ids); if (i < 0) { /* también lo que lo daba por supuesto */ S.perfil.sabe = S.perfil.sabe.filter(x => !ids.some(q => x === q)); } else S.perfil.sabe = [...S.perfil.sabe.filter(x => !fuera.has(x)), ids[i]]; guardaPerfil(); pinta(); },
  pdia: d => { const n = toggle(S.perfil.dias, +d.d).sort(); if (!n.length) return avisa('Deja al menos un día.'); S.perfil.dias = n; guardaPerfil(); pinta(); },
  pmodo: d => { S.perfil.modo = d.m; guardaPerfil(); pinta(); },
  descarga: d => { S.perfil.sinDescarga = d.s || null; guardaPerfil(); pinta(); },
  pmin: d => { S.perfil.mins = +d.m; guardaPerfil(); pinta(); }, ppier: d => { const r = (S.perfil.evitar || []).filter(x => x !== 'ro' && x !== 'ca'); S.perfil.evitar = d.v ? r : [...r, 'ro', 'ca']; guardaPerfil(); pinta(); }, pmat: d => { S.perfil.mat = toggle(S.perfil.mat, d.m); guardaPerfil(); pinta(); }, pevi: d => { S.perfil.evitar = toggle(S.perfil.evitar || [], d.p); guardaPerfil(); pinta(); },
  atras: () => { ui.paso--; pinta(true); }, sigue: () => { if (ui.paso < 2) { ui.paso++; return pinta(true); } if (!S.perfil.foco.length) return avisa('Elige al menos un reto.'); S.perfil.listo = true; ui.tab = 'hoy'; ui.paso = 0; guardaPerfil(); pinta(true); },
  rehacer: () => abre(`<div class="cab muro" style="grid-template-columns:minmax(0,1fr) 44px"><h2>Lo que ya te sale</h2>${X}</div><div class="cuerpo" id="sabeh">${bSabe(dominados(S))}</div>`),
  borralogro: (d, b) => confirma(b, '¿Borrar vídeo y logro para siempre?', async () => { const l = S.logros[d.id]; delete S.logros[d.id]; guardaLogro(d.id); cierra(); pinta(); for (const x of [l.video, l.foto]) if (x && assets) await assets.delete(x).catch(() => { }); }),
  versesion: d => { const s = S.sesiones.find(x => x.id === d.id); abre(`<div class="cab muro" style="grid-template-columns:minmax(0,1fr) 44px"><div><h2>${DIAS[diaSem(s.fecha)]}, ${bonita(s.fecha)}</h2><p>${cuentaSeries(s)}${s.min ? `, ${s.min} min` : ''}</p></div>${X}</div><div class="cuerpo"><div>${s.items.filter(i => hechos(i).length).map(i => `<div class="enlace" style="cursor:default"><b>${h(EJ[i.e].n)}</b><span class="est">${hechos(i).join(' · ')}${unidad(EJ[i.e].u)}${i.kg != null ? `, ${co(i.kg)} kg` : ''}</span></div>`).join('')}</div><button class="bt liso" data-a="borrases" data-id="${h(s.id)}">Borrar sesión</button></div>`); },
  borrases: (d, b) => confirma(b, '¿Borrar para siempre?', () => { borraSesion(d.id); cierra(); pinta(); }),
  copia: () => navigator.clipboard.writeText(JSON.stringify(S, null, 1)).then(() => avisa('Copiado. Pégalo donde quieras guardarlo.'), () => avisa('El navegador no deja copiar aquí.')),
  recarga: () => location.reload(),
  ajusteok: () => { S.perfil.ajuste.visto = 1; delete S.perfil.ajuste.antes; guardaPerfil(); pinta(); },
  ajusteno: () => { const a = S.perfil.ajuste; Object.assign(S.perfil, a.antes); S.perfil.ajuste = { id: a.id, nota: a.nota, fecha: a.fecha, visto: 1, deshecho: 1 }; guardaPerfil(); pinta(); avisa('Ajuste deshecho.'); },
  pegaclave: () => { if (!navigator.clipboard?.readText) return avisa('Este navegador no deja pegar con el botón. Usa la casilla.'); navigator.clipboard.readText().then(conectaNube, () => avisa('No he podido leer lo copiado. Usa la casilla.')); },
  usaclave: () => conectaNube($('#clave').value),
  subeya: async () => { MOVIL.nube.toca(); avisa('Subiendo…'); await sincroniza(); avisa($('#nube')?.textContent.includes('Todo subido') ? 'Subido.' : 'No se ha podido subir. Mira el motivo en Perfil.'); },
  sinnube: (d, b) => confirma(b, '¿Dejar de subir tus datos?', () => { MOVIL.nube.desconecta(); pinta(); }),
  guardacopia: () => MOVIL.guarda(S).then(ok => { if (ok) { S.perfil.copia = hoyISO(); guardaPerfil(); pinta(); avisa('Copia guardada.'); } }, () => avisa('No se ha podido guardar. Usa «Copiar mis datos».')),
  local: () => { nube = null; carga(leeLocal()); }
};
function confirma(b, t, f) { if (b.dataset.ok) return f(); b.dataset.ok = 1; const o = b.textContent; b.textContent = t; setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = o; } }, 4000); }
function ajusta(i, d) { const it = activa().items[i], u = EJ[it.e].u, k = ui.sel[1], v = it.sets[k], p = u === 's' && v >= 20 ? 5 : 1; ponSerie(i, k, Math.max(1, v + d * p)); }
async function espacio() { if (!assets || PRUEBA || MOVIL) return; try { const { usage: u } = await assets.list(); const e = $('#espacio'); if (e) e.textContent = `Se guardan en tu cuenta y solo los ves tú. Vídeos: ${co(u.bytes / 1048576)} de ${Math.round(u.maxBytes / 1048576)} MB.`; } catch { } }

/* Mantener pulsado repite, cada vez más rápido. */
let rep = null, repetido = false; const paraRep = () => { clearTimeout(rep); rep = null; };
document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-rep]'); repetido = false; if (!b) return; let ms = 180; const f = () => { if (!b.isConnected) return paraRep(); repetido = true; A[b.dataset.a](b.dataset, b); ms = Math.max(45, ms * .92); rep = setTimeout(f, ms); }; paraRep(); rep = setTimeout(f, 420); });
['pointerup', 'pointercancel', 'blur'].forEach(t => addEventListener(t, paraRep)); document.addEventListener('contextmenu', e => { if (e.target.closest('[data-rep]')) e.preventDefault(); });
document.addEventListener('click', e => {
  if (repetido) { repetido = false; if (e.target.closest('[data-rep]')) return; }
  const b = e.target.closest('[data-a]'); if (b && !b.disabled) { if (subiendo) return; A[b.dataset.a]?.(b.dataset, b); if (b.dataset.a === 'esc' && $('#sabeh')) { const c = $('#sabeh'), y = c.scrollTop; c.innerHTML = bSabe(dominados(S)); c.scrollTop = y; } }
  else if (e.target === $('#hoja') && !subiendo) cierra();
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-a]')) { e.preventDefault(); A[e.target.dataset.a](e.target.dataset, e.target); } });
const aNum = t => { const n = parseFloat(String(t).replace(',', '.')); return isFinite(n) && n >= 0 ? n : null; };
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'busca') { const antes = !!ui.q || ui.modo === 'lista'; ui.q = t.value; if (antes !== (!!ui.q || ui.modo === 'lista') || !$('#lista')) { const p = t.selectionStart; pinta(); const n = $('#busca'); n.focus(); n.setSelectionRange(p, p); } else $('#lista').innerHTML = vLista(); }
  else if (t.id === 'bfoco') { ui.buscaFoco = t.value; $('#focos').innerHTML = bFoco(dominados(S)); }
  else if (t.dataset.kg) { const s = activa(); s.items[+t.dataset.kg].kg = aNum(t.value); guardaPronto(s); }
  else if (t.id === 'peso') { const n = aNum(t.value); if (n >= 30 && n <= 250) { S.perfil.peso = n; clearTimeout(A.tp); A.tp = setTimeout(guardaPerfil, 600); } }
  else if (t.id === 'va' || t.id === 'vb') { const x = +t.value; if (t.id === 'va') { clip.a = Math.min(x, clip.b - .5); t.value = clip.a; } else { clip.b = Math.max(x, clip.a + .5); t.value = clip.b; } $('#previa').pause(); $('#previa').currentTime = x; tramo(); }
});
document.addEventListener('error', e => { if (e.target.matches?.('.vid img')) e.target.remove(); }, true);
document.addEventListener('change', e => { const t = e.target; if (t.dataset.traer != null && t.files[0]) { t.files[0].text().then(x => { const d = JSON.parse(x); if (!d?.perfil?.dias) throw 0; carga(mezcla(d)); guardaPerfil(); ui.tab = 'hoy'; ui.paso = 0; pinta(true); avisa('Copia recuperada.'); }).catch(() => avisa('Ese archivo no es una copia de Proeza.')); t.value = ''; return; } if ((t.id === 'graba' || t.id === 'elige') && t.files[0]) cargaVideo(t.dataset.id, t.files[0]); });
let anchoPrevio = innerWidth; addEventListener('resize', () => { if (innerWidth !== anchoPrevio) { anchoPrevio = innerWidth; if (!['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) pinta(); } });
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { colores(); dibuja(); }); const mira = new MutationObserver(() => { colores(); dibuja(); }); mira.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); document.fonts?.ready.then(dibuja);
setInterval(() => { const s = activa(), c = $('#crono'); if (s && c) c.textContent = tiempo(s); }, 15000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && arrancada && !activa() && ui.dv !== hoyISO()) { ui.dv = hoyISO(); pinta(); } });

/* ---------- Arranque ---------- */
function leeLocal() { try { return JSON.parse(localStorage.getItem('proeza')) || VACIO(); } catch { return VACIO(); } }
function sanea(x) {
  const v = VACIO(); const p = { ...v.perfil, ...(x.perfil || {}) };
  ['foco', 'sabe'].forEach(k => p[k] = p[k].filter(i => RETO[i]));
  return { perfil: p, logros: x.logros || {}, sesiones: (x.sesiones || []).map(s => ({ ...s, items: s.items.filter(i => EJ[i.e]) })) };
}
async function conectaNube(t) {
  const k = (t || '').trim(); if (!/^(github_pat_|ghp_)\w{20,}$/.test(k)) return avisa('Lo copiado no parece una clave de GitHub.');
  avisa('Conectando…');
  try {
    let unido; await MOVIL.nube.conecta(k, r => { unido = null; if (!r?.perfil) return S; const { subido, ...d } = r; const m = mezcla(d); return unido = S.perfil.listo ? { ...m, perfil: { ...S.perfil, marcas: { ...r.perfil.marcas, ...S.perfil.marcas } } } : m; });
    if (unido) { S = sanea(unido); try { localStorage.setItem('proeza', JSON.stringify(S)); } catch { } }
    pinta(); avisa('Conectado. Tus datos ya están subidos.'); subePronto(300);
  } catch (e) { avisa(e.message); }
}
/* Recuperar una copia no pisa lo que ya hay en el teléfono: suma sesiones y logros, y conserva los retos elegidos. */
function mezcla(d) {
  if (!S.perfil.listo) return d;
  const ses = new Map((d.sesiones || []).map(s => [s.id, s])); S.sesiones.forEach(s => ses.set(s.id, s));
  return { perfil: { ...d.perfil, foco: S.perfil.foco.length ? S.perfil.foco : d.perfil.foco }, logros: { ...d.logros, ...S.logros }, sesiones: [...ses.values()] };
}
function carga(x) { S = sanea(x); arrancada = true; ui.dv = hoyISO(); if (MOVIL) subePronto(400); pinta(!carga.ya); carga.ya = true; ui.volver = 0; }

async function arranca(previo) {
  if (previo && previo.ui) Object.assign(ui, previo.ui, { volver: 1 });
  if (MOVIL) { assets = await MOVIL.abre(); return carga(MOVIL.enlace() || leeLocal()); }
  if (PRUEBA) {                    /* versión de prueba: los vídeos viven solo mientras está abierta */
    assets = { upload: async (b, o) => ({ id: o.type.startsWith('image') ? await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }) : URL.createObjectURL(b) }), delete: async id => { if (id.startsWith('blob:')) URL.revokeObjectURL(id); } };
    const l = leeLocal(); Object.values(l.logros || {}).forEach(x => { if (x.video?.startsWith('blob:')) x.video = null; }); return carga(l);
  }
  if (!window.claude?.use) return carga(leeLocal());
  setTimeout(() => { if (!arrancada) $('#carga').innerHTML = 'Está tardando en llegar a tus datos. Comprueba que has iniciado sesión en claude.ai.<br><br><button class="bt" data-a="local">Probar sin cuenta</button>'; }, 10000);
  const [d, u, as] = await Promise.all([claude.use('db'), claude.use('user'), claude.use('assets')]);
  const id = u && await u.id(); if (arrancada) return;
  if (!d || !id) {                 /* nunca caer en la puesta a punto sin avisar: parecería que se han borrado los datos */
    $('#carga').innerHTML = `No he podido conectar con tu cuenta (${!d ? 'datos' : 'usuario'}). Ábrela en claude.ai con tu sesión iniciada. Tus datos siguen guardados.<br><br><button class="bt" data-a="recarga">Reintentar</button> <button class="bt liso" data-a="local">Usar sin cuenta</button>`; return;
  }
  nube = d; assets = as; base = 'data/users/' + id;
  const L = { perfil: null, logros: null, sesiones: null }, copia = o => JSON.parse(JSON.stringify(o)); let ocupado;
  const llega = () => {
    if (!L.perfil || !L.logros || !L.sesiones || !nube) return;
    if (!arrancada) return carga({ perfil: L.perfil.v, logros: L.logros, sesiones: L.sesiones });
    /* cambios desde otro dispositivo: se aplican si aquí no hay nada a medias */
    if (!S.perfil.listo && L.perfil.v.listo) return carga({ perfil: L.perfil.v, logros: L.logros, sesiones: L.sesiones });   /* el perfil llegó tarde */
    clearTimeout(ocupado); ocupado = setTimeout(() => {
      if (Object.values(colas).some(q => q.activo) || activa() || $('#hoja').open || ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      const n = sanea({ perfil: L.perfil.v, logros: L.logros, sesiones: L.sesiones });
      const orden = o => JSON.stringify([o.perfil, Object.keys(o.logros).sort(), [...o.sesiones].sort((a, b) => a.id < b.id ? -1 : 1).map(s => [s.id, s.fin])]);
      if (S.perfil.listo && n.perfil.listo && orden(n) !== orden(S)) { S = n; pinta(); }
    }, 1200);
  };
  const mal = () => { if (!arrancada) { nube = null; assets = null; $('#carga').innerHTML = 'No se han podido leer tus datos. Recarga la página para volver a intentarlo.'; } };
  const vale = s => !(s.metadata.fromCache && !arrancada && (s.empty || s.exists === false));
  d.doc(base + '/perfil').onSnapshot(s => { if (!vale(s)) return; L.perfil = { v: s.exists ? copia(s.data()) : {} }; llega(); }, mal);
  d.collection(base + '/perfil/logros').onSnapshot(s => { if (!vale(s)) return; L.logros = Object.fromEntries(s.docs.map(x => [x.id, copia(x.data())])); llega(); }, mal);
  d.collection(base + '/perfil/sesiones').onSnapshot(s => { if (!vale(s)) return; L.sesiones = s.docs.map(x => copia(x.data())); llega(); }, mal);
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ ui: { tab: ui.tab, rama: ui.rama, modo: ui.modo, q: ui.q, filtro: ui.filtro, dia: ui.dia, paso: ui.paso, buscaFoco: ui.buscaFoco } }));
if (hot?.ready) hot.ready(arranca); else arranca(hot?.data);
}
