// Datos de la app: estado en memoria + guardado local (demo) o nube con cola de envío (sin internet).
import { uid, newJoinCode, todayStr } from './util.js';
import { client, fetchAll, fetchRoster, isNetworkError, friendly, fetchChanged, fetchIds, fetchByIds } from './cloud.js';

export const TABLES = {
  groups: 'groups', players: 'players', sessions: 'sessions', attendance: 'attendance', ratings: 'ratings',
  exams: 'level_exams', claims: 'challenge_claims', notes: 'player_notes', customEx: 'custom_exercises',
  // fase 2: partidos y laboratorio
  matches: 'matches', matchLogs: 'match_logs', matchStats: 'match_stats', coachProfile: 'coach_profile', jumpTests: 'jump_tests',
  jumpSessions: 'jump_sessions', coachLogs: 'coach_logs', coachAssess: 'coach_assessments', decisions: 'decision_attempts',
  // fase 3: entrenamiento en casa y mejoras de la app
  homeLogs: 'home_logs', ideas: 'app_ideas',
  // fase 4: ayudantes, convocatoria, pruebas físicas y avisos
  staff: 'staff', rsvps: 'match_rsvps', playerTests: 'player_tests', notices: 'notices',
  // v3.3: torneos y su convocatoria
  tournaments: 'tournaments', tRsvps: 'tournament_rsvps',
  // v3.4: enlace del calendario del equipo
  calFeeds: 'calendar_feeds',
  // v3.6: sesiones de gym
  gymLogs: 'gym_logs',
  // v3.7: lista de asistencia con QR (solo el entrenador)
  checkins: 'session_checkins',
  // v3.9: esfuerzo de cada entreno (carga semanal) y videos de técnica
  sessionRpe: 'session_rpe', techVideos: 'tech_videos',
  // v3.11: Remate Fit (zona de adultos): perfil y registros de cada adulto
  fitProfiles: 'fit_profiles', fitLogs: 'fit_logs',
  // v3.23: lesiones y regreso por fases (solo entrenador y el propio jugador)
  injuries: 'injuries',
  // v3.26: tests para conocer al jugador y su retroalimentación al entrenador
  surveys: 'player_surveys',
};
export const KEYS = Object.keys(TABLES);
// Qué pide cada quien a la nube (lo demás ni lo intenta). El capitán además pide el registro de partidos.
const FETCH = {
  coach: KEYS,
  player: ['groups', 'players', 'sessions', 'attendance', 'ratings', 'exams', 'claims', 'customEx', 'matches', 'matchStats', 'homeLogs', 'rsvps', 'playerTests', 'notices', 'tournaments', 'tRsvps', 'calFeeds', 'gymLogs', 'sessionRpe', 'techVideos', 'fitProfiles', 'fitLogs', 'injuries', 'surveys'],
  assistant: ['staff', 'groups', 'sessions', 'attendance', 'customEx', 'matches', 'matchLogs', 'matchStats', 'rsvps', 'notices', 'tournaments', 'tRsvps', 'calFeeds', 'checkins'],
};
// Lo que solo ve el entrenador (el jugador ni lo pide) y lo que llegó con la fase 2 (puede faltar si aún no corren el SQL nuevo).
const COACH_ONLY = new Set(['notes', 'matchLogs', 'coachProfile', 'jumpTests', 'jumpSessions', 'coachLogs', 'coachAssess', 'decisions', 'ideas', 'checkins']);
const PHASE2 = new Set(['matches', 'matchLogs', 'matchStats', 'coachProfile', 'jumpTests', 'jumpSessions', 'coachLogs', 'coachAssess', 'decisions']);
const PHASE3 = new Set(['homeLogs', 'ideas']);
const PHASE4 = new Set(['staff', 'rsvps', 'playerTests', 'notices']);
const PHASE5 = new Set(['tournaments', 'tRsvps']);
const PHASE6 = new Set(['calFeeds']);
const PHASE7 = new Set(['gymLogs']);
const PHASE8 = new Set(['checkins']);
const PHASE9 = new Set(['sessionRpe', 'techVideos']);
const PHASE11 = new Set(['fitProfiles', 'fitLogs']);
const PHASE23 = new Set(['injuries']);
const PHASE26 = new Set(['surveys']);
const isMissingTable = (e) => ['PGRST205', 'PGRST202', '42P01', '42883'].includes(e?.code) || /could not find the (table|function)|schema cache|does not exist/i.test(e?.message || '');
const emptyData = () => ({ ...Object.fromEntries(KEYS.map((k) => [k, []])), roster: [] });   // roster: lista del equipo para ayudantes (sin códigos)

