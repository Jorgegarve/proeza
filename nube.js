/* Copia en un repositorio privado de GitHub. entreno.json lo escribe la app; plan.json lo escribe el entrenador y la app lo recoge.
   La clave vive aparte de los datos: no sale en las copias ni en la nube. */
const nube = (() => {
  const REPO = 'Jorgegarve/proeza-datos', K = 'proeza-clave', PEND = 'entreno-pendiente', EST = 'entreno-nube';
  const lee = k => { try { return localStorage.getItem(k); } catch { return null; } }, pon = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } };
  const a64 = t => { let s = ''; for (const b of new TextEncoder().encode(t)) s += String.fromCharCode(b); return btoa(s); };
  const de64 = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const fallo = c => Object.assign(new Error({ 401: 'GitHub no reconoce la clave. Puede haber caducado.', 403: 'La clave no tiene permiso para escribir. Tiene que ser «Contents: Read and write».', 404: 'La clave no da acceso a proeza-datos.' }[c] || 'GitHub no responde ahora mismo. Se reintentará.'), { codigo: c });
  async function api(clave, ruta, cuerpo) {
    let r; try { r = await fetch(`https://api.github.com/repos/${REPO}/contents/${ruta}`, { method: cuerpo ? 'PUT' : 'GET', cache: 'no-store', signal: AbortSignal.timeout?.(20000), headers: { Authorization: 'Bearer ' + clave, Accept: 'application/vnd.github+json' }, ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}) }); } catch { throw fallo(0); }
    if (r.ok) return r.json(); if (r.status === 404 && !cuerpo && ruta) return null; throw fallo(r.status);
  }
  const baja = async (clave, ruta) => { const x = await api(clave, ruta); return x && x.content ? JSON.parse(de64(x.content)) : null; };
  async function manda(clave, S) {
    const { plan, ...d } = S;                              /* el plan ya está arriba: solo se dice cuál se usa */
    for (let i = 0; ; i++) {
      const x = await api(clave, 'entreno.json');
      try { return await api(clave, 'entreno.json', { message: 'Entreno ' + aISO(new Date()), content: a64(JSON.stringify({ subido: new Date().toISOString(), planId: plan?.id || null, ...d }, null, 1)), ...(x ? { sha: x.sha } : {}) }); }
      catch (e) { if (i || (e.codigo !== 409 && e.codigo !== 422)) throw e; }
    }
  }
  let ocupado = false, otra = false;
  return {
    hay: () => !!lee(K), pendiente: () => !!lee(PEND), estado: () => JSON.parse(lee(EST) || '{}'),
    toca() { pon(PEND, Date.now() + '-' + Math.random()); },
    async conecta(clave, une) { await api(clave, ''); une(await baja(clave, 'entreno.json')); pon(K, clave); this.toca(); },
    desconecta() { pon(K, null); pon(EST, null); },
    /* Sube si hay cambios y devuelve el plan publicado. */
    async sincroniza(dame) {
      const clave = lee(K); if (!clave || navigator.onLine === false) return null; if (ocupado) { otra = true; return null; } ocupado = true;
      try {
        do { otra = false; const p = lee(PEND); if (p) { await manda(clave, dame()); if (lee(PEND) === p) pon(PEND, null); } } while (otra);
        const a = await baja(clave, 'plan.json'); pon(EST, JSON.stringify({ ok: Date.now() })); return a;
      } catch (e) { pon(EST, JSON.stringify({ ...JSON.parse(lee(EST) || '{}'), error: e.message })); return null; }
      finally { ocupado = false; }
    }
  };
})();
