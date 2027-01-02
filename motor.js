/* Motor de Proeza: funciones puras, sin pantalla. Reutilizable tal cual en una app nativa. */
if (typeof require !== 'undefined' && typeof EJ === 'undefined') Object.assign(globalThis, require('./datos.js'));

/* ---------- Fechas locales: 'AAAA-MM-DD' ---------- */
const dos = n => String(n).padStart(2, '0');
const aISO = d => d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
const deISO = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const sumaDias = (s, n) => { const d = deISO(s); d.setDate(d.getDate() + n); return aISO(d); };
const diaSem = s => (deISO(s).getDay() + 6) % 7;            /* lunes = 0 */
const lunesDe = s => sumaDias(s, -diaSem(s));
const difDias = (a, b) => Math.round((deISO(a) - deISO(b)) / 864e5);

const limita = (x, a, b) => Math.max(a, Math.min(b, x));
const redondea = (x, p) => Math.round(x / p) * p;
const azar = t => { let h = 2166136261; for (const c of t) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; };

/* ---------- Qué sabe hacer ya: logros + declarado + requisitos de ambos ---------- */
function dominados(S) {
  const h = new Set();
  const sube = id => { if (h.has(id) || !RETO[id]) return; h.add(id); RETO[id].req.forEach(sube); };
  Object.keys(S.logros).forEach(sube);
  (S.perfil.sabe || []).forEach(sube);
  return h;
}
const abierto = (r, have) => !have.has(r.id) && r.req.every(q => have.has(q));

/* Primeros eslabones que faltan para llegar a un reto. */
function frontera(id, have) {
  const out = new Set(), visto = new Set();
  const baja = x => {
    if (have.has(x) || visto.has(x)) return; visto.add(x);
    const faltan = RETO[x].req.filter(q => !have.has(q));
    if (!faltan.length) out.add(x); else faltan.forEach(baja);
  };
  baja(id);
  return [...out];
}
/* Cuántos retos faltan en total, contándolo. */
function pendientes(id, have) {
  const v = new Set(); const b = x => { if (have.has(x) || v.has(x)) return; v.add(x); RETO[x].req.forEach(b); }; b(id); return v.size;
}
/* Línea principal hasta el reto: el último superado y lo que falta. */
function camino(id, have) {
  const memo = {};
  const largo = x => memo[x] ?? (memo[x] = have.has(x) ? 0 : 1 + Math.max(0, ...RETO[x].req.map(largo)));
  const via = [id]; let x = id;
  while (!have.has(x) && RETO[x].req.length) {
    x = [...RETO[x].req].sort((a, b) => largo(b) - largo(a) || (RETO[b].rama === RETO[id].rama) - (RETO[a].rama === RETO[id].rama) || RETO[b].t - RETO[a].t)[0];
    via.unshift(x);
  }
  return via;
}

/* ---------- Historial ---------- */
const terminadas = S => S.sesiones.filter(s => s.fin).sort((a, b) => a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : (b.id > a.id ? 1 : -1));
const hechos = it => it.sets.filter(v => v != null);
function historia(S, e) {
  const out = [];
  for (const s of terminadas(S)) for (const it of s.items) if (it.e === e && hechos(it).length) out.push({ ...it, fecha: s.fecha });
  return out;
}
const AÑADIDO = { dom_l: 1, fon_l: 1 };
const rmDe = (e, kg, reps, peso) => AÑADIDO[e] ? (peso + kg) * (1 + (reps - 1) / 30) - peso : kg * (1 + (reps - 1) / 30);
function mejorRM(S, e, hoy) {
  let m = 0;
  for (const it of historia(S, e)) {
    if (difDias(hoy, it.fecha) > 90) break;
    if (it.kg != null) hechos(it).forEach(r => { if (r > 0 && r <= 12) m = Math.max(m, rmDe(e, it.kg, r, S.perfil.peso)); });
  }
  return m;
}
const kilosReto = (r, peso) => r.lift ? (r.lift.rel ? redondea(r.lift.v * peso, 0.5) : r.lift.v) : null;

