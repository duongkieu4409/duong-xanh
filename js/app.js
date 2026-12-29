import * as L from './logic.js';
import * as N from './nguon.js';
import * as M from './ban-do.js';

const $ = s => document.querySelector(s), app = $('#app');
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const gio = t => new Date(t).toLocaleTimeString('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit' });
const ngay = t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Tokyo' });
const phut = ms => { const p = Math.max(0, Math.round(ms / 60000)); return p >= 2880 ? Math.floor(p / 1440) + ' ngày' : p < 60 ? p + ' phút' : Math.floor(p / 60) + ' giờ' + (p % 60 ? ' ' + p % 60 + ' phút' : ''); };
const xa = m => m < 1000 ? Math.max(10, Math.round(m / 10) * 10) + ' m' : (m / 1000).toFixed(1).replace('.', ',') + ' km';
const kho_ = { doc(k, v) { try { return JSON.parse(localStorage.getItem('dx-' + k)) ?? v; } catch { return v; } }, ds(k) { const v = this.doc(k, []), ok = p => p && (p.loai === 'toi' || p.ja && +p.lat && +p.lon); return Array.isArray(v) ? v.filter(r => r && ok(r.tu) && ok(r.den)) : []; }, ghi(k, v) { try { localStorage.setItem('dx-' + k, JSON.stringify(v)); } catch {} } };
const REPO = 'https://github.com/duongkieu4409/duong-xanh';
const TRE = { JR: 'https://trafficinfo.westjr.co.jp/kinki.html', 'Osaka Metro': 'https://subway.osakametro.co.jp/guide/subway_information.php', Hankyu: 'https://www.hankyu.co.jp/railinfo/', Hanshin: 'https://www.hanshin.co.jp/', Keihan: 'https://www.keihan.co.jp/traffic/', Kintetsu: 'https://www.kintetsu.jp/unkou/unkou.html', Nankai: 'https://www.nankai.co.jp/', 'Osaka Monorail': 'https://www.osaka-monorail.co.jp/', Hankai: 'https://www.hankai.co.jp/', 'Kita-Osaka Kyuko': 'https://www.kita-kyu.co.jp/' };
const VUNG = { nam: 34.2, bac: 35.05, tay: 135.1, dong: 135.9 };
const trongVung = p => p.lat > VUNG.nam && p.lat < VUNG.bac && p.lon > VUNG.tay && p.lon < VUNG.dong;

