// Âm thanh của phim: giọng đọc thu sẵn, tiếng động nhỏ gắn với việc trong hình, nhạc nền rất khẽ.
// Giọng nằm trong app/tieng/<ngôn ngữ>/<bài>.mp3, mỗi câu một đoạn; bảng .json cùng tên ghi chỗ bắt đầu và số giây. Chưa thu thì dùng giọng của máy người học.
let A = null, C = null, tong = null, url = null, cu = '';
const nho = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
export const tat = () => nho('ghe5:tieng') === '0', datTat = v => nho('ghe5:tieng', v ? '0' : '1');
const IM = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
// Gọi ngay trong cú bấm: Safari và Chrome chỉ cho phát tiếng khi người dùng vừa bấm
export function moKhoa() {
  if (!A) { A = new Audio(); A.preload = 'auto'; A.src = IM; A.play().catch(() => { }); }
  try { C ||= new (window.AudioContext || window.webkitAudioContext)(); C.resume?.(); } catch { C = null; }
}
export const el = () => A;
// Bảng giọng của một bài; null nếu chưa thu
export async function bang(id) {
  try { const g = `tieng/vi/${id}`, r = await fetch(g + '.json'); if (!r.ok) return null; const B = await r.json(); if (cu !== id || !url) { const t = await fetch(`${g}.mp3?v=${B.v}`); if (!t.ok) return null; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(await t.blob()); cu = id; } return { B: B.c, url }; } catch { return null; }
}
export const giongMay = () => window.speechSynthesis?.getVoices().filter(v => v.lang.toLowerCase().startsWith('vi')) || [];
export function docMay(t, nu, ke, nhip, xong) {
  const v = giongMay(); if (!v.length) return false; const u = new SpeechSynthesisUtterance(t); u.lang = 'vi-VN'; u.voice = v.length > 1 ? v[nu ? 0 : v.length - 1] : v[0]; u.pitch = ke ? 1 : nu ? 1.12 : .85; u.rate = nhip; u.onend = u.onerror = xong; speechSynthesis.speak(u); return true;
}
/* ---------- tiếng động, dựng bằng sóng, không cần tệp ---------- */
const nut = (v = .2) => { const g = C.createGain(); g.gain.value = v; g.connect(tong); return g; };
const on = (() => { let b; return () => { if (b) return b; b = C.createBuffer(1, C.sampleRate, C.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }; })();
const not = (f, t, d, v, kieu = 'sine', f2) => { const o = C.createOscillator(), g = nut(0); o.type = kieu; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); o.start(t); o.stop(t + d + .05); };
const xi = (t, d, v, a, b, q = 1) => { const s = C.createBufferSource(), f = C.createBiquadFilter(), g = nut(0); s.buffer = on(); s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .4); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f).connect(g); s.start(t); s.stop(t + d + .05); };
const TIENG = {
  vut: t => xi(t, .34, .16, 300, 2400), so: t => { not(96, t, .5, .34, 'sine', 48); xi(t, .09, .1, 900, 300); }, hoi: t => { not(523, t, .5, .09); not(784, t + .13, .7, .08); }, dung: t => { not(659, t, .3, .1); not(988, t + .09, .6, .09); }, chua: t => not(196, t, .4, .12, 'triangle', 147),
  go: t => { not(190, t, .09, .22, 'triangle', 90); xi(t, .04, .09, 1600, 700); }, giay: t => { xi(t, .22, .09, 2600, 5200, .7); xi(t + .16, .14, .06, 4200, 2200, .7); }, rung: t => { for (const k of [0, .2]) not(168, t + k, .13, .1, 'square'); }, xu: t => { for (const [k, f] of [[0, 2093], [.06, 2637], [.13, 3136]]) not(f, t + k, .28, .05, 'triangle'); }, cua: t => { not(120, t, .16, .24, 'triangle', 60); xi(t, .07, .1, 700, 300); }, quet: t => not(420, t, .9, .07, 'sine', 1680),
};
export const tieng = k => { if (!C || tat() || C.state !== 'running' || !TIENG[k]) return; sanSang(); TIENG[k](C.currentTime + .01); };
const sanSang = () => { if (!tong) { tong = C.createGain(); tong.gain.value = .8; tong.connect(C.destination); } };
/* nhạc nền: vòng bốn nhịp, rải nốt chậm, nhỏ hơn giọng chừng 18 dB */
const VONG = [[164.8, 246.9, 329.6, 392], [130.8, 196, 329.6, 392], [196, 246.9, 293.7, 392], [146.8, 220, 293.7, 370]]; let nh = null;
export function nhac(chay) {
  if (!chay) { clearInterval(nh?.h); if (nh) nh.g.gain.setTargetAtTime(0, C.currentTime, .12); nh = null; return; } if (nh || !C || tat() || C.state !== 'running') return; sanSang(); const g = C.createGain(), lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; g.gain.value = .05; g.connect(lp).connect(tong); let n = 0, t = C.currentTime + .1;
  const dat = () => { while (t < C.currentTime + .5) { const v = VONG[Math.floor(n / 8) % 4], f = v[[0, 1, 2, 3, 2, 1, 2, 3][n % 8]], o = C.createOscillator(), e = C.createGain(); o.type = 'triangle'; o.frequency.value = f; e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(.55, t + .012); e.gain.exponentialRampToValueAtTime(.0001, t + 1.3); o.connect(e).connect(g); o.start(t); o.stop(t + 1.4); if (n % 8 === 0) { const b = C.createOscillator(), h = C.createGain(); b.frequency.value = v[0] / 2; h.gain.setValueAtTime(.0001, t); h.gain.linearRampToValueAtTime(.8, t + .3); h.gain.linearRampToValueAtTime(.0001, t + 2.4); b.connect(h).connect(g); b.start(t); b.stop(t + 2.5); } n++; t += .302; } }; dat(); nh = { g, h: setInterval(dat, 200) };
}
