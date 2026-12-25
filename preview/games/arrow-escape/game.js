import { STAGES } from './stages.js';
import { Sfx } from './sound.js';
const $ = id => document.getElementById(id), KEY = 'arrowout.save.v1', LAST = 60, D = { u: [-1, 0], r: [0, 1], d: [1, 0], l: [0, -1] };
const T = {
  ko: { back: '마을로', title: '화살표 탈출', menu: '게임 메뉴', pause: '일시정지', sound: '소리', help: '이용 방법', now: '지금 상태', left: '남은 화살표', score: '이번 점수', hint: '힌트 보기', again: '이 단계 다시', pick: '단계 고르기', stage: n => n + '단계', lv: ['입문', '초급', '중급', '고급', '덤'], hearts: n => `하트 ${n}개 남음`, combo: n => `${n}번 연속`,
    how: ['화살표를 누르면 가리키는 쪽으로 나갑니다.', '앞에 다른 화살표가 있으면 부딪히고 하트가 하나 줄어듭니다.', '모두 담장 밖으로 내보내면 다음 단계로 갑니다.'], keys: '키보드에서는 방향키로 화살표를 옮겨 다니고 스페이스 바로 내보냅니다. H 키는 힌트, P 키는 일시정지입니다.',
    start: '게임 시작', go: '이어서 하기', close: '닫기', village: '마을로 돌아가기', clear: n => `${n}단계를 풀었습니다`, clearSub: ['한 번도 부딪히지 않았습니다.', '한 번만 부딪혔습니다.', '여러 번 부딪혔지만 끝까지 풀었습니다.'], total: (a, b) => `이 단계 최고 ${a}점, 모두 더해 ${b}점`, next: '다음 단계', fail: '하트를 모두 잃었습니다', failSub: n => `화살표가 ${n}개 남았습니다. 하트를 채우고 이어서 하거나 처음부터 다시 풀어 보세요.`, fill: '하트 채우고 이어서 하기',
    end: '60단계를 모두 풀었습니다', endSub: a => `별 ${a}개를 모았습니다. 별 세 개를 받지 못한 단계를 다시 풀어 보세요.`, endAll: '모든 단계에서 별 세 개를 받았습니다.', endMore: '61단계부터는 덤으로 푸는 문제입니다. 어려운 정도는 60단계와 비슷합니다.', more: '덤 문제 풀기', pickT: '단계 고르기', pickSub: '한 번 연 단계는 언제든 다시 풀 수 있습니다. 점수는 단계마다 가장 높은 것만 더합니다.', star: n => `별 ${n}개`, hinted: '빛나는 화살표를 누르세요.', hit: '앞이 막혀 있습니다.', dir: { u: '위쪽', r: '오른쪽', d: '아래쪽', l: '왼쪽' }, tile: (r, c, d) => `${r}행 ${c}열, ${d} 화살표`, field: '화살표 판', making: '문제를 만드는 중입니다.', lang: 'English' },
  en: { back: 'Village', title: 'Arrow Out', menu: 'Game menu', pause: 'Pause', sound: 'Sound', help: 'How to play', now: 'Status', left: 'Arrows left', score: 'Stage score', hint: 'Hint', again: 'Restart', pick: 'Stages', stage: n => 'Stage ' + n, lv: ['Easy', 'Normal', 'Hard', 'Expert', 'Bonus'], hearts: n => `${n} hearts left`, combo: n => `${n} in a row`,
    how: ['Tap an arrow to send it the way it points.', 'If another arrow is in the way, it bumps and you lose a heart.', 'Send every arrow over the wall to clear the stage.'], keys: 'On a keyboard, use the arrow keys to move between arrows and Space to send one. H shows a hint and P pauses.',
    start: 'Start game', go: 'Resume', close: 'Close', village: 'Back to village', clear: n => `Stage ${n} cleared`, clearSub: ['Not a single bump.', 'Just one bump.', 'A few bumps, but you finished it.'], total: (a, b) => `Best here ${a}, all stages ${b}`, next: 'Next stage', fail: 'Out of hearts', failSub: n => `${n} arrows left. Refill your hearts and keep going, or start this stage again.`, fill: 'Refill hearts and continue',
    end: 'You cleared all 60 stages', endSub: a => `You collected ${a} stars. Replay any stage without three stars.`, endAll: 'Three stars on every stage.', endMore: 'Stages from 61 are bonus puzzles, about as hard as stage 60.', more: 'Play bonus stages', pickT: 'Stages', pickSub: 'Replay any stage you have reached. Only your best score on each stage counts.', star: n => `${n} stars`, hinted: 'Tap the glowing arrow.', hit: 'Something is in the way.', dir: { u: 'up', r: 'right', d: 'down', l: 'left' }, tile: (r, c, d) => `Row ${r}, column ${c}, ${d} arrow`, field: 'Arrow board', making: 'Making the puzzle.', lang: '한국어' } };

