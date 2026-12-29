// Phần tính toán, không đụng tới giao diện. Chạy được cả trong trình duyệt và node.
const DAU = 'jp-japan-rail_';
export const maGa = id => (id || '').startsWith(DAU) ? id.slice(DAU.length) : id || '';
export const chuan = s => (s || '').normalize('NFKC').replace(/[(（].*?[)）]/g, '').replace(/ヶ/g, 'ケ').replace(/駅$/, '').replace(/[\s・]/g, '');
export const met = (a, b) => Math.hypot((a.lat - b.lat) * 111000, (a.lon - b.lon) * 91500);
export const tenGon = s => (s || '').normalize('NFKC').replace(/[(（].*?[)）]/g, '').trim();

const HANG = { 'Osaka Metro': ['Osaka Metro'], JR: ['JR'], '阪急電鉄': ['Hankyu'], '阪神電気鉄道': ['Hanshin'], '京阪電気鉄道': ['Keihan'], '近畿日本鉄道': ['Kintetsu'], '南海電気鉄道': ['Nankai'], '大阪モノレール': ['Osaka Monorail'], '阪堺電気軌道': ['Hankai'], '水間鉄道': ['Mizuma'], '能勢電鉄': ['Nose'], '山陽電気鉄道': ['Sanyo'], '北大阪急行電鉄': ['Kita-Osaka Kyuko'] };
const TAU_VE = /(特急|はるか|くろしお|サンダーバード|らくラク|こうのとり|きのさき|はしだて|まいづる|はまかぜ|スーパーはくと|ラピート|サザン|こうや|りんかん|泉北ライナー|ひのとり|しまかぜ|アーバン|プレミアムカー|ライナー|びわこエクスプレス)/;
const TAU_NHANH = /(新快速|[^\sＱA-Z()]{0,4}快速|快速急行|区間急行|準急行?|急行)/;

