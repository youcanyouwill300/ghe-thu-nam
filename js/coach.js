// Chuẩn bị cuộc nói chuyện có thật, và so tay nghề giữa hai lần đấu cùng một ca.
import { $, esc, md, viDate, addDays, dayKey, words, toast } from './util.js';
import * as store from './store.js';
import * as live from './live.js';

export const pastRuns = id => store.days().flatMap(d => Object.values(d.spar || {}).filter(x => x.id === id).map(x => ({ ...x, day: d.day })));   // mới nhất trước
// Ca đã đấu cách đây ít nhất 28 ngày và chưa đấu lại: rủ đấu lại để thấy mình khác đi chỗ nào
export function retest() {
  const last = {};
  for (const d of store.days()) for (const x of Object.values(d.spar || {})) if (x.id !== 'that' && !last[x.id]) last[x.id] = { ...x, day: d.day };
  return Object.values(last).filter(x => x.day <= addDays(dayKey(), -28)).sort((a, b) => (a.day < b.day ? -1 : 1))[0];
}
export function compare(old, now) {
  const mine = t => (t || []).filter(x => x.me).map(x => `<p>${esc(x.text)}</p>`).join('');
  const d = now.score - old.score;
  return `<h3>So với lần trước</h3><p>${viDate(old.day)}: ${old.score} điểm. Hôm nay: ${now.score} điểm${d ? `, ${d > 0 ? 'tăng' : 'giảm'} ${Math.abs(d)}` : ''}. Một ván không nói hết tay nghề, hãy nhìn cách bạn mở lời và hỏi.</p><div class="so2"><div><b>Bạn lần trước</b>${mine(old.turns)}</div><div><b>Bạn hôm nay</b>${mine(now.turns)}</div></div>`;
}
const F = [['who', 'Người kia là ai, tính thế nào?', 'Ví dụ: sếp trực tiếp, ít nói, sợ vượt ngân sách'], ['what', 'Chuyện cần nói là gì?', 'Ví dụ: xin chuyển sang làm bốn ngày một tuần'], ['want', 'Kết quả bạn muốn?', 'Ví dụ: được thử trong hai tháng'], ['fear', 'Bạn lo nhất điều gì?', 'Ví dụ: sếp nói "để tính sau" rồi thôi']];
const TK = 'ghe5:that';   // ca vừa dựng, giữ trên máy này tới khi chấm xong, để tải lại trang không mất
export const drop = () => { try { localStorage.removeItem(TK); } catch { /* bỏ qua */ } };
const show = (app, sc, play) => {
  app.innerHTML = `<section class="wrap top ${sc.subject}"><h1>${esc(sc.title)}</h1><p>${md(sc.scene)}</p>${sc.prep.length ? `<h2>Cầm sẵn trong tay</h2><ol class="steps">${sc.prep.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}<p class="row"><button class="main" id="p-in">Vào nói thử</button><button class="ghost" id="p-new">Dựng ca khác</button></p></section>`;
  $('#p-in').onclick = () => play(sc); scrollTo(0, 0);
};
export function prep(app, P, play) {
  let old = null; try { old = JSON.parse(localStorage.getItem(TK)); } catch { /* bỏ qua */ }
  if (old?.title && Array.isArray(old.prep)) { show(app, old, play); $('#p-new').onclick = () => { drop(); prep(app, P, play); }; return; }
  app.innerHTML = `<section class="wrap top"><h1>Chuẩn bị một cuộc nói chuyện có thật</h1><p>Tả ngắn thôi. Giáo sư dựng người kia thành một ca đấu tập, có điều họ giấu, rồi bạn nói thử trước khi gặp thật.</p><p class="lim"><b>Không gõ tên thật, số điện thoại, số tài khoản hay hồ sơ khách.</b> Chỉ tả vai và tính cách là đủ. App chặn được số điện thoại, không nhận ra được tên.</p>
    <div class="form">${F.map(([k, l, h]) => `<label for="p-${k}">${l}<textarea id="p-${k}" rows="2" placeholder="${esc(h)}"></textarea></label>`).join('')}<label for="p-s">Nhờ ai kèm<select id="p-s"><option value="sales">${esc(P.sales.name)}: có tiền, giá, điều khoản</option><option value="social">${esc(P.social.name)}: quan hệ, chuyện khó nói</option></select></label><label class="ck"><input type="checkbox" id="p-q"> Không giữ lời thoại. Nhật ký chỉ ghi điểm và một câu nhận xét.</label><p class="note">Để trống thì lời thoại nằm trong nhật ký của bạn, chỉ bạn đọc được.</p><p><button class="main" id="p-go">Dựng ca này</button></p></div></section>`;
  $('#p-go').onclick = async () => {
    const f = Object.fromEntries(F.map(([k]) => [k, $('#p-' + k).value.trim().slice(0, 500)])), miss = F.find(([k]) => words(f[k]) < 2);
    if (miss) { $('#p-' + miss[0]).focus(); return toast('Thêm vài chữ ở ô này đã.'); }
    if (Object.values(f).some(t => /\d{3}[-. ]?\d{2,3}[-. ]?\d{4}/.test(t))) return toast('Có vẻ có số điện thoại hoặc số hồ sơ. Bỏ ra rồi thử lại.');
    if (!live.co()) return toast('Đang gọi Claude, thử lại sau vài giây.');
    const s = $('#p-s').value, b = $('#p-go'); b.disabled = true; b.textContent = `${P[s].name} đang dựng ca`;
    try {
      const sc = { ...(await live.prepare(P[s], f)), subject: s, quiet: $('#p-q')?.checked || false }; if (!b.isConnected) return;
      try { localStorage.setItem(TK, JSON.stringify(sc)); } catch { /* bỏ qua */ }
      show(app, sc, play); $('#p-new').onclick = () => { drop(); prep(app, P, play); };
    } catch (e) { if (b.isConnected) { b.disabled = false; b.textContent = 'Dựng ca này'; } toast(live.explain(e)); }
  };
}
