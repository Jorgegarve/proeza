/* Pantalla. Estado en localStorage ('entreno'); la versión anterior ('proeza') no se toca, solo se importa. */
const $ = s => document.querySelector(s), h = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const co = x => String(redondea(x, 0.01)).replace('.', ','), plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const DIA = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'], MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fch = s => { const d = deISO(s); return `${DIA[(d.getDay() + 6) % 7]} ${d.getDate()} ${MES[d.getMonth()]}`; }, corta = s => { const d = deISO(s); return `${d.getDate()} ${MES[d.getMonth()]}`; };
const hoyISO = () => aISO(new Date()), lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
let S = sanea(lee('entreno')); const ui = { tab: 'hoy', dia: null, g: null, sel: null, v: null, ej: null };
const activa = () => S.sesiones.find(s => !s.fin);
function guarda(sube = true) { try { localStorage.setItem('entreno', JSON.stringify(S)); } catch { avisa('El teléfono no deja guardar. Haz una copia desde Plan.'); } if (sube) { nube.toca(); if (!activa()) pronto(); } }
let tA; function avisa(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('si'); clearTimeout(tA); tA = setTimeout(() => a.classList.remove('si'), 3200); }

/* ---------- Nube ---------- */
let tN; const pronto = (ms = 1200) => { clearTimeout(tN); tN = setTimeout(sincro, ms); };
async function sincro() {
  const p = await nube.sincroniza(() => S);
  if (p && p.id !== S.plan?.id) { if (saneaPlan(p)) { S.plan = p; ui.dia = null; guarda(); if (!activa()) { pinta(); avisa('Tu entrenador ha actualizado el plan.'); } } else avisa('Ha llegado un plan con errores. Sigues con el anterior.'); }
  if (!activa() && ui.tab === 'plan' && $('#nube')) $('#nube').innerHTML = vNube();
}
addEventListener('online', () => pronto(500)); let diaVisto = hoyISO();
document.addEventListener('visibilitychange', () => { if (document.hidden) return; pronto(500); if (activa()) despierta(); else if (diaVisto !== hoyISO()) { diaVisto = hoyISO(); pinta(); } });
let bloqueo; const despierta = () => navigator.wakeLock?.request('screen').then(b => { bloqueo = b; }, () => { });

/* ---------- Descanso: guarda la hora de fin, así no se pierde al bloquear el móvil ---------- */
let audio, tR;
function pita(f = 880, d = .35) { if (!S.sonido) return; try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume?.(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.25, audio.currentTime); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + d); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + d); } catch { } }
function descanso(s) { const a = activa(); if (!a || !s) return; a.reloj = { fin: Date.now() + s * 1000, de: s }; guarda(false); reloj(); }
function reloj() {
  clearInterval(tR); const a = activa(), r = $('#reloj'); if (!a?.reloj || a.reloj.fin < Date.now() - 1000) { r.hidden = true; if (a) delete a.reloj; return; }
  r.innerHTML = '<div class="col"><i id="rb"></i><b id="rn"></b><span class="crece"></span><button data-a="rel" data-s="-15" aria-label="Quitar 15 segundos">−15</button><button data-a="rel" data-s="15" aria-label="Añadir 15 segundos">+15</button><button data-a="relno">Saltar</button></div>'; r.hidden = false; let ult = null;
  const tic = () => { const q = activa()?.reloj; if (!q) { clearInterval(tR); r.hidden = true; return; } const n = Math.ceil((q.fin - Date.now()) / 1000); if (n <= 0) { clearInterval(tR); r.hidden = true; delete activa().reloj; guarda(false); pita(1180, .7); navigator.vibrate?.([200, 100, 200]); return; } if (n !== ult) { ult = n; $('#rn').textContent = `${Math.floor(n / 60)}:${dos(n % 60)}`; $('#rb').style.transform = `scaleX(${Math.min(1, n / q.de)})`; if (n <= 3) pita(660, .12); } };
  tR = setInterval(tic, 200); tic();
}

