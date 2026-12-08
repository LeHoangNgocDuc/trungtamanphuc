# BÁO CÁO NGHIỆM THU BÀI DỰNG HÌNH H7-03

- **Mã bài:** `H7-03`
- **Tên bài:** Dựng tia phân giác của một góc bằng thước và compa
- **Lớp / Chương:** Lớp 7 · Chương III – Góc và đường thẳng song song
- **Nguồn kiến thức:** Toán 7 – *Kết nối tri thức với cuộc sống* – Tập 1 – Bài 8: *Góc ở vị trí đặc biệt. Tia phân giác của một góc*.
- **Lưu ý sư phạm:** Quy trình dựng tia phân giác bằng thước thẳng và compa là **kịch bản thực hành bổ trợ** dựa trên kiến thức tia phân giác, không trình bày như phần trích nguyên văn SGK.
- **Đề bài mẫu:** Cho góc `xOy` có số đo `60°`. Dùng thước thẳng và compa dựng tia phân giác `OP`.

---

## 1. Kiểm chứng toán học và hình học Euclid

Toàn bộ tọa độ được tính toán tự động trên hệ tọa độ SVG `960 × 650` từ dữ kiện gốc, không gán thủ công tọa độ điểm `P`:

| Đại lượng / Quan hệ | Giá trị tính toán thực tế | Điều kiện bắt buộc | Kết quả |
|---|---|---|---|
| Đỉnh góc `O` | `(310, 405)` | Đỉnh chung của `Ox`, `Oy`, `OP` | Đạt |
| Bán kính cung đầu `r` | `160` đơn vị SVG | `M ∈ Ox`, `N ∈ Oy` | Đạt |
| Độ dài `OM`, `ON` | `OM = 160.000`, `ON = 160.000` | `OM = ON = r` (sai số `< 10⁻¹²`) | Đạt |
| Độ dài dây `MN` | `MN = 160.000` (`MN / 2 = 80.000`) | Điều kiện giao cắt hai đường tròn | Đạt |
| Bán kính hai cung sau `s` | `157` đơn vị SVG | `s = 157 > MN / 2 = 80` (2 giao điểm phân biệt) | Đạt |
| Tọa độ giao điểm `P` | `(546.990, 268.174)` | Chọn bằng phân tích cơ sở vectơ `(u_Ox, u_Oy)` độc lập tọa độ màn hình | Đạt |
| Độ dài `MP`, `NP` | `MP = 157.000`, `NP = 157.000` | `MP = NP = s` (sai số `< 10⁻¹²`) | Đạt |
| Vị trí điểm `P` | `α > 0, β > 0` trong hệ `(u_Ox, u_Oy)`; `OP ≈ 273.653` | Nằm hoàn toàn trong góc `xOy` và không trùng `O` | Đạt |
| Số đo các góc | `∠xOP = 30.000°`, `∠POy = 30.000°`, `∠xOy = 60.000°` | `∠xOP = ∠POy = 30°` | Đạt |

---

## 2. Danh mục đầy đủ 31 bước đơn thao tác (`01/31` → `31/31`)

Mỗi bước chỉ thực hiện **01 hành động chính**, tách riêng hoàn toàn thao tác đặt dụng cụ, chỉnh khẩu độ/xoay dụng cụ, kẻ nét và nhấc dụng cụ:

