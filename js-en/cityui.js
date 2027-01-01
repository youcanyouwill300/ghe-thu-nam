// Nơi thành phố hiện ra trong trang: khung nhỏ ở trang chính, lúc công trình mới mọc lên, và trang Thành phố toàn màn hình.
import { $, $$, esc, md, fmt, viDate, ngayGiua, getJSON, shuffle, words } from './util.js';
import { icon } from './icons.js';
import { current } from './ui.js';
import { QUAN, SU, cap } from './kingdom.js';
import * as mem from './memory.js';

let live = null, lib;
export const kill = () => { live?.kill(); live = null; };
const engine = () => (lib ||= import('./thanhpho/canh.js'));
export const CAP = ['', 'Starter build', 'Well built', 'Gold roof'];

// Gắn thành phố vào khung [data-city] đang có trên trang (mỗi lúc chỉ một khung sống)
// (máy không vẽ được 3D thì bốn tấm bảng môn học xếp cố định, vẫn bấm được)
const phang = (el, pins) => pins.forEach((p, i) => { const hep = el.clientWidth < 700; p.hidden = false; p.style.transform = `translate(${Math.round(el.clientWidth * (hep ? [.15, .38, .62, .85] : [.3, .46, .3, .46])[i % 4])}px,${Math.round(el.clientHeight * (hep ? .72 : i < 2 ? .4 : .7))}px) translate(-50%,-100%)`; });
export async function mount(app, K, opt = {}) {
  kill(); const el = $('[data-city]', app); if (!el) return null;
  const k = el.dataset.city, E = await engine().catch(() => null); if (!E || !el.isConnected || live) return null;
  const pins = $$('[data-pin]', el), bang = () => $('.r-n', app)?.offsetWidth || 0; // le: phần khung bị bảng che, để tâm thành phố nằm giữa vùng trống
  const dat = f => pins.forEach(p => { const n = live?.next.find(x => x.s === p.dataset.pin); if (!n) return; const q = f(n.p[0], 5, n.p[1]); p.hidden = !q; if (q) { const w = p.offsetWidth / 2 + 6, [x0, y0] = q; q[0] = Math.max(w, Math.min(el.clientWidth - w, q[0])); if (el.closest('.r-m') && el.clientWidth >= 700) q[0] = Math.max(250 + w, Math.min(el.clientWidth - bang() - 40 - w, q[0])); q[1] = Math.max(p.offsetHeight + (el.clientWidth < 700 ? 102 : 6), Math.min(el.clientHeight - (el.clientWidth < 700 ? 60 : 8), q[1])); p.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%)`; const dx = x0 - q[0], dy = y0 - q[1], L = Math.hypot(dx, dy); let d = p.querySelector('.day'); if (!d) p.append(d = Object.assign(document.createElement('i'), { className: 'day' })); d.style.cssText = `width:${L > 12 ? L.toFixed(0) : 0}px;rotate:${Math.atan2(dy, dx).toFixed(3)}rad`; } });
  try {
    live = E.moThanhPho(el, K, { ui: current(), mini: k !== 'full', quay: k === 'moi' ? .05 : .02, ...(k === 'moi' && el.dataset.id ? { moi: el.dataset.id } : {}), ...(el.dataset.xa && k !== 'moi' ? { xa: +el.dataset.xa } : {}), ...(el.closest('.r-m') ? { le: w => (w < 700 ? null : [230, bang() + 30]) } : {}), frame: pins.length ? dat : null, ...opt });
  } catch (e) { console.warn('Could not build the 3D city', e); $$('canvas', el).forEach(c => c.remove()); const nut = $('.tpn', app); if (nut) nut.hidden = true; phang(el, pins); return (live = null); }
  if (window.__autoplay) window.__tp = live;   // để máy thử
  if (el.dataset.khu) { const b = K.nha.filter(x => x.s === el.dataset.khu).map(x => live.at[x.id]).filter(Boolean), n = live.next.find(x => x.s === el.dataset.khu)?.p, l = b.length ? b : n ? [n] : []; if (l.length) live.fly(l.reduce((a, q) => a + q[0], 0) / l.length, l.reduce((a, q) => a + q[1], 0) / l.length, (+el.dataset.xa || 60) * 1.9); }
  // khung nhỏ: bấm vào là sang trang Thành phố
  if (['nho', 'nha'].includes(k) && !el.closest('.qt,.gtp')) { el.style.cursor = 'pointer'; el.onclick = e => { if (!e.target.closest('a')) location.hash = 'thanh-pho'; }; }
  return live;
}

const NAM = ['Minh', 'Tuan', 'Phuc', 'Dung', 'Khoa', 'Son', 'Binh', 'Hai'], NU = ['Hanh', 'Lan', 'Quyen', 'Thao', 'Vy', 'Tram', 'Ngan', 'Mai'], VIEC = ['coffee shop owner', 'real estate agent', 'ad buyer', 'freelance accountant', 'electrician', 'sales rep', 'workshop owner', 'pharmacist', 'teacher', 'delivery driver'];
const XE = { oto: 'Car', suv: 'Car', taxi: 'Taxi', buyt: 'Bus', tai: 'Delivery truck', xemay: 'Motorbike' };
const TANG = ['Key ideas', 'Practice', 'Real-life use'], TEN = ['Floor 1', 'Floor 2', 'Floor 3'];
const baiHoc = {}, lay = id => (baiHoc[id] ||= getJSON(`content/${id.split('-')[0]}/${id}.json`));

export function page(app, K, D) {
  const so = k => fmt(k), su = K.cho;
  app.innerHTML = `<section class="tp"><div class="tpm" data-city="full"></div>
    <header class="tph"><h1><small>${esc(K.bac.ban)} of</small>${esc(K.bac.ten)}</h1><ul>${[['dan', so(K.dan), 'residents'], ['nha', K.so, 'buildings'], ['sao', K.nha.filter(b => cap(b.best) === 3).length, 'gold roofs'], ['nho', K.the, 'trees from review cards']].map(([i, n, t]) => `<li>${icon(i)}<b>${n}</b><span>${t}</span></li>`).join('')}</ul>${K.bac.sau ? `<p>${icon('len')}${(n => (+n === 1 ? "# more lesson" : "# more lessons").replace('#', n))(K.bac.sau.con)} to become a <b>${K.bac.sau.ten}</b></p>` : ''}<button class="main tpx" id="xuong">${icon('dan')}Walk the streets</button></header>
    <button class="main tpl0" id="len" hidden>${icon('len')}Back to the skyline</button>
    <div class="tpn">${[['cong', 'Zoom in'], ['tru', 'Zoom out'], ['xoay', 'Xoay'], ['len', 'View from above'], ['nha', 'Back to the center'], ['gio', 'Time of day']].map(([i, t], n) => `<button data-n="${n}" aria-label="${t}" title="${t}" ${n === 5 ? 'aria-expanded="false"' : ''}>${icon(i)}</button>`).join('')}<label class="tpg" hidden><span>Time of day</span><output>17:00</output><input type="range" min="5" max="22" step=".05" aria-label="Time of day"></label></div>
    <div class="tpt" id="tpt" aria-live="polite"></div></section>
    <section class="wrap tpl"><div class="tp2"><div><h2>Your buildings</h2>${K.so ? Object.keys(QUAN).map(s => { const l = K.nha.filter(b => b.s === s); return `<h3 class="${s}">${icon(s)}${QUAN[s]}</h3>${l.length ? `<ul class="nhas ${s}">${l.map(b => `<li><button data-b="${b.id}"><b>${esc(b.ten)}</b><small>${CAP[cap(b.best)]}, ${b.best} points</small></button></li>`).join('')}</ul>` : '<p class="note">Nothing here yet. Finish a lesson in this subject to open the district.</p>'}`; }).join('') : '<p>The island is still empty. Every finished lesson puts up a building with its own name.</p>'}</div>
    <div><h2>City chronicle</h2>${K.log.length ? `<ul class="bns">${K.log.slice(0, 14).map(x => { const b = x.id && K.nha.find(n => n.id === x.id); return `<li class="${x.t}">${icon({ xay: 'nha', nang: 'sao', su: 'bao', sua: 'viec' }[x.t])}<span><small>${viDate(x.day)}</small>${{ xay: () => `Built <b>${esc(b.ten)}</b>`, nang: () => `<b>${esc(b.ten)}</b> was upgraded`, su: () => `<b>${SU[x.e.k][0]}</b> in ${QUAN[x.e.khu]}`, sua: () => esc(SU[x.e.k][2]) }[x.t]()}</span></li>`; }).join('')}</ul>` : '<p>The first page is still blank.</p>'}
    <h2>Rules of the city</h2><ul class="luat"><li><b>One lesson, one building.</b> Higher scores make it taller and busier, and 85 or more earns a gold roof. Practice again to upgrade it.</li><li><b>Every card you review plants a flowering tree.</b> A sparring round of 70 or more puts up a statue. Each real-life task you report back on adds a boat in the harbor.</li><li><b>Every building has three floors.</b> Finish the lesson and floor 1 lights up. Score 60 or more in practice for floor 2. Use it in real life and report back for floor 3.</li><li><b>Walk the streets and you'll run into people you know.</b> They stand outside the lessons you're closest to forgetting and ask you one question. Answers here don't change your scores or review schedule.</li><li><b>Away three days in a row, and something happens.</b> A random event hits the city. Finish a lesson, review five cards or play a sparring round to settle one event. Buildings are never lost.</li></ul></div></div></section>`;
  const box = $('#tpt'), tp = $('.tp', app), info = (h, lop = '') => { box.className = 'tpt ' + lop; box.innerHTML = h ? `<div>${h}<button class="x" aria-label="Close">${icon('dong')}</button></div>` : ''; tp.classList.toggle('mo', lop === 'monha'); box.onclick = e => { if (e.target.closest('.x')) { if (lop === 'monha') live?.dongNha(); info(''); } }; return box.firstElementChild; };
  const ke = s => D.next.find(x => x.s === s), tim = id => K.nha.find(b => b.id === id);
  const nhoCon = id => { const l = mem.allCards().filter(c => c.lesson === id); return l.length ? l.reduce((a, c) => a + (c.p ?? 0), 0) / l.length : null; };
  const hoc = n => (n.href.startsWith('#hoc') ? `<a class="btn" href="${n.href}">Take this lesson to build here</a>` : '');

  /* bấm vào thứ gì trong phố */
  const pick = b => {
    if (!b) return info('');
    if (b.dan) { // người hoặc xe đang đi: máy quay đi theo
      if (b.dan !== 'nguoi') return info(`<h3>${XE[b.dan]}</h3><p class="note">You're following this vehicle. It stops at red lights and picks its own route. Click anywhere else to stop following.</p>`, 'nho1');
      const e = info(`<h3>${(b.nu ? NU : NAM)[(b.i * 3) % 8]}, ${VIEC[(b.i * 3) % 10]}</h3>${b.b ? `<p>Just stopped by <b>${esc(b.b.ten)}</b>. The lesson there: ${esc(b.b.bai)}</p><p class="row"><button class="ghost" data-toi>Go there</button></p>` : '<p>Waiting for your first building to go up.</p>'}`, 'nho1'), t = $('[data-toi]', e); if (t) t.onclick = () => pick(live?.xem(b.b.id) || tim(b.b.id)); return;
    }
    if (b.p) { const n = ke(b.s); return info(`<h3 class="${b.s}">${icon(b.s)}Next lot, ${QUAN[b.s]}</h3><p>${esc(n.title)}</p>${hoc(n)}`); }
    const p = nhoCon(b.id), e = info(`<h3 class="${b.s}">${icon(b.s)}${esc(b.ten)}</h3><p>${esc(b.bai)}</p><p class="note">${QUAN[b.s]}. ${CAP[cap(b.best)]}, best score ${b.best}, built ${ngayGiua(b.day)}.${p === null ? '' : ` You likely still remember about ${Math.round(p * 100)}%.`}</p><p class="row">${live ? '<button class="main" data-mo>Open it up</button>' : ''}<a class="btn alt" href="#hoc-${b.id}">${cap(b.best) < 3 ? 'Practice again to upgrade' : 'Reread the lesson'}</a></p>`), m = $('[data-mo]', e); if (m) m.onclick = () => moNha(b.id);
  };

  /* mở nhà: ba tầng là ba phần thật của bài */
  async function moNha(id, tang) {
    const b = tim(id); if (!b || !live) return; const L = live, m = await L.moNha(id, tang); if (!m || live !== L) return; diDung(); const x = [true, b.best >= 60, !!b.viec?.xong];
    const ve = f => {
      const e = info(`<h3 class="${b.s}">${icon(b.s)}${esc(b.ten)}</h3><p class="note">${esc(b.bai)}</p><ol class="nha3">${TEN.map((t, i) => `<li class="${x[i] ? 'xong3' : ''}"><button data-f="${i}" aria-expanded="${f === i}"><small>${t}</small><b>${TANG[i]}</b><em>${x[i] ? 'Lit' : 'Not yet'}</em></button>${f === i ? '<div class="trong"></div>' : ''}</li>`).reverse().join('')}</ol>`, 'monha');
      $$('[data-f]', e).forEach(q => (q.onclick = () => (+q.dataset.f === f ? (m.nhin(), ve()) : m.vao(+q.dataset.f)))); if (f !== undefined) trong(f, $('.trong', e), ve);
    };
    m.chon = ve; ve(tang);
    async function trong(f, o) {
      if (f === 0) { o.innerHTML = `<p>${esc(b.y)}</p><p class="row"><a class="btn alt" href="#hoc-${id}">Reread the lesson</a></p>`; const l = await lay(id).catch(() => null); if (l && o.isConnected) o.insertAdjacentHTML('afterbegin', `<p>${md([].concat(l.idea)[0])}</p>`); return; }
      if (f === 1) { o.innerHTML = `<p>${b.best >= 85 ? `Best score: ${b.best}. This building has its gold roof.` : b.best >= 60 ? `Best score: ${b.best}. Reach 85 for a gold roof.` : `Best score: ${b.best}. Reach 60 to light this floor.`}</p><p class="row"><a class="btn${b.best >= 85 ? ' alt' : ''}" href="#hoc-${id}">Practiced again</a></p>`; return; }
      const v = b.viec; if (!v) { o.innerHTML = '<p>No real-life task was assigned for this lesson.</p>'; return; }
      if (v.xong) { o.innerHTML = `<p>${esc(v.lam)}</p>${v.ke ? `<blockquote>${esc(v.ke)}</blockquote>` : ''}<p class="note">You reported back ${ngayGiua(v.ngay)}.</p>`; return; }
      o.innerHTML = `<p>${esc(v.lam)}</p><label for="t-ke"><b>${esc(v.hoi)}</b></label><textarea id="t-ke" rows="3"></textarea><p class="row"><button class="main">Report back and light it up</button></p>`;
      $('button', o).onclick = async () => { const t = $('#t-ke', o).value.trim(); if (words(t) < 3) return $('#t-ke', o).focus(); D.ke({ id, day: v.day }, t); Object.assign(v, { xong: true, ke: t, ngay: null }); x[2] = true; live?.pho.ds.forEach(q => { if (q.id === id) q.viec = v; }); v.ngay = new Date().toLocaleDateString('sv'); m.moRa(live.pho.ds.find(q => q.id === id), 2); };
    }
  }

  /* xuống phố */
  const nutX = $('#xuong'), nutL = $('#len'), diDung = () => { if (live?.dangDi) return; tp.classList.remove('di'); nutL.hidden = true; }, lenCao = async () => { info(''); await live?.len(); diDung(); nutX.focus({ preventScroll: true }); };
  nutL.onclick = lenCao;
  nutX.onclick = async () => {
    if (!live) return; const L = live; nutX.disabled = true; info(''); scrollTo({ top: 0 }); tp.classList.add('di');
    const uu = K.nha.map(b => [b.id, nhoCon(b.id) ?? 1]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    const d = await L.xuong({ uu, chuKe: s => (ke(s).href.startsWith('#hoc') ? `Build here: ${ke(s).title}` : 'Lot waiting for a new lesson'), nha: id => moNha(id), dat: s => { location.hash = ke(s).href.slice(1); }, thoat: lenCao, hoi, het: (dung, all) => info(`<h3>${icon('dan')}You've met everyone</h3><p>You got ${dung} of ${all} right.${D.due ? ` You have ${(n => (+n === 1 ? "# card" : "# cards").replace('#', n))(D.due)} due today.` : ''}</p>${D.due ? '<p class="row"><a class="btn" href="#on">Review now</a></p>' : ''}`) });
    nutX.disabled = false; if (live !== L) return; if (!d) return diDung(); nutL.hidden = false;
  };
  // Người quen hỏi: lấy câu chọn có sẵn trong bài, không có thì lấy một thẻ nhớ
  async function hoi(n, xong) {
    const l = await lay(n.b.id).catch(() => null); if (!l) { info(''); return xong(null); }
    const ex = l.exercises.find(x => x.type === 'choice'), c = l.cards[new Date().getDate() % l.cards.length], chao = `<p class="ai">${esc(n.ten)} asks, from <b>${esc(n.b.bai)}</b></p>`; let het = false; const dong = k => { if (!het) { het = true; xong(k); } };
    const e = info(ex ? `${chao}${ex.passage ? `<p class="doan">${md(ex.passage)}</p>` : ''}<h3>${md(ex.q)}</h3><div class="chon3">${shuffle(ex.options).map(o => `<button data-o="${ex.options.indexOf(o)}">${md(o.t)}</button>`).join('')}</div><div class="kq" aria-live="polite"></div>` : `${chao}<h3>${md(c.q)}</h3><div class="kq" aria-live="polite"><p class="row"><button class="main" data-lat>Flip once you've recalled it</button></p></div>`, 'hoi1');
    box.onclick = ev => { if (ev.target.closest('.x')) { info(''); dong(null); } }; const kq = $('.kq', e), tiep = k => { const b = $('[data-tiep]', kq); b.onclick = () => { info(''); dong(k); }; b.focus({ preventScroll: true }); kq.scrollIntoView({ block: 'nearest' }); };
    $$('[data-o]', e).forEach(b => (b.onclick = () => { if (kq.innerHTML) return; const o = ex.options[+b.dataset.o]; $$('[data-o]', e).forEach(q => { const z = ex.options[+q.dataset.o]; q.classList.add(z.ok ? 'o-d' : q === b ? 'o-s' : 'o-m'); q.insertAdjacentHTML('beforeend', `<small>${z.ok ? 'Right. ' : q === b ? 'Not quite. ' : ''}${md(z.why)}</small>`); }); kq.innerHTML = '<p class="row"><button class="main" data-tiep>Keep walking</button></p>'; tiep(!!o.ok); }));
    const lat = $('[data-lat]', e); if (lat) lat.onclick = () => { kq.innerHTML = `<p>${md(c.a)}</p><p class="row"><button class="main" data-tiep>That's what I remembered</button><button class="ghost" data-sai>I had it wrong</button></p>`; tiep(true); $('[data-sai]', kq).onclick = () => { info(''); dong(false); }; };
  }

  const chuyen = () => { if (!su.length) return; const e = su[0]; info(`<h3 class="nguy">${icon('bao')}${SU[e.k][0]}</h3><p>${esc(SU[e.k][1](QUAN[e.khu]))}</p><p class="note">You were away ${e.gap} days.${su.length > 1 ? ` ${su.length - 1} more to settle after this one.` : ''} Any one of these three settles it:</p><p class="row">${D.pick ? `<a class="btn" href="${D.pick}">Finish a lesson</a>` : ''}${D.due >= 5 ? '<a class="btn alt" href="#on">Review five cards</a>' : ''}<a class="btn alt" href="#dau">Play a round</a></p>`); };
  const go = $('.tpg', app), gi = $('input', go), veGio = () => { const g = live?.gio() ?? 17; gi.value = g; $('output', go).textContent = `${Math.floor(g)}:${String(Math.floor(g % 1 * 60)).padStart(2, '0')}`; };
  gi.oninput = () => { live?.gio(+gi.value); veGio(); };
  $$('.tpn button', app).forEach(b => (b.onclick = () => live && [a => a.zoom(.7), a => a.zoom(1.43), a => a.turn(.7), a => a.top(), a => a.home(), () => { go.hidden = !go.hidden; b.setAttribute('aria-expanded', !go.hidden); veGio(); }][b.dataset.n](live)));
  $$('[data-b]', app).forEach(b => (b.onclick = async () => { const x = tim(b.dataset.b); scrollTo({ top: 0, behavior: 'smooth' }); if (live?.dangDi) await lenCao(); live?.xem(x.id); pick(x); }));
  mount(app, K, { quay: su.length ? 0 : .012, pick, chuKe: s => `Next lot, ${QUAN[s]}` }).then(c => { if (c && su.length) setTimeout(() => { if (live === c && !c.dangDi) { c.toi(su[0]); chuyen(); } }, 900); else if (!c) { nutX.hidden = true; $('.tpm', app)?.insertAdjacentHTML('beforeend', '<p class="khong">This device can\'t draw the 3D map. The full list of buildings is still below.</p>'); } });
  if (su.length) chuyen();
}