/* ---------- Hoy ---------- */
const rango = i => `${i.sets ? i.sets.length : i.s} × ${i.lo}-${i.hi}`, kgT = (e, kg) => EJ[e].t === 'r' ? '' : kg == null ? 'elige peso' : EJ[e].t === 'x' ? `+${co(kg)} kg` : `${co(kg)} kg`;
const grupos = its => [...new Set(its.map(i => i.g))];
function vItems(its) { return grupos(its).map(g => { const l = its.filter(i => i.g === g).map(i => `<button class="lin" data-a="ficha" data-e="${h(i.e)}"><b>${h(nombre(i.e))}</b><span class="num">${kgT(i.e, i.kg)}</span><span class="sub">${rango(i)}${i.sube ? ' · subes de peso' : ''}</span></button>`).join(''); return its.filter(i => i.g === g).length > 1 ? `<div class="par" title="Alternando">${l}</div>` : `<div style="display:grid;padding-inline-start:15px">${l}</div>`; }).join(''); }
function vHoy() {
  const hoy = hoyISO(), P = planDe(S), toc = turno(S), d = P.dias[ui.dia] ? ui.dia : toc, x = sesion(S, d, hoy), w = semanaDe(S, hoy), c = cicloDe(S, hoy), ya = w.ses.find(s => s.fecha === hoy), um = [...S.medidas].sort((a, b) => a.fecha < b.fecha ? 1 : -1)[0], gim = w.ses.length, meta = P.semana || P.orden.length;
  const pide = !um || difDias(hoy, um.fecha) >= 7;
  return `<header class="top"><div class="col pila"><p class="sub">${fch(hoy)[0].toUpperCase() + fch(hoy).slice(1)}${c.n ? `. Semana ${c.n} de 6${c.desc ? ', descarga' : ''}` : ''}</p>
  <h1>${ya ? 'Hoy ya has entrenado' : `${h(d)}. ${h(P.dias[d].n)}`}</h1><p>${ya ? `${ya.min ? ya.min + ' min. ' : ''}La próxima es la ${h(toc)}.` : `Unos ${minutos(x.items)} min, ${plural(x.items.length, 'ejercicio', 'ejercicios')}.${d !== toc ? ` Te tocaba la ${h(toc)}.` : ''}`}</p>
  ${ya ? '' : '<button class="bt claro todo gr" data-a="empezar">Empezar</button>'}<div class="fila enrolla">${P.orden.map(o => `<button class="ch" data-a="dia" data-d="${h(o)}" aria-pressed="${o === d}">Sesión ${h(o)}</button>`).join('')}</div></div></header><div class="col">
  ${P.nota && S.visto !== P.id ? `<section class="b"><h2>De tu entrenador</h2><p style="white-space:pre-line">${h(P.nota)}</p><button class="bt" data-a="visto">Entendido</button></section>` : ''}
  <section class="b"><div class="cont"><div><span class="num">${gim} de ${meta}</span>gimnasio esta semana</div><button data-a="cardio"><span class="num">${w.cardio.length} de ${P.cardio ?? 2}</span>cardio. Apuntar</button></div>
  ${pide ? `<button class="bt todo" data-a="medir">Apuntar peso y cintura${um ? `, última vez el ${corta(um.fecha)}` : ''}</button>` : ''}</section>
  <section class="b"><h2>${ya ? `Próxima: ${h(d)}` : 'Lo que toca'}</h2><p class="sub chico">Los que van unidos por una línea se alternan: una serie de cada uno.</p><div class="pila">${vItems(x.items)}</div>${ya ? '<button class="bt todo" data-a="empezar">Entrenar otra vez hoy</button>' : ''}</section></div>`;
}