export function taoKho(raw) {
  const line = {}, theoGa = {};
  for (const l of raw.line) { line[l.id] = l; l.ten = new Set(l.ga.map(g => chuan(raw.ga[g]?.[0]))); l.vt = new Map(l.ga.map((g, i) => [g, i])); for (const g of l.ga) (theoGa[g] ||= []).push(l); }
  const la = {}; for (const g of Object.values(raw.ga)) if (g[1]) la[chuan(g[0])] ||= g[1];
  return { ...raw, line, theoGa, la };
}
export function ga(kho, id, tenGoc) {
  const g = kho.ga[maGa(id)];
  return g ? { id: maGa(id), ja: tenGon(g[0]), la: g[1], lat: g[2], lon: g[3] } : { id: maGa(id), ja: tenGon(tenGoc), la: '' };
}
// chiều đi trên line: 1 là xuôi danh sách, -1 là ngược, 0 là không biết
export function chieu(l, a, b) {
  if (!l.vt.has(a) || !l.vt.has(b) || a === b) return 0;
  const n = l.ga.length; let d = l.vt.get(b) - l.vt.get(a);
  if (l.vong) { d = (d + n) % n; return d <= n / 2 ? 1 : -1; }
  return d > 0 ? 1 : -1;
}
// số ga bị bỏ qua giữa hai ga dừng liền nhau
function boQua(l, a, b, c) {
  const n = l.ga.length; let d = (l.vt.get(b) - l.vt.get(a)) * c;
  if (l.vong) d = (d + n) % n;
  return Math.max(0, d - 1);
}
// Chia danh sách ga của một con tàu thành các đoạn, mỗi đoạn nằm trọn trên một line
export function chiaLine(kho, ids, hangTau, huong) {
  const doan = []; let i = 0;
  while (i < ids.length - 1) {
    let tot = null;
    for (const l of kho.theoGa[ids[i]] || []) {
      const c = chieu(l, ids[i], ids[i + 1]);
      if (!c) continue;
      let j = i + 1;
      while (j + 1 < ids.length && chieu(l, ids[j], ids[j + 1]) === c) j++;
      const diem = (j - i) * 10 + ((HANG[hangTau] || []).includes(l.hang) ? 5 : 0) + (huong && l.ten.has(chuan(huong)) ? 3 : 0);
      if (!tot || diem > tot.diem) tot = { l, c, tu: i, den: j, diem };
    }
    if (!tot) { doan.push({ l: null, c: 0, tu: i, den: i + 1 }); i++; continue; }
    doan.push(tot); i = tot.den;
  }
  // gộp các đoạn không rõ line nằm cạnh nhau
  return doan.reduce((r, d) => { const p = r[r.length - 1]; if (p && !p.l && !d.l) p.den = d.den; else r.push(d); return r; }, []);
}
export function kieuTau(kho, ids, ten, hangTau, loai) {
  const n = (ten || '').normalize('NFKC'), coTen = /[^\d\s]/.test(n) ? n : '';
  if (loai === 101) return { k: 't', ten: ('新幹線 ' + coTen).trim(), sk: true };
  // 特急 của các hãng này đi bằng vé thường, trừ tàu ライナー
  const mien = /阪急|阪神|京阪|山陽|能勢/.test(hangTau || '') && !/ライナー/.test(coTen);
  if (mien && (loai === 102 || loai === 103 || /特急/.test(coTen))) return { k: 'n', ten: (coTen.match(/[^\s\d()A-Z]{0,4}特急/) || ['特急'])[0] };
  if (loai === 102 || loai === 103) return { k: 't', ten: coTen || '特急' };
  if (TAU_VE.test(coTen)) return { k: 't', ten: coTen.replace(/\s+/g, ' ') };
  let bo = 0;
  for (const d of chiaLine(kho, ids, hangTau)) if (d.l) for (let i = d.tu; i < d.den; i++) bo += boQua(d.l, ids[i], ids[i + 1], d.c);
  const m = coTen.match(TAU_NHANH);
  if (m) return { k: 'n', ten: m[0].replace(/^[A-Z]/, '') };
  return bo ? { k: 'n', ten: '' } : { k: 'd', ten: '' };
}
// JR đổi sân theo từng chuyến: tàu nhanh không chia nhỏ được nên trả mọi sân của chiều đó, tàu đặc biệt chỉ trả khi có nguồn ghi riêng
export function chonSan(o, kieu, batDau, hang) {
  if (!o) return [];
  if (hang === 'JR' && !(o.tay && o[kieu])) { const r = kieu === 't' ? o.t || [] : (o['*'] || []).filter(x => !(o.t || []).includes(x) || ['d', 'n', 'x', 's'].some(k => o[k]?.includes(x))); return r.length > 3 ? [] : r; }
  let r = batDau && (o['s' + kieu] || o.s) || o[kieu] || o.x || (o.d || o.n || o.t ? [] : o['*']) || [];
  if (!batDau && o.s) { const k = r.filter(x => !o.s.includes(x)); if (k.length) r = k; }
  return r.length > 3 ? [] : r;
}
export const chuSan = r => r.length ? 'Sân ' + (r.length > 1 ? r.slice(0, -1).join(', ') + ' hoặc ' + r[r.length - 1] : r[0]) : '';

