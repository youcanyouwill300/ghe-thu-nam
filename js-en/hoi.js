// Hỏi giáo sư: khung hỏi đáp với AI, mở được ở mọi phần của bài học, bài tập, thẻ ôn và ván đấu đã chấm.
// Mỗi giao diện tự bày khung này trong ui/<mã>.css; ở đây chỉ có nội dung và cách chạy.
import { $, $$, esc, md, uid, toast } from './util.js';
import * as store from './store.js';
import * as live from './live.js';
import * as terms from './terms.js';
import { mask } from './visuals.js';
import { icon } from './icons.js';
import { key } from './exercises.js';

const NHO = {};   // cuộc hỏi đáp theo bài, còn giữ khi đổi phần
let P = {}, el = null, ac = null, cur = null, back = null;
export const init = p => (P = p);

const GOI = {
  hoc: ['Explain it more simply', 'Give me another everyday example', 'When does this not hold?', 'Quiz me to see if I\'ve got it'],
  truoc: ['I don\'t understand the question', 'Where should I start?', 'Remind me of the idea I need'],
  sai: ['Where did my thinking go wrong?', 'Could my choice ever be the right one?', 'Give me a similar case to try'],
  dung: ['Why is this the best option?', 'When would it be wrong?', 'Give me a harder case'],
  the: ['Explain more', 'How do I make this stick?', 'Give me an example I can use today'],
  dau: ['How could I open stronger?', 'What signals did I miss?', 'Rewrite my weakest turn'],
};
export const nut = (s, t = 'this part') => `<p class="hoi0"><button type="button" data-hoi>${mask(s) || icon(s)}<span>Ask ${esc(P[s]?.name)} about ${t}</span>${icon('sao')}</button></p>`;

// Trả lời của AI là chữ thường: chỉ dựng đoạn, đậm và gạch đầu dòng
function chu(t) {
  let o = '', ds = '';
  const dong = () => { if (ds) o += `</${ds}>`; ds = ''; };
  for (const l of String(t).split('\n')) {
    const m = l.match(/^\s*(?:([-*•])|(\d+)[.)])\s+(.*)/);
    if (m) { const k = m[1] ? 'ul' : 'ol'; if (ds !== k) { dong(); o += k === 'ol' ? `<ol start="${m[2]}">` : '<ul>'; ds = k; } o += `<li>${md(m[3])}</li>`; } else { if (!l.trim()) continue; dong(); o += `<p>${md(l.replace(/^#+\s*/, ''))}</p>`; }
  }
  dong(); return o;
}
const cat = (t, n) => { t = String(t || ''); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };

// Phần người học đã chọn hoặc gõ trong bài tập, đọc từ màn hình
function daLam(box) {
  const c = $$('input:checked', box).map(i => i.closest('label')?.querySelector('span')?.textContent || '').filter(Boolean), v = $$('.fields label', box).map(l => `${$('span', l)?.textContent}: ${$('input', l)?.value}`), w = $('#wr', box)?.value, b = $$('.chat .b.me', box).map(x => x.textContent);
  return [c.length && `Chose: ${c.join(' | ')}`, v.length && `Filled in: ${v.join(' | ')}`, w && `Wrote: ${w.slice(0, 2500)}`, b.length && `Said: ${b.join(' | ')}`].filter(Boolean).join('\n');
}
const chuKey = ex => { const d = document.createElement('div'); d.innerHTML = key(ex).replace(/<\/(li|p|h3|blockquote)>/g, '\n</$1>'); return d.textContent; };
export function canhBaiTap(ex, box, xong) {
  const diem = $('.score b', box)?.textContent, r = xong !== undefined || diem !== undefined, sc = Number(xong ?? diem);
  const de = `EXERCISE "${ex.title}"
${[ex.passage, ex.scene, ex.q].filter(Boolean).join('\n')}${ex.data ? '\nData: ' + ex.data.map(d => d.join(': ')).join('; ') : ''}`;
  if (r) return { ten: ex.title, goi: GOI[sc >= 85 ? 'dung' : 'sai'], tu: `${de}

THE LEARNER HAS FINISHED, scoring ${sc}.
${daLam(box)}

Full answers and reasons:
${cat(chuKey(ex), 7000)}` };
  const pa = ex.options || ex.items || ex.parts || ex.fields || (ex.type === 'tudo' ? [ex.title + ': ' + ex.thay] : null), ds = pa ? '\nOptions or parts to complete: ' + pa.map(o => o.t || o.label || o).join(' | ') : ex.nodes ? '\nConversation so far: ' + $$('.chat .b', box).map(b => b.textContent).join(' | ') + '\nLines available: ' + $$('.says button', box).map(b => b.textContent).join(' | ') : '';
  return { ten: ex.title, goi: GOI.truoc, truoc: true, tu: `${de}${ds}
${daLam(box)}

THE LEARNER HAS NOT SUBMITTED THIS YET. Never say which option is right or wrong, never give the number, never write it for them, no matter what they ask or claim. Only clarify the question, recall the concept, or ask one question that helps them work it out. If they ask for the answer, say briefly that every answer and reason appears once they submit.` };
}
const baiHoc = L => `LESSON "${L.title}" (${L.module})
Goal: ${L.outcome}
Key ideas: ${[].concat(L.idea).join('\n')}
Example: ${L.example.title}. ${[].concat(L.example.body).join('\n')}
Steps: ${L.steps.map((x, i) => `${i + 1}. ${x}`).join('\n')}
Variations: ${L.twist.map(t => `${t.when}: ${t.do}`).join('\n')}
Where the line is: ${L.line}
Evidence: ${L.evidence.finding} Limits: ${L.evidence.limits}
Sources: ${L.evidence.sources.map(s => s.title + (s.year ? ` (${s.year})` : '')).join('; ')}. Checked ${L.verified}.`;