export const state = {
  ready: false, mode: null,          // 'demo' | 'cloud'
  role: null,                        // 'coach' | 'player' | 'assistant'
  user: null, email: '', me: null,   // me = fila del jugador cuando entra con código
  viewAs: null,                      // id de jugador que el entrenador está previsualizando
  self: false,                       // true si el entrenador entró a su propio perfil de jugador (no es solo vista previa)
  data: emptyData(), pending: 0, online: true, lastError: null,
  all: null,                         // v3.37: todos los datos; data es la vista del grupo activo (si hay varios grupos)
  lab: true,                         // false si la base de datos aún no tiene las tablas de la fase 2
  casa: true,                        // false si aún no tiene las de la fase 3 (en casa y mejoras)
  team: true,                        // false si aún no tiene las de la fase 4 (ayudantes, convocatoria, pruebas, avisos)
  torneos: true,                     // false si aún no corre el SQL de la v3.3 (torneos y prueba de 10 m)
  cal: true,                         // false si aún no corre el SQL de la v3.4 (calendario del equipo)
  equipos: true,                     // false si aún no corre el SQL de la v3.5 (equipos A y B, cuadro de eliminación)
  gym: true,                         // false si aún no corre el SQL de la v3.6 (Gym y jugadores en varios equipos)
  sql37: true,                       // false si aún no corre el SQL de la v3.7 (lista con QR y video en Remate)
  sql39: true,                       // false si aún no corre el SQL de la v3.9 (carga semanal, videos de técnica, dos celulares)
  sql311: true,                      // false si aún no corre el SQL de la v3.11 (fecha de nacimiento y Remate Fit)
  sql313: true,                      // false si aún no corre el SQL de la v3.13 (hora de los partidos y horarios de torneos)
  sql323: true,
  sql326: true,                      // false si aún no corre el SQL de la v3.26 (tests y retroalimentación)                      // false si aún no corre el SQL de la v3.23 (lesiones)
};

// ---------- almacenamiento seguro ----------
export const ls = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch { /* nada */ } },
  keys() { try { return Object.keys(localStorage); } catch { return []; } },
};
export const DEMO_KEY = 'remate.demo.v1';
export const MODE_KEY = 'remate.mode';
const cacheKey = () => `remate.cache.${state.user?.id}`;
const outKey = () => `remate.outbox.${state.user?.id}`;
let outbox = [];

const listeners = new Set();
export const onChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export function emit() { listeners.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } }); }

// ---------- valores por defecto ----------
const DEFAULTS = {
  groups: () => ({ name: 'Mi equipo', settings: {} }),
  players: () => ({ level: 1, position: 'sin_definir', active: true, join_code: newJoinCode(), branch: null, hand: null,
                    height_cm: null, jersey: null, consent_at: null, user_id: null, joined_at: null }),
  sessions: () => ({ status: 'planeada', plan: [], focus: [], notes: '', title: '', published: false, minutes: 90, start_time: null }),
  attendance: () => ({ note: '' }),
  ratings: () => ({ note: '', rated_at: todayStr() }),
  exams: () => ({ results: {}, note: '', taken_at: todayStr() }),
  claims: () => ({ status: 'solicitada', note: '', resolved_at: null, claimed_at: new Date().toISOString() }),
  notes: () => ({}),
  customEx: () => ({}),
  matches: () => ({ sets: [], status: 'en_juego', kind: 'amistoso', best_of: 3, venue: '', note: '', match_date: todayStr() }),
  matchLogs: () => ({ log: [] }),
  matchStats: () => ({ counts: {} }),
  coachProfile: () => ({ data: {} }),
  jumpTests: () => ({ attempts: [], note: '', test_date: todayStr() }),
  jumpSessions: () => ({ blocks: [], contacts: 0, note: '', session_date: todayStr() }),
  coachLogs: () => ({ worked: '', change: '', note: '', log_date: todayStr(), kind: 'entrenamiento' }),
  coachAssess: () => ({ scores: {}, goal: '', note: '', assessed_on: todayStr() }),
  decisions: () => ({}),
  homeLogs: () => ({ done_on: todayStr(), kind: 'rutina', note: '', minutes: null, feeling: null }),
  ideas: () => ({ body: '', area: 'otra', priority: 'media', status: 'idea', done_at: null }),
  staff: () => ({ active: true, user_id: null, joined_at: null, invite_code: newJoinCode() }),
  rsvps: () => ({ note: '', updated_at: new Date().toISOString() }),
  playerTests: () => ({ note: '', test_date: todayStr() }),
  notices: () => ({ body: '', url: '' }),
  tournaments: () => ({ venue: '', start_date: todayStr(), end_date: null, branch: 'X', roster: [], standings: [], place: null, result: '', note: '' }),
  tRsvps: () => ({ note: '', updated_at: new Date().toISOString() }),
  calFeeds: () => ({ active: true, token: randomToken() }),
  gymLogs: () => ({ done_on: todayStr(), day: '', goal: '', plan: {}, sets: [], minutes: null, rpe: null, pain: false, note: '' }),
  checkins: () => ({ session_id: null, secret: '', open_until: null, late_after: null }),
  sessionRpe: () => ({ rpe: null, minutes: null, note: '' }),
  techVideos: () => ({ path: '', skill: '', note: '', comments: [], size_bytes: 0, seconds: null, seen_at: null }),
  fitProfiles: () => ({ data: {}, share: false, updated_at: new Date().toISOString() }),
  fitLogs: () => ({ day: todayStr(), data: {} }),
  injuries: () => ({ zone: 'otra', kind: 'molestia', pain: null, started_on: todayStr(), status: 'activa', stage: 0, note: '', coach_note: '', reported_by: 'entrenador', seen_at: null, ended_on: null, updated_at: new Date().toISOString(), created_at: new Date().toISOString() }),
  surveys: () => ({ kind: 'mente', session_id: null, period: '', answers: {}, comment: '' }),
};
// Enlace secreto del calendario: 64 caracteres al azar.
export function randomToken() { const b = new Uint8Array(32); crypto.getRandomValues(b); return [...b].map((x) => x.toString(16).padStart(2, '0')).join(''); }
const NO_CREATED_AT = new Set(['claims', 'coachProfile']);   // esas tablas no tienen la columna created_at

