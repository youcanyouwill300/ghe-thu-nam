// GỌN: bàn làm việc ba cột. Cây bài bên trái, tài liệu ở giữa, số liệu bên phải. Ctrl K tìm mọi thứ, phím số để trả lời.
import { icon, esc, md, plan, cta, news, miss, notes, event, link, pct, muc, han, ngu } from '../ui.js';
import { all } from '../terms.js';
import { fmt } from '../util.js';

const CH = { sales: 'S', marketing: 'M', taxes: 'T', social: 'N', boss: 'Q' }, ngang = (n, m = 100) => `<i class="vt" style="--p:${pct(n, m)}%"></i>`;
const chu = (k, c = '') => `<span class="ct ${k} ${c}" aria-hidden="true">${CH[k]}</span>`;
const kd = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('đ', 'd');
let IX = [], NV = [], dlg, off = [];
function mo() {
  if (dlg?.open) return;
  dlg = document.createElement('dialog'); dlg.className = 'lenh'; dlg.setAttribute('aria-label', 'Quick search');
  dlg.innerHTML = `<label>${icon('tim')}<input type="search" placeholder="Search lessons, terms, pages" aria-label="Search" autocomplete="off"></label><ul role="listbox"></ul><p>${icon('len')} to select, Enter to open, Esc to close</p>`;
  document.body.append(dlg); const q = dlg.querySelector('input'), u = dlg.querySelector('ul'); let at = 0, rs = [];
  const ve = () => {
    const k = kd(q.value.trim()), hop = t => kd(t).includes(k);
    rs = [...NV.filter(n => !k || hop(n[1])).map(n => ({ i: n[2], t: n[1], n: 'Page', h: '#' + n[0] })), ...(k ? IX.filter(l => hop(l.title) || hop(l.module)).map(l => ({ i: l.subject, t: l.title, n: l.module, h: '#hoc-' + l.id })) : []), ...(k ? all().filter(e => hop(e.t)).map(e => ({ i: 'tn', t: e.t, n: e.n, h: '#thuat-ngu' })) : [])].slice(0, 9);
    at = Math.min(at, Math.max(0, rs.length - 1));
    u.innerHTML = rs.map((r, i) => `<li role="option" aria-selected="${i === at}"><a href="${r.h}">${icon(r.i)}<span><b>${esc(r.t)}</b><small>${esc(r.n)}</small></span></a></li>`).join('') || '<li class="kh0">No matches.</li>';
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
export default {
  feed: true, feedTop: 72,
  shell: N => { NV = N; return `<header class="g0"><a class="brand" href="#ban">The Fifth Seat</a><nav aria-label="Main">${N.filter(n => !['giao-dien', 'tai-khoan'].includes(n[0])).map(n => link(n)).join('')}</nav><button type="button" class="timk">${icon('tim')}<span>Search</span><kbd>Ctrl K</kbd></button>${ngu()}<a class="mt2" href="#giao-dien" aria-label="Change theme">${icon('gd')}</a>${N.some(n => n[0] === 'tai-khoan') ? `<a class="mt2" href="#tai-khoan" aria-label="Account">${icon('tk')}</a>` : ''}<button type="button" class="mnu" aria-label="Open menu" aria-expanded="false">${icon('menu')}</button></header>`; },
  bind: s => { s.querySelector('.timk').onclick = mo; const m = s.querySelector('.mnu'), g = s.querySelector('.g0'), dat = v => { g.classList.toggle('hien', v); m.setAttribute('aria-expanded', v); }; m.onclick = () => dat(!g.classList.contains('hien')); g.querySelector('nav').onclick = () => dat(false); document.addEventListener('keydown', phim); off = [() => document.removeEventListener('keydown', phim)]; },
  leave: () => { off.forEach(f => f()); off = []; dlg?.close(); },
  onRoute: (h, { index }) => { IX = index; },
  avatar: chu, hero: k => chu(k, 'to1'),
  home: D => `<div class="g3"><aside class="cay" aria-label="Lesson list"><h2>Lessons <em>${D.total}/${D.lessons}</em></h2>${D.next.map(x => `<details ${x.lead ? 'open' : ''}><summary>${icon(x.s)}<b>${esc(x.subject)}</b><em>${x.count}/${x.all}</em></summary><ol>${D.index.filter(l => l.subject === x.s).map(l => { const r = D.done[l.id]?.[0]; return `<li><a href="#hoc-${l.id}" ${l.id === x.id ? 'class="ke"' : ''}><span>${esc(l.title.split(':')[0])}</span><em>${r ? r.score : l.id === x.id ? 'next' : ''}</em></a></li>`; }).join('')}</ol><a class="lnk" href="#${x.s}">Subject page</a></details>`).join('')}</aside>
    <section class="tai"><p class="ng">${D.date}</p><h1>${D.hello}</h1><p class="l0">${D.sub}</p>${event(D)}${notes(D)}<div class="hd1"><h2>Today</h2><em>${D.mins ? `${D.mins} min left` : 'done'}</em></div>${plan(D)}<p class="row">${cta(D)}</p>
      <h2>Four subjects</h2><table class="b4"><thead><tr><th>Subject</th><th>Next lesson</th><th>Progress</th><th>Memory</th><th>Score</th></tr></thead><tbody>${D.next.map(x => `<tr class="${x.s}"><th scope="row"><a href="#${x.s}">${icon(x.s)}${esc(x.subject)}</a></th><td><a href="${x.href}">${esc(x.title)}</a>${x.moi ? ' <em class="moi1">New</em>' : ''}<small>${x.min ? x.min + ' min' : ''}</small></td><td>${x.count}/${x.all}${ngang(x.count, x.all)}</td><td>${x.keep == null ? '–' : x.keep + '%'}</td><td>${x.avg ?? '–'}</td></tr>`).join('')}</tbody></table>
      ${D.nu ? `<section class="gc" data-z><h2>${icon('tin')}Note for today</h2>${news(D)}</section>` : ''}${D.ms.length ? `<section id="viec"><h2>${icon('viec')}Real-life tasks to report on</h2>${miss(D)}</section>` : ''}</section>
    <aside class="soi" aria-label="Stats"><h2>Stats</h2><dl><dt>Lessons today</dt><dd>${D.n} / 5${ngang(D.n, 5)}</dd><dt>Day streak</dt><dd>${D.streak}</dd><dt>Remembered</dt><dd>${D.keep == null ? '–' : D.keep + '%' + ngang(D.keep)}</dd><dt>Average score</dt><dd>${D.avgAll ?? '–'}</dd><dt>Cards you hold</dt><dd>${D.cards}</dd><dt>Terms met</dt><dd>${D.terms}</dd></dl>
      <h2>Cards due, next 14 days</h2><svg class="dg" viewBox="0 0 280 84" role="img" aria-label="${(n => (+n === 1 ? "# card" : "# cards").replace('#', n))(D.fc.reduce((a, b) => a + b, 0))} due in the next 14 days">${(m => `<path d="M0 70 ${D.fc.map((n, i) => `L${i * 21.5} ${70 - 56 * n / m}`).join(' ')} L279 70Z" class="vung"/><path d="${D.fc.map((n, i) => `${i ? 'L' : 'M'}${i * 21.5} ${70 - 56 * n / m}`).join(' ')}" class="duong"/><text x="0" y="83">today</text><text x="279" y="83" text-anchor="end">+13 days</text><text x="279" y="11" text-anchor="end">peak ${m}</text>`)(Math.max(1, ...D.fc))}</svg>
      <h2>City</h2><a class="tp0" href="#thanh-pho"><span data-city="nho"></span><b>${esc(D.K.bac.ten)}</b><small>${(n => (+n === 1 ? "# resident" : "# residents").replace('#', n))(fmt(D.K.dan))}, ${(n => (+n === 1 ? "# building" : "# buildings").replace('#', n))(D.K.so)}</small></a></aside></div>`,
  // Trang môn: bảng bài lọc được, thông tin môn nằm cột trái
  mon: M => `<div class="g2 g-m"><aside class="ml"><a href="#ban">${icon('lui')}Home</a><b>${esc(M.subject)}</b><p class="g-l">${esc(M.line)}</p><dl><dt>Done</dt><dd>${M.n} / ${M.list.length}${ngang(M.n, M.list.length)}</dd><dt>Remembered</dt><dd>${M.nho == null ? '–' : M.nho + '%'}</dd><dt>Professor</dt><dd>${esc(M.name)}</dd></dl>${M.next ? `<a class="btn" href="${M.next.href}">Next lesson</a>` : ''}</aside>
    <article><div class="hd1"><h1>Lessons</h1><div class="loc" role="group" aria-label="Filter lessons">${[['', 'All'], ['chua', 'Not started'], ['done', 'Done']].map(([v, t], i) => `<button type="button" data-loc="${v}" aria-pressed="${!i}">${t}</button>`).join('')}</div></div>${M.lim}
    <table class="b4 g-b"><thead><tr><th>#</th><th>Lesson</th><th>Section</th><th>Minutes</th><th>Score</th></tr></thead><tbody>${M.list.map(l => `<tr data-t="${l.r != null ? 'done' : 'chua'}" class="${l.ke ? 'ke' : ''}"><td>${l.stt}</td><td><a href="${l.href}">${esc(l.title)}</a>${l.moi ? ' <em class="moi1">New</em>' : ''}${l.exp ? `<small>${han(l)}</small>` : ''}</td><td>${esc(l.module)}</td><td>${l.minutes}</td><td>${l.r ?? (l.ke ? 'next' : '–')}</td></tr>`).join('')}</tbody></table>
    <section id="tool"></section><h2>${M.dau}</h2><div id="sps"></div><div id="nextup"></div></article></div>`,
  cas: l => `<table class="b4 g-b g-d"><thead><tr><th>Situation</th><th>Opponent</th><th>Level</th><th>Turns</th><th>Best</th></tr></thead><tbody>${l.map(x => `<tr data-t="${x.s}"><td><a href="${x.href}">${esc(x.title)}</a></td><td>${esc(x.type)}</td><td>${muc(x.level)}</td><td>${x.turns}</td><td>${x.best ?? '–'}</td></tr>`).join('')}</tbody></table>`,
  dau(T) { return `<div class="g-dau"><header><div><h1>${T.h}</h1><p>${T.p}</p></div>${T.btn}</header>${T.lim}<div class="loc" role="group" aria-label="Filter by subject"><button type="button" data-loc="" aria-pressed="true">All ${T.all.reduce((a, g) => a + g.l.length, 0)}</button>${T.all.map(g => `<button type="button" data-loc="${g.s}" aria-pressed="false">${icon(g.s)}${esc(g.subject)}</button>`).join('')}</div>${this.cas(T.all.flatMap(g => g.l))}</div>`; },
  onMon: app => app.querySelectorAll('[data-loc]').forEach(b => (b.onclick = () => { app.querySelectorAll('[data-loc]').forEach(x => x.setAttribute('aria-pressed', x === b)); const z = b.closest('article,.g-dau').querySelector('.g-b'); z.querySelectorAll('tbody tr').forEach(t => (t.hidden = !!b.dataset.loc && t.dataset.t !== b.dataset.loc)); })),
  player: ({ L, p, st }) => `<div class="g2"><aside class="ml"><a href="#${L.subject}">${icon('lui')}${esc(p.subject)}</a><b>${esc(L.title)}</b><ol>${st.map((x, i) => `<li data-buoc="${i}">${esc(x.ten)}</li>`).join('')}</ol><p><span id="pos"></span>${ngang(0)}</p><small>Keys 1 to 9 pick an answer, Enter moves on.</small></aside><article id="stage"></article></div>`,
  onStep: (app, at, st) => app.querySelector('.ml .vt')?.style.setProperty('--p', pct(at + 1, st.length) + '%'),
  reply: t => `<p class="dau2">${icon('viec')}${esc(t.trim())}</p>`,
  recall: (Q, z) => `<div class="g2 onb"><aside class="ml"><b>Review</b><p>Card ${Q.i} / ${Q.total}${ngang(Q.i, Q.total)}</p><dl><dt>Subject</dt><dd>${esc(Q.subject)}</dd><dt>From</dt><dd>${Q.note}</dd></dl></aside><article data-z><h2 class="rq">${Q.q}</h2>${z}</article></div>`,
  closing: D => { const q = D.qua; return `<div class="g2 bc"><aside class="ml">${q ? `<b>Results</b><p class="to2">${D.score}</p><small>${D.say}</small><dl><dt>Lesson</dt><dd>${esc(D.title || '')}</dd><dt>Today</dt><dd>${D.n} / 5 lessons</dd><dt>New cards</dt><dd>${D.cards ?? 0}</dd></dl>` : `<b>Today</b><p class="to2">${D.n}</p><small>lessons done</small>`}</aside><article>${q ? `<p class="ng">${q.moi ? 'New building' : q.len ? 'Upgraded' : 'No change'}, ${esc(q.khu)}</p><h1>${esc(q.ten)}</h1>` : `<h1>${D.h}</h1><p>${D.say}</p>`}<div class="kh1" data-city="${q ? 'moi' : 'nho'}" ${q ? `data-id="${q.id}"` : 'data-xa="120"'}></div>${q ? `<table class="b4"><tbody><tr><th>Level</th><td>${q.cap}</td></tr><tr><th>Residents</th><td>${q.dan > 0 ? '+' + q.dan : 'no change'}</td></tr><tr><th>City level</th><td>${q.bac ? `Now a ${q.bac.ten}` : q.con ? `${(n => (+n === 1 ? "# more lesson" : "# more lessons").replace('#', n))(q.con.con)} to ${q.con.ten}` : 'Best'}</td></tr>${q.dep ? `<tr><th>Settled</th><td>${esc(q.dep)}</td></tr>` : ''}</tbody></table>` : ''}${D.warn ? `<p class="lim">${esc(D.warn)}</p>` : ''}${D.mai ? `<h2>Tomorrow's lesson</h2><p><b>${esc(D.mai.title)}</b><br>${esc(D.mai.hook.slice(0, 200))}${D.mai.hook.length > 200 ? '…' : ''}</p>` : ''}${D.mission ? `<h2>Put it to use</h2><p>${esc(D.mission)}</p>` : ''}${q ? `<h2>${D.h}</h2>` : ''}<p class="row">${D.btns}</p></article></div>`; },
};