// ---------- hình nhỏ
const sv = (w, p, k = '') => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${k}>${p}</svg>`;
const I = {
  tau: w => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M7 2h10a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3l2 3h-2.4l-2-3H9.4l-2 3H5l2-3a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zm-.8 4v4.5H11V6zM13 6v4.5h4.8V6zM8 13.6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm8 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>`,
  di: w => sv(w, '<circle cx="13" cy="3.5" r="1.6" fill="currentColor"/><path d="M12.5 8 11 15l-3 7M12.500 8 8 10.500V14M11 15l4 2.500 1 4.500M12.500 8l2 3.500 3.500 1.500"/>'),
  x: w => sv(w, '<path d="M5 5l14 14M19 5 5 19"/>'), ok: w => sv(w, '<path d="M4 13l5 5L20 6"/>'), xuong: w => sv(w, '<path d="M5 9l7 7 7-7"/>'), lui: w => sv(w, '<path d="M15 4l-8 8 8 8"/>'),
  tim: w => sv(w, '<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500 21 21"/>'), dao: w => sv(w, '<path d="M8 4v16M8 4 4.500 7.500M8 4l3.500 3.500M16 20V4M16 20l-3.500-3.500M16 20l3.500-3.500"/>'),
  toi: w => sv(w, '<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>'), sao: w => sv(w, '<path d="M6 3h12v18l-6-4.500L6 21z"/>'), gio: w => sv(w, '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>'),
  cho: w => sv(w, '<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.300"/>'), bd: w => sv(w, '<path d="M12 3l7 18-7-4-7 4z"/>'), loa: w => sv(w, '<path d="M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7"/>'), cam: w => sv(w, '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>'),
};
const sang = m => { const n = parseInt(m.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 150; };
const nhan = (l, gon) => l ? `<span class="ln ${sang(l.mau) ? 'den' : ''}" style="--m:${l.mau}"><i>${e(l.ky)}</i>${gon ? '' : `<b>${e(l.en)}</b>`}</span>` : '';
const nhanTau = (c, gon) => c.line ? nhan(c.line, gon) : `<span class="ln" style="--m:#5f6368"><b>${e(c.hang || 'Tàu')}</b></span>`;
const tenGa = g => `${e(g.ja)}${g.la ? ' ' + e(g.la) : ''}`;
const la1 = s => String(s || '').split('・').map(x => kho.la[L.chuan(x)] || '').filter(Boolean).join(', ');
const coLa = s => e(s) + (la1(s) ? ' ' + e(la1(s)) : '');
const san = r => r.length ? `<span class="san">${L.chuSan(r)}</span>` : '';

let kho, S = { tu: { loai: 'toi' }, den: null, luc: 'bay', t: null, kq: null, chon: null }, di = null, dungTim = null, thoi = null, theoDoi = null;
const chuNoi = p => !p ? '' : p.loai === 'toi' ? 'Vị trí của bạn' : p.la ? `${p.ja} ${p.la}` : p.ja;
function bao(s) { const b = $('#bao'); b.textContent = s; b.classList.add('co'); clearTimeout(bao.h); bao.h = setTimeout(() => b.classList.remove('co'), 4200); }

// ---------- vị trí
const layViTri = () => new Promise((ok, hong) => {
  if (!navigator.geolocation) return hong(new Error('Máy này không cho lấy vị trí. Hãy chọn ga đi.'));
  navigator.geolocation.getCurrentPosition(p => ok({ lat: p.coords.latitude, lon: p.coords.longitude }), x => hong(new Error(x.code === 1 ? 'Bạn chưa cho phép lấy vị trí. Hãy chọn ga đi, hoặc bật quyền vị trí cho trang này.' : 'Chưa lấy được vị trí. Hãy chọn ga đi.')), { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
});

// ---------- địa chỉ trang, để nút quay lại của máy hoạt động đúng
const goiNoi = p => p?.loai === 'toi' ? 'toi' : p ? [p.loai, p.id || '', p.lat, p.lon, p.ja, p.la || ''].join('~') : '';
const moNoi = s => { if (!s) return null; if (s === 'toi') return { loai: 'toi' }; const [loai, id, lat, lon, ja, la] = s.split('~'); if (!(+lat && +lon && ja)) return null; const g = loai === 'ga' && L.timGa(kho, ja, 9).find(x => x.id === id); return g || { loai: 'cho', id, lat: +lat, lon: +lon, ja, la }; };
const thamSo = o => '#' + new URLSearchParams(o);
const sang_ = (h, thay) => { if (location.hash === h || (!location.hash && h === '#')) return dieu(); history[thay ? 'replaceState' : 'pushState'](null, '', h); dieu(); };
const hashKq = (m = 'kq', i) => thamSo({ m, ...(i >= 0 ? { i } : {}), tu: goiNoi(S.tu), den: goiNoi(S.den), luc: S.luc, ...(S.luc !== 'bay' ? { t: S.t } : {}) });
let sauDong = null;
addEventListener('popstate', () => { const l = $('.phu-kin'); if (!l) return dieu(); l.dung?.(); l.remove(); const f = sauDong; sauDong = null; f?.(); });
function dieu() {
  dongHop(); clearInterval(thoi);
  const h = new URLSearchParams(location.hash.slice(1)), m = h.get('m');
  if (m === 'di' && di) return manDi();
  if (m === 'ct' && S.kq && S.kq.ds[+h.get('i')]) { S.chon = S.kq.ds[+h.get('i')]; return manChiTiet(); }
  if (m === 'kq' || m === 'ct' || m === 'di') {
    const tu = moNoi(h.get('tu')), den = moNoi(h.get('den'));
    if (tu && den) { const t = Date.parse(h.get('t')); S.tu = tu; S.den = den; S.luc = ['di', 'den'].includes(h.get('luc')) && t ? h.get('luc') : 'bay'; S.t = S.luc === 'bay' ? null : h.get('t'); if (m !== 'kq') history.replaceState(null, '', hashKq()); return manKq(); }
  }
  manNha();
}

// ---------- bảng kéo
function bang(cls, trong, nua) {
  app.innerHTML = `<section class="to ${cls}">${`<div class="tay" data-tay></div>`}${trong}</section>`;
  const to = $('.to'), tay = $('[data-tay]'), cao = () => innerHeight * .52;
  let thap = !!nua; const dat = () => to.style.setProperty('--top', (thap ? cao() : 52) + 'px'); dat();
  let y0 = null, dem = 0;
  tay.onpointerdown = v => { y0 = v.clientY; dem = to.getBoundingClientRect().top; tay.setPointerCapture(v.pointerId); to.classList.add('keo'); };
  tay.onpointermove = v => { if (y0 !== null) to.style.setProperty('--top', Math.min(innerHeight - 150, Math.max(52, dem + v.clientY - y0)) + 'px'); };
  tay.onpointerup = tay.onpointercancel = v => { if (y0 === null) return; const d = v.clientY - y0; y0 = null; to.classList.remove('keo'); if (Math.abs(d) < 6) thap = !thap; else if (Math.abs(d) > 40) thap = d > 0; dat(); };
}

// ---------- màn đầu
function manNha() {
  S.kq = null; const luu = kho_.ds('luu'), gan = kho_.ds('gan');
  const dong = (r, i, k) => `<div class="hd"><button class="dong" data-duong="${k}${i}">${k === 'l' ? I.sao(20) : I.gio(20)}<span>${e(chuNoi(r.den))}<small>từ ${e(chuNoi(r.tu))}</small></span></button><button class="xoa" data-xoa="${k}${i}" aria-label="Xoá ${e(chuNoi(r.den))}">${I.x(15)}</button></div>`;
  bang('nha', `<div class="cuon">${di && !di.thu ? `<button class="nut c" data-tiep style="margin-bottom:6px">${I.bd(15)}Đang đi ${e(chuNoi(di.den))}, mở lại</button>` : ''}
    ${luu.length ? '<div class="muc">Đã lưu</div>' + luu.map((r, i) => dong(r, i, 'l')).join('') : ''}${gan.length ? '<div class="muc">Tìm gần đây</div>' + gan.map((r, i) => dong(r, i, 'g')).join('') : ''}
    ${!luu.length && !gan.length ? `<div class="muc">Thử một chuyến</div>${VD().map((r, i) => `<button class="dong" data-vd="${i}">${I.tau(20)}<span>${e(chuNoi(r.den))}<small>từ ${e(chuNoi(r.tu))}</small></span></button>`).join('')}` : ''}
    <p class="p" style="padding-top:14px">Web tìm tàu ở vùng Osaka, Kobe, Kyoto, Nara và Wakayama. Giờ theo lịch, không có tin tàu trễ. <button data-gt style="color:var(--xl);min-height:32px">Nguồn dữ liệu</button></p></div><button class="tron" data-toi aria-label="Vị trí của tôi">${I.toi(21)}</button>`, true);
  app.insertAdjacentHTML('beforeend', `<button class="o-tim" data-tim="den">${I.tim(20)}Bạn muốn đi đâu?</button>`);
  M.ve([], false);
}
const VD = () => [['新大阪', 'なんば'], ['梅田', '関西空港'], ['京橋', 'ユニバーサルシティ']].map(([a, b]) => ({ tu: L.timGa(kho, a)[0], den: L.timGa(kho, b)[0] }));

// ---------- tìm nơi
function manTim(o, xong) {
  const cu = document.activeElement, lop = document.createElement('div'); lop.className = 'phu-kin';
  lop.innerHTML = `<div class="o-nhap"><button class="lui" aria-label="Quay lại">${I.lui(22)}</button><input type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="80" aria-label="${o === 'tu' ? 'Đi từ đâu' : 'Đến đâu'}" placeholder="${o === 'tu' ? 'Đi từ ga, địa chỉ nào?' : 'Đến ga, địa chỉ nào?'}"></div><div class="cuon" role="list"></div>`;
  document.body.append(lop); const nhap = lop.querySelector('input'), cho = lop.querySelector('.cuon'); let ds = [], h, dung;
  lop.dung = () => { dung?.abort(); clearTimeout(h); }; history.pushState(null, '', location.href);
  const dong = f => { sauDong = f || (() => cu?.isConnected && cu.focus()); history.back(); };
  const ve = (them = '') => { cho.innerHTML = (o === 'tu' && !nhap.value.trim() ? `<button class="dong" data-t>${I.toi(20)}<span>Vị trí của bạn</span></button>` : '') + ds.map((p, i) => `<button class="dong" data-i="${i}">${p.loai === 'ga' ? I.tau(20) : I.cho(20)}<span>${p.loai === 'ga' ? tenGa(p) : e(p.ja)}${p.loai === 'ga' ? `<span class="tuyen" style="margin-top:4px">${p.line.filter((l, k, v) => v.findIndex(q => q.ky === l.ky && q.mau === l.mau) === k).slice(0, 7).map(l => nhan(l, true)).join('')}</span><small>${e([L.GAN[L.chuan(p.ja)], [...new Set(p.line.map(l => l.hang))].slice(0, 3).join(', ')].filter(Boolean).join(', '))}</small>` : `<small>${e(p.ghi || '')}</small>`}</span></button>`).join('') + them; };
  const ganDay = () => { const v = [], d = new Set(); for (const r of [...kho_.ds('luu'), ...kho_.ds('gan')]) for (const p of [r.den, r.tu]) if (p && p.loai !== 'toi' && !d.has(p.ja)) { d.add(p.ja); v.push(p.loai === 'ga' ? L.timGa(kho, p.ja, 9).find(x => x.id === p.id) || { ...p, line: [] } : p); } return v.slice(0, 6); };
  ds = ganDay(); ve();
  const chay = async () => {
    const q = nhap.value.trim(); dung?.abort(); if (!q) { ds = ganDay(); return ve(); }
    const ga = L.timGa(kho, q); ds = ga; ve(q.length > 1 ? '<p class="trong">Đang tìm địa điểm...</p>' : ''); if (q.length < 2) return;
    dung = new AbortController(); const d = dung;
    try {
      const r = await N.timNoi(q, d.signal); if (d.signal.aborted || nhap.value.trim() !== q) return;
      const noi = r.filter(x => x.type !== 'STOP' && trongVung(x)).slice(0, 6).map(x => ({ loai: 'cho', id: '', lat: x.lat, lon: x.lon, ja: x.name + (x.type === 'ADDRESS' && x.houseNumber ? ' ' + x.houseNumber : ''), ghi: (x.areas || []).filter(a => a.adminLevel >= 4).sort((a, b) => a.adminLevel - b.adminLevel).map(a => a.name).join(' ') }));
      ds = [...ga, ...noi.filter((x, i) => !ga.some(g => L.met(g, x) < 200 && L.chuan(g.ja) === L.chuan(x.ja)) && noi.findIndex(y => y.ja === x.ja && L.met(x, y) < 300) === i)];
      ve(ds.length ? '' : `<p class="trong">Không thấy "<b>${e(q)}</b>" ở vùng Osaka.<br>Thử viết tên ga bằng chữ Latin như Tennoji, hoặc chép tên tiếng Nhật vào đây.</p>`);
    } catch (x) { if (x.ma !== 'huy') ve(`<p class="trong">${ga.length ? 'Chỉ tìm được ga, chưa tìm được địa điểm. ' : ''}${e(x.message)}</p>`); }
  };
  nhap.oninput = () => { clearTimeout(h); dung?.abort(); const ga = nhap.value.trim() ? L.timGa(kho, nhap.value) : ganDay(); ds = ga; ve(); h = setTimeout(chay, 450); };
  nhap.onkeydown = v => { if (v.key === 'Escape') dong(); if (v.key === 'Enter' && ds[0]) { v.preventDefault(); const p = ds[0]; dong(() => xong(p)); } };
  lop.onclick = v => { if (v.target.closest('.lui')) return dong(); if (v.target.closest('[data-t]')) return dong(() => xong({ loai: 'toi' })); const b = v.target.closest('[data-i]'); if (b) { const p = ds[+b.dataset.i]; dong(() => xong(p)); } };
  nhap.focus();
}
const chonNoi = o => manTim(o, p => { const kia = o === 'tu' ? 'den' : 'tu'; if (S[kia]?.loai === 'toi' && p.loai === 'toi') return bao('Nơi đi và nơi đến đang giống nhau.'); S[o] = p; if (S.tu && S.den) sang_(hashKq(), location.hash.includes('m=kq')); else manNha(); });

// ---------- kết quả
const dongNoi = () => `<div class="o"><span class="cs"></span><button class="truong" data-tim="tu" aria-label="Đi từ ${e(chuNoi(S.tu))}">${e(chuNoi(S.tu))}</button><button class="dao" data-dao aria-label="Đổi chiều đi">${I.dao(20)}</button><span class="cs d2"></span><button class="truong" data-tim="den" aria-label="Đến ${e(chuNoi(S.den))}">${e(chuNoi(S.den))}</button></div>`;
const gioNhap = t => { const d = new Date(t + 324e5).toISOString(); return d.slice(0, 16); };
function manKq() {
  const l = S.luc;
  bang('kq', `${dongNoi()}<div class="gio"><select data-luc aria-label="Lúc nào"><option value="bay" ${l === 'bay' ? 'selected' : ''}>Đi ngay</option><option value="di" ${l === 'di' ? 'selected' : ''}>Đi lúc</option><option value="den" ${l === 'den' ? 'selected' : ''}>Đến trước</option></select>${l !== 'bay' ? `<input type="datetime-local" data-t aria-label="Ngày giờ, giờ Nhật" value="${gioNhap(Date.parse(S.t))}">` : `<button class="nut" data-cuoi>Chuyến cuối hôm nay</button>`}</div><div class="cuon" id="ds"><div class="trong"><div class="quay"></div>Đang tìm chuyến tàu...</div></div>`);
  tim();
}
async function tim(trang) {
  dungTim?.abort(); dungTim = new AbortController(); const d = dungTim, o = $('#ds'); const khoa = hashKq();
  if (!trang && S.kq?.khoa === khoa && Date.now() - S.kq.luc < 12e4) return veKq();
  try {
    let a = S.tu, b = S.den;
    if (a.loai === 'toi' || b.loai === 'toi') { const p = await layViTri(); if (d.signal.aborted) return; if (!trongVung(p)) throw new Error('Bạn đang ở ngoài vùng Osaka. Bấm vào ô "Vị trí của bạn" để chọn ga đi.'); M.viTri(p); if (a.loai === 'toi') a = { ...p, loai: 'cho' }; if (b.loai === 'toi') b = { ...p, loai: 'cho' }; }
    if (L.met(a, b) < 60) throw new Error('Nơi đi và nơi đến đang giống nhau. Hãy đổi một trong hai.');
    const r = await N.timDuong(a, b, { luc: S.luc === 'bay' ? Date.now() : Date.parse(S.t), den: S.luc === 'den', trang }, d.signal);
    if (d.signal.aborted) return;
    const moi = (r.itineraries || []).filter(x => x.legs.some(g => g.mode !== 'WALK')).map(x => { const c = L.docChuyen(kho, x); c.a = a; c.b = b; c.den_ = S.den; c.tu_ = S.tu; return c; }).filter(c => L.diKip(c, a, b) && (S.luc !== 'den' || Date.parse(S.t) < Date.now() || c.tu > Date.now() - 6e4));
    const cu = trang ? S.kq.ds : [], tat = [...cu, ...moi.filter(x => !cu.some(y => y.tu === x.tu && y.den === x.den && y.chang.length === x.chang.length))].sort((x, y) => x.den - y.den || y.tu - x.tu);
    if (S.luc === 'den') tat.sort((x, y) => y.tu - x.tu);
    const bo = (r.direct || [])[0];
    S.kq = { khoa, luc: Date.now(), ds: tat, sau: r.nextPageCursor, truoc: r.previousPageCursor, bo: bo ? bo.duration : S.kq?.bo && trang ? S.kq.bo : null };
    if (!trang && S.tu.loai) { const g = kho_.ds('gan').filter(x => !(x.den.ja === S.den.ja && x.tu.ja === S.tu.ja && x.tu.loai === S.tu.loai)); g.unshift({ tu: gon(S.tu), den: gon(S.den) }); kho_.ghi('gan', g.slice(0, 6)); }
    veKq();
  } catch (x) { if (x.ma === 'sai' && S.t && Math.abs(Date.parse(S.t) - Date.now()) > 25 * 864e5) x = new Error('Chưa có giờ tàu cho ngày này. Hãy chọn một ngày trong tháng tới.'); if (x.ma === 'huy' || d.signal.aborted || !o?.isConnected) return; if (trang) { bao(x.message); return veKq(); } o.innerHTML = `<div class="trong">${e(x.message)}<br><button class="nut" data-lai>Thử lại</button></div>`; }
}
const gon = p => ({ loai: p.loai, id: p.id, lat: p.lat, lon: p.lon, ja: p.ja, la: p.la });
function veKq() {
  const o = $('#ds'); if (!o) return; const k = S.kq;
  if (!k.ds.length) { o.innerHTML = `<div class="trong">${k.bo ? `Đi bộ khoảng <b>${phut(k.bo * 1000)}</b> là tới, không cần tàu.` : 'Không có chuyến tàu nào lúc này. Khuya thì tàu đã nghỉ, thử chọn giờ khác.'}<br><button class="nut" data-sang>Xem tàu sáng hôm sau</button></div>`; return; }
  const t0 = Date.now(), goc = S.t ? Date.parse(S.t) : t0, hg = +gio(goc).slice(0, 2), dem = S.luc !== 'den' && (hg >= 21 || hg < 4) && k.ds.every(c => c.chang.some(quaDem) || +gio(c.tu).slice(0, 2) >= 4 && c.tu - goc > 36e5);
  o.innerHTML = (dem ? `<div class="sai" style="padding-top:4px">${I.x(13)}<span>Đêm nay hết tàu tới nơi. Các chuyến dưới đây tới sáng mai.</span></div>` : '') + (k.bo && k.bo < 2400 ? `<p class="p" style="padding-top:11px">Đi bộ thẳng tới nơi: ${phut(k.bo * 1000)}</p>` : '') + k.ds.map((c, i) => {
    const tau = c.chang.filter(x => x.loai === 'tau'), d = tau[0], ve = tau.some(x => x.kieu.k === 't'), hang = new Set(tau.map(x => x.hang)).size;
    const khac = ngay(c.tu) !== ngay(t0) ? new Date(c.tu).toLocaleDateString('vi-VN', { timeZone: 'Asia/Tokyo', day: 'numeric', month: 'numeric' }) + ', ' : '';
    return `<button class="the" data-chon="${i}"><span class="tren"><span>${khac}${gio(c.tu)} đến ${gio(c.den)}</span><strong>${phut(c.den - c.tu)}</strong></span><span class="tuyen">${huyHieu(c)}</span><span class="tuyen p">${san(d.san)}<span>${gio(d.tu)} từ ${tenGa(d.dung[0])}</span></span>${c.chang.some(x => x.doi?.phut >= 90) ? `<span class="sai">${c.chang.some(quaDem) ? 'Hết tàu giữa đường, phải chờ qua đêm' : 'Phải chờ lâu khi đổi tàu'}</span>` : ''}${ve ? '<span class="sai">Có tàu 特急, phải mua thêm vé</span>' : ''}${hang > 1 ? '<span class="p" style="display:block;margin-top:5px">Có đổi hãng, tính tiền riêng từng hãng</span>' : ''}</button>`;
  }).join('') + `<div style="padding-top:14px"><button class="nut" data-sau="${S.luc === 'den' ? 'truoc' : 'sau'}">${S.luc === 'den' ? 'Xem chuyến sớm hơn' : 'Xem chuyến muộn hơn'}</button></div>`;
  M.ve(k.ds[0].chang);
}
const huyHieu = c => { const r = []; c.chang.forEach(x => { if (x.loai === 'bo') { const p = Math.round((x.den - x.tu) / 60000); if (!x.doi && p > 0) r.push(`<span class="bo">${I.di(12)}${p}</span>`); } else r.push(nhanTau(x)); }); return r.join('<span class="p">›</span>'); };

// ---------- chi tiết một chuyến
const dauTrang = (t, p, c, x) => `<div class="dau"><h1>${I.tau(20)}<span>${t}</span></h1><div class="p">${p}</div><div class="tuyen">${huyHieu(c)}</div>${x}</div>`;
const nutX = n => `<button class="x" ${n} aria-label="Đóng">${I.x(13)}</button>`;
const daLuu = () => kho_.ds('luu').some(r => goiNoi(r.den) === goiNoi(gon(S.den)) && goiNoi(r.tu) === goiNoi(gon(S.tu)));
function manChiTiet() {
  const c = S.chon;
  bang('ct', `${dauTrang(phut(c.den - c.tu), `${ngay(c.tu) !== ngay(Date.now()) ? 'Ngày ' + new Date(c.tu).toLocaleDateString('vi-VN', { timeZone: 'Asia/Tokyo', day: 'numeric', month: 'numeric' }) + '. ' : ''}Đi lúc ${gio(c.tu)}, đến nơi lúc ${gio(c.den)}`, c, nutX('data-ve'))}<div class="cuon">${veChang(c)}${chanTrang(c)}</div><div class="duoi"><button class="nut c" data-batdau>${I.bd(14)}Bắt đầu</button><button class="nut" data-thu>Chạy thử</button><button class="nut" data-luu>${daLuu() ? 'Bỏ lưu' : 'Lưu'}</button></div>`);
  M.ve(c.chang); kiemThem(c);
}
const chanTrang = c => { const h = [...new Set(c.chang.filter(x => x.loai === 'tau').flatMap(x => [x.hang, ...x.doan.map(d => d.l?.hang)]))].filter(x => TRE[x]); return `<p class="p" style="padding:14px 0 0 35px">Tàu có trễ không? Web không biết, xem trang của ${h.map(x => `<a href="${TRE[x]}" target="_blank" rel="noopener">${e(x)}</a>`).join(', ')}.<br>Số sân có thể đổi, nhìn lại bảng ở ga.</p>`; };
const cham = '<span class="toi"></span>', sai = s => `<div class="sai">${I.x(13)}<span>${s}</span></div>`;
const kh = `<span class="kh">${I.tau(14)}</span>`;
const quaDem = x => { const h = +gio(x.tu).slice(0, 2); return x.doi?.phut >= 90 && (h >= 22 || h < 4); };
function veDoi(x) {
  const d = x.doi, bien = `<span class="vv">${e(d.bien)}</span>`, q = r => `<div class="doi">${r.map((s, i) => `<div class="q"><span class="so">${i + 1}</span><span>${s}</span></div>`).join('')}</div>`;
  if (d.phut >= 90) return `<div style="font-weight:500">Chờ ${phut(d.phut * 6e4)} ở ${tenGa(d.ga1)}</div>${sai(quaDem(x) ? 'Hết tàu trong đêm. Ga đóng cửa, phải ra ngoài chờ tới sáng.' : 'Phải chờ lâu, thử xem chuyến khác.')}`;
  const g = d.khacGa ? `Sang ga ${tenGa(d.ga2)}, có ${d.phut} phút` : d.h1 !== d.h2 ? `Đổi sang ${e(d.h2)}, có ${d.phut} phút` : `Đổi tàu, có ${d.phut} phút`;
  const b = d.kieu === 'tram' ? q([d.h1 === 'Hankai' ? 'Xuống xe điện, trả tiền khi xuống' : `Ra cổng ${e(d.h1)}, quẹt thẻ`, `Đi bộ tới ga ${tenGa(d.ga2)}`]) : d.kieu === 'racong' ? q([`Ra cổng ${e(d.h1)}, quẹt thẻ`, `Đi theo biển ${bien}`, d.h1 === d.h2 ? `Vào cổng ở ga ${tenGa(d.ga2)}, quẹt lại thẻ` : `Vào cổng ${e(d.h2)}, quẹt thẻ lần nữa`]) : d.kieu === 'sk' ? q([`Đi theo biển ${bien}`, 'Qua cổng đổi tàu Shinkansen, đưa vé hoặc quẹt thẻ']) : d.kieu === 'noi' ? q([`Qua cổng đổi tàu giữa ${e(d.h1)} và ${e(d.h2)}, quẹt thẻ`, `Đi theo biển ${bien}`]) : q(['Không ra cổng', `Đi theo biển ${bien}, tới sân của tàu sau`]);
  return `<div style="font-weight:500">${g}</div>${b}${d.phut < 7 && d.kieu !== 'trong' ? sai('Đổi gấp, đi nhanh nhé. Lỡ thì chờ chuyến sau.') : ''}`;
}
function veChang(c, tt) {
  // tt: trạng thái khi đang đi { i: chặng, pha: 'bo'|'cho'|'tren', vt: ga vừa qua }
  let s = ''; const n = c.chang.length, tu = tt ? tt.i : 0;
  if (!tu && (!tt || tt.pha === 'bo') && c.chang[0].loai === 'bo') s += `<div class="d cham" style="--t:32px">${cham}<div class="n"><div class="h">${e(chuNoi(c.tu_))}<span class="g">${gio(c.tu)}</span></div></div></div>`;
  for (let i = tu; i < n; i++) {
    const x = c.chang[i], nay = tt && i === tt.i;
    if (x.loai === 'bo') {
      if (x.doi) { s += `<div class="d cham" style="--b:4px">${nay ? cham : ''}<div class="n" ${nay ? '' : 'style="padding-top:0"'}>${veDoi(x)}</div></div>`; continue; }
      const p = Math.round((x.den - x.tu) / 60000), truoc = c.chang[i - 1], sau = c.chang[i + 1];
      const cuaV = sau && L.cuaGan(kho, sau.dung[0], c.a, sau.hang), cuaR = truoc && L.cuaGan(kho, truoc.dung[truoc.dung.length - 1], c.b, truoc.hang);
      if (i === n - 1) s += `<div class="d ${p ? 'cham' : ''} het2" style="--b:6px;--m:none">${nay ? cham : ''}<div class="n k0"><div class="h">${p ? `${I.di(15)}Đi bộ ${p} phút${x.m ? ` (${xa(x.m)})` : ''} tới nơi` : 'Tới nơi'}<span class="g">${gio(x.den)}</span></div>${p > 2 && truoc ? `<div class="mt"><a href="https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=${truoc.dung[truoc.dung.length - 1].lat},${truoc.dung[truoc.dung.length - 1].lon}&destination=${c.b.lat},${c.b.lon}" target="_blank" rel="noopener">Chỉ đường đi bộ bằng Google Maps</a></div>` : ''}${cuaR ? `<div class="p mt">Ra cửa số <span class="san">${e(cuaR)}</span>, gần nơi đến nhất</div>` : ''}</div></div>`;
      else if (p) s += `<div class="d cham" style="--b:4px"><div class="n"><div class="h">${I.di(15)}Đi bộ ${p} phút${x.m ? ` (${xa(x.m)})` : ''}</div>${cuaV && S.tu?.loai !== 'ga' ? `<div class="p mt">Cửa vào gần bạn: số ${e(cuaV)}</div>` : ''}</div></div>`;
      continue;
    }
    s += veTau(c, x, i, nay ? tt : null, !!tt);
  }
  return s;
}
// chọn ga của hãng này nhưng tàu chạy ở ga cùng tên của hãng khác
function gaKhac(c, x, dau) {
  const p = dau ? c.tu_ : c.den_, g = x.dung[dau ? 0 : x.dung.length - 1]; if (p?.loai !== 'ga' || L.maGa(p.id) === g.id) return '';
  if (c.chang[dau ? 0 : c.chang.length - 1] !== x && c.chang[dau ? 1 : c.chang.length - 2] !== x) return '';
  const m = L.met(p, g); return `<div class="p mt">${dau ? 'Lên tàu' : 'Tàu tới'} ở ga ${tenGa(g)} của ${e(x.hang)}${m > 30 ? `, cách ga bạn chọn khoảng ${xa(m)}${dau ? `, đi bộ chừng ${Math.ceil(m * 1.3 / 70) + 1} phút, nhớ tới sớm` : ''}` : ''}. Đi theo biển <span class="vv">${e(dau ? L.bienLine(x) : L.tenGon(p.ja))}</span></div>`;
}
function veTau(c, x, i, tt, dangDi) {
  const m = `--m:${x.mau}`, dau = x.dung[0], cuoi = x.dung[x.dung.length - 1], soGa = x.dung.length - 1, tren = tt?.pha === 'tren'; let s = '';
  const doiTen = {}; x.doan.slice(1).forEach(d => { doiTen[d.tu] = d.l; });
  const gaGiua = (a, b) => x.dung.slice(a, b).map((g, k) => { const j = a + k, day = tren && j === tt.vt; return `<div class="${day ? 'day' : ''}">${day ? cham : ''}<span>${tenGa(g)}${day ? '<span class="p" style="font-weight:400">, bạn ở đây</span>' : ''}${doiTen[j] ? `<span class="p"><br>Tàu đổi tên thành ${nhan(doiTen[j])}, cứ ngồi yên</span>` : ''}</span><span>${gio(g.di)}</span></div>`; }).join('');
  if (tren) {
    s += `<div class="d" style="${m}"><span class="v"></span>${tt.vt === 0 ? cham : ''}<div class="n k0"><div class="h"><span class="ga">${tenGa(dau)}</span>${tt.vt === 0 ? '<span class="p">bạn ở đây</span>' : ''}<span class="g">${gio(dau.di)}</span></div></div></div>`;
    if (soGa > 1) s += `<div class="d" style="${m}"><div class="n" style="padding-top:0"><div class="gas" style="padding-top:0">${gaGiua(1, soGa)}</div></div></div>`;
  } else {
    const dl = x.kieu.k === 'd', sau = c.chang[i + 1];
    s += `<div class="d" style="${m};--t:${x.ngoiYen ? 0 : 18}px">${tt ? cham : kh}<div class="n"><div class="h"><span class="ga">${tenGa(dau)}</span>${x.ngoiYen ? '<span class="san xg">Ngồi yên</span>' : san(x.san)}<span class="g dam">${gio(dau.di)}</span></div>
      <div class="mt">${nhanTau(x)}${L.tenLoai(x.kieu, x.hang, x.line) && (x.bang || x.kieu.k !== 'd') ? ` <span class="l ${x.kieu.k}">${e(L.tenLoai(x.kieu, x.hang, x.line))}</span>` : ''} <span>${x.line?.vong && x.bien && !x.bien.includes(x.huong) ? `đi vòng qua ${coLa(x.bien.split('・')[0])}, ga cuối ${e(x.huong)}` : `đi ${coLa(x.huong)}`}</span></div>
      ${x.ngoiYen ? '<div class="p mt">Tàu đổi tên, không phải xuống</div>' : x.bien ? `<div class="p mt">Biển ghi ${e(x.bien)} 方面${la1(x.bien) ? ` (${e(la1(x.bien))})` : ''}</div>` : ''}${!x.san.length && !x.ngoiYen ? '<div class="p mt">Chưa chắc sân số mấy, xem bảng ở ga</div>' : ''}${x.line?.hang === 'JR' && x.san.length > 1 && !x.ngoiYen ? '<div class="p mt">JR đổi sân theo từng chuyến, nhìn bảng ở ga để biết đúng sân</div>' : ''}
      ${x.kieu.k === 't' ? sai(/サザン/.test(x.kieu.ten) ? 'Toa ghế đặt phải mua thêm vé, toa tự do (自由席) thì không' : x.kieu.sk ? 'Tàu Shinkansen, phải mua vé riêng và đi qua cổng 新幹線' : 'Tàu 特急, phải mua thêm vé 特急券') : ''}${gaKhac(c, x, true)}${dangDi && !x.ngoiYen && x.san.length && x.sanNguoc.length && !x.san.some(k => x.sanNguoc.includes(k)) ? sai(`Đừng ra ${L.chuSan(x.sanNguoc).toLowerCase()}${x.bienNguoc ? `, tàu đi ${e(x.bienNguoc)}` : ', tàu đi chiều ngược lại'}`) : ''}<div data-them="${i}">${x.them || ''}</div></div>
      <div class="n"><button class="mo-ra" data-bang="${i}" aria-expanded="${!!x.moBang}">${I.xuong(14)}Tàu nào dừng, chuyến cuối</button><div data-o="${i}">${x.moBang ? veBang(x) : ''}</div></div>
      <div class="n">${soGa > 1 ? `<button class="mo-ra" data-ga="${i}" aria-expanded="${!!x.moGa}">${I.xuong(14)}Đi ${soGa} ga (${phut(x.den - x.tu)})</button><div class="gas" ${x.moGa ? '' : 'hidden'}>${gaGiua(1, soGa)}</div>` : `<span class="p">Đi 1 ga (${phut(x.den - x.tu)})</span>`}</div></div>`;
  }
  const con = tren ? soGa - tt.vt : 0;
  s += `<div class="d cuoi" style="${m}"><span class="v"></span>${tren && tt.vt >= soGa ? cham : ''}<div class="n ${c.chang[i + 1] ? 'k0' : ''}"><div class="h"><span class="ga">${tenGa(cuoi)}</span>${tren ? `<span class="san xg">${con > 0 ? `Xuống, còn ${con} ga` : 'Xuống ở đây'}</span>` : ''}<span class="g">${gio(cuoi.toi)}</span></div>${gaKhac(c, x, false)}</div></div>`;
  return s;
}

// ---------- bảng tàu sắp chạy và chuyến cuối
async function taiBang(x) {
  if (x.bang) return x.bang;
  const d = await N.bangGio(x.stopId, x.tu - 5 * 60000, 45); x.bang = L.docBang(kho, d); L.theoBang(kho, x, x.bang); return x.bang;
}
async function taiCuoi(x) {
  if (x.cuoi) return x.cuoi;
  const h = +gio(x.tu).slice(0, 2), goc = h < 4 ? x.tu - 864e5 : x.tu, d0 = Date.parse(ngay(goc) + 'T22:50:00+09:00'), het = d0 + 4.5 * 36e5; let ds = [], trang, tr = null, t = Math.max(d0, x.tu - 6e4);
  if (x.tu > het) return x.cuoi = [];
  for (let i = 0; i < 4; i++) { const r = await N.bangGio(x.stopId, t, 120, trang); tr = L.docBang(kho, r); ds.push(...tr); trang = r.nextPageCursor; if (!trang || !tr.length || tr[tr.length - 1].di > het) break; }
  return x.cuoi = L.tauCungChieu(x, ds.sort((a, b) => a.di - b.di)).filter(q => q.dung && q.di < het);
}
// phải đổi tàu thì tính ngược từ tàu cuối của chặng sau: trừ thời gian đổi và thời gian ngồi tàu
async function taiHan(c, x) {
  if (x.han) return x.han;
  const ds = (await taiCuoi(x)).filter(q => q.di), sau = c.chang.slice(c.chang.indexOf(x) + 1).find(q => q.loai === 'tau');
  if (!sau) return x.han = { di: ds.length ? ds[ds.length - 1].di : 0 };
  const doi = c.chang[c.chang.indexOf(sau) - 1]?.doi; if (doi?.phut >= 90) return x.han = { di: 0, dem: true };
  const h = await taiHan(c, sau), cho = sau.ngoiYen ? 0 : doi && doi.kieu !== 'trong' ? 7 : 4;
  const gh = h.di - cho * 6e4 - (x.den - x.tu), k = h.di ? ds.filter(q => q.di <= gh) : [];
  return x.han = { di: k.length ? k[k.length - 1].di : 0 };
}
const tauCuoi = (c, x) => c.chang.filter(q => q.loai === 'tau').pop() === x;
function veBang(x, c0 = di && location.hash.includes('m=di') ? di.c : S.chon) {
  if (x.loiBang) return `<p class="p mt">${e(x.loiBang)} <button class="nut" data-bang2>Thử lại</button></p>`;
  if (!x.bang) return '<p class="p mt">Đang xem bảng giờ...</p>';
  const ca = x.han, mot = tauCuoi(c0, x), tre = q => q.dung && !mot && ca?.di && q.di > ca.di;
  const ds = L.tauCungChieu(x, x.bang).filter(q => q.di >= x.tu - 5 * 60000).filter((q, k, v) => v.slice(0, k + 1).every((r, j) => !j || r.di - v[j - 1].di < 9e6)).slice(0, 7), boQua = ds.some(q => !q.dung), c = x.cuoi, cu = c?.[c.length - 1], dich = x.dung[x.dung.length - 1];
  const chu = q => q.kieu.ten ? `<span class="l ${q.kieu.k}">${e(q.kieu.ten)}</span>` : `<span class="l ${q.kieu.k}">${e(L.tenLoai(q.kieu, x.hang, x.line) || 'Mọi ga')}</span>`;
  return `<table>${ds.map(q => `<tr class="${q.dung ? '' : 'mo'} ${q.di === x.tu && q.id === x.tripId ? 'nay' : ''}"><td>${gio(q.di)}</td><td>${chu(q)}</td><td>${q.line && x.line && q.line.id !== x.line.id ? nhan(q.line, true) + ' ' : ''}${e(q.huong)}</td><td class="${q.dung ? 'xanh' : 'do'}">${q.dung ? I.ok(13) + (q.ve ? ' Cần thêm vé' : tre(q) ? '<span class="do"> Lỡ tàu sau</span>' : ' Lên được') : I.x(12) + (q.xa ? ' Đi vòng xa' : ' Không tới')}</td></tr>`).join('')}</table>
    ${boQua ? `<p class="p mt">Tàu ghi "Không tới" là tàu không dừng ở ${tenGa(dich)}, hoặc hết đường trước đó.${ds.some(q => q.dung && q.kieu.k === 'd') && !ds.some(q => q.dung && q.kieu.k !== 'd') && !/Metro|Monorail|Hankai/.test(x.hang) ? ` Lên tàu ghi <b>${e(L.tenLoai({ k: 'd' }, x.hang, x.line))}</b>.` : ''}</p>` : ''}
    ${!mot ? (!ca ? '<p class="p mt">Đang xem chuyến cuối...</p>' : ca.di ? `<div class="h mt">Chuyến cuối còn kịp đổi tàu theo đường này<span class="g dam">${gio(ca.di)}</span></div><button class="nut mt" data-lich="${x.tripId}">Thêm chuyến cuối vào Lịch</button>` : ca.dem ? '<p class="p mt">Đi đường này phải chờ lâu giữa chừng, nên không tính chuyến cuối.</p>' : '<p class="p mt">Chưa tra được chuyến cuối.</p>') : !c ? '<p class="p mt">Đang xem chuyến cuối...</p>' : cu ? `<div class="h mt">Chuyến cuối đi thẳng tới ${tenGa(dich)}<span class="g dam">${gio(cu.di)}</span></div><button class="nut mt" data-lich="${x.tripId}">Thêm chuyến cuối vào Lịch</button>` : '<p class="p mt">Chưa tra được chuyến cuối.</p>'}`;
}
async function moBang(x, i) {
  const veLai = () => { const o = $(`[data-o="${i}"]`); if (o && x.moBang) o.innerHTML = veBang(x); };
  const c = di && location.hash.includes('m=di') ? di.c : S.chon, mot = tauCuoi(c, x); x.loiBang = ''; veLai();
  try { await taiBang(x); veLai(); await (mot ? taiCuoi(x) : taiHan(c, x)); } catch (l) { if (x.bang) { if (mot) x.cuoi = []; else x.han = { di: 0 }; } else x.loiBang = l.message; } veLai();
}
// tự kiểm hai việc hay sai: tàu tách đôi, và sắp hết tàu
const veLaiChang = c => { const o = $('.to .cuon'); if (!o) return; const y = o.scrollTop; if (di?.c === c && location.hash.includes('m=di')) veDi(); else if (S.chon === c && location.hash.includes('m=ct')) o.innerHTML = veChang(c) + chanTrang(c); o.scrollTop = y; };
async function kiemThem(c) {
  for (let i = 0; i < c.chang.length; i++) {
    const x = c.chang[i]; if (x.loai !== 'tau' || x.them !== undefined) continue; x.them = '';
    const h = +gio(x.tu).slice(0, 2), khuya = h >= 22 || h < 3, k = x.dung.findIndex(g => g.ja === '日根野');
    try {
      if (x.kieu.k === 'd' && !x.kieu.ten && L.tenLoai(x.kieu, x.hang, x.line) && !x.ngoiYen) { await taiBang(x); veLaiChang(c); }
      if (k > 0 && k < x.dung.length - 1 && x.kieu.k !== 't') { const t = L.tachDoi(x, await taiBang(x)); if (t) x.them += sai(`Tàu tách đôi ở ${tenGa(t.ga)}. Đi ${e(t.toi)} thường là toa ${t.toa.join(' đến ')}, toa ${t.sai.join(' đến ')} đi ${e(t.kia)}. Đọc chữ trên cửa toa trước khi lên.`); }
      if (khuya && !tauCuoi(c, x)) { const m = await taiHan(c, x); if (m.di && x.tu >= m.di) x.them += sai('Đây là chuyến cuối (終電) còn kịp đổi tàu'); }
      else if (khuya) { const d = (await taiCuoi(x)).filter(q => q.di >= x.tu); if (d.length && d.length <= 2) x.them += sai(d.length === 1 ? `Đây là chuyến cuối (終電) đi thẳng tới ${tenGa(x.dung[x.dung.length - 1])}` : `Sau chuyến này chỉ còn 1 chuyến, lúc ${gio(d[1].di)}`); }
    } catch { x.them = undefined; continue; }
    const o = $(`[data-them="${i}"]`); if (o && (S.chon === c || di?.c === c)) o.innerHTML = x.them;
  }
}
function lich(x, k) {
  const ca = !tauCuoi(k, x), c = ca ? x.han : x.cuoi[x.cuoi.length - 1], z = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, ''), a = x.dung[0], b = ca ? k.den_ : x.dung[x.dung.length - 1];
  const s = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Duong Xanh//VI', 'BEGIN:VEVENT', `UID:${c.di}-${a.id}@duong-xanh`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(c.di)}`, `DTEND:${z(c.di + 6e5)}`, `SUMMARY:Chuyến tàu cuối ${a.la || a.ja} đi ${b.la || b.ja}`, `LOCATION:${a.ja}駅`, 'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:Còn 30 phút tới chuyến tàu cuối', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const u = URL.createObjectURL(new Blob([s], { type: 'text/calendar;charset=utf-8' })), l = document.createElement('a'); l.href = u; l.download = 'chuyen-cuoi.ics'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 3e4); bao('Mở file vừa tải để thêm vào Lịch.');
}

// ---------- đang đi
const bayGio = () => di?.nghi ? di.nghi : di?.thu ? di.t0 + (Date.now() - di.r0) * 60 : Date.now();
let tiengNoi = kho_.doc('tieng', true), khoaMan = null;
function noi(s) { if (!tiengNoi || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(s.normalize('NFD').replace(/([aeiouAEIOU])\u0304/g, '$1').normalize('NFC')); u.lang = 'vi-VN'; const g = speechSynthesis.getVoices().find(v => /^vi/i.test(v.lang)); if (g) u.voice = g; speechSynthesis.cancel(); speechSynthesis.speak(u); }
const docTen = g => g.la || g.ja;
async function giuSang() { try { khoaMan = await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && di) { giuSang(); if (location.hash.includes('m=di')) nhip(); } });
function batDau(thu) {
  const c = S.chon; di = { c, i: 0, pha: c.chang[0].loai === 'bo' ? 'bo' : 'cho', vt: 0, tre: 0, thu, t0: c.tu, r0: Date.now(), den: S.den, tu: S.tu };
  luuDi(); giuSang(); if (!thu) theoGps(); doc(); sang_(hashKq('di'));
}
const luuDi = () => { if (di && !di.thu) kho_.ghi('di', { ...di, c: { ...di.c, chang: di.c.chang.map(x => ({ ...x, bang: undefined, cuoi: undefined, han: undefined, them: undefined, moBang: false, line: x.line && x.line.id, doan: x.doan && x.doan.map(d => ({ ...d, l: d.l && d.l.id })) })) } }); };
function moDi() { const d = kho_.doc('di', null); if (!d || Date.now() > d.c.den + 2 * 36e5) return kho_.ghi('di', null); for (const x of d.c.chang) if (x.loai === 'tau') { x.line = kho.line[x.line] || null; x.doan = x.doan.map(q => ({ ...q, l: kho.line[q.l] || null })); } di = d; S.tu = d.tu; S.den = d.den; theoGps(); }
function ketThuc() { if (theoDoi != null) navigator.geolocation.clearWatch(theoDoi); theoDoi = null; khoaMan?.release?.(); khoaMan = null; di = null; kho_.ghi('di', null); window.speechSynthesis?.cancel(); }
function theoGps() {
  if (!navigator.geolocation || theoDoi != null) return;
  theoDoi = navigator.geolocation.watchPosition(p => {
    if (!di || di.thu) return; const v = { lat: p.coords.latitude, lon: p.coords.longitude }; M.viTri(v); if (p.coords.accuracy > 250) return;
    const x = di.c.chang[di.i]; di.gps = v;
    if (di.pha === 'tren') { let k = -1, g = 350; x.dung.forEach((d, j) => { const m = L.met(d, v); if (j >= di.vt && m < g) { g = m; k = j; } }); if (k > di.vt && k <= di.vt + 4) { di.tre = Math.max(0, Date.now() - x.dung[k].toi); datVt(k); } }
    else if (di.pha === 'bo') { const s = di.c.chang[di.i + 1]; if (s && !x.doi && L.met(s.dung[0], v) < 150) buoc(); }
  }, () => {}, { enableHighAccuracy: true, maximumAge: 5000 });
}
function doc() {
  const x = di.c.chang[di.i];
  if (di.pha === 'bo') { const s = di.c.chang[di.i + 1]; noi(!s ? 'Đi bộ tới nơi.' : x.doi ? (x.doi.kieu === 'racong' ? `Ra cổng ${x.doi.h1}, rồi vào cổng ${x.doi.h2}. ` : 'Đổi tàu, không ra cổng. ') + (s.san.length ? `Tới ${L.chuSan(s.san).toLowerCase()}.` : '') : `Đi bộ tới ga ${docTen(s.dung[0])}.`); }
  else if (di.pha === 'cho') noi(`Lên tàu ${gio(x.tu).replace(':', ' giờ ')}${x.san.length ? ', ' + L.chuSan(x.san).toLowerCase() : ''}.`);
  else noi(`Xuống ở ga ${docTen(x.dung[x.dung.length - 1])}, còn ${x.dung.length - 1 - di.vt} ga.`);
}
function datVt(v) {
  const x = di.c.chang[di.i], cu = x.dung.length - 1; if (v <= di.vt) return; di.vt = Math.min(v, cu); luuDi();
  if (di.vt === cu) noi(`Tới ${docTen(x.dung[cu])}. Xuống tàu.`);
  if (location.hash.includes('m=di')) veDi();
}
function buoc() {
  (di.cu ||= []).push([di.i, di.pha, di.vt]);
  const x = di.c.chang[di.i], n = di.c.chang.length;
  if (x.loai === 'tau' && di.pha === 'cho') { di.pha = 'tren'; di.vt = 0; di.tre = di.thu ? 0 : Math.max(0, Date.now() - x.tu - 6e4); }
  else { di.i++; if (di.i >= n) return toiNoi(); const y = di.c.chang[di.i]; di.pha = y.loai === 'bo' ? 'bo' : y.ngoiYen ? 'tren' : 'cho'; di.vt = 0; if (y.loai === 'bo' && di.i === n - 1 && y.den - y.tu < 6e4) return toiNoi(); }
  luuDi(); doc(); if (location.hash.includes('m=di')) veDi(true);
}
function toiNoi() {
  const thu = di.thu, ten = chuNoi(di.den); noi('Đã tới nơi.'); const c = di.c; ketThuc(); clearInterval(thoi);
  if (thu) { S.chon = c; }
  app.innerHTML = ''; bang('ct', `<div class="dau"><h1>${I.ok(22)}<span>${thu ? 'Chạy thử xong' : 'Đã tới nơi'}</span></h1><div class="p">${e(ten)}</div></div><div class="cuon"></div><div class="duoi">${thu ? '<button class="nut c" data-ve>Xem lại chuyến này</button>' : ''}<button class="nut ${thu ? '' : 'c'}" data-nha>Về màn đầu</button></div>`, true);
}
function manDi() { veDi(true); M.ve(di.c.chang); clearInterval(thoi); thoi = setInterval(nhip, di.thu ? 400 : 5000); nhip(); kiemThem(di.c); }
function nhip() {
  if (!di) return clearInterval(thoi); const t = bayGio(), x = di.c.chang[di.i];
  if (di.thu) { const mo = $('#hop').innerHTML || $('.phu-kin'); if (mo) { di.nghi ||= t; return; } if (di.nghi) { di.r0 = Date.now() - (di.nghi - di.t0) / 60; di.nghi = 0; } }
  if (di.thu) { if (di.pha === 'cho' ? t >= x.tu : di.pha === 'bo' ? t >= x.den : t >= x.den + 3e4) return buoc(); }
  if (di?.pha === 'tren') { const q = t - (di.tre || 0); let k = 0; x.dung.forEach((d, j) => { if (d.toi <= q) k = j; }); if (k > di.vt) datVt(k); if (di.thu) M.viTri(x.dung[di.vt]); const n = x.dung.length - 1; if (di.vt === n - 1 && n > 1 && di.nhac !== di.i && q >= x.dung[n - 1].di + (di.thu ? 0 : 15e3)) { di.nhac = di.i; noi(`Ga tới là ${docTen(x.dung[n])}. Chuẩn bị xuống.`); } }
  if (location.hash.includes('m=di')) dauDi();
}
const chuDi = () => { const t = bayGio(), c = di.c, x = c.chang[di.i], q = Math.max(0, c.den + (di.tre || 0) - t); let nhac = '';
  if (!di.thu && di.pha === 'cho' && t > x.tu + 6e4) nhac = sai(`Theo lịch, tàu ${gio(x.tu)} đã chạy. Lên rồi thì bấm "Đã lên tàu", chưa thì bấm "Lỡ tàu".`);
  else if (di.pha === 'cho' || di.pha === 'bo' && c.chang[di.i + 1]) { const s = di.pha === 'cho' ? x : c.chang[di.i + 1], p = Math.round((s.tu - t) / 60000); nhac = `<div class="p mt">${p > 0 ? `Tàu chạy sau ${phut(s.tu - t)}` : p === 0 ? 'Tàu sắp chạy' : `Theo lịch, tàu ${gio(s.tu)} đã chạy`}</div>`; }
  else if (!di.thu && di.pha === 'tren' && t > x.den + (di.tre || 0) + 12e4) nhac = sai('Đáng lẽ đã tới ga xuống. Lỡ đi quá ga thì bấm "Tôi bị lạc".');
  return [`Còn ${phut(q)}`, `Đến nơi lúc ${gio(c.den + (di.tre || 0))}${di.thu ? ', bây giờ là ' + gio(t) : ''}`, nhac]; };
function dauDi() { const [a, b, n] = chuDi(), o = [$('#d1'), $('#d2'), $('#d3')]; if (!o[0]) return; [a, b, n].forEach((s, i) => { if (o[i].dataset.s !== s) { o[i].innerHTML = s; o[i].dataset.s = s; } }); }
function veDi(len) {
  const c = di.c, x = c.chang[di.i], nut = di.pha === 'cho' ? ['Đã lên tàu', '<button class="nut" data-lo>Lỡ tàu</button>'] : di.pha === 'tren' ? ['Đã xuống tàu', ''] : [c.chang[di.i + 1] ? (x.doi ? (x.doi.kieu === 'trong' ? 'Đã tới sân' : 'Đã qua cổng') : 'Đã tới ga') : 'Đã tới nơi', ''];
  const noiDung = veChang(c, di), chan = `<button class="nut c" data-buoc>${I.bd(14)}${nut[0]}</button>${nut[1]}<button class="nut" data-lac>Tôi bị lạc</button>${!di.thu && di.cu?.length ? '<button class="nut" data-luibuoc>Lùi lại</button>' : ''}`;
  if (!$('.to.di')) bang('di', `${di.thu ? '<div class="thu"><span>Chạy thử, 1 giây bằng 1 phút</span><button data-dung>Dừng</button></div>' : ''}<div class="dau" ${di.thu ? 'style="padding-top:12px"' : ''}><h1>${I.tau(20)}<span id="d1"></span></h1><div class="p" id="d2"></div><div id="d3"></div><button class="x tieng" data-tieng aria-label="${tiengNoi ? 'Tắt tiếng' : 'Bật tiếng'}">${tiengNoi ? I.loa(16) : I.cam(16)}</button>${di.thu ? '' : nutX('data-dung')}</div><div class="cuon"></div><div class="duoi"></div>`);
  const cuon = $('.to .cuon'), y = cuon.scrollTop; cuon.innerHTML = noiDung + chanTrang(c); cuon.scrollTop = len ? 0 : y; $('.to .duoi').innerHTML = chan; dauDi();
}

// ---------- hộp nhỏ: lạc, dừng, giới thiệu
const dongHop = () => { $('#hop').innerHTML = ''; };
function hop(h) { $('#hop').innerHTML = `<div class="lop" data-lop><div class="hop" role="dialog" aria-modal="true">${h}${nutX('data-dong')}</div></div>`; $('#hop button')?.focus(); }
async function lac() {
  const x = di.c.chang[di.i], tren = di.pha === 'tren';
  const ve = (ds, t) => hop(`<h2>Bạn đang ở ga nào?</h2><p class="p">Web tìm lại đường từ đó tới ${e(chuNoi(di.den))}.</p><button class="dong" data-lt>${I.toi(20)}<span>Dùng vị trí của tôi</span></button><button class="dong" data-lg>${I.tim(20)}<span>Tìm tên ga<small>Chép chữ trên biển ở sân ga</small></span></button>${t ? `<div class="muc">${t}</div>` : ''}${ds.map(g => `<button class="dong" data-lq="${g.id}">${I.tau(20)}<span>${tenGa(g)}</span></button>`).join('')}`);
  const qua = tren ? x.dung.slice(1) : []; ve(qua, tren ? 'Các ga trên chuyến này' : ''); if (!tren) return;
  try { const r = await N.chuyenTau(x.tripId), l = r.legs[0], p = [l.from, ...(l.intermediateStops || []), l.to].map(q => L.ga(kho, q.stopId, q.name)), k = p.findIndex(g => g.id === x.dung[x.dung.length - 1].id), sau = p.slice(k + 1, k + 7).filter(g => g.lat); if ($('[data-lt]') && di) ve([...qua, ...sau], 'Các ga trên chuyến này, kể cả ga đi quá'); } catch {}
}
function tuGa(g) { const den = di.den, thu = di.thu, t = bayGio(); ketThuc(); S.tu = g; S.den = den; S.luc = thu ? 'di' : 'bay'; S.t = thu ? new Date(t).toISOString() : null; S.kq = null; sang_(hashKq(), true); }
const gaTheoId = id => { const g = L.ga(kho, id); return { loai: 'ga', id: 'jp-japan-rail_' + id, ja: g.ja, la: g.la, lat: g.lat, lon: g.lon, line: kho.theoGa[id] || [] }; };
const gioiThieu = () => hop(`<h2>Nguồn dữ liệu</h2><p>Giờ tàu: <a href="https://transitous.org/sources/" target="_blank" rel="noopener">Transitous và các nguồn của họ</a>. Đây là giờ theo lịch.</p><p>Ga, line, cửa ra, bản đồ: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">những người đóng góp OpenStreetMap</a>, nền bản đồ OpenFreeMap.</p><p>Số sân và chữ trên biển: OpenStreetMap và <a href="https://ja.wikipedia.org/" target="_blank" rel="noopener">Wikipedia tiếng Nhật</a> (CC BY-SA 4.0), lấy ngày 29/12/2026. Chỗ hai nguồn khác nhau thì web không hiện số sân.</p><p>Nơi đi và nơi đến được gửi tới Transitous để tìm tàu. Chuyến đã lưu chỉ nằm trong máy bạn.</p><p>Web miễn phí, không kinh doanh. <a href="${REPO}" target="_blank" rel="noopener">Mã nguồn</a>, <a href="${REPO}/issues" target="_blank" rel="noopener">báo lỗi hoặc liên hệ</a>.</p>`);

// ---------- bấm
let bamCuoi = 0;
document.addEventListener('click', async v => {
  const b = v.target.closest('button,[data-lop]'); if (!b || b.closest('.phu-kin')) return; const d = b.dataset, c = di && location.hash.includes('m=di') ? di.c : S.chon;
  if (['batdau', 'batdau2', 'thu', 'buoc', 'luu', 'lac', 'lo', 'dung', 'luibuoc'].some(k => k in d)) { if (Date.now() - bamCuoi < 700) return; bamCuoi = Date.now(); }
  if ('lop' in d) { if (v.target === b) dongHop(); return; }
  if ('dong' in d) dongHop();
  else if (d.tim) chonNoi(d.tim);
  else if (d.duong) { const r = kho_.ds(d.duong[0] === 'l' ? 'luu' : 'gan')[+d.duong.slice(1)]; if (r) { S.tu = moNoi(goiNoi(r.tu)) || { loai: 'toi' }; S.den = moNoi(goiNoi(r.den)); S.luc = 'bay'; sang_(hashKq()); } }
  else if (d.xoa) { const k = d.xoa[0] === 'l' ? 'luu' : 'gan', a = kho_.ds(k); a.splice(+d.xoa.slice(1), 1); kho_.ghi(k, a); manNha(); }
  else if (d.vd) { const r = VD()[+d.vd]; S.tu = r.tu; S.den = r.den; S.luc = 'bay'; sang_(hashKq()); }
  else if ('tiep' in d) { S.tu = di.tu; S.den = di.den; sang_(hashKq('di')); }
  else if ('gt' in d) gioiThieu();
  else if ('toi' in d) { try { const p = await layViTri(); M.viTri(p, true); } catch (x) { bao(x.message); } }
  else if ('dao' in d) { [S.tu, S.den] = [S.den, S.tu]; sang_(hashKq(), true); }
  else if ('cuoi' in d) { const h = +gio(Date.now()).slice(0, 2), g = h < 3 ? Date.now() - 864e5 : Date.now(); S.luc = 'den'; S.t = new Date(Date.parse(ngay(g) + 'T00:00:00+09:00') + 26 * 36e5).toISOString(); sang_(hashKq(), true); }
  else if ('sang' in d) { const g = S.luc === 'bay' ? Date.now() : Date.parse(S.t), h = +gio(g).slice(0, 2); S.luc = 'di'; S.t = new Date(Date.parse(ngay(h < 5 ? g : g + 864e5) + 'T05:00:00+09:00')).toISOString(); sang_(hashKq(), true); }
  else if ('lai' in d) manKq();
  else if (d.sau) { const p = S.kq[d.sau]; if (!p) return bao('Hết chuyến.'); b.disabled = true; b.textContent = 'Đang tìm...'; tim(p); }
  else if (d.chon) sang_(hashKq('ct', +d.chon));
  else if ('ve' in d) { if (/m=(ct|di)&/.test(location.hash)) history.back(); else if (S.kq) { S.chon ? sang_(hashKq('ct', Math.max(0, S.kq.ds.indexOf(S.chon))), true) : sang_(hashKq(), true); } else sang_('#', true); }
  else if ('nha' in d) sang_('#', true);
  else if ('batdau' in d) { const tr = Date.now() - c.tu; if (c.tu - Date.now() > 36e5) return hop(`<h2>Chuyến này ${gio(c.tu)} mới đi</h2><p>Còn ${phut(c.tu - Date.now())} nữa. Bạn có thể lưu lại, hoặc chạy thử để xem trước.</p><p><button class="nut c" data-thu>Chạy thử</button> <button class="nut" data-batdau2>Vẫn bắt đầu</button></p>`); if (tr > 6e5) return hop(`<h2>Chuyến này đã chạy lúc ${gio(c.tu)}</h2><p><button class="nut c" data-timlai>Tìm chuyến mới</button></p>`); batDau(false); }
  else if ('batdau2' in d) batDau(false); else if ('thu' in d) batDau(true);
  else if ('timlai' in d) { S.luc = 'bay'; S.kq = null; sang_(hashKq(), true); }
  else if ('luu' in d) { const a = kho_.ds('luu'), r = { tu: gon(S.tu), den: gon(S.den) }, k = a.findIndex(x => goiNoi(x.tu) === goiNoi(r.tu) && goiNoi(x.den) === goiNoi(r.den)); if (k >= 0) a.splice(k, 1); else a.unshift(r); kho_.ghi('luu', a.slice(0, 20)); b.textContent = k >= 0 ? 'Lưu' : 'Bỏ lưu'; bao(k >= 0 ? 'Đã bỏ lưu.' : 'Đã lưu, xem ở màn đầu.'); }
  else if (d.ga) { const x = c.chang[+d.ga]; x.moGa = !x.moGa; b.setAttribute('aria-expanded', x.moGa); b.nextElementSibling.hidden = !x.moGa; }
  else if (d.bang) { const x = c.chang[+d.bang]; x.moBang = !x.moBang; b.setAttribute('aria-expanded', x.moBang); b.nextElementSibling.innerHTML = x.moBang ? veBang(x) : ''; if (x.moBang) moBang(x, +d.bang); }
  else if ('bang2' in d) { const i = +b.closest('[data-o]').dataset.o; moBang(c.chang[i], i); }
  else if (d.lich) { const x = c.chang.find(q => q.tripId === d.lich); if (x && (tauCuoi(c, x) ? x.cuoi?.length : x.han?.di)) lich(x, c); }
  else if ('buoc' in d) { if (di.thu) { const x = di.c.chang[di.i]; di.r0 = Date.now(); di.t0 = di.pha === 'cho' ? x.tu : x.den; } buoc(); }
  else if ('luibuoc' in d) { const q = di.cu?.pop(); if (q) { [di.i, di.pha, di.vt] = q; di.tre = 0; luuDi(); veDi(true); } }
  else if ('lo' in d) tuGa(gaTheoId(di.c.chang[di.i].dung[0].id));
  else if ('lac' in d) lac();
  else if ('tieng' in d) { tiengNoi = !tiengNoi; kho_.ghi('tieng', tiengNoi); if (!tiengNoi) window.speechSynthesis?.cancel(); else noi('Đã bật tiếng.'); b.innerHTML = tiengNoi ? I.loa(16) : I.cam(16); b.setAttribute('aria-label', tiengNoi ? 'Tắt tiếng' : 'Bật tiếng'); }
  else if ('dung' in d) { if (di?.thu) { const c0 = di.c; ketThuc(); S.chon = c0; history.back(); } else hop('<h2>Dừng chuyến này?</h2><p>Web sẽ thôi đếm ga và nhắc xuống tàu.</p><p><button class="nut c" data-dung2>Dừng</button> <button class="nut" data-dong>Đi tiếp</button></p>'); }
  else if ('dung2' in d) { ketThuc(); sang_('#', true); }
  else if ('lt' in d) { b.disabled = true; try { const p = await layViTri(); if (!trongVung(p)) throw new Error('Vị trí này nằm ngoài vùng Osaka. Hãy tìm tên ga.'); tuGa({ loai: 'cho', id: '', ...p, ja: 'Chỗ bạn đang đứng', la: '' }); } catch (x) { bao(x.message); b.disabled = false; } }
  else if ('lg' in d) { dongHop(); manTim('tu', p => p.loai === 'toi' ? layViTri().then(q => tuGa({ loai: 'cho', id: '', ...q, ja: 'Chỗ bạn đang đứng', la: '' })).catch(x => bao(x.message)) : tuGa(p)); }
  else if (d.lq) tuGa(gaTheoId(d.lq));
});
document.addEventListener('change', v => {
  const d = v.target.dataset; if (!d) return;
  if ('luc' in d) { S.luc = v.target.value; S.t = S.luc === 'bay' ? null : new Date(S.t ? Date.parse(S.t) : Math.ceil((Date.now() + 6e4) / 3e5) * 3e5).toISOString(); sang_(hashKq(), true); }
  else if (v.target.type === 'datetime-local') { const t = Date.parse(v.target.value + ':00+09:00'); if (!t) return bao('Giờ chưa đúng.'); S.t = new Date(t).toISOString(); sang_(hashKq(), true); }
});
document.addEventListener('keydown', v => { if (v.key === 'Escape' && $('#hop').innerHTML) dongHop(); });

// ---------- mở web
try {
  const r = await fetch('du-lieu/osaka.json'); if (!r.ok) throw 0; kho = L.taoKho(await r.json());
  try { moDi(); } catch { di = null; kho_.ghi('di', null); }
  dieu(); M.mo();
} catch (x) { console.error(x); app.innerHTML = '<p class="tai">Chưa tải được danh sách ga. Kiểm tra mạng rồi tải lại trang.</p>'; }