// ---------- operaciones ----------
const find = (key, id) => state.data[key].find((r) => r.id === id);
function ownerId() { return state.role === 'player' ? (state.me?.owner_id || state.user?.id) : state.role === 'assistant' ? (group()?.owner_id || state.user?.id) : state.user?.id; }   // v3.41: lo que crea el ayudante es del entrenador

export function add(key, row) {
  const full = { id: uid(), owner_id: ownerId(), ...DEFAULTS[key](), ...row };
  if (!NO_CREATED_AT.has(key)) full.created_at = full.created_at || new Date().toISOString();
  allData()[key].push(full); if (scoped()) rescope();
  persist({ op: 'add', key, row: structuredClone(full) });
  emit();
  return full;
}
// v3.9: guarda en memoria algo que la nube ya tiene (no lo vuelve a mandar).
export function applyRemote(key, row, match = (r) => r.id === row.id) {
  const arr = allData()[key], i = arr.findIndex(match);
  if (i >= 0) arr[i] = { ...arr[i], ...row }; else arr.push(row);
  if (scoped()) rescope();
  saveCache(); emit();
}
export function patch(key, id, changes) {
  const r = find(key, id) || allData()[key].find((x) => x.id === id); if (!r) return null;
  Object.assign(r, changes);
  if (scoped() && ('group_id' in changes)) rescope();
  persist({ op: 'patch', key, id, changes: structuredClone(changes) });
  emit();
  return r;
}
export function remove(key, id) {
  const d = allData();
  d[key] = d[key].filter((r) => r.id !== id);
  if (key === 'players') for (const k of ['attendance', 'ratings', 'exams', 'claims', 'notes', 'matchStats', 'homeLogs', 'rsvps', 'playerTests', 'tRsvps', 'gymLogs', 'sessionRpe', 'techVideos', 'fitProfiles', 'fitLogs']) d[k] = d[k].filter((r) => r.player_id !== id);
  if (key === 'groups') {   // v3.37: al borrar un grupo, todo lo suyo (la nube lo borra en cascada)
    const gone = (k) => { const ids = new Set(d[k].filter((r) => r.group_id === id).map((r) => r.id)); d[k] = d[k].filter((r) => r.group_id !== id); return ids; };
    const p = gone('players'), se = gone('sessions'), m = gone('matches'), t = gone('tournaments'); ['staff', 'notices', 'calFeeds'].forEach(gone);
    for (const k of Object.keys(d)) if (Array.isArray(d[k]) && k !== 'groups') d[k] = d[k].filter((r) => !(r.player_id && p.has(r.player_id)) && !(r.session_id && se.has(r.session_id)) && !(r.match_id && m.has(r.match_id)) && !(r.tournament_id && t.has(r.tournament_id)));
  }
  if (key === 'tournaments') { d.tRsvps = d.tRsvps.filter((r) => r.tournament_id !== id); d.matches.forEach((m) => { if (m.tournament_id === id) m.tournament_id = null; }); }
  if (key === 'sessions') { d.attendance = d.attendance.filter((r) => r.session_id !== id); d.sessionRpe = d.sessionRpe.filter((r) => r.session_id !== id); d.coachLogs.forEach((r) => { if (r.session_id === id) r.session_id = null; }); }
  if (key === 'matches') { for (const k of ['matchLogs', 'matchStats', 'rsvps']) d[k] = d[k].filter((r) => r.match_id !== id); d.coachLogs.forEach((r) => { if (r.match_id === id) r.match_id = null; }); }
  if (scoped()) rescope(); else state.data = d;
  persist({ op: 'remove', key, id });
  emit();
}

