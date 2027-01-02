// Tám dạng bài tập. mount(el, ex, ctx, done): vẽ bài, gọi done({score, detail}) đúng một lần.
import { $, $$, esc, md, fmt, clamp, words, shuffle } from './util.js';
import * as live from './live.js';
import { W } from './words.js';
import { exArt, face } from './scenes.js';
import { icon } from './icons.js';
import { baiTap, tap } from './tn.js';

const HINT_COST = 15;
const VI = ['Mất thế', 'Hơi yếu', 'Ổn', 'Nắm thế'], li = (ok, t, why, tag = '') => `<li class="${ok ? 'y' : 'n'}"><b>${tag || (ok ? 'Đúng' : 'Sai')}</b><div><p>${md(t)}</p>${why ? `<small>${md(why)}</small>` : ''}</div></li>`;
const unit = (f, n) => (f.unit === '$' ? '$' : '') + fmt(n, 2) + (f.unit && f.unit !== '$' ? ' ' + esc(f.unit) : '');
// Toàn bộ đáp án của một bài tập: phương án nào cũng có, đúng hay sai đều kèm lý do
export function key(ex) {
  const K = {
    choice: () => `<ul class="key">${ex.options.map(o => li(o.ok, o.t, o.why)).join('')}</ul>`,
    calc: () => `<ul class="key">${ex.fields.map(f => li(1, f.label, '', unit(f, f.answer))).join('')}</ul><ol>${ex.solution.map(x => `<li>${md(x)}</li>`).join('')}</ol><p><b>Con số này nói gì:</b> ${md(ex.meaning)}</p>`,
    dialogue: () => `${Object.values(ex.nodes).map(n => `<div class="nut1"><p class="cau0"><small>${esc(ex.them)}</small>${md(n.say)}</p><ul class="key">${n.options.slice().sort((a, b) => b.pts - a.pts).map(o => li(o.pts > 1, o.t, o.react, VI[o.pts])).join('')}</ul></div>`).join('')}<p><b>Rút ra:</b> ${md(ex.debrief)}</p>`,
    write: () => `<ul class="key">${ex.rubric.map(r => li(1, r.c, '', r.pts + ' điểm')).join('')}</ul><blockquote>${md(ex.model)}</blockquote>`,
    order: () => `<ol class="thu">${ex.items.map(t => `<li>${md(t)}</li>`).join('')}</ol><p>${md(ex.why)}</p>`,
    sort: () => `<ul class="key">${ex.items.map(i => li(1, i.t, i.why, esc(ex.buckets[i.b]))).join('')}</ul>`,
    spot: () => `<ul class="key">${ex.parts.filter(p => p.t.trim()).map(p => li(!p.hit, p.t.trim(), p.why || (p.hit ? '' : 'Câu này không có vấn đề.'), p.hit ? 'Có lỗi' : 'Ổn')).join('')}</ul>${ex.why ? `<p>${md(ex.why)}</p>` : ''}`,
    tudo: () => `<ul class="key">${ex.key.map(k => li(k.ok, k.t, k.why)).join('')}</ul><p><b>Rút ra:</b> ${md(ex.rut)}</p>`,
  };
  return K[ex.type]();
}
export const keyBox = (ex, open) => `<details class="keyb" ${open ? 'open' : ''}><summary>${esc(ex.title)}</summary>${ex.passage ? `<blockquote>${md(ex.passage)}</blockquote>` : ''}${ex.q ? `<p>${md(ex.q)}</p>` : ''}${key(ex)}</details>`;
const NUDGE = ['Tự làm trước, đừng hỏi AI khác. Cảm giác khó lúc này chính là phần đang học.', 'Đoán sai rồi sửa vẫn nhớ lâu hơn nhìn đáp án ngay. Cứ thử trước.', 'Lấy đáp án từ AI thì xong bài nhưng không giữ lại được gì.', 'Chưa chắc cũng trả lời. Não ghi nhớ lúc nó phải lục tìm.'];
export const TYPE = { choice: 'Chọn nước đi', calc: 'Tính', dialogue: 'Hội thoại', write: 'Tự viết', order: 'Xếp thứ tự', sort: 'Phân loại', spot: 'Bắt lỗi', tudo: 'Thử tay' };

