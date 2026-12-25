import { createGame, VIEW, L, R, STEP, GRACE } from './engine.js';
const $ = id => document.getElementById(id);
const ART = '/preview/assets/games/coin-merge/t';
const KEY = { best: 'moneydrop.best.v1', tier: 'moneydrop.bestTier.v1', dex: 'moneydrop.dex.v1', lang: 'moneydrop.lang.v1', sound: 'moneydrop.sound.v1' };
const load = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const emit = (n, detail) => dispatchEvent(new CustomEvent('moneydrop:' + n, { detail }));
const NAMES = { kr: ['10원 동전', '50원 동전', '100원 동전', '500원 동전', '1,000원 복주머니', '5,000원 복주머니', '10,000원 복주머니', '50,000원 복주머니', '금두꺼비', '옥패', '기와집'],
  en: ['₩10 coin', '₩50 coin', '₩100 coin', '₩500 coin', '₩1,000 pouch', '₩5,000 pouch', '₩10,000 pouch', '₩50,000 pouch', 'Golden toad', 'Jade medal', 'Tiled house'] };
const LABEL = ['10', '50', '100', '500', '1천', '5천', '1만', '5만'], SHORT = { kr: ['10', '50', '100', '500', '1천', '5천', '1만', '5만', '금', '옥', '집'], en: ['10', '50', '100', '500', '1K', '5K', '10K', '50K', 'Gold', 'Jade', 'Home'] }, LABEL_EN = ['10', '50', '100', '500', '1K', '5K', '10K', '50K'];
const T = {
  kr: { back: '마을로', title: '엽전 합치기', score: '점수', best: '최고', next: '다음', order: '합치는 순서', start: '게임 시작', pause: '잠시 멈춤', go: '이어서 하기', again: '다시 하기', fresh: '처음부터 다시', village: '마을로 돌아가기', close: '닫기',
    how: ['좌우로 움직여 자리를 정하고, 손을 떼면 동전이 떨어집니다.', '같은 것끼리 닿으면 한 단계 큰 돈으로 합쳐집니다.', '붉은 선 위에 2.5초 넘게 쌓이면 끝납니다.'], keys: '키보드에서는 방향키로 옮기고 스페이스 바로 떨어뜨립니다. P 키를 누르면 멈춥니다.', howT: '이용 방법', combo: '연속', rec: '새 최고 기록', end: '이번 판이 끝났습니다', got: n => `가장 크게 키운 것: ${n}`, lang: 'English', sound: '소리', help: '이용 방법' },
  en: { back: 'Village', title: 'Coin Merge', score: 'Score', best: 'Best', next: 'Next', order: 'Merge order', start: 'Start game', pause: 'Paused', go: 'Resume', again: 'Play again', fresh: 'Restart', village: 'Back to village', close: 'Close',
    how: ['Move left or right to aim, then release to drop.', 'Two matching pieces merge into the next one.', 'The game ends when the pile stays above the red line for 2.5 seconds.'], keys: 'On a keyboard, use the arrow keys to aim, Space to drop and P to pause.', howT: 'How to play', combo: 'Combo', rec: 'New best score', end: 'Game finished', got: n => `Your biggest piece: ${n}`, lang: '한국어', sound: 'Sound', help: 'How to play' } };
let lang = load(KEY.lang, 'kr') === 'en' ? 'en' : 'kr', best = +load(KEY.best, 0) || 0, sound = load(KEY.sound, true) !== false, dex = load(KEY.dex, []);
if (!Array.isArray(dex)) dex = [];
const t = () => T[lang], fmt = n => Math.round(n).toLocaleString('ko-KR');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* 소리: 원본의 음높이를 그대로 쓴다 */
let ac, master;
function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); } if (ac.state === 'suspended') ac.resume().catch(() => {}); return ac; }
function tone(freq, to, dur, gain, delay = 0, type = 'sine') { if (!sound || !audio()) return; const s = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(freq, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + dur); g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(gain, s + .006); g.gain.exponentialRampToValueAtTime(.0001, s + dur); o.connect(g).connect(master); o.start(s); o.stop(s + dur + .05); }
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

