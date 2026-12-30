/* Versión instalable de Proeza: todo se guarda en el teléfono, sin cuenta ni servidor.
   Datos en localStorage ('proeza'); vídeos en IndexedDB. Se carga antes que app.js. */
window.PROEZA_MOVIL = (() => {
  const urls = new Map(); let bd = null;
  const abreBD = () => new Promise((si, no) => { const r = indexedDB.open('proeza', 1); r.onupgradeneeded = () => r.result.createObjectStore('videos'); r.onsuccess = () => si(r.result); r.onerror = () => no(r.error); });
  const tx = (modo, f) => new Promise((si, no) => { const t = bd.transaction('videos', modo), q = f(t.objectStore('videos')); t.oncomplete = () => si(q && q.result); t.onerror = t.onabort = () => no(Object.assign(new Error('No queda espacio en el teléfono.'), { code: 'quota_or_state' })); });
  /* ---------- Copia automática en un repositorio privado de GitHub ----------
     datos.json lo escribe la app; ajustes.json lo escribe quien lleva el plan y la app lo recoge.
     La clave vive aparte de los datos: no sale en las copias ni en la nube. */
  const REPO = 'Jorgegarve/proeza-datos', K = 'proeza-clave', PEND = 'proeza-pendiente', EST = 'proeza-nube';
  const lee = k => { try { return localStorage.getItem(k); } catch { return null; } }, pon = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } };
  const a64 = t => { let s = ''; for (const b of new TextEncoder().encode(t)) s += String.fromCharCode(b); return btoa(s); };
  const de64 = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const fallo = c => Object.assign(new Error({ 401: 'GitHub no reconoce la clave. Puede haber caducado.', 403: 'La clave no tiene permiso para escribir. Tiene que ser «Contents: Read and write».', 404: 'La clave no da acceso a proeza-datos.' }[c] || 'GitHub no responde ahora mismo. Se reintentará.'), { codigo: c });
  async function api(clave, ruta, cuerpo) {
    let r; try { r = await fetch(`https://api.github.com/repos/${REPO}/contents/${ruta}`, { method: cuerpo ? 'PUT' : 'GET', cache: 'no-store', signal: AbortSignal.timeout?.(20000), headers: { Authorization: 'Bearer ' + clave, Accept: 'application/vnd.github+json' }, ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}) }); }
    catch { throw fallo(0); }
    if (r.ok) return r.json(); if (r.status === 404 && !cuerpo && ruta) return null; throw fallo(r.status);
  }
  const baja = async (clave, ruta) => { const x = await api(clave, ruta); return x && x.content ? JSON.parse(de64(x.content)) : null; };
  async function manda(clave, S) {
    for (let i = 0; ; i++) {
      const x = await api(clave, 'datos.json');
      try { return await api(clave, 'datos.json', { message: 'Datos ' + aISO(new Date()), content: a64(JSON.stringify({ subido: new Date().toISOString(), ...S }, null, 1)), ...(x ? { sha: x.sha } : {}) }); }
      catch (e) { if (i || (e.codigo !== 409 && e.codigo !== 422)) throw e; }
    }
  }
  let ocupado = false, otra = false;
  const nube = {
    hay: () => !!lee(K),
    toca() { pon(PEND, Date.now() + '-' + Math.random()); },
    /* une: función que mezcla lo que ya hubiera en la nube con lo del teléfono */
    async conecta(clave, une) { await api(clave, ''); const S = une(await baja(clave, 'datos.json')); await manda(clave, S); pon(K, clave); pon(PEND, null); pon(EST, JSON.stringify({ ok: Date.now() })); },
    desconecta() { pon(K, null); pon(EST, null); },
    /* Sube si hay cambios y devuelve el ajuste publicado, si lo hay. */
    async sincroniza(dame) {
      const clave = lee(K); if (!clave || navigator.onLine === false) return null; if (ocupado) { otra = true; return null; } ocupado = true;
      try {
        do { otra = false; const p = lee(PEND); if (p) { await manda(clave, dame()); if (lee(PEND) === p) pon(PEND, null); } } while (otra);
        const a = await baja(clave, 'ajustes.json'); pon(EST, JSON.stringify({ ok: Date.now() })); return a;
      } catch (e) { pon(EST, JSON.stringify({ ...JSON.parse(lee(EST) || '{}'), error: e.message })); return null; }
      finally { ocupado = false; }
    },
    panel() {
      if (!lee(K)) return `<div class="pila"><h3>Copia automática</h3><p class="sub chico">Sube tu peso, cargas y sesiones a tu repositorio privado al terminar de entrenar, y recoge los ajustes del plan. Copia la clave de GitHub y pulsa el botón.</p><button class="bt tape" data-a="pegaclave">Pegar la clave</button><div class="fila"><input id="clave" type="password" autocomplete="off" placeholder="O escríbela aquí" aria-label="Clave de GitHub" class="crece" style="min-width:0"><button class="bt dos" data-a="usaclave">Conectar</button></div></div>`;
      const e = JSON.parse(lee(EST) || '{}'), f = e.ok && new Date(e.ok);
      return `<div class="pila"><h3>Copia automática activada</h3><p class="sub chico">${f ? `Última conexión: ${dos(f.getDate())}/${dos(f.getMonth() + 1)} a las ${dos(f.getHours())}:${dos(f.getMinutes())}. ` : ''}${lee(PEND) ? 'Hay cambios pendientes de subir. ' : 'Todo subido. '}${e.error || ''}</p><div class="fila ajusta"><button class="bt dos" data-a="subeya">Subir ahora</button><button class="bt liso" data-a="sinnube">Desconectar</button></div></div>`;
    }
  };
  return {
    nube,
    async abre() {
      navigator.storage?.persist?.().catch(() => { });
      try {
        bd = await abreBD();
        const ids = await tx('readonly', s => s.getAllKeys()), v = await tx('readonly', s => s.getAll());
        ids.forEach((id, i) => urls.set(id, URL.createObjectURL(new Blob([v[i].datos], { type: v[i].tipo }))));
      } catch { return null; }
      return {
        async upload(blob, { type }) { const id = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); await tx('readwrite', s => s.put({ tipo: type, datos: blob }, id)); urls.set(id, URL.createObjectURL(blob)); return { id }; },
        async delete(id) { await tx('readwrite', s => s.delete(id)); URL.revokeObjectURL(urls.get(id)); urls.delete(id); }
      };
    },
    url: id => urls.get(id) || '',
    /* Enlace con los datos dentro (#d=...): lo que va tras la almohadilla no sale del teléfono. Solo si aún no hay datos. */
    enlace() {
      const m = location.hash.match(/^#d=([\w-]+)$/); if (!m) return null;
      history.replaceState(null, '', location.pathname);
      try { if (JSON.parse(localStorage.getItem('proeza'))?.perfil?.listo) return null; } catch { }
      try { const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); if (!d.perfil?.dias) return null; localStorage.setItem('proeza', JSON.stringify(d)); return d; } catch { return null; }
    },
    async guarda(S) {
      const f = new File([JSON.stringify(S, null, 1)], `proeza-${aISO(new Date())}.json`, { type: 'application/json' });
      if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true;
    },
    texto: S => `Se guardan solo en este teléfono, funciona sin conexión. ${S.perfil.copia ? `Última copia: ${S.perfil.copia.split('-').reverse().join('/')}.` : 'Aún no has hecho ninguna copia.'} La copia lleva tus sesiones y logros, no los vídeos.`,
    botonTraer: t => `<label class="bt dos todo" style="position:relative">${t}<input type="file" accept=".json,application/json" data-traer style="position:absolute;inset:0;opacity:0;width:100%;cursor:pointer" aria-label="${t}"></label>`
  };
})();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
