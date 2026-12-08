# BÁO CÁO KIỂM THỬ HÌNH HỌC & HOẠT ẢNH TOÁN 9

## 1. Kết quả chạy bộ kiểm thử tự động toàn dự án

```powershell
npm.cmd run verify
```

- **Kiểm tra cú pháp & liên kết ES Modules (`scripts/check.mjs`):** **`109 / 109` tệp nguồn hợp lệ**.
- **Tổng số ca kiểm thử (`node --test tests/*.test.mjs`):** **`139 / 139 PASS` (`0 FAIL`)**.
- **Đóng gói tĩnh (`scripts/build.mjs`):** Đóng gói hoàn chỉnh vào `dist/` (HTML, CSS, ES modules, không phụ thuộc CDN).

### Các tệp kiểm thử chuyên biệt cho Toán 9
1. `tests/grade9-core.test.mjs`: Kiểm thử `lineCircleIntersections`, `tangentLineAtPoint`, `tangentPointsFromExternal` (chặn điểm trong/trên đường tròn), `rotatePointAround`, `sampleParabolaPoints` (chặn `a = 0`), compa quay 360°, `curve`, `hatchSector`, `hatchAnnulus`.
2. `tests/grade9-batch1-5.test.mjs`: Kiểm thử Đợt 1 → Đợt 5 (`H9-01` → `H9-20`), kiểm tra đủ 3 biến thể `H9-02`, kiểm tra 9 bất biến của `H9-17`, kiểm tra trung điểm `M` của `OP` không xuất hiện trước bước kẻ trung trực `E, F`, và kiểm tra chặn dữ kiện sai (`OP ≤ R`, `d < R + r` ở `H9-19`...).
3. `tests/grade9-batch6-10.test.mjs`: Kiểm thử Đợt 6 → Đợt 10 (`H9-21` → `H9-43`), kiểm thử tổng hợp khớp 43/43 mã bài trong `src/data/catalog.js`, kiểm toán `verifyLabelLayout` không va chạm cho cả 43 bài + mọi biến thể, kiểm thử hồi quy bảo toàn `33` bài Lớp 6, `37` bài Lớp 7 (`Đã nghiệm thu`), `31` bài Lớp 8 (`Đã nghiệm thu`), giữ nguyên `W-11`/`W-12`, và kiểm thử UI tích hợp DOM cho `#H9-17`, biến thể `#H9-02`, biến thể `#H9-42` (`VoiceGuide` `vi-VN`, Zoom SVG, Fullscreen).

---

## 2. Ma trận kiểm chứng bất biến hình học Toán 9

| Phạm vi | Nội dung trọng tâm | Bất biến kiểm chứng tự động (`proof.verified === true`) | Trạng thái |
|---|---|---|---|
| `H9-01`..`H9-03` | Hệ thức lượng & giải tam giác vuông | `AB ⊥ AC` (`dot2 = 0`), `∠B + ∠C = 90°`, `tan α = BC / AB`, đủ 3 biến thể `H9-02` | PASS |
| `H9-04`..`H9-08` | Đường tròn, tâm từ 2 dây, đường kính & dây | `OA = OB = OC = R`, `AB = 2R`, `CD ⊥ AB` tại trung điểm `H`, `OH = OK = d ⇒ AB = CD = 2√(R² − d²)` | PASS |
| `H9-09`..`H9-12` | Cung, góc ở tâm, quạt tròn & vành khuyên | Cung nhỏ + cung lớn = `360°`, `∠AOB = deg°`, `S_quạt = πR²n/360`, `S_vành khuyên = π(R² − r²)` | PASS |
| `H9-13`..`H9-18` | Vị trí đường thẳng–đường tròn & 2 tiếp tuyến | Đếm đúng 0 / 2 / 1 giao điểm; `OT ⊥ Δ`; đủ 9 điều kiện `H9-17`, `PT₁ = PT₂`, `PO` phân giác | PASS |
| `H9-19`..`H9-24` | 5 vị trí tương đối hai đường tròn | Kiểm tra khoảng cách tâm `d` so với `R+r`, `|R−r|`, `0` và số giao điểm (0 / 1 / 2) khớp hoàn toàn | PASS |
| `H9-25`..`H9-31` | Góc nội tiếp, ngoại tiếp & nội tiếp tam giác | `∠ACB = 1/2 ∠AOB`, `∠ACB = 90°` chắn nửa tròn, đồng quy 3 trung trực tại `O`, 3 phân giác tại `I`, `ID = IE = IF` | PASS |
| `H9-32`..`H9-40` | Tứ giác nội tiếp, đa giác đều & phép quay | Tổng góc đối = `180°`, `AB // DC` (`AD = BC`), 6 bước `R` lục giác đều, `OA' = OA` và góc quay bảo toàn | PASS |
| `H9-41`..`H9-43` | Đồ thị hàm số `y = ax²` (`a ≠ 0`) | `y = ax²` trên mọi điểm bảng giá trị và 91 điểm mẫu, đối xứng qua `Oy` (`MH = HM'`), 2 biến thể `a > 0` / `a < 0` | PASS |

---

## 3. Kiểm tra bố trí nhãn (`verifyLabelLayout`), Voice & SVG toàn hệ thống

- **Kiểm tra nhãn (`labelPlan.js` + `verifyLabelLayout`):** Toàn bộ **43/43 bài** cùng các biến thể phụ đạt **0 vi phạm** đè nét chính, cung tròn, ký hiệu vuông góc, nhãn khác hay vượt khung bảng vẽ SVG (`960 × 650`, giữ hình nằm trên thẻ kết luận `y = 514..610`).
- **Thuyết minh tiếng Việt & độ sạch SVG:** Toàn bộ bước dựng (gồm tất cả biến thể) có `resolveStepSpeech(step).length >= 10` và kết xuất SVG ở cả trạng thái động (`progress = 0.5`) lẫn hoàn thành không chứa `NaN`, `undefined`, `Infinity`.
- **Hồi quy V3/V4/V4.1:** Các bài kiểm thử `v3-guided.test.mjs`, `fullscreen-voice.test.mjs`, `grade6-all.test.mjs`, `grade7-groupA..E`, `grade8-batch1..8`, `h6-10`, `h7-01`, `h7-03`, `h7-21`, `v41-upgrade.test.mjs` đều xanh 100%.