1. **01/31 – Chấm điểm O:** Bút chì tiếp cận, chạm nhẹ tạo điểm `O`.
2. **02/31 – Đặt thước qua O:** Thước thẳng dịch chuyển vào vị trí nằm ngang qua `O`.
3. **03/31 – Kẻ tia Ox:** Bút chì kéo nét tia `Ox` đồng bộ tuyệt đối với đầu chì.
4. **04/31 – Đánh dấu X:** Chấm và hiện nhãn điểm `X` trên tia `Ox`.
5. **05/31 – Xoay thước:** Thước quay mượt quanh chốt `O` đến góc `60°` so với `Ox`.
6. **06/31 – Kẻ tia Oy:** Bút chì kéo tia `Oy` chung gốc `O`, tạo góc `xOy = 60°`.
7. **07/31 – Đánh dấu Y:** Chấm và hiện nhãn điểm `Y` trên tia `Oy`.
8. **08/31 – Nhấc thước ra:** Thước nâng khỏi mặt giấy và dịch ra ngoài vùng vẽ.
9. **09/31 – Đặt compa tại O:** Mũi kim compa hạ trùng khít đỉnh `O`.
10. **10/31 – Mở compa:** Giữ kim tại `O`, mở chân chì đạt bán kính `r = 160`.
11. **11/31 – Quay cung tâm O:** Quay chân chì liên tục từ `Ox` sang `Oy` tạo cung nét đứt mảnh.
12. **12/31 – Đánh dấu M:** Làm nổi bật và chấm giao điểm `M` trên `Ox`.
13. **13/31 – Đánh dấu N:** Làm nổi bật và chấm giao điểm `N` trên `Oy`.
14. **14/31 – Nhấc compa khỏi O:** Nâng thẳng compa khỏi `O`, giữ nguyên độ mở `r = 160`.
15. **15/31 – Đặt compa tại M:** Đưa mũi kim compa hạ đúng vào điểm `M`.
16. **16/31 – Chỉnh độ mở mới:** Điều chỉnh sang khẩu độ `s = 157` (`s > MN/2 = 80`) kèm thước đo khẩu độ trực quan.
17. **17/31 – Vẽ cung tâm M:** Quay cung nét đứt mảnh bên trong miền góc `xOy`.
18. **18/31 – Nhấc compa khỏi M:** Nhấc nhẹ compa khỏi `M`, khóa cố định khẩu độ `s = 157`.
19. **19/31 – Dời compa sang N:** Di chuyển mượt từ `M` sang `N` trên không bằng phép tịnh tiến thuần (bảo toàn chính xác bán kính `s = 157` ở mọi khung hình).
20. **20/31 – Vẽ cung tâm N:** Quay cung thứ hai bán kính `s = 157` cắt cung tâm `M`.
21. **21/31 – Đánh dấu P:** Chấm và gắn nhãn giao điểm `P` nằm trong góc `xOy`.
22. **22/31 – Cất compa:** Nhấc và đưa compa ra khỏi vùng dựng hình.
23. **23/31 – Đặt thước qua O và P:** Thước tịnh tiến và xoay để mép kẻ đi qua đúng `O` và `P`.
24. **24/31 – Kẻ tia OP:** Đầu chì chạy từ `O` qua `P`, xuất hiện tia phân giác `OP` nét liền đậm.
25. **25/31 – Đánh dấu góc xOP:** Vẽ cung ký hiệu góc nhỏ thứ nhất kèm gạch đánh dấu bằng nhau.
26. **26/31 – Đánh dấu góc POy:** Vẽ cung ký hiệu góc nhỏ thứ hai thống nhất ký hiệu với góc thứ nhất.
27. **27/31 – Đặt thước đo góc tại O:** Đặt tâm thước đo góc trùng đỉnh `O`.
28. **28/31 – Căn vạch 0°:** Xoay thước đo góc để vạch `0°` trùng khít tia `Ox`.
29. **29/31 – Kiểm tra góc xOP:** Tô nổi bật miền `0° → 30°`, hiển thị nhãn `∠xOP = 30°`.
30. **30/31 – Kiểm tra góc POy:** Tô nổi bật miền `30° → 60°`, xác nhận `∠POy = 30°`.
31. **31/31 – Hoàn thành bài dựng:** Thước đo góc thu cất, các nét phụ mờ dần, hiển thị bảng kết luận kiểm tra cuối (`∠xOP = 30°`, `∠POy = 30°`, `∠xOy = 60°`, `OP là tia phân giác của góc xOy`).

---

## 3. Ảnh chụp SVG các pha chính của bài H7-03

Các ảnh chụp trực tiếp từ bộ kết xuất SVG của bài `H7-03` được lưu tại `docs/previews/h7-03/`:

