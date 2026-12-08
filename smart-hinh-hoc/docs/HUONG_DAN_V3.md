# Smart Hình Học V3.0 — Giao diện hỗ trợ học sinh trung bình - yếu

## 1. Các thay đổi

- Trang `/` là giao diện mới: tab lớp 6–9, accordion theo **chương SGK**, tìm kiếm bài và chia khu vực bảng vẽ (~65%) / lời hướng dẫn (~35%) trên màn hình lớn.
- Trang `/classic.html` giữ nguyên trải nghiệm V2.1: 42 bài/kỹ năng cũ và bảng vẽ tự do.
- Dữ liệu mục lục ở `src/data/catalog.js`: 157 mã (144 dạng theo phạm vi SGK trong mục lục người dùng cung cấp, cộng 13 mục mở rộng Web). Mỗi mục có cờ `status` (`T`, `H`, `M`). **Đây là danh mục theo dạng, không phải kiểm kê 100% từng bài tập SGK.**
- 4 bài có mô phỏng mới: H6-13, H7-03, H8-13, H9-28. Các bài khác mới có mục lục, hiển thị rõ “Chưa có kịch bản mô phỏng”.
- Có thông báo cảnh báo lỗi cho từng thao tác, nút xem lại 1 bước, tự động phát, 3 mức tốc độ, thanh tiến trình, danh sách bước, SVG và chế độ nền ô vở.

## 2. Bốn bài mẫu

| Mã | SGK đối chiếu | Quy trình mô phỏng |
|---|---|---|
| H6-13 | Toán 6 tập 2, Bài 35 | Đo 8 cm, chia đôi 4 cm, ghi dấu bằng nhau. |
| H7-03 | Toán 7 tập 1, Bài 8 | Dựng phân giác bằng compa, các cung và giao điểm tính theo hình học. **Phương án compa là bổ trợ, không phải quy trình nguyên văn SGK.** |
| H8-13 | Toán 8 tập 1, Bài 15 | Dùng thước và ê-ke trượt qua M để kẻ MN song song BC, kiểm tra theo định lí Thalès. |
| H9-28 | Toán 9 tập 2, Bài 28 | Dựng trung trực AB và AC, giao O, quay compa bán kính OA. |

Dữ kiện mẫu lưu ở `src/data/demos.js`. Lời thoại là lời hướng dẫn do biên soạn cho Web và **không được nhận là trích nguyên văn các bước sách giáo khoa**. Trong mỗi bài, toán học chính xác theo tọa độ: trung điểm bằng trung bình tọa độ; hình chiếu bằng phép chiếu trực giao; đường trung trực từ giao hai đường tròn; tâm ngoại tiếp từ giao của hai trung trực.

## 3. Kiến trúc

```text
index.html               # Trang V3 mặc định
classic.html             # Giữ UI V2.1
src/guide/style.css      # Giao diện responsive
src/guide/app.js         # Điều hướng, nút, tiến trình, xuất SVG
src/guide/engine.js      # SVG dựng nét + dụng cụ ảo (dùng player.js V2.1)
src/data/catalog.js      # grades -> chapters -> lessons (157 mã)
src/data/demos.js        # 4 lessons -> steps động thực tế
src/core/player.js       # rAF timeline của V2.1, pause/seek/replay
src/instruments/         # Dụng cụ SVG V2.1, logo Đ
src/board/               # Bảng tự do V2.1, dùng ở classic.html
docs/MAU_BAI_HOC.json    # Mẫu JSON để nhân rộng
```

Để thêm một bài có **hoạt ảnh**:

1. Kiểm tra mã `id` tồn tại ở `src/data/catalog.js`, cùng lớp và chương cần hiển thị.
2. Biên soạn kịch bản một thao tác/bước theo mẫu `docs/MAU_BAI_HOC.json` và đưa đối tượng dữ liệu hợp lệ vào `src/data/demos.js` (hiện dùng JS object để tính tọa độ chính xác). Có thể tạo module riêng rồi import.
3. Các trường mỗi `step`: `title`, `teacher`, `warning`, `instrument`, `duration`, `action`; tùy chọn `check`. `action.type` hỗ trợ `point`, `line`, `arc`, `circle`, `ticks`, `toolMove`, `toolOpen`, `setSquarePlace`, `setSquareSlide`, `guideRuler`, `measure`, `highlight`, `check`.
4. Nếu thêm bài dùng JSON thuần, cần import hoặc chuyển dữ liệu từ JSON vào `demos` trong bước build; hiện giao diện chưa có chức năng tải JSON qua giao diện người dùng.
5. Chạy `npm run verify`; kiểm tra các công thức hình học, nhãn điểm và kết quả ở nhiều thời điểm trung gian; kiểm tra trên trình duyệt và máy chiếu thực tế.

**Quan trọng:** `50 SVG units = 1 cm` là *tỉ lệ quy ước nội bộ*, không cam kết rằng màn hình máy tính vật lý hiển thị đúng 10 mm nếu chưa hiệu chuẩn màn hình/in. Độ chính xác toán học trong mô hình và độ chính xác mm vật lý là hai khái niệm khác nhau.

## 4. Phát hành

Giữ `index.html`, `classic.html`, `package.json`, `vercel.json`, `src/`, `scripts/`, `public/` ở cùng cấp thư mục gốc của GitHub. Trong Vercel chọn **Other**, build `npm run build`, thư mục xuất `dist`, Node.js 24.x. `scripts/build.mjs` đưa cả hai giao diện vào `dist`. Không cần backend, API key hoặc CDN.

Lệnh kiểm tra: `npm run verify`. Lệnh chạy trên máy: `npm run dev`, mở `http://localhost:5173`.

## 5. Giới hạn đã biết

- 153 dạng còn lại chưa có hoạt ảnh từng bước (không dựng giả, không đánh dấu đã hoàn thành).
- Một số cách dựng có dụng cụ là **mở rộng sư phạm**; muốn bảo đảm thứ tự hoàn toàn giống từng SGK phải biên soạn và đối chiếu từng hình, từng trang trước khi công bố.
- Dữ liệu tĩnh, không đồng bộ tài khoản. Tính năng vẽ tự do vẫn ở V2.1 cũ.
- Bộ kiểm thử tự động kiểm tra logic/SVG; chưa thay thế kiểm thử hiệu năng 60fps và thao tác thực trên từng mẫu điện thoại/máy chiếu.