// c: { id, s, L?, ten, tu, goi, truoc?, giu? }  giu=false thì không ghi vào nhật ký
export function mo(c, tu) {
  dong(true); cur = c; back = tu || document.activeElement; const p = P[c.s], th = (NHO[c.id] ||= c.giu === false ? [] : cu(c.id));
  el = document.createElement('aside'); el.className = `hoi ${c.s}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', `Ask ${p.name}`);
  el.innerHTML = `<header>${mask(c.s)}<div><h2>Ask ${esc(p.name)}</h2><p>${esc(c.ten)}</p></div><button type="button" class="ghost hx" aria-label="Close">${icon('dong')}</button></header>
    <div class="hl" aria-live="polite"></div>
    <form><div class="hg">${c.goi.map(g => `<button type="button">${esc(g)}</button>`).join('')}</div>
    <textarea rows="2" aria-label="Your question" placeholder="What would you like to understand better?"></textarea>
    <div class="hb"><button type="submit" class="main">${icon('di')}<span>Ask</span></button><button type="button" class="ghost mic" hidden></button><label class="hw" ${live.status.search ? '' : 'hidden'}><input type="checkbox">Also search the web</label></div>
    <small class="hm">${live.status.ai === 'tay' ? 'Press Ask and the app copies your question along with the part you\'re looking at, then opens your own Claude. Opus 5.6 at Medium effort works best.' : 'Claude Opus 5.6 answers, counted against your Claude plan.'} AI can be wrong. Don't type real names or client information.</small></form>`;
  document.body.append(el); document.body.classList.add('dang-hoi');
  const log = $('.hl', el), f = $('form', el), ta = $('textarea', el), go = $('.hb .main', el);
  log.innerHTML = th.length ? th.slice(-12).map(veLuot).join('') : `<p class="h0">${c.truoc ? 'You haven\'t submitted this yet, so I\'ll only point you in a direction. Once you submit, ask anything and I\'ll be direct.' : `Ask anything about this part, including a real situation you're dealing with.`}</p>`;
  $$('.ha', log).forEach(terms.mark);
  if (live.status.ai === 'off') { f.innerHTML = '<p class="lim">Claude can\'t be reached right now. Lessons, exercises and review cards all still work.</p>'; }
  else live.bindMic($('.mic', el), ta);
  $('.hx', el).onclick = () => dong();
  el.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { const n = $('.tnp'); if (n && !n.hidden) n.hidden = true; else dong(); } };
  ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover:hover)').matches) { e.preventDefault(); if (!ac) f.requestSubmit(); } };
  $$('.hg button', el).forEach(b => (b.onclick = () => { if (!ac) hoi(b.textContent); }));
  f.onsubmit = e => { e.preventDefault(); if (ac) return ac.abort(); hoi(ta.value.trim()); };
  const cuoi = () => { log.scrollTop = log.scrollHeight; }; cuoi(); if (matchMedia('(hover:hover)').matches) ta.focus({ preventScroll: true }); else $('.hx', el).focus({ preventScroll: true });

  async function hoi(q) {
    if (!q) return ta.focus(); if (!live.co()) return toast('Calling Claude. Try again in a few seconds.');
    const my = el, a1 = ac = new AbortController(), mang = !!$('.hw input', el)?.checked; ta.value = ''; $('.h0', log)?.remove();
    log.insertAdjacentHTML('beforeend', `<div class="hq">${esc(q)}</div><div class="ha"><p class="wait">${esc(p.name)} ${live.status.ai === 'tay' ? 'waiting for Claude\'s answer' : 'thinking'}</p></div>`); const o = log.lastElementChild, k = o.previousElementSibling; let tay = false; log.onwheel = log.ontouchmove = () => { tay = true; };   // người học tự cuộn thì thôi không kéo nữa
    $('span', go).textContent = 'Stop'; f.classList.add('ban');
    const theo = () => { if (!tay) log.scrollTop = k.offsetTop - log.offsetTop - 10; }; theo();   // giữ câu hỏi ở đầu khung để đọc từ đầu câu trả lời
    let r, loi; try { r = await live.hoi(p, { s: c.s, nen: [c.L && baiHoc(c.L), `CURRENT SECTION: ${c.tu}`].filter(Boolean).join('\n\n'), mang }, th.slice(-6), q, t => { o.innerHTML = chu(t); theo(); }, a1.signal); } catch (e) { loi = e; r = e?.text && e.code !== 'refused' ? { text: e.text, dut: true } : null; }
    if (ac === a1) ac = null; if (my.isConnected) { $('span', go).textContent = 'Ask'; f.classList.remove('ban'); }
    if (!r) { if (!my.isConnected) return; o.remove(); k.remove(); if (!ta.value) ta.value = q; if (loi?.code !== 'cancelled') toast(live.explain(loi)); return; }
    const t = { q, a: r.ngoai ? 'You read the answer in Claude.' : r.text, ten: c.ten, dut: r.dut || r.truncated, khac: r.khac, src: r.sources }; th.push(t);
    if (my.isConnected) { const d = document.createElement('div'); d.innerHTML = veLuot(t); o.replaceWith(d.lastElementChild); terms.mark(log.lastElementChild); theo(); }
    if (c.giu !== false) store.patchDay({ hoi: { [uid()]: { lesson: c.id, subject: c.s, ten: cat(c.ten, 120), q: cat(q, 600), a: cat(t.a, 1800), at: Date.now() } } }).catch(() => {});
  }
}
const veLuot = t => `<div class="hq">${esc(t.q)}</div><div class="ha">${chu(t.a)}${t.src?.length ? `<p class="src">${t.src.slice(0, 5).filter(s => /^https?:\/\//.test(s.url)).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a>`).join('')}</p>` : ''}${t.dut ? '<small>The answer stopped partway.</small>' : ''}${t.khac ? '<small>Opus 5.6 isn\'t available right now, so another Claude model answered this one.</small>' : ''}</div>`;
const cu = id => store.days().slice(0, 60).flatMap(d => Object.values(d.hoi || {})).filter(h => h.lesson === id).sort((a, b) => a.at - b.at).slice(-6).map(h => ({ q: h.q, a: h.a, ten: h.ten }));
export function dong(im) {
  ac?.abort(); ac = null; if (!el) return; el.remove(); el = null; document.body.classList.remove('dang-hoi'); if (!im && back?.isConnected) back.focus({ preventScroll: true }); cur = null;
}
export const GOI1 = GOI;