### Pha 1 – Dựng hai cạnh góc `xOy = 60°` (Bước 01–07)
![Pha 1 - Góc xOy](./previews/h7-03/01_goc_xOy.svg)

### Pha 2 – Quay cung tròn tâm `O` bán kính `r = 160` cắt `Ox, Oy` tại `M, N` (Bước 09–13)
![Pha 2 - Cung tâm O](./previews/h7-03/02_quay_cung_tam_O.svg)

### Pha 3 – Dời compa từ `M` sang `N` giữ nguyên bán kính `s = 157` (Bước 18–19)
![Pha 3 - Dời compa M sang N](./previews/h7-03/03_doi_compa_M_sang_N.svg)

### Pha 4 – Hai cung tâm `M, N` giao nhau tại `P` trong miền trong góc `xOy` (Bước 20–21)
![Pha 4 - Giao điểm P](./previews/h7-03/04_hai_cung_cat_tai_P.svg)

### Pha 5 – Đặt thước qua `O, P` và kẻ tia phân giác `OP` (Bước 23–24)
![Pha 5 - Kẻ tia phân giác OP](./previews/h7-03/05_ke_tia_phan_giac_OP.svg)

### Pha 6 – Kiểm tra bằng thước đo góc: `∠xOP = 30°` và `∠POy = 30°` (Bước 27–30)
![Pha 6 - Kiểm tra thước đo góc](./previews/h7-03/06_kiem_tra_thuoc_do_goc.svg)

### Pha 7 – Hoàn thành bài dựng (ẩn nét phụ sạch đẹp & bật lại nét phụ khi giảng bài)
![Pha 7a - Hình hoàn thành sạch đẹp](./previews/h7-03/07_hoan_thanh_sach_dep.svg)

![Pha 7b - Bật lại nét phụ để giải thích giao điểm](./previews/h7-03/08_hoan_thanh_hien_net_phu.svg)

---

## 4. Kết quả kiểm thử bắt buộc

Lệnh `npm run verify` thực thi thành công 100%:

1. **Kiểm tra cú pháp & liên kết module (`npm run check`):** Đạt `32/32` tệp nguồn ES Modules.
2. **Bộ kiểm thử tự động (`npm test`):** Đạt **`67/67` bài kiểm thử (`0` lỗi)**, bao gồm:
   - Giữ nguyên toàn bộ `59/59` bài kiểm thử gốc của hệ thống V2.1 và V3.0 (không sửa hoặc bỏ bất kỳ bài kiểm thử cũ nào).
   - Bổ sung `08` nhóm kiểm thử chuyên biệt cho `H7-03` trong `tests/h7-03-bisector.test.mjs`:
     - Xác nhận đủ 31 bước đơn thao tác, đúng tiêu đề, lời giáo viên, cảnh báo và nguồn SGK.
     - Chứng minh `OM = ON = 160`, `s = 157 > MN/2 = 80`, `MP = NP = 157`.
     - Chứng minh `P` nằm hoàn toàn trong góc `xOy`, không trùng `O`, thuật toán chọn `P` bất biến khi xoay hệ tọa độ từ `0°` đến `360°`.
     - Xác nhận `∠xOP = ∠POy = 30°`, `∠xOy = 60°` với sai số `< 10⁻⁷`.
     - Quét toàn bộ 31 bước qua nhiều mốc nội suy trung gian (`0 → 1`), cả bật/tắt nét phụ và dụng cụ: không phát sinh `NaN`, `undefined`, hoặc `Infinity`.
     - Kiểm tra khoảng cách mũi kim – đầu chì compa bằng đúng `157.000000` ở toàn bộ 21 mốc thời gian trong pha nhấc khỏi `M` và dời `M → N`.
     - Kiểm tra tọa độ đầu bút chì / chân chì compa trùng khít điểm cuối nét đang vẽ ở tất cả các bước kẻ tia (`Ox`, `Oy`, `OP`), quay cung (`O`, `M`, `N`) và đánh dấu góc (`∠xOP`, `∠POy`).
     - Kiểm thử tích hợp DOM với `index.html` và `src/guide/app.js`: chuyển tab Lớp 7 → `H7-03`, chạy trọn vẹn `01/31 → 31/31`, nút `Bước trước`, `Bước tiếp theo`, `Xem lại bước này`, `Tự động vẽ`, `Tạm dừng`, `Dựng lại từ đầu`, chọn tốc độ và bật/tắt `Nét phụ` / `Dụng cụ`.
