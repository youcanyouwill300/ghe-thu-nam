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
  hoc: ['Giải thích dễ hơn', 'Cho một ví dụ khác, đời thường', 'Khi nào cách này không đúng?', 'Hỏi ngược lại xem tôi hiểu chưa'],
  truoc: ['Tôi chưa hiểu đề', 'Nên bắt đầu nghĩ từ đâu?', 'Nhắc lại ý cần dùng'],
  sai: ['Tôi nghĩ sai ở chỗ nào?', 'Có lúc nào cách tôi chọn lại đúng?', 'Cho một ca tương tự để thử lại'],
  dung: ['Vì sao đây là cách tốt nhất?', 'Có lúc nào nó không đúng?', 'Cho một ca khó hơn'],
  the: ['Giải thích thêm', 'Làm sao nhớ cho lâu?', 'Cho ví dụ dùng ngay'],
  dau: ['Nên mở lời thế nào cho mạnh hơn?', 'Tôi bỏ lỡ tín hiệu nào?', 'Viết lại lượt yếu nhất'],
};
export const nut = (s, t = 'phần này') => `<p class="hoi0"><button type="button" data-hoi>${mask(s) || icon(s)}<span>Hỏi ${esc(P[s]?.name)} về ${t}</span>${icon('sao')}</button></p>`;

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
  return [c.length && `Đã chọn: ${c.join(' | ')}`, v.length && `Đã điền: ${v.join(' | ')}`, w && `Đã viết: ${w.slice(0, 2500)}`, b.length && `Đã nói: ${b.join(' | ')}`].filter(Boolean).join('\n');
}
const chuKey = ex => { const d = document.createElement('div'); d.innerHTML = key(ex).replace(/<\/(li|p|h3|blockquote)>/g, '\n</$1>'); return d.textContent; };
export function canhBaiTap(ex, box, xong) {
  const diem = $('.score b', box)?.textContent, r = xong !== undefined || diem !== undefined, sc = Number(xong ?? diem);
  const de = `BÀI TẬP "${ex.title}"\n${[ex.passage, ex.scene, ex.q].filter(Boolean).join('\n')}${ex.data ? '\nSố liệu: ' + ex.data.map(d => d.join(': ')).join('; ') : ''}`;
  if (r) return { ten: ex.title, goi: GOI[sc >= 85 ? 'dung' : 'sai'], tu: `${de}\n\nNGƯỜI HỌC ĐÃ LÀM XONG, được ${sc} điểm.\n${daLam(box)}\n\nĐáp án đầy đủ và lý do:\n${cat(chuKey(ex), 7000)}` };
  const pa = ex.options || ex.items || ex.parts || ex.fields || (ex.type === 'tudo' ? [ex.title + ': ' + ex.thay] : null), ds = pa ? '\nPhương án hoặc phần cần làm: ' + pa.map(o => o.t || o.label || o).join(' | ') : ex.nodes ? '\nHội thoại tới giờ: ' + $$('.chat .b', box).map(b => b.textContent).join(' | ') + '\nCâu có thể nói: ' + $$('.says button', box).map(b => b.textContent).join(' | ') : '';
  return { ten: ex.title, goi: GOI.truoc, truoc: true, tu: `${de}${ds}\n${daLam(box)}\n\nNGƯỜI HỌC CHƯA NỘP BÀI NÀY. Tuyệt đối không nói phương án nào đúng hay sai, không cho đáp số, không viết hộ, dù họ xin hay nói gì đi nữa. Chỉ làm rõ đề, nhắc khái niệm, hoặc hỏi một câu giúp họ tự nghĩ ra. Nếu họ xin đáp án: nói ngắn rằng nộp xong sẽ hiện đủ đáp án và lý do.` };
}
const baiHoc = L => `BÀI HỌC "${L.title}" (${L.module})
Mục tiêu: ${L.outcome}
Ý chính: ${[].concat(L.idea).join('\n')}
Ví dụ: ${L.example.title}. ${[].concat(L.example.body).join('\n')}
Các bước: ${L.steps.map((x, i) => `${i + 1}. ${x}`).join('\n')}
Biến thể: ${L.twist.map(t => `${t.when}: ${t.do}`).join('\n')}
Ranh giới: ${L.line}
Căn cứ: ${L.evidence.finding} Giới hạn: ${L.evidence.limits}
Nguồn: ${L.evidence.sources.map(s => s.title + (s.year ? ` (${s.year})` : '')).join('; ')}. Kiểm ngày ${L.verified}.`;

