import * as G from './engine.js';
import { Sfx } from './sound.js';
const $ = id => document.getElementById(id), KEY = 'investSurvival.v1', calm = matchMedia('(prefers-reduced-motion: reduce)');
const won = n => Math.round(n).toLocaleString('ko-KR'), short = n => n >= 1e8 ? +(n / 1e8).toFixed(1) + '억 원' : n >= 1e4 ? won(n / 1e4) + '만 원' : won(n) + '원', pct = (v, d = 1) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toLocaleString('ko-KR', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%', side = v => v > 0 ? 'up' : v < 0 ? 'down' : 'even';
const el = (tag, p = {}, ...c) => { const x = document.createElement(tag); for (const k in p) k in x ? x[k] = p[k] : x.setAttribute(k, p[k]); x.append(...c.flat().filter(v => v || v === 0)); return x; };
const fill = (x, ...c) => x.replaceChildren(...c.flat().filter(v => v || v === 0));
const dayKey = (d = new Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, dayText = k => `${+k.slice(5, 7)}월 ${+k.slice(8)}일`;

/* 저장: 예전 칸(best, plays, mute, daily, last, lastMode)을 그대로 두고, 오늘의 판에는 고른 것(moves)을 더해 새로고침 뒤에도 이어서 한다 */
const S = { best: 0, plays: 0, mute: false, daily: {}, lastMode: 'daily' }; try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && typeof o === 'object' && !Array.isArray(o)) Object.assign(S, o); } catch {}
const num = v => Number.isFinite(+v) && +v > 0 ? +v : 0; S.best = num(S.best); S.plays = Math.floor(num(S.plays)); S.free = S.free === true; if (!S.daily || typeof S.daily !== 'object' || Array.isArray(S.daily)) S.daily = {};
const keep = () => { const days = Object.keys(S.daily).sort(); while (days.length > 20) delete S.daily[days.shift()]; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const today = k => { const d = S.daily[k]; if (!d || typeof d !== 'object') return null; if (d.moves && !Array.isArray(d.moves)) delete d.moves; return d; };
Sfx.muted = !!S.mute; $('sound').ariaPressed = String(!S.mute);

/* mode: daily 오늘의 판(기록에 남음), again 이미 본 판 다시 풀기(기록에 남기지 않음), practice 새 소식으로 연습 */
let run = G.start(1), mode = 'practice', day, mult = 1, phase = 'ready', hinted = false, hintTurn = -1, end = 0, left = 0, timer = 0, frame = 0, untimed = false, chosen;
const sheet = $('sheet'), live = s => { $('live').textContent = s; }, now = () => run.list[Math.min(run.turn, G.TURNS - 1)];

/* 자산 그림: 세로는 배수 간격이다. 막대는 한 턴의 처음 돈에서 끝 돈까지를 잇는다 */
function chart(live) {
  const s = $('chart'), W = s.clientWidth, H = s.clientHeight; s.replaceChildren(); if (W < 50 || H < 60) return; const NS = 'http://www.w3.org/2000/svg', add = (t, a, txt) => { const x = document.createElementNS(NS, t); for (const k in a) x.setAttribute(k, a[k]); if (txt) x.textContent = txt; s.append(x); }, marks = live ? [...run.marks, live] : run.marks;
  const vals = marks.flatMap(m => [m[0], m[1]]).filter(v => v > 0), lo = Math.log10(Math.max(1e4, Math.min(4e5, Math.min(...vals) * .8))), hi = Math.log10(Math.max(2.5e6, Math.max(...vals) * 1.3)), y = v => v <= 0 ? H - 6 : 12 + (H - 26) * (1 - Math.min(1, Math.max(0, (Math.log10(v) - lo) / (hi - lo)))), R = 74, w = (W - R) / Math.max(11, marks.length);
  let used = -99; for (const v of [1e8, 3e7, 1e7, 3e6, 1e6, 3e5, 1e5, 3e4, 1e4]) { const p = y(v), l = Math.log10(v); if (l < lo || l > hi) continue; add('line', { x1: 0, x2: W - R, y1: p, y2: p, class: v === G.START ? 'from' : v === G.GOAL ? 'won' : 'grid' }); if (Math.abs(p - used) > 18) { add('text', { x: W - R + 8, y: p + 5 }, short(v).replace(' 원', '')); used = p; } }
  marks.forEach(([a, b, again], i) => { if (!i) return; const p = Math.min(y(a), y(b)), h = Math.max(4, Math.abs(y(a) - y(b))); add('rect', { x: i * w + w * .16, y: p - (h === 4 ? 2 : 0), width: w * .68, height: h, rx: 2, class: again ? 'again' : side(b - a) }); });
  s.setAttribute('aria-label', `가진 돈의 변화. 처음 100만 원, 지금 ${short(run.money)}`);
}
function status() {
  const p = Math.min(1, Math.max(0, (Math.log10(Math.max(run.money, 5e5)) - 6) / 2)); $('v-turn').textContent = Math.min(G.TURNS, run.turn + (phase === 'news' ? 1 : 0)) || 1; $('v-mode').textContent = mode === 'daily' ? dayText(day) + '의 판' : mode === 'again' ? '다시 풀기' : '연습'; $('v-money').textContent = won(run.money); $('v-goal').style.width = p * 100 + '%'; { const x = run.money / G.START; $('v-pct').textContent = `지금 ${x < 10 ? +x.toFixed(x < 1 ? 2 : 1) : Math.floor(x)}배`; }
  const r = run.record.at(-1); $('v-last').className = 'last ' + (r ? side(r.frac) : ''); $('v-last').textContent = r ? `지난 턴 ${pct(r.frac * 100)}${run.streak > 1 ? `, ${run.streak}번 연속 맞힘` : ''}` : '';
  for (const b of $('mults').children) b.ariaPressed = String(+b.dataset.m === mult); $('tip').ariaDisabled = String(hinted || phase !== 'news'); document.body.classList.toggle('wait', phase !== 'news');
}
function news() {
  const { ev, time } = now(), v = G.volatility(ev), h = G.hintOf(ev); $('n-tag').textContent = ev.tag.slice(1); $('n-src').textContent = `${ev.src} ${time}`; $('n-head').textContent = ev.head; $('n-body').textContent = ev.body; $('n-vol').textContent = '예상 등락 폭: ' + ['매우 작음', '작음', '보통', '큼', '매우 큼'][v - 1];
  $('n-hint').hidden = hintTurn !== run.turn; $('n-hint').textContent = '귀띔: ' + (h.side === 'even' ? '반반입니다' : `${h.side === 'up' ? '오를' : '내릴'} 가능성 ${h.chance}%`);
}
function next() {
  phase = 'news'; $('settle').hidden = true; document.body.classList.remove('shut'); news(); status(); chart(); live(`${run.turn + 1}턴. ${now().ev.head}. ${now().ev.body}`); $('clock').classList.toggle('free', untimed); $('clock').classList.remove('hot'); left = G.TURN_MS; go();
}
const go = () => { end = performance.now() + left; cancelAnimationFrame(frame); if (untimed) $('c-text').textContent = '천천히'; else tick(); };
let beat = 9; function tick() { left = Math.max(0, end - performance.now()); $('c-fill').style.width = left / G.TURN_MS * 100 + '%'; $('c-text').textContent = (left / 1000).toFixed(1) + '초'; $('clock').classList.toggle('hot', left < 2100); const s = Math.ceil(left / 1000); if (s !== beat) { beat = s; if (s && s <= 3) Sfx.tick(); } if (!left) return choose(0, true); frame = requestAnimationFrame(tick); }

function choose(dir, late = false) {
  if (phase !== 'news') return; phase = 'settle'; cancelAnimationFrame(frame); const r = G.step(run, dir, mult, late); if (mode === 'daily') { today(day).moves.push([dir, mult, late ? 1 : 0]); keep(); } status();
  const text = r.res === 'hold' ? late ? '시간이 지나 쉬었습니다' : '쉬었습니다' : r.res === 'hit' ? '맞혔습니다' : r.res === 'bust' ? '가진 돈을 모두 잃었습니다' : '틀렸습니다', mark = [r.open, r.close];
  $('settle').className = 'settle ' + side(r.frac); fill($('settle'), el('p', { textContent: text }), el('b', { textContent: r.dir ? `${r.close >= r.open ? '+' : '−'}${won(Math.abs(r.close - r.open))}원` : '0원' }), el('p', { textContent: `실제 등락 ${pct(r.move)}${r.dir ? `, 배율 ${r.mult}배` : ''}` }), r.bonus > 0 && el('p', { textContent: `연속으로 맞혀 ${Math.round(r.bonus * 100)}% 더 벌었습니다` })); $('settle').hidden = false;
  live(`${text}. 실제 등락 ${pct(r.move)}. 지금 가진 돈 ${short(r.close)}`); r.res === 'hold' ? Sfx.hold() : r.frac > 0 ? Sfx.up() : Sfx.down();
  const t0 = performance.now(), all = calm.matches ? 0 : 900; run.marks.pop(); const grow = () => { const t = all ? Math.min(1, (performance.now() - t0) / all) : 1, e = 1 - (1 - t) ** 3, v = mark[0] + (mark[1] - mark[0]) * e; $('v-money').textContent = won(v); if (t < 1) { chart([mark[0], v]); frame = requestAnimationFrame(grow); } else { run.marks.push(mark); chart(); } }; grow();
  timer = setTimeout(after, 2100);
}
function after() { timer = 0; if (sheet.open) return; if (run.marks.length < run.record.length + 1) return void (timer = setTimeout(after, 60)); if (run.state === 'play') return next(); if (run.state === 'help') { phase = 'help'; Sfx.bankrupt(); return open('help'); } finish(); }

function begin(m) {
  clearTimeout(timer); cancelAnimationFrame(frame); mode = m; mult = 1; hintTurn = -1; hinted = false; untimed = m !== 'daily' && S.free; if (sheet.open) sheet.close(); $('result').hidden = true; $('game').hidden = false; day = dayKey();
  if (m === 'daily') { const d = today(day); if (d?.moves && !d.done) { run = G.replay(day, d.moves); hinted = !!d.hint; } else { run = G.start(day); S.daily[day] = { best: num(d?.best), plays: num(d?.plays) + 1, moves: [] }; S.plays++; } } else { run = G.start(m === 'again' ? chosen : 1 + Math.floor(Math.random() * 1e9)); S.plays++; } S.lastMode = m === 'daily' ? 'daily' : 'practice'; keep();
  scrollTo(0, 0); $('acts').children[1].focus({ preventScroll: true }); if (run.state === 'play') next(); else { phase = 'settle'; status(); chart(); after(); }
}
function finish() {
  phase = 'end'; const v = run.money, g = G.gradeOf(v), counts = mode === 'daily' || mode === 'practice' && !untimed; if (counts) S.best = Math.max(S.best, v);
  if (mode === 'daily') Object.assign(S.daily[day], { best: Math.max(num(S.daily[day].best), v), done: true, doneAt: Date.now() }); if (mode !== 'again') S.last = { cap: v, grade: g[1], emoji: '', mode: S.lastMode, pct: (v / G.START - 1) * 100 }; chosen = run.key; keep(); result(); if (run.state === 'goal') Sfx.goal();
}

/* 결과: 턴마다 무엇을 골랐고 실제로 어떻게 되었는지, 왜 그런지 */
const pick = r => r.dir ? `${r.dir > 0 ? '오른다' : '내린다'} ${r.mult}배` : r.late ? '시간 초과' : '쉼';
function result() {
  const v = run.money, g = G.gradeOf(v), big = Math.max(.01, ...run.record.map(r => Math.abs(r.frac))), why = el('div', { className: 'why', 'aria-live': 'polite' }), tried = run.record.filter(r => r.dir), row = (k, x) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: x }));
  const show = i => { const r = run.record[i]; [...turns.children].forEach((b, k) => { b.ariaPressed = String(k === i); }); why.replaceChildren(el('p', { className: 'small', textContent: `${i + 1}턴. ${r.ev.src}` }), el('h3', { textContent: r.ev.head }), el('dl', { className: 'trio' }, el('div', {}, el('dt', { textContent: '내 선택' }), el('dd', { textContent: pick(r) })), el('div', { className: side(r.move) }, el('dt', { textContent: '실제 등락' }), el('dd', { textContent: pct(r.move) })), el('div', { className: side(r.frac) }, el('dt', { textContent: '내 손익' }), el('dd', { textContent: pct(r.frac * 100) }))), el('p', { textContent: r.ev.explain })); };
  const turns = el('div', { className: 'turns', role: 'group', ariaLabel: '턴마다의 손익' }, run.record.map((r, i) => { const bar = el('i'); if (r.frac) bar.style.height = Math.max(4, Math.abs(r.frac) / big * 48) + '%'; const b = el('button', { type: 'button', className: side(r.frac), ariaLabel: `${i + 1}턴 ${pick(r)}, 손익 ${pct(r.frac * 100)}` }, el('span', {}, bar), String(i + 1)); b.onclick = () => { show(i); Sfx.select(); }; return b; }));
  const worst = run.record.reduce((a, r, i) => Math.abs(r.frac) > Math.abs(run.record[a].frac) ? i : a, 0), d = today(day), copy = btn('공유 문구 복사', () => share(copy)), note = run.state === 'goal' ? '100만 원으로 1억 원을 만들었습니다.' : run.state === 'bust' ? '가진 돈이 1만 원 아래로 내려가 여기서 끝났습니다.' : `1억 원까지 ${short(Math.max(0, G.GOAL - v))}이 남았습니다.`;
  $('game').hidden = true; $('result').hidden = false; fill($('result'), 
    el('section', { className: 'panel' }, el('h2', { id: 'end-h', tabIndex: -1, textContent: mode === 'daily' ? dayText(day) + '의 판 결과' : mode === 'again' ? '다시 풀기 결과' : '연습 결과' }), el('p', { className: 'total ' + side(Math.round(v - G.START)) }, el('b', { textContent: won(v) }), '원'), el('p', { textContent: `처음 100만 원에서 ${pct((v / G.START - 1) * 100, 0)}. ${note}` }), el('p', { className: 'grade' }, el('b', { textContent: g[1] }), el('br'), g[2]),
      el('dl', { className: 'facts' }, row('맞힌 횟수', `${tried.filter(r => r.res === 'hit').length} / ${tried.length}번`), row('내 최고 기록', S.best ? short(S.best) : '없음'), mode === 'daily' && row('오늘 기록', short(num(d?.best)))), mode === 'again' || untimed ? el('p', { className: 'small', textContent: mode === 'again' ? '이미 본 소식이라 기록에는 남기지 않았습니다.' : '시간 제한 없이 한 연습은 최고 기록에 남기지 않습니다.' }) : null,
      el('div', { className: 'acts' }, btn('새 소식으로 연습하기', () => begin('practice'), true), btn('같은 소식 다시 풀기', () => begin('again')), copy, btn('처음으로', () => open('ready')), el('a', { className: 'btn', href: '/preview/#survival', textContent: '마을로 돌아가기' }))),
    el('section', { className: 'panel' }, el('h2', { textContent: '왜 그렇게 움직였을까요?' }), el('p', { className: 'small', textContent: '막대는 턴마다의 손익입니다. 누르면 그 소식의 풀이가 나옵니다.' }), turns, why, el('p', { className: 'small', textContent: '게임의 등락은 정해진 확률에 따라 무작위로 나옵니다. 회사, 언론사, 정책은 모두 지어낸 것이니 실제 투자에 쓰지 마세요.' }), el('details', {}, el('summary', { textContent: '등급표 보기' }), el('ul', { className: 'ranks' }, G.GRADES.map(x => el('li', { className: x === g ? 'me' : '' }, x[1], el('span', { textContent: x[0] > 1 ? short(x[0]) + ' 이상' : x[0] ? '50만 원 미만' : '0원' })))))));
  show(worst); scrollTo(0, 0); $('end-h').focus({ preventScroll: true });
}
const btn = (t, f, main) => { const b = el('button', { type: 'button', className: main ? 'btn btn--main' : 'btn', textContent: t }); b.onclick = () => { Sfx.init(); Sfx.tap(); f(); }; return b; };
async function share(b) {
  const g = G.gradeOf(run.money), text = [`1분 투자 서바이벌, ${mode === 'daily' ? dayText(day) + '의 판' : '연습'}`, `100만 원 → ${won(run.money)}원 (${pct((run.money / G.START - 1) * 100, 0)})`, run.record.map(r => ({ hit: '🟢', miss: '🔴', bust: '⚫', hold: '⚪' })[r.res]).join(''), `등급: ${g[1]}`, 'https://dkw-kr.github.io/preview/games/invest-survival/'].join('\n');
  let ok = true; try { await navigator.clipboard.writeText(text); } catch { const a = el('textarea', { value: text }); $('result').append(a); a.select(); ok = document.execCommand('copy'); a.remove(); } b.textContent = ok ? '복사했습니다' : '복사하지 못했습니다'; live(b.textContent); setTimeout(() => { b.textContent = '공유 문구 복사'; }, 2500);
}

