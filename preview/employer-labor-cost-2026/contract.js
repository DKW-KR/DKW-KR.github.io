// 근로계약서와 교부확인서의 내용을 만든다. 화면 그리기는 app.js, 글자만 뽑기는 plain() 이 한다.
import { rules, shortOf, DAY } from './calc.js';
const N = n => Math.round(n).toLocaleString('ko-KR');
export const koDate = s => { const p = String(s || '').split('-'); return p.length === 3 ? `${+p[0]}년 ${+p[1]}월 ${+p[2]}일` : '____년 __월 __일'; };
const clock = t => t ? `${t.slice(0, 2)}시 ${t.slice(3)}분` : '____시 ____분';
/** 시작 시각에서 근로시간과 휴게시간만큼 지난 시각 */
export function endTime(start, hours, breakMin) { if (!start) return ''; const m = +start.slice(0, 2) * 60 + +start.slice(3) + Math.round(hours * 60) + breakMin, d = m % 1440; return (m >= 1440 ? '다음 날 ' : '') + `${String(Math.floor(d / 60)).padStart(2, '0')}시 ${String(d % 60).padStart(2, '0')}분`; }
/** 하루에 주어야 하는 휴게시간. 근로기준법 제54조 */
export const breakNeed = hours => hours >= 8 ? 60 : hours >= 4 ? 30 : 0;
const oneYear = (a, b) => { const s = new Date(a), e = new Date(b); if (Number.isNaN(+s) || Number.isNaN(+e)) return false; e.setUTCDate(e.getUTCDate() + 1); s.setUTCFullYear(s.getUTCFullYear() + 1); return e >= s; };

/** 계약서를 쓰기 전에 살펴볼 점. 최저임금은 계약 기간에 걸친 해마다 본다 */
export function review(s, x, c) {
  const out = [], y0 = +String(s.c_start).slice(0, 4), y1 = s.c_empType === 'regular' ? Math.max(y0, 2027) : +String(s.c_end).slice(0, 4), max = Math.max(...s.days);
  if (c.weekly > 0) for (const y of [2026, 2027]) if (y0 && y1 && y >= y0 && y <= y1) { const min = rules(y).min; if (c.minHours > 0 && shortOf(c.hourlyEq, c.minHours, min) > 0) { out.push({ id: 'min', year: y, min, b: `${y}년 최저임금 ${N(min)}원보다 적은 계약입니다`, t: `시급으로 바꾸면 ${N(Math.floor(c.hourlyEq + 1e-6))}원입니다. 최저임금보다 적게 정할 수 없으니 임금을 먼저 고치세요.` }); break; } if (s.payType === 'hourly' && s.hourly < min) { out.push({ id: 'near', year: y, min, b: `시급만 보면 ${y}년 최저임금 ${N(min)}원보다 적습니다`, t: '매달 현금으로 주는 식대와 수당을 더해 기준을 넘는 계약입니다. 식사를 음식으로 주면 더할 수 없으니 시급을 올리는 편이 안전합니다.' }); break; } }
  const need = breakNeed(max); if (need > s.c_breakMin) out.push({ id: 'break', b: `휴게시간이 ${need}분 이상이어야 합니다`, t: `하루 ${max}시간 일하는 날이 있습니다. 4시간이면 30분, 8시간이면 1시간 이상을 일하는 도중에 주어야 합니다. 2026년 12월 10일부터 4시간만 일하는 날은 직원이 분명하게 요청하면 예외로 할 수 있습니다.` });
  if (x.otClause === 'no' && (x.ot > 0 || c.overWeek > 0 || x.holDays > 0 || x.night > 0)) out.push({ id: 'ot', b: '초과근로 조항을 넣는 편이 좋습니다', t: '약속한 시간을 넘겨 일하는 때가 있다고 적으셨습니다. 단시간 직원에게 초과근로를 맡기려면 그 내용과 가산임금률을 계약서나 취업규칙에 적어야 합니다.' });
  if (!x.start && !x.starts.some(Boolean)) out.push({ id: 'time', b: '시작 시각과 끝나는 시각이 비어 있습니다', t: '왼쪽에서 시작 시각을 적으면 끝나는 시각까지 채워 드립니다. 비워 두면 인쇄한 뒤 손으로 적을 수 있습니다.' });
  if (x.breakAt && s.c_breakMin > 0) { // 휴게시간은 일하는 도중이어야 한다
    const at = t => +t.slice(0, 2) * 60 + +t.slice(3), off = DAY.filter((d, i) => { const from = x.starts[i] || x.start; if (!from || !(s.days[i] > 0)) return false; const rel = (at(x.breakAt) - at(from) + 1440) % 1440; return rel === 0 || rel >= s.days[i] * 60; });
    if (off.length) out.push({ id: 'breakAt', b: '쉬는 시각이 일하는 시간 도중이 아닌 요일이 있습니다', t: `${off.join('·')}요일입니다. 쉬는 시각을 고치거나, 요일마다 다르면 비워 두고 인쇄한 뒤 손으로 적으세요.` });
  }
  if (s.c_empType !== 'regular' && !s.c_end) out.push({ id: 'end', b: '계약이 끝나는 날이 비어 있습니다', t: '기간을 정한 계약이면 끝나는 날을 적으세요.' });
  return out;
}

