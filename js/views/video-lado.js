// v3.42 «Video lado a lado»: dos videos a la vez (antes y después, o el jugador junto a un ejemplo).
// Se reproducen juntos, en cámara lenta o cuadro por cuadro, y se sincronizan en el momento clave
// (por ejemplo, el contacto con el balón). Videos del celular o videos de técnica de Remate. No sube nada.
import { h, ic, toast, fmtDate } from '../util.js';
import { state, getPlayer } from '../store.js';
import { SKILLS } from '../content/skills.js';
import { note, field, options } from './ui.js';
import { signedUrl } from './tecnica.js';

const FRAME = 1 / 30;
const skillName = (k) => SKILLS.find((s) => s.id === k)?.name || (k === 'otra' ? 'Otra' : 'Técnica');
const fmtT = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}.${String(Math.floor((t % 1) * 10))}`;

function slot(label, ctx, onReady) {
  const vid = h('video', { playsinline: '', muted: '', preload: 'metadata', class: 'vl-video', 'aria-label': `Video ${label}` });
  vid.muted = true; vid.setAttribute('webkit-playsinline', '');
  const info = h('span', { class: 'row-sub vl-info' }, 'Sin video');
  const time = h('span', { class: 'vl-time' }, '0:00.0');
  const markLbl = h('span', { class: 'row-sub' }, '');
  const s = { vid, mark: null, name: '' };
  const load = (src, name) => { vid.src = src; s.name = name; s.mark = null; markLbl.textContent = ''; info.textContent = name; vid.load(); };
  vid.addEventListener('loadedmetadata', () => { info.textContent = `${s.name} · ${fmtT(vid.duration || 0)}`; onReady(); });
  vid.addEventListener('timeupdate', () => { time.textContent = fmtT(vid.currentTime || 0); });
  const file = h('input', { type: 'file', accept: 'video/*', hidden: true });
  file.addEventListener('change', () => { const f = file.files?.[0]; if (f) load(URL.createObjectURL(f), f.name.replace(/\.[^.]+$/, '').slice(0, 30)); });
  const vids = (state.data.techVideos || []).filter((v) => ctx.role === 'coach' || v.player_id === ctx.me?.id);
  const pick = vids.length ? h('select', { 'aria-label': `Video de técnica para ${label}` }, options([['', 'Video de técnica…'], ...vids.map((v) => [v.id, `${ctx.role === 'coach' ? `${getPlayer(v.player_id)?.name?.split(' ')[0] || ''} · ` : ''}${skillName(v.skill)} · ${fmtDate(String(v.created_at).slice(0, 10), { day: 'numeric', month: 'short' })}`])], '')) : null;
  pick?.addEventListener('change', async () => {
    const v = vids.find((x) => x.id === pick.value); if (!v) return;
    info.textContent = 'Cargando…';
    try { const u = await signedUrl(v); if (!u) { info.textContent = 'Ese video ya no está disponible'; return; } load(u, `${getPlayer(v.player_id)?.name?.split(' ')[0] || ''} ${skillName(v.skill)}`.trim()); }
    catch { info.textContent = 'No se pudo abrir el video (¿sin internet?)'; }
  });
  const step = (d) => { vid.pause(); vid.currentTime = Math.max(0, Math.min(vid.duration || 0, vid.currentTime + d)); };
  s.el = h('section', { class: 'panel stack vl-slot' },
    h('div', { class: 'split' }, h('strong', {}, label), time),
    h('div', { class: 'vl-frame' }, vid),
    info,
    h('div', { class: 'cluster' },
      h('button', { class: 'btn sm', type: 'button', onclick: () => file.click() }, ic('video', 16), 'Del celular'), file, pick,
      h('button', { class: 'btn sm ghost', type: 'button', 'aria-label': `${label}: cuadro anterior`, onclick: () => step(-FRAME) }, ic('chevron-left', 16)),
      h('button', { class: 'btn sm ghost', type: 'button', 'aria-label': `${label}: cuadro siguiente`, onclick: () => step(FRAME) }, ic('chevron-right', 16)),
      h('button', { class: 'btn sm', type: 'button', onclick: () => { if (!vid.src) return toast('Primero abre un video'); s.mark = vid.currentTime; markLbl.textContent = `Momento clave: ${fmtT(s.mark)}`; toast(`${label}: momento clave en ${fmtT(s.mark)}`); } }, ic('flag', 16), 'Momento clave')),
    markLbl);
  return s;
}

export default function videoLado(ctx) {
  const A = slot('Video A', ctx, () => {}), B = slot('Video B', ctx, () => {});
  const both = [A, B], has = () => both.filter((s) => s.vid.src);
  let rate = 0.5;
  const playBtn = h('button', { class: 'btn primary', type: 'button' }, ic('play', 18), 'Reproducir los dos');
  const setPlaying = (on) => playBtn.replaceChildren(ic(on ? 'pause' : 'play', 18), on ? 'Pausar' : 'Reproducir los dos');
  playBtn.addEventListener('click', () => {
    const vs = has(); if (vs.length < 2) return toast('Abre los dos videos');
    const playing = vs.some((s) => !s.vid.paused);
    if (playing) { vs.forEach((s) => s.vid.pause()); setPlaying(false); return; }
    vs.forEach((s) => { s.vid.playbackRate = rate; s.vid.play().catch(() => {}); }); setPlaying(true);
  });
  both.forEach((s) => s.vid.addEventListener('ended', () => { if (both.every((x) => x.vid.paused)) setPlaying(false); }));
  const sync = () => {
    const vs = has(); if (vs.length < 2) return toast('Abre los dos videos');
    if (vs.some((s) => s.mark == null)) return toast('Marca el «Momento clave» en cada video (por ejemplo, el contacto con el balón)');
    const back = Math.min(1.5, ...vs.map((s) => s.mark));   // empieza un poco antes del momento clave
    vs.forEach((s) => { s.vid.pause(); s.vid.currentTime = Math.max(0, s.mark - back); });
    setPlaying(false); toast('Listos: los dos llegan al momento clave al mismo tiempo');
  };
  const stepBoth = (d) => has().forEach((s) => { s.vid.pause(); s.vid.currentTime = Math.max(0, Math.min(s.vid.duration || 0, s.vid.currentTime + d)); });
  const rates = h('div', { class: 'seg', role: 'group', 'aria-label': 'Velocidad' }, [[0.25, '×¼'], [0.5, '×½'], [1, 'Normal']].map(([r, t]) =>
    h('button', { type: 'button', 'aria-pressed': r === rate ? 'true' : 'false', onclick: (e) => { rate = r; [...e.currentTarget.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget ? 'true' : 'false')); has().forEach((s) => { s.vid.playbackRate = r; }); } }, t)));
  const el = h('div', { class: 'page' },
    h('p', { style: { margin: 0 } }, 'Dos videos juntos: antes y después, o el jugador junto a un ejemplo. Marca en cada uno el momento clave (por ejemplo, cuando toca el balón), toca «Sincronizar» y míralos juntos en cámara lenta.'),
    h('div', { class: 'vl-grid' }, A.el, B.el),
    h('section', { class: 'panel stack vl-ctl' },
      h('div', { class: 'cluster' }, playBtn,
        h('button', { class: 'btn', type: 'button', onclick: sync }, ic('flag', 18), 'Sincronizar'),
        h('button', { class: 'btn ghost', type: 'button', 'aria-label': 'Los dos: cuadro anterior', onclick: () => stepBoth(-FRAME) }, ic('chevron-left', 18)),
        h('button', { class: 'btn ghost', type: 'button', 'aria-label': 'Los dos: cuadro siguiente', onclick: () => stepBoth(FRAME) }, ic('chevron-right', 18))),
      field('Velocidad', rates)),
    note('Los videos de tu celular no se suben a ningún lado: se ven aquí y se olvidan al salir. Los videos de técnica son los que tus jugadores ya mandaron a Remate.'));
  return { title: 'Video lado a lado', back: ctx.role === 'coach' ? '#/mas' : '#/inicio', el };
}
