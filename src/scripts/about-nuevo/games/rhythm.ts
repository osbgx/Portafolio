import type { GameApi } from '../types';

/**
 * Ritmo: juego de 4 carriles sobre una melodía chiptune original (compuesta para este juego,
 * con aire de aventura RPG: re menor, onda cuadrada y bajo triangular, como las bandas sonoras
 * de 8 bits). Las notas del juego son las mismas notas de la melodía.
 * Teclas D F J K o flechas; en celular, tocando el carril. Unos 50 segundos.
 */
const W = 320;
const H = 360;
const HIT_Y = 318;
const SPEED = 190; // px por segundo
const EIGHTH = 0.25; // 120 BPM
const LEAD_IN = 2;
const PERFECT = 0.065;
const GOOD = 0.14;
const KEYS: Record<string, number> = { d: 0, f: 1, j: 2, k: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
const LANE_COLORS = ['#e86a6a', '#f0cb74', '#8ecf84', '#6ab0f0'];

const N: Record<string, number> = { D4: 62, F4: 65, G4: 67, A4: 69, Bb4: 70, C5: 72, 'C#5': 73, D5: 74, E5: 76, F5: 77, G5: 79, A5: 81, Bb5: 82 };
type Bar = [string, number][];
const A: Bar[] = [
  [['D4', 1], ['A4', 1], ['D5', 2], ['C5', 1], ['A4', 1], ['F4', 2]],
  [['G4', 2], ['A4', 1], ['Bb4', 1], ['A4', 2], ['F4', 2]],
  [['D4', 1], ['A4', 1], ['D5', 2], ['E5', 1], ['F5', 1], ['E5', 2]],
  [['D5', 3], ['C5', 1], ['A4', 4]],
  [['F5', 2], ['E5', 1], ['D5', 1], ['C5', 2], ['A4', 2]],
  [['Bb4', 2], ['C5', 1], ['D5', 1], ['C5', 2], ['G4', 2]],
  [['A4', 1], ['D5', 1], ['F5', 2], ['E5', 1], ['C#5', 1], ['E5', 2]],
  [['D5', 6], ['r', 2]],
];
const B: Bar[] = [
  [['F4', 1], ['A4', 1], ['C5', 1], ['F5', 1], ['E5', 2], ['C5', 2]],
  [['D5', 1], ['C5', 1], ['A4', 1], ['G4', 1], ['A4', 4]],
  [['Bb4', 1], ['D5', 1], ['F5', 1], ['Bb5', 1], ['A5', 2], ['F5', 2]],
  [['G5', 2], ['F5', 1], ['E5', 1], ['F5', 4]],
  [['D5', 1], ['F5', 1], ['A5', 2], ['G5', 1], ['F5', 1], ['E5', 2]],
  [['F5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['D5', 2], ['A4', 2]],
  [['Bb4', 2], ['A4', 1], ['G4', 1], ['A4', 2], ['C#5', 2]],
  [['D5', 4], ['r', 4]],
];
// Raíces del bajo por compás (MIDI, octava baja).
const BASS_A = [38, 43, 38, 45, 41, 43, 45, 38];
const BASS_B = [41, 38, 46, 48, 38, 38, 45, 38];
const SONG = [...A, ...B, ...A];
const BASS = [...BASS_A, ...BASS_B, ...BASS_A];

const freq = (m: number) => 440 * 2 ** ((m - 69) / 12);

type Note = { t: number; lane: number; hit: boolean; missed: boolean };

export function start(api: GameApi) {
  const { root, setHud, end, muted, reduceMotion } = api;
  root.innerHTML = `
    <div class="rh">
      <canvas class="rh-canvas" width="${W}" height="${H}" tabindex="0" aria-label="Juego de ritmo: tocá D F J K o las flechas cuando las notas llegan a la línea"></canvas>
      <p class="rr-help">D F J K o flechas · en celular, tocá el carril${muted ? ' · Tenés el sonido apagado: activalo para jugar con la música' : ''}</p>
    </div>`;
  const canvas = root.querySelector('canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.imageSmoothingEnabled = false;

  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const audio = new AC();
  const master = audio.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(audio.destination);
  const songStart = audio.currentTime + LEAD_IN;

  function tone(type: OscillatorType, f: number, at: number, dur: number, vol: number) {
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.012);
    g.gain.setValueAtTime(vol, at + Math.max(0.02, dur - 0.05));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(master);
    o.start(at);
    o.stop(at + dur + 0.02);
  }

  // Partitura → audio programado + notas del juego.
  const notes: Note[] = [];
  SONG.forEach((bar, bi) => {
    const barStart = songStart + bi * 8 * EIGHTH;
    for (let q = 0; q < 4; q++) {
      const bass = BASS[bi];
      tone('triangle', freq(q % 2 ? bass + 7 : bass), barStart + q * 2 * EIGHTH, EIGHTH * 1.8, 0.16);
    }
    let local = 0;
    bar.forEach(([name, len]) => {
      const t = barStart + local * EIGHTH;
      if (name !== 'r') {
        tone('square', freq(N[name]), t, len * EIGHTH * 0.92, 0.05);
        const lane = Math.min(3, Math.floor((((N[name] - 62) % 12) + 12) % 12 / 3));
        notes.push({ t, lane, hit: false, missed: false });
      }
      local += len;
    });
  });
  const songEnd = notes[notes.length - 1].t + 1.5;

  let perfect = 0, good = 0, miss = 0, combo = 0, maxCombo = 0, score = 0;
  let over = false;
  let raf = 0;
  const flashes = [0, 0, 0, 0];
  let judge: { text: string; color: string; until: number } | null = null;

  const laneW = W / 4;
  const hud = () => setHud(`🎵 combo ${combo} · máx ${maxCombo} · ${score} pts`);

  function press(lane: number) {
    if (over) return;
    const now = audio.currentTime;
    flashes[lane] = now + 0.12;
    let best: Note | null = null;
    let bestDt = Infinity;
    for (const n of notes) {
      if (n.hit || n.missed || n.lane !== lane) continue;
      const dt = Math.abs(n.t - now);
      if (dt < bestDt) { bestDt = dt; best = n; }
      if (n.t - now > GOOD) break;
    }
    if (!best || bestDt > GOOD) return;
    best.hit = true;
    combo += 1;
    maxCombo = Math.max(maxCombo, combo);
    if (bestDt <= PERFECT) { perfect += 1; score += 100 + Math.min(combo, 50) * 2; judge = { text: '¡PERFECTO!', color: '#f0cb74', until: now + 0.4 }; }
    else { good += 1; score += 50 + Math.min(combo, 50); judge = { text: 'BIEN', color: '#8ecf84', until: now + 0.4 }; }
    hud();
  }

  function draw() {
    if (over) return;
    const now = audio.currentTime;
    // Fondo y carriles
    ctx.fillStyle = '#100b16';
    ctx.fillRect(0, 0, W, H);
    for (let l = 0; l < 4; l++) {
      ctx.fillStyle = l % 2 ? '#171021' : '#140e1c';
      ctx.fillRect(l * laneW, 0, laneW, H);
      if (flashes[l] > now) { ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(l * laneW, 0, laneW, H); }
    }
    // Estrellitas de fondo (decorativas)
    if (!reduceMotion) {
      ctx.fillStyle = 'rgba(240,203,116,0.25)';
      for (let i = 0; i < 18; i++) ctx.fillRect((i * 53) % W, (i * 97 + now * 30) % H, 2, 2);
    }
    // Línea de golpe
    ctx.fillStyle = '#3c2918';
    ctx.fillRect(0, HIT_Y - 2, W, 4);
    for (let l = 0; l < 4; l++) {
      ctx.strokeStyle = LANE_COLORS[l];
      ctx.lineWidth = 2;
      ctx.strokeRect(l * laneW + 14, HIT_Y - 10, laneW - 28, 20);
      ctx.fillStyle = 'rgba(241,229,206,0.55)';
      ctx.font = '10px monospace';
      ctx.fillText('DFJK'[l], l * laneW + laneW / 2 - 3, H - 10);
    }
    // Notas
    for (const n of notes) {
      if (n.hit) continue;
      if (!n.missed && now - n.t > GOOD) {
        n.missed = true;
        miss += 1;
        combo = 0;
        judge = { text: 'MISS', color: '#ff8a7a', until: now + 0.4 };
        hud();
      }
      if (n.missed) continue;
      const y = HIT_Y - (n.t - now) * SPEED;
      if (y < -20) break;
      const x = n.lane * laneW + 16;
      ctx.fillStyle = LANE_COLORS[n.lane];
      ctx.fillRect(x, y - 7, laneW - 32, 14);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(x + 2, y - 5, laneW - 36, 3);
    }
    if (judge && judge.until > now) {
      ctx.fillStyle = judge.color;
      ctx.font = 'bold 16px monospace';
      const w = ctx.measureText(judge.text).width;
      ctx.fillText(judge.text, W / 2 - w / 2, HIT_Y - 60);
    }
    if (now < songStart) {
      ctx.fillStyle = '#f0cb74';
      ctx.font = 'bold 22px monospace';
      const c = String(Math.ceil(songStart - now));
      ctx.fillText(c, W / 2 - 6, H / 2);
    }
    if (now >= songEnd) {
      over = true;
      const total = notes.length;
      const acc = Math.round(((perfect + good * 0.5) / total) * 100);
      end({
        score,
        summary: `${perfect} perfectos · ${good} bien · ${miss} fallados · combo máximo ${maxCombo} · ${acc}% de precisión`,
        stats: { perfect, good, miss, maxCombo, accuracy: acc },
      });
      return;
    }
    raf = requestAnimationFrame(draw);
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.repeat) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k in KEYS) { e.preventDefault(); press(KEYS[k]); }
  };
  const onPointer = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    press(Math.max(0, Math.min(3, Math.floor(((e.clientX - r.left) / r.width) * 4))));
  };
  document.addEventListener('keydown', onKey);
  canvas.addEventListener('pointerdown', onPointer);
  canvas.focus();
  hud();
  raf = requestAnimationFrame(draw);

  return () => {
    over = true;
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', onKey);
    audio.close().catch(() => {});
  };
}
