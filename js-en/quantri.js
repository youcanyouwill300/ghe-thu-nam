// Trang quản trị: ai đang vào, lần cuối vào, đã làm gì, thành phố tới đâu, đặt lại mật khẩu.
import { $, $$, esc, fmt, toast, dialog, viDate, ngayGiua, giua, dayKey, addDays, pad } from './util.js';
import { icon } from './icons.js';
import * as may from './dongbo.js';
import * as kingdom from './kingdom.js';
import * as city from './cityui.js';
import { loi } from './taikhoan.js';

const gio = t => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const luc = t => (t ? `${gio(t)}, ${viDate(dayKey(new Date(t))).replace(/^.*?, /, '')}/${new Date(t).getFullYear()}` : 'none');
const cach = (t, n) => { const s = Math.max(0, (n - t) / 1000); return !t ? 'never' : s < 90 ? 'just now' : s < 5400 ? `${Math.round(s / 60)} min ago` : s < 129600 ? `${Math.round(s / 3600)} hr ago` : `${(n => (+n === 1 ? "# day" : "# days").replace('#', n))(Math.round(s / 86400))} ago`; };
const ten = v => v.charAt(0).toUpperCase() + v.slice(1);
const mo = '<em class="dang">In the app now</em>';
const COT = [['ten', 'Learner', u => u.ten.toLowerCase()], ['vao', 'Last sign-in', u => -u.vao], ['thay', 'Last active', u => (u.mo ? -Infinity : -u.thay)], ['so', 'Lessons', u => -u.so], ['diem', 'Points', u => -u.diem], ['n30', 'Study days / 30', u => -u.n30], ['con', 'Auto-deletes in', u => u.con ?? 999]];
let xep = 'thay', loc = '', tab = 'nguoi', hen = 0;
const hong = (app, e, lai) => { app.innerHTML = `<section class="wrap top"><h1>Admin</h1><p>${loi(e)}</p><p><button class="main" id="lai">Try again</button></p></section>`; $('#lai').onclick = lai; };
export const dung = () => clearInterval(hen);

// Soạn bài mới: mở app Claude trên chính máy này với lời nhắn viết sẵn. Trang không giữ khoá nào; ai không có quyền vào repo thì lời nhắn này không làm được gì.
const NHAN = 'Soạn bài mới cho web học Ghế Thứ Năm (project Education). Tôi là quản trị viên, tôi đồng ý cho đăng bài mới đạt yêu cầu lên web công khai và lưu vào GitHub. Đọc đầy đủ file ~/.kobe/commands/project-education-soanbai.md rồi làm đúng từng bước. Máy chưa có file đó thì cài hoặc cập nhật bộ lệnh trước: cần git, GitHub CLI và đăng nhập GitHub; tải https://github.com/youcanyouwill300/Kobe-Core.git vào ~/.kobe/source (có rồi thì kéo bản mới), chạy scripts/install.ps1 trong đó, rồi mở lại file.';
function soanBai() {
  const dt = /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!dt) location.href = 'claude://code/new?q=' + encodeURIComponent(NHAN);
  dialog(`<h2>${dt ? 'This needs a computer' : 'Opening Claude'}</h2>${dt ? '<p>The professors write lessons in the Claude desktop app. Open this page on any computer and try again.</p>' : '<p>Your browser may ask whether to open Claude. The message is already filled in: <b>press Send once</b> and the professors get started. Two lessons can take a while, so leave Claude open.</p><p>If Claude doesn\'t open, or you use another AI app, copy the message and paste it there.</p>'}<p class="row">${dt ? '' : '<button class="main" id="sb-c">Copy message</button>'}<button class="ghost" id="sb-x">Close</button></p>`, (d, dong) => {
    $('#sb-x', d).onclick = dong; const c = $('#sb-c', d); if (c) c.onclick = () => navigator.clipboard.writeText(NHAN).then(() => toast('Copied.'), () => toast('This browser blocks copying.'));
  });
}