// Datos frescos de la nube para unas filas, sin pasar por la cola de envío
// (por ejemplo, la lista de un entrenamiento mientras los jugadores escanean el QR).
export function replaceRows(key, pred, rows) {
  const d = allData(); d[key] = [...d[key].filter((r) => !pred(r)), ...rows];
  if (scoped()) rescope(); else state.data = d;
  if (state.mode === 'cloud') saveCache();
  emit();
}

// ---------- atajos del dominio ----------
export function setAttendance(sessionId, playerId, status) {
  const ex = state.data.attendance.find((a) => a.session_id === sessionId && a.player_id === playerId);
  if (!status) { if (ex) remove('attendance', ex.id); return; }
  if (ex) { if (ex.status !== status) patch('attendance', ex.id, { status }); }
  else add('attendance', { session_id: sessionId, player_id: playerId, status });
}
export const rate = (playerId, skill, score, note = '') => add('ratings', { player_id: playerId, skill, score, note });
export const resolveClaim = (id, ok) => patch('claims', id, { status: ok ? 'aprobada' : 'rechazada', resolved_at: new Date().toISOString() });
export function recordExam(playerId, level, passed, results, note = '') {
  const e = add('exams', { player_id: playerId, level, passed, results, note });
  if (passed) patch('players', playerId, { level });
  return e;
}

// ---------- accesos de lectura ----------
// ---------- v3.37: varios grupos (por ejemplo CETAC y una telesecundaria) ----------
// La base de datos ya permite varios grupos por entrenador. state.all guarda todo y state.data es la vista del grupo activo:
// sus jugadores, entrenos, partidos, torneos y todo lo que cuelga de ellos. Con un solo grupo, data y all son lo mismo.
export function allData() { return state.all || state.data; }
const activeKey = () => `remate.grupo.${state.user?.id || 'demo'}`;
export const groupsAll = () => [...(allData().groups || [])].sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
export const scoped = () => state.role === 'coach' && groupsAll().length > 1;
export function activeGroupId() { const gs = groupsAll(), id = ls.get(activeKey()); return (gs.find((g) => g.id === id) || gs[0])?.id || null; }
export function rescope() {
  const all = allData();
  if (!scoped()) { state.data = all; return; }
  const gid = activeGroupId(), v = { ...all };
  const byGroup = (r) => !('group_id' in r) || r.group_id == null || r.group_id === gid;
  for (const k of ['players', 'sessions', 'matches', 'tournaments', 'staff', 'notices', 'calFeeds']) v[k] = (all[k] || []).filter(byGroup);
  const pids = new Set(v.players.map((r) => r.id)), sids = new Set(v.sessions.map((r) => r.id)), mids = new Set(v.matches.map((r) => r.id)), tids = new Set(v.tournaments.map((r) => r.id));
  for (const k of Object.keys(all)) {
    if (['groups', 'players', 'sessions', 'matches', 'tournaments', 'staff', 'notices', 'calFeeds', 'roster'].includes(k) || !Array.isArray(all[k])) continue;
    v[k] = all[k].filter((r) => byGroup(r) && (!r.player_id || pids.has(r.player_id)) && (!r.session_id || sids.has(r.session_id)) && (!r.match_id || mids.has(r.match_id)) && (!r.tournament_id || tids.has(r.tournament_id)));
  }
  state.data = v;
}
function setAll(data) { state.all = data; rescope(); }
export function setActiveGroup(id) { ls.set(activeKey(), id); rescope(); emit(); }
export function createGroup(name, copy = true) {
  const cur = group(), st = settings();
  const base = copy ? { days: st.days, start: st.start, minutes: st.minutes, late_per_absence: st.late_per_absence } : {};
  const g = add('groups', { name: name.trim().slice(0, 60), settings: base });
  setActiveGroup(g.id); return g;
}
export const group = () => { const gs = allData().groups || []; const id = activeGroupId(); return gs.find((g) => g.id === id) || gs[0] || null; };
export function settings() {
  return { days: [2, 4], start: '17:00', minutes: 90, late_per_absence: 3, season: '', ...(group()?.settings || {}) };
}
export const saveSettings = (changes) => { const g = group(); if (g) patch('groups', g.id, { settings: { ...settings(), ...changes } }); };
const byName = (a, b) => a.name.localeCompare(b.name, 'es');
// El entrenador ve su tabla de jugadores; un ayudante (asistente o capitán) ve la lista del equipo sin códigos.
export const isStaff = () => state.role === 'assistant' || (state.role === 'player' && !!state.me?.captain && !state.viewAs);
export const players = () => (state.role === 'coach' ? state.data.players : state.data.roster).filter((p) => p.active !== false).sort(byName);
export const getPlayer = (id) => find('players', id);
// v3.20: convocados. settings().apart = jugadores que entrenan contigo aparte (no van a los entrenos del equipo:
// no se convocan solos, no se les pone falta y no cuentan en las faltas ni en el promedio del grupo).
// settings().conv = { [id del entreno]: [ids] }: a quiénes convocaste a ese entreno (sin entrada = todos menos los de aparte).
// Todo va en los ajustes del grupo, que ya existen: no hace falta SQL.
export const apartIds = () => new Set(Array.isArray(settings().apart) ? settings().apart : []);
export const isApart = (p) => !!p && apartIds().has(p.id);
export const teamPlayers = () => players().filter((p) => !isApart(p));
export const hasConv = (s) => !!s && Array.isArray(settings().conv?.[s.id]);
export function convocados(s) {
  const c = s ? settings().conv?.[s.id] : null;
  return Array.isArray(c) ? players().filter((p) => c.includes(p.id)) : teamPlayers();
}
export const isConvocado = (s, p) => convocados(s).some((x) => x.id === p?.id);
export function saveConv(s, ids) {
  const keep = new Set((state.data.sessions || []).filter((x) => x.session_date >= addDaysISO(-90)).map((x) => x.id));
  const conv = Object.fromEntries(Object.entries(settings().conv || {}).filter(([id]) => keep.has(id) && id !== s.id));
  if (Array.isArray(ids)) conv[s.id] = [...new Set(ids)];
  saveSettings({ conv });
}
export function setApart(pid, on) {
  const a = apartIds(); if (on) a.add(pid); else a.delete(pid);
  saveSettings({ apart: [...a] });
}
const addDaysISO = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// Perfil de jugador del propio entrenador (por si juega con ellos, por ejemplo en un equipo mixto).
export const myPlayerId = () => (state.role === 'coach' ? settings().me_player || null : null);
export const myPlayer = () => { const id = myPlayerId(); return id ? getPlayer(id) : null; };
export const isMine = (p) => !!p && state.role === 'coach' && p.id === myPlayerId();
export const playerById = (id) => find('players', id) || state.data.roster.find((p) => p.id === id) || null;
export const getSession = (id) => find('sessions', id);
export const sessions = () => [...state.data.sessions].sort((a, b) => `${a.session_date}${a.start_time || ''}`.localeCompare(`${b.session_date}${b.start_time || ''}`));
export const pendingClaims = () => state.data.claims.filter((c) => c.status === 'solicitada');