export function build(s, x, c, today) {
  const R = c.rules, regular = s.c_empType === 'regular', work = DAY.map((d, i) => ({ d, h: s.days[i], at: x.starts[i] || x.start })).filter(w => w.h > 0), hours = c.weekly >= 15, over = c.overWeek > 0 || x.ot > 0 || x.night > 0 || x.holDays > 0;
  const groups = []; for (const w of work) { const g = groups.find(g => g.h === w.h && g.at === w.at); if (g) g.d.push(w.d); else groups.push({ ...w, d: [w.d] }); }
  const same = work.length && work.every(w => w.h === work[0].h) ? work[0].h : 0, cut = !regular && oneYear(s.c_start, s.c_end) && s.r_probationSimple === 'no', P = n => `100분의 ${Math.round(n * 100)}`, a = [];
  const add = (title, ...items) => a.push({ title, items: items.filter(Boolean) });
  add('계약기간', regular ? `근로개시일은 ${koDate(s.c_start)}이며, 계약기간은 정하지 않는다.` : `${koDate(s.c_start)}부터 ${koDate(s.c_end)}까지로 한다.`);
  add('근무장소와 업무', `근무장소: ${s.c_workplace}`, `업무: ${s.c_duties}`);
  add('소정근로시간과 휴게시간', `소정근로시간: ${work.length ? work.map(w => `${w.d} ${w.h}시간`).join(', ') : '협의'} (주 ${c.weekly}시간)`,
    ...(groups.length ? groups : [{ d: [], h: 0, at: '' }]).map(g => `${groups.length > 1 ? g.d.join('·') + '요일 ' : ''}시작과 끝 시각: ${clock(g.at)}부터 ${g.at ? endTime(g.at, g.h, s.c_breakMin) : '____시 ____분'}까지`),
    `휴게시간: ${s.c_breakMin > 0 ? `근무일마다 ${s.c_breakMin}분 (${x.breakAt ? `${clock(x.breakAt)}부터 ${endTime(x.breakAt, 0, s.c_breakMin)}까지` : '____시 ____분부터 ____시 ____분까지'}). 휴게시간은 근로자가 자유롭게 쓴다.` : '없음'}`,
    `근무일은 ${work.length ? work.map(w => w.d).join('·') + '요일' : '협의하여 정한 날'}이고, 그 밖의 요일은 일하지 않는 날로 한다.`);
  add('휴일', hours ? `주휴일은 매주 ${s.c_restDay || '일요일'}로 한다. 1주 소정근로일을 모두 근무하면 주휴수당(주 ${+c.holidayHours.toFixed(1)}시간분, 월 ${N(c.holidayPay)}원)을 지급한다.` : `주휴일은 매주 ${s.c_restDay || '일요일'}로 한다. 주 소정근로시간이 15시간 미만이므로 주휴수당은 지급하지 않는다.`,
    c.five && hours ? '관공서의 공휴일과 대체공휴일, 노동절(5월 1일)은 유급휴일로 한다.' : '노동절(5월 1일)은 유급휴일로 한다.');
  add('임금', `임금: ${s.payType === 'monthly' ? `월급 ${N(s.monthly)}원` : `시급 ${N(s.hourly)}원 (${same ? `일급 ${N(s.hourly * same)}원, ` : ''}월 ${N(c.monthlyWage)}원)`}`,
    `임금 구성: 기본급${s.payType === 'monthly' ? '' : '(소정근로시간 × 시급)'}${hours ? ', 주휴수당' : ''}${s.allowance > 0 ? `, 수당 월 ${N(s.allowance)}원` : ''}${s.meal > 0 ? `, 식대 월 ${N(s.meal)}원` : ''}${c.extraAll > 0 ? c.inside ? `. 월급에는 연장·야간·휴일근로수당 월 ${N(c.extraAll)}원이 들어 있다.` : ', 연장·야간·휴일근로수당(실제 일한 시간에 따라 계산)' : ''}`,
    `지급일과 방법: 매월 ${s.c_payday}일에 근로자 명의의 예금통장으로 입금한다.`);
  if (x.otClause === 'yes') add('초과근로', '사업주가 소정근로시간을 넘겨 일하게 하려면 근로자의 동의를 받는다.',
    c.five ? `넘겨 일한 시간에는 통상임금의 ${P(R.premium.over)} 이상을 더하여 지급한다. 22시부터 다음 날 06시까지 일한 시간에는 ${P(R.premium.night)} 이상을 더한다.` : '넘겨 일한 시간에도 일한 만큼 임금을 지급한다. 상시 근로자가 5명 미만이므로 근로기준법 제56조의 가산 규정은 적용되지 않는다.',
    c.five && `휴일에 일하면 8시간까지는 통상임금의 ${P(R.premium.hol)}, 8시간을 넘는 시간에는 ${P(R.premium.holOver)} 이상을 더하여 지급한다.`);
  add('연차유급휴가', !c.five ? '상시 근로자가 5명 미만이므로 근로기준법 제60조의 연차유급휴가 규정은 적용되지 않는다.' : hours ? '근로기준법 제60조에 따라 연차유급휴가를 준다. (1년 미만은 1개월 개근할 때마다 1일, 1년 이상은 15일 이상)' : '주 소정근로시간이 15시간 미만이므로 근로기준법 제60조의 연차유급휴가 규정은 적용되지 않는다.');
  add('사회보험', '사업주는 국민연금, 건강보험, 고용보험, 산재보험 가운데 관계 법령의 가입 요건에 해당하는 보험에 근로자를 가입시키고 법령에 따라 보험료를 부담한다. 근로자가 부담할 보험료는 임금에서 공제한다.');
  add('퇴직금', '1년 이상 계속 근로하고 주 소정근로시간이 15시간 이상인 경우 근로자퇴직급여 보장법에 따라 퇴직금을 지급한다.');
  if (s.c_probation === 'yes') add('수습', '수습기간은 입사일부터 3개월로 한다.', cut ? '수습기간의 임금은 약정한 임금의 100분의 90으로 한다. 다만 최저임금의 100분의 90보다 적을 수 없다.' : '수습기간에도 약정한 임금 전액을 지급한다.');
  add('그 밖의 사항', '이 계약서는 2부를 작성하여 사업주와 근로자가 각 1부씩 보관한다.', '이 계약서에 정하지 않은 사항은 근로기준법 등 관계 법령과 취업규칙에 따른다.', '취업규칙을 만들거나 바꾸면 근로자에게 알린다.');
  return { title: '근로계약서', kind: { parttime: '단시간근로자', fixed: '기간제 근로자', regular: '기간의 정함이 없는 근로자' }[s.c_empType], cut,
    owner: [['상호', s.c_bizName], ['대표자', s.c_ceo], ['주소', s.c_bizAddr], ['연락처', s.c_bizTel]], worker: [['성명', s.c_worker], ['주소', s.c_workerAddr], ['연락처', s.c_workerTel]],
    intro: '사업주와 근로자는 다음과 같이 근로조건을 정하고 이를 성실히 지키기로 약정한다.', articles: a, date: koDate(today), signs: [['사업주', s.c_ceo], ['근로자', s.c_worker]],
    receipt: { title: '근로계약서 교부확인서', rows: [['사업장명', s.c_bizName], ['대표자', s.c_ceo], ['근로자 성명', s.c_worker]], body: '위 사업주는 근로기준법 제17조에 따라 근로조건을 적은 근로계약서 1부를 위 근로자에게 교부하였음을 확인합니다.', date: koDate(today) } };
}
const CIRCLE = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫';
export const mark = i => CIRCLE[i] ?? `(${i + 1})`;
/** 한글이나 워드에 붙여 넣을 글 */
export function plain(d) {
  const rows = r => r.map(([k, v]) => `  · ${k}: ${v}`).join('\n'), sign = d.signs.map(([k, v]) => `${k}: ${v}          (서명 또는 날인)`).join('\n');
  return { contract: [`${d.title}\n[${d.kind}용]`, `■ 사업주\n${rows(d.owner)}`, `■ 근로자\n${rows(d.worker)}`, d.intro, d.articles.map((a, n) => `제${n + 1}조 (${a.title})` + (a.items.length === 1 ? ' ' + a.items[0] : a.items.map((t, i) => `\n  ${mark(i)} ${t}`).join(''))).join('\n'), `작성일: ${d.date}`, sign].join('\n\n'),
    receipt: [d.receipt.title, d.receipt.rows.map(([k, v]) => `${k}: ${v}`).join('\n'), d.receipt.body, `교부일: ${d.receipt.date}`, sign].join('\n\n') };
}
