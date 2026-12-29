// Gọi nguồn giờ tàu Transitous. Gọi thưa, nhớ kết quả, thử lại khi nguồn bận.
const GOC = 'https://api.transitous.org/api/v1/';
const nho = new Map(); let hang = Promise.resolve(), cuoi = 0;
const cho = t => new Promise(r => setTimeout(r, t));
export class Loi extends Error { constructor(ma, chu) { super(chu); this.ma = ma; } }
async function goiMot(url, dung) {
  for (let lan = 0; ; lan++) {
    if (dung?.aborted) throw new Loi('huy', 'Đã huỷ');
    const c = new AbortController(), h = setTimeout(() => c.abort(), 25000), f = () => c.abort();
    dung?.addEventListener('abort', f);
    try {
      const r = await fetch(url, { signal: c.signal });
      if (r.ok) return await r.json();
      if (r.status === 429 || r.status >= 500) { if (lan < 2) { await cho(2500 * (lan + 1)); continue; } throw new Loi('ban', 'Nguồn giờ tàu đang bận. Đợi khoảng 1 phút rồi thử lại.'); }
      throw new Loi('sai', 'Nguồn giờ tàu không hiểu yêu cầu này. Thử chọn lại ga đi và ga đến.');
    } catch (e) {
      if (e instanceof Loi) throw e;
      if (dung?.aborted) throw new Loi('huy', 'Đã huỷ');
      if (lan < 1 && navigator.onLine !== false) { await cho(1200); continue; }
      throw new Loi('mang', navigator.onLine === false ? 'Máy đang mất mạng. Có mạng lại thì bấm Thử lại.' : 'Chưa nối được với nguồn giờ tàu. Kiểm tra mạng rồi bấm Thử lại.');
    } finally { clearTimeout(h); dung?.removeEventListener('abort', f); }
  }
}
export function goi(duong, tham, dung) {
  const url = GOC + duong + '?' + new URLSearchParams(tham);
  const co = nho.get(url); if (co && Date.now() - co.t < 6e5) return co.p;
  const p = hang.catch(() => {}).then(async () => { const con = cuoi + 350 - Date.now(); if (con > 0) await cho(con); cuoi = Date.now(); }).then(() => goiMot(url, dung));
  hang = p.then(() => {}, () => {});
  const o = { t: Date.now(), p }, bo = () => { if (nho.get(url) === o) nho.delete(url); };
  nho.set(url, o); p.catch(bo); dung?.addEventListener('abort', bo);
  if (nho.size > 60) nho.delete(nho.keys().next().value);
  return p;
}
const iso = t => new Date(t).toISOString().slice(0, 19) + 'Z';
const noi = p => p.loai === 'ga' ? p.id : `${p.lat},${p.lon}`;
export const timDuong = (a, b, { luc, den, trang } = {}, dung) => goi('plan', {
  fromPlace: noi(a), toPlace: noi(b), time: iso(luc), arriveBy: !!den, numItineraries: 5, minTransferTime: 6, maxPreTransitTime: 1800, maxPostTransitTime: 1800,
  transitModes: 'REGIONAL_RAIL,SUBWAY,TRAM,SUBURBAN,REGIONAL_FAST_RAIL', ...(trang ? { pageCursor: trang } : {}),
}, dung);
export const bangGio = (stopId, t, n = 40, trang) => goi('stoptimes', { stopId, time: iso(t), n, fetchStops: true, ...(trang ? { pageCursor: trang } : {}) });
export const chuyenTau = tripId => goi('trip', { tripId });
export const timNoi = (q, dung) => goi('geocode', { text: q, language: 'ja', place: '34.68,135.5', placeBias: 5 }, dung);
