# vBook extensions

Kho tiện ích vBook. Thêm link sau vào vBook (Tiện ích → Kho tiện ích → +):

```
https://raw.githubusercontent.com/vexchzi/vbook-extensions/main/plugin.json
```

## Cập nhật plugin
1. Sửa code trong `<tên-plugin>/src/`, tăng `version` trong `<tên-plugin>/plugin.json`.
2. Chạy `python build.py` (tự đóng `plugin.zip` và cập nhật `plugin.json` tổng).
3. Commit và push. vBook sẽ thấy bản mới nhờ số version.

## Thêm plugin mới
Tạo thư mục `<tên>/` gồm `plugin.json`, `icon.png`, `src/*.js` rồi chạy `python build.py`.
