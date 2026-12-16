import type { GameApi } from '../types';

/**
 * Aventuras de texto: versiones jugables (con licencias creativas) de tres side quests reales.
 * Cada episodio tiene varios finales; encontrarlos todos es el desafío.
 * Al terminar se muestra cómo fue de verdad (el texto original de la quest).
 */
type Choice = { text: string; to: string };
type Scene = { text: string; choices?: Choice[]; ending?: { id: string; title: string; canon?: boolean } };
type Episode = { id: string; title: string; questId: string; scenes: Record<string, Scene> };

const EPISODES: Episode[] = [
  {
    id: 'arch', title: 'Installing Arch, btw', questId: 'installing-arch',
    scenes: {
      start: {
        text: 'Tenés 13 años, una PC con Windows y un USB con Arch Linux que grabaste vos. La guía de instalación es larguísima. ¿Qué hacés?',
        choices: [
          { text: 'Leer la guía entera antes de tocar nada', to: 'wiki' },
          { text: 'Bootear y ver qué pasa', to: 'boot' },
          { text: 'Preguntar en un foro', to: 'forum' },
        ],
      },
      wiki: { text: 'Leés todo. Dos veces. Instalás paso a paso y… funciona a la primera. Nadie en tu casa entiende la magnitud de lo que acaba de pasar.', ending: { id: 'sage', title: 'El camino del sabio' } },
      forum: { text: 'Escribís "¿cómo instalo Arch?". La única respuesta dice: "leé la guía". Ganaste +1 humildad y ningún Linux.', ending: { id: 'rtfm', title: 'Leé la guía' } },
      boot: {
        text: 'Pantalla negra, cursor parpadeando. Encontrás una herramienta para particionar el disco. Ahí está Windows, con todos tus juegos guardados.',
        choices: [
          { text: 'Borrar todo y empezar de cero', to: 'wipe' },
          { text: 'Achicar la partición de Windows', to: 'shrink' },
        ],
      },
      wipe: { text: 'Enter. Silencio. Windows ya no existe. Linux tampoco, porque faltaba el gestor de arranque. Esa noche aprendiste más de particiones que cualquier humano a esa edad.', ending: { id: 'funeral', title: 'El funeral de Windows', canon: true } },
      shrink: {
        text: 'La barra avanza lento… 47%… y se corta la luz de todo el barrio.',
        choices: [
          { text: 'Reiniciar y rezar', to: 'pray' },
          { text: 'Llamar a un adulto', to: 'adult' },
        ],
      },
      pray: { text: 'Al volver la luz, el menú de arranque muestra Windows y Arch. Nadie sabe cómo. No vuelvas a tocar nada nunca más.', ending: { id: 'miracle', title: 'Dual boot por milagro' } },
      adult: { text: 'El adulto mira la pantalla, mira tu cara y dice "¿qué tocaste?". Soporte técnico familiar: nivel desbloqueado.', ending: { id: 'family', title: 'Soporte técnico familiar' } },
    },
  },
  {
    id: 'redstone', title: 'Redstone Engineering Degree', questId: 'redstone-degree',
    scenes: {
      start: {
        text: 'Tus amigos quieren un servidor de Minecraft. Tenés una PC vieja, internet de dudosa calidad y muchas ganas.',
        choices: [
          { text: 'Vanilla: simple y estable', to: 'vanilla' },
          { text: 'Ponerle mods', to: 'mods' },
        ],
      },
      vanilla: { text: 'Funciona perfecto durante semanas. Nadie entra, porque "le faltan mods".', ending: { id: 'stable', title: 'Estable y vacío' } },
      mods: {
        text: '¿Cuántos mods?',
        choices: [
          { text: 'Unos pocos, bien elegidos', to: 'few' },
          { text: 'TODOS', to: 'all' },
        ],
      },
      few: { text: 'Un modpack chico, prolijo y probado. El servidor dura meses. Es raro, pero también es una forma de ganar.', ending: { id: 'sensible', title: 'Modpack sensato' } },
      all: {
        text: 'Arranca. Tarda once minutos en cargar. En el minuto tres, alguien construye un reactor nuclear al lado del spawn.',
        choices: [
          { text: 'Dejarlo: es parte de la diversión', to: 'boom' },
          { text: 'Leer los logs del servidor', to: 'logs' },
        ],
      },
      boom: { text: 'Cinco minutos de uptime. El reactor implota y se lleva el mundo, el servidor y un poco de tu orgullo.', ending: { id: 'chernobyl', title: 'Chernobyl en bloques', canon: true } },
      logs: { text: 'Entre 4.000 líneas encontrás el mod que choca con otro. Lo sacás y el servidor sobrevive. Sin saberlo, acabás de hacer tu primer diagnóstico de producción.', ending: { id: 'sysadmin', title: 'Aprendiz de sysadmin' } },
    },
  },
  {
    id: 'deploy', title: 'You Died', questId: 'you-died',
    scenes: {
      start: {
        text: 'Viernes, 17:45. Hay que subir a producción un cambio "chiquito".',
        choices: [
          { text: 'Subirlo ya, es chiquito', to: 'push' },
          { text: 'Hacer un backup primero', to: 'backup' },
          { text: 'Esperar al lunes y probarlo antes', to: 'monday' },
        ],
      },
      monday: { text: 'El lunes lo probás en un entorno de prueba, encontrás un error, lo arreglás y lo subís sin drama. Aburrido. Perfecto.', ending: { id: 'monday', title: 'El sabio del lunes' } },
      push: {
        text: 'Lo subís. La pantalla se llena de errores en rojo. El teléfono empieza a vibrar.',
        choices: [
          { text: 'Arreglarlo en caliente', to: 'hotfix' },
          { text: 'Leer los logs con calma', to: 'readlogs' },
        ],
      },
      hotfix: { text: 'Cambiás una línea. Se rompen otras tres cosas. YOU DIED.', ending: { id: 'died', title: 'YOU DIED', canon: true } },
      readlogs: { text: 'Respirás, leés los logs y encontrás el error en diez minutos. Lo revertís, avisás y nadie se entera de lo cerca que estuvo.', ending: { id: 'logs', title: 'Los logs existen por algo' } },
      backup: {
        text: 'Backup hecho. Subís el cambio… y se rompe igual.',
        choices: [
          { text: 'Restaurar el backup', to: 'restore' },
          { text: 'Insistir: ya casi sale', to: 'insist' },
        ],
      },
      restore: { text: 'Restaurás y en dos minutos todo vuelve a estar como antes. Por eso los dioses inventaron los backups.', ending: { id: 'gods', title: 'Bendito backup' } },
      insist: { text: 'Son las 22:30. Ya no te acordás qué cambiaste ni por qué. El backup te mira desde la carpeta, esperando.', ending: { id: 'insist', title: 'Ya casi sale (no salió)' } },
    },
  },
];
const TOTAL_ENDINGS = EPISODES.reduce((n, e) => n + Object.values(e.scenes).filter(s => s.ending).length, 0);
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

