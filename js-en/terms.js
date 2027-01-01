// Thuật ngữ: chữ chuyên môn xuất hiện ở đâu thì gạch chân ở đó và giải nghĩa ngay bên dưới, trên mọi trang.
import { $, $$, esc, getJSON, shuffle } from './util.js';
import { icon } from './icons.js';

let LIST = [], RX = null; const MAP = new Map(), SUBJ = ['sales', 'marketing', 'taxes', 'social'];
const hard = w => /[A-Z]{2}|\d/.test(w);   // viết tắt và mã số thì phải khớp đúng chữ hoa
export async function load() {
  LIST = await getJSON('content/_thuat-ngu.json').catch(() => []);
  for (const e of LIST) e.k ||= e.t;   // k: khoá lưu trong tiến độ, giống nhau ở hai thứ tiếng
  for (const e of LIST) for (const w of [e.t, ...(e.a || []), ...(e.b || [])]) { const q = hard(w) ? w : w.toLowerCase(); MAP.has(q) ? MAP.get(q).push(e) : MAP.set(q, [e]); }
  const all = LIST.flatMap(e => [e.t, ...(e.a || []), ...(e.b || [])]).sort((a, b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'));
  if (all.length) RX = new RegExp(`(?<![\\p{L}\\p{N}-])(?:${all.join('|')})(?![\\p{L}\\p{N}])`, 'giu');
}
// Một chữ có thể là hai từ khác nhau ở hai môn (CPA quảng cáo, CPA kế toán): ưu tiên nghĩa của môn đang mở
const find = (w, s) => { const l = MAP.get(w) || (!hard(w) && MAP.get(w.toLowerCase())) || [], hop = l.filter(e => !e.o || (e.o === 1 ? e.s === s : e.o.includes(s))); return hop.find(e => e.s === s) || hop[0] || null; };
export function inText(t, s) { const o = new Map(); if (RX) for (const m of t.matchAll(RX)) { const e = find(m[0], s); if (e) o.set(e.k, e); } return [...o.values()]; }
export const inLesson = L => inText([L.title, L.hook, L.outcome, L.idea, L.example, L.steps, L.twist, L.line, L.evidence?.finding, L.evidence?.limits, L.exercises, L.cards, L.visual].map(x => JSON.stringify(x)).join(' '), L.subject).map(e => e.k);
export const all = () => LIST;
export const get = k => LIST.find(e => e.k === k);
export const dl = l => `<dl>${l.map(e => `<div><dt>${esc(e.t)}</dt><dd>${esc(e.n)}</dd></div>`).join('')}</dl>`;

const SKIP = 'textarea,input,select,option,script,style,svg,.tnb,.tn,[data-kotn],.tag,h1 .tn';
export function mark(zone) {
  if (!RX) return;
  const s = SUBJ.find(k => zone.closest('.' + k)) || SUBJ.find(k => zone.querySelector('.player.' + k)) || null, seen = new Map($$('.tn', zone).map(x => [x.dataset.t, get(x.dataset.t)]));
  const w = document.createTreeWalker(zone, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.data.trim().length > 1 && !n.parentElement.closest(SKIP) && (n.parentElement.closest('[data-z]') || zone) === zone ? 1 : 2) }), jobs = [];
  for (let n; (n = w.nextNode());) { const own = SUBJ.find(k => n.parentElement.closest('.' + k)) || s; for (const m of n.data.matchAll(RX)) { const e = find(m[0], own); if (e && !seen.has(e.k)) { seen.set(e.k, e); jobs.push([n, m.index, m[0], e]); } } }
  const by = new Map(); for (const j of jobs) (by.get(j[0]) || by.set(j[0], []).get(j[0])).push(j);
  // Trong khung flex, mỗi mẩu chữ thành một cột riêng: gói cả câu lại trước khi tách
  for (const [n] of by) if (/flex|grid/.test(getComputedStyle(n.parentElement).display)) { const g = document.createElement('span'); n.before(g); g.append(n); }
  for (const [n, js] of by) for (const [, i, t, e] of js.sort((a, b) => b[1] - a[1])) {
    const r = n.splitText(i); r.splitText(t.length); const sp = document.createElement('span'); sp.className = 'tn'; sp.dataset.t = e.k; const calm = !n.parentElement.closest('button,a,label,summary'); if (calm) { sp.tabIndex = 0; sp.setAttribute('role', 'button'); } r.before(sp); sp.append(r);
  }
  const list = [...seen.values()].filter(Boolean); let box = [...zone.children].find(x => x.classList.contains('tnb')); const key = list.map(e => e.k).join('|');
  if (!list.length) return box?.remove();
  if (box?.dataset.k === key && zone.lastElementChild === box) return;
  if (!box) { box = document.createElement('aside'); box.className = 'tnb'; }
  box.dataset.k = key; box.innerHTML = `<h3>${icon('tn')}${zone.classList.contains('ha') ? 'Glossary' : 'Terms on this page'}</h3>${dl(list)}`; zone.append(box); requestAnimationFrame(() => zone.style.setProperty('--hb', box.offsetHeight + 'px'));
}
let mo, tm;
export function watch(app) {
  const run = () => { if (!RX) return; mo.disconnect(); try { const z = $$('[data-z]', app); (z.length ? z : [app]).forEach(mark); if (z.length) [...app.children].filter(x => x.classList.contains('tnb')).forEach(x => x.remove()); } finally { mo.observe(app, { childList: true, subtree: true, characterData: true }); } };
  mo = new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(run, 60); }); mo.observe(app, { childList: true, subtree: true, characterData: true }); run();
  const pop = document.createElement('div'); pop.className = 'tnp'; pop.hidden = true; pop.setAttribute('role', 'tooltip'); document.body.append(pop);
  const show = t => { const e = get(t.dataset.t); if (!e) return; pop.innerHTML = `<b>${esc(e.t)}</b><p>${esc(e.n)}</p>`; pop.hidden = false; const r = t.getBoundingClientRect(), w = pop.offsetWidth, z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1; pop.style.left = Math.max(10, Math.min(innerWidth / z - w - 10, r.left / z)) + 'px'; const up = r.top > innerHeight * .6; pop.style.top = up ? 'auto' : r.bottom / z + 8 + 'px'; pop.style.bottom = up ? (innerHeight - r.top) / z + 8 + 'px' : 'auto'; };
  document.addEventListener('click', e => { const t = e.target.closest?.('.tn[role=button]'); t ? show(t) : (pop.hidden = true); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') pop.hidden = true; if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('tn')) { e.preventDefault(); show(e.target); } });
  addEventListener('scroll', () => (pop.hidden = true), { passive: true });
}

// Trang tra từ, kèm lượt đố nhanh năm từ
export function page(app, P, met, count) {
  const n = LIST.filter(e => met.has(e.k)).length;
  app.innerHTML = `<section class="wrap top tn1"><h1>Glossary</h1><p>${LIST.length} terms across four subjects. ${n ? `You've met ${(n => (+n === 1 ? "# term" : "# terms").replace('#', n))(n)} in finished lessons.` : 'Terms that come up in your lessons get marked as met.'}</p><div class="tnk"><label for="tq">${icon('tim')}<input id="tq" type="text" placeholder="Find a term or meaning" autocomplete="off"></label><button class="ghost" id="do">Quick quiz, five terms</button></div><div id="dobox"></div><div id="tl" data-kotn></div></section>`;
  const draw = q => { const f = LIST.filter(e => !q || (e.t + ' ' + (e.a || []).join(' ') + ' ' + e.n).toLowerCase().includes(q)); $('#tl').innerHTML = f.length ? SUBJ.map(s => { const l = f.filter(e => e.s === s).sort((a, b) => met.has(b.k) - met.has(a.k) || a.t.localeCompare(b.t)); return l.length ? `<h2 class="${s}">${icon(s)}${esc(P[s].subject)}</h2><dl class="tl2 ${s}">${l.map(e => `<div class="${met.has(e.k) ? 'gap' : ''}"><dt>${esc(e.t)}${met.has(e.k) ? '<i>met</i>' : ''}</dt><dd>${esc(e.n)}${(e.a || []).length ? `<small>Also: ${esc(e.a.join(', '))}</small>` : ''}</dd></div>`).join('')}</dl>` : ''; }).join('') : '<p>Not here yet. Leave a note under Feedback and the professors will add it.</p>'; };
  draw(''); $('#tq').oninput = e => draw(e.target.value.trim().toLowerCase());
  $('#do').onclick = () => {
    const pool = LIST.filter(e => met.has(e.k)), src = pool.length >= 8 ? pool : LIST, qs = shuffle(src).slice(0, 5); let i = 0, ok = 0; const box = $('#dobox');
    const step = () => {
      const e = qs[i]; if (!e) { box.innerHTML = `<div class="do1"><h3>${ok}/5 right</h3><p>${ok === 5 ? 'A clean sweep.' : 'The ones you missed are explained above. Try again whenever you like.'}</p><button class="main" id="dl">Quiz again</button></div>`; $('#dl').onclick = () => $('#do').click(); return; }
      const opt = shuffle([e, ...shuffle(LIST.filter(x => x.s === e.s && x.t !== e.t)).slice(0, 3)]);
      box.innerHTML = `<div class="do1" data-kotn><small>Question ${i + 1}/5</small><p class="q">${esc(e.n.replaceAll(e.t, '…').replace(/^[A-Z][\w\s-]+: /, m => (m.split(' ').length > 2 ? '' : m)))}</p><div class="says">${opt.map(o => `<button data-t="${esc(o.t)}">${esc(o.t)}</button>`).join('')}</div><div aria-live="polite"></div></div>`;
      $$('.says button', box).forEach(b => (b.onclick = () => { const r = b.dataset.t === e.t; if (r) ok++; $$('.says button', box).forEach(x => { x.disabled = true; x.classList.add(x.dataset.t === e.t ? 'ok' : 'no'); }); box.querySelector('[aria-live]').innerHTML = `${dl(opt)}<p class="nav"><button class="main" id="dn">Next question</button></p>`; $('#dn').onclick = () => { i++; step(); }; $('#dn').focus(); }));
    }; step(); box.scrollIntoView({ block: 'nearest' });
  };
}
