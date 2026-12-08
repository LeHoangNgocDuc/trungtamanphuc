# BÁO CÁO HOÀN THIỆN THƯ VIỆN MÔ PHỎNG VẼ HÌNH TOÁN 9

## 1. Tổng quan kết quả thực hiện

Dự án **Smart Hình Học** đã hoàn thiện toàn bộ thư viện **43/43 bài mô phỏng Toán 9** (`H9-01` → `H9-43`) trên cùng kiến trúc V4.1 đã nghiệm thu ở Khối 6, 7, 8:
- **Chương IV – Hệ thức lượng trong tam giác vuông:** `H9-01` → `H9-03` (3 bài).
- **Chương V – Đường tròn:** `H9-04` → `H9-24` (21 bài).
- **Chương VI – Hàm số `y = ax²` (`a ≠ 0`):** `H9-41` → `H9-43` (3 bài).
- **Chương IX – Đường tròn ngoại tiếp và đường tròn nội tiếp:** `H9-25` → `H9-40` (16 bài).

Toàn bộ **43/43 bài** đã được giáo viên nghiệm thu và triển khai chính thức (`status: 'approved'`, `reviewStatus: 'Đã nghiệm thu'`). Không xây dựng giao diện mới, không tạo engine riêng cho Lớp 9, không xóa hay sửa sai bất kỳ bài nào đã nghiệm thu ở Khối 6 (`33`), Khối 7 (`37`), Khối 8 (`31`), và giữ nguyên chưa kích hoạt `W-11`, `W-12`.

---

## 2. Mở rộng dùng chung trên nền V4.1

1. **`src/core/geometry.js`:**
   - Thêm `pointLineDistance`, `lineCircleIntersections`, `tangentLineAtPoint`, `tangentPointsFromExternal`, `rotatePointAround`, `sampleParabolaPoints`.
   - Tất cả điểm phụ thuộc (tiếp điểm `T₁, T₂`, giao điểm hai đường tròn, chân đường cao bán kính nội tiếp, đỉnh đa giác đều, các điểm mẫu parabol) đều tính trực tiếp từ công thức giải tích Euclid, không làm tròn ép vào lưới.
2. **`src/guide/engine.js` & `src/instruments/defs.js`:**
   - Bổ sung kiểu hành động bền vững `curve` (parabol cong trơn đồng bộ đầu bút chì), `hatchSector` (tô gạch chéo hình quạt tròn), `hatchAnnulus` (tô gạch chéo hình vành khuyên bằng `<pattern id="ghatch">`).
   - Hỗ trợ `startAngle` tùy chỉnh khi quay `circle` 360° kết hợp `activeCompassState`, vá `large-arc-flag` trong `drawAngleMark`, và nâng cấp `line` có `withSetSquare` nhận `a.setSquareAt` để trượt ê-ke chính xác đến tiếp điểm `T`.
3. **`src/guide/labelPlan.js`:**
   - Tích hợp chướng ngại vật cong cho `curve`, vùng bao `hatchSector`, `hatchAnnulus` vào `collectStepsGeometry` để thuật toán tự bố trí nhãn điểm không đè nét hình học, cung tròn hay ký hiệu vuông góc.
4. **`src/data/grade9/_helpers.js` & `src/data/grade9/H9-01.js..H9-43.js`:**
   - Gói các chuỗi thao tác dùng chung: `circleDrawSteps` (quay compa 360°), `tangentAtPointSteps` (áp & trượt ê-ke dọc bán kính đến `T`), `angleBisectorSteps` (dựng phân giác bằng compa), và dùng thống nhất `constructMidpointWithCompass` (compa – thước thẳng, tuyệt đối không chia đôi bằng thước đo) cho mọi bài cần trung điểm/trung trực (`H9-05`, `H9-17`, `H9-18`, `H9-28`, `H9-29`).

---

## 3. Điểm nhấn sư phạm ở các bài trọng tâm Lớp 9

- **`H9-17` (Dựng 2 tiếp tuyến từ điểm ngoài `P`):**
  1. Dựng đường tròn `(O; R)` và lấy điểm `P` ngoài đường tròn (`OP > R`, chặn dữ kiện `OP ≤ R`).
  2. Nối `OP` và dựng trung trực `EF` bằng compa (`constructMidpointWithCompass`) để xác định trung điểm `M` — trung điểm `M` chỉ xuất hiện sau khi kẻ xong `EF`.
  3. Quay đường tròn phụ `(M; MO)` cắt `(O; R)` tại hai tiếp điểm `T₁, T₂`.
  4. Kẻ tiếp tuyến `PT₁, PT₂`, nối bán kính `OT₁, OT₂`, đánh dấu góc vuông tại `T₁, T₂`, ký hiệu `PT₁ = PT₂` và kiểm chứng đủ 9 điều kiện đại số–hình học.
- **`H9-16` (Dựng tiếp tuyến tại `T ∈ (O; R)`):** Thao tác thực tế đặt ê-ke dọc `OT`, trượt từ `O` đến `T`, giữ ê-ke kẻ đường thẳng vuông góc `OT` tại `T` theo cạnh góc vuông thứ hai.
- **`H9-28` (Nâng cấp từ bài mẫu V3):** Chuyển sang dùng `constructMidpointWithCompass` dựng trung trực `AB, AC` và bổ sung 2 biến thể **Tam giác nhọn (`O` nằm trong)** và **Tam giác tù (`O` nằm ngoài)**.
- **`H9-30` (Đường tròn nội tiếp tam giác):** Dựng hai phân giác `∠A, ∠B` bằng compa cắt nhau tại `I`, trượt ê-ke hạ `ID ⊥ AB`, mở compa đúng `ID` quay vòng tròn 360° tiếp xúc cả 3 cạnh.
- **`H9-41` → `H9-43` (Hàm số `y = ax²`):** Hỗ trợ đầy đủ cả biến thể `a = 0,5 > 0` (ngửa lên trên `Ox`) và `a = −0,5 < 0` (úp xuống dưới `Ox`), chặn `a = 0`, vẽ cong trơn parabol bằng `sampleParabolaPoints` và chứng minh `Oy` là trung trực của các cặp điểm đối xứng.

---

## 4. Ghi chú nguồn học liệu

Thư mục dự án không chứa tệp PDF SGK Toán 9, nên tên chương/bài đối chiếu theo mục lục `src/data/catalog.js` và mỗi kịch bản đều gắn minh bạch `sourceType` (`sgk-practice`, `sgk-supported`, hoặc `web-extension`) kèm `sourceNote` không trích nguyên văn SGK.