/* 저장: 예전 칸(stage, best, score, bestScore, lang, muted)을 그대로 두고 단계별 최고 점수와 별만 더한다 */
const S = { stage: 1, best: 1, score: 0, bestScore: 0, lang: 'ko', muted: false, points: {}, stars: {} };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && typeof o === 'object') { Object.assign(S, o); } } catch {}
const whole = (v, d) => Number.isFinite(+v) ? Math.min(999, Math.max(1, Math.floor(+v))) : d, obj = v => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).filter(([k, n]) => +k >= 1 && +k <= 999 && Number.isFinite(n)));
S.stage = whole(S.stage, 1); S.best = Math.max(whole(S.best, 1), S.stage); S.points = obj(S.points); S.stars = obj(S.stars); if (S.lang !== 'en') S.lang = 'ko';
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }, total = () => Object.values(S.points).reduce((a, n) => a + n, 0);
const t = () => T[S.lang], fmt = n => n.toLocaleString('ko-KR'), calm = matchMedia('(prefers-reduced-motion: reduce)');
Sfx.setMuted(!!S.muted);

let no = 1, n = 4, tiles = new Map, hearts = 3, bumps = 0, combo = 0, score = 0, mode = 'ready', focus, lockUntil = 0;
const at = (r, c) => tiles.get(r * 100 + c), sheet = $('sheet'), field = $('field');
const el = (tag, p = {}, ...c) => { const x = document.createElement(tag); for (const k in p) k in x ? x[k] = p[k] : x.setAttribute(k, p[k]); x.append(...c.flat().filter(v => v || v === 0)); return x; };
const pic = (d, cls = '') => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', cls); p.setAttribute('d', d); s.append(p); return s; };
const HEART = 'M12 20.6C5.6 15.3 2.6 12.2 2.6 8.9a4.8 4.8 0 0 1 9.4-1.6 4.8 4.8 0 0 1 9.4 1.6c0 3.3-3 6.4-9.4 11.7z', STAR = 'm12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z', ARROW = 'M4 12h15M12.5 5l7 7-7 7';

