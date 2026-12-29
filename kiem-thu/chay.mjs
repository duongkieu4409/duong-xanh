// node kiem-thu/chay.mjs : kiểm phần tính toán bằng dữ liệu thật đã lưu và chuyến gọi trực tiếp
import fs from 'node:fs'; import assert from 'node:assert/strict'; import * as L from '../js/logic.js';
const kho = L.taoKho(JSON.parse(fs.readFileSync(new URL('../du-lieu/osaka.json', import.meta.url))));
const t = (q, m) => assert.equal(L.timGa(kho, q)[0]?.ja, m, q);
t('tennoji', '天王寺'); t('天王寺', '天王寺'); t('namba', 'なんば'); t('sân bay kansai', '関西空港'); t('Umeda', '梅田'); t('usj', 'ユニバーサルシティ'); t('shin osaka', '新大阪'); t('kyobashi', '京橋');
assert.deepEqual(L.timGa(kho, '   '), []);
const base = 'https://api.transitous.org/api/v1/', H = { headers: { 'User-Agent': 'map-demo/0.1' } };
const gid = q => L.timGa(kho, q)[0].id;
const cap = [['難波', '住吉大社'], ['大阪梅田', '京都河原町'], ['京橋', '生駒'], ['天王寺', '和歌山'], ['千里中央', '本町'], ['西九条', '東花園'], ['新大阪', '堺東'], ['天王寺駅前', '浜寺公園'], ['門真市', '大阪空港'], ['高槻', '甲子園']];
let xau = 0;
const tep = new URL('./mau.json', import.meta.url), luu = fs.existsSync(tep) ? JSON.parse(fs.readFileSync(tep)) : {};
for (const [a, b] of cap) {
  if (luu[a + b]) continue;
  const r = await fetch(base + 'plan?' + new URLSearchParams({ fromPlace: gid(a), toPlace: gid(b), time: '2027-01-06T01:04:00Z', numItineraries: 2, minTransferTime: 6, transitModes: 'REGIONAL_RAIL,SUBWAY,TRAM,SUBURBAN,REGIONAL_FAST_RAIL' }), H);
  if (r.ok) luu[a + b] = await r.json(); else console.log('nguồn trả', r.status, a, b);
  await new Promise(r => setTimeout(r, 1500));
}
fs.writeFileSync(tep, JSON.stringify(luu));
const kq = cap.filter(([a, b]) => luu[a + b]).map(([a, b]) => [a, b, luu[a + b]]);
for (const [a, b, d] of kq) {
  console.log('##', a, b, d.itineraries ? '' : d);
  for (const it of (d.itineraries || []).slice(0, 1)) for (const c of L.docChuyen(kho, it).chang) {
    if (c.loai === 'bo') { console.log('   bộ', c.doi ? JSON.stringify({ ...c.doi, ga1: c.doi.ga1.ja, ga2: c.doi.ga2.ja }) : c.m); continue; }
    if (!c.line) xau++;
    console.log('  ', new Date(c.tu + 324e5).toISOString().slice(11, 16), c.dung[0].ja, '→', c.dung.at(-1).ja, c.doan.map(x => x.l?.ja || '??').join('>'), L.chuSan(c.san) || '-', '|', c.bien || c.huong, '|', c.kieu.k, c.kieu.ten, '| ngược', c.sanNguoc.join());
  }
}
console.log('chặng không rõ line:', xau); assert.equal(xau, 0);
// các chỗ từng sai, chạy lại mỗi khi sửa
{
  const { default: a } = await import('node:assert'), L = await import('../js/logic.js'), fs = await import('node:fs');
  const k = L.taoKho(JSON.parse(fs.readFileSync(new URL('../du-lieu/osaka.json', import.meta.url)))), id = (t, h) => Object.keys(k.ga).find(i => L.tenGon(k.ga[i][0]) === t && (!h || (k.theoGa[i] || []).some(l => l.hang === h)));
  const san = (t, l, c, kieu) => L.chonSan(k.san[`${id(t, 'JR')}|${l}|${c}`], kieu, true, 'JR').join();
  a.equal(san('天王寺', 'JO', 1, 'n'), '11,12'); a.equal(san('天王寺', 'JR', -1, 'n'), '3,4,15'); a.equal(san('天王寺', 'JR', -1, 'd'), '7,8'); a.equal(san('天王寺', 'JR', -1, 't'), '15');
  a.equal(L.chiaLine(k, [id('天王寺', 'JR'), id('新今宮', 'JR')], 'JR', 'JR難波')[0].l.id, 'JQ');
  a.ok(L.met(L.ga(k, id('今里', 'Kintetsu')), L.ga(k, id('今里', 'Osaka Metro'))) > 500);
  a.equal(L.tenLoai({ k: 'd' }, 'JR'), '普通'); a.equal(L.tenLoai({ k: 'd' }, 'Osaka Metro'), '');
  a.equal(L.kieuTau(k, [], '特急', '阪急電鉄', 103).k, 'n'); a.equal(L.kieuTau(k, [], '', '近畿日本鉄道', 103).k, 't'); a.equal(L.kieuTau(k, [], 'のぞみ1号', 'JR', 101).sk, true); a.equal(L.kieuTau(k, [], 'Ａ(新快速)', 'JR').ten, '新快速');
  console.log('các chỗ từng sai: đạt');
}