// Hai hãng dùng chung cổng ở các ga tàu chạy thẳng qua nhau
const CHUNG_CONG = ['天神橋筋六丁目', '江坂', '大阪難波', '竹田', '新開地', '高速神戸', '西代'];
const ms = t => Date.parse(t);
export function docChang(kho, leg) {
  const tu = ms(leg.startTime), den = ms(leg.endTime);
  if (leg.mode === 'WALK' || leg.mode === 'FOOT') return { loai: 'bo', tu, den, m: Math.round(leg.distance || 0), hinh: leg.legGeometry, a: leg.from, b: leg.to };
  const p = [leg.from, ...(leg.intermediateStops || []), leg.to];
  const dung = p.map(x => ({ lat: x.lat, lon: x.lon, ...ga(kho, x.stopId, x.name), toi: ms(x.arrival || x.departure), di: ms(x.departure || x.arrival) }));
  const ids = dung.map(x => x.id), doan = chiaLine(kho, ids, leg.agencyName, leg.headsign), d0 = doan[0], l = d0.l;
  const kieu = kieuTau(kho, ids, leg.displayName, leg.agencyName, leg.routeType);
  if (kieu.sk) return { loai: 'tau', tu, den, dung, doan: [{ l: null, c: 0, tu: 0, den: ids.length - 1 }], line: null, chieu: 0, kieu, hang: 'JR', huong: tenGon(leg.headsign), san: [], sanNguoc: [], bienNguoc: '', bien: '', sanToi: [], tripId: leg.tripId, stopId: leg.from.stopId, hinh: leg.legGeometry, mau: '#0072bc' };
  const batDau = maGa(leg.tripFrom?.stopId) === ids[0], khoa = l && `${ids[0]}|${l.id}|${d0.c}`;
  const cuoi = doan[doan.length - 1], kc = cuoi.l && `${ids[ids.length - 1]}|${cuoi.l.id}|${cuoi.c}`;
  const jt = l?.hang === 'JR' && kieu.k === 't', san = !l ? [] : /ラピート|rapi/i.test(kieu.ten) && dung[0].ja === '難波' ? [9]
    : jt && ids[0] === '2796' && /はるか|くろしお/.test(kieu.ten) && ids.includes('2993') ? [21] : chonSan(kho.san[khoa], kieu.k, batDau, l.hang);
  return {
    loai: 'tau', batDau, tu, den, dung, doan, line: l, chieu: d0.c, kieu, hang: l?.hang || leg.agencyName || '', huong: tenGon(leg.headsign), cuoiId: maGa(leg.tripTo?.stopId),
    san, sanNguoc: l && !jt ? chonSan(kho.san[`${ids[0]}|${l.id}|${-d0.c}`], l.hang === 'JR' ? 'n' : 'd', false, l.hang) : [],
    bienNguoc: l && kho.bien[`${ids[0]}|${l.id}|${-d0.c}`] || '', bien: l && !jt && kho.bien[khoa] || '',
    sanToi: kc ? chonSan(kho.san[kc], kieu.k, false, cuoi.l.hang) : [], tripId: leg.tripId, stopId: leg.from.stopId, hinh: leg.legGeometry, mau: l?.mau || (leg.routeColor ? '#' + leg.routeColor : '#5f6368'),
  };
}
export function docChuyen(kho, it) {
  const ch = []; for (const g of it.legs) {
    const x = docChang(kho, g);
    if (x.loai === 'tau' && g.interlineWithPreviousLeg && ch.length && ch[ch.length - 1].loai === 'tau') x.ngoiYen = true;
    ch.push(x);
  }
  // thêm thông tin đổi tàu vào đoạn đi bộ giữa hai tàu; hai tàu liền nhau không có đoạn đi bộ thì chèn vào
  const r = [];
  ch.forEach((x, i) => {
    const t = ch[i - 1], s = ch[i + 1];
    if (x.loai === 'tau' && t?.loai === 'tau' && !x.ngoiYen) r.push(doiTau({ loai: 'bo', tu: t.den, den: t.den, m: 0 }, t, x));
    r.push(x.loai === 'bo' && t?.loai === 'tau' && s?.loai === 'tau' ? doiTau(x, t, s) : x);
  });
  return { chang: r, tu: ms(it.startTime), den: ms(it.endTime), doi: r.filter(x => x.doi).length };
}
function doiTau(x, a, b) {
  const g1 = a.dung[a.dung.length - 1], g2 = b.dung[0];
  const h1 = a.doan[a.doan.length - 1].l?.hang || a.hang, h2 = b.hang;
  const cungGa = chuan(g1.ja) === chuan(g2.ja) && met(g1, g2) < 450, chung = CHUNG_CONG.includes(chuan(g1.ja)) && cungGa;
  const noi = cungGa && ['鶴橋JR,Kintetsu', '新今宮JR,Nankai'].includes(chuan(g1.ja) + [h1, h2].sort().join());
  const tram = h1 === 'Hankai' || h2 === 'Hankai';
  const kieu = tram ? 'tram' : noi ? 'noi' : (h1 !== h2 && !chung) || !cungGa ? 'racong' : 'trong';
  return { ...x, doi: { h1, h2, ga1: g1, ga2: g2, phut: Math.round((b.tu - a.den) / 60000), kieu: a.kieu?.sk !== b.kieu?.sk && kieu === 'trong' ? 'sk' : kieu, khacGa: !cungGa, bien: kieu === 'trong' && b.line ? b.line.ja : bienLine(b) } };
}
// Nguồn đôi khi tính đi bộ quá nhanh vì ghi sai vị trí ga. Trên 110 m mỗi phút theo đường chim bay thì bỏ chuyến đó.
export function diKip(c, a, b) {
  const d1 = c.chang[0], d2 = c.chang[c.chang.length - 1];
  if (d1.loai === 'tau' && met(d1.dung[0], a) > 550 || d2.loai === 'tau' && met(d2.dung[d2.dung.length - 1], b) > 550) return false;
  return c.chang.every((x, i) => {
    if (x.loai !== 'bo') return true;
    const t = c.chang[i - 1], s = c.chang[i + 1], p = t ? t.dung[t.dung.length - 1] : a, q = s ? s.dung[0] : b;
    const d = met(p, q), ph = ((t && s ? s.tu - t.den : x.den - x.tu) || 1) / 60000;
    return d < 450 || d / ph < 110;
  });
}
// tên loại tàu như trên bảng ở ga
export const tenLoai = (k, hang, line) => k.ten || (/Metro|Monorail|Hankai|Kita-Osaka/.test(hang) ? (k.k === 'd' ? '' : 'Tàu nhanh') : k.k === 'd' ? (line?.id === 'NKK' ? '各停' : '普通') : hang === 'JR' ? '快速' : 'Tàu nhanh');
// Chặng ngắn chỉ thấy vài ga nên có thể tưởng tàu nhanh là tàu dừng mọi ga. Bảng giờ có đủ ga, lấy theo bảng.
export function theoBang(kho, x, bang) {
  const r = bang.find(q => q.id === x.tripId); if (!r || !x.line) return false;
  const doi = r.kieu.k !== x.kieu.k || r.kieu.ten !== x.kieu.ten;
  if (doi) { x.kieu = r.kieu; if (r.kieu.k !== 't') x.san = chonSan(kho.san[`${x.dung[0].id}|${x.line.id}|${x.chieu}`], r.kieu.k, x.batDau, x.line.hang); }
  return doi;
}
export const bienLine = b => b.kieu?.sk ? '新幹線' : !b.line ? b.huong : b.line.hang === 'JR' ? 'JR線' : { Hankyu: '阪急線', Hanshin: '阪神線', Keihan: '京阪線', Kintetsu: '近鉄線', Nankai: '南海線' }[b.line.hang] || b.line.ja;

