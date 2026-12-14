/* Doheogo — học tiếng Trung cùng heo hồng */
{
const U = window.DHG || [];
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- pinyin ---------- */
const TM = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
const MARK = {};
for (const v in TM) [...TM[v]].forEach((c, i) => { MARK[c] = [v, i + 1]; });
function parseSyl(s) {
  let base = '', t = 0;
  for (const ch of s) {
    const lo = ch.toLowerCase(), m = MARK[lo];
    if (m) { t = m[1]; base += ch === lo ? m[0] : m[0].toUpperCase(); } else base += ch;
  }
  return [base, t];
}
function markSyl(base, t) {
  if (!t) return base;
  const lo = base.toLowerCase();
  let i = lo.search(/[ae]/);
  if (i < 0) i = lo.indexOf('ou');
  if (i < 0) for (let j = lo.length - 1; j >= 0; j--) if ('iouü'.includes(lo[j])) { i = j; break; }
  if (i < 0) return base;
  const c = [...TM[lo[i]]][t - 1];
  return base.slice(0, i) + (base[i] !== lo[i] ? c.toUpperCase() : c) + base.slice(i + 1);
}
const disp = py => py.split(' ').map(w => w.split('-').reduce((a, s, i) => a + (i && /^[aeoāáǎàēéěèōóǒò]/i.test(s) ? "'" : '') + s, '')).join(' ');
const strip = s => [...s.toLowerCase()].map(c => MARK[c] ? MARK[c][0] : c).join('').replace(/[üv]/g, 'u');
const TONE_NAME = ['thanh nhẹ', 'thanh 1', 'thanh 2', 'thanh 3', 'thanh 4'];

/* ---------- content ---------- */
const W = {}, LS = [];
U.forEach((u, ui) => {
  u.lessons = [];
  u.L.forEach((l, li) => {
    const L = { id: LS.length, ui, li, t: l.t, tone: !!l.tone, w: [], raw: l.s };
    l.w.forEach(([hz, py, vi]) => {
      if (!W[hz]) W[hz] = { hz, py: disp(py), raw: py, syl: py.split(/[ -]+/), vi, ui, gi: L.id };
      L.w.push(hz);
    });
    LS.push(L); u.lessons.push(L);
  });
});
const SENTS = [];
LS.forEach(L => {
  L.s = L.raw.map(s => {
    const k = s.k.map(t => { const [hz, py] = t.split('|'); return { hz, py: py || (W[hz] ? W[hz].py : '') }; });
    const o = { z: s.z, p: s.p, v: s.v, k, gi: L.id, ui: L.ui };
    SENTS.push(o); return o;
  });
});
const WORDS = Object.values(W);
const gloss = w => new Set(w.vi.toLowerCase().split(/[,;()]/).map(x => x.replace(/^(số \d+|con|quả)\s*/, '').trim()).filter(Boolean));
const clash = (a, b) => { const g = gloss(b); for (const x of gloss(a)) if (g.has(x)) return true; return false; };

/* ---------- storage ---------- */
const KEY = 'doheogo.v1';
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
S = Object.assign({ xp: 0, days: {}, done: {}, rev: {}, hearts: 5, hAt: 0, goal: 10, py: true, typ: false, sfx: true, slow: false, all: false, w: {}, wrote: 0 }, S);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const dkey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => dkey(new Date());
const todayXP = () => S.days[today()] || 0;
function addXP(n) { S.xp += n; S.days[today()] = todayXP() + n; save(); }
function streak() {
  let n = 0; const d = new Date();
  if (!S.days[dkey(d)]) d.setDate(d.getDate() - 1);
  while (S.days[dkey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const HEART_MIN = 30;
function regen() {
  const now = Date.now();
  while (S.hearts < 5 && S.hAt && now - S.hAt >= HEART_MIN * 60000) { S.hearts++; S.hAt += HEART_MIN * 60000; }
  if (S.hearts >= 5) { S.hearts = 5; S.hAt = 0; }
  save();
}
function loseHeart() { if (S.hearts >= 5) S.hAt = Date.now(); S.hearts = Math.max(0, S.hearts - 1); save(); }
function gainHeart() { S.hearts = Math.min(5, S.hearts + 1); if (S.hearts >= 5) S.hAt = 0; save(); }
const nextHeartMin = () => S.hearts >= 5 || !S.hAt ? 0 : Math.max(1, Math.ceil((S.hAt + HEART_MIN * 60000 - Date.now()) / 60000));

/* nhắc lại ngắt quãng cho từng từ */
const DAY = 864e5, GAP = [0, 6e5, DAY, 3 * DAY, 7 * DAY, 16 * DAY];
function grade(hz, ok) {
  if (!W[hz]) return;
  const c = Object.assign({ b: 0, d: 0 }, S.w[hz]); const now = Date.now();
  if (ok) { if (c.b === 0 || c.d <= now) { c.b = Math.min(5, c.b + 1); c.d = now + GAP[c.b]; } }
  else { c.b = 1; c.d = now + 6e5; c.bad = (c.bad || 0) + 1; }
  S.w[hz] = c;
}
const learned = () => WORDS.filter(w => S.w[w.hz]);
const due = () => learned().filter(w => S.w[w.hz].d <= Date.now());
const unlocked = L => S.all || L.id === 0 || !!S.done[L.id - 1];
const unitDone = ui => U[ui].lessons.every(L => S.done[L.id]);
const currentLesson = () => LS.find(L => !S.done[L.id] && unlocked(L)) || null;

/* ---------- giọng đọc ---------- */
const TTS = 'speechSynthesis' in window;
let VOICE = null, voiceChecked = false;
function findVoice() {
  if (!TTS) { voiceChecked = true; return; }
  const vs = speechSynthesis.getVoices() || [];
  const zh = vs.filter(v => /^zh/i.test(v.lang) && !/HK|yue/i.test(v.lang));
  VOICE = zh.find(v => /CN/i.test(v.lang)) || zh.find(v => /TW/i.test(v.lang)) || zh[0] ||
    vs.find(v => /mandarin|chinese|普通话|中文/i.test(v.name) && !/cantonese|粤/i.test(v.name)) || null;
  if (vs.length) voiceChecked = true;
}
if (TTS) { findVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', () => { findVoice(); if (location.hash === '' || location.hash === '#home') route(); }); setTimeout(() => { voiceChecked = true; findVoice(); }, 1500); }
let speakTimer = 0;
function speak(text, opt = {}) {
  clearTimeout(speakTimer);
  if (!TTS) { if (opt.end) speakTimer = setTimeout(opt.end, 1200); return; }
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = VOICE ? VOICE.lang : 'zh-CN';
    if (VOICE) u.voice = VOICE;
    u.rate = opt.slow || S.slow ? 0.55 : 0.85;
    let fired = false;
    const fin = () => { if (fired) return; fired = true; opt.end && opt.end(); };
    u.onend = fin; u.onerror = fin;
    if (opt.end) speakTimer = setTimeout(fin, 900 + text.length * 900);
    speechSynthesis.speak(u);
  } catch (e) { opt.end && opt.end(); }
}
const hasVoice = () => !!VOICE;
/* iPad, iPhone chỉ cho đọc sau lần chạm đầu tiên: mở khóa giọng đọc ngay lần chạm đó */
let unlockedTTS = false;
document.addEventListener('pointerdown', () => {
  if (unlockedTTS || !TTS) return; unlockedTTS = true;
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
  findVoice();
}, { capture: true });

/* ---------- âm thanh vui ---------- */
let AC;
function beep(ok) {
  if (!S.sfx) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const notes = ok ? [660, 880] : [300, 220];
    notes.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * 0.11;
      o.type = ok ? 'sine' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.22);
    });
  } catch (e) {}
}

