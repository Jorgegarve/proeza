/* Motor: funciones puras, sin pantalla. Lo usan la app, las pruebas y entrenador.js. */
if (typeof require !== 'undefined' && typeof EJ === 'undefined') Object.assign(globalThis, require('./datos.js'));
const dos = n => String(n).padStart(2, '0');
const aISO = d => d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
const deISO = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const sumaDias = (s, n) => { const d = deISO(s); d.setDate(d.getDate() + n); return aISO(d); };
const lunesDe = s => sumaDias(s, -((deISO(s).getDay() + 6) % 7));
const difDias = (a, b) => Math.round((deISO(a) - deISO(b)) / 864e5);
const redondea = (x, p) => Math.round(x / p) * p;

const VACIO = () => ({ v: 1, sesiones: [], cardio: [], medidas: [], notas: [], plan: null, visto: null, sonido: true });
function sanea(x) { const S = VACIO(); if (x && typeof x === 'object') for (const k in S) if (x[k] !== undefined && Array.isArray(x[k]) === Array.isArray(S[k])) S[k] = x[k]; if (!saneaPlan(S.plan)) S.plan = null; return S; }
const esNum = (x, a, b) => typeof x === 'number' && x >= a && x <= b;
/* Un plan mal escrito no se aplica: la app sigue con el anterior. */
function saneaPlan(p) {
  if (!p || typeof p !== 'object' || !p.dias || !Array.isArray(p.orden) || !p.orden.length) return null;
  for (const [id, e] of Object.entries(p.ejercicios || {})) if (e && e.n && MUSCULOS.includes(e.m) && ['k', 'x', 'r'].includes(e.t)) EJ[id] = { eq: 'maq', cue: '', ...e, id };
  const bien = p.orden.every(d => p.dias[d] && Array.isArray(p.dias[d].items) && p.dias[d].items.length && p.dias[d].items.every(i => EJ[i.e] && esNum(i.s, 1, 10) && esNum(i.lo, 1, 100) && esNum(i.hi, i.lo, 100) && esNum(i.d, 0, 600) && (i.kg == null || esNum(i.kg, 0, 500))));
  return bien ? p : null;
}
const planDe = S => S.plan || PLAN_BASE;
const nombre = e => EJ[e] ? EJ[e].n : e;

/* ---------- Pesos ---------- */
const escala = e => EJ[e].eq === 'polea' ? POLEA : EJ[e].eq === 'placas' ? NUEVE : null;
const salto = e => EJ[e].eq === 'manc' ? 2 : 2.5;
const sube = (e, kg) => escala(e)?.find(x => x > kg + 0.4) ?? kg + salto(e);
const baja = (e, kg) => { const l = escala(e), x = l && l.filter(v => v < kg - 0.4).pop(); return Math.max(EJ[e].eq === 'barra' ? 20 : 0, x ?? (l ? kg - 2.5 : kg - salto(e))); };
/* El peso real más cercano sin pasarse. */
const cabe = (e, kg) => { const l = escala(e); return Math.max(0, l ? l.filter(v => v <= kg + 0.4).pop() ?? l[0] : Math.floor(kg / salto(e) + 1e-6) * salto(e)); };
const discos = kg => { let q = (kg - 20) / 2; if (q < 0) return null; const out = []; for (const d of [25, 20, 15, 10, 5, 2.5, 1.25]) while (q >= d - 1e-6) { out.push(d); q -= d; } return q > 0.01 ? null : out; };
const pesoDe = S => [...S.medidas].filter(m => m.peso).sort((a, b) => a.fecha < b.fecha ? 1 : -1)[0]?.peso || planDe(S).objetivo?.peso?.[0] || 80;
/* Máximo estimado a una repetición; en lastrados cuenta tu cuerpo. */
const rm = (S, e, kg, r) => { const c = EJ[e]?.t === 'x' ? pesoDe(S) : 0; return (kg + c) * (1 + (Math.min(r, 20) - 1) / 30) - c; };
const kgPara = (S, e, max, r) => { const c = EJ[e]?.t === 'x' ? pesoDe(S) : 0; return (max + c) / (1 + (r - 1) / 30) - c; };

/* ---------- Historial ---------- */
const hechas = it => it.sets.filter(Boolean);
const orden = (a, b) => a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : (b.ini || 0) - (a.ini || 0);
const terminadas = S => S.sesiones.filter(s => s.fin).sort(orden);
function historia(S, e) { const out = []; for (const s of terminadas(S)) for (const it of s.items) if (it.e === e && hechas(it).length) out.push({ ...it, fecha: s.fecha, desc: s.desc || it.desc, dia: s.dia }); return out; }
const mejor = (S, it) => Math.max(...hechas(it).map(x => rm(S, it.e, x.kg || 0, x.r)));