export function mount(el, ex, ctx, done) {
  let hinted = false, over = false;
  const canSpeak = ex.type === 'write' && ex.voice;
  el.innerHTML = `<article class="ex x-${ex.type}"><header>${exArt(ex.type)}<div><span class="tag">${canSpeak ? 'Tập nói' : TYPE[ex.type]}</span><h2>${esc(ex.title)}</h2></div></header>
    <p class="nudge">${NUDGE[(ctx.i || 0) % NUDGE.length]}</p>
    <div data-tap></div>${ex.passage ? `<blockquote>${md(ex.passage)}</blockquote>` : ''}${ex.q ? `<p class="q">${md(ex.q)}</p>` : ''}
    <div class="body"></div><div class="fb" aria-live="polite"></div>
    <footer><button class="ghost hint">Xin gợi ý (−${HINT_COST} điểm)</button><span></span><button class="go main">Trả lời</button></footer></article>`;
  const body = $('.body', el), fb = $('.fb', el), go = $('.go', el), hb = $('.hint', el), phim = ctx.lesson ? tap($('[data-tap]', el), ex, ctx.lesson, ctx.canh) : null;
  hb.onclick = () => { hinted = true; hb.outerHTML = `<p class="hinted">Gợi ý: ${md(ex.hint)}</p>`; };
  const finish = (raw, detail = {}) => {
    if (over) return; over = true;
    const score = clamp(Math.round(raw - (hinted ? HINT_COST : 0)), 0, 100);
    $('.hint', el)?.remove();
    fb.insertAdjacentHTML('afterbegin', `<p class="score ${score >= 85 ? 'hi' : score >= 60 ? 'mid' : 'lo'}" style="--s:${score}"><b>${score}</b> ${W().pts}${hinted ? ' (đã trừ gợi ý)' : ''}</p>`);
    go.textContent = ctx.last ? 'Xong phần luyện' : 'Bài tiếp theo'; go.disabled = false;
    go.onclick = () => done({ score, hinted, ...detail });
    fb.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  };
  T[ex.type]({ ex, ctx, el, body, fb, go, finish, phim });
}

