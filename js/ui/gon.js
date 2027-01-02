// GỌN: bàn làm việc ba cột. Cây bài bên trái, tài liệu ở giữa, số liệu bên phải. Ctrl K tìm mọi thứ, phím số để trả lời.
import { icon, esc, md, plan, cta, news, miss, notes, event, link, pct, muc, han } from '../ui.js';
import { all } from '../terms.js';
import { fmt } from '../util.js';

const CH = { sales: 'S', marketing: 'M', taxes: 'T', social: 'N', boss: 'Q' }, ngang = (n, m = 100) => `<i class="vt" style="--p:${pct(n, m)}%"></i>`;
const chu = (k, c = '') => `<span class="ct ${k} ${c}" aria-hidden="true">${CH[k]}</span>`;
const kd = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('đ', 'd');
let IX = [], NV = [], dlg, off = [];
function mo() {
  if (dlg?.open) return;
  dlg = document.createElement('dialog'); dlg.className = 'lenh'; dlg.setAttribute('aria-label', 'Tìm nhanh');
  dlg.innerHTML = `<label>${icon('tim')}<input type="search" placeholder="Tìm bài, thuật ngữ, trang" aria-label="Tìm" autocomplete="off"></label><ul role="listbox"></ul><p>${icon('len')} chọn, Enter mở, Esc đóng</p>`;
  document.body.append(dlg); const q = dlg.querySelector('input'), u = dlg.querySelector('ul'); let at = 0, rs = [];
  const ve = () => {
    const k = kd(q.value.trim()), hop = t => kd(t).includes(k);
    rs = [...NV.filter(n => !k || hop(n[1])).map(n => ({ i: n[2], t: n[1], n: 'Trang', h: '#' + n[0] })), ...(k ? IX.filter(l => hop(l.title) || hop(l.module)).map(l => ({ i: l.subject, t: l.title, n: l.module, h: '#hoc-' + l.id })) : []), ...(k ? all().filter(e => hop(e.t)).map(e => ({ i: 'tn', t: e.t, n: e.n, h: '#thuat-ngu' })) : [])].slice(0, 9);
    at = Math.min(at, Math.max(0, rs.length - 1));
    u.innerHTML = rs.map((r, i) => `<li role="option" aria-selected="${i === at}"><a href="${r.h}">${icon(r.i)}<span><b>${esc(r.t)}</b><small>${esc(r.n)}</small></span></a></li>`).join('') || '<li class="kh0">Không thấy gì khớp.</li>';
  };
  q.oninput = () => { at = 0; ve(); };
  dlg.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : rs.length - 1)) % Math.max(1, rs.length); ve(); } if (e.key === 'Enter' && rs[at]) { e.preventDefault(); location.hash = rs[at].h; dlg.close(); } };
  dlg.onclick = e => { if (e.target === dlg || e.target.closest('a')) dlg.close(); }; dlg.onclose = () => { dlg.remove(); dlg = null; };
  ve(); dlg.showModal(); q.focus();
}
// Phím số chọn đáp án, Enter đi tiếp; không giành phím khi đang gõ chữ
function phim(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return mo(); }
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  const go = /^(TEXTAREA|SELECT)$/.test(e.target.tagName) || (e.target.tagName === 'INPUT' && !/radio|checkbox/.test(e.target.type)); if (go) return;
  const z = [...document.querySelectorAll('#stage .step')].at(-1); if (!z) { if (e.key === '/') { e.preventDefault(); mo(); } return; }
  if (/^[1-9]$/.test(e.key)) { const o = [...z.querySelectorAll('.opts input:not(:disabled),.says button:not(:disabled)')][e.key - 1]; if (o) { e.preventDefault(); o.click(); } }
  if (e.key === 'Enter' && !/^(BUTTON|A|SUMMARY)$/.test(e.target.tagName) && e.target.getAttribute('role') !== 'button') { const b = z.querySelector('.go:not(:disabled):not([hidden]),.nx:not(:disabled)'); if (b) { e.preventDefault(); b.click(); } }
}
const dung = () => { document.addEventListener('keydown', phim); off = [() => document.removeEventListener('keydown', phim)]; };
export default {
  feed: true, feedTop: 72,
  shell: N => { NV = N; return `<header class="g0"><a class="brand" href="#ban">Ghế Thứ Năm</a><nav aria-label="Chính">${N.filter(n => !['giao-dien', 'tai-khoan'].includes(n[0])).map(n => link(n)).join('')}</nav><button type="button" class="timk">${icon('tim')}<span>Tìm</span><kbd>Ctrl K</kbd></button><a class="mt2" href="#giao-dien" aria-label="Đổi giao diện">${icon('gd')}</a>${N.some(n => n[0] === 'tai-khoan') ? `<a class="mt2" href="#tai-khoan" aria-label="Tài khoản">${icon('tk')}</a>` : ''}<button type="button" class="mnu" aria-label="Mở danh mục" aria-expanded="false">${icon('menu')}</button></header>`; },
  bind: s => { s.querySelector('.timk').onclick = mo; const m = s.querySelector('.mnu'), g = s.querySelector('.g0'), dat = v => { g.classList.toggle('hien', v); m.setAttribute('aria-expanded', v); }; m.onclick = () => dat(!g.classList.contains('hien')); g.querySelector('nav').onclick = () => dat(false); dung(); },
  phim: dung,
  leave: () => { off.forEach(f => f()); off = []; dlg?.close(); },
  onRoute: (h, { index }) => { IX = index; },
  avatar: chu, hero: k => chu(k, 'to1'),
  home: D => `<div class="g3"><aside class="cay" aria-label="Danh mục bài"><h2>Bài học <em>${D.total}/${D.lessons}</em></h2>${D.next.map(x => `<details ${x.lead ? 'open' : ''}><summary>${icon(x.s)}<b>${esc(x.subject)}</b><em>${x.count}/${x.all}</em></summary><ol>${D.index.filter(l => l.subject === x.s).map(l => { const r = D.done[l.id]?.[0]; return `<li><a href="#hoc-${l.id}" ${l.id === x.id ? 'class="ke"' : ''}><span>${esc(l.title.split(':')[0])}</span><em>${r ? r.score : l.id === x.id ? 'tiếp' : ''}</em></a></li>`; }).join('')}</ol><a class="lnk" href="#${x.s}">Trang môn này</a></details>`).join('')}</aside>
    <section class="tai"><p class="ng">${D.date}</p><h1>${D.hello}</h1><p class="l0">${D.sub}</p>${event(D)}${notes(D)}<div class="hd1"><h2>Hôm nay</h2><em>${D.mins ? `còn ${D.mins} phút` : 'xong'}</em></div>${plan(D)}<p class="row">${cta(D)}</p>
      <h2>Bốn môn</h2><table class="b4"><thead><tr><th>Môn</th><th>Bài kế tiếp</th><th>Tiến độ</th><th>Nhớ</th><th>Điểm</th></tr></thead><tbody>${D.next.map(x => `<tr class="${x.s}"><th scope="row"><a href="#${x.s}">${icon(x.s)}${esc(x.subject)}</a></th><td><a href="${x.href}">${esc(x.title)}</a>${x.moi ? ' <em class="moi1">Mới</em>' : ''}<small>${x.min ? x.min + ' phút' : ''}</small></td><td>${x.count}/${x.all}${ngang(x.count, x.all)}</td><td>${x.keep == null ? '–' : x.keep + '%'}</td><td>${x.avg ?? '–'}</td></tr>`).join('')}</tbody></table>
      ${D.nu ? `<section class="gc" data-z><h2>${icon('tin')}Ghi chú trong ngày</h2>${news(D)}</section>` : ''}${D.ms.length ? `<section id="viec"><h2>${icon('viec')}Việc ngoài đời chờ kể lại</h2>${miss(D)}</section>` : ''}</section>
    <aside class="soi" aria-label="Số liệu"><h2>Số liệu</h2><dl><dt>Bài hôm nay</dt><dd>${D.n} / 5${ngang(D.n, 5)}</dd><dt>Ngày liên tiếp</dt><dd>${D.streak}</dd><dt>Còn nhớ</dt><dd>${D.keep == null ? '–' : D.keep + '%' + ngang(D.keep)}</dd><dt>Điểm trung bình</dt><dd>${D.avgAll ?? '–'}</dd><dt>Thẻ đang giữ</dt><dd>${D.cards}</dd><dt>Thuật ngữ đã gặp</dt><dd>${D.terms}</dd></dl>
      <h2>Thẻ ôn 14 ngày tới</h2><svg class="dg" viewBox="0 0 280 84" role="img" aria-label="${D.fc.reduce((a, b) => a + b, 0)} thẻ trong 14 ngày tới">${(m => `<path d="M0 70 ${D.fc.map((n, i) => `L${i * 21.5} ${70 - 56 * n / m}`).join(' ')} L279 70Z" class="vung"/><path d="${D.fc.map((n, i) => `${i ? 'L' : 'M'}${i * 21.5} ${70 - 56 * n / m}`).join(' ')}" class="duong"/><text x="0" y="83">hôm nay</text><text x="279" y="83" text-anchor="end">+13 ngày</text><text x="279" y="11" text-anchor="end">cao nhất ${m}</text>`)(Math.max(1, ...D.fc))}</svg>
      <h2>Thành phố</h2><a class="tp0" href="#thanh-pho"><span data-city="nho"></span><b>${esc(D.K.bac.ten)}</b><small>${fmt(D.K.dan)} cư dân, ${D.K.so} công trình</small></a></aside></div>`,
  // Trang môn: bảng bài lọc được, thông tin môn nằm cột trái
  mon: M => `<div class="g2 g-m"><aside class="ml"><a href="#ban">${icon('lui')}Trang chính</a><b>${esc(M.subject)}</b><p class="g-l">${esc(M.line)}</p><dl><dt>Đã học</dt><dd>${M.n} / ${M.list.length}${ngang(M.n, M.list.length)}</dd><dt>Còn nhớ</dt><dd>${M.nho == null ? '–' : M.nho + '%'}</dd><dt>Giáo sư</dt><dd>${esc(M.name)}</dd></dl>${M.next ? `<a class="btn" href="${M.next.href}">Bài kế tiếp</a>` : ''}</aside>
    <article><div class="hd1"><h1>Bài học</h1><div class="loc" role="group" aria-label="Lọc bài">${[['', 'Tất cả'], ['chua', 'Chưa học'], ['xong', 'Đã học']].map(([v, t], i) => `<button type="button" data-loc="${v}" aria-pressed="${!i}">${t}</button>`).join('')}</div></div>${M.lim}
    <table class="b4 g-b"><thead><tr><th>#</th><th>Bài</th><th>Phần</th><th>Phút</th><th>Điểm</th></tr></thead><tbody>${M.list.map(l => `<tr data-t="${l.r != null ? 'xong' : 'chua'}" class="${l.ke ? 'ke' : ''}"><td>${l.stt}</td><td><a href="${l.href}">${esc(l.title)}</a>${l.moi ? ' <em class="moi1">Mới</em>' : ''}${l.exp ? `<small>${han(l)}</small>` : ''}</td><td>${esc(l.module)}</td><td>${l.minutes}</td><td>${l.r ?? (l.ke ? 'tiếp' : '–')}</td></tr>`).join('')}</tbody></table>
    <section id="tool"></section><h2>${M.dau}</h2><div id="sps"></div><div id="nextup"></div></article></div>`,
  cas: l => `<table class="b4 g-b g-d"><thead><tr><th>Tình huống</th><th>Đối thủ</th><th>Mức</th><th>Lượt</th><th>Cao nhất</th></tr></thead><tbody>${l.map(x => `<tr data-t="${x.s}"><td><a href="${x.href}">${esc(x.title)}</a></td><td>${esc(x.type)}</td><td>${muc(x.level)}</td><td>${x.turns}</td><td>${x.best ?? '–'}</td></tr>`).join('')}</tbody></table>`,
  dau(T) { return `<div class="g-dau"><header><div><h1>${T.h}</h1><p>${T.p}</p></div>${T.btn}</header>${T.lim}<div class="loc" role="group" aria-label="Lọc môn"><button type="button" data-loc="" aria-pressed="true">Tất cả ${T.all.reduce((a, g) => a + g.l.length, 0)}</button>${T.all.map(g => `<button type="button" data-loc="${g.s}" aria-pressed="false">${icon(g.s)}${esc(g.subject)}</button>`).join('')}</div>${this.cas(T.all.flatMap(g => g.l))}</div>`; },
  onMon: app => app.querySelectorAll('[data-loc]').forEach(b => (b.onclick = () => { app.querySelectorAll('[data-loc]').forEach(x => x.setAttribute('aria-pressed', x === b)); const z = b.closest('article,.g-dau').querySelector('.g-b'); z.querySelectorAll('tbody tr').forEach(t => (t.hidden = !!b.dataset.loc && t.dataset.t !== b.dataset.loc)); })),
  player: ({ L, p, st }) => `<div class="g2"><aside class="ml"><a href="#${L.subject}">${icon('lui')}${esc(p.subject)}</a><b>${esc(L.title)}</b><ol>${st.map((x, i) => `<li data-buoc="${i}">${esc(x.ten)}</li>`).join('')}</ol><p><span id="pos"></span>${ngang(0)}</p><small>Phím 1 đến 9 chọn đáp án, Enter để đi tiếp.</small></aside><article id="stage"></article></div>`,
  onStep: (app, at, st) => app.querySelector('.ml .vt')?.style.setProperty('--p', pct(at + 1, st.length) + '%'),
  reply: t => `<p class="dau2">${icon('viec')}${esc(t.trim())}</p>`,
  recall: (Q, z) => `<div class="g2 onb"><aside class="ml"><b>Ôn tập</b><p>Thẻ ${Q.i} / ${Q.total}${ngang(Q.i, Q.total)}</p><dl><dt>Môn</dt><dd>${esc(Q.subject)}</dd><dt>Từ bài</dt><dd>${Q.note}</dd></dl></aside><article data-z><h2 class="rq">${Q.q}</h2>${z}</article></div>`,
  closing: D => { const q = D.qua; return `<div class="g2 bc"><aside class="ml">${q ? `<b>Kết quả</b><p class="to2">${D.score}</p><small>${D.say}</small><dl><dt>Bài</dt><dd>${esc(D.title || '')}</dd><dt>Hôm nay</dt><dd>${D.n} / 5 bài</dd><dt>Thẻ mới</dt><dd>${D.cards ?? 0}</dd></dl>` : `<b>Hôm nay</b><p class="to2">${D.n}</p><small>bài đã học</small>`}</aside><article>${q ? `<p class="ng">${q.moi ? 'Công trình mới' : q.len ? 'Nâng cấp' : 'Không đổi'}, ${esc(q.khu)}</p><h1>${esc(q.ten)}</h1>` : `<h1>${D.h}</h1><p>${D.say}</p>`}<div class="kh1" data-city="${q ? 'moi' : 'nho'}" ${q ? `data-id="${q.id}"` : 'data-xa="120"'}></div>${q ? `<table class="b4"><tbody><tr><th>Hạng</th><td>${q.cap}</td></tr><tr><th>Cư dân</th><td>${q.dan > 0 ? '+' + q.dan : 'không đổi'}</td></tr><tr><th>Cấp vùng</th><td>${q.bac ? `Vừa lên ${q.bac.ten}` : q.con ? `Còn ${q.con.con} bài lên ${q.con.ten}` : 'Cao nhất'}</td></tr>${q.dep ? `<tr><th>Đã xử lý</th><td>${esc(q.dep)}</td></tr>` : ''}</tbody></table>` : ''}${D.warn ? `<p class="lim">${esc(D.warn)}</p>` : ''}${D.mai ? `<h2>Bài ngày mai</h2><p><b>${esc(D.mai.title)}</b><br>${esc(D.mai.hook.slice(0, 200))}${D.mai.hook.length > 200 ? '…' : ''}</p>` : ''}${D.mission ? `<h2>Đem ra dùng</h2><p>${esc(D.mission)}</p>` : ''}${q ? `<h2>${D.h}</h2>` : ''}<p class="row">${D.btns}</p></article></div>`; },
};