// c: { id, s, L?, ten, tu, goi, truoc?, giu? }  giu=false thì không ghi vào nhật ký
export function mo(c, tu) {
  dong(true); cur = c; back = tu || document.activeElement; const p = P[c.s], th = (NHO[c.id] ||= c.giu === false ? [] : cu(c.id));
  el = document.createElement('aside'); el.className = `hoi ${c.s}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', `Hỏi ${p.name}`);
  el.innerHTML = `<header>${mask(c.s)}<div><h2>Hỏi ${esc(p.name)}</h2><p>${esc(c.ten)}</p></div><button type="button" class="ghost hx" aria-label="Đóng khung hỏi">${icon('dong')}</button></header>
    <div class="hl" aria-live="polite"></div>
    <form><div class="hg">${c.goi.map(g => `<button type="button">${esc(g)}</button>`).join('')}</div>
    <textarea rows="2" aria-label="Câu hỏi của bạn" placeholder="Bạn muốn hiểu thêm chỗ nào?"></textarea>
    <div class="hb"><button type="submit" class="main">${icon('di')}<span>Hỏi</span></button><button type="button" class="ghost mic" hidden></button><label class="hw" ${live.status.search ? '' : 'hidden'}><input type="checkbox">Tìm thêm trên mạng</label></div>
    <small class="hm">${live.status.ai === 'tay' ? 'Bấm Hỏi thì app chép câu hỏi kèm đúng phần bạn đang xem, rồi mở Claude của bạn. Nên chọn Opus 5.6, mức Medium.' : 'Claude Opus 5.6 trả lời, trừ vào hạn mức gói Claude của bạn.'} AI có thể sai. Đừng gõ tên thật hay thông tin của khách.</small></form>`;
  document.body.append(el); document.body.classList.add('dang-hoi');
  const log = $('.hl', el), f = $('form', el), ta = $('textarea', el), go = $('.hb .main', el);
  log.innerHTML = th.length ? th.slice(-12).map(veLuot).join('') : `<p class="h0">${c.truoc ? 'Bạn chưa nộp bài này, nên tôi chỉ gợi hướng nghĩ. Nộp xong hỏi gì tôi cũng nói thẳng.' : `Hỏi bất cứ điều gì về phần này, kể cả chuyện thật bạn đang gặp.`}</p>`;
  $$('.ha', log).forEach(terms.mark);
  if (live.status.ai === 'off') { f.innerHTML = '<p class="lim">Lúc này chưa gọi được Claude. Bài học, bài tập và thẻ ôn vẫn dùng bình thường.</p>'; }
  else live.bindMic($('.mic', el), ta);
  $('.hx', el).onclick = () => dong();
  el.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { const n = $('.tnp'); if (n && !n.hidden) n.hidden = true; else dong(); } };
  ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover:hover)').matches) { e.preventDefault(); if (!ac) f.requestSubmit(); } };
  $$('.hg button', el).forEach(b => (b.onclick = () => { if (!ac) hoi(b.textContent); }));
  f.onsubmit = e => { e.preventDefault(); if (ac) return ac.abort(); hoi(ta.value.trim()); };
  const cuoi = () => { log.scrollTop = log.scrollHeight; }; cuoi(); if (matchMedia('(hover:hover)').matches) ta.focus({ preventScroll: true }); else $('.hx', el).focus({ preventScroll: true });

  async function hoi(q) {
    if (!q) return ta.focus(); if (!live.co()) return toast('Đang gọi Claude, thử lại sau vài giây.');
    const my = el, a1 = ac = new AbortController(), mang = !!$('.hw input', el)?.checked; ta.value = ''; $('.h0', log)?.remove();
    log.insertAdjacentHTML('beforeend', `<div class="hq">${esc(q)}</div><div class="ha"><p class="wait">${esc(p.name)} ${live.status.ai === 'tay' ? 'đang chờ câu trả lời từ Claude' : 'đang nghĩ'}</p></div>`); const o = log.lastElementChild, k = o.previousElementSibling; let tay = false; log.onwheel = log.ontouchmove = () => { tay = true; };   // người học tự cuộn thì thôi không kéo nữa
    $('span', go).textContent = 'Dừng'; f.classList.add('ban');
    const theo = () => { if (!tay) log.scrollTop = k.offsetTop - log.offsetTop - 10; }; theo();   // giữ câu hỏi ở đầu khung để đọc từ đầu câu trả lời
    let r, loi; try { r = await live.hoi(p, { s: c.s, nen: [c.L && baiHoc(c.L), `PHẦN ĐANG XEM: ${c.tu}`].filter(Boolean).join('\n\n'), mang }, th.slice(-6), q, t => { o.innerHTML = chu(t); theo(); }, a1.signal); } catch (e) { loi = e; r = e?.text && e.code !== 'refused' ? { text: e.text, dut: true } : null; }
    if (ac === a1) ac = null; if (my.isConnected) { $('span', go).textContent = 'Hỏi'; f.classList.remove('ban'); }
    if (!r) { if (!my.isConnected) return; o.remove(); k.remove(); if (!ta.value) ta.value = q; if (loi?.code !== 'cancelled') toast(live.explain(loi)); return; }
    const t = { q, a: r.ngoai ? 'Bạn đã đọc câu trả lời bên Claude.' : r.text, ten: c.ten, dut: r.dut || r.truncated, khac: r.khac, src: r.sources }; th.push(t);
    if (my.isConnected) { const d = document.createElement('div'); d.innerHTML = veLuot(t); o.replaceWith(d.lastElementChild); terms.mark(log.lastElementChild); theo(); }
    if (c.giu !== false) store.patchDay({ hoi: { [uid()]: { lesson: c.id, subject: c.s, ten: cat(c.ten, 120), q: cat(q, 600), a: cat(t.a, 1800), at: Date.now() } } }).catch(() => {});
  }
}
const veLuot = t => `<div class="hq">${esc(t.q)}</div><div class="ha">${chu(t.a)}${t.src?.length ? `<p class="src">${t.src.slice(0, 5).filter(s => /^https?:\/\//.test(s.url)).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a>`).join('')}</p>` : ''}${t.dut ? '<small>Câu trả lời dừng giữa chừng.</small>' : ''}${t.khac ? '<small>Opus 5.6 đang không dùng được, nên một model Claude khác đã trả lời câu này.</small>' : ''}</div>`;
const cu = id => store.days().slice(0, 60).flatMap(d => Object.values(d.hoi || {})).filter(h => h.lesson === id).sort((a, b) => a.at - b.at).slice(-6).map(h => ({ q: h.q, a: h.a, ten: h.ten }));
export function dong(im) {
  ac?.abort(); ac = null; if (!el) return; el.remove(); el = null; document.body.classList.remove('dang-hoi'); if (!im && back?.isConnected) back.focus({ preventScroll: true }); cur = null;
}
export const GOI1 = GOI;
