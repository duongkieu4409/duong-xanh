# Đường Xanh

Web chỉ đường đi tàu vùng Osaka cho người Việt ở Nhật. Mở là dùng, không cần đăng nhập.

Mỗi ga có số sân, ký hiệu line, chữ trên biển và danh sách tàu nào dừng ở ga cần xuống. Khi phải đổi hãng, web chia thành từng bước: ra cổng, đi theo biển, vào cổng.

## Giới hạn

Giờ tàu là giờ theo lịch. Web không có tin tàu trễ và không có giá vé. Số sân có thể đổi, hãy nhìn lại bảng ở ga.

## Nguồn dữ liệu

- Giờ tàu và tìm đường: [Transitous](https://transitous.org/sources/)
- Ga, line, cửa ra: © [OpenStreetMap](https://www.openstreetmap.org/copyright), giấy phép ODbL
- Nền bản đồ: [OpenFreeMap](https://openfreemap.org/), vẽ bằng [MapLibre GL JS](https://maplibre.org/)
- Số sân và chữ trên biển: OpenStreetMap và [Wikipedia tiếng Nhật](https://ja.wikipedia.org/), giấy phép CC BY-SA 4.0. Hai nguồn khác nhau thì web không hiện số sân.

File `du-lieu/osaka.json` ghép từ các nguồn trên bằng `cong-cu/ghep.py`, dùng theo giấy phép của từng nguồn. Phần code theo giấy phép MIT.

## Chạy trên máy

```
python3 -m http.server 4120
node kiem-thu/chay.mjs
```

Thấy số sân sai hoặc muốn liên hệ thì mở một issue trong repo này.
