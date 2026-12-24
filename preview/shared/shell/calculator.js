// 계산기 화면 공통 도구. 입력값은 이 브라우저에만 저장하고 어디로도 보내지 않는다.
export const el = (tag, p = {}, ...c) => { const n = document.createElement(tag); for (const k in p) k in n && k !== 'list' ? n[k] = p[k] : n.setAttribute(k, p[k]); n.append(...c.flat().filter(x => x !== null && x !== undefined && x !== false)); return n; };
/** 만 원 단위 금액. 0.1만 원까지 보여 준다 */
export const man = n => { const v = Math.round(n * 10) / 10; return (Object.is(v, -0) ? 0 : v).toLocaleString('ko-KR') + '만 원'; };
export const manShort = n => (Math.round(n) || 0).toLocaleString('ko-KR');
/** 큰 금액을 억과 만으로 읽어 준다. n 은 만 원 */
export const eok = n => { n = Math.round(n); const a = Math.floor(n / 1e4), b = n % 1e4; return [a && a.toLocaleString('ko-KR') + '억', (b || !a) && b.toLocaleString('ko-KR') + '만'].filter(Boolean).join(' ') + ' 원'; };
export const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, String(v)); } catch {} }, del(k) { try { localStorage.removeItem(k); } catch {} } };
/** data-k 가 붙은 칸을 저장 키와 연결하고 값이 바뀔 때마다 알려 준다 */
export function form(root, { keys, defaults, onChange }) {
  const all = [...root.querySelectorAll('[data-k]')], of = k => all.filter(n => n.dataset.k === k);
  const put = (k, v) => { for (const n of of(k)) if (n.type === 'radio') n.checked = n.value === String(v); else if (n.type === 'checkbox') n.checked = v === true || v === 'true'; else n.value = v; };
  const read = k => { const n = of(k); if (n[0].type === 'radio') return n.find(x => x.checked)?.value; if (n[0].type === 'checkbox') return n[0].checked; const s = n[0].value.trim(); return s === '' || !Number.isFinite(+s) ? null : +s; };
  const values = () => Object.fromEntries(Object.keys(keys).map(k => [k, read(k)]));
  for (const k in keys) { const s = store.get(keys[k]), n = of(k)[0], ok = s !== null && s !== '' && (n.type === 'radio' ? of(k).some(x => x.value === s) : n.type === 'checkbox' || Number.isFinite(+s)); put(k, ok ? s : defaults[k]); }
  const changed = k => { const v = read(k); if (v !== null && v !== undefined) store.set(keys[k], v); onChange(values(), k); };
  root.addEventListener('input', e => { const k = e.target.dataset?.k; if (k) changed(k); });
  root.addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (!b) return; const n = b.parentNode.querySelector('input'), s = +n.step || 1, d = +b.dataset.step, v = Number.isFinite(+n.value) ? +n.value : 0; n.value = Math.min(+n.max, Math.max(+n.min, d > 0 ? Math.floor(v / s + 1e-9) * s + s : Math.ceil(v / s - 1e-9) * s - s)); changed(n.dataset.k); });
  return { values, put, reset() { for (const k in keys) { store.del(keys[k]); put(k, defaults[k]); } onChange(values()); } };
}
/** 칸 아래에 고칠 내용을 보여 준다 */
export function showErrors(root, errors, text) {
  for (const n of root.querySelectorAll('.bad')) n.remove();
  for (const n of root.querySelectorAll('input[data-k]:not([type="radio"], [type="checkbox"])')) { const e = errors[n.dataset.k]; if (!e) { n.removeAttribute('aria-invalid'); n.removeAttribute('aria-describedby'); continue; }
    const id = 'bad-' + n.dataset.k; n.setAttribute('aria-invalid', 'true'); n.setAttribute('aria-describedby', id); n.closest('.f').append(el('p', { className: 'bad', id, textContent: text(n.dataset.k, e, n) })); n.closest('details')?.setAttribute('open', ''); }
}
export const print = () => window.print();
export async function copy(text, say) { try { await navigator.clipboard.writeText(text); say('복사했습니다. 붙여넣기 해서 쓰세요.'); } catch { say('이 브라우저에서는 자동 복사가 되지 않습니다. 아래 글을 길게 눌러 복사하세요.', true); } }
/** 휴대전화 아래쪽 결과 줄: 결과 장이 보이면 숨긴다 */
export function peek(bar, target) { new IntersectionObserver(([e]) => bar.classList.toggle('away', e.isIntersecting), { threshold: 0.05 }).observe(target); }