// ---------- fase 2: laboratorio y partidos ----------
// En la nube, las pantallas nuevas solo guardan si ya corriste el SQL actualizado.
export const labReady = () => state.mode !== 'cloud' || state.lab;
export const casaReady = () => state.mode !== 'cloud' || state.casa;
export const teamReady = () => state.mode !== 'cloud' || state.team;
export const torneosReady = () => state.mode !== 'cloud' || state.torneos;
export const calReady = () => state.mode === 'cloud' && state.cal;   // la suscripción solo existe en la nube
export const equiposReady = () => state.mode !== 'cloud' || state.equipos;
// v3.6: Gym y jugadores en varios equipos llegan con el mismo SQL.
export const gymReady = () => state.mode !== 'cloud' || state.gym;
// v3.7: lista con QR y método «Video en Remate» del laboratorio (el mismo bloque de SQL).
export const sql37Ready = () => state.mode !== 'cloud' || state.sql37;
export const sql39Ready = () => state.mode !== 'cloud' || state.sql39;
export const sql311Ready = () => state.mode !== 'cloud' || state.sql311;
// v3.46.1: lo que cabe en el perfil de Remate Fit (la nube lo mide como texto de jsonb, con un espacio después de «:» y «,»).
export const fitMax = () => (state.mode !== 'cloud' ? 32000 : state.fitMax || 8000);
export function jsonBytes(o) {
  const s = JSON.stringify(o) || '';
  return new TextEncoder().encode(s).length + (s.match(/[:,]/g) || []).length;
}
export const sql313Ready = () => state.mode !== 'cloud' || state.sql313;
export const sql323Ready = () => state.mode !== 'cloud' || state.sql323;
export const sql326Ready = () => state.mode !== 'cloud' || state.sql326;
// ---------- equipos del grupo (v3.5): settings.teams = [{ id, name, branch }] ----------
export const teams = () => (settings().teams || []).filter((t) => t && t.id && t.name);
export const multiTeam = () => equiposReady() && teams().length > 1;
export const teamName = (id) => teams().find((t) => t.id === id)?.name || teams()[0]?.name || group()?.name || 'Mi equipo';
export const teamOf = (row) => (multiTeam() ? (teams().some((t) => t.id === row?.team) ? row.team : teams()[0].id) : '');
// v3.6: un jugador tiene su equipo principal (team) y puede jugar también en otros (teams).
export const teamsOf = (p) => {
  if (!multiTeam()) return [];
  const main = teamOf(p), ids = new Set(teams().map((t) => t.id));
  return [main, ...(Array.isArray(p?.teams) ? p.teams : []).filter((id, i, a) => ids.has(id) && id !== main && a.indexOf(id) === i)];
};
export const inTeam = (p, id) => !id || !multiTeam() || teamsOf(p).includes(id);
export const profileRow = () => state.data.coachProfile[0] || null;
export const profile = () => profileRow()?.data || {};
export function saveProfile(changes) {
  const r = profileRow(), data = { ...(r?.data || {}), ...changes };
  if (r) return patch('coachProfile', r.id, { data, updated_at: new Date().toISOString() });
  return add('coachProfile', { data });
}

