import { CATS, spriteURL } from '../pixel';
import type { GameApi } from '../types';

/**
 * Gato en el teclado: escribí la línea de código mientras un gato se sube al teclado
 * y te mete letras. Apartalo con cariño (tocándolo o con Enter) y borrá lo que escribió.
 * Cada línea completa suma puntos. 50 segundos.
 */
const DURATION = 50;
const LINES = [
  'const gatos = await rescatar(caja);',
  'if (gato.enTeclado) apartarConCarino();',
  'SELECT nombre FROM gatos WHERE hambre > 0;',
  'git commit -m "fix: el gato no era un bug"',
  'for (const plato of platos) servir(plato);',
  'UPDATE casa SET gatos = gatos + 1;',
  'npm run build && npm run preview',
  'print(f"{len(gatos)} gatos online")',
  'await deploy({ env: "prod", miau: false });',
  'docker compose up --build',
  'while (cafe > 0) programar();',
  'const siesta = gatos.filter(g => g.duerme);',
];
const PAW_CHARS = 'mmmiiaauuu~zzñ';

export function start(api: GameApi) {
  const { root, sfx, setHud, end, reduceMotion } = api;
  const order = [...LINES].sort(() => Math.random() - 0.5);
  let lineIndex = 0;
  let lines = 0;
  let chars = 0;
  let shooed = 0;
  let catSteps = 0;
  let over = false;
  let catOn = false;
  let catSprite = 0;
  const startAt = performance.now();
  let nextCat = startAt + 3500;
  let pawTimer = 0;
  let tick = 0;

  root.innerHTML = `
    <div class="kc">
      <pre class="kc-target" aria-live="polite"></pre>
      <label class="kc-label" for="kc-input">Escribí la línea de arriba</label>
      <input id="kc-input" class="kc-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" />
      <div class="kc-board" aria-hidden="true">
        ${['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'].map(r => `<div class="kc-row">${[...r].map(c => `<span>${c}</span>`).join('')}</div>`).join('')}
        <div class="kc-row"><span class="kc-space">espacio</span></div>
      </div>
      <button type="button" class="kc-cat" hidden aria-label="Apartar al gato del teclado con cariño (Enter)">
        <img alt="" width="70" height="56" />
      </button>
      <p class="rr-help">Si el gato se sube, tocalo o apretá Enter para apartarlo. Borrá lo que escribió con Backspace.</p>
    </div>`;

  const target = root.querySelector('.kc-target') as HTMLElement;
  const input = root.querySelector('.kc-input') as HTMLInputElement;
  const catBtn = root.querySelector('.kc-cat') as HTMLButtonElement;
  const catImg = catBtn.querySelector('img') as HTMLImageElement;

  const current = () => order[lineIndex % order.length];

  function renderTarget() {
    const line = current();
    const typed = input.value;
    let firstWrong = -1;
    for (let i = 0; i < typed.length; i++) if (typed[i] !== line[i]) { firstWrong = i; break; }
    const okLen = firstWrong < 0 ? Math.min(typed.length, line.length) : firstWrong;
    const esc = (s: string) => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] as string));
    const wrongPart = firstWrong >= 0 ? typed.slice(firstWrong) : (typed.length > line.length ? typed.slice(line.length) : '');
    target.innerHTML = `<span class="kc-ok">${esc(line.slice(0, okLen))}</span>${wrongPart ? `<span class="kc-bad">${esc(wrongPart)}</span>` : ''}<span class="kc-cursor"></span><span class="kc-rest">${esc(line.slice(okLen))}</span>`;
    input.classList.toggle('is-wrong', !!wrongPart);
  }

  function checkLine() {
    if (input.value === current()) {
      lines += 1;
      chars += current().length;
      lineIndex += 1;
      input.value = '';
      sfx.win();
      target.classList.remove('is-done');
      void target.offsetWidth;
      target.classList.add('is-done');
    }
    renderTarget();
  }

  function catOnKeyboard() {
    catOn = true;
    catSprite = Math.floor(Math.random() * CATS.length);
    catImg.src = spriteURL(CATS[catSprite], 7);
    catBtn.hidden = false;
    catBtn.classList.toggle('is-walking', !reduceMotion);
    sfx.miss();
    pawTimer = window.setInterval(() => {
      if (!catOn || over) return;
      const pos = input.selectionStart ?? input.value.length;
      const c = PAW_CHARS[Math.floor(Math.random() * PAW_CHARS.length)];
      input.value = input.value.slice(0, pos) + c + input.value.slice(pos);
      input.setSelectionRange(pos + 1, pos + 1);
      catSteps += 1;
      renderTarget();
    }, 420);
  }

  function shoo() {
    if (!catOn) return;
    catOn = false;
    window.clearInterval(pawTimer);
    shooed += 1;
    catBtn.hidden = true;
    sfx.hit();
    const pop = document.createElement('span');
    pop.className = 'bh-pop is-good kc-pop';
    pop.textContent = '+15 apartado con cariño ♥';
    root.querySelector('.kc')?.appendChild(pop);
    window.setTimeout(() => pop.remove(), 700);
    nextCat = performance.now() + 3500 + Math.random() * 4000;
    input.focus();
  }

  const score = () => chars + lines * 20 + shooed * 15;
  const hud = () => {
    const left = Math.max(0, Math.ceil(DURATION - (performance.now() - startAt) / 1000));
    setHud(`⏱ ${left}s · ⌨ ${lines} líneas · ${score()} pts`);
  };

  function loop() {
    if (over) return;
    const now = performance.now();
    if (!catOn && now >= nextCat) catOnKeyboard();
    hud();
    if ((now - startAt) / 1000 >= DURATION) {
      over = true;
      window.clearInterval(pawTimer);
      input.disabled = true;
      end({
        score: score(),
        summary: `${lines} líneas escritas · ${shooed} gatos apartados con cariño · ${catSteps} teclas pisadas por patitas`,
        stats: { lines, shooed },
      });
    }
  }

  const onInput = () => checkLine();
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter' && catOn) { e.preventDefault(); e.stopPropagation(); shoo(); } };
  input.addEventListener('input', onInput);
  catBtn.addEventListener('click', shoo);
  // En captura, para que Enter no active otro botón mientras el gato está arriba.
  document.addEventListener('keydown', onKey, true);
  tick = window.setInterval(loop, 100);
  renderTarget();
  hud();
  input.focus();

  return () => {
    over = true;
    window.clearInterval(tick);
    window.clearInterval(pawTimer);
    document.removeEventListener('keydown', onKey, true);
  };
}
