// Nơi thành phố hiện ra trong trang: khung nhỏ ở trang chính, lúc công trình mới mọc lên, và trang Thành phố toàn màn hình.
import { $, $$, esc, md, fmt, viDate, ngayGiua, getJSON, shuffle, words, dayKey, toast } from './util.js';
import { hai } from './ten.js';
import { icon } from './icons.js';
import { current } from './ui.js';
import { QUAN, SU, cap } from './kingdom.js';
import * as mem from './memory.js';
import { vi, usd, nhuCau, DO_TP, giaSua, sua, pha, mucTrom, matTrom, ghiCuop, ghiBat, TIEN_BAT, chao, mon, cuocNoi, tieu } from './thanhpho/kinhte.js';
import { coCuop, DAT } from './thanhpho/cuop.js';

let live = null, lib;
export const kill = () => { live?.kill(); live = null; };
// Hôm nay có kẻ trộm không: chốt một lần mỗi ngày, lúc mở web. Ngày trước có trộm mà không ai bắt thì nó đã kịp phá một món
export function cuopHomNay(K) {
  if (!K.so) return false; let V = vi(K); const nay = dayKey(), bo = Object.keys(V.cuop).filter(k => k < nay && V.cuop[k] && !V.bat[k]).sort().at(-1);
  if (bo && !V.hu.some(h => h.id === 'd' + bo)) { const m = mucTrom(V); if (m) { pha(m.id, matTrom(m), bo); V = vi(K); } }
  if (!(nay in V.cuop)) { const c = coCuop(V.cuop, nay); ghiCuop(nay, c); return c; } return !!V.cuop[nay] && !V.bat[nay];
}
const engine = () => (lib ||= import('./thanhpho/canh.js'));
export const CAP = ['', 'Dựng tạm', 'Khang trang', 'Mái vàng'];