// ---------- guardado ----------
let demoTimer;
function saveDemo() { ls.set(DEMO_KEY, JSON.stringify({ v: 1, data: allData() })); }
function scheduleDemoSave() { clearTimeout(demoTimer); demoTimer = setTimeout(saveDemo, 250); }
addEventListener('pagehide', () => { if (state.mode === 'demo') saveDemo(); });

function saveCache() { if (state.user) ls.set(cacheKey(), JSON.stringify(allData())); }
function saveOutbox() { ls.set(outKey(), JSON.stringify(outbox)); state.pending = outbox.length; }

function persist(op) {
  if (state.mode === 'demo') { scheduleDemoSave(); return; }
  // Varios cambios a la misma fila se juntan en uno (captura en vivo, minutos que se ajustan...).
  // Se busca hacia atrás saltando solo cambios a otras filas; si en medio hay un alta o un borrado, no se junta.
  let merged = false;
  if (op.op === 'patch') {
    const stop = flushing ? 1 : 0;                       // el primero de la cola puede estar enviándose
    for (let i = outbox.length - 1; i >= stop; i--) {
      const q = outbox[i];
      const same = q.key === op.key && (q.op === 'add' ? q.row.id === op.id : q.id === op.id);
      if (same) {
        if (q.op === 'patch') { Object.assign(q.changes, op.changes); merged = true; }
        else if (q.op === 'add') { Object.assign(q.row, op.changes); merged = true; }
        break;
      }
      if (q.op !== 'patch') break;
    }
  }
  if (!merged) outbox.push(op);
  saveOutbox(); saveCache();
  flush();
}

// ---------- sincronización con la nube ----------
async function applyOp(op) {
  const c = await client();
  const t = TABLES[op.key];
  if (op.op === 'add') {
    let { error } = await c.from(t).insert(op.row);
    if (error?.code === '23505') {
      const info = `${error.message} ${error.details || ''}`;
      if (/_pkey|\(id\)=/.test(info)) error = null;                                       // ya estaba guardado
      else if (op.key === 'players' && /join_code/.test(info)) {                          // código repetido: otro
        op.row.join_code = newJoinCode();
        const local = find('players', op.row.id); if (local) local.join_code = op.row.join_code;
        ({ error } = await c.from(t).insert(op.row));
      } else if (op.key === 'attendance') {                                               // ya había asistencia de ese día
        ({ error } = await c.from(t).update({ status: op.row.status, note: op.row.note })
          .eq('session_id', op.row.session_id).eq('player_id', op.row.player_id));
      } else if (op.key === 'matchStats') {                                               // ya había estadística de ese jugador y partido
        ({ error } = await c.from(t).update({ counts: op.row.counts }).eq('match_id', op.row.match_id).eq('player_id', op.row.player_id));
      } else if (op.key === 'rsvps') {                                                    // ya había respuesta de ese jugador
        ({ error } = await c.from(t).update({ status: op.row.status, note: op.row.note, updated_at: op.row.updated_at }).eq('match_id', op.row.match_id).eq('player_id', op.row.player_id));
      } else if (op.key === 'tRsvps') {                                                   // ya había respuesta de ese jugador al torneo
        ({ error } = await c.from(t).update({ status: op.row.status, note: op.row.note, updated_at: op.row.updated_at }).eq('tournament_id', op.row.tournament_id).eq('player_id', op.row.player_id));
      } else if (op.key === 'fitProfiles') {                                              // v3.11: ya tenía perfil Fit (otro celular)
        ({ error } = await c.from(t).update({ data: op.row.data, share: op.row.share }).eq('player_id', op.row.player_id));
      } else if (op.key === 'coachProfile') {                                             // ya existía tu perfil (otro celular)
        ({ error } = await c.from(t).update({ data: op.row.data }).eq('owner_id', op.row.owner_id));
      }
    }
    return error;
  }
  if (op.op === 'patch') return (await c.from(t).update(op.changes).eq('id', op.id)).error;
  if (op.op === 'remove') return (await c.from(t).delete().eq('id', op.id)).error;
  return null;
}