/* Para subir de peso: tope en la primera serie, ninguna por debajo del mínimo y, en total, la media del rango. */
const totalPara = (p, n = p.s) => Math.ceil(n * (p.lo + p.hi) / 2);
const subeYa = (v, p) => v[0].r >= p.hi && v.every(x => x.r >= p.lo) && v.reduce((a, x) => a + x.r, 0) >= totalPara(p, v.length);

/* ---------- Qué toca hoy en un ejercicio: doble progresión ---------- */
function toca(S, p) {
  const e = p.e, ej = EJ[e], con = ej.t !== 'r', todo = historia(S, e).filter(h => !h.desc);
  const fuerza = p.kg != null && (!todo.length || (p.desde && todo[0].fecha < p.desde));   /* peso puesto por el entrenador, hasta que se use */
  if (fuerza) return { kg: con ? p.kg : null, prev: null, pon: p.lo, nota: 'Punto de partida.' };
  if (!todo.length) return { kg: null, prev: null, pon: p.lo, nota: con ? 'Primera vez: un peso con el que te sobren 2 repeticiones.' : 'Primera vez: busca buena técnica.' };
  const igual = todo.filter(h => h.lo === p.lo && h.hi === p.hi), u = igual[0];
  if (!u) {                                             /* lo hiciste con otro rango: se traduce */
    const h = todo[0], v = hechas(h), med = v.map(x => x.r).sort((a, b) => a - b)[v.length >> 1];
    if (!con || (med >= p.lo - 1 && med <= p.hi)) return { kg: con ? v[0].kg : null, prev: v, pon: null, nota: 'Mismo peso que la última vez: suma repeticiones.' };
    return { kg: cabe(e, kgPara(S, e, mejor(S, h), p.lo + 3)), prev: null, pon: p.lo, nota: 'Peso calculado a partir de tu última sesión con otras repeticiones.' };
  }
  const v = hechas(u), kg = con ? Math.max(...v.map(x => x.kg || 0)) : null, enPeso = con ? v.filter(x => x.kg === kg) : v;
  const lleno = v.length >= Math.min(p.s, u.sets.length) && enPeso.length === v.length;
  if (con && lleno && subeYa(v, p)) return { kg: sube(e, kg), prev: v, pon: null, resta: 2, sube: 1, nota: 'Lo conseguiste: hoy subes de peso.' };
  if (!con && v.every(x => x.r >= p.hi)) return { kg: null, prev: v, pon: p.hi, nota: 'Ya dominas este rango. Hazlo más lento.' };
  if (con && lleno && u.rir === 3 && v.every(x => x.r >= p.hi - 2)) return { kg: sube(e, kg), prev: v, pon: null, resta: 2, sube: 1, nota: 'Te sobraban 3 o más: subes de peso.' };
  const flojo = h => { const w = hechas(h); return w.filter(x => x.r < p.lo).length * 2 >= w.length; };
  if (con && kg > 0 && flojo(u) && igual[1] && flojo(igual[1]) && Math.max(...hechas(igual[1]).map(x => x.kg || 0)) === kg) return { kg: Math.min(baja(e, kg), cabe(e, kg * 0.93)), prev: v, pon: p.lo + 1, baja: 1, nota: 'Dos sesiones por debajo del rango: bajas un poco para volver a subir.' };
  return { kg, prev: v, pon: null, nota: con ? `Suma alguna repetición. Subes de peso con ${p.hi} en la primera y ${totalPara(p)} en total.` : 'Suma alguna repetición.' };
}

/* ---------- Ciclo, turno y sesión ---------- */
function cicloDe(S, f) {
  const c = planDe(S).ciclo; if (!c || f < c) return { n: 0, desc: false };
  const n = Math.floor(difDias(lunesDe(f), lunesDe(c)) / 7) % 6 + 1; return { n, desc: n === 6 };
}
function turno(S) { const o = planDe(S).orden, u = terminadas(S).find(s => o.includes(s.dia)); return u ? o[(o.indexOf(u.dia) + 1) % o.length] : o[0]; }
function item(S, p, desc) { const t = toca(S, p); if (desc && t.sube) { t.kg = Math.max(...t.prev.map(x => x.kg || 0)); } return { e: p.e, g: p.g, lo: p.lo, hi: p.hi, d: p.d, ...(p.nota ? { aviso: p.nota } : {}), kg: t.kg, prev: t.prev, pon: t.pon, ...(t.resta ? { resta: t.resta } : {}), nota: desc ? 'Descarga: mismo peso, sin apurar.' : t.nota, ...(t.sube && !desc ? { sube: 1 } : {}), sets: Array(desc ? Math.max(1, Math.ceil(p.s / 2)) : p.s).fill(null) }; }
function sesion(S, dia, hoy) { const desc = cicloDe(S, hoy).desc; return { dia, desc, items: planDe(S).dias[dia].items.map(p => item(S, p, desc)) }; }
const minutos = its => Math.round(10 + its.reduce((a, i) => a + i.sets.length * (48 + i.d), 0) / 60);
/* Valor que aparece puesto al ir a apuntar una serie. */
function propuesta(it, k) {
  const a = it.sets.slice(0, k).filter(Boolean).pop(), p = it.prev && (it.prev[k] || it.prev[it.prev.length - 1]);
  const kg = EJ[it.e].t === 'r' ? null : a ? a.kg : it.kg;
  return { kg, r: it.pon ?? (p ? Math.min(it.hi, it.resta ? Math.max(it.lo, p.r - it.resta) : p.r) : it.lo) };
}
/* Siguiente serie dentro de un grupo: va alternando entre los ejercicios de la pareja. */
function sigue(its, g) { let m = null; its.forEach((it, i) => { if (it.g !== g || !it.sets.includes(null)) return; const n = hechas(it).length; if (!m || n < m.n) m = { i, n, k: it.sets.indexOf(null) }; }); return m; }
function aproximacion(e, kg) { if (!kg || EJ[e].t !== 'k' || kg < 40) return []; return [[0.5, 8], [0.7, 4], [0.85, 2]].map(([p, r]) => ({ kg: Math.max(EJ[e].eq === 'barra' ? 20 : 0, cabe(e, kg * p)), r })); }