// Gắn thành phố vào khung [data-city] đang có trên trang (mỗi lúc chỉ một khung sống)
// (máy không vẽ được 3D thì bốn tấm bảng môn học xếp cố định, vẫn bấm được)
const phang = (el, pins) => pins.forEach((p, i) => { const hep = el.clientWidth < 700; p.hidden = false; p.style.transform = `translate(${Math.round(el.clientWidth * (hep ? [.15, .38, .62, .85] : [.3, .5, .3, .5])[i % 4])}px,${Math.round(el.clientHeight * (hep ? .72 : i < 2 ? .4 : .7))}px) translate(-50%,-100%)`; });
export async function mount(app, K, opt = {}) {
  kill(); const el = $('[data-city]', app); if (!el) return null;
  // ngoài trang Thành phố chỉ treo ảnh toàn cảnh theo bậc, ngày hay đêm theo đồng hồ của máy; 3D chỉ tải khi bước vào
  if (el.dataset.city !== 'full') { const g = new Date().getHours(), a = document.createElement('img'); a.className = 'tpa'; a.alt = ''; a.decoding = 'async'; a.src = `img/pho/${K.bac.i}${g < 6 || g >= 18 ? 'd' : 'n'}.webp`; el.prepend(a); el.classList.add('tinh'); phang(el, $$('[data-pin]', el)); if (['nho', 'nha'].includes(el.dataset.city) && !el.closest('.qt,.gtp')) { el.style.cursor = 'pointer'; el.onclick = e => { if (!e.target.closest('a,button')) location.hash = 'thanh-pho'; }; } return null; }
  const k = el.dataset.city, E = await engine().catch(() => null); if (!E || !el.isConnected || live) return null;
  const pins = $$('[data-pin]', el), bang = () => $('.r-n', app)?.offsetWidth || 0; // le: phần khung bị bảng che, để tâm thành phố nằm giữa vùng trống
  const dat = f => pins.forEach(p => { const n = live?.next.find(x => x.s === p.dataset.pin); if (!n) return; const q = f(n.p[0], 5, n.p[1]); p.hidden = !q; if (q) { const w = p.offsetWidth / 2 + 6, [x0, y0] = q; q[0] = Math.max(w, Math.min(el.clientWidth - w, q[0])); if (el.closest('.r-m') && el.clientWidth >= 700) q[0] = Math.max(250 + w, Math.min(el.clientWidth - bang() - 40 - w, q[0])); q[1] = Math.max(p.offsetHeight + (el.clientWidth < 700 ? 102 : 6), Math.min(el.clientHeight - (el.clientWidth < 700 ? 60 : 8), q[1])); p.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%)`; const dx = x0 - q[0], dy = y0 - q[1], L = Math.hypot(dx, dy); let d = p.querySelector('.day'); if (!d) p.append(d = Object.assign(document.createElement('i'), { className: 'day' })); d.style.cssText = `width:${L > 12 ? L.toFixed(0) : 0}px;rotate:${Math.atan2(dy, dx).toFixed(3)}rad`; } });
  try {
    live = E.moThanhPho(el, K, { ui: current(), V: vi(K), mini: k !== 'full', quay: k === 'moi' ? .05 : .02, ...(k === 'moi' && el.dataset.id ? { moi: el.dataset.id } : {}), ...(el.dataset.xa && k !== 'moi' ? { xa: +el.dataset.xa } : {}), ...(el.closest('.r-m') ? { le: w => (w < 700 ? null : [230, bang() + 30]) } : {}), frame: pins.length ? dat : null, ...opt });
  } catch (e) { console.warn('Không dựng được thành phố 3D', e); $$('canvas', el).forEach(c => c.remove()); const nut = $('.tpn', app); if (nut) nut.hidden = true; phang(el, pins); return (live = null); }
  if (window.__autoplay) window.__tp = live;   // để máy thử
  if (el.dataset.khu) { const b = K.nha.filter(x => x.s === el.dataset.khu).map(x => live.at[x.id]).filter(Boolean), n = live.next.find(x => x.s === el.dataset.khu)?.p, l = b.length ? b : n ? [n] : []; if (l.length) live.fly(l.reduce((a, q) => a + q[0], 0) / l.length, l.reduce((a, q) => a + q[1], 0) / l.length, (+el.dataset.xa || 60) * 1.9); }
  // khung nhỏ: bấm vào là sang trang Thành phố
  if (['nho', 'nha'].includes(k) && !el.closest('.qt,.gtp')) { el.style.cursor = 'pointer'; el.onclick = e => { if (!e.target.closest('a')) location.hash = 'thanh-pho'; }; }
  return live;
}

const NAM = ['Minh', 'Tuấn', 'Phúc', 'Dũng', 'Khoa', 'Sơn', 'Bình', 'Hải'], NU = ['Hạnh', 'Lan', 'Quyên', 'Thảo', 'Vy', 'Trâm', 'Ngân', 'Mai'], VIEC = ['chủ tiệm cà phê', 'môi giới nhà', 'làm quảng cáo', 'kế toán tự do', 'thợ điện', 'bán hàng', 'chủ xưởng', 'dược sĩ', 'giáo viên', 'lái xe giao hàng'];
const XE = { oto: 'Xe riêng', suv: 'Xe riêng', taxi: 'Xe taxi', buyt: 'Xe buýt', tai: 'Xe giao hàng', xemay: 'Xe máy' };
const TANG = ['Ý chính', 'Bài tập', 'Dùng thật'], TEN = ['Tầng trệt', 'Tầng hai', 'Tầng ba'];
const baiHoc = {}, lay = id => (baiHoc[id] ||= getJSON(`content/${id.split('-')[0]}/${id}.json`));

export function page(app, K, D) {
  const so = k => fmt(k), su = K.cho; let V = vi(K), trom = cuopHomNay(K), dungLai = false; const nc = () => nhuCau(K, V);
  app.innerHTML = `<section class="tp"><div class="tpm" data-city="full"></div>
    <header class="tph"><a class="tpve" href="#ban" title="Về trang học">${icon('ve')}<span>Về trang học</span></a><h1><small>${esc(K.bac.ban)} của</small>${esc(K.bac.ten)}</h1><p class="tpv" title="Tiền của bạn">💵 <b id="tien">${usd(V.con)}</b></p><ul>${[['dan', so(V.dan), 'cư dân'], ['nha', K.so + [...V.co].filter(x => mon(x)?.o).length, 'công trình'], ['sao', K.nha.filter(b => cap(b.best) === 3).length, 'mái vàng'], ['city', usd(V.gia), 'giá trị thành phố']].map(([i, n, t]) => `<li>${icon(i)}<b>${n}</b><span>${t}</span></li>`).join('')}</ul>${K.bac.sau ? `<p>${icon('len')}Còn ${K.bac.sau.con} bài nữa lên <b>${K.bac.sau.ten}</b></p>` : ''}<div class="tpx"><button class="main" id="xuong">${icon('dan')}Xuống phố</button><button class="ghost" id="xay">${icon('nhao')}Xây và mua</button><button class="ghost" id="zoo">${icon('thu')}Sở thú</button><button class="ghost" id="can">${icon('hd')}Phố cần gì</button><button class="ghost" id="so" aria-expanded="false">${icon('nk')}Sổ thành phố</button></div></header>
    ${trom ? `<button class="tpc" id="bat">${icon('bao')}<span><b>Có kẻ trộm trong phố</b>Xuống bắt, thưởng tới ${usd(TIEN_BAT(100))}</span></button>` : ''}
    <button class="main tpl0" id="len" hidden>${icon('len')}Lên cao</button>
    <div class="tpn">${[['cong', 'Lại gần'], ['tru', 'Ra xa'], ['xoay', 'Xoay'], ['len', 'Nhìn từ trên'], ['nha', 'Về giữa thành'], ['gio', 'Giờ trong ngày']].map(([i, t], n) => `<button data-n="${n}" aria-label="${t}" title="${t}" ${n === 5 ? 'aria-expanded="false"' : ''}>${icon(i)}</button>`).join('')}<label class="tpg" hidden><span>Giờ trong ngày</span><output>17:00</output><input type="range" min="0" max="23.95" step=".05" aria-label="Giờ trong ngày"><button type="button" class="lnk" id="dh">Theo đồng hồ của máy</button></label></div>
    <div class="tpt" id="tpt" aria-live="polite"></div></section>
    <section class="wrap tpl" id="sotp" hidden><button class="x tpx0" aria-label="Đóng">${icon('dong')}</button><div class="tp2"><div><h2>Công trình của bạn</h2>${K.so ? Object.keys(QUAN).map(s => { const l = K.nha.filter(b => b.s === s); return `<h3 class="${s}">${icon(s)}${QUAN[s]}</h3>${l.length ? `<ul class="nhas ${s}">${l.map(b => `<li><button data-b="${b.id}"><b>${hai(b.ten, b.anh)}</b><small>${CAP[cap(b.best)]}, ${b.best} điểm</small></button></li>`).join('')}</ul>` : '<p class="note">Chưa có gì. Học một bài của môn này để mở khu.</p>'}`; }).join('') : '<p>Phố còn trống. Mỗi bài học xong dựng một công trình có tên riêng.</p>'}</div>
    <div><h2>Biên niên sử</h2>${K.log.length ? `<ul class="bns">${K.log.slice(0, 14).map(x => { const b = x.id && K.nha.find(n => n.id === x.id); return `<li class="${x.t}">${icon({ xay: 'nha', nang: 'sao', su: 'bao', sua: 'viec' }[x.t])}<span><small>${viDate(x.day)}</small>${{ xay: () => `Dựng <b>${esc(b.ten)}</b>`, nang: () => `<b>${esc(b.ten)}</b> được nâng cấp`, su: () => `<b>${SU[x.e.k][0]}</b> ở ${QUAN[x.e.khu]}`, sua: () => esc(SU[x.e.k][2]) }[x.t]()}</span></li>`; }).join('')}</ul>` : '<p>Trang đầu còn trắng.</p>'}
    <h2>Luật của thành phố</h2><ul class="luat"><li><b>Học xong là có tiền.</b> Bài 100 điểm được $50,000, mỗi 10 điểm thấp hơn bớt $5,000, dưới 50 điểm thì không có. Luyện lại điểm cao hơn thì nhận thêm phần chênh.</li><li><b>Xây nhà mình trước.</b> Có nhà rồi mới mua được nội thất, xe, nhà khác, cửa tiệm và cầu đường.</li><li><b>Mỗi tuần ba ngày có kẻ trộm.</b> Đuổi kịp thì cảnh sát hỏi năm câu trong các bài đã có. Đúng từ bốn câu nhận $75,000, đúng cả năm nhận $100,000. Bỏ mặc thì một món trong phố bị phá và thành phố mất giá cho tới khi sửa.</li><li><b>Trời sáng tối theo đồng hồ của bạn.</b> Mở buổi tối thì phố lên đèn.</li><li><b>Một bài, một công trình.</b> Điểm cao thì cao tầng và đông dân, từ 85 trở lên được mái vàng. Luyện lại để nâng cấp.</li><li><b>Mỗi thẻ ôn trồng một cây hoa.</b> Ván đấu tập từ 70 điểm dựng một bức tượng. Việc ngoài đời kể lại thêm một con thuyền ngoài cảng.</li><li><b>Mỗi nhà ba tầng.</b> Học xong thì tầng trệt sáng đèn, bài tập từ 60 điểm thì sáng tầng hai, đem ra dùng rồi kể lại thì sáng tầng ba.</li><li><b>Xuống phố thì gặp người quen.</b> Họ đứng trước nhà của những bài bạn sắp quên nhất và hỏi lại một câu. Trả lời ở đây không đổi điểm hay lịch ôn.</li><li><b>Vắng ba ngày liền thì có chuyện.</b> Một sự cố ngẫu nhiên xảy ra. Học một bài, ôn từ năm thẻ, hoặc đấu một ván là dẹp xong một sự cố. Công trình không bao giờ mất.</li></ul></div></div></section>`;
  const box = $('#tpt'), tp = $('.tp', app), info = (h, lop = '') => { box.className = 'tpt ' + lop; box.innerHTML = h ? `<div>${h}<button class="x" aria-label="Đóng">${icon('dong')}</button></div>` : ''; tp.classList.toggle('mo', lop === 'monha'); box.onclick = e => { if (e.target.closest('.x')) { if (lop === 'monha') live?.dongNha(); info(''); } }; return box.firstElementChild; };
  const ke = s => D.next.find(x => x.s === s), tim = id => K.nha.find(b => b.id === id);
  const nhoCon = id => { const l = mem.allCards().filter(c => c.lesson === id); return l.length ? l.reduce((a, c) => a + (c.p ?? 0), 0) / l.length : null; };
  const hoc = n => (n.href.startsWith('#hoc') ? `<a class="btn" href="${n.href}">Học bài này để xây</a>` : '');

  /* bấm vào thứ gì trong phố */
  const pick = b => {
    if (!b) return info('');
    if (b.dan) { // người hoặc xe đang đi: máy quay đi theo
      if (b.dan !== 'nguoi') return info(`<h3>${XE[b.dan]}</h3><p class="note">Bạn đang đi theo xe này. Xe dừng đèn đỏ và tự chọn đường. Bấm chỗ khác để thôi.</p>`, 'nho1');
      const e = info(`<h3>${(b.nu ? NU : NAM)[(b.i * 3) % 8]}, ${VIEC[(b.i * 3) % 10]}</h3>${b.b ? `<p>Vừa ghé <b>${esc(b.b.ten)}</b>. Bài ở đó: ${esc(b.b.bai)}</p><p class="row"><button class="ghost" data-toi>Tới chỗ đó</button></p>` : '<p>Đang chờ căn nhà đầu tiên của bạn.</p>'}`, 'nho1'), t = $('[data-toi]', e); if (t) t.onclick = () => pick(live?.xem(b.b.id) || tim(b.b.id)); return;
    }
    if (b.m) return loTin(b);
    if (b.p) { const n = ke(b.s); return info(`<h3 class="${b.s}">${icon(b.s)}Khu đất kế tiếp, ${QUAN[b.s]}</h3><p>${esc(n.title)}</p>${hoc(n)}`); }
    const p = nhoCon(b.id), e = info(`<h3 class="${b.s}">${icon(b.s)}${hai(b.ten, b.anh)}</h3><p>${esc(b.bai)}</p><p class="note">${QUAN[b.s]}. ${CAP[cap(b.best)]}, cao nhất ${b.best} điểm, dựng ${ngayGiua(b.day)}.${p === null ? '' : ` Còn nhớ khoảng ${Math.round(p * 100)}%.`}</p><p class="row">${live ? '<button class="main" data-mo>Mở nhà ra xem</button>' : ''}<a class="btn alt" href="#hoc-${b.id}">${cap(b.best) < 3 ? 'Luyện lại để nâng cấp' : 'Xem lại bài'}</a></p>`), m = $('[data-mo]', e); if (m) m.onclick = () => moNha(b.id);
  };

  /* lô mua được, cửa tiệm, nhà của mình */
  const capTien = () => { V = vi(K); for (const e of $$('#tien,.db-t b', app)) e.textContent = usd(V.con); };
  const doiMon = id => { capTien(); if (!live) return; if (id && live.pho.doiMua(V, id) === false) dungLai = true; live.di?.doi(); bd?.lai(); };
  function loTin(l) {
    const h = l.hong, e = info(`<h3>${icon(l.toi ? 'nhao' : l.m.ban ? 'tui' : 'city')}${hai(l.m.ten)}</h3><p>${l.toi ? (V.xongNha ? 'Xuống phố rồi bước vào xem từng phòng.' : 'Xây theo từng bước: móng, tường, mái, rồi cửa và điện nước.') : esc(l.m.ke || '')}</p>${h ? `<p class="nguy"><b>Kẻ trộm đã phá chỗ này.</b> Thành phố đang mất ${usd(h.g)} giá trị.</p>` : ''}<p class="row">${h ? `<button class="main" data-sua ${V.con < giaSua(h) ? 'disabled' : ''}>Sửa, ${usd(giaSua(h))}</button>` : ''}${l.toi ? `<button class="main" data-mua>${V.xongNha ? 'Nâng cấp nhà' : 'Xây nhà'}</button>` : l.san && l.m.ban === 'xe' ? '<button class="main" data-mua>Xem xe</button>' : !l.co ? `<button class="main" data-mua>Xem và mua, ${usd(l.m.gia)}</button>` : l.m.ban ? '<button class="ghost" data-mua>Vào tiệm</button>' : '<span class="note">Của bạn</span>'}</p>`);
    const m = $('[data-mua]', e), q = $('[data-sua]', e); if (m) m.onclick = () => { info(''); moTiem(l); }; if (q) q.onclick = () => suaChua(h);
  }
  const suaChua = h => { if (V.con < giaSua(h)) return toast(`Còn thiếu ${usd(giaSua(h) - V.con)} để sửa.`); sua(h); info(''); doiMon('-'); toast('Đã sửa xong. Giá trị thành phố trở lại như cũ.'); };
  let quay1 = null; async function moTiem(l, x = {}) {
    if (quay1) return; const C = await import('./thanhpho/cuahang.js'), d = live?.di; d?.tamDung(true); tp.classList.add('mua'); const ban = l && l.co && !l.toi ? l.m.ban : null;
    quay1 = C.moCuaHang({ el: tp, V: () => vi(K), ten: ban ? l.m.ten : undefined, ban, tab: l?.toi ? 'nha' : l && !l.co ? l.m.loai : x.tab, mon: l && !l.co ? l.m.id : x.mon, xong: (id, m) => doiMon(m ? (m.loai === 'vat' || m.loai === 'xe' || m.loai === 'trong' ? '-' : m.id) : '-'), mo: id => setTimeout(() => moTiem(null, { tab: mon(id).loai, mon: id })), toi: m => { if (!dungLai && !live?.dangDi) { const q = live?.xemLo(m.loai === 'nha' ? 'nha' : m.id); if (q) pick(q); } },
      dong: () => { quay1 = null; tp.classList.remove('mua'); d?.tamDung(false); if (dungLai) { if (live?.dangDi) try { sessionStorage.setItem('ghe5:xuong', '1'); } catch { /* bỏ qua */ } page(app, K, D); } } });
  }
  function phoCan() {
    const n = nc(), e = info(`<h3>${icon('hd')}Phố cần gì</h3><ul class="nhuc">${Object.entries(n.o).map(([k, v]) => `<li class="${k === n.yeu ? 'yeu' : ''}"><span>${DO_TP[k]}</span><i><b style="width:${v}%"></b></i><em>${v}</em></li>`).join('')}</ul><p>${n.hong ? `Sửa chỗ bị phá trước: ${esc(n.hong.o === 'nha' ? 'nhà của bạn' : mon(n.hong.o)?.ten || 'một cửa tiệm')}.` : n.mon ? `Thiếu nhất là <b>${DO_TP[n.yeu].toLowerCase()}</b>. Bước hợp lý kế tiếp: <b>${hai(n.mon.ten)}</b>, ${usd(n.mon.gia)}.` : 'Mọi mặt đều ổn. Lên bậc mới thì nhu cầu sẽ tăng.'}</p>${n.hong || n.mon ? '<p class="row"><button class="main" data-lam>Xem ngay</button></p>' : ''}`, 'nho2'), b = $('[data-lam]', e);
    if (b) b.onclick = () => { info(''); if (n.hong) { const l = live?.xemLo(n.hong.o); return l && pick(l); } moTiem(null, { tab: n.mon.loai, mon: n.mon.id }); };
  }
  $('#xay').onclick = () => moTiem(null); $('#can').onclick = phoCan; $('#zoo').onclick = () => denKhu('zoo'); { const s = $('#sotp'), b = $('#so'), dat = v => { s.hidden = !v; b.setAttribute('aria-expanded', v); (v ? $('.tpx0', s) : b).focus({ preventScroll: true }); }; b.onclick = () => dat(s.hidden); $('.tpx0', s).onclick = () => dat(false); s.onkeydown = e => { if (e.key === 'Escape') dat(false); }; s.addEventListener('click', e => { if (e.target.closest('[data-b]')) s.hidden = true; }); }

  /* nói chuyện với cư dân: mười lượt, mỗi lượt chọn một trong hai câu */
  function noiCd(n, xong) {
    const lan = V.quen[n.id] || 0, c = cuocNoi(n, lan); let het = false; const thoat = k => { if (het) return; het = true; info(''); if (k) { chao(n.id, lan + 1); V = vi(K); } xong(k); }, noi1 = t => { if (n.noi) { n.noi.noi = true; clearTimeout(n.tt); n.tt = setTimeout(() => { if (n.noi) n.noi.noi = false; }, 900 + t.length * 38); } };
    const ve = (truoc, ho) => { const q = c.hoi(), chu = ho ? [ho, q[0]] : [c.chao, q[0]]; noi1(chu.join(' ')); const e = info(`<p class="ai"><b>${esc(n.ten)}</b><em>${esc(n.vai)}</em><span>${c.luot + 1}/${c.LUOT}</span></p>${truoc ? `<p class="toi">${esc(truoc)}</p>` : ''}${chu.map(x => `<p class="ho">${esc(x)}</p>`).join('')}<div class="tl">${[q[1], q[3]].map((x, i) => `<button data-i="${i}">${esc(x)}</button>`).join('')}</div>`, 'noi1'); dongX(); $$('[data-i]', e).forEach(b => (b.onclick = () => dap(+b.dataset.i))); $('[data-i]', e).focus({ preventScroll: true }); };
    const dap = i => { const r = c.dap(i); if (n.noi) n.noi.mat = 'cuoi'; if (!r.het) return ve(r.toi, r.ho); noi1(r.ho + r.ket); const e = info(`<p class="ai"><b>${esc(n.ten)}</b><em>${esc(n.vai)}</em><span>${c.LUOT}/${c.LUOT}</span></p><p class="toi">${esc(r.toi)}</p><p class="ho">${esc(r.ho)}</p><p class="ho">${esc(r.ket)}</p><p class="row"><button class="main" data-tb>Tạm biệt</button></p>`, 'noi1'); dongX(true); const b = $('[data-tb]', e); b.onclick = () => thoat(true); b.focus({ preventScroll: true }); };
    const dongX = k => { box.onclick = ev => { if (ev.target.closest('.x')) thoat(!!k); }; }; ve();
  }

  /* bắt được kẻ trộm: cảnh sát hỏi năm câu lấy từ các bài; đúng từ 80% thì có thưởng */
  async function canhSat(xong) {
    const daHoc = shuffle(K.nha.map(b => b.id)), them = daHoc.length < 6 ? shuffle((await getJSON('content/index.json').catch(() => ({ lessons: [] }))).lessons.map(l => l.id).filter(x => !daHoc.includes(x))) : [], cau = [];
    for (const id of [...daHoc, ...them]) { if (cau.length >= 5) break; const l = await lay(id).catch(() => null), ex = l && shuffle(l.exercises.filter(x => x.type === 'choice'))[0]; if (ex) cau.push({ ex, l }); } if (!cau.length) return xong(); let i = 0, dung = 0;
    const thoat = () => { info(''); xong(); }, giuX = () => { box.onclick = () => {}; $('.x', box)?.remove(); };
    const mo = () => { const e = info(`<p class="ai"><b>Thiếu uý Thu</b><em>Cảnh sát khu phố</em></p><p class="ho">Bắt được rồi, giỏi lắm. Trước khi lập biên bản, tôi hỏi bạn ${cau.length} câu về những thứ bạn đang học. Đúng từ ${Math.ceil(cau.length * DAT / 100)} câu thì nhận thưởng ${usd(TIEN_BAT(DAT))}, đúng hết thì ${usd(TIEN_BAT(100))}.</p><p class="row"><button class="main" data-bd>Hỏi đi</button></p>`, 'noi1'); giuX(); const b = $('[data-bd]', e); b.onclick = hoi1; b.focus({ preventScroll: true }); };
    const hoi1 = () => { const { ex, l } = cau[i], e = info(`<p class="ai">Câu ${i + 1}/${cau.length}, từ bài <b>${esc(l.title)}</b><span>Đúng ${dung}</span></p>${ex.passage ? `<p class="doan">${md(ex.passage)}</p>` : ''}<h3>${md(ex.q)}</h3><div class="chon3">${shuffle(ex.options).map(o => `<button data-o="${ex.options.indexOf(o)}">${md(o.t)}</button>`).join('')}</div><div class="kq" aria-live="polite"></div>`, 'hoi1'); giuX();
      $$('[data-o]', e).forEach(b => (b.onclick = () => { const kq = $('.kq', e); if (kq.innerHTML) return; const o = ex.options[+b.dataset.o]; if (o.ok) dung++; $$('[data-o]', e).forEach(q => { const z = ex.options[+q.dataset.o]; q.classList.add(z.ok ? 'o-d' : q === b ? 'o-s' : 'o-m'); if (z.ok || q === b) q.insertAdjacentHTML('beforeend', `<small>${z.ok ? 'Đúng. ' : 'Chưa đúng. '}${md(z.why)}</small>`); }); kq.innerHTML = `<p class="row"><button class="main">${i + 1 < cau.length ? 'Câu tiếp' : 'Xem kết quả'}</button></p>`; const n = $('button', kq); n.onclick = () => (++i < cau.length ? hoi1() : ket()); n.focus({ preventScroll: true }); kq.scrollIntoView({ block: 'nearest' }); })); };
    const ket = () => { const d = Math.round(dung / cau.length * 100), g = TIEN_BAT(d); ghiBat(dayKey(), d); trom = false; $('#bat')?.remove(); capTien(); bd?.lai(); const e = info(`<p class="ai"><b>Thiếu uý Thu</b><em>Cảnh sát khu phố</em></p>${g ? `<h3 class="thuong">💵 +${usd(g)}</h3><p class="ho">Đúng ${dung}/${cau.length} câu. Tiền thưởng của bạn đây. Thành phố yên rồi.</p>` : `<p class="ho">Đúng ${dung}/${cau.length} câu, chưa đủ để nhận thưởng. Kẻ trộm vẫn bị đưa về đồn. Ôn lại mấy bài vừa hỏi rồi lần sau thử tiếp.</p>`}<p class="row"><button class="main" data-x2>Đi tiếp</button></p>`, 'noi1'); giuX(); const b = $('[data-x2]', e); b.onclick = thoat; b.focus({ preventScroll: true }); };
    mo();
  }

  /* mở nhà: ba tầng là ba phần thật của bài */
  async function moNha(id, tang) {
    const b = tim(id); if (!b || !live) return; const L = live, m = await L.moNha(id, tang); if (!m || live !== L) return; diDung(); const x = [true, b.best >= 60, !!b.viec?.xong];
    const ve = f => {
      const e = info(`<h3 class="${b.s}">${icon(b.s)}${hai(b.ten, b.anh)}</h3><p class="note">${esc(b.bai)}</p><ol class="nha3">${TEN.map((t, i) => `<li class="${x[i] ? 'xong3' : ''}"><button data-f="${i}" aria-expanded="${f === i}"><small>${t}</small><b>${TANG[i]}</b><em>${x[i] ? 'Sáng đèn' : 'Chưa xong'}</em></button>${f === i ? '<div class="trong"></div>' : ''}</li>`).reverse().join('')}</ol>`, 'monha');
      $$('[data-f]', e).forEach(q => (q.onclick = () => (+q.dataset.f === f ? (m.nhin(), ve()) : m.vao(+q.dataset.f)))); if (f !== undefined) trong(f, $('.trong', e), ve);
    };
    m.chon = ve; ve(tang);
    async function trong(f, o) {
      if (f === 0) { o.innerHTML = `<p>${esc(b.y)}</p><p class="row"><a class="btn alt" href="#hoc-${id}">Xem lại bài</a></p>`; const l = await lay(id).catch(() => null); if (l && o.isConnected) o.insertAdjacentHTML('afterbegin', `<p>${md([].concat(l.idea)[0])}</p>`); return; }
      if (f === 1) { o.innerHTML = `<p>${b.best >= 85 ? `Cao nhất ${b.best} điểm. Nhà này đã có mái vàng.` : b.best >= 60 ? `Cao nhất ${b.best} điểm. Từ 85 điểm nhà lên mái vàng.` : `Cao nhất ${b.best} điểm. Từ 60 điểm tầng này sáng đèn.`}</p><p class="row"><a class="btn${b.best >= 85 ? ' alt' : ''}" href="#hoc-${id}">Luyện lại</a></p>`; return; }
      const v = b.viec; if (!v) { o.innerHTML = '<p>Bài này chưa giao việc ngoài đời.</p>'; return; }
      if (v.xong) { o.innerHTML = `<p>${esc(v.lam)}</p>${v.ke ? `<blockquote>${esc(v.ke)}</blockquote>` : ''}<p class="note">Bạn kể lại ${ngayGiua(v.ngay)}.</p>`; return; }
      o.innerHTML = `<p>${esc(v.lam)}</p><label for="t-ke"><b>${esc(v.hoi)}</b></label><textarea id="t-ke" rows="3"></textarea><p class="row"><button class="main">Kể lại để sáng đèn</button></p>`;
      $('button', o).onclick = async () => { const t = $('#t-ke', o).value.trim(); if (words(t) < 3) return $('#t-ke', o).focus(); D.ke({ id, day: v.day }, t); Object.assign(v, { xong: true, ke: t, ngay: null }); x[2] = true; live?.pho.ds.forEach(q => { if (q.id === id) q.viec = v; }); v.ngay = new Date().toLocaleDateString('sv'); m.moRa(live.pho.ds.find(q => q.id === id), 2); };
    }
  }

  /* xuống phố */
  const nutX = $('#xuong'), nutL = $('#len'), diDung = () => { if (live?.dangDi) return; tp.classList.remove('di'); nutL.hidden = true; }, lenCao = async () => { info(''); await live?.len(); diDung(); nutX.focus({ preventScroll: true }); };
  nutL.onclick = lenCao;
  nutX.onclick = async () => {
    if (!live) return; const L = live; nutX.disabled = true; info(''); scrollTo({ top: 0 }); tp.classList.add('di');
    const uu = K.nha.map(b => [b.id, nhoCon(b.id) ?? 1]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    const d = await L.xuong({ V: () => vi(K), tiem: l => (l.hong ? suaChua(l.hong) : moTiem(l)), trongNha: () => moTiem(null, { tab: 'trong' }), tieu: (ten, g) => { if (vi(K).con < g) return false; tieu(ten, g); setTimeout(capTien, 30); return true; }, noi: noiCd, xe: id => { import('./thanhpho/kinhte.js').then(k => { k.chonXe(id); capTien(); }); },
      trom: { co: trom, chon: q => { const V1 = vi(K), l = []; for (let i = 0; i < 8; i++) { const m = mucTrom(V1), o = m && [...L.pho.lo.values()].find(x => x.m.id === m.id); if (o) l.push([o, Math.abs(Math.hypot(o.x - q.x, o.z - q.z) - 45)]); } return l.sort((a, b) => a[1] - b[1])[0]?.[0]; }, pha: l => { const V1 = vi(K), m = l.toi ? { gia: 35000 } : l.san ? { gia: 30000 } : l.m; if (V1.hu.some(h => h.id === 'd' + dayKey())) return; pha(l.m.id, matTrom(m), dayKey()); doiMon('-'); toast(`Kẻ trộm vừa phá ${l.toi ? 'nhà của bạn' : l.m.ten}. Đuổi theo đi, nó còn quanh đây.`); }, bat: canhSat },
      uu, chuKe: s => (ke(s).href.startsWith('#hoc') ? `Xây ở đây: ${ke(s).title}` : 'Khu đất chờ bài mới'), nha: id => moNha(id), dat: s => { location.hash = ke(s).href.slice(1); }, thoat: lenCao, hoi, het: (dung, all) => info(`<h3>${icon('dan')}Đã gặp đủ người quen</h3><p>Bạn nhớ đúng ${dung}/${all} câu.${D.due ? ` Hôm nay có ${D.due} thẻ tới hạn.` : ''}</p>${D.due ? '<p class="row"><a class="btn" href="#on">Ôn ngay</a></p>' : ''}`) });
    nutX.disabled = false; if (live !== L) return; if (!d) return diDung(); nutL.hidden = false; capTien();
  };
  // đi xe buýt tới khu vui chơi ở xa
  async function denKhu(kieu) { if (!live) return; if (!live.di) await nutX.onclick(); live?.di?.toiKhu(kieu); }
  const nutB = $('#bat'); if (nutB) nutB.onclick = () => nutX.click();
  // Người quen hỏi: lấy câu chọn có sẵn trong bài, không có thì lấy một thẻ nhớ
  async function hoi(n, xong) {
    const l = await lay(n.b.id).catch(() => null); if (!l) { info(''); return xong(null); }
    const ex = l.exercises.find(x => x.type === 'choice'), c = l.cards[new Date().getDate() % l.cards.length], chao = `<p class="ai">${esc(n.ten)} hỏi, từ bài <b>${esc(n.b.bai)}</b></p>`; let het = false; const dong = k => { if (!het) { het = true; xong(k); } };
    const e = info(ex ? `${chao}${ex.passage ? `<p class="doan">${md(ex.passage)}</p>` : ''}<h3>${md(ex.q)}</h3><div class="chon3">${shuffle(ex.options).map(o => `<button data-o="${ex.options.indexOf(o)}">${md(o.t)}</button>`).join('')}</div><div class="kq" aria-live="polite"></div>` : `${chao}<h3>${md(c.q)}</h3><div class="kq" aria-live="polite"><p class="row"><button class="main" data-lat>Nhớ ra rồi thì lật</button></p></div>`, 'hoi1');
    box.onclick = ev => { if (ev.target.closest('.x')) { info(''); dong(null); } }; const kq = $('.kq', e), tiep = k => { const b = $('[data-tiep]', kq); b.onclick = () => { info(''); dong(k); }; b.focus({ preventScroll: true }); kq.scrollIntoView({ block: 'nearest' }); };
    $$('[data-o]', e).forEach(b => (b.onclick = () => { if (kq.innerHTML) return; const o = ex.options[+b.dataset.o]; $$('[data-o]', e).forEach(q => { const z = ex.options[+q.dataset.o]; q.classList.add(z.ok ? 'o-d' : q === b ? 'o-s' : 'o-m'); q.insertAdjacentHTML('beforeend', `<small>${z.ok ? 'Đúng. ' : q === b ? 'Chưa đúng. ' : ''}${md(z.why)}</small>`); }); kq.innerHTML = '<p class="row"><button class="main" data-tiep>Đi tiếp</button></p>'; tiep(!!o.ok); }));
    const lat = $('[data-lat]', e); if (lat) lat.onclick = () => { kq.innerHTML = `<p>${md(c.a)}</p><p class="row"><button class="main" data-tiep>Đúng ý tôi nhớ</button><button class="ghost" data-sai>Tôi nhớ sai</button></p>`; tiep(true); $('[data-sai]', kq).onclick = () => { info(''); dong(false); }; };
  }

  const chuyen = () => { if (!su.length) return; const e = su[0]; info(`<h3 class="nguy">${icon('bao')}${SU[e.k][0]}</h3><p>${esc(SU[e.k][1](QUAN[e.khu]))}</p><p class="note">Bạn vắng ${e.gap} ngày.${su.length > 1 ? ` Còn ${su.length - 1} chuyện nữa sau chuyện này.` : ''} Làm một trong ba việc này là xử lý xong:</p><p class="row">${D.pick ? `<a class="btn" href="${D.pick}">Học một bài</a>` : ''}${D.due >= 5 ? '<a class="btn alt" href="#on">Ôn năm thẻ</a>' : ''}<a class="btn alt" href="#dau">Đấu một ván</a></p>`); };
  const go = $('.tpg', app), gi = $('input', go), veGio = () => { const g = live?.gio() ?? 17; gi.value = g; $('output', go).textContent = `${Math.floor(g)}:${String(Math.floor(g % 1 * 60)).padStart(2, '0')}`; };
  gi.oninput = () => { live?.gio(+gi.value); veGio(); }; $('#dh').onclick = e => { e.preventDefault(); live?.gioMay(); veGio(); };
  $$('.tpn button', app).forEach(b => (b.onclick = () => live && [a => a.zoom(.7), a => a.zoom(1.43), a => a.turn(.7), a => a.top(), a => a.home(), () => { go.hidden = !go.hidden; b.setAttribute('aria-expanded', !go.hidden); veGio(); }][b.dataset.n](live)));
  $$('[data-b]', app).forEach(b => (b.onclick = async () => { const x = tim(b.dataset.b); scrollTo({ top: 0, behavior: 'smooth' }); if (live?.dangDi) await lenCao(); live?.xem(x.id); pick(x); }));
  let bd = null;
  mount(app, K, { quay: su.length ? 0 : .012, pick, chuKe: s => `Khu đất kế tiếp, ${QUAN[s]}`, tenLo: l => (l.co ? l.m.ten : `${l.m.ten}, ${usd(l.m.gia)}`) }).then(async c => {
    if (c) {
      const B = await import('./thanhpho/bando.js'); if (live !== c) return; bd = B.taoBanDo(tp, { pho: c.pho, V: () => vi(K), cho: () => { const d = c.di; if (d) return { ...(d.toi.trong ? { x: d.NHA.x, z: d.NHA.z } : { x: d.vt.x, z: d.vt.z }), yaw: d.yaw, di: true }; const q = c.san.k.target; return { x: q.x, z: q.z, yaw: 0 }; },
        ghim: () => { const d = c.di; if (!d) return []; const t = d.cd?.trom; return [...d.Q.filter(n => !n.xong).map(n => ({ x: n.x, z: n.z, mau: '#ffd27a' })), ...(d.cd?.N || []).map(n => ({ x: n.x, z: n.z, mau: '#8fd6ff' })), ...(t && ['rinh', 'chay'].includes(t.tt) ? [{ x: t.x, z: t.z, mau: '#ff3b3b', to: 1 }] : [])]; },
        bam: p => { const d = c.di; if (p.v?.khu) return denKhu(p.v.khu.kieu); if (d) { const [x, z] = p.v?.m ? d.cuaLo(p.v) : p.v ? [p.v.x, p.v.z + (p.v.ry ? -11.6 : 11.6)] : [p.x, p.z]; if (!d.diToi(x, z)) toast(d.toi.che === 'xe' ? 'Đang lái xe. Chạy theo bản đồ tới đó nhé.' : 'Chưa có đường đi bộ tới đó.'); return; } if (p.v) { p.v.m ? c.xemLo(p.v.toi ? 'nha' : p.v.m.id) : p.v.p ? null : c.xem(p.v.id); return pick(p.v.p ? p.v : p.v.m ? p.v : tim(p.v.id)); } c.fly(p.x, p.z); } });
      c.san.moi.push(dt => bd.ve(dt)); let vao = false; try { vao = sessionStorage.getItem('ghe5:xuong') === '1'; sessionStorage.removeItem('ghe5:xuong'); } catch { /* bỏ qua */ } if (vao) { nutX.click(); return; }
    } if (c && su.length) setTimeout(() => { if (live === c && !c.dangDi) { c.toi(su[0]); chuyen(); } }, 900); else if (!c) { nutX.hidden = true; $('.tpm', app)?.insertAdjacentHTML('beforeend', '<p class="khong">Máy này không vẽ được bản đồ 3D. Danh sách công trình ở bên dưới vẫn đầy đủ.</p>'); } });
  if (su.length) chuyen();
}