let flushing = false;
export async function flush() {
  if (state.mode !== 'cloud' || flushing) return;
  flushing = true;
  let dropped = false;
  try {
    while (outbox.length) {
      let err;
      try { err = await applyOp(outbox[0]); } catch (e) { err = e; }
      if (!err) { outbox.shift(); saveOutbox(); state.online = true; continue; }
      if (isNetworkError(err)) { state.online = false; break; }
      if (err.status === 401 || /jwt/i.test(err.message || '')) { state.lastError = 'Tu sesión caducó. Vuelve a entrar.'; break; }
      console.warn('Cambio rechazado por el servidor', outbox[0], err);
      state.lastError = friendly(err); outbox.shift(); saveOutbox(); dropped = true;
    }
  } finally { flushing = false; state.pending = outbox.length; emit(); }
  if (dropped) refresh();
}

export async function refresh() {
  if (state.mode !== 'cloud') return false;
  await flush();
  if (outbox.length) return false;                      // no pisar cambios que aún no se envían
  try {
    let missing = false, missing3 = false, missing4 = false, missing5 = false, missing6 = false, missing7 = false, missing9 = false, missing39 = false, missing311 = false, missing323 = false, missing326 = false;
    // v3.48: carga rápida (con el SQL de la 3.48). Si ya tengo la tabla guardada, pido solo lo que cambió desde su
    // updated_at más reciente, más la lista de ids (lo que ya no está se quita; lo que apareció se pide por id).
    // Una vez al día, o ante cualquier error, se descarga todo como antes.
    if (state.sync348 == null) { try { const c = await client(); const { data, error } = await c.rpc('remate_sync_version'); state.sync348 = !error && Number(data) >= 348; } catch { state.sync348 = false; } }
    const fullKey = `remate.fullsync.${state.user?.id}`;
    const fullDue = !state.sync348 || Date.now() - Number(ls.get(fullKey) || 0) > 864e5 || state.forceFull;
    const quick = async (k) => {
      const prev = state.data[k];
      if (fullDue || !Array.isArray(prev) || !prev.length || prev.some((r) => !r?.id)) return null;
      const stamps = prev.map((r) => r.updated_at).filter(Boolean);
      if (stamps.length < prev.length * 0.5) return null;                       // la caché es de antes del SQL
      const since = stamps.reduce((a, b) => (a > b ? a : b));
      const [changed, ids] = await Promise.all([fetchChanged(TABLES[k], since), fetchIds(TABLES[k])]);
      const map = new Map(prev.filter((r) => r.id).map((r) => [r.id, r]));
      for (const r of changed) map.set(r.id, r);
      const missing = ids.filter((id) => !map.has(id));
      if (missing.length) for (const r of await fetchByIds(TABLES[k], missing)) map.set(r.id, r);
      const keep = new Set(ids);
      return [...map.values()].filter((r) => keep.has(r.id));
    };
    let quickUsed = 0;
    const get = async (k) => {
      try { const q = await quick(k); if (q) { quickUsed++; return q; } } catch { /* si falla, todo completo */ }
      try { return await fetchAll(TABLES[k]); }
      catch (e) {
        if (PHASE2.has(k) && isMissingTable(e)) { missing = true; return []; }
        if (PHASE3.has(k) && isMissingTable(e)) { missing3 = true; return []; }
        if (PHASE4.has(k) && isMissingTable(e)) { missing4 = true; return []; }
        if (PHASE5.has(k) && isMissingTable(e)) { missing5 = true; return []; }
        if (PHASE6.has(k) && isMissingTable(e)) { missing6 = true; return []; }
        if (PHASE7.has(k) && isMissingTable(e)) { missing7 = true; return []; }
        if (PHASE8.has(k) && isMissingTable(e)) { missing9 = true; return []; }
        if (PHASE9.has(k) && isMissingTable(e)) { missing39 = true; return []; }
        if (PHASE11.has(k) && isMissingTable(e)) { missing311 = true; return []; }
        if (PHASE23.has(k) && isMissingTable(e)) { missing323 = true; return []; }
        if (PHASE26.has(k) && isMissingTable(e)) { missing326 = true; return []; }
        throw e;
      }
    };
    const keys = FETCH[state.role] || FETCH.player;
    const res = await Promise.all(keys.map(get));
    const next = emptyData(); keys.forEach((k, i) => { next[k] = res[i]; });
    if (state.role === 'player') state.me = next.players.find((p) => p.user_id === state.user.id) || next.players[0] || null;
    // Ayudantes: la lista del equipo (sin códigos) y, si es capitán, el registro de los partidos.
    if (state.role === 'assistant' || (state.role === 'player' && state.me?.captain)) {
      if (state.role === 'player') { next.matchLogs = await get('matchLogs'); next.checkins = await get('checkins'); }   // v3.8: el capitán puede abrir la lista con QR
      try { next.roster = await fetchRoster(); } catch (e) { if (!isMissingTable(e) && !/staff_roster/.test(e?.message || '')) throw e; next.roster = []; missing4 = true; }
    }
    // v3.5: las columnas nuevas no se ven como tabla faltante; se prueba una vez si existen.
    let missing8 = false;
    if (!missing) { try { const c = await client(); const { error } = await c.from('matches').select('team').limit(1); if (error && (error.code === '42703' || /column|team/i.test(error.message || ''))) missing8 = true; } catch (e) { if (!isNetworkError(e)) missing8 = true; } }
    // v3.13: hora de los partidos (y horarios de torneos, en el mismo bloque de SQL).
    let missing313 = false;
    if (!missing) { try { const c = await client(); const { error } = await c.from('matches').select('start_time').limit(1); if (error && (error.code === '42703' || /column|start_time/i.test(error.message || ''))) missing313 = true; } catch (e) { if (!isNetworkError(e)) missing313 = true; } }
    if (fullDue && state.sync348) ls.set(fullKey, String(Date.now()));
    state.forceFull = false; state.lastSync = { at: Date.now(), quick: quickUsed, full: keys.length - quickUsed };   // v3.48: para «Estado de la app»
    setAll(next); state.online = true; state.lab = !missing; state.equipos = !missing8; state.casa = !missing3; state.team = !missing4; state.torneos = !missing5; state.cal = !missing6; state.gym = !missing7; if (state.role !== 'player') state.sql37 = !missing9; state.sql39 = !missing39; state.sql311 = !missing311; state.sql313 = !missing313; state.sql323 = !missing323; state.sql326 = !missing326; state.syncedAt = new Date().toISOString(); try { ls.set(`remate.synced.${state.user?.id}`, state.syncedAt); } catch { /* */ }
    saveCache(); emit();
    // v3.46.1: espacio del perfil de Remate Fit (8,000 bytes; 32,000 con el SQL de la 3.46.1). Una vez por sesión.
    if (state.fitMax == null) { try { const c = await client(); const { data, error } = await c.rpc('fit_profile_max'); state.fitMax = !error && Number(data) > 0 ? Number(data) : 8000; } catch { state.fitMax = 8000; } }
    return true;
  } catch (e) {
    if (isNetworkError(e)) state.online = false; else state.lastError = friendly(e);
    emit(); return false;
  }
}
addEventListener('online', () => { if (state.mode === 'cloud') refresh(); });
addEventListener('offline', () => { state.online = false; emit(); });