/* ---------- Sesión ---------- */
const COL = { 25: ['#d0222b', 54], 20: ['#2450d8', 54], 15: ['#b98900', 48], 10: ['#16834f', 42], 5: ['#4a4f5c', 34], 2.5: ['#4a4f5c', 28], 1.25: ['#4a4f5c', 24] };
function vDiscos(e, kg) { if (EJ[e].eq !== 'barra' || kg == null) return ''; const d = discos(kg); if (!d) return ''; return `<div class="disc" aria-label="Por lado: ${d.map(co).join(', ') || 'barra sola'}"><u></u>${d.map(x => `<i style="background:${COL[x][0]};height:${COL[x][1]}px">${x < 2 ? '' : co(x)}</i>`).join('')}<u style="width:14px"></u><span class="sub chico">${d.length ? 'Por lado: ' + d.map(co).join(' + ') : 'Barra sola'}</span></div>`; }
function elige(s) { if (ui.g == null || !s.items.some(i => i.g === ui.g)) ui.g = (s.items.find(i => i.sets.includes(null)) || s.items[0]).g; if (!ui.sel || s.items[ui.sel.i]?.g !== ui.g || ui.sel.k >= s.items[ui.sel.i].sets.length) { ui.sel = sigue(s.items, ui.g); ui.v = null; } if (ui.sel && !ui.v) { const it = s.items[ui.sel.i], a = it.sets[ui.sel.k]; ui.v = a ? { ...a } : propuesta(it, ui.sel.k); } }
function vMando(s) {
  const { i, k } = ui.sel, it = s.items[i], ya = it.sets[k], con = EJ[it.e].t !== 'r';
  return `<div class="mando"><b>${h(nombre(it.e))}, serie ${k + 1}</b>${con ? `<div class="paso"><button data-p="kg" data-q="-1" aria-label="Menos peso">−</button><div><input id="vkg" inputmode="decimal" aria-label="Kilos" value="${ui.v.kg == null ? '' : co(ui.v.kg)}" placeholder="?"><span>${EJ[it.e].t === 'x' ? 'kg de lastre' : EJ[it.e].eq === 'manc' ? 'kg por mancuerna' : 'kg'}</span></div><button data-p="kg" data-q="1" aria-label="Más peso">+</button></div><div id="disc">${vDiscos(it.e, ui.v.kg)}</div>` : ''}
  <div class="paso"><button data-p="r" data-q="-1" aria-label="Menos repeticiones">−</button><div><input id="vr" inputmode="numeric" aria-label="Repeticiones" value="${ui.v.r}"><span>repeticiones, de ${it.lo} a ${it.hi}</span></div><button data-p="r" data-q="1" aria-label="Más repeticiones">+</button></div>
  <button class="bt ya gr" data-a="hecha">${ya ? 'Guardar cambio' : 'Serie hecha'}</button>${ya ? '<button class="bt liso" data-a="borraserie">Borrar esta serie</button>' : ''}</div>`;
}
function vSesion(s) {
  elige(s); const tot = s.items.reduce((a, i) => a + i.sets.length, 0), n = s.items.reduce((a, i) => a + hechas(i).length, 0), fin = n === tot, gs = grupos(s.items), P = s.items.find(i => !i.hecho);
  const cal = n ? [] : aproximacion(s.items[0].e, s.items[0].kg);
  return `<header class="top"><div class="col pila"><div class="fila entre"><h1>Sesión ${h(s.dia)}</h1><span class="num" style="font-size:30px" id="min">${mins(s)} min</span></div><p class="sub">${n} de ${tot} series${s.desc ? '. Semana de descarga: mitad de series, mismo peso' : ''}</p></div></header><div class="col">
  ${n ? '' : `<section class="b"><h2>Calienta 6-8 min</h2><ul><li>3 min de remo, bici o comba</li><li>10 círculos de hombro con goma y 10 flexiones</li>${cal.length ? `<li>${h(nombre(s.items[0].e))}: ${cal.map(c => `${co(c.kg)} kg × ${c.r}`).join(', ')}</li>` : '<li>2 series suaves del primer ejercicio</li>'}</ul></section>`}
  ${gs.map(g => {
    const its = s.items.map((it, i) => ({ it, i })).filter(x => x.it.g === g), lleno = its.every(x => !x.it.sets.includes(null)), ab = g === ui.g;
    if (!ab) return `<section class="b ${lleno ? 'hecho' : ''}"><button class="lin" data-a="abre" data-g="${h(g)}"><h3>${its.map(x => h(nombre(x.it.e))).join(' + ')}</h3><span class="num">${its.reduce((a, x) => a + hechas(x.it).length, 0)}/${its.reduce((a, x) => a + x.it.sets.length, 0)}</span></button></section>`;
    return `<section class="b" id="abierto">${its.length > 1 ? '<p class="sub chico">Alterna una serie de cada uno.</p>' : ''}${its.map(({ it, i }) => `<div class="pila"><div class="fila entre"><h2>${h(nombre(it.e))}</h2><button class="bt liso" data-a="mas" data-i="${i}">Opciones</button></div>
    ${ui.sel && ui.sel.i !== i ? '' : `<p class="sub chico">${h(EJ[it.e]?.cue)}${it.aviso ? ' ' + h(it.aviso) : ''}</p><p class="chico"><b>${rango(it)}${it.kg != null ? ', ' + kgT(it.e, it.kg) : ''}.</b> ${h(it.nota)}${it.prev ? ` <span class="sub">La última vez: ${it.prev.map(x => x.r).join(', ')}${it.prev[0].kg != null ? ` con ${co(Math.max(...it.prev.map(x => x.kg || 0)))} kg` : ''}.</span>` : ''}</p>`}
    <div class="ser">${it.sets.map((x, k) => `<button class="${x ? 'h' : ''} ${ui.sel && ui.sel.i === i && ui.sel.k === k ? 's' : ''}" data-a="serie" data-i="${i}" data-k="${k}" aria-label="Serie ${k + 1}${x ? ', hecha' : ''}">${x ? (x.kg != null ? `${x.r}<small>${co(x.kg)} kg</small>` : x.r) : `<small>Serie</small>${k + 1}`}</button>`).join('')}</div>
    ${!it.sets.includes(null) ? `<div class="pila"><p class="chico">En la última, ¿cuántas repeticiones más habrías podido hacer?</p><div class="fila">${[0, 1, 2, 3].map(r => `<button class="ch crece" data-a="rir" data-i="${i}" data-r="${r}" aria-pressed="${it.rir === r}">${r === 3 ? '3+' : r}</button>`).join('')}</div></div>` : ''}</div>`).join('')}
    ${ui.sel ? vMando(s) : `<button class="bt ya todo gr" data-a="${fin ? 'terminar' : 'otro'}">${fin ? 'Terminar sesión' : 'Siguiente ejercicio'}</button>`}</section>`;
  }).join('')}
  <section class="b">${s.quita?.at(-1)?.sets ? `<button class="bt todo" data-a="recupera">Recuperar ${h(nombre(s.quita.at(-1).e))}</button>` : ''}<button class="bt todo" data-a="terminar">Terminar sesión</button><button class="bt liso" data-a="descartar">Descartar sesión</button></section></div>`;
}
const mins = s => Math.max(0, Math.min(240, Math.round((Date.now() - s.ini) / 60000)));
setInterval(() => { const s = activa(); if (s && $('#min')) $('#min').textContent = mins(s) + ' min'; }, 20000);

