// Demostración: todo vive en la memoria de la página. Un rubro se abre directo con ?rubro=lavadero
// Servicio: [nombre, minutos (múltiplos de 30), precio de ejemplo]
const RUBROS = {
  peluqueria: { nombre: 'Peluquería', titulo: 'Reserve su corte', acento: '#8a2b46', claro: '#f8e9ed', servicios: [['Corte', 30, 60000], ['Corte y lavado', 60, 90000], ['Color', 90, 220000]], personas: ['Lucía', 'Marcos', 'Andrea'] },
  mascotas: { nombre: 'Baño de mascotas', titulo: 'Un baño para su mascota', acento: '#2c6140', claro: '#e7f1ea', servicios: [['Baño', 60, 70000], ['Baño y corte', 90, 120000], ['Corte de uñas', 30, 30000]], personas: ['Sofía', 'Diego', 'Paola'] },
  lavadero: { nombre: 'Lavadero de autos', titulo: 'Deje el auto sin hacer fila', acento: '#1c4f86', claro: '#e6eef7', servicios: [['Lavado exterior', 30, 50000], ['Lavado completo', 60, 90000], ['Limpieza de tapizado', 90, 250000]], personas: ['Box 1', 'Box 2', 'Box 3'] },
  estudio: { nombre: 'Estudio profesional', titulo: 'Agende una reunión', acento: '#6b4423', claro: '#f4ece5', servicios: [['Primera consulta', 30, 100000], ['Reunión de trabajo', 60, 200000], ['Revisión de documentos', 90, 300000]], personas: ['Carla', 'Hugo', 'Elena'] },
};
const ABRE = 8 * 60, CIERRA = 17 * 60, PASO = 30, ALMUERZO = [720, 780], CLIENTES = ['Julia M.', 'Pedro R.', 'Ana V.', 'Raúl G.', 'Marta L.', 'Iván S.'];
const $ = (s) => document.querySelector(s), form = $('#turno');
const crear = (tag, clase, texto) => { const e = document.createElement(tag); if (clase) e.className = clase; if (texto !== undefined) e.textContent = texto; return e; };
const gs = (n) => 'Gs. ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'), hora = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const hoy = new Date(), DIAS = [];
for (let i = 1; DIAS.length < 6; i++) { const x = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i); if (x.getDay()) DIAS.push(x); }
const largo = (d) => d.toLocaleDateString('es-PY', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, (c) => c.toUpperCase());
let R, turnos, dia = 0;

const dura = (s) => R.servicios[s][1];
const choca = (d, p, m, fin) => (m < ALMUERZO[1] && fin > ALMUERZO[0]) || turnos.some((t) => t.d === d && t.p === p && m < t.m + dura(t.s) && fin > t.m);
const libres = (d, p, min) => { const r = []; for (let m = ABRE; m + min <= CIERRA; m += PASO) if (!choca(d, p, m, m + min)) r.push(m); return r; };
// Turnos inventados, siempre los mismos para cada rubro.
function inventar() {
  turnos = [];
  DIAS.forEach((_, d) => R.personas.forEach((_, p) => { for (let m = ABRE, n = d * 7 + p * 5; m < CIERRA; n++) { const s = n % 3, fin = m + dura(s); if ((n * 7 + d + p) % 5 < 3 && fin <= CIERRA && !choca(d, p, m, fin)) { turnos.push({ d, p, m, s, quien: CLIENTES[n % 6] }); m = fin; } else m += PASO; } }));
}

function opcion(grupo, valor, partes, marcada) {
  const l = crear('label', 'op'), i = crear('input'), s = crear('span');
  Object.assign(i, { type: 'radio', name: grupo, value: valor, checked: marcada }); s.append(...partes); l.append(i, s); return l;
}
const filas = (dl, pares) => dl.replaceChildren(...pares.map(([t, d]) => { const x = crear('div'); x.append(crear('dt', '', t), crear('dd', '', d)); return x; }));
const elegido = () => { const f = new FormData(form); return { s: +f.get('servicio'), p: +f.get('persona'), d: +f.get('dia'), m: f.get('hora') === null ? null : +f.get('hora') }; };
const detalle = (t) => [['Servicio', R.servicios[t.s][0]], ['Con', R.personas[t.p]], ['Día', largo(DIAS[t.d])], ['Hora', t.m === null ? 'Sin elegir' : `${hora(t.m)} a ${hora(t.m + dura(t.s))}`], ['Precio', gs(R.servicios[t.s][2])]];

function horarios() {
  const t = elegido(), l = libres(t.d, t.p, dura(t.s));
  const parte = (titulo, horas, id) => { if (!horas.length) return []; const h = crear('h3', '', titulo), g = crear('div', 'opciones horas'); h.id = id; g.setAttribute('role', 'group'); g.setAttribute('aria-labelledby', id); g.append(...horas.map((m) => opcion('hora', m, [hora(m)], m === t.m))); return [h, g]; };
  $('#horas').replaceChildren(...parte('Mañana', l.filter((m) => m < 720), 'h-m'), ...parte('Tarde', l.filter((m) => m >= 720), 'h-t'));
  $('#sin-horas').hidden = l.length > 0; filas($('#resumen'), detalle(elegido()));
}