/* ---------- Doble progresión: primero más repeticiones, luego más peso ---------- */
const paso = (u, v) => u === 's' ? (v < 20 ? 2 : v < 90 ? 5 : 10) : u === 'm' ? (v < 12 ? 1 : v < 40 ? 2 : 5) : (v < 20 ? 1 : 2);
const sigueKg = (ej, kg) => (PLACAS[ej.id] || []).find(x => x > kg + 0.4) ?? kg + saltoKg(ej);
const antesKg = (ej, kg) => { const l = PLACAS[ej.id], x = l && l.filter(v => v < kg - 0.4).pop(); return Math.max(0, x ?? (l ? 0 : kg - saltoKg(ej))); };
const saltoKg = ej => ej.eq === 'mancuernas' ? 2 : (ej.p === 'ro' || ej.p === 'ca') && ej.id !== 'arr' && ej.id !== 'car' ? 5 : 2.5;

function receta(S, e, meta, have) {
  const ej = EJ[e], hi = meta || ej.hi;
  const lo = meta ? Math.min(hi, Math.max(ej.lo, Math.round(meta * 0.4))) : ej.lo;
  const h = historia(S, e).filter(it => !it.desc);   /* la descarga no cuenta para progresar */
  const cg = (S.perfil.cargas || {})[e];           /* punto de partida corregido a mano: vale hasta que se entrena con él */
  if (cg && !(h[0] && h[0].fecha >= cg.desde)) return { series: ej.s, obj: limita(cg.reps || lo, 1, hi), kg: ej.u === 'k' ? cg.kg ?? h[0]?.kg ?? null : null, nota: 'Ajustado en tu plan.' };
  if (!h.length) {
    const mk = (S.perfil.marcas || {})[e];
    if (mk && ej.u === 'k') return { series: ej.s, obj: limita(mk.reps, ej.lo, ej.hi), kg: mk.kg, nota: 'Punto de partida según tu registro.' };
    let kg = null;
    if (ej.u === 'k') {
      const sabidos = RETOS.filter(r => r.lift && r.lift.e === e && have.has(r.id)).map(r => kilosReto(r, S.perfil.peso));
      if (sabidos.length) kg = Math.max(0, redondea(AÑADIDO[e] ? (Math.max(...sabidos) + S.perfil.peso) * 0.85 - S.perfil.peso : Math.max(...sabidos) * 0.8, 2.5));
    }
    let ini = lo;
    if (ej.u !== 'k') {                              /* arranca según lo que ya te sale */
      const m = Math.max(0, ...RETOS.filter(r => have.has(r.id)).flatMap(r => r.ejs.filter(x => x.e === e && x.meta).map(x => x.meta)));
      ini = Math.min(hi, Math.max(lo, Math.round(m * 0.6)));
    }
    if (ej.p === 'co' && ej.u === 'r' && !meta && have.has('plk60')) ini = Math.max(ini, Math.min(10, Math.round(hi * 0.85)));
    if (ej.u === "s" && ini > 20) ini = redondea(ini, 5);
    return { series: ej.s, obj: ini, kg, nota: ej.u === 'k' && kg == null ? 'Elige un peso con el que te sobren 2 repeticiones.' : 'Primera vez: busca buena técnica.' };
  }
  const u = h[0], v = hechos(u), completo = v.length >= Math.min(u.sets.length, 2) && v.length === u.sets.length && v.every(x => x >= u.obj);
  if (ej.u === 'k') {
    let kg = u.kg, obj = u.obj;
    if (completo) {
      if (obj >= ej.hi) { const n = sigueKg(ej, kg || 0); return { series: ej.s, obj: ej.lo, kg: n, nota: `Subes ${String(redondea(n - (kg || 0), 0.5)).replace('.', ',')} kg.` }; }
      return { series: ej.s, obj: obj + 1, kg, nota: 'Una repetición más que la última vez.' };
    }
    const u2 = h[1], fallo2 = u2 && u2.kg === kg && hechos(u2).some(x => x < u2.obj);
    if (fallo2 && kg) return { series: ej.s, obj: ej.lo, kg: Math.max(0, redondea(kg * 0.9, 2.5)), nota: 'Dos sesiones atascado: baja un 10 % y vuelve a subir.' };
    return { series: ej.s, obj: Math.max(ej.lo, obj), kg, nota: 'Repite hasta completar todas las series.' };
  }
  let base = Math.min(hi, u.obj);
  if (completo) {
    const n = Math.min(hi, Math.max(base, Math.min(...v)) + paso(ej.u, base));
    return { series: ej.s, obj: Math.max(lo, n), kg: null, nota: n > base ? `Sube desde ${base}.` : 'Ya estás en el objetivo.' };
  }
  const u2 = h[1], fallo2 = u2 && hechos(u2).some(x => x < u2.obj);
  if (fallo2) return { series: ej.s, obj: Math.max(1, base - paso(ej.u, base)), kg: null, nota: 'Baja un paso para recuperar calidad.' };
  return { series: ej.s, obj: base, kg: null, nota: 'Repite hasta completar todas las series.' };
}

