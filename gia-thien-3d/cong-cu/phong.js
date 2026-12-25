// Trả phông Google Fonts thật cho trang thử (tải qua curl, có lưu đệm)
const { execFileSync } = require('child_process'), fs = require('fs'), cr = require('crypto'); fs.mkdirSync('/tmp/phong', { recursive: true });
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
module.exports = p => p.route('**/fonts.g*/**', r => { const u = r.request().url(), f = '/tmp/phong/' + cr.createHash('md5').update(u).digest('hex'); if (!fs.existsSync(f)) execFileSync('curl', ['-sSf', '--max-time', '20', '-A', UA, '-o', f, u]); r.fulfill({ body: fs.readFileSync(f), contentType: u.includes('/css2') ? 'text/css' : 'font/woff2', headers: { 'access-control-allow-origin': '*' } }); });
