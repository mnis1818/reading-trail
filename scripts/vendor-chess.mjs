// Wraps chess.js (BSD-2-Clause) into a classic script for the app's single global scope: src/js/vendor/chess.js
// defines ChessLib = {Chess, ...}. Rerun after `npm install chess.js@<version>`; the license text stays at the top.
import fs from 'node:fs';
const pkg = JSON.parse(fs.readFileSync('node_modules/chess.js/package.json', 'utf8'));
const lic = fs.readFileSync('node_modules/chess.js/LICENSE', 'utf8').trim();
const code = fs.readFileSync('node_modules/chess.js/dist/cjs/chess.js', 'utf8').replace(/\/\/# sourceMappingURL=.*$/m, '');
fs.writeFileSync('src/js/vendor/chess.js', `/* ---------------- chess.js ${pkg.version} (vendored by scripts/vendor-chess.mjs) ----------------
${lic.split('\n').map(l => '   ' + l).join('\n')}
*/
const ChessLib = (function(){ const exports = {}, module = {exports}; ${code}
return module.exports; })();
`);
console.log('src/js/vendor/chess.js written from chess.js', pkg.version);