3. **Kiểm tra bản build Vercel (`npm run build`):** Tạo thư mục tĩnh `dist/` thành công, không lỗi.

---

## 5. Danh sách tệp mã nguồn đã thay đổi / bổ sung

- **Thêm mới:**
  - `src/data/lessons/H7-03.js`: Module độc lập định nghĩa dữ kiện hình học, kiểm chứng toán học và kịch bản 31 bước cho bài `H7-03`.
  - `tests/h7-03-bisector.test.mjs`: Bộ kiểm thử tự động chuyên sâu cho toán học, đồng bộ diễn hoạt và giao diện `H7-03`.
  - `docs/NGHIEM_THU_H7-03.md` & `docs/previews/h7-03/*.svg`: Tài liệu nghiệm thu và ảnh chụp các pha dựng hình chính.
- **Cập nhật (bảo toàn 100% tính năng cũ):**
  - `src/core/geometry.js`: Bổ sung các hàm vectơ chọn giao điểm phân giác độc lập hệ trục (`selectBisectorIntersection`, `isStrictlyInsideConvexAngle`, `angleBetweenRaysDeg`, `verifyAngleBisector`).
  - `src/data/demos.js`: Tích hợp `createH703BisectorLesson()` cho mã `H7-03`, giữ nguyên `H6-13`, `H8-13`, `H9-28`.
  - `src/guide/engine.js`: Bổ sung diễn hoạt nhấc/dời/hạ dụng cụ không biến dạng tỉ lệ, xoay thước quanh chốt cố định, thước đo góc tô miền kiểm tra `0°–30°–60°`, ký hiệu góc bằng nhau đồng bộ đầu chì, làm mờ nét phụ ở bước kết thúc và giữ nguyên tương thích cho các bài còn lại.
  - `index.html`, `src/guide/app.js`, `src/guide/style.css`: Tối ưu riêng giao diện giảng dạy bài `H7-03` (bộ đếm `01/31`, thẻ đề bài mẫu, chữ hướng dẫn lớn dễ đọc, nút `Tạm dừng` độc lập, danh sách kết luận 4 ý, responsive trên màn hình nhỏ).

---

## 6. Hạn chế còn lại và lưu ý khi nghiệm thu

1. **Kiểm tra trực tiếp trên trình duyệt thực tế:** Trong phiên làm việc này, công cụ điều khiển Chrome tự động chưa kết nối được vào trình duyệt Chrome trên máy do Chrome chưa bật cờ `chrome://inspect/#remote-debugging` sau khi khởi động lại máy. Giáo viên cần kiểm tra trực tiếp trên trình duyệt Chrome/Edge máy tính và màn hình điện thoại thực tế tại `http://localhost:5173/#H7-03`. Không tuyên bố cứng đạt `60fps` trên mọi cấu hình phần cứng khi chưa đo đạc trên thiết bị lớp học.
2. **Phạm vi bài học:** Theo đúng yêu cầu giai đoạn thử nghiệm, chỉ duy nhất bài `H7-03` được nâng cấp lên chuẩn 31 bước đơn thao tác; 3 bài mẫu cũ (`H6-13`, `H8-13`, `H9-28`) giữ nguyên, 153 mã bài còn lại trong mục lục giữ trạng thái chờ biên soạn.
3. **Tỉ lệ hiển thị:** Quy ước `50 đơn vị SVG = 1 cm` là tỉ lệ hình học nội bộ trên mặt phẳng bản vẽ, không đồng nhất với milimét vật lý trên màn chiếu hoặc màn hình chưa hiệu chuẩn DPI.