/* ---------- heo ---------- */
function pig(mood = 'happy', size) {
  const E = '#4a1028';
  const eyes = {
    happy: `<path d="M38 66q7-8 14 0M68 66q7-8 14 0" fill="none" stroke="${E}" stroke-width="4" stroke-linecap="round"/>`,
    wow: `<circle cx="45" cy="64" r="6" fill="${E}"/><circle cx="75" cy="64" r="6" fill="${E}"/><circle cx="47" cy="62" r="2" fill="#fff"/><circle cx="77" cy="62" r="2" fill="#fff"/>`,
    sad: `<circle cx="45" cy="66" r="5" fill="${E}"/><circle cx="75" cy="66" r="5" fill="${E}"/><path d="M37 57l12 4M83 57l-12 4" stroke="${E}" stroke-width="3" stroke-linecap="round"/><path d="M85 72q4 8 0 11q-4-3 0-11z" fill="#7cc8ff"/>`,
    wink: `<path d="M38 66q7-8 14 0" fill="none" stroke="${E}" stroke-width="4" stroke-linecap="round"/><circle cx="75" cy="64" r="6" fill="${E}"/><circle cx="77" cy="62" r="2" fill="#fff"/>`
  }[mood] || '';
  const mouth = mood === 'sad' ? `<path d="M53 103q7-5 14 0" fill="none" stroke="${E}" stroke-width="3" stroke-linecap="round"/>`
    : `<path d="M51 99q9 8 18 0" fill="#c2416f" stroke="${E}" stroke-width="3" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 120 120" ${size ? `width="${size}" height="${size}"` : ''} role="img" aria-label="Heo Doheogo đội mũ đỏ">
  <path d="M17 58Q2 46 7 28Q22 32 30 46z" fill="#ff9cc0" stroke="#b5194a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M103 58Q118 46 113 28Q98 32 90 46z" fill="#ff9cc0" stroke="#b5194a" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="60" cy="69" rx="47" ry="42" fill="#ffc2d6" stroke="#b5194a" stroke-width="3"/>
  <path d="M19 58Q19 22 60 19Q101 22 101 58Q60 45 19 58z" fill="#e8343f" stroke="#a3121d" stroke-width="3" stroke-linejoin="round"/>
  <path d="M60 20V51M40 24Q35 38 38 54M80 24Q85 38 82 54" fill="none" stroke="#a3121d" stroke-width="2" opacity=".55"/>
  <path d="M20 57Q60 44 100 57" fill="none" stroke="#ffcc33" stroke-width="5" stroke-linecap="round"/>
  <circle cx="60" cy="16" r="6.5" fill="#ffcc33" stroke="#a3121d" stroke-width="2.5"/>
  <ellipse cx="29" cy="82" rx="8" ry="5.5" fill="#ff6f9c" opacity=".5"/><ellipse cx="91" cy="82" rx="8" ry="5.5" fill="#ff6f9c" opacity=".5"/>
  ${eyes}
  <ellipse cx="60" cy="85" rx="16" ry="11" fill="#ff9cc0" stroke="#b5194a" stroke-width="3"/>
  <ellipse cx="54" cy="85" rx="3" ry="4.5" fill="#9e1846"/><ellipse cx="66" cy="85" rx="3" ry="4.5" fill="#9e1846"/>
  ${mouth}
  </svg>`;
}
const MSG = {
  ok: ['Ủn ỉn! Đúng rồi nè', 'Heo vỗ tay bép bép', 'Giỏi quá, thưởng một cái bánh bao', 'Chuẩn luôn!', 'Heo tự hào ghê', 'Nhớ dai như heo nhớ giờ ăn', '太棒了! Tuyệt vời!', '好! Hǎo!'],
  bad: ['Không sao, heo cũng hay quên mà', 'Sai một lần, nhớ cả đời nha', 'Gần đúng rồi, lần sau chắc chắn được', 'Bình tĩnh, heo nhắc lại sau', 'Heo tin bạn, cố lên'],
  hello: ['Mỗi ngày một bài thôi, heo không ép đâu', 'Nghe trước, nhớ sau, heo học kiểu lười mà vẫn giỏi', 'Năm phút thôi rồi đi ăn nha', 'Heo đợi bạn nãy giờ đó', '你好! Nǐ hǎo! Học xíu không?']
};

/* ---------- icons ---------- */
const IC = {
  lantern: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="8" y="4" width="8" height="2" rx="1" fill="currentColor"/><ellipse cx="12" cy="12" rx="7" ry="6" fill="currentColor"/><path d="M9 7q-2 5 0 10M15 7q2 5 0 10" stroke="#fff" stroke-opacity=".45" stroke-width="1.2" fill="none"/><rect x="8" y="17.5" width="8" height="2" rx="1" fill="currentColor"/><path d="M12 19.5v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6L2.5 9.3l6.6-.8z" fill="currentColor"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.8 12 21 12 21z" fill="currentColor"/></svg>',
  path: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="5" r="3" fill="currentColor"/><circle cx="17" cy="12" r="3" fill="currentColor"/><circle cx="7" cy="19" r="3" fill="currentColor"/><path d="M9 7l6 3M15 14l-6 3" stroke="currentColor" stroke-width="2"/></svg>',
  loop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14-4.5M4 13a8 8 0 0 0 14 4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M6 2v5h5M18 22v-5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  brush: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5a2 2 0 0 0-2.8 0L9 12.2l2.8 2.8 8.7-8.7a2 2 0 0 0 0-2.8z" fill="currentColor"/><path d="M8 13.5c-2.5 0-4 1.6-4 4 0 1.2-.6 2-1.5 2.5 3.8.8 7.5-.3 8.2-3.7z" fill="currentColor"/></svg>',
  book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v16H6.5A2.5 2.5 0 0 0 4 20.5z" fill="currentColor"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  me: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.5" fill="currentColor"/><path d="M3.5 21a8.5 8.5 0 0 1 17 0z" fill="currentColor"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  slow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17h14a4 4 0 0 0 4-4v-1h-3a5 5 0 0 0-10 0v1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12.5" cy="12" r="3" fill="currentColor"/><path d="M6 17l-1 3M15 17l1 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2.5" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  envelope: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2.5" fill="currentColor"/><path d="M5 7q7 5 14 0" fill="none" stroke="#ffcc33" stroke-width="2"/><circle cx="12" cy="10" r="2.6" fill="#ffcc33"/></svg>',
  ear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="2.5" y="13" width="5" height="8" rx="2" fill="currentColor"/><rect x="16.5" y="13" width="5" height="8" rx="2" fill="currentColor"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/></svg>'
};