/* ---------- Progreso ---------- */
function grafica(ps, { meta, un = 'kg' } = {}) {
  if (!ps.length) return ''; const W = Math.min(innerWidth, 720) - 32, H = 180, todos = [...ps, ...(meta || [])], x0 = ps[0].fecha < (meta?.[0]?.fecha || '9') ? ps[0].fecha : meta[0].fecha, xf = ps[ps.length - 1].fecha, x1 = difDias(xf, x0) < 28 ? sumaDias(x0, 28) : xf, vis = (meta || []).length ? [metaPeso(S, x0), metaPeso(S, x1)] : [], vs = [...ps.map(p => p.v), ...vis]; let a = Math.min(...vs), b = Math.max(...vs); const m = Math.max((b - a) * .15, 1); a -= m; b += m;
  const X = f => 8 + difDias(f, x0) / difDias(x1, x0) * (W - 70), Y = v => 14 + (b - v) / (b - a) * (H - 44), u = ps[ps.length - 1];
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="De ${co(redondea(ps[0].v, .1))} a ${co(redondea(u.v, .1))} ${un}"><line x1="0" x2="${W}" y1="${H - 24}" y2="${H - 24}" stroke="var(--raya)"/>${vis.length ? `<line x1="${X(x0)}" y1="${Y(vis[0])}" x2="${X(x1)}" y2="${Y(vis[1])}" stroke="var(--sub)" stroke-dasharray="5 5"/>` : ''}<polyline points="${ps.map(p => `${X(p.fecha)},${Y(p.v)}`).join(' ')}" fill="none" stroke="var(--enl)" stroke-width="3" stroke-linejoin="round"/>${ps.map(p => `<circle cx="${X(p.fecha)}" cy="${Y(p.v)}" r="4.5" fill="var(--enl)"/>`).join('')}<text x="${X(u.fecha) + 9}" y="${Y(u.v) + 4}" style="fill:var(--ink);font-weight:700;font-size:15px">${co(redondea(u.v, .1))}</text><text x="0" y="${H - 6}">${corta(x0)}</text><text x="${W}" y="${H - 6}" text-anchor="end">${corta(x1)}</text></svg>`;
}
function vProgreso() {
  const hoy = hoyISO(), P = planDe(S), pe = medida(S, 'peso'), ci = medida(S, 'cintura'), m = P.ciclo && P.objetivo?.peso ? [{ fecha: P.ciclo, v: P.objetivo.peso[0] }] : null, w = semanaDe(S, hoy), pv = previstas(S), ejs = [...new Set(P.orden.flatMap(d => P.dias[d].items.map(i => i.e)))].filter(e => EJ[e].t !== 'r' && serieRM(S, e).length), e = ejs.includes(ui.ej) ? ui.ej : ejs[0], r = e && serieRM(S, e);
  const hist = [...terminadas(S).map(s => ({ ...s, q: 's' })), ...S.cardio.map(c => ({ ...c, q: 'c' }))].sort(orden).slice(0, ui.todo ? 999 : 12);
  return `<header class="top"><div class="col pila"><h1>Progreso</h1><div class="fila enrolla"><button class="bt claro" data-a="medir">Apuntar peso y cintura</button></div></div></header><div class="col">
  <section class="b"><h2>Peso</h2>${pe.length ? grafica(pe, { meta: m }) : '<p class="sub">Apunta tu peso una vez por semana, en ayunas. Con tres datos ya se ve la tendencia.</p>'}${pe.length && m ? `<p class="sub chico">La línea discontinua es el ritmo para llegar a ${co(P.objetivo.peso[1])} kg.</p>` : ''}${ritmo(pe) != null ? `<p>Ritmo: <b>${ritmo(pe) > 0 ? '+' : ''}${co(redondea(ritmo(pe), .01))} kg por semana</b></p>` : ''}</section>
  <section class="b"><h2>Cintura</h2>${ci.length ? grafica(ci, { un: 'cm' }) : '<p class="sub">Mídela a la altura del ombligo, sin meter tripa. Es lo que mejor dice si pierdes grasa.</p>'}</section>
  <section class="b"><h2>Fuerza</h2>${e ? `<label>Ejercicio<select id="ejsel" class="cam">${ejs.map(x => `<option value="${h(x)}" ${x === e ? 'selected' : ''}>${h(nombre(x))}</option>`).join('')}</select></label>${grafica(r)}<p class="sub chico">Máximo estimado a una repetición, a partir de tu mejor serie de cada día${EJ[e].t === 'x' ? '. Solo el lastre' : ''}.</p>` : '<p class="sub">Aparecerá al terminar tu primera sesión.</p>'}</section>
  <section class="b"><h2>Series de esta semana</h2><div>${MUSCULOS.filter(k => pv[k]).map(k => `<div class="bar"><span>${k}</span><div><i style="width:${Math.min(100, (w.m[k] || 0) / pv[k] * 100)}%"></i></div><span class="num">${w.m[k] || 0} de ${pv[k]}</span></div>`).join('')}</div></section>
  <section class="b"><h2>Historial</h2><div>${hist.map(s => s.q === 's' ? `<button class="lin" data-a="verses" data-id="${h(s.id)}"><b>${s.dia === 'retos' ? 'Versión anterior' : 'Sesión ' + h(s.dia)}</b><span class="num">${s.min ? s.min + ' min' : ''}</span><span class="sub">${fch(s.fecha)}</span></button>` : `<button class="lin" data-a="vercar" data-id="${h(s.id)}"><b>${CARDIO[s.tipo] || 'Cardio'}</b><span class="num">${s.min} min</span><span class="sub">${fch(s.fecha)}${s.km ? `, ${co(s.km)} km` : ''}</span></button>`).join('') || '<p class="sub">Todavía no hay nada.</p>'}</div>${!ui.todo && S.sesiones.length + S.cardio.length > 12 ? '<button class="bt" data-a="todo">Ver todo</button>' : ''}</section></div>`;
}

/* ---------- Plan ---------- */
function vNube() {
  if (!nube.hay()) return `<p>Conecta tu repositorio privado para que tu entrenador vea lo que haces y te llegue el plan. Copia la clave de GitHub y pulsa el botón.</p><button class="bt ya" data-a="pegaclave">Pegar la clave</button><label>O escríbela aquí<input type="password" id="clave" autocomplete="off"></label><button class="bt" data-a="usaclave">Conectar</button>`;
  const e = nube.estado(), f = e.ok && new Date(e.ok); return `<p>${f ? `Última conexión: ${corta(aISO(f))} a las ${dos(f.getHours())}:${dos(f.getMinutes())}. ` : ''}${nube.pendiente() ? 'Hay cambios sin subir. ' : 'Todo subido. '}${h(e.error || '')}</p><div class="fila enrolla"><button class="bt" data-a="subeya">Sincronizar ahora</button><button class="bt liso" data-a="sinnube">Desconectar</button></div>`;
}
function vPlan() {
  const P = planDe(S), o = P.objetivo, hoy = hoyISO();
  return `<header class="top"><div class="col pila"><h1>${h(o?.titulo || 'Tu plan')}</h1>${o?.texto ? `<p>${h(o.texto)}</p>` : ''}${o?.fecha ? `<p class="sub">Quedan ${plural(Math.max(0, Math.ceil(difDias(o.fecha, hoy) / 7)), 'semana', 'semanas')}</p>` : ''}</div></header><div class="col">
  ${P.nota ? `<section class="b"><h2>De tu entrenador</h2><p style="white-space:pre-line">${h(P.nota)}</p></section>` : ''}
  ${(P.guia || []).map(g => `<section class="b"><h2>${h(g.t)}</h2><ul>${g.l.map(x => `<li>${h(x)}</li>`).join('')}</ul></section>`).join('')}
  ${P.orden.map(d => `<section class="b"><h2>${h(d)}. ${h(P.dias[d].n)}</h2><div class="pila">${vItems(sesion(S, d, hoy).items)}</div></section>`).join('')}
  <section class="b"><h2>Cuéntale algo a tu entrenador</h2><textarea id="nota" rows="3" aria-label="Nota" placeholder="Molestias, sueño, comida, un ejercicio que no te va…"></textarea><button class="bt" data-a="nota">Guardar nota</button>${S.notas.slice(-3).reverse().map(n => `<p class="chico"><span class="sub">${corta(n.fecha)}:</span> ${h(n.t)}</p>`).join('')}</section>
  <section class="b"><h2>Conexión</h2><div id="nube" class="pila">${vNube()}</div></section>
  <section class="b"><h2>Ajustes</h2><label class="chk"><input type="checkbox" id="son" ${S.sonido ? 'checked' : ''}>Pitido al acabar el descanso</label><div class="fila enrolla"><button class="bt" data-a="copia">Guardar copia</button><label class="bt" style="position:relative">Traer copia<input type="file" id="trae" accept=".json,application/json" style="position:absolute;inset:0;opacity:0;width:100%"></label></div></section></div>`;
}

/* ---------- Hojas ---------- */
const abre = t => { const d = $('#hoja'); d.innerHTML = `<div>${t}<button class="bt liso" data-a="cierra">Cerrar</button></div>`; if (!d.open) d.showModal(); d.scrollTop = 0; }, cierra = () => $('#hoja').open && $('#hoja').close();
const numero = s => { const x = parseFloat(String(s).replace(',', '.')); return isFinite(x) ? x : null; };
function hojaFin() { const s = activa(), faltan = s.items.reduce((a, i) => a + i.sets.filter(x => !x).length, 0); abre(`<h2>Terminar sesión</h2>${faltan ? `<p>Te quedan ${plural(faltan, 'serie', 'series')}. Se guarda solo lo que has hecho.</p>` : ''}<div class="pila"><p>¿Cómo te has encontrado?</p><div class="fila">${['Flojo', 'Normal', 'Fuerte'].map((t, i) => `<button class="ch crece" data-a="energia" data-v="${i + 1}" aria-pressed="${s.energia === i + 1}">${t}</button>`).join('')}</div></div><label>Nota, si quieres<textarea id="notafin" rows="2" placeholder="Molestias, máquina ocupada, dormiste poco…">${h(s.nota)}</textarea></label><button class="bt ya gr" data-a="fin">Guardar sesión</button>`); }
function resumen(s) { const l = s.items.map(i => { const a = historia(S, i.e).filter(x => !x.desc)[1]; if (!a) return null; const d = mejor(S, i) - mejor(S, a), v = EJ[i.e]?.t === 'r' ? null : d; return v == null || Math.abs(v) < .5 ? null : { n: nombre(i.e), v }; }).filter(Boolean), up = l.filter(x => x.v > 0); return `<h2>Sesión guardada</h2><p>${s.min} min, ${plural(s.items.reduce((a, i) => a + hechas(i).length, 0), 'serie', 'series')}.</p>${up.length ? `<div><h3>Has mejorado</h3>${up.map(x => `<div class="lin"><b>${h(x.n)}</b><span class="num">+${co(redondea(x.v, .1))} kg</span></div>`).join('')}<p class="sub chico">En máximo estimado a una repetición.</p></div>` : ''}<p>La próxima es la <b>${h(turno(S))}</b>.</p>`; }
const verSes = s => `<h2>${s.dia === 'retos' ? 'Versión anterior' : 'Sesión ' + h(s.dia)}</h2><p class="sub">${fch(s.fecha)}${s.min ? `, ${s.min} min` : ''}${s.nota ? '. ' + h(s.nota) : ''}</p><div>${s.items.map(i => `<div class="lin"><b>${h(nombre(i.e))}</b><span class="num">${hechas(i).map(x => x.r).join(' · ')}</span>${hechas(i)[0]?.kg != null ? `<span class="sub">${[...new Set(hechas(i).map(x => co(x.kg)))].join(', ')} kg</span>` : ''}</div>`).join('')}</div>${s.dia === 'retos' ? '' : `<div class="fila enrolla"><button class="bt" data-a="reabre" data-id="${h(s.id)}">Corregir</button><button class="bt liso" data-a="borrases" data-id="${h(s.id)}">Borrar</button></div>`}`;

/* ---------- Acciones ---------- */
function pinta(arriba) {
  const s = activa(), y = scrollY; document.body.classList.toggle('ent', !!s); $('#nav').hidden = !!s;
  $('#app').innerHTML = s ? vSesion(s) : ui.tab === 'progreso' ? vProgreso() : ui.tab === 'plan' ? vPlan() : vHoy();
  if (!s) { $('#reloj').hidden = true; $('#nav').innerHTML = [['hoy', 'Hoy'], ['progreso', 'Progreso'], ['plan', 'Plan']].map(([k, n]) => `<button data-a="tab" data-t="${k}" ${ui.tab === k ? 'aria-current="page"' : ''}>${n}</button>`).join(''); }
  scrollTo(0, arriba ? 0 : y);
}
const aAbierto = () => $('#abierto')?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
/* Deja a la vista los botones de apuntar, por encima del reloj. */
function aMando() { const m = $('.mando'); if (!m) return; const q = m.getBoundingClientRect(), pie = $('#reloj').hidden ? 12 : $('#reloj').offsetHeight + 12, s = q.bottom - (innerHeight - pie); if (s > 0) scrollBy(0, Math.min(s, q.top - 8)); else if (q.top < 8) scrollBy(0, q.top - 8); }
function ponV(k, x) { const it = activa().items[ui.sel.i]; ui.v[k] = x; if (k === 'kg') $('#disc').innerHTML = vDiscos(it.e, x); }
function paso(k, q) { const it = activa().items[ui.sel.i]; let x = ui.v[k]; if (k === 'r') x = Math.max(0, Math.min(100, (x || 0) + q)); else x = x == null ? (it.kg ?? (EJ[it.e].eq === 'barra' ? 20 : 10)) : q > 0 ? sube(it.e, x) : baja(it.e, x); $('#v' + k).value = co(x); ponV(k, x); }
const A = {
  tab: d => { ui.tab = d.t; pinta(true); }, dia: d => { ui.dia = d.d; pinta(); }, visto: () => { S.visto = planDe(S).id; guarda(); pinta(); }, cierra, todo: () => { ui.todo = 1; pinta(); },
  empezar() { const f = hoyISO(), d = planDe(S).dias[ui.dia] ? ui.dia : turno(S), x = sesion(S, d, f); pita(440, .05); S.sesiones.push({ id: f + '-' + Date.now().toString(36), fecha: f, ini: Date.now(), fin: false, ...x }); ui.g = ui.sel = ui.v = ui.dia = null; guarda(); pinta(true); despierta(); },
  abre: d => { ui.g = activa().items.find(i => String(i.g) === d.g).g; ui.sel = ui.v = null; pinta(); aAbierto(); }, otro() { ui.g = null; ui.sel = ui.v = null; pinta(); aAbierto(); },
  serie: d => { ui.sel = { i: +d.i, k: +d.k }; ui.v = null; pinta(); aMando(); },
  hecha() {
    const s = activa(), { i, k } = ui.sel, it = s.items[i], con = EJ[it.e].t !== 'r', nueva = !it.sets[k];
    if (con && ui.v.kg == null) { $('#vkg').focus(); return avisa('Pon el peso que has usado.'); } if (!ui.v.r) return avisa('Pon al menos una repetición.');
    it.sets[k] = { kg: con ? ui.v.kg : null, r: ui.v.r }; ui.sel = ui.v = null; guarda(); pita(520, .05); navigator.vibrate?.(30);
    if (nueva && s.items.some(x => x.sets.includes(null))) descanso(it.d); pinta(); aMando();
  },
  borraserie() { const s = activa(); s.items[ui.sel.i].sets[ui.sel.k] = null; ui.v = null; guarda(); pinta(); },
  rir: d => { activa().items[+d.i].rir = +d.r; guarda(); pinta(); },
  rel: d => { const r = activa()?.reloj; if (r) { r.fin += d.s * 1000; r.de = Math.max(r.de, (r.fin - Date.now()) / 1000); guarda(false); } }, relno() { delete activa()?.reloj; guarda(false); reloj(); },
  mas(d) { const s = activa(), i = +d.i, it = s.items[i], alt = Object.values(EJ).filter(e => e.m === EJ[it.e].m && e.id !== it.e && !s.items.some(x => x.e === e.id) && !['dom_x', 'pin_p'].includes(e.id)); abre(`<h2>${h(nombre(it.e))}</h2><div class="fila enrolla"><button class="bt" data-a="masserie" data-i="${i}">Añadir serie</button><button class="bt" data-a="menosserie" data-i="${i}">Quitar serie</button><button class="bt" data-a="quita" data-i="${i}">${hechas(it).length ? 'Dejarlo aquí' : 'Quitar ejercicio'}</button>${grupos(s.items).filter(g => g === it.g).length && s.items.filter(x => x.g === it.g).length > 1 ? `<button class="bt" data-a="separa" data-i="${i}">Hacerlo sin alternar</button>` : ''}</div><p class="sub chico">Solo cambia la sesión de hoy. Si no lo quieres en la rutina, dímelo en la nota.</p>${hechas(it).length ? '<p class="sub">Para cambiarlo por otro, borra antes sus series.</p>' : `<div><h3>Cambiar por</h3>${alt.map(e => `<button class="lin" data-a="cambia" data-i="${i}" data-e="${h(e.id)}"><b>${h(e.n)}</b><span></span></button>`).join('')}</div>`}`); },
  masserie: d => { activa().items[+d.i].sets.push(null); ui.sel = ui.v = null; guarda(); cierra(); pinta(); },
  menosserie(d) { const t = activa().items[+d.i].sets; if (t.length < 2 && !t[0]) return this.quita(d); const k = t.lastIndexOf(null); if (k < 0) return avisa('Están todas hechas. Borra primero una.'); t.splice(k, 1); ui.sel = ui.v = null; guarda(); cierra(); pinta(); },
  /* Sin series hechas se va entero (y se puede recuperar); con alguna, se quitan las que faltan. */
  quita(d) {
    const s = activa(), it = s.items[+d.i], n = hechas(it).length;
    if (!n && s.items.length < 2) return avisa('Es el único que queda. Si no entrenas, descarta la sesión.');
    if (n) it.sets = hechas(it); else { s.items.splice(+d.i, 1); (s.quita = s.quita || []).push(it); }
    ui.sel = ui.v = null; guarda(); cierra(); pinta(); avisa(n ? `${nombre(it.e)}: lo dejas en ${plural(n, 'serie', 'series')}.` : `${nombre(it.e)}: quitado de hoy.`);
  },
  recupera() { const s = activa(), it = s.quita.pop(); s.items.push(it); ui.g = it.g; ui.sel = ui.v = null; guarda(); pinta(); aAbierto(); },
  separa: d => { const s = activa(), i = +d.i, it = s.items[i], ult = s.items.reduce((a, x, j) => x.g === it.g ? j : a, i); it.g = 'x' + Date.now(); s.items.splice(i, 1); s.items.splice(ult, 0, it); ui.g = ui.sel = ui.v = null; guarda(); cierra(); pinta(); },
  cambia: d => { const s = activa(), a = s.items[+d.i]; s.items[+d.i] = { ...item(S, { e: d.e, g: a.g, lo: a.lo, hi: a.hi, d: a.d, s: a.sets.length }, false), por: a.e }; ui.sel = ui.v = null; guarda(); cierra(); pinta(); },
  terminar: hojaFin, energia: d => { const s = activa(); s.nota = $('#notafin').value; s.energia = +d.v; hojaFin(); },
  fin() {
    const s = activa(); s.nota = $('#notafin').value.trim(); s.items = s.items.filter(i => hechas(i).length).map(({ prev, pon, resta, nota, aviso, sube, ...i }) => ({ ...i, sets: hechas(i) })); if (s.quita) s.quita = s.quita.map(i => i.e || i); delete s.reloj; bloqueo?.release?.().catch(() => { });
    if (!s.items.length) { S.sesiones = S.sesiones.filter(x => x !== s); guarda(); cierra(); pinta(true); return avisa('No había series. No se guarda.'); }
    s.min = s.min || mins(s); s.fin = true; ui.tab = 'hoy'; guarda(); pinta(true); abre(resumen(s));
  },
  descartar: () => abre('<h2>¿Descartar la sesión?</h2><p>Se pierden las series que has apuntado hoy.</p><button class="bt ya" data-a="descartasi">Descartar</button>'), descartasi() { S.sesiones = S.sesiones.filter(s => s.fin); guarda(); cierra(); pinta(true); },
  verses: d => abre(verSes(S.sesiones.find(s => s.id === d.id))), reabre: d => { if (activa()) return; const s = S.sesiones.find(x => x.id === d.id); s.fin = false; ui.g = ui.sel = ui.v = null; s.items.forEach((i, n) => { i.g = i.g ?? n; i.nota = 'Corrigiendo lo apuntado.'; }); guarda(); cierra(); pinta(true); },
  borrases: d => { S.sesiones = S.sesiones.filter(s => s.id !== d.id); guarda(); cierra(); pinta(); avisa('Sesión borrada.'); },
  ficha: d => { const l = historia(S, d.e).slice(0, 6), a = l.filter(x => x.sets.length); abre(`<h2>${h(nombre(d.e))}</h2><p>${h(EJ[d.e].cue)}</p>${a.length ? `<div>${a.map(x => `<div class="lin"><b>${corta(x.fecha)}</b><span class="num">${hechas(x).map(y => y.r).join(' · ')}</span>${hechas(x)[0].kg != null ? `<span class="sub">${co(Math.max(...hechas(x).map(y => y.kg)))} kg</span>` : ''}</div>`).join('')}</div>` : '<p class="sub">Aún no lo has apuntado.</p>'}`); },
  cardio: () => abre(`<h2>Apuntar cardio</h2><input type="hidden" id="ct" value="correr"><div class="fila">${Object.entries(CARDIO).map(([k, n], i) => `<button class="ch crece" data-a="ct" data-k="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div><div class="fila"><label class="crece">Minutos<input class="cam" id="cm" inputmode="numeric"></label><label class="crece">Km, si lo sabes<input class="cam" id="ck" inputmode="decimal"></label></div><label>Intensidad<select id="ci"><option value="suave">Suave, podía hablar</option><option value="ritmo">Con cambios de ritmo</option></select></label><label>Día<input type="date" id="cf" value="${hoyISO()}" max="${hoyISO()}"></label><label class="chk"><input type="checkbox" id="ca">He hecho el bloque ágil</label><ul class="sub chico">${AGIL.map(x => `<li>${x}</li>`).join('')}</ul><button class="bt ya" data-a="guardacar">Guardar</button>`),
  ct: (d, b) => { $('#ct').value = d.k; document.querySelectorAll('[data-a=ct]').forEach(x => x.setAttribute('aria-pressed', x === b)); },
  guardacar() { const m = numero($('#cm').value); if (!m || m > 600) return avisa('Pon los minutos.'); S.cardio.push({ id: 'c' + Date.now().toString(36), fecha: $('#cf').value || hoyISO(), tipo: $('#ct').value, min: Math.round(m), km: numero($('#ck').value), tono: $('#ci').value, agil: $('#ca').checked }); guarda(); cierra(); pinta(); avisa('Cardio apuntado.'); },
  vercar: d => { const c = S.cardio.find(x => x.id === d.id); abre(`<h2>${CARDIO[c.tipo]}</h2><p>${fch(c.fecha)}. ${c.min} min${c.km ? `, ${co(c.km)} km` : ''}, ${c.tono === 'suave' ? 'suave' : 'con cambios de ritmo'}${c.agil ? ', con bloque ágil' : ''}.</p><button class="bt" data-a="borracar" data-id="${h(c.id)}">Borrar</button>`); }, borracar: d => { S.cardio = S.cardio.filter(c => c.id !== d.id); guarda(); cierra(); pinta(); },
  medir: () => abre(`<h2>Peso y cintura</h2><p class="sub">En ayunas, después del baño. La cintura, a la altura del ombligo y sin meter tripa.</p><div class="fila"><label class="crece">Peso, kg<input class="cam" id="mp" inputmode="decimal"></label><label class="crece">Cintura, cm<input class="cam" id="mc" inputmode="decimal"></label></div><label>Día<input type="date" id="mf" value="${hoyISO()}" max="${hoyISO()}"></label><button class="bt ya" data-a="guardamed">Guardar</button>`),
  guardamed() { const p = numero($('#mp').value), c = numero($('#mc').value), f = $('#mf').value || hoyISO(); if (!p && !c) return avisa('Pon al menos uno.'); if ((p && (p < 40 || p > 200)) || (c && (c < 50 || c > 160))) return avisa('Revisa los números, no cuadran.'); const m = S.medidas.find(x => x.fecha === f) || (S.medidas.push({ fecha: f }), S.medidas[S.medidas.length - 1]); if (p) m.peso = p; if (c) m.cintura = c; guarda(); cierra(); pinta(); avisa('Apuntado.'); },
  nota() { const t = $('#nota').value.trim(); if (!t) return; S.notas.push({ fecha: hoyISO(), t }); guarda(); pinta(); avisa('Guardada. Tu entrenador la verá cuando revise.'); },
  pegaclave: () => navigator.clipboard?.readText ? navigator.clipboard.readText().then(conecta, () => avisa('No he podido leer lo copiado. Usa la casilla.')) : avisa('Este navegador no deja pegar con el botón. Usa la casilla.'), usaclave: () => conecta($('#clave').value),
  async subeya() { nube.toca(); avisa('Sincronizando…'); await sincro(); avisa(nube.pendiente() ? 'No se ha podido. Mira el motivo en Conexión.' : 'Sincronizado.'); }, sinnube() { nube.desconecta(); pinta(); },
  async copia() { const f = new File([JSON.stringify(S, null, 1)], `proeza-${hoyISO()}.json`, { type: 'application/json' }); if (navigator.canShare?.({ files: [f] })) { try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
};
/* Une por id lo que hubiera en otra parte con lo de este teléfono; gana el teléfono. */
function une(d) { if (!d) return; for (const k of ['sesiones', 'cardio', 'medidas', 'notas']) { const id = x => x.id || x.fecha + (x.t || ''), ya = new Set(S[k].map(id)); (Array.isArray(d[k]) ? d[k] : []).forEach(x => { if (x && x.fecha && !ya.has(id(x)) && !(k === 'sesiones' && !x.fin)) S[k].push(x); }); } guarda(); }
async function conecta(c) { c = String(c || '').trim(); if (!/^(github_pat_|ghp_)\w{20,}$/.test(c)) return avisa('Eso no parece una clave de GitHub.'); avisa('Conectando…'); try { await nube.conecta(c, une); await sincro(); pinta(); avisa('Conectado.'); } catch (e) { avisa(e.message); } }
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b.dataset, b); else if (e.target === $('#hoja')) cierra(); });
/* Botones de más y menos: un toque o mantener pulsado. Cambian el número sin repintar. */
let tP; const suelta = () => { clearTimeout(tP); clearInterval(tP); };
document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-p]'); if (!b) return; suelta(); const f = () => paso(b.dataset.p, +b.dataset.q); f(); tP = setTimeout(() => { tP = setInterval(f, 110); }, 420); });
['pointerup', 'pointercancel', 'blur'].forEach(x => addEventListener(x, suelta));
document.addEventListener('keydown', e => { const b = e.target.closest?.('[data-p]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); paso(b.dataset.p, +b.dataset.q); } });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'vkg') ponV('kg', Math.max(0, Math.min(500, numero(t.value) ?? 0)) || (t.value.trim() === '0' ? 0 : null)); if (t.id === 'vr') ponV('r', Math.max(0, Math.min(100, Math.round(numero(t.value) || 0)))); });
document.addEventListener('focusin', e => { if (['vkg', 'vr'].includes(e.target.id)) e.target.select(); });
document.addEventListener('change', e => { const t = e.target; if (t.id === 'ejsel') { ui.ej = t.value; pinta(); } if (t.id === 'son') { S.sonido = t.checked; guarda(); } if (t.id === 'trae' && t.files[0]) t.files[0].text().then(x => { const d = JSON.parse(x); if (d.perfil) importa(S, d); else if (Array.isArray(d.sesiones)) { une(d); if (!S.plan && saneaPlan(d.plan)) S.plan = d.plan; } else throw 0; guarda(); pinta(); avisa('Copia recuperada.'); }).catch(() => avisa('Ese archivo no es una copia de Proeza.')); });
addEventListener('resize', () => { if (ui.tab === 'progreso' && !activa()) pinta(); });
if (importa(S, lee('proeza'))) guarda();   /* lo entrenado con la versión anterior */
pinta(); reloj(); if (activa()) despierta(); pronto(300); navigator.storage?.persist?.().catch(() => { });
if ('serviceWorker' in navigator) { const habia = navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').catch(() => { }); navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia && !activa() && !$('#hoja').open) location.reload(); }); }