/* 앞이 트였는지: 막은 화살표를 돌려주고, 트였으면 null */
function blocker(b) { const [i, j] = D[b.d]; for (let r = b.r + i, c = b.c + j; r >= 0 && c >= 0 && r < n && c < n; r += i, c += j) if (at(r, c)) return at(r, c); return null; }
async function board(k) { if (k <= STAGES.length) return STAGES[k - 1]; $('live').textContent = t().making; const { StageGen } = await import('./levels.js'); return StageGen.generateStage(k).grid.map(r => r.map(d => d ? d[0] : '.').join('')).join('/'); }
async function begin(k) {
  mode = 'load'; if (sheet.open) sheet.close(); const text = (await board(k)).split('/'); no = S.stage = k; S.best = Math.max(S.best, k); keep(); n = text.length; tiles = new Map; hearts = 3; bumps = combo = score = 0; focus = null;
  field.style.setProperty('--n', n); field.replaceChildren();
  text.forEach((row, r) => [...row].forEach((d, c) => { if (!D[d]) return; const b = { r, c, d }; b.el = el('button', { type: 'button', className: 'tile', tabIndex: -1, 'data-d': d }, el('i', {}, pic(ARROW))); b.el.style.left = c * 100 / n + '%'; b.el.style.top = r * 100 / n + '%'; b.el.b = b; tiles.set(r * 100 + c, b); field.append(b.el); }));
  mode = 'play'; paint(); move([...tiles.values()][0], true); $('live').textContent = `${t().stage(no)}. ${t().left} ${tiles.size}`;
}
function move(b, take) { if (focus) focus.el.tabIndex = -1; focus = b; if (b) { b.el.tabIndex = 0; if (take) b.el.focus({ preventScroll: true }); } }
const level = k => k > LAST ? 4 : k > 45 ? 3 : k > 25 ? 2 : k > 10 ? 1 : 0;
function paint() {
  const x = t(); document.documentElement.lang = S.lang; for (const e of document.querySelectorAll('[data-t]')) e.textContent = x[e.dataset.t]; for (const e of document.querySelectorAll('[data-label]')) e.ariaLabel = x[e.dataset.label];
  $('sound').ariaPressed = String(!S.muted); field.ariaLabel = x.field; $('v-stage').textContent = x.stage(no); $('v-level').textContent = x.lv[level(no)]; for (const b of tiles.values()) b.el.ariaLabel = x.tile(b.r + 1, b.c + 1, x.dir[b.d]); sync();
}
function sync() { $('v-left').textContent = tiles.size; $('v-score').textContent = fmt(score); $('hearts').ariaLabel = t().hearts(hearts); $('hearts').replaceChildren(...[0, 1, 2].map(i => pic(HEART, i < hearts ? '' : 'gone'))); }
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };

function send(b, keyboard) {
  if (mode !== 'play' || performance.now() < lockUntil || !tiles.has(b.r * 100 + b.c)) return; Sfx.init(); unhint(); const hit = blocker(b); if (hit) return bump(b, hit);
  const [i, j] = D[b.d], had = keyboard || document.activeElement === b.el; tiles.delete(b.r * 100 + b.c); $('live').textContent = ''; combo++; const gain = 100 + Math.min(200, (combo - 1) * 40); score += gain; Sfx.escape(combo); buzz(combo > 2 ? 12 : 8);
  b.el.classList.add('out'); b.el.tabIndex = -1; b.el.disabled = true; const far = n + 2.5, go = b.el.animate(calm.matches ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: 'none', opacity: 1 }, { transform: `translate(${j * 14}%, ${i * 14}%) scale(1.07)`, offset: .16 }, { opacity: 1, offset: .7 }, { transform: `translate(${j * far * 100}%, ${i * far * 100}%)`, opacity: 0 }], { duration: calm.matches ? 120 : 420, easing: 'cubic-bezier(.45,.05,.9,.45)', fill: 'forwards' }); go.onfinish = () => b.el.remove();
  const g = el('span', { className: 'gain', textContent: '+' + gain, ariaHidden: 'true' }); g.style.left = (b.c + .5) * 100 / n + '%'; g.style.top = (b.r + .5) * 100 / n + '%'; field.append(g); g.animate([{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 0, marginTop: calm.matches ? 0 : '-34px' }], 720).onfinish = () => g.remove();
  if (combo > 1) { $('combo').textContent = t().combo(combo); $('combo').getAnimations().forEach(a => a.cancel()); $('combo').animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .7 }, { opacity: 0 }], 900); }
  sync(); if (!tiles.size) { mode = 'over'; setTimeout(clear, calm.matches ? 150 : 460); return; }
  if (focus === b || had) move([...tiles.values()].sort((p, q) => Math.hypot(p.r - b.r, p.c - b.c) - Math.hypot(q.r - b.r, q.c - b.c))[0], had);
}
function bump(b, hit) {
  const [i, j] = D[b.d]; hearts--; bumps++; combo = 0; lockUntil = performance.now() + 250; Sfx.bump(); buzz([16, 34, 16]); if (!calm.matches) b.el.animate([{ transform: 'none' }, { transform: `translate(${j * 22}%, ${i * 22}%)` }, { transform: `translate(${-j * 9}%, ${-i * 9}%)` }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
  for (const x of [b, hit]) { x.el.classList.add('hit'); setTimeout(() => x.el.classList.remove('hit'), 420); } $('live').textContent = `${t().hit} ${t().hearts(hearts)}`; sync(); if (hearts <= 0) { mode = 'over'; setTimeout(() => { Sfx.fail(); open('fail'); }, 460); }
}
/* 힌트: 지금 나갈 수 있는 것 가운데 바로 뒤의 같은 방향 화살표까지 풀어 주는 것을 고른다(공개본과 같은 기준) */
function hint() {
  if (mode !== 'play') return; Sfx.init(); unhint(); let best, top = -1; for (const b of tiles.values()) { if (blocker(b)) continue; const [i, j] = D[b.d]; let s = 0; for (let r = b.r - i, c = b.c - j; r >= 0 && c >= 0 && r < n && c < n; r -= i, c -= j) { const o = at(r, c); if (o) { if (o.d === b.d) s = 2; break; } } if (s > top) { top = s; best = b; } }
  best.el.classList.add('hint'); Sfx.reward(); $('live').textContent = `${t().hinted} ${best.el.ariaLabel}`; move(best, true); unhint.id = setTimeout(unhint, 6000);
}
function unhint() { clearTimeout(unhint.id); for (const e of field.querySelectorAll('.hint')) e.classList.remove('hint'); }
let gained = 0;
function clear() {
  const stars = Math.max(1, 3 - bumps); score += 300 + stars * 150; gained = stars; S.points[no] = Math.max(S.points[no] ?? 0, score); S.stars[no] = Math.max(S.stars[no] ?? 0, stars); S.best = Math.max(S.best, no + 1); S.stage = no + 1; S.bestScore = Math.max(+S.bestScore || 0, total()); keep(); Sfx.clear(); buzz([10, 40, 10, 40, 18]); sync(); $('live').textContent = no === LAST ? t().end : t().clear(no); open(no === LAST ? 'end' : 'clear');
}

/* 안내 창 */
const button = (txt, fn, main) => { const b = el('button', { type: 'button', className: main ? 'btn btn--main' : 'btn', textContent: txt }); b.onclick = () => { Sfx.init(); Sfx.ui(); fn(); }; return b; };
const home = () => el('a', { className: 'btn', href: '/preview/#arrow', textContent: t().village }), stars = k => el('p', { className: 'stars', role: 'img', ariaLabel: t().star(k) }, [0, 1, 2].map(i => pic(STAR, i < k ? '' : 'gone')));
const swap = () => button(t().lang, () => { S.lang = S.lang === 'ko' ? 'en' : 'ko'; keep(); paint(); open(shown); }), back = () => { sheet.close(); if (mode === 'pause') { mode = 'play'; focus?.el.focus({ preventScroll: true }); } };
let shown, from;
function open(kind) {
  shown = kind; const x = t(), box = $('sheet-in'), h = s => el('h2', { id: 'sheet-h', textContent: s }), p = s => el('p', { textContent: s }), acts = (...b) => el('div', { className: 'acts' }, b), how = [el('ol', {}, x.how.map(s => el('li', { textContent: s }))), p(x.keys)]; if (mode === 'play') mode = 'pause';
  box.className = ['clear', 'end'].includes(kind) ? 'done' : ''; const picks = button(x.pick, () => { from = kind; open('pick'); }), redo = button(x.again, () => begin(no));
  if (kind === 'ready') box.replaceChildren(h(x.title), ...how, acts(button(x.start, () => begin(no), true), S.best > 1 && picks, swap(), home()));
  if (kind === 'pause') box.replaceChildren(h(x.pause), ...how, acts(button(x.go, back, true), swap(), home()));
  if (kind === 'clear') box.replaceChildren(h(x.clear(no)), stars(gained), el('p', { className: 'fig', textContent: fmt(score) }), p(x.clearSub[Math.min(2, bumps)]), p(x.total(fmt(S.points[no]), fmt(total()))), acts(button(x.next, () => begin(no + 1), true), redo, home()));
  if (kind === 'fail') box.replaceChildren(h(x.fail), p(x.failSub(tiles.size)), acts(button(x.fill, () => { hearts = 3; combo = 0; mode = 'play'; sheet.close(); sync(); Sfx.reward(); focus?.el.focus({ preventScroll: true }); }, true), redo, home()));
  if (kind === 'end') { const sum = Object.entries(S.stars).filter(([k]) => +k <= LAST).reduce((a, [, v]) => a + v, 0); box.replaceChildren(el('img', { src: '/preview/assets/brand/sojang-calc.webp', width: 132, height: 132, alt: '' }), h(x.end), stars(gained), p(sum >= LAST * 3 ? x.endAll : x.endSub(sum)), p(x.total(fmt(S.points[no]), fmt(total()))), p(x.endMore), acts(Object.assign(picks, { className: 'btn btn--main' }), button(x.more, () => begin(LAST + 1)), home())); }
  if (kind === 'pick') { const top = Math.max(LAST, S.best); box.replaceChildren(h(x.pickT), p(x.pickSub), el('div', { className: 'picks' }, Array.from({ length: top }, (_, i) => { const k = i + 1, b = el('button', { type: 'button', disabled: k > S.best, ariaLabel: `${x.stage(k)}${S.stars[k] ? ', ' + x.star(S.stars[k]) : ''}` }, String(k), el('small', { textContent: S.stars[k] ? '★'.repeat(S.stars[k]) : '\u00a0' })); if (k === no) b.setAttribute('aria-current', 'true'); b.onclick = () => begin(k); return b; })), acts(button(x.close, () => from && mode !== 'pause' ? open(from) : back()))); }
  if (!sheet.open) sheet.showModal(); (box.querySelector('[aria-current]') ?? box.querySelector('.btn--main') ?? box.querySelector('button')).focus(); box.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' });
}
sheet.addEventListener('cancel', e => { e.preventDefault(); if (mode === 'pause') back(); else if (shown === 'pick' && from) open(from); });

/* 조작: 손가락과 마우스는 누르는 즉시, 키보드는 스페이스 바와 엔터로 보낸다 */
let touched = -1e9; for (const [type, on] of [['keydown', true], ['pointerdown', false]]) addEventListener(type, () => document.body.classList.toggle('keys', on), true);   // 자리 표시는 키보드를 쓸 때만 보인다
field.addEventListener('pointerdown', e => { const b = e.target.closest('.tile')?.b; if (!b || e.button) return; touched = performance.now(); send(b); });
field.addEventListener('click', e => { const b = e.target.closest('.tile')?.b; if (b && performance.now() - touched > 700) send(b, true); });
field.addEventListener('keydown', e => {
  const v = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; if (!v || !focus) return; e.preventDefault(); touched = -1e9;
  const cost = b => { const a = (b.r - focus.r) * v[0] + (b.c - focus.c) * v[1], s = Math.abs((b.r - focus.r) * v[1]) + Math.abs((b.c - focus.c) * v[0]); return a > 0 ? a + s * 2.2 : Infinity; }, next = [...tiles.values()].map(b => [cost(b), b]).sort((p, q) => p[0] - q[0])[0]; if (next && next[0] < Infinity) move(next[1], true);
});
addEventListener('keydown', e => { if (mode !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (k === 'escape' || k === 'p' || k === 'ㅔ') { e.preventDefault(); open('pause'); } if (k === 'h' || k === 'ㅗ') { e.preventDefault(); touched = -1e9; hint(); } if (k === ' ' || k === 'enter') touched = -1e9; });
$('menu').onclick = $('help').onclick = () => mode === 'play' && open('pause'); $('hint').onclick = hint; $('again').onclick = () => mode === 'play' && begin(no); $('pick').onclick = () => { if (mode === 'play') { from = null; open('pick'); } };
$('sound').onclick = () => { S.muted = !S.muted; Sfx.setMuted(S.muted); keep(); $('sound').ariaPressed = String(!S.muted); if (!S.muted) { Sfx.init(); Sfx.ui(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') open('pause'); });

no = S.stage; (async () => { const k = no; await begin(k); mode = 'ready'; open('ready'); })();
window.ArrowOut = { get state() { return { mode, no, n, hearts, bumps, score, left: tiles.size, save: S }; }, get free() { return [...tiles.values()].filter(b => !blocker(b)).map(b => b.el); }, get stuck() { return [...tiles.values()].filter(blocker).map(b => b.el); } };
