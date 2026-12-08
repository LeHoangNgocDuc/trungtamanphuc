# Smart Hình Học V2.1 — giải trình kỹ thuật các thay đổi

## 1. Giao diện một màn hình

`index.html`: chuyển `#stepBox`, `.controls`, `#stepTrack`, `#stepsDetail` vào `.teaching-top` **trước** `.paper`.

`styles.css`: khóa trang chính trong `100dvh`, cột thư viện cuộn độc lập, bảng SVG chiếm chiều cao còn lại. `#stepsDetail` là popover tuyệt đối; mở menu không đẩy bảng vẽ. Bộ công cụ học tập chuyển vào sidebar để vẫn truy cập được.

Giáo viên có thể bật `Phóng bảng` để ưu tiên màn chiếu. Trong thiết bị di động, thư viện nằm trong menu ☰.

## 2. Ê-ke chính xác

`perpendicularFrame(A,B,C)` trong `geometry.js` trả về:

- `H = B + dot(A-B, C-B)/|C-B|² · (C-B)`;
- `u = (C-B)/|C-B|`;
- `s = sign(cross(u, A-H))` chọn ±1, mặc định +1 nếu A nằm trên d;
- `v = s · (-u_y, u_x)`;
- `rotation = atan2(u_y,u_x)`.

Thước ê-ke định nghĩa gốc SVG tại **đỉnh góc vuông**, cạnh X và Y là hai cạnh vuông, không phải cạnh huyền. Vị trí hoạt ảnh: `H-75(1-t)u`, tiến tới H. Các pha `setsquarePlace`, `setsquareSlide`, `line` và `setsquareLift` dùng cùng dữ kiện `target`, `edge`.

Nếu vẽ đường qua hai phía của d, thuật toán chuyển mặt ê-ke và kẻ hai nửa. Không thể đặt một cạnh 45° vào đường vuông góc.

## 3. Đo và dời dụng cụ

`curriculum.js`: hàm `copiedSide()` sinh `compassMeasure` → `transfer` → `arc`. Hàm `copiedAngle()` sinh `protractorMeasure` → `protractorTransfer` → `protractorMark` → `protractorLift`.

`angle.js`: thêm hai bài độc lập. Cách bằng compa dùng cung chung bán kính r, đo dây cung MN, dời sang M′, lấy giao N′, rồi kẻ O′N′. Cách thước đo góc căn vạch 0° theo cạnh gốc, quét số đo, chuyển thước, chấm mốc và kẻ tia.

## 4. Diễn hoạt

`player.js` phát timeline qua `requestAnimationFrame`, dùng delta thời gian đã giới hạn để tránh nhảy khi tab chuyển nền, đóng token của lượt chơi khi bị hủy. Xuất `movementProgress` và `strokeProgress`.

`scene.js` và `primitives.js`: mũi bút và nét mực dùng `strokeProgress` **giống hệt nhau**. Đầu compa quay đến đâu, cung tròn hiện đến đó. Nét phụ có cơ chế mờ cuối bước chính và khôi phục ngay qua tùy chọn “Xem lại nét phụ”.

## 5. Kiểm thử

Chạy:

```bash
npm ci
npm run verify
npm run dev
```

Bài test nâng cấp: `tests/v21-pedagogy.test.mjs`. Bao gồm đường xiên, hai dấu pháp tuyến, đảo góc ngắn nhất, trình tự đo–dời, bảo toàn khẩu độ, đồng bộ đầu bút, mờ nét phụ và thứ tự UI. Bộ SVG còn được kiểm tra cú pháp XML và xuất ảnh thử.

**Giới hạn QA:** môi trường thực thi kiểm tra không thể hoàn tất chụp ảnh Chromium headless, nên chưa khẳng định thử nghiệm pixel-perfect trên mọi kích thước màn hình hay 60fps liên tục. Bản xây dựng là phần mềm tĩnh; không thay đổi API/Google Sheets.