/* ---------- ¿Toca intentarlo? ---------- */
const conMaterial = (S, e) => !EJ[e].eq || (S.perfil.mat || []).includes(EJ[e].eq);
function avance(S, r, hoy) {                       /* 0..1 según tus registros */
  if (S.logros[r.id]) return 1;
  if (r.lift) { const g = kilosReto(r, S.perfil.peso); return limita(mejorRM(S, r.lift.e, hoy) / g, 0, 1); }
  const k = r.ejs.find(x => conMaterial(S, x.e)); if (!k) return 0;
  const h = historia(S, k.e).filter(it => difDias(hoy, it.fecha) <= 45);
  if (k.meta) return limita(Math.max(0, ...h.map(it => Math.max(...hechos(it)))) / k.meta, 0, 1);
  const m = h.filter(it => it.r === r.id); if (!m.length) return 0;
  const ej = EJ[k.e], v = hechos(m[0]);
  if (ej.u === 'k') return 0;
  return limita(Math.min(...v) / ej.hi, 0, 1) * (v.length >= Math.min(ej.s, m[0].sets.length) ? 1 : 0.9);
}
const listo = (S, r, hoy) => avance(S, r, hoy) >= (r.lift ? 1 : r.ejs[0].meta ? 0.9 : 1);

/* ---------- Generador ---------- */
const SUAVES = { in: 1, fl: 1, co: 1, ag: 1, ai: 1 };           /* patrones que toleran días seguidos */
const costeDe = (ej, obj, n) => ej.u === 'm' ? n * obj + (n > 1 ? n * 1.5 : 1)
  : ej.p === 'fl' ? n * (0.4 + Math.min(obj, 180) / 60 * (/lado/.test(ej.cue) ? 2 : 1) * (ej.u === 's' ? 1 : 0.4))
  : ej.p === 'ai' ? n * 1.7
  : ej.u === 's' || ej.p === 'co' ? n * (1.2 + (ej.u === 's' ? obj / 60 : 0.4)) : n * (ej.u === 'k' ? 2.8 : 2.6);
/* Las series explosivas o de técnica de un reto suman la mitad como trabajo de fuerza. */
const cuenta = (ej, n, S, por) => ej.p === 're' ? 1 : por === 'foco' && modoDe(S).meta && !SUAVES[ej.p] ? n / 2 : n;

const modoDe = S => MODOS[S.perfil.modo] || MODOS.mixto;
/* Semana 1 a 6 del ciclo; la sexta es de descarga: mitad de series con el mismo peso. */
function cicloDe(S, f) {
  if (!S.perfil.ciclo) return { n: 0, desc: false };
  const n = ((Math.floor(difDias(lunesDe(f), S.perfil.ciclo) / 7) % 6) + 6) % 6 + 1;
  return { n, toca: n === 6, desc: n === 6 && S.perfil.sinDescarga !== lunesDe(f) };
}
/* Fijos de la base para un patrón con el material disponible. */
const sinPierna = S => ['ro', 'ca'].every(p => (S.perfil.evitar || []).includes(p));
const coreAlto = have => have.has('plk60');
const baseDe = (p, have) => p === 'co' && coreAlto(have) ? CORE_ALTO : BASE[p] || [];
const fijos = (S, p, have) => baseDe(p, have).filter(e => conMaterial(S, e) && !(e === 'gem' && sinPierna(S))).slice(0, p === 'co' && coreAlto(have) ? 3 : FIJOS[p] || 2);