/* 상태 */
let mode = 'ready', game, fx = [], shake = 0, record = false;
function event(name, d) {
  if (name === 'drop') tone(150 + d * 12, (150 + d * 12) * .55, .13, .2);
  if (name === 'next') sync();
  if (name === 'merge') {
    const { m, pts, combo } = d, f = 261.63 * 2 ** (PENTA[m.tier] / 12);
    tone(f, 0, .3, .17, 0, 'triangle'); tone(f * 1.5, 0, .26, .1, .05); if (combo > 1) tone(f * 2, 0, .2, .09, .1);
    fx.push({ k: 'ring', x: m.x, y: m.y, r: m.r, t: 0, life: .42 }, { k: 'text', x: m.x, y: m.y - m.r * .7, t: 0, life: 1.05, s: '+' + fmt(pts) + (combo > 1 ? `  ${t().combo} ${combo}` : '') });
    if (!calm.matches) { for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, v = 90 + Math.random() * 300; fx.push({ k: 'dot', x: m.x, y: m.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, life: .35 + Math.random() * .4, r: 3 + Math.random() * 4 }); } shake = Math.min(9, 2 + combo + m.tier * .3); }
    if (!dex.includes(m.tier)) { dex.push(m.tier); save(KEY.dex, dex); }
    if (game.score > best) { best = game.score; record = true; save(KEY.best, best); }   // 새로고침해도 기록이 남도록 바로 저장한다
    sync();
  }
  if (name === 'end') finish();
}
function start() { game = createGame(Math.random, event); fx = []; record = false; mode = 'play'; sheet.close(); sync(); cv.focus({ preventScroll: true }); emit('gameplayStart', {}); }
function finish() {
  mode = 'over'; save(KEY.tier, Math.max(+load(KEY.tier, 0) || 0, game.top)); tone(330, 110, .7, .2, 0, 'triangle');
  emit('gameplayStop', { score: game.score, bestTier: game.top }); $('live').textContent = `${t().end}. ${t().score} ${fmt(game.score)}`;
  open('over');
}
function pause() { if (mode === 'play') { mode = 'pause'; open('pause'); } }
function resume() { mode = 'play'; last = 0; sheet.close(); cv.focus({ preventScroll: true }); }

/* 안내 창 */
const sheet = $('sheet');
const el = (tag, p = {}, ...c) => { const n = Object.assign(document.createElement(tag), p); n.append(...c.filter(Boolean)); return n; };
const button = (txt, fn, main) => { const b = el('button', { type: 'button', className: main ? 'btn btn--main' : 'btn', textContent: txt }); b.onclick = fn; return b; };
const home = () => el('a', { className: 'btn', href: '/preview/#coin', textContent: t().village });
const swap = () => button(t().lang, () => { lang = lang === 'kr' ? 'en' : 'kr'; save(KEY.lang, lang); paint(); open(shown); });
let shown;
function open(kind) {
  shown = kind; const x = t(), how = [el('ol', {}, ...x.how.map(s => el('li', { textContent: s }))), el('p', { textContent: x.keys })], h = s => el('h2', { id: 'sheet-h', textContent: s });
  const box = $('sheet-in'); box.className = kind === 'over' ? 'over' : '';
  if (kind === 'ready') box.replaceChildren(h(x.title), ...how, el('div', { className: 'acts' }, button(x.start, start, true), swap(), home()));
  if (kind === 'pause') box.replaceChildren(h(x.pause), ...how, el('div', { className: 'acts' }, button(x.go, resume, true), button(x.fresh, start), swap(), home()));
  if (kind === 'over') box.replaceChildren(h(x.end), el('img', { className: 'over-pic', src: `${ART}${game.top}.webp`, alt: '' }), el('p', { textContent: x.got(NAMES[lang][game.top]) }), el('p', { className: 'fig', textContent: fmt(game.score) }), record ? el('p', { className: 'newrec', textContent: x.rec }) : el('p', { textContent: `${x.best} ${fmt(best)}` }), el('div', { className: 'acts' }, button(x.again, start, true), home()));
  if (!sheet.open) sheet.showModal(); box.querySelector('.btn--main').focus();
}
sheet.addEventListener('cancel', e => { e.preventDefault(); if (mode === 'pause') resume(); });