/* ---------- khung chung ---------- */
const sayBtn = (text, label = 'Nghe') => `<button class="say" data-say="${esc(text)}" aria-label="${label}">${IC.sound}</button>`;
const hp = (hz, py, big) => `<span class="hp${big ? ' big' : ''}">${S.py && py ? `<small>${esc(py)}</small>` : ''}<b class="zh">${esc(hz)}</b></span>`;
function stats() {
  regen();
  const g = Math.min(100, Math.round(todayXP() / S.goal * 100));
  $('#stats').innerHTML = `<span class="chip streak" title="Chuỗi ngày học">${IC.lantern}<b>${streak()}</b></span>
  <span class="chip xp" title="Điểm hôm nay / mục tiêu">${IC.star}<b>${todayXP()}/${S.goal}</b><i style="width:${g}%"></i></span>
  <span class="chip hearts" title="Tim">${IC.heart}<b>${S.hearts}</b></span>`;
}
function setNav(name) {
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === name));
}
document.addEventListener('click', e => {
  const s = e.target.closest('[data-say]');
  if (s) { e.preventDefault(); speak(s.dataset.say, { slow: s.hasAttribute('data-slow') }); s.classList.add('ping'); setTimeout(() => s.classList.remove('ping'), 500); }
});
let buddyT;
function buddy(text, mood = 'happy') {
  const b = $('#buddy'); if (!b) return;
  $('#buddyPig').innerHTML = pig(mood, 64); $('#bubble').textContent = text;
  b.classList.add('show'); clearTimeout(buddyT); buddyT = setTimeout(() => b.classList.remove('show'), 3200);
}
function rain() {
  const r = $('#rain'); if (!r || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  r.innerHTML = Array.from({ length: 22 }, () => `<span style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .7}s;font-size:${18 + Math.random() * 18}px">${pick(['好', '棒', '★', '♥', '福'])}</span>`).join('');
  setTimeout(() => { r.innerHTML = ''; }, 2600);
}

/* ---------- trang chủ: lộ trình ---------- */
const OFF = [0, 52, 78, 52, 0, -52, -78, -52];
function viewHome() {
  setNav('home');
  const cur = currentLesson();
  const g = Math.min(100, Math.round(todayXP() / S.goal * 100));
  const voiceNote = TTS && voiceChecked && !VOICE ? `<div class="note warn"><b>Máy này chưa có giọng đọc tiếng Trung</b>, nên heo tạm bỏ các câu nghe và nút loa có thể không kêu. Trên iPad hoặc iPhone: Cài đặt › Trợ năng › Nội dung được đọc › Giọng nói › Tiếng Trung, tải một giọng rồi mở lại web.</div>`
    : !TTS ? `<div class="note warn">Trình duyệt này không đọc được thành tiếng, heo tạm bỏ các câu nghe.</div>` : '';
  let html = `<section class="hero">
    <div class="hero-text">
      <h1>Học tiếng Trung kiểu heo lười</h1>
      <p>${esc(pick(MSG.hello))}</p>
      <div class="goal"><div class="ring" style="--p:${g}"><span>${todayXP()}<small>/${S.goal}</small></span></div><div><b>${todayXP() >= S.goal ? 'Xong mục tiêu hôm nay rồi!' : 'Mục tiêu hôm nay'}</b><br><span>${streak() ? `Chuỗi ${streak()} ngày liền` : 'Học một bài để bắt đầu chuỗi ngày'}</span></div></div>
      <div class="row">${cur ? `<a class="btn big" href="#lesson-${cur.id}">${S.done[0] ? 'Học tiếp' : 'Bắt đầu học'}: ${esc(cur.t)}</a>` : `<a class="btn big" href="#practice">Ôn tập</a>`}
      ${due().length ? `<a class="btn ghost" href="#practice">Ôn ${due().length} từ heo nhắc</a>` : ''}</div>
    </div>
    <div class="hero-art">${heroArt()}</div>
  </section>${voiceNote}`;
  U.forEach((u, ui) => {
    html += `<section class="unit" style="--u:${u.c}">
      <div class="unit-head"><div><small>Chương ${ui + 1}</small><h2>${esc(u.t)}</h2><p>${esc(u.d)}</p></div>
      <details class="tip"><summary>Mẹo</summary><p>${esc(u.tip)}</p></details></div>
      <div class="path">`;
    const nodes = u.lessons.map(L => ({ L })).concat([{ rev: ui }]);
    nodes.forEach((n, i) => {
      const off = OFF[i % OFF.length];
      if (n.L) {
        const L = n.L, done = S.done[L.id], open = unlocked(L), here = cur && cur.id === L.id;
        html += `<div class="node-wrap" style="--x:${off}px">
          ${here ? `<div class="here-pig${off > 0 ? ' flip' : ''}">${pig('wink', 56)}<span>Học đây!</span></div>` : ''}
          <a class="node ${done ? 'done' : open ? 'open' : 'locked'}${here ? ' here' : ''}" ${open ? `href="#lesson-${L.id}"` : 'aria-disabled="true"'} aria-label="${esc(L.t)}${open ? '' : ' (chưa mở)'}">
            ${done ? IC.check : open ? IC.star : IC.lock}${done > 1 ? `<em>${done}</em>` : ''}</a>
          <span class="node-t">${esc(L.t)}</span></div>`;
      } else {
        const open = S.all || unitDone(ui), done = S.rev[ui];
        html += `<div class="node-wrap" style="--x:${off}px">
          <a class="node chest ${done ? 'done' : open ? 'open' : 'locked'}" ${open ? `href="#review-${ui}"` : 'aria-disabled="true"'} aria-label="Ôn cả chương ${ui + 1}">${IC.envelope}</a>
          <span class="node-t">Lì xì ôn chương</span></div>`;
      }
    });
    html += `</div></section>`;
  });
  html += `<p class="foot-note">Tiến độ lưu ngay trong trình duyệt của máy này.</p>`;
  app.innerHTML = html;
  const h = $('.node.here'); if (h && S.done[0]) setTimeout(() => h.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50);
}
function heroArt() {
  const tile = (x, y, r, z, fs) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x - 36}" y="${y - 36}" width="72" height="72" rx="14" fill="#fff8e6" stroke="#ffcc33" stroke-width="4"/><text x="${x}" y="${y + 15}" text-anchor="middle" font-size="${fs}" fill="#b5194a">${z}</text></g>`;
  const coin = (x, y) => `<g transform="translate(${x} ${y})"><circle r="11" fill="#ffcc33" stroke="#b88300" stroke-width="2"/><rect x="-4" y="-4" width="8" height="8" fill="none" stroke="#b88300" stroke-width="2"/></g>`;
  return `<svg viewBox="0 0 360 300" role="img" aria-label="Heo Doheogo đội mũ đỏ, cầm đèn lồng giữa các chữ Hán">
  <g font-family="PingFang SC,Noto Sans SC,sans-serif" font-weight="700">
    ${tile(58, 62, -9, '你', 42)}${tile(300, 58, 8, '好', 42)}${tile(52, 232, 7, '中', 40)}${tile(308, 232, -6, '文', 40)}
  </g>
  ${coin(122, 30)}${coin(238, 26)}${coin(20, 150)}
  <circle cx="180" cy="122" r="98" fill="#fff" opacity=".13"/>
  <ellipse cx="180" cy="284" rx="92" ry="11" fill="#5a0f2c" opacity=".25"/>
  <path d="M110 250Q104 196 180 190Q256 196 250 250Q250 284 180 284Q110 284 110 250z" fill="#e8343f" stroke="#a3121d" stroke-width="3"/>
  <path d="M180 192V284" stroke="#ffcc33" stroke-width="4"/><circle cx="180" cy="222" r="4" fill="#ffcc33"/><circle cx="180" cy="250" r="4" fill="#ffcc33"/>
  <ellipse cx="148" cy="284" rx="19" ry="8" fill="#ff9cc0" stroke="#b5194a" stroke-width="3"/><ellipse cx="212" cy="284" rx="19" ry="8" fill="#ff9cc0" stroke="#b5194a" stroke-width="3"/>
  <g transform="translate(96 24) scale(1.4)">${pig('happy').replace(/<\/?svg[^>]*>/g, '')}</g>
  <path d="M244 228q28-12 40-40" stroke="#e8343f" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="285" cy="188" r="8" fill="#ffc2d6" stroke="#b5194a" stroke-width="3"/>
  <g transform="translate(286 152)"><path d="M0-40v14" stroke="#ffcc33" stroke-width="3"/><rect x="-10" y="-28" width="20" height="5" rx="2" fill="#ffcc33"/><ellipse cy="-6" rx="22" ry="19" fill="#ff4d4f" stroke="#a3121d" stroke-width="2"/><path d="M-8-23q-6 17 0 34M8-23q6 17 0 34" stroke="#ffb0a8" stroke-width="2" fill="none"/><text y="2" text-anchor="middle" font-size="17" font-weight="700" fill="#ffcc33" font-family="PingFang SC,Noto Sans SC,sans-serif">福</text><rect x="-10" y="11" width="20" height="5" rx="2" fill="#ffcc33"/><path d="M0 16v14" stroke="#ffcc33" stroke-width="3"/></g>
  </svg>`;
}

