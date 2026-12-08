# BÁO CÁO KIỂM THỬ HÌNH HỌC & HOẠT ẢNH TOÁN 8

## 1. Kết quả chạy bộ kiểm thử tự động toàn dự án

Lệnh xác minh chuẩn:
```powershell
npm.cmd run verify
```
- **Kiểm tra cú pháp & liên kết ES Modules (`scripts/check.mjs`):** `59 / 59` tệp nguồn hợp lệ.
- **Tổng số ca kiểm thử (`node --test tests/*.test.mjs`):** **`116 / 116 PASS` (`0 FAIL`)**.
- **Đóng gói tĩnh (`scripts/build.mjs`):** Xuất sạch thư mục `dist/` không phụ thuộc thư viện ngoài hay CDN.

### Danh sách tệp kiểm thử chuyên biệt cho Toán 8
1. `tests/grade8-batch1.test.mjs`: Kiểm thử Đợt 1 (`H8-01` → `H8-04`), kiểm chứng tứ giác đơn không tự cắt, mẫu chuẩn `H8-04` đủ 28 bước, trượt ê-ke hai cặp cạnh đối và chặn góc không hợp lệ (`0°`, `180°`).
2. `tests/grade8-batch2-3.test.mjs`: Kiểm thử Đợt 2 & Đợt 3 (`H8-05` → `H8-11`), kiểm chứng trung điểm hai đường chéo, 4 góc vuông (`dot2 = 0`), 4 cạnh bằng nhau, hai đường chéo vuông góc và bằng nhau.
3. `tests/grade8-batch4-5.test.mjs`: Kiểm thử Đợt 4 & Đợt 5 (`H8-12` → `H8-20`), kiểm chứng tỉ số đoạn thẳng, Định lí Thalès trên cả 2 biến thể (`1/2` và `2/5`), đường trung bình `MN = BC/2`, phân giác `BD/DC = AB/AC`, trục `+Oy` hướng lên trên (`J.y < O.y`), chặn `a = 0` ở `H8-19`, và đủ 3 biến thể vị trí tương đối ở `H8-20`.
4. `tests/grade8-batch6-8.test.mjs`: Kiểm thử Đợt 6, Đợt 7, Đợt 8 (`H8-21` → `H8-31`), kiểm chứng 3 trường hợp đồng dạng, phép vị tự phóng to/thu nhỏ, 3 hình vuông Pythagore nằm gọn trong khung `960 × 650`, mô hình tọa độ 3D hình chóp đều, kiểm thử tổng hợp `31/31` bài khớp `catalog.js`, kiểm thử hồi quy Lớp 6 – Lớp 7 – Lớp 9 và kiểm thử UI tích hợp DOM (Voice `vi-VN`, Zoom SVG, Fullscreen).

---

## 2. Ma trận kiểm chứng các bất biến toán học Toán 8