/* 화면 글자 */
function sync() {
  $('v-score').textContent = fmt(game.score); $('v-best').textContent = fmt(best); $('next').src = `${ART}${game.next}.webp`; $('next').alt = NAMES[lang][game.next];
  [...$('dex').children].forEach((li, i) => { li.classList.toggle('on', i === 0 || dex.includes(i)); li.classList.toggle('cur', mode === 'play' && i === game.top); });
}
function paint() {
  document.documentElement.lang = lang === 'kr' ? 'ko' : 'en'; for (const n of document.querySelectorAll('[data-t]')) n.textContent = t()[n.dataset.t];
  $('pause').ariaLabel = lang === 'kr' ? '일시정지' : 'Pause'; $('sound').ariaLabel = t().sound; $('help').ariaLabel = t().help; $('sound').ariaPressed = String(sound);
  $('dex').replaceChildren(...NAMES[lang].map((n, i) => el('li', {}, el('img', { src: `${ART}${i}.webp`, alt: '', width: 38, height: 38 }), el('span', { textContent: n }), el('b', { textContent: SHORT[lang][i], ariaHidden: 'true' })))); sync();
}

/* 그리기 */
const cv = $('game'), c = cv.getContext('2d'), art = R.map((_, i) => { const im = new Image(); im.src = `${ART}${i}.webp`; return im; });
let k = 1;
const fit = () => { const d = Math.min(devicePixelRatio || 1, 2), b = cv.getBoundingClientRect(); cv.width = Math.round(b.width * d); cv.height = Math.round(b.height * d); k = cv.width / VIEW.w; };
new ResizeObserver(fit).observe(cv);
function piece(tier, x, y, rot, s = 1) {
  const r = R[tier] * s; c.save(); c.translate(x, y); c.rotate(rot); if (art[tier].complete && art[tier].naturalWidth) c.drawImage(art[tier], -r * 1.03, -r * 1.03, r * 2.06, r * 2.06);
  const lb = (lang === 'en' ? LABEL_EN : LABEL)[tier];
  if (lb) { c.font = `700 ${r * (lb.length > 2 ? .62 : .78)}px Pretendard, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = r * .16; const pouch = tier > 3; c.strokeStyle = pouch ? 'rgba(34,26,18,.6)' : 'rgba(255,246,222,.75)'; c.fillStyle = pouch ? '#FFF3CF' : '#2A1C10'; const yy = r * (pouch ? .2 : .05); c.strokeText(lb, 0, yy); c.fillText(lb, 0, yy); }
  c.restore();
}
function draw(now) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(k, 0, 0, k, -VIEW.x * k, cv.height - VIEW.bottom * k);
  if (shake > .1) c.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
  // 넘침 선
  const q = Math.min(1, game.over / GRACE); c.strokeStyle = `rgba(169,53,34,${.6 + q * .4})`; c.lineWidth = 4 + q * 5; c.setLineDash([18, 12]); c.beginPath(); c.moveTo(L.left, L.deadline); c.lineTo(L.right, L.deadline); c.stroke(); c.setLineDash([]);
  if (q > .02) { c.fillStyle = 'rgba(251,246,232,.95)'; c.fillRect(230, L.deadline - 42, 260, 24); c.fillStyle = '#A93522'; c.fillRect(230, L.deadline - 42, 260 * q, 24); c.strokeStyle = '#221A12'; c.lineWidth = 2; c.strokeRect(230, L.deadline - 42, 260, 24); }
  if (mode === 'play' && game.held != null) { c.strokeStyle = 'rgba(31,58,95,.38)'; c.lineWidth = 3; c.setLineDash([10, 14]); c.beginPath(); c.moveTo(game.aimX, L.dropY + R[game.held] + 8); c.lineTo(game.aimX, L.bottom); c.stroke(); c.setLineDash([]); }
  for (const b of game.bodies) { piece(b.tier, b.x, b.y, b.rot, b.pop); if (b.overT > .25) { c.strokeStyle = '#A93522'; c.lineWidth = 5; c.beginPath(); c.arc(b.x, b.y, b.r + 4, 0, 7); c.stroke(); } }
  for (const e of fx) { const p = 1 - e.t / e.life; c.globalAlpha = Math.min(1, p * 1.6);
    if (e.k === 'ring') { c.strokeStyle = '#D9A441'; c.lineWidth = 8 * p; c.beginPath(); c.arc(e.x, e.y, e.r * (1.9 - p), 0, 7); c.stroke(); }
    if (e.k === 'dot') { c.fillStyle = '#D9A441'; c.beginPath(); c.arc(e.x, e.y, e.r * p, 0, 7); c.fill(); }
    if (e.k === 'text') { c.font = '700 34px Pretendard, sans-serif'; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = '#FBF8F0'; c.fillStyle = '#A93522'; c.strokeText(e.s, e.x, e.y); c.fillText(e.s, e.x, e.y); } c.globalAlpha = 1; }
  if (game.held != null && mode !== 'over') piece(game.held, game.aimX, L.dropY + (calm.matches ? 0 : Math.sin(now * .004) * 3), 0);
}
let last = 0, acc = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, last ? (now - last) / 1000 : 0); last = now;
  if (mode === 'play') { acc += dt; while (acc >= STEP && mode === 'play') { game.step(); acc -= STEP; } }
  if (mode !== 'pause') { fx = fx.filter(e => (e.t += dt) < e.life); for (const e of fx) { if (e.k === 'dot') { e.vy += 900 * dt; e.x += e.vx * dt; e.y += e.vy * dt; } if (e.k === 'text') e.y -= 40 * dt; } shake = Math.max(0, shake - dt * 40); }
  draw(now);
}

/* 조작 */
const wx = e => { const b = cv.getBoundingClientRect(); return VIEW.x + (e.clientX - b.left) * VIEW.w / b.width; };
let down = false;
cv.addEventListener('pointerdown', e => { if (mode !== 'play' || e.button) return; audio(); down = true; game.aim(wx(e)); cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (mode === 'play') game.aim(wx(e)); });
cv.addEventListener('pointerup', e => { if (!down) return; down = false; if (mode === 'play') { game.aim(wx(e)); game.drop(); sync(); } });
cv.addEventListener('pointercancel', () => { down = false; });
addEventListener('keydown', e => {
  if (mode !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape' || e.key.toLowerCase() === 'p' || e.key === 'ㅔ') { e.preventDefault(); return pause(); }
  if (e.target !== cv && e.target !== document.body) return;   // 버튼이나 링크 위에서는 원래 키 동작을 막지 않는다
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { game.aim(game.aimX + (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 44 : 18)); e.preventDefault(); }
  if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { game.drop(); sync(); e.preventDefault(); }
});
$('pause').onclick = $('help').onclick = pause;
$('sound').onclick = () => { sound = !sound; save(KEY.sound, sound); $('sound').ariaPressed = String(sound); if (sound) tone(660, 0, .12, .12); if (mode === 'play') cv.focus({ preventScroll: true }); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

game = createGame(Math.random, event); paint(); fit(); open('ready'); requestAnimationFrame(frame);
window.MoneyDrop = { get state() { return { mode, score: game.score, best, bodies: game.bodies.length, drops: game.drops, merges: game.merges, held: game.held, next: game.next }; }, get game() { return game; } };