/* ---------- tạo câu hỏi ---------- */
const NOTILE = new Set(['很', '也', '都', '不', '吗', '呢', '的', '和', '是', '有', '在', '没有', '会', '请']);
function opts(w, pool, n, extra) {
  const ok = x => x.hz !== w.hz && !clash(x, w) && (!extra || extra(x));
  let c = shuffle(pool.filter(ok));
  if (c.length < n) c = c.concat(shuffle(WORDS.filter(x => ok(x) && !c.includes(x))));
  return shuffle([w].concat(c.slice(0, n)));
}
function toneVariants(w) {
  const base = w.syl.map(parseSyl);
  const toned = base.map((b, i) => b[1] ? i : -1).filter(i => i >= 0);
  if (!toned.length || w.hz === '不客气') return null;
  const orig = base.map(b => b[1]);
  const rebuild = tones => { let i = 0; return disp(w.raw.split(' ').map(word => word.split('-').map(() => { const s = markSyl(base[i][0], tones[i]); i++; return s; }).join('-')).join(' ')); };
  const set = new Set([w.py]), out = [w.py];
  for (let tries = 0; tries < 80 && out.length < 4; tries++) {
    const t = orig.slice(); const i = pick(toned);
    t[i] = pick([1, 2, 3, 4].filter(x => x !== orig[i]));
    if (Math.random() < 0.35 && toned.length > 1) { const j = pick(toned); if (j !== i) t[j] = pick([1, 2, 3, 4].filter(x => x !== orig[j])); }
    if (t.some((x, k) => x === 2 && orig[k] === 3 && orig[k + 1] === 3)) continue;
    const s = rebuild(t); if (!set.has(s)) { set.add(s); out.push(s); }
  }
  return out.length === 4 ? shuffle(out) : null;
}
function numZh(n) {
  const d = '零一二三四五六七八九', p = ['líng', 'yī', 'èr', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ'];
  if (n < 10) return [d[n], p[n]];
  if (n === 10) return ['十', 'shí'];
  const t = Math.floor(n / 10), o = n % 10;
  return [(t > 1 ? d[t] : '') + '十' + (o ? d[o] : ''), (t > 1 ? p[t] : '') + 'shí' + (o ? p[o] : '')];
}
function qFor(w, kind, pool, L) {
  const v = hasVoice();
  if (kind === 'easy') {
    if (v && Math.random() < 0.55) return { type: 'listen', mode: 'vi', w, o: opts(w, pool, 3, x => strip(x.py) !== strip(w.py)) };
    return { type: 'mean', w, o: opts(w, pool, 3) };
  }
  const kinds = ['char'];
  if (v) kinds.push('listen');
  if (toneVariants(w)) kinds.push('tone');
  if (L && L.tone) return toneVariants(w) ? { type: 'tone', w, o: toneVariants(w) } : { type: 'char', w, o: opts(w, pool, 3) };
  if (S.typ) kinds.push('type');
  const k = pick(kinds);
  if (k === 'tone') return { type: 'tone', w, o: toneVariants(w) };
  if (k === 'type') return { type: 'type', w };
  if (k === 'listen') return { type: 'listen', mode: 'hz', w, o: opts(w, pool, 3, x => strip(x.py) !== strip(w.py)) };
  return { type: 'char', w, o: opts(w, pool, 3) };
}
function qMatch(list, pool) {
  let ws = [];
  for (const w of shuffle(list.concat(shuffle(pool)))) { if (ws.length >= 5) break; if (!ws.some(x => x.hz === w.hz || clash(x, w))) ws.push(w); }
  return ws.length >= 3 ? { type: 'match', ws } : null;
}
function qBuild(s, pool) {
  const inS = new Set(s.k.map(t => t.hz));
  const extra = shuffle(pool.filter(w => !inS.has(w.hz) && !NOTILE.has(w.hz) && w.hz.length <= 2)).slice(0, 2).map(w => ({ hz: w.hz, py: w.py }));
  return { type: 'build', s, tiles: shuffle(s.k.map((t, i) => ({ ...t, id: 'k' + i })).concat(extra.map((t, i) => ({ ...t, id: 'x' + i })))) };
}
function qSmean(s, spool) {
  const others = shuffle(spool.filter(x => x !== s && x.v !== s.v)).slice(0, 2);
  if (others.length < 2) return null;
  return { type: 'smean', s, o: shuffle([s, ...others]) };
}
function qNum(max) {
  const n = 1 + Math.floor(Math.random() * max);
  const set = new Set([n]); while (set.size < 4) set.add(1 + Math.floor(Math.random() * Math.max(max, 12)));
  return { type: 'num', n, rev: Math.random() < 0.5, o: shuffle([...set]) };
}
const wordsUpTo = gi => WORDS.filter(w => w.gi <= gi);
const sentsUpTo = gi => SENTS.filter(s => s.gi <= gi);

function buildLesson(L) {
  const pool = wordsUpTo(L.id), nw = L.w.map(h => W[h]).filter(w => w.gi === L.id);
  const q = [];
  nw.forEach(w => { q.push({ type: 'intro', w }); q.push(qFor(w, 'easy', pool, L)); });
  const rest = [];
  shuffle(nw).slice(0, 4).forEach(w => rest.push(qFor(w, 'hard', pool, L)));
  const m = nw.length >= 3 ? qMatch(nw, pool) : null; if (m) rest.push(m);
  shuffle(L.s).slice(0, 2).forEach(s => rest.push(qBuild(s, pool)));
  if (L.s.length) { const sm = qSmean(pick(L.s), sentsUpTo(L.id)); if (sm) rest.push(sm); }
  if (U[L.ui].nums && L.li >= 1) rest.push(qNum(L.li === 1 ? 10 : 99), qNum(99));
  /* ôn lại 1 từ cũ */
  const old = pool.filter(w => w.gi < L.id);
  if (old.length) rest.push(qFor(pick(old), 'hard', pool));
  return q.concat(shuffle(rest));
}
function buildReview(ui) {
  const uw = WORDS.filter(w => w.ui === ui), pool = wordsUpTo(U[ui].lessons.slice(-1)[0].id);
  const q = shuffle(uw).slice(0, 8).map((w, i) => qFor(w, i % 2 ? 'hard' : 'easy', pool));
  const m = qMatch(uw, uw); if (m) q.push(m);
  const ss = SENTS.filter(s => s.ui === ui);
  shuffle(ss).slice(0, 2).forEach(s => q.push(qBuild(s, pool)));
  if (U[ui].nums) q.push(qNum(99), qNum(99));
  return shuffle(q);
}
function buildPractice() {
  let ws = learned();
  if (!ws.length) return null;
  const bad = w => (S.w[w.hz].bad || 0) - S.w[w.hz].b;
  const d = due();
  ws = shuffle(d).concat(shuffle(ws.filter(w => !d.includes(w))).sort((a, b) => bad(b) - bad(a))).slice(0, 7);
  const pool = learned();
  const q = ws.map((w, i) => qFor(w, i % 2 ? 'hard' : 'easy', pool));
  const m = qMatch(ws, pool); if (m) q.push(m);
  const known = SENTS.filter(s => s.k.every(t => !W[t.hz] || S.w[t.hz]));
  if (known.length) q.push(qBuild(pick(known), pool));
  return shuffle(q);
}

/* ---------- màn bài học ---------- */
let R = null; /* phiên đang làm */
function startRun(kind, qs, meta) {
  R = { kind, qs, meta, i: 0, total: qs.filter(q => q.type !== 'intro').length, ok: 0, bad: 0, retried: new Set(), t0: Date.now(), answered: false };
  document.body.classList.add('inrun');
  renderRun();
}
function endRunUI() { document.body.classList.remove('inrun'); }
function renderRun() {
  const q = R.qs[R.i];
  const done = R.qs.slice(0, R.i).filter(x => x.type !== 'intro').length;
  const pct = Math.round(Math.min(1, R.ok / Math.max(1, R.total)) * 100);
  void done;
  app.innerHTML = `<div class="run">
    <div class="run-top"><button class="x" id="quit" aria-label="Thoát bài">✕</button>
      <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
      ${R.kind === 'practice' ? `<span class="chip free">Không mất tim</span>` : `<span class="chip hearts">${IC.heart}<b>${S.hearts}</b></span>`}</div>
    <div class="q" id="q"></div>
    <div class="foot" id="foot"><div class="fb" id="fb"></div><div class="foot-row"><button class="btn big" id="go" disabled>Kiểm tra</button></div></div>
  </div><div class="modal" id="modal" hidden></div>`;
  $('#quit').onclick = askQuit;
  R.answered = false; R.sel = null;
  RENDER[q.type](q);
}
function askQuit() {
  const m = $('#modal'); m.hidden = false;
  m.innerHTML = `<div class="sheet">${pig('sad', 90)}<h3>Bỏ dở bài này à?</h3><p>Phần đã làm trong bài sẽ không được lưu.</p>
    <div class="row"><button class="btn" id="stay">Học tiếp</button><button class="btn ghost" id="leave">Thoát</button></div></div>`;
  $('#stay').onclick = () => { m.hidden = true; };
  $('#leave').onclick = () => { R = null; endRunUI(); location.hash = 'home'; route(); };
}
function setGo(text, enabled, fn) {
  const g = $('#go'); g.textContent = text; g.disabled = !enabled; g.onclick = fn;
}
function ready(fn) { setGo('Kiểm tra', true, fn); }
function title(t) { return `<h2 class="qt">${esc(t)}</h2>`; }
function choiceGrid(items, cls = '') {
  return `<div class="choices ${cls}">${items.map((h, i) => `<button class="choice" data-i="${i}"><kbd>${i + 1}</kbd>${h}</button>`).join('')}</div>`;
}
function bindChoices(onPick) {
  document.querySelectorAll('.choice').forEach(b => b.onclick = () => {
    if (R.answered) return;
    document.querySelectorAll('.choice').forEach(x => x.classList.remove('sel'));
    b.classList.add('sel'); R.sel = +b.dataset.i; onPick(R.sel);
  });
}
function mcq(q, correctIdx, answerHTML, sayText) {
  bindChoices(() => ready(() => judge(R.sel === correctIdx, answerHTML, sayText, q)));
}
const wordLine = w => `<span class="ans-zh zh">${esc(w.hz)}</span> <span class="ans-py">${esc(w.py)}</span> · ${esc(w.vi)}`;
const RENDER = {
  intro(q) {
    const w = q.w;
    const tones = w.syl.map(s => parseSyl(s)[1]);
    $('#q').innerHTML = `<div class="intro"><span class="tag">Từ mới</span>
      <div class="intro-card">${sayBtn(w.hz)}<div class="intro-zh zh">${esc(w.hz)}</div><div class="intro-py">${esc(w.py)}</div><div class="intro-vi">${esc(w.vi)}</div>
      <div class="tones">${tones.map((t, i) => `<span class="t${t}">${esc(w.syl[i])} · ${TONE_NAME[t]}</span>`).join('')}</div>
      <button class="say small" data-say="${esc(w.hz)}" data-slow>${IC.slow} Nghe chậm</button></div>
      <p class="hint">Nghe vài lần, đọc theo thành tiếng. Chưa cần nhớ chữ ngay.</p></div>`;
    setGo('Tiếp tục', true, next);
    speak(w.hz);
  },
  mean(q) {
    const w = q.w, i = q.o.indexOf(w);
    $('#q').innerHTML = title('Chữ này nghĩa là gì?') + `<div class="prompt">${sayBtn(w.hz)}${hp(w.hz, w.py, true)}</div>` + choiceGrid(q.o.map(x => esc(x.vi)));
    mcq(q, i, wordLine(w), w.hz);
  },
  char(q) {
    const w = q.w, i = q.o.indexOf(w);
    $('#q').innerHTML = title('Chọn chữ Hán đúng') + `<div class="prompt vi">“${esc(w.vi)}”</div>` + choiceGrid(q.o.map(x => hp(x.hz, x.py)), 'zhc');
    mcq(q, i, wordLine(w), w.hz);
  },
  listen(q) {
    const w = q.w, i = q.o.indexOf(w);
    $('#q').innerHTML = title(q.mode === 'vi' ? 'Nghe và chọn nghĩa' : 'Nghe và chọn chữ') +
      `<div class="prompt"><button class="say huge" data-say="${esc(w.hz)}" aria-label="Nghe lại">${IC.sound}</button><button class="say" data-say="${esc(w.hz)}" data-slow aria-label="Nghe chậm">${IC.slow}</button></div>` +
      choiceGrid(q.o.map(x => q.mode === 'vi' ? esc(x.vi) : `<b class="zh one">${esc(x.hz)}</b>`), q.mode === 'vi' ? '' : 'zhc');
    mcq(q, i, wordLine(w), null);
    speak(w.hz);
  },
  tone(q) {
    const w = q.w, i = q.o.indexOf(w.py);
    $('#q').innerHTML = title('Chọn pinyin có thanh điệu đúng') + `<div class="prompt">${sayBtn(w.hz)}<span class="hp big"><b class="zh">${esc(w.hz)}</b></span><span class="sub">${esc(w.vi)}</span></div>` +
      choiceGrid(q.o.map(p => `<span class="py-opt">${esc(p)}</span>`));
    mcq(q, i, wordLine(w), w.hz);
    if (hasVoice()) speak(w.hz);
  },
  type(q) {
    const w = q.w;
    $('#q').innerHTML = title('Gõ pinyin của từ này') + `<div class="prompt">${sayBtn(w.hz)}<span class="hp big"><b class="zh">${esc(w.hz)}</b></span><span class="sub">${esc(w.vi)}</span></div>
      <input id="inp" class="inp" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="ví dụ: ni hao hoặc ni3 hao3" aria-label="Pinyin">
      <p class="hint">Gõ không dấu cũng được. Muốn kiểm tra cả thanh thì thêm số 1 đến 4 sau mỗi âm.</p>`;
    const inp = $('#inp'); inp.focus();
    inp.oninput = () => { if (inp.value.trim()) ready(check); else setGo('Kiểm tra', false); };
    inp.onkeydown = e => { if (e.key === 'Enter' && inp.value.trim() && !R.answered) { e.preventDefault(); e.stopPropagation(); check(); } };
    function check() {
      const r = checkPinyin(inp.value, w);
      inp.disabled = true;
      judge(r.ok, wordLine(w) + (r.ok && !r.tones ? `<br><small>Nhớ thanh điệu nha: ${esc(w.py)}</small>` : r.note ? `<br><small>${esc(r.note)}</small>` : ''), w.hz, q);
    }
  },
  match(q) {
    const L = shuffle(q.ws), Rr = shuffle(q.ws);
    $('#q').innerHTML = title('Nối chữ với nghĩa') + `<div class="match"><div>${L.map(w => `<button class="m" data-hz="${esc(w.hz)}" data-side="l">${hp(w.hz, w.py)}</button>`).join('')}</div>
      <div>${Rr.map(w => `<button class="m" data-hz="${esc(w.hz)}" data-side="r">${esc(w.vi)}</button>`).join('')}</div></div>`;
    let sel = null, left = q.ws.length, missed = false;
    setGo('Nối hết các cặp', false);
    document.querySelectorAll('.m').forEach(b => b.onclick = () => {
      if (b.classList.contains('gone')) return;
      if (b.dataset.side === 'l') speak(b.dataset.hz);
      if (!sel || sel.dataset.side === b.dataset.side) { document.querySelectorAll('.m.sel').forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); return; }
      if (sel.dataset.hz === b.dataset.hz) {
        [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('gone'); }); grade(b.dataset.hz, true); sel = null; left--;
        if (!left) judge(!missed, missed ? 'Nối xong rồi, nhưng có cặp sai lúc đầu. Heo cho làm lại ở cuối bài nha.' : 'Nối đúng hết!', null, q, true);
      } else {
        [sel, b].forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no', 'sel'), 450); });
        grade(sel.dataset.hz, false); missed = true; beep(false); sel = null;
      }
    });
  },
  build(q) {
    const s = q.s;
    $('#q').innerHTML = title('Xếp thành câu tiếng Trung') + `<div class="prompt vi">${s.p && hasVoice() ? sayBtn(s.z) : ''}“${esc(s.v)}”</div>
      <div class="slots" id="slots" aria-label="Câu của bạn"></div><div class="tiles" id="tiles">${q.tiles.map(t => `<button class="tile" data-id="${t.id}">${hp(t.hz, t.py)}</button>`).join('')}</div>`;
    const chosen = [];
    const draw = () => {
      $('#slots').innerHTML = chosen.map(id => { const t = q.tiles.find(x => x.id === id); return `<button class="tile" data-back="${id}">${hp(t.hz, t.py)}</button>`; }).join('');
      document.querySelectorAll('#tiles .tile').forEach(b => b.classList.toggle('used', chosen.includes(b.dataset.id)));
      document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { if (R.answered) return; chosen.splice(chosen.indexOf(b.dataset.back), 1); draw(); });
      if (chosen.length) ready(check); else setGo('Kiểm tra', false);
    };
    document.querySelectorAll('#tiles .tile').forEach(b => b.onclick = () => { if (R.answered || chosen.includes(b.dataset.id)) return; chosen.push(b.dataset.id); speak(q.tiles.find(x => x.id === b.dataset.id).hz); draw(); });
    function check() {
      const got = chosen.map(id => q.tiles.find(x => x.id === id).hz).join('');
      const want = s.k.map(t => t.hz).join('');
      judge(got === want, `<span class="ans-zh zh">${esc(s.z)}</span><br><span class="ans-py">${esc(s.p)}</span>`, s.z, q);
    }
  },
  smean(q) {
    const s = q.s, i = q.o.indexOf(s);
    $('#q').innerHTML = title('Câu này nghĩa là gì?') + `<div class="prompt sent">${sayBtn(s.z)}<div><div class="zh sent-zh">${esc(s.z)}</div>${S.py ? `<div class="sent-py">${esc(s.p)}</div>` : ''}</div></div>` + choiceGrid(q.o.map(x => esc(x.v)));
    mcq(q, i, `<span class="ans-zh zh">${esc(s.z)}</span> ${esc(s.v)}`, s.z);
    if (hasVoice()) speak(s.z);
  },
  num(q) {
    const [hz, py] = numZh(q.n), i = q.o.indexOf(q.n);
    if (q.rev) {
      $('#q').innerHTML = title('Chọn cách viết số này') + `<div class="prompt"><span class="digits">${q.n}</span></div>` + choiceGrid(q.o.map(n => hp(...numZh(n))), 'zhc');
    } else {
      $('#q').innerHTML = title('Đây là số mấy?') + `<div class="prompt">${sayBtn(hz)}${hp(hz, py, true)}</div>` + choiceGrid(q.o.map(n => `<span class="digits sm">${n}</span>`));
    }
    mcq(q, i, `<span class="ans-zh zh">${hz}</span> <span class="ans-py">${py}</span> = ${q.n}`, hz);
  }
};
function checkPinyin(input, w) {
  const raw = input.trim().toLowerCase().replace(/[’`]/g, "'");
  const ans = w.py.toLowerCase();
  const letters = s => strip(s).replace(/[^a-z]/g, '');
  if (letters(raw) !== letters(ans)) return { ok: false };
  if (/[1-5]/.test(raw)) {
    const num = w.syl.map(s => { const [b, t] = parseSyl(s); return b.toLowerCase().replace(/ü/g, 'u') + (t || ''); }).join('');
    const got = raw.replace(/[üv]/g, 'u').replace(/[5]/g, '').replace(/[^a-z1-4]/g, '');
    return got === num ? { ok: true, tones: true } : { ok: false, note: 'Đúng chữ cái nhưng sai thanh điệu.' };
  }
  if ([...raw].some(c => MARK[c])) {
    const norm = s => s.replace(/[\s']/g, '').replace(/ǖ/g, 'ū').replace(/ǘ/g, 'ú').replace(/ǚ/g, 'ǔ').replace(/ǜ/g, 'ù').replace(/[üv]/g, 'u');
    return norm(raw) === norm(ans) ? { ok: true, tones: true } : { ok: false, note: 'Đúng chữ cái nhưng sai dấu thanh.' };
  }
  return { ok: true, tones: false };
}
function judge(ok, answerHTML, sayText, q, silentGrade) {
  if (R.answered) return;
  R.answered = true;
  document.querySelectorAll('.choice').forEach(b => { b.disabled = true; });
  if (!silentGrade) (q.w ? [q.w.hz] : q.s ? q.s.k.map(t => t.hz) : []).forEach(h => grade(h, ok));
  if (ok) R.ok++; else {
    R.bad++;
    if (R.kind !== 'practice') { loseHeart(); }
    if (!R.retried.has(R.i)) { R.retried.add(R.i); R.qs.push(Object.assign({}, q, { again: true })); R.total++; }
  }
  save();
  beep(ok);
  const sel = document.querySelector('.choice.sel'); if (sel) sel.classList.add(ok ? 'right' : 'wrong');
  const fb = $('#fb');
  fb.className = 'fb ' + (ok ? 'ok' : 'bad');
  fb.innerHTML = `<div class="fb-pig">${pig(ok ? pick(['happy', 'wow', 'wink']) : 'sad', 54)}</div><div><b>${esc(pick(ok ? MSG.ok : MSG.bad))}</b><div class="fb-ans">${ok ? '' : 'Đáp án: '}${answerHTML}</div></div>`;
  $('#foot').classList.add(ok ? 'is-ok' : 'is-bad');
  if (sayText && hasVoice()) speak(sayText);
  const hearts = document.querySelector('.run-top .hearts b'); if (hearts) hearts.textContent = S.hearts;
  if (!ok && R.kind !== 'practice' && S.hearts <= 0) { setGo('Tiếp tục', true, outOfHearts); return; }
  setGo('Tiếp tục', true, next);
}
function next() {
  R.i++;
  if (R.i >= R.qs.length) return finish();
  renderRun();
}
function outOfHearts() {
  R = null;
  app.innerHTML = `<div class="end">${pig('sad', 150)}<h2>Hết tim rồi</h2><p>Heo cho thêm 1 tim sau mỗi ${HEART_MIN} phút${nextHeartMin() ? `, tim tiếp theo sau khoảng ${nextHeartMin()} phút` : ''}. Hoặc ôn tập (không mất tim) để lấy ngay 1 tim.</p>
    <div class="row"><a class="btn big" href="#practice">Ôn tập lấy tim</a><a class="btn ghost" href="#home">Về lộ trình</a></div></div>`;
  endRunUI();
}
function finish() {
  const r = R; R = null; endRunUI();
  const before = streak();
  const firstToday = !todayXP();
  let xp = 0;
  if (r.kind === 'lesson') { xp = 10 + (r.bad ? 0 : 5); S.done[r.meta.id] = (S.done[r.meta.id] || 0) + 1; }
  else if (r.kind === 'review') { xp = 15 + (r.bad ? 0 : 5); S.rev[r.meta] = (S.rev[r.meta] || 0) + 1; }
  else { xp = 5; gainHeart(); }
  addXP(xp);
  const mins = Math.max(1, Math.round((Date.now() - r.t0) / 60000));
  const acc = Math.round(r.ok / Math.max(1, r.ok + r.bad) * 100);
  const nxt = r.kind === 'lesson' ? currentLesson() : null;
  app.innerHTML = `<div class="end">${pig('wow', 150)}<h2>${r.bad ? 'Xong bài rồi!' : 'Không sai câu nào!'}</h2>
    <div class="end-stats"><div><b>+${xp}</b><span>điểm</span></div><div><b>${acc}%</b><span>chính xác</span></div><div><b>${mins}</b><span>phút</span></div></div>
    ${firstToday ? `<p class="streak-up">${IC.lantern} Chuỗi ngày: <b>${streak()}</b>${before ? '' : ' (bắt đầu chuỗi mới)'}</p>` : ''}
    ${r.kind === 'practice' ? '<p>Thưởng thêm 1 tim vì chăm ôn.</p>' : ''}
    ${todayXP() >= S.goal && todayXP() - xp < S.goal ? '<p><b>Xong mục tiêu hôm nay rồi.</b> Muốn nghỉ thì nghỉ, heo không trách đâu.</p>' : ''}
    <div class="row">${nxt && todayXP() < S.goal ? `<a class="btn big" href="#lesson-${nxt.id}">Bài tiếp: ${esc(nxt.t)}</a>` : ''}<a class="btn ${nxt && todayXP() < S.goal ? 'ghost' : 'big'}" href="#home">Về lộ trình</a></div></div>`;
  rain(); stats();
}

/* ---------- ôn tập ---------- */
function viewPractice() {
  setNav('practice');
  const ws = learned(), d = due();
  app.innerHTML = `<section class="page"><div class="page-head">${pig('wink', 84)}<div><h2>Ôn tập</h2><p>Ôn không mất tim. Heo chọn từ bạn sắp quên và từ hay sai.</p></div></div>
    <div class="cards3">
      <a class="big-card" href="#practice-go">${IC.bolt}<b>Ôn nhanh 10 câu</b><span>${ws.length ? (d.length ? `${d.length} từ đến hạn ôn` : 'Chưa có từ đến hạn, ôn thêm cho chắc') : 'Học bài đầu tiên trước đã nha'}</span></a>
      <a class="big-card" href="#nghe">${IC.ear}<b>Nghe rảnh tay</b><span>Heo đọc từng từ, bạn chỉ cần nghe và nhìn. Hợp lúc nằm lười.</span></a>
      <a class="big-card" href="#viet">${IC.brush}<b>Bảng viết chữ</b><span>Nhìn nghĩa, tự viết chữ Hán, quên thì xin gợi ý.</span></a>
    </div>
    <h3 class="mt">Từ đã gặp: ${ws.length}</h3>
    <div class="strength">${[1, 2, 3, 4, 5].map(b => { const n = ws.filter(w => S.w[w.hz].b === b).length; return `<div><i style="height:${ws.length ? Math.max(4, n / ws.length * 100) : 4}%"></i><b>${n}</b><span>${['', 'Mới', 'Đang nhớ', 'Nhớ', 'Chắc', 'Thuộc'][b]}</span></div>`; }).join('')}</div>
  </section>`;
}
function goPractice() {
  const qs = buildPractice();
  if (!qs) { location.hash = 'practice'; return; }
  startRun('practice', qs, null);
}

/* ---------- nghe rảnh tay ---------- */
let NG = null;
function viewNghe() {
  setNav('practice');
  stopNghe();
  let list = learned(); let note = '';
  if (list.length < 4) { list = WORDS.filter(w => w.gi <= Math.max(1, (currentLesson() || LS[0]).id)); note = 'Chưa có nhiều từ đã học, heo đọc các từ của mấy bài đầu.'; }
  const withS = shuffle(list).map(w => ({ z: w.hz, p: w.py, v: w.vi }));
  const sents = SENTS.filter(s => s.k.every(t => !W[t.hz] || list.includes(W[t.hz]))).map(s => ({ z: s.z, p: s.p, v: s.v }));
  const items = withS.concat(shuffle(sents));
  NG = { items, i: 0, on: false };
  app.innerHTML = `<section class="page nghe"><div class="page-head">${pig('happy', 84)}<div><h2>Nghe rảnh tay</h2><p>Heo đọc mỗi câu hai lần, lần hai chậm hơn. Cứ nghe và đọc theo nhỏ nhỏ là được.${note ? ' ' + esc(note) : ''}</p></div></div>
    ${!hasVoice() ? '<div class="note warn">Máy chưa có giọng đọc tiếng Trung nên heo chỉ lật thẻ cho bạn xem.</div>' : ''}
    <div class="ng-card" id="ngc"></div>
    <div class="row center"><button class="btn ghost" id="ngPrev">Lùi</button><button class="btn big" id="ngPlay">Bắt đầu nghe</button><button class="btn ghost" id="ngNext">Tiếp</button></div>
    <p class="hint center">${items.length} mục · khoảng ${Math.ceil(items.length * 7 / 60)} phút</p></section>`;
  const show = () => { const it = NG.items[NG.i]; $('#ngc').innerHTML = `<div class="zh ng-zh">${esc(it.z)}</div><div class="ng-py">${esc(it.p)}</div><div class="ng-vi">${esc(it.v)}</div><div class="ng-count">${NG.i + 1}/${NG.items.length}</div>`; };
  const step = () => {
    if (!NG || !NG.on) return;
    show(); const it = NG.items[NG.i];
    const after = () => { if (!NG || !NG.on) return; NG.t = setTimeout(() => { if (!NG || !NG.on) return; NG.i = (NG.i + 1) % NG.items.length; step(); }, 1600); };
    if (hasVoice()) speak(it.z, { end: () => { if (!NG || !NG.on) return; NG.t = setTimeout(() => speak(it.z, { slow: true, end: after }), 700); } });
    else NG.t = setTimeout(after, 2600);
  };
  $('#ngPlay').onclick = () => { NG.on = !NG.on; $('#ngPlay').textContent = NG.on ? 'Tạm dừng' : 'Nghe tiếp'; if (NG.on) step(); else { clearTimeout(NG.t); TTS && speechSynthesis.cancel(); } };
  $('#ngNext').onclick = () => { NG.i = (NG.i + 1) % NG.items.length; clearTimeout(NG.t); if (NG.on) step(); else { show(); speak(NG.items[NG.i].z); } };
  $('#ngPrev').onclick = () => { NG.i = (NG.i - 1 + NG.items.length) % NG.items.length; clearTimeout(NG.t); if (NG.on) step(); else { show(); speak(NG.items[NG.i].z); } };
  show();
}
function stopNghe() { if (NG) { NG.on = false; clearTimeout(NG.t); NG = null; } if (TTS) try { speechSynthesis.cancel(); } catch (e) {} }

/* ---------- bảng viết ---------- */
let WV = null;
function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
function viewViet(arg) {
  setNav('viet');
  const HW = window.HanziWriter, DATA = window.HZDATA || {};
  const sources = [{ k: 'learned', t: 'Từ đã học' }].concat(U.map((u, i) => ({ k: 'u' + i, t: `Chương ${i + 1}: ${u.t}` })));
  const src = (WV && WV.src) || (learned().length ? 'learned' : 'u1');
  let list = src === 'learned' ? learned() : WORDS.filter(w => 'u' + w.ui === src);
  list = list.filter(w => [...w.hz].every(c => DATA[c]));
  if (!list.length) list = WORDS.filter(w => w.ui === 1);
  if (!WV || WV.src !== src || arg === 'new') WV = { src, list: shuffle(list), i: 0 };
  const w = WV.list[WV.i % WV.list.length];
  app.innerHTML = `<section class="page viet">
    <div class="viet-top"><label class="sel"><span>Luyện</span><select id="src">${sources.map(s => `<option value="${s.k}"${s.k === src ? ' selected' : ''}>${esc(s.t)}</option>`).join('')}</select></label>
      <span class="hint">${WV.i % WV.list.length + 1}/${WV.list.length}</span></div>
    <div class="viet-card">
      <div class="viet-q"><div class="viet-vi">${esc(w.vi)}</div><div class="viet-py" id="vpy">${S.py ? esc(w.py) : '<button class="link" id="showpy">Hiện pinyin</button>'}</div>${sayBtn(w.hz)}</div>
      <div class="boxes" id="boxes">${[...w.hz].map((c, i) => `<div class="box${i ? ' wait' : ''}" id="box${i}"></div>`).join('')}</div>
      <div class="viet-msg" id="vmsg">Viết nét đầu tiên bằng ngón tay hoặc bút. Viết sai thứ tự nét heo sẽ nhắc.</div>
      <div class="hints"><button class="btn soft" id="h1">Gợi ý nét</button><button class="btn soft" id="h2">Hiện chữ mờ</button><button class="btn soft" id="h3">Xem viết mẫu</button><button class="btn soft" id="h4">Viết lại</button></div>
    </div>
    <div class="row center"><button class="btn big" id="vnext">Từ khác</button></div>
    <p class="hint center">Gợi ý tăng dần: tô sáng nét kế tiếp, rồi hiện cả chữ mờ, rồi xem heo viết mẫu.</p>
  </section>`;
  $('#src').onchange = e => { WV.src = e.target.value; WV = { src: e.target.value }; viewViet('new'); };
  $('#vnext').onclick = () => { WV.i++; viewViet(); };
  const sp = $('#showpy'); if (sp) sp.onclick = () => { $('#vpy').textContent = w.py; };
  if (!HW) { $('#vmsg').textContent = 'Không tải được bộ viết chữ. Thử tải lại trang nha.'; return; }
  const chars = [...w.hz];
  const size = Math.min(300, Math.floor((Math.min(app.clientWidth, 720) - 48 - (chars.length - 1) * 12) / Math.min(chars.length, 2)));
  let ci = 0, stroke = 0, outline = false, totalMiss = 0;
  const writers = chars.map((c, i) => {
    const el = $('#box' + i); el.style.width = el.style.height = size + 'px';
    return HW.create(el, c, {
      width: size, height: size, padding: Math.round(size * 0.06), showCharacter: false, showOutline: false,
      strokeColor: cssVar('--deep') || '#c4245e', outlineColor: cssVar('--line') || '#ffd0e3', highlightColor: '#e8457c', drawingColor: cssVar('--ink') || '#3b1a2c',
      drawingWidth: Math.max(14, size / 14), strokeAnimationSpeed: 1.1, delayBetweenStrokes: 180,
      charDataLoader: (ch, done) => done(DATA[ch])
    });
  });
  const msg = t => { $('#vmsg').textContent = t; };
  function startQuiz() {
    stroke = 0;
    document.querySelectorAll('.box').forEach((b, i) => { b.classList.toggle('active', i === ci); b.classList.toggle('wait', i > ci); });
    writers[ci].quiz({
      leniency: 1.3, showHintAfterMisses: 3, highlightOnComplete: true,
      onCorrectStroke: d => { stroke = d.strokeNum + 1; if (d.strokesRemaining) msg(pick(['Đúng nét rồi!', 'Nét đẹp đó!', 'Tiếp nét nữa nào', 'Ngon lành'])); },
      onMistake: d => { totalMiss++; msg(d.mistakesOnStroke >= 3 ? 'Heo tô sáng nét cần viết rồi đó, viết theo nha.' : 'Chưa đúng nét này, thử lại hoặc bấm Gợi ý nét.'); },
      onComplete: () => {
        grade(w.hz, true);
        if (ci < chars.length - 1) { ci++; msg('Xong một chữ! Viết chữ tiếp theo.'); setTimeout(startQuiz, 500); }
        else {
          S.wrote = (S.wrote || 0) + 1; addXP(2); stats();
          msg(totalMiss ? 'Viết xong rồi! Lần sau thử ít gợi ý hơn nha.' : 'Viết đúng hết không cần gợi ý, giỏi ghê!');
          buddy(pick(['Chữ đẹp như heo vẽ', 'Viết xong rồi, +2 điểm', '写得好! Viết đẹp lắm!']), 'wow');
          if (hasVoice()) speak(w.hz);
          $('#vnext').textContent = 'Từ tiếp theo';
        }
      }
    });
  }
  startQuiz();
  $('#h1').onclick = () => { writers[ci].highlightStroke(stroke); msg('Nét kế tiếp vừa sáng lên, viết theo hướng đó nha.'); };
  $('#h2').onclick = () => { outline = !outline; writers.forEach(x => outline ? x.showOutline() : x.hideOutline()); $('#h2').textContent = outline ? 'Ẩn chữ mờ' : 'Hiện chữ mờ'; };
  $('#h3').onclick = () => {
    const wr = writers[ci]; wr.cancelQuiz(); msg('Xem heo viết mẫu, để ý thứ tự nét nha.');
    wr.animateCharacter({ onComplete: () => setTimeout(() => { wr.hideCharacter(); msg('Giờ tới lượt bạn viết lại.'); startQuiz(); }, 700) });
  };
  $('#h4').onclick = () => { writers[ci].cancelQuiz(); writers[ci].hideCharacter(); msg('Viết lại từ nét đầu.'); startQuiz(); };
}

/* ---------- sổ tay ---------- */
function viewSoTay() {
  setNav('sotay');
  const tones = [
    ['mā', '妈', 'Thanh 1', 'Cao và đều, giữ giọng như ngân một nốt cao. Giống thanh ngang nhưng cao hơn.', 't1'],
    ['má', '麻', 'Thanh 2', 'Đi lên từ giữa lên cao, giống thanh sắc hoặc như khi hỏi lại “hả?”.', 't2'],
    ['mǎ', '马', 'Thanh 3', 'Xuống thấp rồi hơi lên lại. Nói nhanh thì chủ yếu là trầm xuống, gần thanh hỏi.', 't3'],
    ['mà', '骂', 'Thanh 4', 'Rơi mạnh từ cao xuống thấp, dứt khoát như ra lệnh “đi!”.', 't4'],
    ['ma', '吗', 'Thanh nhẹ', 'Không dấu, đọc ngắn và nhẹ, nương theo chữ đứng trước.', 't0']
  ];
  const sounds = [
    ['b, d, g', 'Không bật hơi, gần p, t, c của tiếng Việt.', '八 bā · 大 dà · 狗 gǒu'],
    ['p, t, k', 'Như b, d, g nhưng bật mạnh một luồng hơi. t gần “th” tiếng Việt.', '朋友 péngyou · 他 tā · 看 kàn'],
    ['zh, ch, sh, r', 'Uốn đầu lưỡi lên. zh gần “tr”, ch là “tr” bật hơi, sh là “s” uốn lưỡi, r nhẹ như “r” không rung.', '中国 Zhōngguó · 吃 chī · 是 shì · 人 rén'],
    ['z, c, s', 'Đầu lưỡi thẳng, chạm sau răng trên. z như “ch” đọc thẳng lưỡi, c là z bật hơi, s như “x”.', '在 zài · 菜 cài · 四 sì'],
    ['j, q, x', 'Mặt lưỡi áp lên, miệng dẹt như đang cười. j gần “ch”, q là “ch” bật hơi, x gần “x” mềm.', '家 jiā · 七 qī · 小 xiǎo'],
    ['ü', 'Tròn môi như “u” nhưng lưỡi để như “i”. Sau j, q, x, y viết là u nhưng vẫn đọc ü.', '女儿 nǚ\'ér · 去 qù · 越南 Yuènán'],
    ['e, en, eng', 'e đọc gần “ơ”, en gần “ân”, eng gần “âng”.', '喝 hē · 很 hěn · 冷 lěng'],
    ['-i sau zh ch sh r z c s', 'Không đọc “i” mà đọc gần “ư”.', '是 shì · 吃 chī · 四 sì'],
    ['ui, iu, ong', 'ui đọc gần “uây”, iu gần “iêu”, ong gần “ung”.', '对 duì · 六 liù · 中 zhōng']
  ];
  const q = (location.hash.split('?')[1] || '');
  void q;
  app.innerHTML = `<section class="page sotay"><div class="page-head">${pig('happy', 84)}<div><h2>Sổ tay của heo</h2><p>Đọc lướt thôi, không cần học thuộc. Bấm loa để nghe.</p></div></div>
    <div class="scroll toc"><a href="#sotay" data-jump="lazy">Cách học lười</a><a href="#sotay" data-jump="tones">Thanh điệu</a><a href="#sotay" data-jump="sandhi">Biến điệu</a><a href="#sotay" data-jump="sounds">Âm khó</a><a href="#sotay" data-jump="tips">Mẹo từng chương</a><a href="#sotay" data-jump="vocab">Từ vựng</a></div>
    <h3 id="lazy">Cách học cho người lười</h3>
    <ol class="lazy">
      <li><b>Mỗi ngày một bài, 3 đến 5 phút.</b> Học ít mà đều nhớ lâu hơn học dồn một buổi dài.</li>
      <li><b>Nghe trước, nhìn chữ sau.</b> Bấm loa, đọc theo thành tiếng. Khi rảnh tay thì mở “Nghe rảnh tay”.</li>
      <li><b>Tự đoán rồi mới xem đáp án.</b> Chọn sai cũng không sao, cố nhớ ra một lần có ích hơn đọc lại mười lần.</li>
      <li><b>Ôn khi heo nhắc.</b> Heo hẹn ôn mỗi từ sau 10 phút, 1 ngày, 3 ngày, 1 tuần, nên chỉ cần bấm “Ôn” khi trang chủ báo có từ đến hạn.</li>
      <li><b>Viết chữ để sau.</b> Lúc đầu chỉ cần nhận ra chữ. Thích thì vào Bảng viết tập vài chữ, quên thì bấm gợi ý.</li>
    </ol>
    <h3 id="tones">Bốn thanh và thanh nhẹ</h3>
    <div class="tone-grid">${tones.map(t => `<div class="tone-card ${t[4]}"><button class="say" data-say="${t[1]}" aria-label="Nghe ${t[0]}">${IC.sound}</button><b class="py-big">${t[0]}</b><span class="zh">${t[1]}</span><h4>${t[2]}</h4><p>${t[3]}</p></div>`).join('')}</div>
    <h3 id="sandhi">Biến điệu: viết một kiểu, đọc một kiểu</h3>
    <ul class="rules">
      <li><b>Hai thanh 3 liền nhau:</b> thanh 3 đầu đọc thành thanh 2. 你好 nǐ hǎo đọc là ní hǎo. ${sayBtn('你好')}</li>
      <li><b>不 bù trước thanh 4</b> đọc thành bú: 不是 bú shì, 不客气 bú kèqi. ${sayBtn('不是')}</li>
      <li><b>一 yī trước thanh 4</b> đọc yí (一个 yí gè), <b>trước thanh 1, 2, 3</b> đọc yì (一杯 yì bēi). Đếm số thì vẫn là yī. ${sayBtn('一个')}</li>
    </ul>
    <p class="hint">Trong web, 不 và 一 được ghi đúng cách đọc trong câu, giống sách HSK.</p>
    <h3 id="sounds">Âm dễ đọc sai với người Việt</h3>
    <div class="sound-list">${sounds.map(s => `<div><b>${esc(s[0])}</b><p>${esc(s[1])}</p><span class="zh ex">${esc(s[2])}</span></div>`).join('')}</div>
    <h3 id="tips">Mẹo ngữ pháp theo chương</h3>
    <div class="sound-list">${U.map((u, i) => `<div style="--u:${u.c}" class="tipc"><b>Chương ${i + 1}: ${esc(u.t)}</b><p>${esc(u.tip)}</p></div>`).join('')}</div>
    <h3 id="vocab">Từ vựng (${WORDS.length} từ)</h3>
    <input class="inp" id="vq" placeholder="Tìm chữ Hán, pinyin hoặc nghĩa" aria-label="Tìm từ">
    <div id="vlist"></div>
  </section>`;
  document.querySelectorAll('[data-jump]').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.dataset.jump).scrollIntoView({ behavior: 'smooth' }); });
  const draw = () => {
    const t = strip($('#vq').value.trim());
    $('#vlist').innerHTML = U.map((u, ui) => {
      const ws = WORDS.filter(w => w.ui === ui && (!t || strip(w.py).replace(/[\s']/g, '').includes(t.replace(/[\s']/g, '')) || w.hz.includes($('#vq').value.trim()) || strip(w.vi).includes(t)));
      if (!ws.length) return '';
      return `<h4 class="vh" style="--u:${u.c}">Chương ${ui + 1}: ${esc(u.t)}</h4><div class="vgrid">${ws.map(w => `<div class="vrow${S.w[w.hz] ? ' seen' : ''}">${sayBtn(w.hz)}<b class="zh">${esc(w.hz)}</b><span class="vpy">${esc(w.py)}</span><span class="vvi">${esc(w.vi)}</span></div>`).join('')}</div>`;
    }).join('') || '<p class="hint">Không thấy từ nào.</p>';
  };
  $('#vq').oninput = draw; draw();
}

/* ---------- tôi ---------- */
function viewToi() {
  setNav('toi');
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return [dkey(d), d]; });
  const mx = Math.max(S.goal, ...days.map(([k]) => S.days[k] || 0));
  const DN = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const lessonsDone = Object.keys(S.done).length;
  app.innerHTML = `<section class="page toi"><div class="page-head">${pig('wow', 84)}<div><h2>Của tôi</h2><p>Mọi thứ lưu trong trình duyệt của máy này.</p></div></div>
    <div class="kpis"><div>${IC.lantern}<b>${streak()}</b><span>ngày liền</span></div><div>${IC.star}<b>${S.xp}</b><span>tổng điểm</span></div><div>${IC.path}<b>${lessonsDone}/${LS.length}</b><span>bài đã xong</span></div><div>${IC.book}<b>${learned().length}</b><span>từ đã gặp</span></div></div>
    <h3 class="mt">7 ngày qua</h3>
    <div class="week">${days.map(([k, d]) => `<div><i style="height:${Math.max(3, (S.days[k] || 0) / mx * 100)}%" class="${(S.days[k] || 0) >= S.goal ? 'hit' : ''}"></i><b>${S.days[k] || 0}</b><span>${DN[d.getDay()]}</span></div>`).join('')}</div>
    <h3 class="mt">Cài đặt</h3>
    <div class="settings">
      <label class="set"><span><b>Mục tiêu mỗi ngày</b><small>Một bài khoảng 10 đến 15 điểm</small></span><select id="goal">${[[10, 'Lười: 10 điểm'], [20, 'Vừa: 20 điểm'], [30, 'Chăm: 30 điểm'], [50, 'Siêu chăm: 50 điểm']].map(([v, t]) => `<option value="${v}"${S.goal === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="set"><span><b>Hiện pinyin trên chữ Hán</b><small>Tắt đi khi đã quen mặt chữ</small></span><input type="checkbox" id="py"${S.py ? ' checked' : ''}></label>
      <label class="set"><span><b>Có bài gõ pinyin</b><small>Mặc định tắt cho đỡ mệt, chỉ cần bấm chọn</small></span><input type="checkbox" id="typ"${S.typ ? ' checked' : ''}></label>
      <label class="set"><span><b>Đọc chậm</b><small>Heo đọc chậm hơn ở mọi chỗ</small></span><input type="checkbox" id="slow"${S.slow ? ' checked' : ''}></label>
      <label class="set"><span><b>Tiếng kêu khi đúng sai</b></span><input type="checkbox" id="sfx"${S.sfx ? ' checked' : ''}></label>
      <label class="set"><span><b>Mở hết các bài</b><small>Cho ai đã biết chút ít, muốn nhảy cóc</small></span><input type="checkbox" id="all"${S.all ? ' checked' : ''}></label>
      <div class="set"><span><b>Giọng đọc</b><small>${VOICE ? esc(VOICE.name + ' (' + VOICE.lang + ')') : 'Chưa tìm thấy giọng tiếng Trung trên máy này'}</small></span><button class="btn soft" data-say="你好，我是豆猪。">Thử</button></div>
      <div class="set danger"><span><b>Xóa tiến độ</b><small>Bắt đầu lại từ đầu trên máy này</small></span><button class="btn soft" id="reset">Xóa</button></div>
    </div></section>`;
  $('#goal').onchange = e => { S.goal = +e.target.value; save(); stats(); viewToi(); };
  ['py', 'typ', 'slow', 'sfx', 'all'].forEach(k => { $('#' + k).onchange = e => { S[k] = e.target.checked; save(); }; });
  let armed = false;
  $('#reset').onclick = e => {
    if (!armed) { armed = true; e.target.textContent = 'Bấm lần nữa để xóa'; setTimeout(() => { armed = false; if (e.target.isConnected) e.target.textContent = 'Xóa'; }, 4000); return; }
    const keep = { goal: S.goal, py: S.py, sfx: S.sfx, slow: S.slow };
    S = Object.assign({ xp: 0, days: {}, done: {}, rev: {}, hearts: 5, hAt: 0, typ: false, all: false, w: {}, wrote: 0 }, keep); save(); stats(); location.hash = 'home';
  };
}

/* ---------- định tuyến ---------- */
function route() {
  const h = (location.hash || '#home').slice(1);
  stopNghe();
  if (R && !/^lesson-|^review-|^practice-go/.test(h)) { R = null; endRunUI(); }
  document.body.classList.remove('inrun');
  stats();
  window.scrollTo(0, 0);
  let m;
  if ((m = h.match(/^lesson-(\d+)$/)) && LS[+m[1]]) {
    const L = LS[+m[1]];
    if (!unlocked(L)) { location.hash = 'home'; return; }
    if (S.hearts <= 0) return outOfHearts();
    return startRun('lesson', buildLesson(L), L);
  }
  if ((m = h.match(/^review-(\d+)$/)) && U[+m[1]]) {
    if (!(S.all || unitDone(+m[1]))) { location.hash = 'home'; return; }
    if (S.hearts <= 0) return outOfHearts();
    return startRun('review', buildReview(+m[1]), +m[1]);
  }
  if (h === 'practice-go') return goPractice();
  if (h === 'practice') return viewPractice();
  if (h === 'nghe') return viewNghe();
  if (h === 'viet') return viewViet();
  if (h === 'sotay') return viewSoTay();
  if (h === 'toi') return viewToi();
  return viewHome();
}
window.addEventListener('hashchange', route);
document.addEventListener('keydown', e => {
  if (!R || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (/^[1-9]$/.test(e.key)) { const b = document.querySelector(`.choice[data-i="${+e.key - 1}"]`); if (b) b.click(); }
  else if (e.key === 'Enter') { const g = $('#go'); if (g && !g.disabled) { e.preventDefault(); g.click(); } }
});
if (window.DHG_TEST) window.DHG_TEST.get = () => ({ S, R, W });
$('#logo').innerHTML = pig('happy');
setInterval(() => { if (!R) stats(); }, 60000);
route();
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|anthropic/.test(location.hostname)) {
  try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
}
}