| Nhóm kiến thức | Mã bài | Bất biến toán học được kiểm chứng tự động (`proof.verified === true`) | Sai số cho phép | Kết quả |
|---|---|---|---|---|
| **Tứ giác & Hình thang cân** | `H8-01`..`H8-03` | Không tự cắt (`segmentsIntersectProperOrShared === false`), `AB ∥ CD`, `AD = BC`, `∠D = ∠C`, đường chéo `AC = BD` | `< 10⁻⁶` | PASS |
| **Hình bình hành** | `H8-04`, `H8-05` | `C = B + D - A`, `AB = CD`, `AD = BC`, `cross2(AB, DC) = 0`, `cross2(AD, BC) = 0`, `OA = OC`, `OB = OD` | `< 10⁻⁶` | PASS |
| **Hình chữ nhật** | `H8-06`, `H8-07` | 4 tích vô hướng tại 4 đỉnh `= 0` (`90°`), `AB = CD`, `AD = BC`, `AC = BD` (`OA = OB = OC = OD`) | `< 10⁻⁸` | PASS |
| **Hình thoi & Hình vuông** | `H8-08`..`H8-11` | `AB = BC = CD = DA`, `dot2(AC, BD) = 0` (`AC ⊥ BD`), riêng hình vuông có thêm 4 góc `90°` và `AC = BD` | `< 10⁻⁶` | PASS |
| **Thalès, Trung bình, Phân giác** | `H8-12`..`H8-16` | `AB/CD = num/den`, `cross2(MN, BC) = 0`, `AM/AB = AN/AC = MN/BC`, `MN = BC/2`, `∠BAD = ∠DAC` và `BD/DC = AB/AC` | `< 10⁻⁶` | PASS |
| **Mặt phẳng `Oxy` & Đồ thị** | `H8-17`..`H8-20` | `dot2(Ox, Oy) = 0`, `svgToMath(mathToSvg(x, y)) = (x, y)`, `y_A = ax_A + b`, `y_B = ax_B + b`, chặn `a = 0`, phân loại chính xác cắt nhau / song song / trùng nhau | `< 10⁻⁸` | PASS |
| **Tam giác đồng dạng & Vị tự** | `H8-21`..`H8-25` | `A'B'/AB = A'C'/AC = B'C'/BC = k`, các góc tương ứng bằng nhau, `O, P, P'` thẳng hàng và `OP' = k · OP` (`k = 2`, `k = 0.5`) | `< 10⁻⁵` | PASS |
| **Pythagore & Tam giác vuông** | `H8-26`..`H8-28` | `∠A = 90°`, `S₁ + S₂ = 3² + 4² = 9 + 16 = 25 = 5² = S₃`, `CH ⊥ AB`, `H ∈ AB`, `AH + HB = AB` (`3,6 + 6,4 = 10 cm`) | `< 10⁻⁶` | PASS |
| **Hình chóp đều không gian 3D** | `H8-29`..`H8-31` | Kiểm tra trực tiếp trong 3D: đáy tam giác đều / hình vuông chuẩn, `SA = SB = SC (= SD)`, `dot3(SO, cạnh đáy) = 0`, `dot3(SM, CD) = 0`, `SO² + OM² = SM²`, `SM < SC`, cạnh khuất nét đứt từ pháp tuyến mặt 3D | `< 10⁻⁶` | PASS |

---

## 3. Kiểm thử hoạt ảnh dụng cụ, SVG, Giọng đọc & Hồi quy

- **Độ sạch SVG 100% khung hình:** Toàn bộ `31` bài Toán 8 (`490` bước chính cùng toàn bộ bước của các biến thể phụ) được kết xuất tại trạng thái động (`progress = 0.5`, `showTools = true`) và trạng thái hoàn thành (`cursor = steps.length`), xác nhận **không xuất hiện bất kỳ giá trị `NaN`, `undefined` hoặc `Infinity` nào**, và tất cả đều kết thúc bằng thẻ tổng kết `Đã hoàn thành bài dựng`.
- **Thuyết minh tiếng Việt (`VoiceGuide`):** Mọi bước trong cả `31` bài đều có `speechText` tiếng Việt tự nhiên (`≥ 10` ký tự), chuẩn hóa ký hiệu hình học (`∥`, `⊥`, `∽`, `°`, `cm`, `²`), chỉ chọn giọng `vi-VN` và đồng bộ khóa bước ở chế độ `Tự động vẽ`.
- **Toàn màn hình & Zoom SVG:** Hoạt động đồng nhất trên các bài Toán 8 (`#H8-04`, `#H8-20`, `#H8-30`), hỗ trợ thu phóng `100% ↔ 125%..250%` không làm lệch tọa độ hình học.
- **Kiểm thử hồi quy liên khối:**
  - Khối 6: `33/33` bài hoạt động bình thường.
  - Khối 7: `37/37` bài giữ nguyên trạng thái `Đã nghiệm thu` (`approved`).
  - Khối 9: Giữ nguyên duy nhất `H9-28`.
