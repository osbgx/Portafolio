const $ = (s) => document.querySelector(s), raiz = document.documentElement, principal = $('main'), tapa = $('.tapa'), audio = $('audio'), bm = $('.musica');
const sonar = async (si) => { if (!audio) return; try { si ? await audio.play() : audio.pause(); } catch { si = false; } bm.hidden = false; bm.setAttribute('aria-pressed', String(si)); bm.textContent = si ? 'Pausar música' : 'Música'; };
if (tapa) {
  principal.inert = true; const b = tapa.querySelector('button'); b.focus({ preventScroll: true });
  b.addEventListener('click', () => { principal.inert = false; raiz.classList.replace('cerrada', 'abriendo'); sonar(true); setTimeout(() => raiz.classList.remove('abriendo'), matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1100); });
} else if (audio) sonar(false);
bm?.addEventListener('click', () => sonar(audio.paused)); document.addEventListener('visibilitychange', () => { if (document.hidden && audio && !audio.paused) sonar(false); });

// Enlace personal: ?para=Familia González&lugares=4
const q = new URLSearchParams(location.search), para = (q.get('para') ?? '').slice(0, 80).trim(), lugares = Math.min(12, Math.max(0, Math.trunc(+q.get('lugares')) || 0));
if (para) { const p = $('.para'); p.textContent = `${para}${lugares ? `, ${lugares === 1 ? 'hay un lugar reservado' : `hay ${lugares} lugares reservados`}` : ''}`; p.hidden = false; }

const c = $('.cuenta');
if (c) { const fin = Date.parse(c.dataset.fecha), b = c.querySelectorAll('b'); const paso = () => { const f = Math.floor((fin - Date.now()) / 1000); if (f <= 0) { if (f > -86400) { c.innerHTML = '<h2>¡Es hoy!</h2>'; c.hidden = false; } else c.hidden = true; clearInterval(id); return; } [f / 86400, (f / 3600) % 24, (f / 60) % 60, f % 60].forEach((v, i) => { b[i].textContent = Math.floor(v); }); c.hidden = false; }; const id = setInterval(paso, 1000); paso(); }

document.addEventListener('click', async (e) => { const b = e.target.closest('[data-copiar]'); if (!b) return; const t = b.firstChild.textContent; try { await navigator.clipboard.writeText(b.dataset.copiar); b.firstChild.textContent = 'Copiado'; } catch { getSelection().selectAllChildren(b.parentElement.querySelector('dd')); b.firstChild.textContent = 'Seleccionado'; } setTimeout(() => { b.firstChild.textContent = t; }, 2500); });

const f = $('form[data-wa]');
if (f) {
  f.hidden = false; const el = f.elements; if (para) el.nombre.value = para;
  if (lugares) { el.cuantos.replaceChildren(...Array.from({ length: lugares }, (_, i) => new Option(i + 1))); el.cuantos.value = lugares; }
  const va = () => el.va.value === 'si', ver = () => f.querySelectorAll('.solo-si').forEach((x) => { x.hidden = !va(); }); f.addEventListener('change', ver); ver();
  f.addEventListener('submit', (e) => { e.preventDefault(); const t = [f.dataset.evento, `Nombre: ${el.nombre.value.trim()}`, va() ? `Asistencia: sí, ${el.cuantos.value} ${el.cuantos.value === '1' ? 'persona' : 'personas'}` : 'Asistencia: no puedo ir', va() && el.dieta.value.trim() ? `Alergias o dietas: ${el.dieta.value.trim()}` : '', el.mensaje.value.trim()].filter(Boolean).join('\n'); const u = `https://wa.me/${f.dataset.wa}?text=${encodeURIComponent(t)}`; location.href = u; });
}