/* 안내 창 */
function open(kind) {
  const box = $('sheet-in'), h = t => el('h2', { id: 'sheet-h', textContent: t }), p = (t, c = '') => el('p', { textContent: t, className: c }), how = el('ol', {}, ['지어낸 소식을 읽고 5초 안에 오를지 내릴지 고릅니다. 모르겠으면 쉬어도 됩니다.', '맞히면 등락 폭에 배율을 곱한 만큼 벌고, 틀리면 그만큼 잃습니다.', '100만 원으로 시작해 10턴 안에 100배인 1억 원을 만들면 이깁니다. 1만 원 아래로 내려가면 파산입니다.', '위쪽 막대는 처음 돈의 10배가 되면 절반, 100배가 되면 끝까지 찹니다.'].map(t => el('li', { textContent: t })));
  if (kind === 'ready') {
    phase = 'ready'; day = dayKey(); const d = today(day), can = d?.moves && !d.done, over = d && !can && (d.done || num(d.plays)), card = (t, s, m, main) => { const b = el('button', { type: 'button', className: main ? 'main' : '' }, el('b', { textContent: t }), s); b.onclick = () => { Sfx.init(); Sfx.tap(); if (m === 'again') chosen = day; begin(m); }; return b; }, box2 = el('input', { type: 'checkbox', checked: S.free }); box2.onchange = () => { S.free = box2.checked; keep(); };
    fill(box, h('1분 투자 서바이벌'), p('회사, 언론사, 정책을 모두 지어낸 게임입니다. 실제 투자 정보가 아닙니다.'), how, el('div', { className: 'modes' }, over ? card(`${dayText(day)}의 판 다시 풀기`, `오늘 기록은 ${num(d.best) ? short(d.best) : '없습니다'}. 이미 본 소식이라 기록에 남지 않습니다.`, 'again') : card(can ? `${dayText(day)}의 판 이어서 하기` : `${dayText(day)}의 판`, can ? `${G.replay(day, d.moves).turn}턴까지 했습니다.` : '오늘은 누구에게나 같은 소식 10건이 나옵니다. 기록은 하루 한 번 남습니다.', 'daily', true), card('연습하기', '새 소식으로 몇 번이든 할 수 있습니다.', 'practice', over)), el('label', { className: 'free' }, box2, '연습할 때 시간 제한 없이 하기'), S.best ? p(`내 최고 기록은 ${short(S.best)}, 지금까지 ${S.plays}번 했습니다.`, 'small') : null, el('div', { className: 'acts' }, el('a', { className: 'btn', href: '/preview/#survival', textContent: '마을로 돌아가기' })));
  }
  if (kind === 'pause') fill(box, h('일시정지'), how, p('키보드에서는 왼쪽 화살표가 내린다, 아래쪽이 쉰다, 오른쪽이 오른다입니다. 숫자 1, 3, 5는 배율, H는 귀띔, P는 일시정지입니다.'), el('div', { className: 'acts' }, btn('이어서 하기', back, true), btn('그만두고 처음으로', () => { clearTimeout(timer); open('ready'); }), el('a', { className: 'btn', href: '/preview/#survival', textContent: '마을로 돌아가기' })));
  if (kind === 'help') fill(box, h('가진 돈을 모두 잃었습니다'), p(`배율 ${run.record.at(-1).mult}배로 틀려 돈이 1만 원 아래로 내려갔습니다. ${G.TURNS - run.turn}턴이 남아 있습니다.`), p('한 판에 한 번, 100만 원을 다시 받고 이어서 할 수 있습니다. 실제 투자에는 이런 기회가 없습니다.'), el('div', { className: 'acts' }, btn('100만 원 받고 이어서 하기', () => { G.help(run); if (mode === 'daily') { today(day).moves.push('b'); keep(); } sheet.close(); $('acts').children[1].focus({ preventScroll: true }); next(); }, true), btn('여기서 끝내고 결과 보기', () => { run.state = 'bust'; sheet.close(); finish(); })));
  if (!sheet.open) sheet.showModal(); (box.querySelector('.modes .main, .btn--main') ?? box.querySelector('button')).focus({ preventScroll: true }); sheet.scrollTop = 0;
}
/* 멈추면 소식을 가려서 멈춘 동안 읽을 수 없게 한다. 다시 시작할 때는 3초 이상 준다 */
function pause() { if (phase !== 'news' && phase !== 'settle' || sheet.open) return; if (phase === 'news') { cancelAnimationFrame(frame); if (!untimed) left = Math.max(0, end - performance.now()); document.body.classList.add('shut'); } open('pause'); }
function back() { sheet.close(); document.body.classList.remove('shut'); if (phase === 'news') { left = Math.max(left, 3000); go(); $('acts').children[1].focus({ preventScroll: true }); } else if (phase === 'settle' && !timer) after(); }
sheet.addEventListener('cancel', e => { e.preventDefault(); if (phase === 'news' || phase === 'settle') back(); else if (phase === 'ready' && !$('result').hidden) sheet.close(); });
const setMult = m => { if (phase !== 'news') return; mult = m; Sfx.select(); status(); }, tip = () => { if (phase !== 'news' || hinted) return; hinted = true; hintTurn = run.turn; if (mode === 'daily') { today(day).hint = true; keep(); } if (!untimed) { left = Math.max(3000, end - performance.now()); go(); } news(); status(); Sfx.select(); live($('n-hint').textContent); };
$('mults').onclick = e => { const b = e.target.closest('button'); if (b) { Sfx.init(); setMult(+b.dataset.m); } }; $('acts').onclick = e => { const b = e.target.closest('button'); if (b) { Sfx.init(); choose(+b.dataset.d); } }; $('tip').onclick = tip;
addEventListener('keydown', e => { if (sheet.open || e.ctrlKey || e.metaKey || e.altKey || phase === 'end' || phase === 'ready') return; const k = e.key.toLowerCase(), d = { arrowleft: -1, arrowdown: 0, arrowright: 1 }[k]; if (d !== undefined) { e.preventDefault(); if (!e.repeat) choose(d); } else if ('135'.includes(k)) setMult(+k); else if (k === 'h' || k === 'ㅗ') tip(); else if (k === 'p' || k === 'ㅔ' || k === 'escape') { e.preventDefault(); pause(); } });
$('menu').onclick = $('help').onclick = () => phase === 'end' ? open('ready') : pause(); $('sound').onclick = () => { S.mute = !S.mute; Sfx.muted = S.mute; keep(); $('sound').ariaPressed = String(!S.mute); Sfx.init(); Sfx.select(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }); new ResizeObserver(() => { if (phase !== 'settle') chart(); }).observe($('chart'));
sheet.addEventListener('close', () => { if (phase === 'ready' && !$('result').hidden) phase = 'end'; });
status(); document.body.classList.add('shut'); open('ready');
window.Invest = { get state() { return { phase, mode, untimed, turn: run.turn, money: run.money, state: run.state, key: run.key, left, helped: run.helped, move: now().move, save: S, records: run.record.length }; } };
