# BẢNG THEO DÕI TIẾN ĐỘ & NGHIỆM THU DỰNG HÌNH TOÁN 9 (43/43 BÀI)

- **Dự án:** Smart Hình Học (`Smart_Hinh_Hoc_V3` – Kế thừa chuẩn V4.1 của Toán 6, 7, 8)
- **Bộ sách đối chiếu:** Toán 9 – *Kết nối tri thức với cuộc sống* (Tập 1 & Tập 2 – GDPT 2018; theo danh mục `src/data/catalog.js` – lưu ý thư mục làm việc không chứa tệp PDF SGK nên kịch bản gắn phân loại nguồn rõ ràng, không nhận nguyên văn SGK)
- **Tổng số mã bài Toán 9 đã triển khai:** **43 / 43 bài** (`H9-01` → `H9-43`, tổng cộng **786 bước đơn thao tác** ở cấu hình mặc định cùng các biến thể tương tác)
- **Trạng thái hiện tại:** Toàn bộ **43/43 bài** đã được giáo viên **nghiệm thu và phê duyệt triển khai chính thức** (`status: 'approved'`, `reviewStatus: 'Đã nghiệm thu'`, ngày 2026-12-04).
- **Bảo toàn các khối và phần mở rộng:**
  - Khối 6 (`33/33` bài `H6-01`..`H6-33`), Khối 7 (`37/37` bài `Đã nghiệm thu`), Khối 8 (`31/31` bài `Đã nghiệm thu`) bảo toàn 100%.
  - Hai mã mở rộng Web `W-11` và `W-12` trong nhóm `9-99` giữ nguyên trạng thái chưa kích hoạt.

---

## 1. Các mốc lưu phiên bản Git cục bộ (Checkpoint & 10 đợt)

| Đợt | Phạm vi mã bài | Nội dung trọng tâm | Commit Git | Kiểm thử |
|---|---|---|---|---|
| **Checkpoint** | `H6..H8` + nền V4.1 | Điểm lưu V4.1 trước khi lập trình Toán 9 (`v4.1-pre-grade9`) | `20ffc5c` | Đạt (`120/120`) |
| **Core V4.1** | Nền dùng chung Lớp 9 | Bổ sung hàm đường tròn/tiếp tuyến/parabol, `hatchSector`, `hatchAnnulus`, `curve`, trượt ê-ke tại tâm tiếp điểm | `6370a3d` | Đạt (`122/122`) |
| **Đợt 1** | `H9-01` → `H9-04` | Tam giác vuông lượng giác (3 biến thể `H9-02`), góc nâng đo chiều cao, quay compa 360° | `0e945b7` | Đạt (`123/123`) |
| **Đợt 2** | `H9-05` → `H9-08` | Tìm tâm đường tròn bằng trung trực hai dây, đường kính – dây cung, dây vuông góc & cách đều tâm | `f615043` | Đạt (`124/124`) |
| **Đợt 3** | `H9-09` → `H9-12` | Cung nhỏ/lớn, góc ở tâm theo số đo, hình quạt tròn (`hatchSector`), hình vành khuyên (`hatchAnnulus`) | `cedb6d6` | Đạt (`125/125`) |
| **Đợt 4** | `H9-13` → `H9-16` | Vị trí tương đối đường thẳng – đường tròn và dựng tiếp tuyến tại điểm `T` bằng ê-ke (`H9-16`) | `ee92a29` | Đạt (`126/126`) |
| **Đợt 5** | `H9-17` → `H9-20` | **Bài trọng tâm `H9-17` dựng 2 tiếp tuyến từ điểm ngoài `P`**, hai tiếp tuyến cắt nhau, rời ngoài, tiếp xúc ngoài | `7ba45ac` | Đạt (`127/127`) |
| **Đợt 6** | `H9-21` → `H9-24` | Hai đường tròn cắt nhau, tiếp xúc trong, đồng tâm, một đường tròn đựng đường tròn kia | `98690af` | Đạt (`133/133`) |
| **Đợt 7** | `H9-25` → `H9-28` | Góc nội tiếp, góc chắn nửa đường tròn `90°`, **nâng cấp V4.1 bài `H9-28`** (2 biến thể nhọn/tù) | `fa7b7d5` | Đạt (`134/134`) |
| **Đợt 8** | `H9-29` → `H9-33` | Đồng quy 3 trung trực, dựng đường tròn nội tiếp `H9-30`, đồng quy 3 phân giác, tứ giác – HCN – vuông nội tiếp | `ec90a58` | Đạt (`135/135`) |
| **Đợt 9** | `H9-34` → `H9-38` | Hình thang cân nội tiếp, đa giác đều chia `360°/n`, tam giác đều, hình vuông và lục giác đều nội tiếp | `641a2a8` | Đạt (`136/136`) |
| **Đợt 10** | `H9-39` → `H9-43` | Ngũ giác/bát giác đều (2 biến thể), phép quay quanh tâm, parabol `y = ax²` (`a > 0`/`a < 0`) và đối xứng qua `Oy` | `c73cdec` | Đạt (`139/139`) |