export async function danhSach(app, con, INDEX) {
  dung(); app.innerHTML = '<section class="wrap top qt"><h1>Admin</h1><p class="wait">Getting the list</p></section>';
  let r; const lay = async () => { r = await may.goi('qt-ds'); };
  try { await lay(); } catch (e) { return con() && hong(app, e, () => danhSach(app, con, INDEX)); } if (!con()) return;
  const than = () => {
    if (tab === 'log') return r.log.length ? `<div class="scroll"><table><thead><tr><th>Time</th><th>Account</th><th>Action</th><th>Device</th></tr></thead><tbody>${r.log.map(l => `<tr><td>${luc(l.luc)}</td><td>${r.ds.some(u => u.id === l.id) ? `<a href="#quan-tri-${esc(l.id)}">${esc(l.id)}</a>` : esc(l.id)}</td><td>${esc(ten(l.viec))}</td><td>${esc(l.may) || '–'}</td></tr>`).join('')}</tbody></table></div>` : '<p>No sign-ins yet.</p>';
    const f = COT.find(c => c[0] === xep)[2], q = loc.toLowerCase(), ds = r.ds.filter(u => !q || u.ten.toLowerCase().includes(q) || u.id.includes(q)).sort((a, b) => { const x = f(a), y = f(b); return x < y ? -1 : x > y ? 1 : 0; });
    return ds.length ? `<div class="scroll"><table class="qt-b"><thead><tr>${COT.map(c => `<th ${c[0] === xep ? 'aria-sort="ascending"' : ''} class="${['so', 'diem', 'n30'].includes(c[0]) ? 'so1' : ''}"><button data-x="${c[0]}">${c[1]}</button></th>`).join('')}</tr></thead><tbody>${ds.map(u => `<tr data-u="${esc(u.id)}"><td><a href="#quan-tri-${esc(u.id)}">${esc(u.ten)}</a><small>${esc(u.id)}${u.vai === 'admin' ? ', admin' : ''}${u.doi ? ', password change pending' : ''}</small></td><td>${cach(u.vao, r.gio)}<small>${luc(u.vao)}</small></td><td>${u.mo ? mo : cach(u.thay, r.gio)}</td><td class="so1">${u.so}<small>${kingdom.bac(u.so).ten}</small></td><td class="so1">${fmt(u.diem)}</td><td class="so1">${u.n30}</td><td>${u.con == null ? 'never' : `<span class="${u.con <= 14 ? 'neg' : ''}">${(n => (+n === 1 ? "# day" : "# days").replace('#', n))(u.con)}</span>`}</td></tr>`).join('')}</tbody></table></div>` : '<p>No matches.</p>';
  };
  const noi = () => {
    $('#qt-t').innerHTML = than();
    $$('[data-x]', app).forEach(b => (b.onclick = () => { xep = b.dataset.x; noi(); }));
    $$('[data-u]', app).forEach(t => (t.onclick = e => { if (!e.target.closest('a')) location.hash = 'quan-tri-' + t.dataset.u; }));
  };
  const so = () => { const h = r.gio - 7 * 864e5; $('#qt-s').innerHTML = [['Account', r.ds.length], ['In the app now', r.ds.filter(u => u.mo).length], ['Studied in the last 7 days', r.ds.filter(u => u.n7 > 0).length], ['Created in the last 7 days', r.ds.filter(u => u.tao > h).length], ['Auto-deletes within 14 days', r.ds.filter(u => u.con != null && u.con <= 14).length]].map(([t, n]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join(''); $('#qt-g').textContent = `Updated at ${gio(r.gio)}, refreshes every minute`; };
  const moi1 = INDEX.filter(l => l.added === dayKey()).length;
  app.innerHTML = `<section class="wrap top qt"><header class="qt-d"><div><h1>Admin</h1><p>${moi1 ? `${(n => (+n === 1 ? "# new lesson" : "# new lessons").replace('#', n))(moi1)} added today.` : 'No new lessons yet today.'}</p></div><button class="main" id="qt-sb">Install new study</button></header><dl class="data" id="qt-s"></dl><div class="tabs" role="tablist"><a href="#quan-tri" data-t="nguoi">Learner</a><a href="#quan-tri" data-t="log">Sign-in log</a></div><div class="qt-h"><input type="text" id="qt-q" placeholder="Search by name" aria-label="Learners" value="${esc(loc)}"><button class="ghost" id="qt-m">Refresh</button><small id="qt-g"></small></div><div id="qt-t"></div><p class="note">In the app now: active within the last 5 minutes. Accounts are deleted automatically, with all progress, ${r.xoaSau} days after the last sign-in or visit. Admin accounts are never deleted.</p></section>`;
  const tb = () => { $$('[data-t]', app).forEach(a => (a.dataset.t === tab ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); $('#qt-q').hidden = tab === 'log'; };
  $$('[data-t]', app).forEach(a => (a.onclick = e => { e.preventDefault(); tab = a.dataset.t; tb(); noi(); }));
  $('#qt-q').oninput = e => { loc = e.target.value; noi(); };
  const moi = async b => { if (b) b.disabled = true; try { await lay(); if (con()) { so(); noi(); } } catch (e) { if (b) toast(loi(e)); } if (b) b.disabled = false; };
  $('#qt-sb').onclick = soanBai; $('#qt-m').onclick = e => moi(e.currentTarget); so(); tb(); noi();
  hen = setInterval(() => { if (!con()) return dung(); if (!document.hidden) moi(); }, 60000);
}

// Giờ nằm sẵn trong mã của mỗi mục (uid = thời điểm ở hệ 36 + 4 ký tự)
const gioMa = i => { const t = parseInt(String(i).slice(0, -4), 36); return t > 16e11 && t < 4e12 ? t : 0; };
function viecNgay(d, bai) {
  const l = [];
  for (const [i, x] of Object.entries(d.lessons)) l.push([x.end, 'hoc', `${x.redo ? 'Practiced again' : 'Learned'} <b>${esc(bai(i))}</b>`, `${x.score} points${x.mins ? `, ${x.mins} min` : ''}`, x.phan]);
  for (const [i, x] of Object.entries(d.spar)) l.push([gioMa(i), 'dau', `Sparring <b>${esc(x.title)}</b>`, `${x.score} points`]);
  for (const [i, x] of Object.entries(d.remix)) l.push([gioMa(i), 'on', `New drill for <b>${esc(bai(x.lesson))}</b>`, x.score == null ? '' : `${x.score} points`]);
  if (d.review?.n) l.push([0, 'nho', `Reviewed <b>${(n => (+n === 1 ? "# card" : "# cards").replace('#', n))(d.review.n)}</b>`, `${d.review.ok} remembered right away`]);
  for (const [i, x] of Object.entries(d.missions)) if (x.done) l.push([0, 'viec', `${x.skip ? 'Skipped' : 'Reported on'} a real-life task from <b>${esc(bai(x.lesson || i))}</b>`, '']);
  if (d.hoi) l.push([0, 'tim', `Asked a professor <b>${(n => (+n === 1 ? "# question" : "# questions").replace('#', n))(d.hoi)}</b>`, '']);
  for (const g of d.gopY) l.push([0, 'tin', `${g.sai ? 'Correction' : 'Feedback'} on <b>${esc(bai(g.lesson))}</b>${g.text ? `<q>${esc(g.text)}</q>` : ''}`, '']);
  return l.sort((a, b) => b[0] - a[0]);
}

export async function hoSo(app, id, INDEX, con) {
  dung(); app.innerHTML = '<section class="wrap top qt"><p><a href="#quan-tri">Admin</a></p><p class="wait">Opening the profile</p></section>';
  let r; try { r = await may.goi('qt-xem', { nguoi: id }); } catch (e) { return con() && hong(app, e.code === 'khong_co' ? { code: 'khong_co' } : e, () => hoSo(app, id, INDEX, con)); } if (!con()) return;
  const u = r.nguoi, ngay = r.ngay.sort((a, b) => (a.day < b.day ? -1 : 1)), K = kingdom.build(INDEX, dayKey(), ngay), B = kingdom.BAC, ten1 = Object.fromEntries(INDEX.map(l => [l.id, l.title])), bai = i => ten1[i] || i || 'a lesson', toi1 = may.phien()?.id === u.id;
  const ds = ngay.slice().reverse().map(d => [d, viecNgay(d, bai)]).filter(x => x[1].length), phut = ngay.reduce((a, d) => a + Object.values(d.lessons).reduce((s, l) => s + (l.mins || 0), 0), 0), t = dayKey();
  const nhiet = Array.from({ length: 84 }, (_, i) => { const k = addDays(t, i - 83), d = ngay.find(x => x.day === k), n = d ? viecNgay(d, bai).length : 0; return `<i class="l${Math.min(4, n)}" title="${viDate(k)}: ${(n => (+n === 1 ? "# activity" : "# activities").replace('#', n))(n)}"></i>`; }).join('');
  app.innerHTML = `<section class="wrap top qt"><p><a href="#quan-tri">Admin</a></p><header class="qt-d"><div><h1>${esc(u.ten)}</h1><p>${esc(u.id)}${u.vai === 'admin' ? ', administrator' : ''}. ${u.mo ? mo : `Last active ${cach(u.thay, r.gio)}`}.</p></div>${toi1 ? '<a class="btn alt" href="#tai-khoan">Change my password</a>' : '<button class="main" id="qt-mk">Reset password</button>'}</header>
    <dl class="data"><div><dt>Last sign-in</dt><dd>${cach(u.vao, r.gio)}</dd></div><div><dt>Account created</dt><dd>${luc(u.tao).split(', ')[1]}</dd></div><div><dt>Total points</dt><dd>${fmt(u.diem)}</dd></div><div><dt>Average lesson score</dt><dd>${u.so ? u.tb : '–'}</dd></div><div><dt>Days studied</dt><dd>${u.nh}</dd></div><div><dt>Day streak</dt><dd>${u.chuoi}</dd></div><div><dt>Lesson hours</dt><dd>${fmt(phut / 60, 1)}</dd></div><div><dt>Auto-deletes in</dt><dd>${u.con == null ? 'never' : u.con + ' days'}</dd></div></dl>
    <h2>City: ${esc(K.bac.ten)}</h2><ol class="qt-g">${B.map((b, i) => `<li class="${i < K.bac.i ? 'qua1' : i === K.bac.i ? 'nay' : ''}"><b>${b[1]}</b><small>${(n => (+n === 1 ? "# lesson" : "# lessons").replace('#', n))(b[0])}</small></li>`).join('')}</ol>
    <div class="qt-c" data-city="nho" data-xa="${Math.round(Math.max(84, 64 + K.so * 1.9))}"></div>
    <p>${(n => (+n === 1 ? "# resident" : "# residents").replace('#', n))(fmt(K.dan))}, ${(n => (+n === 1 ? "# building" : "# buildings").replace('#', n))(K.so)}, ${(n => (+n === 1 ? "# gold roof" : "# gold roofs").replace('#', n))(K.nha.filter(b => kingdom.cap(b.best) === 3).length)}, ${(n => (+n === 1 ? "# tree" : "# trees").replace('#', n))(K.the)} from review cards, ${(n => (+n === 1 ? "# statue" : "# statues").replace('#', n))(K.tuong)}.${K.bac.sau ? ` ${(n => (+n === 1 ? "# more lesson" : "# more lessons").replace('#', n))(K.bac.sau.con)} to ${K.bac.sau.ten}.` : ''}${K.cho.length ? ` ${(n => (+n === 1 ? "# event" : "# events").replace('#', n))(K.cho.length)} waiting to be settled after ${(n => (+n === 1 ? "# day" : "# days").replace('#', n))(K.nghi)} away.` : ''}</p>
    ${K.so ? `<details><summary>Buildings so far</summary>${Object.keys(kingdom.QUAN).map(s => { const l = K.nha.filter(b => b.s === s); return l.length ? `<h3 class="${s}">${kingdom.QUAN[s]}, ${l.length} of ${INDEX.filter(x => x.subject === s).length} lessons</h3><ul>${l.map(b => `<li>${esc(b.ten)}: ${giua(city.CAP[kingdom.cap(b.best)])}, ${b.best} points, built ${ngayGiua(b.day)}</li>`).join('')}</ul>` : ''; }).join('')}</details>` : ''}
    <h2>What they've done</h2><div class="heat" role="img" aria-label="Activity, last 12 weeks">${nhiet}</div>
    ${ds.length ? `<div class="qt-n">${ds.map(([d, l], i) => `<details ${i < 3 ? 'open' : ''}><summary>${viDate(d.day)}<small>${(n => (+n === 1 ? "# activity" : "# activities").replace('#', n))(l.length)}</small></summary><ul>${l.map(([g, ic, h, p, phan]) => `<li>${icon(ic)}<div>${h}${phan?.length ? `<details><summary>Score by section</summary><ul>${phan.map(q => `<li>${esc(q.t)}: ${q.d == null ? 'trial, not scored' : +q.d + ' points'}</li>`).join('')}</ul></details>` : ''}</div><span>${p}</span><time>${g ? gio(g) : ''}</time></li>`).join('')}</ul></details>`).join('')}</div>` : '<p>No lessons yet.</p>'}
    <h2>Sign-ins</h2><div class="scroll"><table><thead><tr><th>Time</th><th>Action</th><th>Device</th></tr></thead><tbody>${r.log.map(l => `<tr><td>${luc(l.luc)}</td><td>${esc(ten(l.viec))}</td><td>${esc(l.may) || '–'}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">This page doesn't show learners' notes, answers or AI questions.</p></section>`;
  city.mount(app, K);
  const n = $('#qt-mk'); if (n) n.onclick = () => dialog(`<h2>Reset the password for ${esc(u.ten)}?</h2><p>This signs the person out everywhere. Send them the temporary password, and they'll have to set a new one when they sign in. Progress isn't affected.</p><label for="mk-t">Temporary password<input type="text" id="mk-t" autocomplete="off" spellcheck="false" value="${tam()}"></label><p class="vao-loi" id="mk-l" role="alert" hidden></p><p class="row"><button class="main" id="mk-d">Reset</button><button class="ghost" id="mk-h">Cancel</button></p>`, (d, dong) => {
    $('#mk-h', d).onclick = dong;
    $('#mk-d', d).onclick = async e => {
      const b = e.currentTarget, m = $('#mk-t', d).value.trim(), bao = x => { const l = $('#mk-l', d); l.textContent = x; l.hidden = false; }; if (m.length < 8) return bao('The password needs at least 8 characters.'); b.disabled = true;
      try { await may.goi('qt-mk', { nguoi: u.id, moi: await may.bamMk(u.id, m) }); d.innerHTML = `<h2>Password reset</h2><p>Send this to ${esc(u.ten)}. Once you close this box you can't see it again.</p><p>Username <b>${esc(u.id)}</b></p><p class="mahoc">${esc(m)}</p><p class="row"><button class="main" id="mk-c">Copy</button><button class="ghost" id="mk-x">Close</button></p>`; $('#mk-c', d).onclick = () => navigator.clipboard.writeText(`Username: ${u.id}
Temporary password: ${m}`).then(() => toast('Copied.'), () => toast('This browser blocks copying.')); $('#mk-x', d).onclick = () => { dong(); if (con()) hoSo(app, id, INDEX, con); }; }
      catch (x) { b.disabled = false; bao(loi(x)); }
    };
  });
}
const tam = () => { const C = 'abcdefghjkmnpqrstuvwxyz23456789', o = []; while (o.length < 12) for (const b of crypto.getRandomValues(new Uint8Array(20))) if (b < 248 && o.length < 12) o.push(C[b % 31]); return o.join('').replace(/(.{4})(?=.)/g, '$1-'); };
