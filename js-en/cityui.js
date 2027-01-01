// Nơi thành phố hiện ra trong trang: khung nhỏ ở trang chính, lúc công trình mới mọc lên, và trang Thành phố toàn màn hình.
import { $, $$, esc, fmt, viDate, ngayGiua } from './util.js';
import { icon } from './icons.js';
import { current } from './ui.js';
import { QUAN, SU, cap } from './kingdom.js';

let live = null, lib;
export const kill = () => { live?.kill(); live = null; };
const engine = () => (lib ||= import('./city.js'));
export const CAP = ['', 'Starter build', 'Well built', 'Gold roof'];

// Gắn thành phố vào mọi khung [data-city] đang có trên trang (mỗi lúc chỉ một khung sống)
export async function mount(app, K, opt = {}) {
  kill(); const el = $('[data-city]', app); if (!el) return null;
  const k = el.dataset.city, E = await engine().catch(() => null); if (!E || !el.isConnected) return null;
  const pins = $$('[data-pin]', el), bang = () => $('.r-n', app)?.offsetWidth || 0; // le: phần khung bị bảng che, để tâm thành phố nằm giữa vùng trống
  live = E.mountCity(el, K, { ui: current(), mini: k !== 'full', quay: k === 'moi' ? .05 : .025, ...(k === 'moi' && el.dataset.id ? { moi: el.dataset.id } : {}), ...(el.dataset.xa ? { xa: +el.dataset.xa * (el.clientWidth < el.clientHeight * .8 ? 1.3 : 1) } : {}), ...(el.closest('.r-m') ? { le: w => w < 700 ? null : [230, bang() + 30] } : {}), frame: pins.length ? f => pins.forEach(p => { const n = live?.next.find(x => x.s === p.dataset.pin); if (!n) return; const q = f(n.p[0], 5, n.p[1]); p.hidden = !q; if (q) { const w = p.offsetWidth / 2 + 6, [x0, y0] = q; q[0] = Math.max(w, Math.min(el.clientWidth - w, q[0])); if (el.closest('.r-m') && el.clientWidth >= 700) q[0] = Math.max(250 + w, Math.min(el.clientWidth - bang() - 40 - w, q[0])); q[1] = Math.max(p.offsetHeight + (el.clientWidth < 700 ? 102 : 6), Math.min(el.clientHeight - (el.clientWidth < 700 ? 60 : 8), q[1])); p.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%)`; const dx = x0 - q[0], dy = y0 - q[1], L = Math.hypot(dx, dy); let d = p.querySelector('.day'); if (!d) p.append(d = Object.assign(document.createElement('i'), { className: 'day' })); d.style.cssText = `width:${L > 12 ? L.toFixed(0) : 0}px;rotate:${Math.atan2(dy, dx).toFixed(3)}rad`; } }) : null, ...opt });
  if (el.dataset.khu && live) { const b = K.nha.filter(x => x.s === el.dataset.khu).map(x => live.at[x.id]).filter(Boolean), n = live.next.find(x => x.s === el.dataset.khu)?.p, l = b.length ? b : n ? [n] : []; if (l.length) live.fly(l.reduce((a, q) => a + q[0], 0) / l.length, l.reduce((a, q) => a + q[1], 0) / l.length, +el.dataset.xa || 60); }
  return live;
}

export function page(app, K, D) {
  const so = k => fmt(k), su = K.cho;
  app.innerHTML = `<section class="tp"><div class="tpm" data-city="full"></div>
    <header class="tph"><h1><small>${esc(K.bac.ban)} of</small>${esc(K.bac.ten)}</h1><ul>${[['dan', so(K.dan), 'residents'], ['nha', K.so, 'buildings'], ['sao', K.nha.filter(b => cap(b.best) === 3).length, 'gold roofs'], ['nho', K.the, 'trees from review cards']].map(([i, n, t]) => `<li>${icon(i)}<b>${n}</b><span>${t}</span></li>`).join('')}</ul>${K.bac.sau ? `<p>${icon('len')}${(n => (+n === 1 ? "# more lesson" : "# more lessons").replace('#', n))(K.bac.sau.con)} to become a <b>${K.bac.sau.ten}</b></p>` : ''}</header>
    <div class="tpn">${[['cong', 'Zoom in', a => a.zoom(.75)], ['tru', 'Zoom out', a => a.zoom(1.33)], ['xoay', 'Xoay', a => a.turn(.6)], ['len', 'View from above', a => a.top()], ['nha', 'Back to the center', a => a.home()]].map(([i, t], n) => `<button data-n="${n}" aria-label="${t}" title="${t}">${icon(i)}</button>`).join('')}</div>
    <div class="tpt" id="tpt" aria-live="polite"></div></section>
    <section class="wrap tpl"><div class="tp2"><div><h2>Your buildings</h2>${K.so ? Object.keys(QUAN).map(s => { const l = K.nha.filter(b => b.s === s); return `<h3 class="${s}">${icon(s)}${QUAN[s]}</h3>${l.length ? `<ul class="nhas ${s}">${l.map(b => `<li><button data-b="${b.id}"><b>${esc(b.ten)}</b><small>${CAP[cap(b.best)]}, ${b.best} points</small></button></li>`).join('')}</ul>` : '<p class="note">Nothing here yet. Finish a lesson in this subject to open the district.</p>'}`; }).join('') : '<p>The island is still empty. Every finished lesson puts up a building with its own name.</p>'}</div>
    <div><h2>City chronicle</h2>${K.log.length ? `<ul class="bns">${K.log.slice(0, 14).map(x => { const b = x.id && K.nha.find(n => n.id === x.id); return `<li class="${x.t}">${icon({ xay: 'nha', nang: 'sao', su: 'bao', sua: 'viec' }[x.t])}<span><small>${viDate(x.day)}</small>${{ xay: () => `Built <b>${esc(b.ten)}</b>`, nang: () => `<b>${esc(b.ten)}</b> was upgraded`, su: () => `<b>${SU[x.e.k][0]}</b> in ${QUAN[x.e.khu]}`, sua: () => esc(SU[x.e.k][2]) }[x.t]()}</span></li>`; }).join('')}</ul>` : '<p>The first page is still blank.</p>'}
    <h2>Rules of the city</h2><ul class="luat"><li><b>One lesson, one building.</b> Higher scores make it taller and busier, and 85 or more earns a gold roof. Practice again to upgrade it.</li><li><b>Every review card plants a tree.</b> A sparring round of 70 or more puts up a statue. Reporting on a real-life task adds a boat.</li><li><b>Away three days in a row, and something happens.</b> A random event hits the city. Finish a lesson, review five cards or play a sparring round to settle one event. Buildings are never lost.</li></ul></div></div></section>`;
  const box = $('#tpt'), info = h => (box.innerHTML = h ? `<div>${h}<button class="x" aria-label="Close">${icon('dong')}</button></div>` : '');
  box.onclick = e => { if (e.target.closest('.x')) info(''); };
  const pick = b => {
    if (!b) return info('');
    if (b.p) { const n = D.next.find(x => x.s === b.s); return info(`<h3 class="${b.s}">${icon(b.s)}Next lot, ${QUAN[b.s]}</h3><p>${esc(n.title)}</p>${n.href.startsWith('#hoc') ? `<a class="btn" href="${n.href}">Take this lesson to build here</a>` : ''}`); }
    info(`<h3 class="${b.s}">${icon(b.s)}${esc(b.ten)}</h3><p>${esc(b.bai)}</p><p class="note">${QUAN[b.s]}. ${CAP[cap(b.best)]}, best score ${b.best}, built ${ngayGiua(b.day)}.</p><a class="btn alt" href="#hoc-${b.id}">${cap(b.best) < 3 ? 'Practice again to upgrade' : 'Reread the lesson'}</a>`);
  };
  const chuyen = () => { if (!su.length) return; const e = su[0]; info(`<h3 class="nguy">${icon('bao')}${SU[e.k][0]}</h3><p>${esc(SU[e.k][1](QUAN[e.khu]))}</p><p class="note">You were away ${e.gap} days.${su.length > 1 ? ` ${su.length - 1} more to settle after this one.` : ''} Any one of these three settles it:</p><p class="row">${D.pick ? `<a class="btn" href="${D.pick}">Finish a lesson</a>` : ''}${D.due >= 5 ? '<a class="btn alt" href="#on">Review five cards</a>' : ''}<a class="btn alt" href="#dau">Play a round</a></p>`); };
  $$('.tpn button', app).forEach(b => (b.onclick = () => live && [a => a.zoom(.75), a => a.zoom(1.33), a => a.turn(.6), a => a.top(), a => a.home()][b.dataset.n](live)));
  $$('[data-b]', app).forEach(b => (b.onclick = () => { const x = K.nha.find(n => n.id === b.dataset.b); scrollTo({ top: 0, behavior: 'smooth' }); if (live) live.fly(...live.at[x.id]); pick(x); }));
  mount(app, K, { quay: 0, pick }).then(c => { if (c && su.length) setTimeout(() => { if (live === c) { c.toi(su[0]); chuyen(); } }, 900); else if (!c) $('.tpm', app)?.insertAdjacentHTML('beforeend', '<p class="khong">This device can\'t draw the 3D map. The full list of buildings is still below.</p>'); });
  if (su.length) chuyen();
}
