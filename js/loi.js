// Phần chữ của phim: thời lượng, cụm phụ đề, giọng của từng vai, và phim tình huống tự dựng từ bài luyện.
// Không đụng tới trình duyệt, nên máy thu giọng (scripts/giong-doc.mjs) và máy kiểm dùng chung.
export const bamLoi = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const chu = s => (s || '').trim().split(/\s+/).filter(Boolean).length;
export const TRE = .12;   // giây im trước câu
// d.dai: số giây giọng đọc thật của câu, có khi đã thu. Có giọng thì hình chạy theo giọng.
export const lau = d => { if (d.hoi) return d.lau || 1.2; const n = d.dai ? TRE + d.dai + (d.nghi || d.ke ? .42 : .34) + (d.hinh ? 2.2 : 0) : Math.max(2.6, 1.1 + chu([d.loi, d.nghi, d.ke, d.so?.n].filter(Boolean).join(' ')) / 3.7 + (d.hinh ? 2.2 : 0)); return d.dai ? Math.max(n, d.lau && (d.hinh || d.so) ? d.lau : 0) : d.lau || n; };
export const tongGiay = P => Math.round(P.doan.reduce((a, d) => a + lau(d), 0));
export const tron = s => String(s || '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
// Câu được đọc thành tiếng ở một đoạn. Con số lớn thì đọc cả số lẫn lời chú.
export const loiDoc = d => tron(d.loi || d.nghi || d.ke || (d.so ? `${d.so.t}. ${d.so.n}` : ''));
// Vai nào giọng nào: người kể một giọng, mỗi vai giữ nguyên một giọng cả phim, hai người cùng giới thì khác giọng
export const vaiGiong = P => { const r = {}, n = { nam: 0, nu: 0 }; for (const [k, v] of Object.entries(P.nguoi)) { const g = v.nu ? 'nu' : 'nam'; r[k] = g + (n[g]++ % 2 + 1); } return r; };
export const khoaLoi = (P, d, V = vaiGiong(P)) => { const t = loiDoc(d); return t ? { t, g: d.noi && !d.ke ? V[d.noi] : 'ke', k: bamLoi(t + '|' + (d.noi && !d.ke ? V[d.noi] : 'ke')).toString(36) } : null; };
// Phụ đề từng cụm: tối đa bốn tiếng, ngắt ở dấu câu; mỗi cụm chiếm phần thời gian theo độ dài của nó
export function cum(s) {
  const w = tron(s).split(' '), o = []; let c = [];
  const day = () => { if (c.length) o.push(c.join(' ')); c = []; };
const het = x => /[.,;:!?…]["”')]*$/.test(x);
  w.forEach((x, i) => { if (c.length && (c.join(' ') + ' ' + x).length > 22) day(); c.push(x); const le = i === w.length - 2 || (i < w.length - 1 && het(w[i + 1])); if (het(x)) day(); else if (!le && (c.length >= 4 || (c.length >= 2 && c.join(' ').length > 13))) day(); }); day();
  const g = o.map(x => x.length + 2 + (/[.!?…]["”')]*$/.test(x) ? 7 : /[,;:]$/.test(x) ? 3 : 0) + (x.match(/\d/g) || []).length * 2.2), T = g.reduce((a, b) => a + b, 0); let q = 0;
  return o.map((x, i) => { const r = { t: x, a: q / T, b: (q += g[i]) / T, so: /\d/.test(x) }; return r; });
}

/* ---------- phim tình huống của bài luyện ---------- */
// Vai nữ và vai lớn tuổi trong các bài đã có. Bài mới ghi thẳng "nu": 1, "lon": 1 vào bài hội thoại.
const NU = new Set('sales-01 sales-04 sales-05 sales-06 sales-08 sales-11 sales-13 marketing-10 marketing-13 taxes-03 taxes-05 social-01 social-02 social-03 social-04 social-07 social-08'.split(' ')), LON = new Set('sales-06 sales-09 sales-12 marketing-10 social-03 social-08'.split(' ')), so = L => L.id.split('-').slice(0, 2).join('-');
const AO = ['#3f6b8a', '#7a5b86', '#5f7350', '#a2563f', '#38606a', '#8a6a3a', '#54586e'], AONU = ['#b9614e', '#4f7d78', '#c7a86f', '#7d5a82', '#d8cbb6', '#58759b', '#9c4f63'];
const NOI = { sales: ['vanphong', 'tiem', 'vanphong', 'quanan'], marketing: ['vanphong', 'tiem'], taxes: ['nhabep', 'vanphong'], social: ['quanan', 'via', 'nhabep'] };
const CHO = { vanphong: ['ban', 'khach'], tiem: ['quay', 'khach'], nhabep: ['a', 'b'], quanan: ['b', 'd'], via: ['a', 'b'] };
const cau = s => { const r = []; for (const x of tron(s).match(/[^.!?…]+(?:[.!?…]+(?=\s|$)["”']*|$)|\S[^]*?$/g) || []) { let t = x.trim(); if (!t) continue; while (chu(t) > 22) { const w = t.split(' '); let k = w.slice(0, 20).findLastIndex((y, i) => i > 5 && /[,;:]$/.test(y)); if (k < 0) k = Math.min(15, Math.ceil(w.length / 2)); r.push(w.slice(0, k + 1).join(' ')); t = w.slice(k + 1).join(' '); } const c = r.at(-1); c && chu(c) + chu(t) < 9 ? r.splice(-1, 1, c + ' ' + t) : r.push(t); } return r; };
// Số thập phân và viết tắt không phải chỗ hết câu
const giuCham = s => tron(s).replace(/(\d)\.(\d)/g, '$1\u2024$2').replace(/\b(Ms|Mr|Mrs|Dr|vs|St|No)\./g, '$1\u2024'), traCham = s => s.replace(/\u2024/g, '.');
export const coPhim = e => (e.type === 'dialogue' && !!e.scene) || (e.type === 'choice' && !!e.passage) || (e.type === 'calc' && !!e.q);
// Bài luyện nào trong bài có phim: mọi hội thoại; không có hội thoại thì lấy câu tình huống đầu tiên
export const baiCoPhim = L => { const h = L.exercises.filter(e => e.type === 'dialogue' && coPhim(e)); return h.length ? h : [L.exercises.find(e => e.type === 'choice' && coPhim(e)) || L.exercises.find(e => e.type === 'calc' && coPhim(e))].filter(Boolean); };
const GOC = [{ k: 'toan', lech: .55 }, { k: 'trung', lech: -.42 }, { k: 'can', lech: .3 }, { k: 'trung', lech: .5 }];
export function phimTap(L, e) {
  const s = bamLoi(L.id + e.id), ht = e.type === 'dialogue', canh = NOI[L.subject][s % NOI[L.subject].length], [c1, c2] = CHO[canh], nu = ht ? !!(e.nu ?? NU.has(so(L))) : !!(s & 8), ten = ht ? e.them.split(',')[0] : '';
  const P = { ten: e.title, tap: 1, nguoi: { kia: { ten: ten || 'Người kia', nu: nu ? 1 : 0, ao: (nu ? AONU : AO)[(s >>> 4) % 7], kieu: nu ? ['dai', 'bui', 'ngang'][(s >>> 7) % 3] : ['ngan', 'hoi'][(s >>> 7) % 2], vest: !nu && canh === 'vanphong' && s & 32 ? 1 : 0, kinh: (s >>> 9) % 3 === 0 ? 1 : 0, ...((e.lon ?? (ht && LON.has(so(L)))) ? { toc: '#8d8a86' } : {}) }, ban: { ten: 'Bạn', ao: '#2f4858', quan: '#262b36', khan: '#d9a441', da: '#e6b48c' } }, doan: [] };
  const loi = cau(giuCham(ht ? e.scene : e.passage || e.q)).map(traCham); if (!ht && e.passage) loi.push(...cau(giuCham(e.q)).map(traCham));
  loi.forEach((t, i) => P.doan.push({ ...(i ? {} : { canh, ai: { kia: { o: c1, nhin: 'ban', mat: 'thuong' }, ban: { o: c2, nhin: 'kia', mat: 'nghi' } } }), may: i % 4 === 2 && ht ? { k: 'trung', v: 'kia', lech: -.4 } : { ...GOC[i % 4], v: i % 2 && ht ? 'kia' : 'ban' }, ke: t }));
  if (ht) P.doan.push(...doanNoi(e, e.start, 2)); return P;
}
// Một lượt lời của người kia, chia thành vài câu ngắn; diem: câu vừa rồi của người học hay dở tới đâu (0–3)
export function doanNoi(e, nut, diem) {
  const mat = ['cang', 'nghi', 'thuong', 'vui'][diem ?? 2], c = cau(giuCham(e.nodes[nut].say)).map(traCham);
  return c.map((t, i) => ({ ai: { kia: { mat, nhin: 'ban' }, ban: { mat: 'thuong' } }, noi: 'kia', loi: t, may: i % 2 ? { k: 'can', v: 'kia', lech: -.3 } : { k: 'vai', v: 'kia', qua: 'ban', ben: s01(e.id) } }));
}
const s01 = x => (bamLoi(x) & 1 ? 1 : -1);
// Mọi câu cần thu giọng của một bài: phim trong media, phim tình huống, và từng lượt lời của hội thoại
export function moiLoi(L, phim) {
  const m = new Map(), them = (P, ds) => { const V = vaiGiong(P); for (const d of ds) { const k = khoaLoi(P, d, V); if (k) m.set(k.k, k); } };
  for (const P of phim) them(P, P.doan); for (const e of baiCoPhim(L)) { const P = phimTap(L, e); them(P, P.doan); if (e.type === 'dialogue') for (const n of Object.keys(e.nodes)) them(P, doanNoi(e, n)); }
  return [...m.values()];
}
// Gắn số giây của giọng đã thu vào kịch bản
export const gan = (P, B) => { const V = vaiGiong(P); for (const d of P.doan) { const k = khoaLoi(P, d, V), b = k && B?.[k.k]; if (b) { d.tu = b[0]; d.dai = b[1]; } } return P; };