// Con số đầu tiên bạn điền đặt cạnh đáp số, cùng một thước
const soSanh = (ex, mine) => { if (ex.fields.some(f => f.answer < 0) || mine.some(n => n < 0)) return ''; return `<div class="v-bars ss">${ex.fields.map((f, i) => { const m = Math.max(f.answer, mine[i]) || 1; return `<p>${esc(f.label)}</p><div><span>Bạn</span><i><b style="width:${100 * mine[i] / m}%"></b></i><em>${unit(f, mine[i])}</em></div><div class="hot"><span>Đáp số</span><i><b style="width:${100 * f.answer / m}%"></b></i><em>${unit(f, f.answer)}</em></div>`; }).join('')}</div>`; };
const T = {
  // Thực hành tự do: giáo sư viết mô-đun riêng trong _tn/, tự vẽ, tự chấm. Xem docs/HINH-THUC.md
  tudo({ ex, ctx, body, fb, go, finish }) {
    go.hidden = true;
    baiTap(body, ex, ctx.lesson, (d, o = {}) => { fb.innerHTML = `${o.html || ''}<details class="keyb" open><summary>Mọi cách làm và lý do</summary>${key(ex)}</details>`; go.hidden = false; if (d === null) { go.textContent = 'Bài tiếp theo'; go.disabled = false; return finish(60, { self: true }); } finish(d, { answer: o.answer }); });
  },

  choice({ ex, body, fb, go, finish }) {
    const kind = ex.multi ? 'checkbox' : 'radio'; let tries = 0;
    body.innerHTML = `${ex.multi ? '<p class="note">Chọn tất cả ý đúng.</p>' : ''}<div class="opts">${ex.options.map((o, i) => `<label data-k="${'ABCDEFG'[i]}"><input type="${kind}" name="o" value="${i}"><span>${md(o.t)}</span></label>`).join('')}</div>`;
    const labels = $$('label', body), picked = () => $$('input:checked', body).map(i => +i.value);
    go.disabled = true; body.onchange = () => (go.disabled = !picked().length);
    const reveal = () => labels.forEach((l, i) => { const o = ex.options[i]; l.classList.add(o.ok ? 'ok' : 'no'); $('input', l).disabled = true; if (!$('small', l)) l.insertAdjacentHTML('beforeend', `<small>${md(o.why)}</small>`); });
    go.onclick = () => {
      const p = picked(); tries++;
      if (ex.multi) { const right = ex.options.filter((o, i) => !!o.ok === p.includes(i)).length; reveal(); return finish(100 * Math.max(0, 2 * right / ex.options.length - 1)); }
      const i = p[0], o = ex.options[i];
      if (o.ok) { fb.innerHTML = ''; reveal(); return finish(tries === 1 ? 100 : 50); }
      if (tries === 1 && ex.options.length > 2) {
        labels[i].classList.add('no'); $('input', labels[i]).disabled = true; $('input', labels[i]).checked = false;
        labels[i].insertAdjacentHTML('beforeend', `<small>${md(o.why)}</small>`); $('span', labels[i]).dataset.l1 = 'Bạn chọn lần đầu';
        fb.innerHTML = '<p class="retry">Chưa đúng. Đọc lý do rồi chọn lại, còn nửa số điểm.</p>'; go.disabled = true; return;
      }
      fb.innerHTML = ''; reveal(); $('span', labels[i]).dataset.l1 = tries > 1 ? 'Bạn chọn lần hai' : 'Bạn đã chọn'; finish(0);
    };
  },

  calc({ ex, body, fb, go, finish }) {
    let tries = 0, first = null; const got = ex.fields.map(() => 0);
    body.innerHTML = `${ex.data ? `<dl class="data">${ex.data.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      <div class="fields">${ex.fields.map((f, i) => `<label for="cf${i}"><span>${esc(f.label)}</span><span class="inp">${f.unit === '$' ? '$' : ''}<input id="cf${i}" inputmode="decimal" autocomplete="off" placeholder="0">${f.unit && f.unit !== '$' ? esc(f.unit) : ''}</span></label>`).join('')}</div>`;
    const ins = $$('input', body);
    const read = s => { const t = s.replace(/[$,%\s]/g, '').replace('−', '-'); return t && /^-?\d*\.?\d+$/.test(t) ? Number(t) : NaN; };
    const upd = () => (go.disabled = ins.some(i => !i.disabled && Number.isNaN(read(i.value)))); upd(); body.oninput = upd;
    body.onkeydown = e => { if (e.key === 'Enter' && !go.disabled) go.click(); };
    go.onclick = () => {
      tries++; first ||= ins.map(x => read(x.value));
      ins.forEach((inp, i) => {
        if (inp.disabled) return;
        const f = ex.fields[i], ok = Math.abs(read(inp.value) - f.answer) <= f.tol + 1e-9, box = inp.closest('label');
        box.classList.toggle('no', !ok); box.classList.toggle('ok', ok);
        if (ok) { got[i] = tries === 1 ? 1 : 0.5; inp.disabled = true; }
      });
      if (ins.some(i => !i.disabled) && tries === 1) { fb.innerHTML = `<p class="retry">Đúng ${got.filter(Boolean).length}/${ins.length} ô. Soát lại ô đỏ, còn nửa số điểm.</p>`; return; }
      ins.forEach((inp, i) => { if (!inp.disabled) { inp.disabled = true; inp.closest('label').insertAdjacentHTML('beforeend', `<small>Đáp số: ${esc(ex.fields[i].unit === '$' ? '$' : '')}${fmt(ex.fields[i].answer, 2)}${ex.fields[i].unit && ex.fields[i].unit !== '$' ? ' ' + esc(ex.fields[i].unit) : ''}</small>`); } });
      fb.innerHTML = `<div class="sol">${soSanh(ex, first)}<h3>Cách tính</h3><ol>${ex.solution.map(s => `<li>${md(s)}</li>`).join('')}</ol><p><b>Con số này nói gì:</b> ${md(ex.meaning)}</p></div>`;
      finish(100 * got.reduce((a, b) => a + b, 0) / got.length);
    };
  },

  dialogue({ ex, body, fb, go, finish, phim }) {
    let pts = 0, best = 0; go.hidden = true;
    let the = 0; body.innerHTML = `<p class="scene">${md(ex.scene)}</p><div class="doi"><span class="ai" data-kotn>${face('Bạn', 2)}<small>Bạn</small></span><div class="the" role="img" aria-label="Thế trận"><i style="--t:0"></i></div><span class="ai kia" data-kotn>${face(ex.them, 1)}<small>${esc(ex.them.split(',')[0])}</small></span></div><div class="chat"></div><div class="says"></div>`;
    const chat = $('.chat', body), says = $('.says', body);
    const step = id => {
      const n = ex.nodes[id];
      chat.insertAdjacentHTML('beforeend', `<div class="b them"><small>${esc(ex.them)}</small>${md(n.say)}</div>`);
      const opts = shuffle(n.options); best += Math.max(...opts.map(o => o.pts));
      says.innerHTML = '<p class="note">Bạn nói gì?</p>' + opts.map((o, i) => `<button data-i="${i}">${md(o.t)}</button>`).join('');
      says.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        const o = opts[b.dataset.i]; pts += o.pts; the = clamp(the + (o.pts - 1.5) * .3, -1, 1); $('.the i', body).style.setProperty('--t', the); $('.ai.kia svg', body).outerHTML = face(ex.them, o.pts); $('.ai svg', body).outerHTML = face('Bạn', o.pts > 1 ? 3 : 0);
        chat.insertAdjacentHTML('beforeend', `<div class="b me">${md(o.t)}</div><p class="react p${o.pts}"><b>${VI[o.pts] || ''}</b> ${md(o.react)}</p>`);
        if (o.next === 'end') { says.remove(); fb.innerHTML = `<div class="sol"><h3>Rút ra</h3><p>${md(ex.debrief)}</p></div><details class="keyb" open><summary>Mọi câu bạn có thể nói, và người kia sẽ phản ứng ra sao</summary>${key(ex)}</details>`; go.hidden = false; finish(best ? 100 * pts / best : 0); } else { step(o.next); phim?.noi(o.next, o.pts); }
      };
    };
    step(ex.start);
  },

  write({ ex, ctx, body, fb, go, finish }) {
    const min = ex.minWords || 20; let pasted = false, ac;
    body.innerHTML = `<textarea id="wr" rows="7" placeholder="${ex.voice ? 'Nói to thành tiếng, hoặc gõ đúng như bạn sẽ nói' : 'Viết bằng lời của bạn'}"></textarea><p class="wc"><button class="ghost mic" hidden>Nói</button><span></span></p>`;
    const ta = $('textarea', body), wc = $('.wc span', body);
    ta.value = ctx.draft?.get?.() || '';
    live.bindMic($('.mic', body), ta);
    const upd = () => { const n = words(ta.value); wc.textContent = n < min ? `${n}/${min} từ tối thiểu` : `${n} từ`; go.disabled = n < min; ctx.draft?.set?.(ta.value); };
    ta.oninput = upd; upd();
    ta.onpaste = e => { if ((e.clipboardData?.getData('text') || '').length > 120) { pasted = true; fb.innerHTML = '<p class="retry">Bạn vừa dán một đoạn dài. Nếu nó đến từ AI khác thì điểm này không nói gì về bạn. Thử tự viết lại nhé.</p>'; } };
    const model = () => `<details class="keyb" open><summary>Bài mẫu của giáo sư</summary><p>${md(ex.model)}</p></details>`;
    const self = why => {
      fb.innerHTML = `${why ? `<p class="retry">${esc(why)}</p>` : ''}<div class="sol"><h3>Tự chấm theo tiêu chí</h3><p>So với bài mẫu, chỉ tick điều bạn <b>thật sự</b> đã viết ra.</p><blockquote>${md(ex.model)}</blockquote><div class="opts">${ex.rubric.map((r, i) => `<label><input type="checkbox" value="${i}"><span>${md(r.c)} (${r.pts} điểm)</span></label>`).join('')}</div></div>`;
      go.textContent = 'Chốt điểm tự chấm'; go.disabled = false;
      go.onclick = () => { const max = ex.rubric.reduce((a, r) => a + r.pts, 0), s = $$('.sol input:checked', fb).reduce((a, i) => a + ex.rubric[+i.value].pts, 0); $$('.sol input', fb).forEach(i => (i.disabled = true)); finish(100 * s / max, { answer: ta.value.slice(0, 1500), self: true, pasted }); };
    };
    go.textContent = 'Nộp bài';
    go.onclick = async () => {
      ta.readOnly = true; go.disabled = true;
      if (!live.co()) return self();
      if (live.status.ai === 'tay') {
        fb.innerHTML = '<div class="sol"><h3>Chấm bằng cách nào?</h3><p>Claude chấm theo đúng tiêu chí của bài và viết lại câu yếu nhất. Tự chấm thì so với bài mẫu, nhanh hơn.</p><p class="row"><button type="button" class="main" data-c="1">Nhờ Claude chấm</button><button type="button" class="ghost" data-c="">Tự chấm</button></p></div>';
        if (!await new Promise(r => $$('[data-c]', fb).forEach(b => (b.onclick = () => r(b.dataset.c))))) return self();
      }
      fb.innerHTML = `<p class="wait">${esc(ctx.prof.name)} đang đọc bài của bạn</p>`; ac = new AbortController();
      try {
        const g = await live.grade(ctx.prof, ctx.lesson, ex, ta.value, ac.signal);
        if (!fb.isConnected) return;
        fb.innerHTML = `<div class="sol"><h3>${esc(ctx.prof.name)} chấm</h3><ul class="rub">${g.items.map(r => `<li><b>${r.got}/${r.max}</b><span>${esc(r.c)}<small>${esc(r.note)}</small></span></li>`).join('')}</ul>${g.good ? `<p><b>Được:</b> ${esc(g.good)}</p>` : ''}${g.fix ? `<p><b>Sửa trước tiên:</b> ${esc(g.fix)}</p>` : ''}${g.rewrite ? `<p><b>Thử viết thế này:</b> ${esc(g.rewrite)}</p>` : ''}</div>${model()}`;
        finish(g.score, { answer: ta.value.slice(0, 1500), pasted });
      } catch (e) { if (fb.isConnected) self(live.explain(e) + ' Tạm thời bạn tự chấm.'); }
    };
  },

  order({ ex, body, fb, go, finish }) {
    let mixed = shuffle(ex.items); if (mixed.every((x, i) => x === ex.items[i])) mixed = [...mixed.slice(1), mixed[0]];
    const seq = [];
    body.innerHTML = `<p class="note">Bấm theo thứ tự từ đầu tới cuối. Bấm lại để bỏ.</p><div class="ord">${mixed.map((t, i) => `<button data-i="${i}"><i></i><span>${md(t)}</span></button>`).join('')}</div>`;
    const bs = $$('.ord button', body);
    const draw = () => { bs.forEach((b, i) => { const p = seq.indexOf(i); $('i', b).textContent = p < 0 ? '' : p + 1; b.classList.toggle('on', p >= 0); }); go.disabled = seq.length < bs.length; };
    draw();
    bs.forEach((b, i) => (b.onclick = () => { const p = seq.indexOf(i); p < 0 ? seq.push(i) : seq.splice(p, 1); draw(); }));
    go.onclick = () => {
      const pos = seq.map(i => ex.items.indexOf(mixed[i])); let good = 0, all = 0;
      for (let a = 0; a < pos.length; a++) for (let b = a + 1; b < pos.length; b++) { all++; if (pos[a] < pos[b]) good++; }
      bs.forEach((b, i) => { b.disabled = true; b.classList.add(ex.items.indexOf(mixed[i]) === seq.indexOf(i) ? 'ok' : 'no'); });
      fb.innerHTML = `<div class="sol"><h3>Thứ tự đúng</h3><ol class="thu">${ex.items.map((t, i) => { const at = seq.findIndex(k => mixed[k] === t); return `<li class="${at === i ? 'y' : 'n'}">${md(t)}<small>${at === i ? 'Bạn đặt đúng chỗ' : `Bạn đặt thứ ${at + 1}`}</small></li>`; }).join('')}</ol><p>${md(ex.why)}</p></div>`;
      finish(100 * Math.max(0, 2 * good / all - 1));
    };
  },

  sort({ ex, body, go, finish }) {
    const items = shuffle(ex.items);
    body.innerHTML = `<div class="srt">${items.map((t, i) => `<fieldset><legend>${md(t.t)}</legend><div>${ex.buckets.map((b, j) => `<label><input type="radio" name="s${i}" value="${j}"><span>${esc(b)}</span></label>`).join('')}</div></fieldset>`).join('')}</div>`;
    const pick = i => $(`input[name=s${i}]:checked`, body);
    go.disabled = true; body.onchange = () => (go.disabled = items.some((_, i) => !pick(i)));
    go.onclick = () => {
      let ok = 0;
      $$('fieldset', body).forEach((f, i) => { const right = +pick(i).value === items[i].b; if (right) ok++; f.classList.add(right ? 'ok' : 'no'); f.insertAdjacentHTML('beforeend', `<small>${right ? '' : `<b>${esc(ex.buckets[items[i].b])}.</b> `}${md(items[i].why)}</small>`); $$('input', f).forEach(x => (x.disabled = true)); });
      finish(100 * ok / items.length);
    };
  },

  spot({ ex, body, fb, go, finish }) {
    const n = ex.parts.filter(p => p.hit).length;
    body.innerHTML = `<p class="note">Bấm vào chỗ bạn nghi. Có ${n} chỗ.</p><p class="spt">${ex.parts.map((p, i) => `<button data-i="${i}" aria-pressed="false">${md(p.t)}</button>`).join(' ')}</p>`;
    const bs = $$('.spt button', body), on = () => bs.filter(b => b.getAttribute('aria-pressed') === 'true');
    go.disabled = true;
    bs.forEach(b => (b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); go.disabled = !on().length; }));
    go.onclick = () => {
      const sel = on().map(b => +b.dataset.i), hits = sel.filter(i => ex.parts[i].hit).length, wrong = sel.length - hits;
      bs.forEach((b, i) => { b.disabled = true; if (ex.parts[i].hit) b.classList.add('ok'); else if (sel.includes(i)) b.classList.add('no'); });
      fb.innerHTML = `<div class="sol"><h3>Bắt được ${hits}/${n}${wrong ? `, bắt nhầm ${wrong}` : ''}</h3><p>Xem lại từng câu, cả câu có lỗi lẫn câu không lỗi:</p>${key(ex)}</div>`;
      finish(100 * Math.max(0, hits - wrong) / n);
    };
  },
};