function objetivos(S) {
  const p = S.perfil, esc = limita(p.dias.length * p.mins / 240, 0.4, 2), o = {}, extra = modoDe(S).meta && sinPierna(S) ? 1.3 : 1;   /* sin pierna, ese tiempo va al tren superior */
  for (const k in PATRONES) o[k] = (p.evitar || []).includes(k) ? 0 : (modoDe(S).meta ? modoDe(S).meta[k] : PATRONES[k].meta) * extra * (k === 're' ? limita(esc, 0.5, 1.5) : esc);
  return o;
}

function contexto(S, hoy) {
  const have = dominados(S), lun = lunesDe(hoy), acc = {}, ult = {}, usoEj = {}, usoReto = {}, obj = objetivos(S);
  for (const k in PATRONES) { acc[k] = 0; ult[k] = -99; }
  const foco = S.perfil.foco.filter(f => RETO[f] && !S.logros[f]);
  const front = [];
  foco.forEach(f => (have.has(f) ? [f] : frontera(f, have)).forEach(id => { if (!front.some(x => x.r === id)) front.push({ r: id, f }); }));
  front.forEach(({ r }) => RETO[r].ejs.slice(0, 1).forEach(x => { const p = EJ[x.e].p; if (!(S.perfil.evitar || []).includes(p)) obj[p] = Math.max(obj[p], (modoDe(S).meta ? 0 : PATRONES[p].meta * 1.25) * limita(S.perfil.dias.length * S.perfil.mins / 240, 0.4, 2)); }));
  for (const s of terminadas(S)) {
    const dd = difDias(s.fecha, lun); if (dd < -7) break;
    s.items.forEach(it => {
      const n = hechos(it).length; if (!n || !EJ[it.e]) return; const p = EJ[it.e].p;
      ult[p] = Math.max(ult[p], dd);
      if (dd >= 0) { acc[p] += cuenta(EJ[it.e], n, S, it.por); usoEj[it.e] = (usoEj[it.e] || 0) + 1; if (it.r) usoReto[it.r] = (usoReto[it.r] || 0) + 1; }
    });
  }
  const ciclo = cicloDe(S, hoy); if (ciclo.desc) for (const k in obj) obj[k] *= SUAVES[k] && k !== 'ai' && k !== 'co' ? 1 : 0.5;
  return { have, lun, acc, ult, usoEj, usoReto, obj, foco, front, ciclo, semilla: lun };
}