function rubro(clave) {
  R = RUBROS[clave]; inventar(); dia = 0;
  document.documentElement.style.setProperty('--acento', R.acento); document.documentElement.style.setProperty('--claro', R.claro);
  $('#rubro').value = clave; $('#marca').textContent = 'Su negocio'; $('#titulo').textContent = R.titulo; $('#foto').src = `fotos/${clave}.webp`;
  $('#servicios').replaceChildren(...R.servicios.map((s, i) => opcion('servicio', i, [crear('b', '', s[0]), crear('small', '', `${s[1]} minutos`), crear('i', '', gs(s[2]))], !i)));
  $('#personas').replaceChildren(...R.personas.map((p, i) => opcion('persona', i, [p], !i)));
  $('#dias').replaceChildren(...DIAS.map((d, i) => opcion('dia', i, [crear('small', '', d.toLocaleDateString('es-PY', { weekday: 'short' }).replace('.', '')), crear('b', '', d.getDate())], !i)));
  $('#e-hora').textContent = ''; horarios();
}

const REVISA = { nombre: (v) => v.trim().length < 2 && 'Escriba su nombre.', telefono: (v) => !/^\+?\d{9,13}$/.test(v.replace(/[\s()-]/g, '')) && 'Escriba un teléfono completo, por ejemplo 0981 123 456.' };
const revisar = (k) => { const c = form.elements[k], e = REVISA[k](c.value) || ''; $('#e-' + k).textContent = e; c.setAttribute('aria-invalid', !!e); return !e; };
for (const k in REVISA) { const c = form.elements[k]; c.addEventListener('blur', () => c.value && revisar(k)); c.addEventListener('input', () => c.getAttribute('aria-invalid') === 'true' && revisar(k)); }

form.addEventListener('change', (e) => {
  if (['servicio', 'persona', 'dia'].includes(e.target.name)) horarios();
  if (e.target.name === 'hora') { $('#e-hora').textContent = ''; filas($('#resumen'), detalle(elegido())); }
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const t = elegido(), mal = Object.keys(REVISA).filter((k) => !revisar(k));
  $('#e-hora').textContent = t.m === null ? 'Elija una hora.' : '';
  if (t.m === null) return ($('#horas input') ?? $('#dias input:checked')).focus();
  if (mal.length) return form.elements[mal[0]].focus();
  turnos.push({ ...t, quien: form.elements.nombre.value.trim(), tel: form.elements.telefono.value.trim(), nuevo: true });
  dia = t.d; filas($('#final'), detalle(t)); form.elements.nombre.value = form.elements.telefono.value = ''; horarios(); ver('listo');
});

function agenda() {
  const delDia = turnos.filter((t) => t.d === dia).sort((a, b) => a.m - b.m);
  $('#cual').textContent = largo(DIAS[dia]); $('#antes').disabled = !dia; $('#despues').disabled = dia === DIAS.length - 1;
  $('#suma').textContent = `${delDia.length} turnos. Si vienen todos, el día suma ${gs(delDia.reduce((s, t) => s + R.servicios[t.s][2], 0))}.`;
  const g = $('#columnas'), h = crear('div', 'horario'); g.style.setProperty('--filas', (CIERRA - ABRE) / PASO); h.setAttribute('aria-hidden', 'true'); h.style.gridColumn = 1;
  for (let m = ABRE; m < CIERRA; m += 60) { const s = crear('span', '', hora(m)); s.style.top = `calc(var(--alto)*${(m - ABRE) / PASO})`; h.append(s); }
  const poner = (e, m, min) => { e.style.setProperty('--desde', (m - ABRE) / PASO); e.style.setProperty('--dura', min / PASO); return e; };
  g.replaceChildren(h, ...R.personas.flatMap((p, i) => {
    const t = crear('h2', '', p), c = crear('div', 'col'); t.style.gridColumn = c.style.gridColumn = i + 2; c.setAttribute('role', 'list'); c.setAttribute('aria-label', `Turnos de ${p}`);
    c.append(...delDia.filter((x) => x.p === i).map((x) => {
      const e = poner(crear('div', x.nuevo ? 'cita nuevo' : 'cita'), x.m, dura(x.s)); e.setAttribute('role', 'listitem'); e.setAttribute('aria-label', `${hora(x.m)}, ${x.quien}, ${R.servicios[x.s][0]}${x.nuevo ? `, teléfono ${x.tel}, reservado recién` : ''}`);
      e.append(crear('b', '', x.quien)); if (dura(x.s) > PASO) e.append(crear('small', '', R.servicios[x.s][0])); if (x.nuevo && dura(x.s) > PASO) e.append(crear('small', '', x.tel)); return e;
    }), poner(crear('div', 'almuerzo', 'Almuerzo'), ALMUERZO[0], ALMUERZO[1] - ALMUERZO[0]));
    return [t, c];
  }));
}
$('#antes').onclick = () => { dia--; agenda(); }; $('#despues').onclick = () => { dia++; agenda(); };

function ver(v) {
  for (const s of ['reservar', 'listo', 'agenda']) $('#' + s).hidden = s !== v;
  document.querySelectorAll('.vistas button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.vista === (v === 'listo' ? 'reservar' : v)));
  if (v === 'agenda') agenda();
  scrollTo(0, 0); $(`#${v} h1`).focus({ preventScroll: true });
}
document.querySelectorAll('[data-vista]').forEach((b) => b.addEventListener('click', () => ver(b.dataset.vista)));
$('#rubro').append(...Object.entries(RUBROS).map(([k, r]) => { const o = crear('option', '', r.nombre); o.value = k; return o; }));
$('#rubro').addEventListener('change', (e) => { rubro(e.target.value); history.replaceState(null, '', `?rubro=${e.target.value}`); if (!$('#agenda').hidden) agenda(); else ver('reservar'); $('#rubro').focus({ preventScroll: true }); });
const pedido = new URLSearchParams(location.search).get('rubro');
rubro(Object.hasOwn(RUBROS, pedido ?? '') ? pedido : 'peluqueria');
