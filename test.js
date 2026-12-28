// 解説のルール(README)の欠けを調べる。実行: node test.js
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const js = html.slice(html.indexOf('<script>\n/* ===================== 教材') + 8, html.lastIndexOf('</script>'));
new Function(js); // 構文の確認
const D = new Function(js.slice(0, js.indexOf('const reEsc')) +
  ';return {Q5,SETS,CLUE,AFX,WX,WORDS,DETAIL,DOCJA}')();
const errors = [], seen = {};
function check(id, ex, text, options) {
  if (!ex) errors.push(id + ': 正解の理由がない');
  const d = D.DETAIL[id];
  if (!d || d.length !== options.length || d.some(x => !x)) errors.push(id + ': DETAIL(訳と誤答の理由)がそろっていない');
  if (!D.CLUE[id]) errors.push(id + ': CLUE がない');
  else D.CLUE[id].forEach(c => { if (!text.includes(c[0])) errors.push(id + ': 手がかり「' + c[0] + '」が本文にない'); });
}
D.Q5.forEach(([u, q, o, ex]) => {
  seen[u] = (seen[u] || 0) + 1;
  const id = u + '-' + seen[u];
  check(id, ex, q.replace(/-{5,}/, o[0]), o);
  if (u === 'pos' && !o.every(x => D.AFX[x])) errors.push(id + ': AFX(語尾)がない');
});
D.SETS.forEach(s => {
  const ja = D.DOCJA[s.id];
  if (!ja || ja.length !== s.docs.length || ja.some(x => !x)) errors.push(s.id + ': DOCJA(本文の訳)がそろっていない');
  s.qs.forEach((q, i) => check(s.id + '-' + (i + 1), q.ex, s.docs.map(d => d.t).join('\n'), q.o));
});
D.WORDS.forEach(([w, , ja, ex, exj]) => {
  const x = D.WX[w];
  if (!ja || !ex || !exj) errors.push(w + ': 訳か例文がない');
  if (!x || !x[1]) errors.push(w + ': 仲間の語がない');
  else if (x[0].length !== ex.split(' ').length) errors.push(w + ': 品詞の数が例文の語数と合わない');
});
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('OK');
