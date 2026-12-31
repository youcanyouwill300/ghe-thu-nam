// Dụng cụ riêng của mỗi môn: mỗi giáo sư một cách luyện, không phụ thuộc nhau.
import { $, $$, esc, fmt, money, clamp, words, getJSON } from './util.js';
import * as live from './live.js';

const slider = (id, label, min, max, step, value, unit = '$') => `<label class="sl" for="${id}"><span>${label}<output id="${id}o"></output></span><input type="range" id="${id}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
const show = (n, u) => (u === '$' ? money(n) : fmt(n, 2) + u);
function wire(el, draw) {
  const get = () => Object.fromEntries($$('input,select', el).map(i => [i.id, i.type === 'range' || i.type === 'number' ? +i.value : i.value]));
  const upd = () => { $$('input[type=range]', el).forEach(i => ($('#' + i.id + 'o', el).textContent = show(+i.value, i.dataset.unit))); draw(get()); };
  el.addEventListener('input', upd); upd();
}

export const tools = {
  sales(el) {
    el.innerHTML = `<h2>Cân thế trên bàn</h2><p>Kéo hai cửa thoát và giá chốt. Xem bạn đang lấy được bao nhiêu phần bánh.</p><div class="tool"><div>
      ${slider('zs', 'Bạn bán, thấp nhất chịu được', 0, 10000, 100, 4200)}${slider('zb', 'Người mua, cao nhất chịu được', 0, 10000, 100, 6500)}${slider('zp', 'Giá chốt', 0, 10000, 50, 5000)}</div><div class="out" aria-live="polite"></div></div>`;
    wire(el, v => {
      const z = v.zb - v.zs, p = n => n / 100, out = $('.out', el);
      const pct = z > 0 ? clamp((v.zp - v.zs) / z, 0, 1) : 0;
      const say = z <= 0 ? 'Không có vùng chung. Nói hay hơn cũng không cứu được. Đổi điều kiện (thời hạn, số lượng, bảo hành) hoặc đứng dậy.'
        : v.zp < v.zs ? 'Bạn vừa chốt dưới cửa thoát của mình. Đứng dậy còn lời hơn.' : v.zp > v.zb ? 'Họ sẽ bỏ đi. Giá này nằm ngoài cửa thoát của họ.'
        : pct < 0.35 ? 'Bạn thấy "được giá" vì so với cửa thoát của mình. So với vùng chung, bạn vừa nhường gần hết.' : pct > 0.65 ? 'Phần lớn là của bạn. Kiểm tra xem họ có còn muốn làm ăn lần sau không.' : 'Khá cân. Giờ tìm thứ rẻ với bạn mà quý với họ để cùng to ra.';
      out.innerHTML = `<div class="v-range"><div class="sp a"><span>Bạn chịu bán</span><i><b style="left:${p(v.zs)}%;width:${100 - p(v.zs)}%"></b></i></div><div class="sp b"><span>Họ chịu mua</span><i><b style="left:0;width:${p(v.zb)}%"></b></i></div><div class="ax">${z > 0 ? `<u style="left:${p(v.zs)}%;width:${p(z)}%"></u>` : ''}<s style="left:${p(v.zp)}%"><b>${money(v.zp)}</b>chốt</s></div></div>
        <p class="big">${z > 0 ? `${fmt(100 * pct)}% bánh về bạn` : 'Không có vùng chung'}</p><p>${say}</p>`;
    });
  },

  marketing(el) {
    el.innerHTML = `<h2>Phòng máy của phễu</h2><p>Chỉnh từng van, xem tiền chảy ra sao và van nào đáng sửa trước.</p><div class="tool"><div>
      ${slider('mb', 'Ngân sách mỗi tháng', 500, 50000, 500, 6000)}${slider('mc', 'CPM', 2, 80, 1, 18)}${slider('mt', 'CTR', 0.2, 8, 0.1, 1.4, '%')}${slider('mv', 'Tỉ lệ khách/click', 0.2, 20, 0.1, 2.5, '%')}${slider('ma', 'Lãi gộp mỗi khách', 10, 2000, 10, 240)}</div><div class="out" aria-live="polite"></div></div>`;
    const calc = v => { const imp = v.mb / v.mc * 1000, clk = imp * v.mt / 100, cus = clk * v.mv / 100; return { imp, clk, cus, profit: cus * v.ma - v.mb, cpa: cus ? v.mb / cus : 0, cpc: clk ? v.mb / clk : 0 }; };
    wire(el, v => {
      const r = calc(v), alt = [['CPM giảm 20%', { ...v, mc: v.mc * .8 }], ['CTR tăng 20%', { ...v, mt: v.mt * 1.2 }], ['Tỉ lệ khách tăng 20%', { ...v, mv: v.mv * 1.2 }], ['Lãi gộp tăng 20%', { ...v, ma: v.ma * 1.2 }], ['Ngân sách tăng 20%', { ...v, mb: v.mb * 1.2 }]].map(([n, x]) => [n, calc(x).profit - r.profit]);
      const max = Math.max(...alt.map(a => Math.abs(a[1]))) || 1;
      $('.out', el).innerHTML = `<p class="big ${r.profit < 0 ? 'neg' : ''}">${money(Math.round(r.profit))} ${r.profit < 0 ? 'lỗ' : 'lãi'} mỗi tháng</p>
        <dl class="data"><div><dt>Hiển thị</dt><dd>${fmt(r.imp)}</dd></div><div><dt>Click</dt><dd>${fmt(r.clk)}</dd></div><div><dt>CPC</dt><dd>$${fmt(r.cpc, 2)}</dd></div><div><dt>Khách</dt><dd>${fmt(r.cus, 1)}</dd></div><div><dt>CPA</dt><dd>$${fmt(r.cpa, 2)}</dd></div><div><dt>CPA hoà vốn</dt><dd>${money(v.ma)}</dd></div></dl>
        <h3>Sửa van nào thì lãi đổi bao nhiêu</h3><div class="v-bars">${alt.map(([n, d]) => `<div class="${d < 0 ? 'neg' : d === max ? 'hot' : ''}"><span>${n}</span><i><b style="width:${100 * Math.abs(d) / max}%"></b></i><em>${d > 0 ? '+' : ''}${money(Math.round(d))}</em></div>`).join('')}</div>
        <p>${r.profit < 0 ? 'Đang lỗ trên từng khách thì tăng ngân sách chỉ làm lỗ to hơn.' : 'Mô hình này giả định tăng tiền mà giá không đổi. Ngoài đời CPM và CPA thường xấu đi khi scale.'}</p>`;
    });
  },

  async taxes(el) {
    const P = await getJSON('content/taxes/_params.json');
    const yrs = Object.keys(P.years).sort();
    el.innerHTML = `<h2>Sổ thuế nháp</h2><p>Ước tính để hiểu cơ chế, không thay tờ khai. Chưa tính QBI, credit cho con, SDI, Additional Medicare Tax, NIIT.</p><div class="tool"><div>
      <div class="two"><label for="ty">Năm thuế<select id="ty">${yrs.map(y => `<option>${y}</option>`).join('')}</select></label><label for="ts">Tình trạng<select id="ts"><option value="single">Độc thân</option><option value="mfj">Vợ chồng khai chung</option><option value="hoh">Chủ hộ</option></select></label></div>
      ${slider('tw', 'Lương W-2', 0, 400000, 1000, 75000)}${slider('tn', 'Lãi ròng 1099 (sau chi phí)', 0, 300000, 1000, 20000)}${slider('tk', '401(k) truyền thống', 0, 30000, 500, 0)}${slider('th', 'HSA (self-only)', 0, 5000, 100, 0)}</div><div class="out" aria-live="polite"></div></div>`;
    const tax = (inc, br) => { let t = 0, lo = 0; for (const [up, r] of br) { const hi = up ?? Infinity; if (inc > lo) t += (Math.min(inc, hi) - lo) * r; lo = hi; } return t; };
    const top = (inc, br) => (br.find(([up]) => up === null || inc < up) || br.at(-1))[1];
    const run = v => {
      const y = P.years[v.ty], f = y.federal, c = y.california, s = v.ts;
      const k = Math.min(v.tk, f.k401, v.tw), h = Math.min(v.th, f.hsaSelf), base = v.tn * 0.9235;
      const se = base >= 400 ? Math.min(base, Math.max(0, f.ssWageBase - v.tw)) * 0.124 + base * 0.029 : 0;
      const agi = Math.max(0, v.tw + v.tn - k - h - se / 2), ti = Math.max(0, agi - f.standard[s]), ft = tax(ti, f.brackets[s]);
      let ct = null, cti = 0;
      if (c?.brackets?.[s]) { cti = Math.max(0, agi + h - c.standard[s]); ct = Math.max(0, tax(cti, c.brackets[s]) - (c.exemptionCredit?.[s] || 0)); }
      return { k, h, se, agi, ti, ft, ct, cti, total: ft + se + (ct || 0), fr: top(ti, f.brackets[s]), cr: ct === null ? null : top(cti, c.brackets[s]), f };
    };
    wire(el, v => {
      const r = run(v), gross = v.tw + v.tn, up = run({ ...v, tk: v.tk + 1000 }), can = up.k > r.k;
      const parts = [['Thuế liên bang', r.ft, 'a'], ['Self-employment', r.se, 'b'], ['California', r.ct || 0, 'c'], ['Còn lại', Math.max(0, gross - r.total), 'd']];
      $('.out', el).innerHTML = `<p class="big">${money(Math.round(r.total))} thuế ước tính</p>
        <div class="v-stack"><div>${parts.map(p => `<i class="${p[2]}" style="flex:${gross ? p[1] / gross : 0}"></i>`).join('')}</div><ul>${parts.map(p => `<li class="${p[2]}"><span>${p[0]}</span><b>${p[0] === 'California' && r.ct === null ? 'chưa có số' : money(Math.round(p[1]))}</b></li>`).join('')}</ul></div>
        <dl class="data"><div><dt>AGI liên bang</dt><dd>${money(Math.round(r.agi))}</dd></div><div><dt>Thu nhập chịu thuế</dt><dd>${money(Math.round(r.ti))}</dd></div><div><dt>Nấc trên cùng</dt><dd>${fmt(100 * r.fr, 1)}%${r.cr !== null ? ` + CA ${fmt(100 * r.cr, 1)}%` : ''}</dd></div><div><dt>Thuế thật / tổng thu</dt><dd>${gross ? fmt(100 * r.total / gross, 1) : 0}%</dd></div></dl>
        <p>${can ? `Bỏ thêm $1,000 vào 401(k): năm nay bớt khoảng <b>${money(Math.round(r.total - up.total))}</b> thuế.` : r.k >= r.f.k401 ? `Đã chạm trần 401(k) năm ${esc(v.ty)}: ${money(r.f.k401)}.` : 'Cần có lương W-2 để góp 401(k) của công ty; có 1099 thì xem bài solo 401(k)/SEP.'}${v.ty !== '2026' && r.ct === null ? ' California chưa công bố đủ số cho năm này.' : ''}</p>
        <p class="note">Số liệu kiểm ngày ${esc(P.verified)}: ${P.sources.slice(0, 4).map(s => /^https:/.test(s.url) ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : '').join(', ')}</p>`;
    });
  },

  social(el, prof) {
    const SAY = ['Mình mới chuyển tới Irvine được ba tháng.', 'Dạo này công việc hơi loạn.', 'I just got back from visiting my parents in Texas.', 'Cuối tuần mình toàn ở nhà nấu ăn.', 'I used to play piano, but not anymore.', 'Chị bán nhà mười hai năm rồi em.', "Honestly, I almost didn't come tonight.", 'Con anh mới vô lớp một.', "We're launching something new next month.", 'Hồi xưa anh học kiến trúc mà giờ làm bảo hiểm.', 'Mình đang tập chạy half marathon.', "It's been a weird year.", 'Quán này tuần nào mình cũng ghé.', "I'm more of a morning person.", 'Em mới nghỉ việc tháng trước.', 'Nhà mình có bốn chị em gái.', 'I met the host in college.', 'Mình đang học lại tiếng Việt.', 'Anh ghét networking lắm.', 'My dad taught me how to fix cars.'];
    let cur = Math.floor(Math.random() * SAY.length), t0 = 0, tick;
    el.innerHTML = `<h2>Bắt sợi chỉ</h2><p>Họ vừa nói một câu. Trong 30 giây, đưa ra <b>hai câu hỏi nối tiếp</b> bám vào chính chữ của họ, không lái về mình.</p><div class="tool one"><div class="b them say"></div><textarea id="thr" rows="3" placeholder="Hai câu hỏi của bạn"></textarea><p class="wc"><button class="ghost mic" hidden>Nói</button><span class="tm">30 giây bắt đầu khi bạn gõ</span></p><p><button class="main chk">Xong</button> <button class="ghost nxt">Câu khác</button></p><div class="out" aria-live="polite"></div></div>`;
    const ta = $('textarea', el), out = $('.out', el), tm = $('.tm', el);
    const reset = () => { clearInterval(tick); t0 = 0; ta.value = ''; out.innerHTML = ''; tm.textContent = '30 giây bắt đầu khi bạn gõ'; $('.say', el).textContent = SAY[cur]; };
    ta.oninput = () => { if (t0) return; t0 = Date.now(); tick = setInterval(() => { if (!ta.isConnected) return clearInterval(tick); const l = 30 - Math.round((Date.now() - t0) / 1000); tm.textContent = l > 0 ? `còn ${l} giây` : 'Hết giờ. Chốt với những gì đang có.'; if (l <= 0) clearInterval(tick); }, 500); };
    live.bindMic($('.mic', el), ta);
    $('.nxt', el).onclick = () => { cur = (cur + 1) % SAY.length; reset(); };
    $('.chk', el).onclick = async () => {
      clearInterval(tick); const a = ta.value, q = (a.match(/\?/g) || []).length;
      if (words(a) < 4) { out.innerHTML = '<p>Viết hai câu hỏi trước đã.</p>'; return; }
      const stop = new Set(['mình', 'được', 'đang', 'rồi', 'mới', 'that', 'this', 'just', 'with', 'from', 'more', 'have']);
      const keys = SAY[cur].toLowerCase().match(/[\p{L}]{3,}/gu).filter(w => !stop.has(w)), hit = keys.filter(k => a.toLowerCase().includes(k));
      const basic = `<ul class="rub"><li><b>${q >= 2 ? 'Đạt' : 'Thiếu'}</b><span>Có đủ hai câu hỏi (dấu ?)</span></li><li><b>${hit.length ? 'Đạt' : 'Xem lại'}</b><span>${hit.length ? `Bám vào chữ của họ: ${esc(hit.slice(0, 4).join(', '))}` : 'Chưa thấy chữ nào của họ được nhắc lại. Câu hỏi có thể rơi vào ai cũng được.'}</span></li></ul>`;
      out.innerHTML = basic;
      if (live.status.ai !== 'on') return;
      out.insertAdjacentHTML('beforeend', `<p class="wait">${esc(prof.name)} đang nghe lại</p>`);
      try {
        const g = await live.grade(prof, { subject: 'social', title: 'Bắt sợi chỉ', idea: ['Câu hỏi nối tiếp bám vào điều người kia vừa nói làm họ thấy được lắng nghe.'] }, { q: `Người kia vừa nói: "${SAY[cur]}". Đưa ra hai câu hỏi nối tiếp.`, model: '(không có)', rubric: [{ c: 'Bám vào chi tiết riêng của họ', pts: 4 }, { c: 'Mở ra chuyện, không phải hỏi cung hay hỏi có/không', pts: 3 }, { c: 'Nghe như người thật nói', pts: 3 }] }, a);
        if (out.isConnected) out.innerHTML = `<p class="big">${g.score} điểm</p><ul class="rub">${g.items.map(r => `<li><b>${r.got}/${r.max}</b><span>${esc(r.c)}<small>${esc(r.note)}</small></span></li>`).join('')}</ul>${g.rewrite ? `<p><b>Thử:</b> ${esc(g.rewrite)}</p>` : ''}`;
      } catch (e) { $('.wait', out)?.replaceWith(Object.assign(document.createElement('p'), { textContent: live.explain(e) })); }
    };
    reset();
  },
};
