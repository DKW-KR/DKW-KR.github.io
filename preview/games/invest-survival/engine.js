// 1분 투자 서바이벌의 규칙. 화면과 분리한 순수 함수이고 금액 단위는 원이다. 10턴, 5초, 배율, 출제 순서는 공개본과 같다.
import { EVENTS } from './events.js';
export const START = 1e6, GOAL = 1e8, TURNS = 10, TURN_MS = 5000, BUST = 1e4, MULTS = [1, 3, 5];
const TIMES = ['09:02', '09:11', '09:24', '09:36', '09:45', '10:03', '10:18', '10:31', '10:47', '11:02'], PICKS = { bull: 4, bear: 4, mid: 2 }, EPOCH = Math.floor(Date.UTC(2024, 0, 1) / 864e5);
export function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function random(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuffle = (list, rng) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const kindOf = e => e.pUp >= .6 ? 'bull' : e.pUp <= .4 ? 'bear' : 'mid';
const RING = Object.fromEntries(Object.keys(PICKS).map(k => [k, shuffle(EVENTS.map((e, i) => i).filter(i => kindOf(EVENTS[i]) === k), random(hash('invest-survival-pool-v4|' + k)))]));

/* 날마다 오름 4, 내림 4, 섞임 2건을 줄 앞에서 꺼내 뒤로 보낸다. 한 판에 같은 주제와 매우 큰 등락은 하나씩만 넣는다 */
const queue = structuredClone(RING), days = [];   // 한 번 구한 날은 기억해 둔다
export function picks(day) {
  day = Math.max(0, day);
  while (days.length <= day) {
    const at = days.length, out = [], tags = new Set; let wild = false;
    for (const k in PICKS) { const taken = [], rest = []; for (const i of queue[k]) { const e = EVENTS[i]; if (taken.length < PICKS[k] && !tags.has(e.tag) && !(e.wild && wild)) { taken.push(i); tags.add(e.tag); wild ||= !!e.wild; } else rest.push(i); } while (taken.length < PICKS[k] && rest.length) { const i = rest.shift(); taken.push(i); wild ||= !!EVENTS[i].wild; } queue[k] = [...rest, ...taken]; out.push(...taken); }
    days.push(shuffle(out, random((Math.imul(at + 7, 2654435761) ^ 0x85ebca6b) >>> 0)));
  }
  return days[day];
}
export const dayIndex = key => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(key ?? ''); return m ? Math.max(0, Math.floor(Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5) - EPOCH) : 0; };
/** 날짜(YYYY-MM-DD)를 주면 그날의 판, 숫자를 주면 연습 판을 만든다 */
export function scenario(key) {
  const daily = typeof key === 'string', seed = daily ? hash('invest-survival-' + key) : key, rng = random(seed), day = daily ? dayIndex(key) : Math.floor(random((seed ^ 0x9e3779b9) >>> 0)() * 2000);
  return picks(day).map((i, k) => { const ev = EVENTS[i], up = rng() < ev.pUp, tail = rng() < .1 ? 1.28 + rng() * .34 : 1, [a, b] = up ? ev.up : ev.dn, size = Math.min(Math.abs((a + (b - a) * rng()) * tail), ev.wild ? 45 : 22); return { ev, move: up ? size : -size, time: TIMES[k] }; });
}

export const start = key => ({ key, list: scenario(key), turn: 0, money: START, peak: START, streak: 0, record: [], marks: [[START, START]], helped: false, state: 'play' });
export const bonusOf = streak => Math.min(.3, Math.max(0, (streak - 2) * .1));
/** 한 턴을 정산한다. dir 1 오른다, -1 내린다, 0 쉰다. 틀려도 가진 돈보다 많이 잃지 않는다 */
export function step(run, dir, mult, late = false) {
  const { ev, move, time } = run.list[run.turn], open = run.money, hit = dir !== 0 && dir * move > 0, bonus = hit ? bonusOf(run.streak) : 0;
  const frac = dir === 0 ? 0 : Math.min(3, Math.max(-1, (hit ? 1 : -1) * Math.abs(move) / 100 * mult * (1 + bonus))), raw = Math.max(0, open * (1 + frac)), bust = raw < BUST, close = bust ? 0 : raw;
  run.money = close; run.peak = Math.max(run.peak, close); run.streak = hit ? run.streak + 1 : 0; run.marks.push([open, close]);
  const r = { res: bust ? 'bust' : dir === 0 ? 'hold' : hit ? 'hit' : 'miss', move, frac, bonus, open, close, dir, mult, late, ev, time }; run.record.push(r); run.turn++;
  run.state = close >= GOAL ? 'goal' : bust ? !run.helped && run.turn < TURNS ? 'help' : 'bust' : run.turn >= TURNS ? 'done' : 'play'; return r;
}
/** 파산한 뒤 한 판에 한 번, 처음 돈을 다시 받는다 */
export function help(run) { run.helped = true; run.money = START; run.streak = 0; run.marks.push([START, START, true]); run.state = 'play'; }
/** 저장해 둔 선택으로 판을 되살린다. 선택은 [방향, 배율, 시간 초과] 또는 'b'(다시 받기) */
export function replay(key, moves) { const run = start(key); for (const m of moves) { if (m === 'b') { if (run.state !== 'help') break; help(run); } else { if (run.state !== 'play' || ![-1, 0, 1].includes(m?.[0]) || !MULTS.includes(m[1])) break; step(run, m[0], m[1], !!m[2]); } } return run; }
export const volatility = e => { const m = (e.up[0] + e.up[1] + Math.abs(e.dn[0]) + Math.abs(e.dn[1])) / 4; return m < 2 ? 1 : m < 4.5 ? 2 : m < 7.5 ? 3 : m < 12 ? 4 : 5; };
export const hintOf = e => ({ side: e.pUp >= .55 ? 'up' : e.pUp <= .45 ? 'down' : 'even', chance: Math.round(Math.max(e.pUp, 1 - e.pUp) * 100) });
export const GRADES = [
  [1e8, '만석꾼', '100만 원을 1억 원으로 불렸습니다.'], [3e7, '천석꾼', '30배 넘게 불렸습니다.'], [1e7, '거상', '10배 넘게 불렸습니다.'], [5e6, '대행수', '5배 넘게 불렸습니다.'], [2e6, '객주 주인', '두 배 넘게 불렸습니다.'],
  [1.2e6, '알뜰한 장사꾼', '크게 잃지 않고 조금 벌었습니다.'], [9e5, '본전', '처음 돈과 비슷하게 끝났습니다.'], [5e5, '손해 본 장사', '처음보다 줄었습니다. 배율을 낮추면 한 번 틀려도 덜 잃습니다.'], [1, '빈 지게', '절반 넘게 잃었습니다. 큰 배율은 한 번만 틀려도 크게 줄어듭니다.'], [0, '빈털터리', '가진 돈을 모두 잃었습니다.'] ];
export const gradeOf = v => GRADES.find(g => v >= g[0]) ?? GRADES.at(-1);