/* ---------- Seguimiento ---------- */
function semanaDe(S, f) { const l = lunesDe(f), en = x => { const d = difDias(x.fecha, l); return d >= 0 && d < 7; }, ses = terminadas(S).filter(en); const m = {}; ses.forEach(s => s.items.forEach(i => { const q = EJ[i.e]?.m; if (q) m[q] = (m[q] || 0) + hechas(i).length; })); return { ses, cardio: S.cardio.filter(en), m }; }
function previstas(S) { const m = {}, p = planDe(S); p.orden.forEach(d => p.dias[d].items.forEach(i => { const q = EJ[i.e].m; m[q] = (m[q] || 0) + i.s; })); const f = (p.semana || p.orden.length) / p.orden.length; for (const k in m) m[k] = Math.round(m[k] * f); return m; }
const serieRM = (S, e) => { const o = {}; historia(S, e).filter(h => !h.desc).forEach(h => { o[h.fecha] = Math.max(o[h.fecha] || 0, EJ[e].t === 'r' ? Math.max(...hechas(h).map(x => x.r)) : mejor(S, h)); }); return Object.entries(o).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([fecha, v]) => ({ fecha, v })); };
/* Cambio por semana con recta de mínimos cuadrados; necesita 3 datos y 10 días. */
function ritmo(ps) { if (ps.length < 3) return null; const x = ps.map(p => difDias(p.fecha, ps[0].fecha) / 7), y = ps.map(p => p.v); if (x[x.length - 1] < 10 / 7) return null; const mx = x.reduce((a, b) => a + b) / x.length, my = y.reduce((a, b) => a + b) / y.length; return x.reduce((a, q, i) => a + (q - mx) * (y[i] - my), 0) / x.reduce((a, q) => a + (q - mx) ** 2, 0); }
const medida = (S, k) => S.medidas.filter(m => m[k]).sort((a, b) => a.fecha < b.fecha ? -1 : 1).map(m => ({ fecha: m.fecha, v: m[k] }));
/* Peso previsto hoy en la línea del objetivo. */
function metaPeso(S, f) { const o = planDe(S).objetivo, c = planDe(S).ciclo; if (!o?.peso || !o.fecha || !c) return null; const t = Math.max(0, Math.min(1, difDias(f, c) / difDias(o.fecha, c))); return o.peso[0] + (o.peso[1] - o.peso[0]) * t; }

/* Sesiones de la versión anterior (retos): una marca por serie y el peso común. */
function importa(S, viejo) {
  if (!viejo || !Array.isArray(viejo.sesiones)) return 0; const ya = new Set(S.sesiones.map(s => s.id)); let n = 0;
  for (const s of viejo.sesiones) {
    if (!s || ya.has(s.id) || !Array.isArray(s.items)) continue;
    const items = s.items.map(i => ({ e: i.e, ...(i.desc ? { desc: 1 } : {}), sets: i.sets.filter(r => r != null).map(r => ({ kg: i.kg ?? null, r })) })).filter(i => i.sets.length);
    if (items.length) { S.sesiones.push({ id: s.id, fecha: s.fecha, ini: s.ini, fin: true, min: s.min || null, dia: 'retos', items }); n++; }
  }
  return n;
}
if (typeof module !== 'undefined') module.exports = { aISO, deISO, sumaDias, lunesDe, difDias, VACIO, sanea, saneaPlan, planDe, nombre, sube, baja, cabe, totalPara, discos, pesoDe, rm, kgPara, hechas, terminadas, historia, mejor, toca, cicloDe, turno, item, sesion, minutos, propuesta, sigue, aproximacion, semanaDe, previstas, serieRM, ritmo, medida, metaPeso, importa };