---

## 2. Bảng chi tiết 43 mã bài Toán 9 (`H9-01` → `H9-43`)

| Mã | Chương | Tên bài học | Phân loại nguồn | Số bước | Biến thể | Trạng thái |
|---|---|---|---|---:|---|---|
| `H9-01` | Chương IV | Vẽ tam giác vuông và xác định cạnh đối, cạnh kề, cạnh huyền | `sgk-supported` | 13 | Mặc định | Đã nghiệm thu |
| `H9-02` | Chương IV | Dựng tam giác vuông biết một cạnh và một góc nhọn | `sgk-supported` | 11 | **3** (`hypotenuse`, `adjacent`, `opposite`) | Đã nghiệm thu |
| `H9-03` | Chương IV | Vẽ hình xác định chiều cao và khoảng cách bằng góc nâng | `sgk-practice` | 13 | Mặc định | Đã nghiệm thu |
| `H9-04` | Chương V | Vẽ đường tròn biết tâm và bán kính bằng compa | `sgk-practice` | 10 | Mặc định | Đã nghiệm thu |
| `H9-05` | Chương V | Xác định tâm đường tròn bằng đường trung trực của hai dây | `sgk-supported` | 30 | Mặc định | Đã nghiệm thu |
| `H9-06` | Chương V | Vẽ và phân biệt bán kính, đường kính, dây cung | `sgk-practice` | 14 | Mặc định | Đã nghiệm thu |
| `H9-07` | Chương V | Vẽ dây cung vuông góc với một đường kính và trung điểm dây | `sgk-supported` | 17 | Mặc định | Đã nghiệm thu |
| `H9-08` | Chương V | Vẽ các dây cung có khoảng cách tới tâm cho trước hoặc bằng nhau | `sgk-supported` | 17 | Mặc định | Đã nghiệm thu |
| `H9-09` | Chương V | Vẽ cung nhỏ, cung lớn giữa hai điểm trên đường tròn | `sgk-practice` | 15 | Mặc định | Đã nghiệm thu |
| `H9-10` | Chương V | Vẽ góc ở tâm chắn một cung có số đo cho trước | `sgk-practice` | 14 | Mặc định | Đã nghiệm thu |
| `H9-11` | Chương V | Vẽ hình quạt tròn theo góc ở tâm và bán kính | `sgk-practice` | 14 | Mặc định | Đã nghiệm thu |
| `H9-12` | Chương V | Vẽ hình vành khuyên theo hai bán kính | `sgk-practice` | 14 | Mặc định | Đã nghiệm thu |
| `H9-13` | Chương V | Vẽ đường thẳng không cắt đường tròn (`d > R`) | `sgk-practice` | 11 | Mặc định | Đã nghiệm thu |
| `H9-14` | Chương V | Vẽ đường thẳng cắt đường tròn tại hai điểm (`d < R`) | `sgk-practice` | 14 | Mặc định | Đã nghiệm thu |
| `H9-15` | Chương V | Vẽ đường thẳng tiếp xúc đường tròn tại một điểm (`d = R`) | `sgk-practice` | 12 | Mặc định | Đã nghiệm thu |
| `H9-16` | Chương V | Dựng tiếp tuyến tại một điểm thuộc đường tròn bằng vuông góc bán kính | `sgk-practice` | 13 | Mặc định | Đã nghiệm thu |
| `H9-17` | Chương V | Dựng tiếp tuyến từ điểm nằm ngoài đường tròn | `sgk-practice` | 30 | Mặc định | Đã nghiệm thu |
| `H9-18` | Chương V | Vẽ hai tiếp tuyến của đường tròn cắt nhau tại một điểm | `sgk-supported` | 26 | Mặc định | Đã nghiệm thu |
| `H9-19` | Chương V | Vẽ hai đường tròn rời nhau ở ngoài (`d > R + r`) | `sgk-practice` | 15 | Mặc định | Đã nghiệm thu |
| `H9-20` | Chương V | Vẽ hai đường tròn tiếp xúc ngoài (`d = R + r`) | `sgk-practice` | 18 | Mặc định | Đã nghiệm thu |
| `H9-21` | Chương V | Vẽ hai đường tròn cắt nhau tại hai điểm (`\|R−r\| < d < R+r`) | `sgk-practice` | 18 | Mặc định | Đã nghiệm thu |
| `H9-22` | Chương V | Vẽ hai đường tròn tiếp xúc trong (`d = R − r`) | `sgk-practice` | 18 | Mặc định | Đã nghiệm thu |
| `H9-23` | Chương V | Vẽ hai đường tròn đồng tâm (`d = 0, R ≠ r`) | `sgk-practice` | 13 | Mặc định | Đã nghiệm thu |
| `H9-24` | Chương V | Vẽ hai đường tròn không cắt nhau, một đường tròn chứa đường tròn kia | `sgk-practice` | 15 | Mặc định | Đã nghiệm thu |
| `H9-25` | Chương IX | Vẽ góc nội tiếp chắn một cung đường tròn | `sgk-practice` | 16 | Mặc định | Đã nghiệm thu |
| `H9-26` | Chương IX | Vẽ các góc nội tiếp cùng chắn một cung | `sgk-supported` | 17 | Mặc định | Đã nghiệm thu |
| `H9-27` | Chương IX | Vẽ góc nội tiếp chắn nửa đường tròn (`90°`) | `sgk-supported` | 15 | Mặc định | Đã nghiệm thu |
| `H9-28` | Chương IX | Vẽ đường tròn ngoại tiếp một tam giác *(Nâng cấp V4.1)* | `sgk-practice` | 33 | **2** (`acute`, `obtuse`) | Đã nghiệm thu |
| `H9-29` | Chương IX | Xác định tâm ngoại tiếp từ các đường trung trực của tam giác | `sgk-supported` | 47 | Mặc định | Đã nghiệm thu |
| `H9-30` | Chương IX | Vẽ đường tròn nội tiếp một tam giác | `sgk-practice` | 27 | Mặc định | Đã nghiệm thu |
| `H9-31` | Chương IX | Xác định tâm nội tiếp từ các đường phân giác của tam giác | `sgk-supported` | 30 | Mặc định | Đã nghiệm thu |
| `H9-32` | Chương IX | Vẽ tứ giác nội tiếp đường tròn | `sgk-practice` | 16 | Mặc định | Đã nghiệm thu |
| `H9-33` | Chương IX | Vẽ hình chữ nhật, hình vuông nội tiếp đường tròn | `sgk-supported` | 17 | **2** (`rectangle`, `square`) | Đã nghiệm thu |
| `H9-34` | Chương IX | Vẽ hình thang cân nội tiếp đường tròn | `sgk-supported` | 17 | Mặc định | Đã nghiệm thu |
| `H9-35` | Chương IX | Vẽ đa giác đều nội tiếp đường tròn bằng chia đều góc ở tâm | `sgk-practice` | 19 | Mặc định | Đã nghiệm thu |
| `H9-36` | Chương IX | Vẽ tam giác đều nội tiếp đường tròn | `sgk-supported` | 18 | Mặc định | Đã nghiệm thu |
| `H9-37` | Chương IX | Vẽ hình vuông nội tiếp đường tròn | `sgk-supported` | 19 | Mặc định | Đã nghiệm thu |
| `H9-38` | Chương IX | Vẽ lục giác đều nội tiếp đường tròn | `sgk-practice` | 30 | Mặc định | Đã nghiệm thu |
| `H9-39` | Chương IX | Biểu diễn ngũ giác đều, bát giác đều nội tiếp | `sgk-supported` | 19 | **2** (`pentagon`, `octagon`) | Đã nghiệm thu |
| `H9-40` | Chương IX | Quay các đỉnh đa giác đều quanh tâm theo một góc cho trước | `web-extension` | 24 | Mặc định | Đã nghiệm thu |
| `H9-41` | Chương VI | Vẽ hệ trục và chấm các điểm thuộc đồ thị `y = ax²` | `sgk-practice` | 11 | **2** (`pos`, `neg`) | Đã nghiệm thu |
| `H9-42` | Chương VI | Vẽ đường parabol `y = ax²` đi qua các điểm từ bảng giá trị | `sgk-practice` | 12 | **2** (`pos`, `neg`) | Đã nghiệm thu |
| `H9-43` | Chương VI | Dựng các cặp điểm đối xứng qua trục tung của đồ thị parabol | `sgk-supported` | 14 | Mặc định | Đã nghiệm thu |
| `W-11` | `9-99` (Mở rộng) | Dựng ngũ giác đều bằng thước thẳng và compa | `—` | — | — | Giữ nguyên chưa kích hoạt |
| `W-12` | `9-99` (Mở rộng) | Vẽ đa giác đều `n` cạnh theo góc ở tâm `360°/n` | `—` | — | — | Giữ nguyên chưa kích hoạt |
