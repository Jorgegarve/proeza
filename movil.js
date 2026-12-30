/* Versión instalable de Proeza: todo se guarda en el teléfono, sin cuenta ni servidor.
   Datos en localStorage ('proeza'); vídeos en IndexedDB. Se carga antes que app.js. */
window.PROEZA_MOVIL = (() => {
  const urls = new Map(); let bd = null;
  const abreBD = () => new Promise((si, no) => { const r = indexedDB.open('proeza', 1); r.onupgradeneeded = () => r.result.createObjectStore('videos'); r.onsuccess = () => si(r.result); r.onerror = () => no(r.error); });
  const tx = (modo, f) => new Promise((si, no) => { const t = bd.transaction('videos', modo), q = f(t.objectStore('videos')); t.oncomplete = () => si(q && q.result); t.onerror = t.onabort = () => no(Object.assign(new Error('No queda espacio en el teléfono.'), { code: 'quota_or_state' })); });
  return {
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