// Tàu đi Kansai / Wakayama nối chung tới Hineno rồi tách. Trả về nhóm toa cần lên.
export function tachDoi(c, bang) {
  if (c.loai !== 'tau' || c.hang !== 'JR' || c.kieu.k === 't') return null;
  const i = c.dung.findIndex(x => x.ja === '日根野');
  if (i < 1 || i === c.dung.length - 1) return null;
  const sb = c.huong === '関西空港', wk = !sb;
  const anh = bang.find(t => t.di === c.dung[0].di && t.id !== c.tripId && (sb ? t.huong !== '関西空港' && t.ids.includes(c.dung[i].id) : t.huong === '関西空港') && !t.ve);
  return anh ? { ga: c.dung[i], toi: c.huong, toa: sb ? [1, 4] : [5, 8], sai: sb ? [5, 8] : [1, 4], kia: anh.huong } : null;
}
export function docBang(kho, d) {
  return (d.stopTimes || []).filter(x => !x.cancelled && x.place?.departure).map(x => {
    const tu = maGa(x.place.stopId), ids = [tu, ...(x.nextStops || []).map(p => maGa(p.stopId))];
    const k = kieuTau(kho, ids, x.displayName, x.agencyName, x.routeType), d0 = ids.length > 1 && !k.sk ? chiaLine(kho, ids, x.agencyName, x.headsign)[0] : null;
    return { di: ms(x.place.departure), id: x.tripId, ids, huong: tenGon(x.headsign), kieu: k, ve: k.k === 't', line: d0?.l || null, c: d0?.c || 0 };
  }).sort((a, b) => a.di - b.di);
}
// Các tàu cùng line cùng chiều với chặng đang xem, kèm tàu có dừng ở ga cần xuống hay không
export function tauCungChieu(c, bang) {
  const dich = c.dung[c.dung.length - 1].id, moc = new Set();
  return bang.filter(t => !!t.kieu.sk === !!c.kieu.sk).filter(t => (c.line ? t.line?.id === c.line.id && t.c === c.chieu : t.huong === c.huong) || t.ids.includes(dich))
    .map(t => { const k = t.ids.indexOf(dich), xa = k > 0 && !!c.line?.vong && t.line?.id === c.line.id && t.c === -c.chieu && k > c.dung.length + 3; return { ...t, dung: k > 0 && !xa, xa }; })
    .filter(t => { const k = [t.di, t.huong, t.dung].join(); if (moc.has(k)) return false; moc.add(k); return true; });
}
export function cuaGan(kho, gaXuong, noiDen, hang) {
  if (!/Metro|Subway/.test(hang) || !noiDen) return '';
  const gan = kho.cua.map(c => ({ so: c[0], lat: c[1], lon: c[2] })).filter(c => met(c, gaXuong) < 350);
  if (gan.length < 2) return '';
  gan.sort((a, b) => met(a, noiDen) - met(b, noiDen));
  return met(gaXuong, noiDen) > 120 ? gan[0].so : '';
}
// Giải mã đường vẽ trên bản đồ
export function giaiMa(g) {
  if (!g?.points) return [];
  const f = 10 ** -(g.precision ?? 5), r = []; let i = 0, y = 0, x = 0;
  const so = () => { let b, s = 0, v = 0; do { b = g.points.charCodeAt(i++) - 63; v += (b & 31) * 2 ** s; s += 5; } while (b >= 32); return v % 2 ? -(v + 1) / 2 : v / 2; };
  while (i < g.points.length) { y += so(); x += so(); r.push([x * f, y * f]); }
  return r;
}
// Tìm ga theo chữ Nhật, chữ Latin hoặc cách gọi quen của người Việt
export const boDau = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff]/g, '');
const am = s => boDau(s).replace(/ou|oo|oh(?=[^aeiou]|$)/g, 'o').replace(/uu/g, 'u').replace(/n(?=[bmp])/g, 'm');
const GOI = { 'san bay kansai': '関西空港', 'san bay osaka': '関西空港', 'san bay kix': '関西空港', kix: '関西空港', 'san bay itami': '大阪空港', usj: 'ユニバーサルシティ', universal: 'ユニバーサルシティ', 'lau dai osaka': '大阪城公園', 'thanh osaka': '大阪城公園', 'thuy cung': '大阪港', kaiyukan: '大阪港', shinsekai: '動物園前', tsutenkaku: '恵美須町', dotonbori: 'なんば' };
export const GAN = { '大阪城公園': 'gần lâu đài Osaka', '大阪港': 'gần thuỷ cung Kaiyukan', 'ユニバーサルシティ': 'gần công viên USJ', '関西空港': 'sân bay Kansai', '大阪空港': 'sân bay Itami', '動物園前': 'gần khu Shinsekai', '恵美須町': 'gần tháp Tsutenkaku', 'なんば': 'gần khu Dotonbori' };
export function timGa(kho, q, lay = 6) {
  const a = am(q), ja = chuan(q.trim());
  if (!ja) return [];
  const goi = Object.entries(GOI).filter(([k]) => a.length >= 3 && am(k).startsWith(a)).map(x => x[1]);
  const kq = [], gop = {};
  for (const [id, g] of Object.entries(kho.ga)) {
    const tn = chuan(g[0]), la = am(g[1]).replace(/station$/, ''); let d = 0;
    if (goi.includes(tn)) d = 95; else if (tn === ja) d = 100; else if (a && la === a) d = 98; else if (tn.startsWith(ja)) d = 70; else if (a.length > 1 && la.startsWith(a)) d = 68; else if (ja.length > 1 && tn.includes(ja)) d = 50; else if (a.length > 2 && la.includes(a)) d = 45;
    if (!d) continue;
    const l = kho.theoGa[id] || []; d += Math.min(l.length, 6) * 2;
    const o = gop[tn] = gop[tn] || []; const cu = o.find(x => met(x, { lat: g[2], lon: g[3] }) < 500);
    if (cu) { for (const y of l) if (!cu.line.includes(y)) cu.line.push(y); cu.d = Math.max(cu.d, d); continue; }
    const x = { loai: 'ga', id: DAU + id, ja: tenGon(g[0]), la: g[1], lat: g[2], lon: g[3], line: [...l], d }; o.push(x); kq.push(x);
  }
  return kq.sort((x, y) => y.d - x.d || x.ja.length - y.ja.length).slice(0, lay);
}