function generar(S, C, dia, hoy, mins = S.perfil.mins) {
  const total = mins - (mins <= 30 ? 5 : 8), items = [], enSesion = {};
  let resta = total;
  const libre = p => C.obj[p] > 0 && (SUAVES[p] || C.ult[p] !== dia - 1);
  const pon = (e, meta, r, f, por, tope = 9, tri = 0) => {
    const ej = EJ[e], coste = (a, b, c) => costeDe(a, b, c) * (tri ? 0.55 : 1); if (items.some(i => i.e === e)) return false;
    const rc = receta(S, e, meta, C.have); let n = rc.series, obj = rc.obj;
    if (ej.u === 'm') { const max = Math.floor(total * (por === 'foco' ? 0.6 : 0.35) / n); if (obj > max) obj = max; if (obj < 1 || (n === 1 && obj < 8)) return false; }
    if (C.ciclo.desc && ej.p !== 'in' && ej.p !== 'fl') n = Math.max(2, Math.ceil(n / 2));
    while (n > 2 && (coste(ej, obj, n) > resta || n > tope)) n--;
    if (ej.u === 'm' && n * obj + 1 > resta) return false;
    if (coste(ej, obj, n) > resta + 1) return false;
    items.push({ e, r: r || null, f: f || null, por, ...(tri ? { tri: 1 } : {}), ...(C.ciclo.desc && ej.p !== 'in' && ej.p !== 'fl' ? { desc: 1 } : {}), obj, kg: rc.kg, nota: rc.nota, sets: Array(n).fill(null) });
    resta -= coste(ej, obj, n);
    enSesion[ej.p] = (enSesion[ej.p] || 0) + 1;
    C.acc[ej.p] += cuenta(ej, n, S, por); C.ult[ej.p] = dia;
    C.usoEj[e] = (C.usoEj[e] || 0) + 1; if (r) C.usoReto[r] = (C.usoReto[r] || 0) + 1;
    return true;
  };
  const antes = { ...C.ult };
  const puede = p => C.obj[p] > 0 && (SUAVES[p] || antes[p] !== dia - 1);

  /* 1. Enfoque: lo que falta para tus retos, con la cabeza y el cuerpo frescos. */
  const conBase = !!modoDe(S).meta, topeDia = mins <= 30 ? 5 : mins <= 60 ? 7 : 9;
  const plazas = conBase ? Math.min(modoDe(S).plazas, C.foco.length, mins <= 30 ? 1 : 9) : Math.min(mins <= 30 ? 1 : mins <= 60 ? 2 : 3, Math.max(1, C.foco.length));
  let puestos = 0;
  const cola = [...C.front].sort((a, b) => (C.usoReto[a.r] || 0) - (C.usoReto[b.r] || 0));
  const focosHoy = new Set();
  for (const vuelta of [0, 1]) for (const { r, f } of cola) {
    if (puestos >= plazas) break;
    if (vuelta === 0 && focosHoy.has(f)) continue;
    /* con base fija, el bloque de reto es solo lo específico: la fuerza general ya la pone la base */
    const ops = RETO[r].ejs.filter((x, i) => conMaterial(S, x.e) && (!conBase || !i || (SUAVES[EJ[x.e].p] && !conMaterial(S, RETO[r].ejs[0].e))) && !(S.perfil.evitar || []).includes(EJ[x.e].p) && (SUAVES[EJ[x.e].p] || antes[EJ[x.e].p] !== dia - 1) && (conBase || (C.obj[EJ[x.e].p] > 0 && C.acc[EJ[x.e].p] < 1.7 * C.obj[EJ[x.e].p])) && !(enSesion[EJ[x.e].p] > 1))
      .sort((a, b) => (C.usoEj[a.e] || 0) - (C.usoEj[b.e] || 0) || RETO[r].ejs.indexOf(a) - RETO[r].ejs.indexOf(b));
    for (const x of ops) if (pon(x.e, x.meta, r, f, 'foco', mins <= 30 ? 3 : conBase && !SUAVES[EJ[x.e].p] ? 4 : 5)) { puestos++; focosHoy.add(f); break; }
  }

  /* Triserie de core, una vez por semana y con nivel: se reserva su tiempo y se añade al final. */
  const triserie = conBase && coreAlto(C.have) && C.obj.co > 0 && mins >= 45 && !CORE_ALTO.some(e => C.usoEj[e]) ? CORE_ALTO.filter(e => conMaterial(S, e)) : [];
  const reserva = triserie.length > 1 ? triserie.length * (C.ciclo.desc ? 2 : 3) * 0.9 : 0; resta -= reserva;

  /* 2. Equilibrio: se rellena con el patrón que más se está quedando atrás esta semana. */
  const agotado = conBase && coreAlto(C.have) && mins >= 45 ? { co: 1 } : {};
  /* cada día se lleva su parte de lo que falta, para no vaciar el final de la semana */
  const quedan = Math.max(1, (C.dias || S.perfil.dias).filter(x => x >= dia).length), series = () => items.reduce((a, it) => a + (it.por === 'base' ? it.sets.length : 0), 0);
  const cupo = Math.ceil(Object.keys(BASE).reduce((a, p) => a + Math.max(0, C.obj[p] - C.acc[p]), 0) / quedan) + 1;
  for (let guarda = 0; guarda < 30 && resta > 3 && items.length < topeDia; guarda++) {
    const cand = Object.keys(PATRONES).filter(p => C.obj[p] > 0 && !agotado[p]).map(p => {
      const falta = (C.obj[p] - C.acc[p]) / C.obj[p];
      return { p, v: falta * (puede(p) ? 1 : 0.25) * (enSesion[p] ? 0.3 : 1) + azar(C.semilla + dia + p) * 0.05 };
    }).filter(x => x.v > 0.08).sort((a, b) => b.v - a.v);
    if (!cand.length) break;
    const p = cand[0].p, ops = [];
    if (conBase && BASE[p]) {
      if (series() >= cupo) break;
      const usados = fijos(S, p, C.have).filter(e => !items.some(it => it.e === e)).sort((a, b) => (C.usoEj[a] || 0) - (C.usoEj[b] || 0));
      if (!usados.some(e => pon(e, null, haciaDe(e, C.have), null, 'base', enSesion[p] ? 3 : 4))) agotado[p] = 1;
      continue;
    }
    for (const r of RETOS) {
      if (!abierto(r, C.have)) continue;
      r.ejs.forEach((x, i) => {
        if (EJ[x.e].p !== p || !conMaterial(S, x.e) || items.some(it => it.e === x.e)) return;
        const enFoco = C.front.find(q => q.r === r.id);
        ops.push({ x, r: r.id, f: enFoco && enFoco.f, v: r.t + (i ? 0.8 : 0) + (C.usoEj[x.e] || 0) * 1.6 - (enFoco ? 3 : 0) + azar(C.semilla + r.id) * 1.2 });
      });
    }
    ops.sort((a, b) => a.v - b.v);
    let ok = false;
    for (const o of ops.slice(0, 6)) if (pon(o.x.e, o.x.meta, o.r, o.f, o.f ? 'foco' : 'equilibrio', enSesion[p] ? 3 : 4)) { ok = true; break; }
    if (!ok) agotado[p] = 1;
  }

  if (reserva) { resta += reserva; triserie.forEach(e => pon(e, null, null, null, 'base', 3, 1)); }

  const orden = it => { const p = EJ[it.e].p; return p === 'in' ? 1 : p === 'ai' ? 4 : p === 'co' ? 5 : p === 'ag' ? 6 : p === 're' ? 7 : p === 'fl' ? 8 : it.por === 'foco' ? 2 : 3; };
  items.sort((a, b) => orden(a) - orden(b));
  return { items, min: Math.round(mins - Math.max(0, resta)) };
}

