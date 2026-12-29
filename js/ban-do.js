import { giaiMa } from './logic.js';
let m = null, san = null, dau = [], cham = null;
const toi = matchMedia('(prefers-color-scheme:dark)');
export function mo() {
  if (san) return san;
  san = new Promise(ok => {
    const s = document.createElement('script'); s.src = 'thu-vien/maplibre-gl.js'; s.onerror = () => ok(null);
    s.onload = () => { try {
      const kieu = () => 'https://tiles.openfreemap.org/styles/' + (toi.matches ? 'dark' : 'positron');
      m = new maplibregl.Map({ container: 'bando', style: kieu(), center: [135.502, 34.678], zoom: 11, attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false });
      m.touchZoomRotate.disableRotation(); m.on('load', () => ok(m)); m.on('error', () => {}); setTimeout(() => ok(m), 8000);
      toi.addEventListener('change', () => { m.setStyle(kieu()); m.once('styledata', () => ve(cuoiCung, false)); });
    } catch { ok(null); } };
    document.head.append(s);
  });
  return san;
}
let cuoiCung = null;
const dai = p => p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
// nguồn hay vẽ thừa ra ngoài hai ga đầu cuối, cắt cho vừa
function cat(p, a, b) {
  // có đường chạy lố qua ga rồi quay lại: lấy lần đi ngang ga đi cuối cùng và lần tới ga đến đầu tiên
  const chieu = (g, i) => { const [x, y] = p[i], u = p[i + 1][0] - x, v = p[i + 1][1] - y, s = Math.max(0, Math.min(1, ((g.lon - x) * u + (g.lat - y) * v) / (u * u + v * v || 1))), m = [x + u * s, y + v * s]; return { i, m, d: Math.hypot(m[0] - g.lon, m[1] - g.lat) }; };
  const cac = (g, tu) => { const r = []; for (let i = tu; i < p.length - 1; i++) r.push(chieu(g, i)); const n = Math.min(...r.map(x => x.d)); return r.filter(x => x.d <= n + .002); };
  const s = cac(a, 0).pop(), k = s && cac(b, s.i)[0];
  return k && k.i > s.i ? [s.m, ...p.slice(s.i + 1, k.i + 1), k.m] : s && k ? [s.m, k.m] : p;
}
export async function ve(chang, vua = true) {
  cuoiCung = chang; if (!await mo() || cuoiCung !== chang) return;
  dau.forEach(x => x.remove()); dau = [];
  const net = [], tatCa = [];
  for (const c of chang || []) {
    let p = giaiMa(c.hinh); if (p.length < 2) p = c.dung ? c.dung.map(d => [d.lon, d.lat]) : [];
    if (c.dung) { p = cat(p, c.dung[0], c.dung[c.dung.length - 1]); const g = c.dung.map(d => [d.lon, d.lat]); if (dai(p) > dai(g) * 1.5) p = g; }
    if (p.length < 2) continue; tatCa.push(...p);
    net.push({ type: 'Feature', properties: { mau: c.mau || '#5f6368', bo: c.loai === 'bo' }, geometry: { type: 'LineString', coordinates: p } });
    if (c.dung) for (const d of [c.dung[0], c.dung[c.dung.length - 1]]) { const e = document.createElement('div'); e.style.cssText = `width:13px;height:13px;border-radius:50%;background:#fff;border:3px solid ${c.mau}`; dau.push(new maplibregl.Marker({ element: e }).setLngLat([d.lon, d.lat]).addTo(m)); }
  }
  const dat = () => { const d = { type: 'FeatureCollection', features: net }; if (m.getSource('chuyen')) return m.getSource('chuyen').setData(d);
    m.addSource('chuyen', { type: 'geojson', data: d });
    m.addLayer({ id: 'tau', type: 'line', source: 'chuyen', filter: ['!', ['get', 'bo']], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'mau'], 'line-width': 6 } });
    m.addLayer({ id: 'bo', type: 'line', source: 'chuyen', filter: ['get', 'bo'], layout: { 'line-cap': 'round' }, paint: { 'line-color': '#1a73e8', 'line-width': 5, 'line-dasharray': [0.1, 1.8] } }); };
  try { dat(); } catch { m.once('styledata', () => { try { dat(); } catch {} }); }
  if (vua && tatCa.length) {
    const b = tatCa.reduce((r, p) => r.extend(p), new maplibregl.LngLatBounds(tatCa[0], tatCa[0])), rong = innerWidth >= 900;
    m.fitBounds(b, { padding: rong ? { left: 480, right: 50, top: 50, bottom: 50 } : { top: 60, left: 36, right: 36, bottom: innerHeight * .55 }, maxZoom: 15, duration: 0 });
  }
}
export async function viTri(p, bay) {
  if (!await mo() || !p) return;
  if (!cham) { const e = document.createElement('div'); e.style.cssText = 'width:18px;height:18px;border-radius:50%;background:#1a73e8;border:3px solid #fff;box-shadow:0 0 5px #0007'; cham = new maplibregl.Marker({ element: e }).setLngLat([p.lon, p.lat]).addTo(m); }
  cham.setLngLat([p.lon, p.lat]); if (bay) m.jumpTo({ center: [p.lon, p.lat], zoom: 14 });
}
