# BẢNG THEO DÕI TIẾN ĐỘ & NGHIỆM THU DỰNG HÌNH TOÁN 7 (37/37 BÀI)

- **Bộ sách đối chiếu:** SGK Toán 7 – *Kết nối tri thức với cuộc sống* (Tập 1 & Tập 2)
- **Nguyên tắc:** Giữ nguyên 100% phong cách giao diện, bộ dụng cụ, toàn màn hình và thuyết minh tiếng Việt của lớp 6.
- **Trạng thái tổng thể:** Toàn bộ **37/37 mã bài Toán 7 (`H7-01` → `H7-37`)** đã được giáo viên **chính thức nghiệm thu** (ngày 2026-12-03), đạt **106/106 test (`npm.cmd run verify`)** và đã build cập nhật vào `dist/`.
- **Mốc Git các đợt:**
  - `4a07aa3`: Xác nhận nghiệm thu `H7-21`.
  - `a9b45e6`: Hoàn thành `H7-01`.
  - `8613d4d`: Hoàn thành Đợt A (`H7-02`, `H7-04`..`H7-07`) + mở rộng engine dùng chung.
  - `2ad00db`: Hoàn thành Đợt B (`H7-08`..`H7-13` – Tam giác bằng nhau).
  - `c84d3f5`: Hoàn thành Đợt C (`H7-14`..`H7-20` – Tam giác đặc biệt & gấp giấy).
  - `1bd4156`: Hoàn thành Đợt D (`H7-22`..`H7-33` – Quan hệ yếu tố trong tam giác & đồng quy).
  - *(Commit hiện tại)*: Hoàn thành Đợt E (`H7-34`..`H7-37` – Biểu đồ & hình khối) + báo cáo hoàn thiện.

---

## Tổng hợp trạng thái (37 mã bài SGK)

| Trạng thái | Số lượng | Mã bài |
| --- | ---: | --- |
| **Đã nghiệm thu** | 37 | Toàn bộ `H7-01` → `H7-37` (giáo viên nghiệm thu ngày 2026-12-02 & 2026-12-03) |
| **Chờ giáo viên nghiệm thu** | 0 | — |
| **Đang phát triển / Cần sửa / Chưa thực hiện** | 0 | — |

---

## Bảng tổng hợp kiểm thử theo từng đợt

| Đợt | Phạm vi mã bài | Tệp kiểm thử | Kết quả kiểm thử |
| --- | --- | --- | --- |
| Đợt A | `H7-01`..`H7-07` | `tests/grade7-groupA.test.mjs`, `tests/h7-01-vertical-angles.test.mjs`, `tests/h7-03-bisector.test.mjs` | **Đạt** (góc đối đỉnh, kề bù `180°`, phân giác, song song `u×v = 0`, đồng vị/so le trong) |
| Đợt B | `H7-08`..`H7-13` | `tests/grade7-groupB.test.mjs` | **Đạt** (BĐT tam giác, `c.c.c`, `c.g.c`, `g.c.g`, chép hình đo–dời compa) |
| Đợt C | `H7-14`..`H7-21` | `tests/grade7-groupC.test.mjs`, `tests/h7-21-perpendicular-bisector.test.mjs` | **Đạt** (tam giác vuông/Pythagore, cân, đều `60°`, gấp giấy `H7-20`, trung trực `H7-21`) |
| Đợt D | `H7-22`..`H7-33` | `tests/grade7-groupD.test.mjs` | **Đạt** (chiếu vuông góc, đường xiên, trọng tâm `2:1`, nội tiếp, ngoại tiếp, trực tâm 3 loại tam giác) |
| Đợt E & Tổng hợp | `H7-34`..`H7-37` + đủ 37 bài | `tests/grade7-groupE.test.mjs` | **Đạt** (quạt tròn `360°`, tọa độ đoạn thẳng, hình hộp/lập phương/lăng trụ nét đứt, `37/37` khớp mục lục) |
| Hồi quy toàn dự án | Lớp 6 (`33` bài), Lớp 8–9, Voice, Fullscreen, Zoom, Classic | Toàn bộ `tests/*.test.mjs` | **Đạt 106/106 test** · Build `dist/` thành công |

*(Xem chi tiết từng mã bài, số bước, phân loại nguồn SGK và các ghi nhận còn tồn tại trong [BAO_CAO_HOAN_THIEN_TOAN_7.md](./BAO_CAO_HOAN_THIEN_TOAN_7.md).)*