// ---------- arranque de cada modo (los usa auth.js) ----------
export function beginDemo(seedFn) {
  state.mode = 'demo'; state.role = 'coach'; state.user = { id: 'demo' }; state.email = '';
  const raw = ls.get(DEMO_KEY);
  let data = null;
  try { data = raw ? JSON.parse(raw).data : null; } catch { data = null; }
  setAll({ ...emptyData(), ...(data || seedFn()) });
  ls.set(MODE_KEY, 'demo');
  if (!data) saveDemo();
  state.ready = true; emit();
}
export function resetDemo(seedFn) { setAll({ ...emptyData(), ...seedFn() }); saveDemo(); emit(); }

export function beginCloud({ user, role }) {
  state.mode = 'cloud'; state.role = role; state.user = user; state.email = user.email || '';
  try { outbox = JSON.parse(ls.get(outKey()) || '[]'); } catch { outbox = []; }
  state.pending = outbox.length;
  try { const c = JSON.parse(ls.get(cacheKey()) || 'null'); if (c) setAll({ ...emptyData(), ...c }); } catch { /* sin caché */ }
  state.syncedAt = ls.get(`remate.synced.${user.id}`) || null;
  // v3.8: con varios celulares, la fila del jugador guarda solo el último; los demás también la ven (es la única que ven).
  if (role === 'player') state.me = state.data.players.find((p) => p.user_id === user.id) || state.data.players[0] || null;
  state.ready = true; emit();
}
export function clearLocal() {
  for (const k of ls.keys()) if (k.startsWith('remate.cache.') || k.startsWith('remate.outbox.')) ls.del(k);
  ls.del(MODE_KEY);
  outbox = [];
  Object.assign(state, { ready: false, mode: null, role: null, user: null, email: '', me: null, viewAs: null, self: false, data: emptyData(), all: null, pending: 0, lastError: null, lab: true, casa: true, team: true, torneos: true, cal: true, equipos: true, gym: true, sql37: true, sql39: true, sql311: true, sql313: true, sql323: true, sql326: true, syncedAt: null });
}
export const pendingCount = () => outbox.length;

// ---------- respaldo ----------
export const exportBackup = () => JSON.stringify({ app: 'remate', version: 1, exported_at: new Date().toISOString(), mode: state.mode, data: allData() }, null, 1);
export function importBackup(text) {
  const j = JSON.parse(text);
  if (j?.app !== 'remate' || !j.data) throw new Error('Este archivo no es un respaldo de Remate.');
  if (state.mode !== 'demo') throw new Error('Restaurar solo está disponible en modo demo.');
  setAll({ ...emptyData(), ...j.data }); saveDemo(); emit();
}