/* Siguiente marca de peso a la que lleva un ejercicio de la base. */
const haciaDe = (e, have) => (RETOS.filter(r => r.lift && r.lift.e === e && abierto(r, have)).sort((a, b) => a.t - b.t)[0] || {}).id || null;

/* Días de esta semana en los que toca entrenar. Lo fijo es cuántas sesiones haces; los días del perfil son los habituales.
   Si uno se pasa, la sesión va a otro día; si se adelanta, sobra el que peor encaje. hoySi: se entrena hoy aunque no tocara. */
function reparte(S, hoy, hoySi) {
  const lun = lunesDe(hoy), hoyI = diaSem(hoy), usual = S.perfil.dias, con = new Set(), cuentan = new Set();
  terminadas(S).forEach(s => { const i = difDias(s.fecha, lun); if (i >= -1 && i < 7) { con.add(i); if (i >= 0 && !s.extra) cuentan.add(i); } });
  const n = usual.length - cuentan.size; if (n <= 0) return [];
  const libres = [0, 1, 2, 3, 4, 5, 6].filter(i => i >= hoyI && !con.has(i)), suyos = libres.filter(i => usual.includes(i)), fijo = hoySi && libres.includes(hoyI);
  if (suyos.length === n && (!fijo || suyos.includes(hoyI))) return suyos;
  const racha = ds => { let m = 0, r = 0; for (let i = -1; i <= 7; i++) { r = ds.has(i) ? r + 1 : 0; m = Math.max(m, r); } return m; };
  const tope = Math.max(2, racha(new Set(usual))), de = suyos.length > n && !fijo ? suyos : libres;
  for (let k = Math.min(n, de.length); k > 0; k--) {
    let mejor = null, min = Infinity;
    for (let b = 1; b < 1 << de.length; b++) {
      const el = de.filter((_, j) => b >> j & 1); if (el.length !== k || (fijo && !el.includes(hoyI))) continue;
      const ds = new Set([...con, ...el]); if (usual.includes(0)) ds.add(7);
      if (k > 1 && racha(ds) > tope) continue;             /* recuperar no compensa encadenar demasiados días */
      let c = 0; for (const i of ds) if (ds.has(i + 1)) c += usual.includes(i) && usual.includes(i + 1) ? 1 : 3;
      el.forEach(i => { c += (usual.includes(i) ? 0 : 2) + i * 0.1; });
      if (c < min) { min = c; mejor = el; }
    }
    if (mejor) return mejor;
  }
  return [];
}

