/* Tạo lại strokes.js từ data.js.
   Cách dùng: npm pack hanzi-writer-data && tar xzf hanzi-writer-data-*.tgz
              node tools/make-strokes.js ./package            */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = process.argv[2] || './package';
global.window = {}; eval(fs.readFileSync(path.join(root, 'data.js'), 'utf8'));
const set = new Set();
for (const u of window.DHG) for (const l of u.L) { for (const w of l.w) for (const c of w[0]) set.add(c); for (const s of l.s) for (const c of s.z) set.add(c); }
const out = {}, miss = [];
for (const c of set) {
  if (/[，。？！、]/.test(c)) continue;
  const f = path.join(src, c + '.json');
  if (!fs.existsSync(f)) { miss.push(c); continue; }
  const d = JSON.parse(fs.readFileSync(f, 'utf8')); out[c] = { strokes: d.strokes, medians: d.medians };
}
fs.writeFileSync(path.join(root, 'strokes.js'), '/* Dữ liệu nét chữ từ hanzi-writer-data (giấy phép Arphic Public License, xem licenses/ARPHICPL.TXT) */\nwindow.HZDATA=' + JSON.stringify(out) + ';\n');
console.log(Object.keys(out).length + ' chữ', miss.length ? 'thiếu: ' + miss.join('') : '');