export function start(api: GameApi) {
  const { root, data, sfx, setHud, end, memory, progress } = api;
  const found = (ep: Episode) => Object.values(ep.scenes).filter(s => s.ending && memory.get(`end_${ep.id}_${s.ending.id}`)).length;
  const totalFound = () => EPISODES.reduce((n, e) => n + found(e), 0);
  let episode: Episode | null = null;
  let choices = 0;

  function menu() {
    episode = null;
    setHud(`📖 Finales: ${totalFound()}/${TOTAL_ENDINGS}`);
    root.innerHTML = `
      <div class="ta">
        <p class="rr-help">Versiones jugables de tres side quests reales, con licencias creativas. Cada una tiene varios finales.</p>
        <ul class="ta-menu">${EPISODES.map(ep => {
          const total = Object.values(ep.scenes).filter(s => s.ending).length;
          return `<li><button type="button" class="rr-level" data-ep="${ep.id}"><strong>${esc(ep.title)}</strong><em>Finales: ${found(ep)}/${total}</em></button></li>`;
        }).join('')}</ul>
      </div>`;
    (root.querySelector('[data-ep]') as HTMLButtonElement).focus();
  }

  const result = () => { const n = totalFound(); return { score: n * 25, summary: `${n} de ${TOTAL_ENDINGS} finales descubiertos`, stats: { endings: n, choices } }; };

  function show(id: string) {
    if (!episode) return;
    const scene = episode.scenes[id];
    const body = `<p class="ta-text">${esc(scene.text)}</p>`;
    if (scene.ending) {
      const key = `end_${episode.id}_${scene.ending.id}`;
      const isNew = !memory.get(key);
      if (isNew) memory.set(key, 1);
      sfx.win();
      const quest = data.quests.find(q => q.id === episode?.questId);
      const total = Object.values(episode.scenes).filter(s => s.ending).length;
      root.innerHTML = `
        <div class="ta">
          ${body}
          <p class="ta-ending">${scene.ending.canon ? '★ Final canónico: ' : 'Final: '}${esc(scene.ending.title)}${isNew ? ' · ¡nuevo!' : ''}</p>
          <p class="rr-help">Finales de este episodio: ${found(episode)}/${total} · total ${totalFound()}/${TOTAL_ENDINGS}</p>
          ${quest ? `<div class="an-reveal"><p class="an-reveal-title">Cómo fue de verdad · ${esc(quest.sub)}</p>${quest.text.split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('')}</div>` : ''}
          <div class="an-end-actions">
            <button type="button" class="an-btn an-btn-primary" data-ta-retry>↻ Buscar otro final</button>
            <button type="button" class="an-btn" data-ta-menu>Otro episodio</button>
            <button type="button" class="an-btn" data-ta-finish>Terminar y cobrar XP</button>
          </div>
        </div>`;
      setHud(`📖 Finales: ${totalFound()}/${TOTAL_ENDINGS}`);
      progress(result());
      (root.querySelector('[data-ta-retry]') as HTMLButtonElement).focus();
      return;
    }
    root.innerHTML = `
      <div class="ta">
        <p class="ta-ep">${esc(episode.title)}</p>
        ${body}
        <div class="ta-choices">${(scene.choices ?? []).map((c, i) => `<button type="button" class="ta-choice" data-to="${c.to}"><span aria-hidden="true">${i + 1}</span>${esc(c.text)}</button>`).join('')}</div>
      </div>`;
    (root.querySelector('.ta-choice') as HTMLButtonElement).focus();
  }

  const onClick = (e: Event) => {
    const t = e.target as Element;
    const ep = t.closest<HTMLElement>('[data-ep]');
    if (ep) { episode = EPISODES.find(x => x.id === ep.dataset.ep) ?? null; show('start'); return; }
    const to = t.closest<HTMLElement>('[data-to]');
    if (to) { choices += 1; sfx.hit(); show(to.dataset.to as string); return; }
    if (t.closest('[data-ta-retry]')) return show('start');
    if (t.closest('[data-ta-menu]')) return menu();
    if (t.closest('[data-ta-finish]')) {
      end(result());
    }
  };
  const onKey = (e: KeyboardEvent) => {
    const i = Number(e.key) - 1;
    const opts = root.querySelectorAll<HTMLButtonElement>('.ta-choice');
    if (i >= 0 && i < opts.length) { e.preventDefault(); opts[i].click(); }
  };
  root.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  menu();

  return () => {
    root.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
  };
}