/* Semana completa: lo ya entrenado se respeta y lo que queda se recalcula sobre ello. */
function semana(S, hoy, hoySi) {
  const C = contexto(S, hoy), dias = C.dias = reparte(S, hoy, hoySi), lun = C.lun, hoyI = diaSem(hoy), out = [];
  const hecho = { ...C.acc };
  for (let i = 0; i < 7; i++) {
    const fecha = sumaDias(lun, i), ses = terminadas(S).filter(s => s.fecha === fecha);
    const toca = dias.includes(i), usual = S.perfil.dias.includes(i);
    const d = { i, fecha, ses, toca, usual, plan: null };
    if (i >= hoyI && toca && !ses.length) { d.plan = generar(S, C, i, hoy); if (!d.plan.items.length) d.plan = null; }
    out.push(d);
  }
  return { dias: out, C, hecho, obj: C.obj, previsto: { ...C.acc } };
}
/* Sesión suelta en un día sin plan. */
function sesionExtra(S, hoy, mins) { const C = contexto(S, hoy); return generar(S, C, diaSem(hoy), hoy, mins); }

function porGrupos(w) {
  return GRUPOS.map(g => {
    const ps = Object.keys(PATRONES).filter(p => PATRONES[p].g === g), s = o => ps.reduce((a, p) => a + (o[p] || 0), 0);
    return { g, hecho: Math.round(s(w.hecho)), previsto: Math.round(s(w.previsto)), obj: Math.round(s(w.obj)) };
  }).filter(x => x.obj > 0);
}

/* Otra opción para el mismo patrón, sin salir de lo que te toca. */
function alternativas(S, item, usados) {
  const have = dominados(S), p = EJ[item.e].p, visto = new Set(usados), out = [];
  if (item.por === 'base') [...new Set([...baseDe(p, have), ...(BASE[p] || [])])].forEach(e => { if (visto.has(e) || !conMaterial(S, e)) return; visto.add(e); const rc = receta(S, e, null, have); out.push({ e, r: haciaDe(e, have), f: null, por: 'base', ...(item.tri ? { tri: 1 } : {}), ...(item.desc ? { desc: 1 } : {}), obj: rc.obj, kg: rc.kg, nota: rc.nota, sets: Array(item.sets.length).fill(null) }); });
  RETOS.filter(r => abierto(r, have)).sort((a, b) => a.t - b.t).forEach(r => r.ejs.forEach(x => {
    if (EJ[x.e].p === p && conMaterial(S, x.e) && !visto.has(x.e)) { visto.add(x.e); const rc = receta(S, x.e, x.meta, have); out.push({ e: x.e, r: r.id, f: null, por: 'equilibrio', obj: rc.obj, kg: rc.kg, nota: rc.nota, sets: Array(item.sets.length).fill(null) }); }
  }));
  return out;
}

function calentamiento(items) {
  const p = new Set(items.map(i => EJ[i.e].p)), out = ['2 min de comba, trote suave o saltos en el sitio'];
  if (['eh', 'ev', 'in'].some(x => p.has(x))) out.push('Círculos de muñeca y 10 flexiones escapulares');
  if (['tv', 'th', 'ev'].some(x => p.has(x))) out.push('10 dislocaciones con banda y 5 retracciones escapulares');
  if (['ro', 'ca', 're'].some(x => p.has(x))) out.push('10 sentadillas y 5 zancadas largas por lado');
  if (items.some(i => EJ[i.e].u === 'k')) out.push('2 series ligeras antes de cada ejercicio con peso');
  return out;
}

/* ---------- Completismo ---------- */
function marcador(S) {
  const pts = Object.keys(S.logros).reduce((a, id) => a + (RETO[id] ? PUNTOS[RETO[id].t] : 0), 0);
  const max = RETOS.reduce((a, r) => a + PUNTOS[r.t], 0);
  const ramas = RAMAS.map(r => { const t = RETOS.filter(x => x.rama === r.id); return { ...r, total: t.length, hechos: t.filter(x => S.logros[x.id]).length }; });
  return { pts, max, n: Object.keys(S.logros).filter(i => RETO[i]).length, total: RETOS.length, ramas };
}

if (typeof module !== 'undefined') module.exports = { reparte, cicloDe, dominados, abierto, frontera, pendientes, camino, receta, avance, listo, contexto, generar, semana, sesionExtra, porGrupos, alternativas, calentamiento, marcador, historia, mejorRM, kilosReto, aISO, deISO, sumaDias, diaSem, lunesDe, difDias };
