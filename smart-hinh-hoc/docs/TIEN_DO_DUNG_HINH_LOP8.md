# TIẾN ĐỘ DỰNG HÌNH LỚP 8 – SMART HÌNH HỌC V4

- **Dự án:** Smart Hình Học (`Smart_Hinh_Hoc_V3` – Khuôn mẫu V4 đồng nhất Lớp 6 & Lớp 7)
- **Bộ sách đối chiếu:** Toán 8 – *Kết nối tri thức với cuộc sống* (Tập 1 & Tập 2 – GDPT 2018)
- **Tổng số mã bài Toán 8 đã triển khai:** **31 / 31 bài** (`H8-01` → `H8-31`, tổng cộng **490 bước dựng đơn thao tác** cùng các biến thể tương tác)
- **Trạng thái phê duyệt:** Toàn bộ 31/31 bài đã được giáo viên nghiệm thu chính thức (`status: 'approved'`, `reviewStatus: 'Đã nghiệm thu'`).
- **Bảo toàn các khối khác:** Khối 6 (`33/33` bài), Khối 7 (`37/37` bài `Đã nghiệm thu` tại commit `74032e1`), Khối 9 (`H9-28` nguyên vẹn, không tự lập trình thêm bài Lớp 9), các mã mở rộng `W-09`, `W-10` giữ nguyên trạng thái chờ giai đoạn mở rộng.

---

## 1. Các mốc lưu phiên bản Git theo 8 đợt triển khai

| Đợt | Phạm vi mã bài | Nội dung trọng tâm | Commit Git cục bộ | Kết quả kiểm thử |
|---|---|---|---|---|
| **Đợt 1** | `H8-01` → `H8-04` | Tứ giác, hình thang cân, **bài mẫu chuẩn `H8-04` (28 bước)** + mở rộng `parallelMarks`, `coordGrid`, `3D` helpers | `e0d67f5` | Đạt (`107/107`) |
| **Đợt 2** | `H8-05` → `H8-08` | Hình bình hành qua hai đường chéo, hình chữ nhật, hình thoi biết cạnh và góc | `38ef1cc` | Đạt (`108/108`) |
| **Đợt 3** | `H8-09` → `H8-11` | Hình thoi qua hai đường chéo vuông góc, hình vuông biết cạnh / đường chéo | `7fa8dc5` | Đạt (`109/109`) |
| **Đợt 4** | `H8-12` → `H8-16` | Tỉ số đoạn thẳng, Định lí Thalès (2 biến thể), 1 & 3 đường trung bình, tính chất phân giác | `292759f` | Đạt (`110/110`) |
| **Đợt 5** | `H8-17` → `H8-20` | Hệ trục tọa độ `Oxy`, biểu diễn điểm (2 biến thể), đồ thị `y = ax + b`, vị trí tương đối 2 đường thẳng (3 biến thể) | `b2c77ab` | Đạt (`111/111`) |
| **Đợt 6** | `H8-21` → `H8-24` | Ba trường hợp đồng dạng `g.g`, `c.c.c`, `c.g.c` và đường song song tạo tam giác đồng dạng | `13dae51` | Đạt (`112/112`) |
| **Đợt 7** | `H8-25` → `H8-28` | Đồng dạng phối cảnh phóng to/thu nhỏ, Định lí Pythagore `3² + 4² = 5²`, đường cao & hình chiếu cạnh huyền | `70ff944` | Đạt (`113/113`) |
| **Đợt 8** | `H8-29` → `H8-31` | Hình chóp tam giác đều `S.ABC`, hình chóp tứ giác đều `S.ABCD` và phân biệt chiều cao `SO` – trung đoạn `SM` (tọa độ 3D chuẩn) | `7fd36f6` | Đạt (`116/116`) |

---

## 2. Bảng tổng hợp chi tiết 31 bài mô phỏng Toán 8

| Mã bài | Chương | Tên bài học mô phỏng | Phân loại nguồn | Nguồn đối chiếu SGK KNTT | Số bước | Biến thể | Kiểm thử | Trạng thái |
|---|---|---|---|---|---:|---:|---|---|
| `H8-01` | Chương III | Vẽ tứ giác và hai đường chéo | `SGK – Kiến thức` | Tập 1 – Bài 10 (tr. 48–51): Tứ giác | 13 | 1 | PASS | Đã nghiệm thu |
| `H8-02` | Chương III | Vẽ hình thang cân | `SGK – Kiến thức` | Tập 1 – Bài 11 (tr. 52–56): Hình thang cân | 17 | 1 | PASS | Đã nghiệm thu |
| `H8-03` | Chương III | Vẽ hình thang cân và hai đường chéo | `SGK – Kiến thức` | Tập 1 – Bài 11 (tr. 52–56): Hình thang cân | 16 | 1 | PASS | Đã nghiệm thu |
| `H8-04` | Chương III | Dựng hình bình hành biết hai cạnh kề và một góc *(Mẫu chuẩn)* | `SGK – Thực hành` | Tập 1 – Bài 12 (tr. 57–61): Hình bình hành | **28** | 1 | PASS | Đã nghiệm thu |
| `H8-05` | Chương III | Dựng hình bình hành bằng hai đường chéo | `SGK – Kiến thức` | Tập 1 – Bài 12 (tr. 57–61): Hình bình hành | 18 | 1 | PASS | Đã nghiệm thu |
| `H8-06` | Chương III | Vẽ hình chữ nhật biết chiều dài và chiều rộng | `SGK – Thực hành` | Tập 1 – Bài 13 (tr. 62–66): Hình chữ nhật | 18 | 1 | PASS | Đã nghiệm thu |
| `H8-07` | Chương III | Dựng hình chữ nhật từ hai đường chéo | `SGK – Kiến thức` | Tập 1 – Bài 13 (tr. 62–66): Hình chữ nhật | 16 | 1 | PASS | Đã nghiệm thu |
| `H8-08` | Chương III | Dựng hình thoi biết cạnh và một góc | `SGK – Thực hành` | Tập 1 – Bài 14 (tr. 67–72): Hình thoi và hình vuông | 17 | 1 | PASS | Đã nghiệm thu |
| `H8-09` | Chương III | Dựng hình thoi bằng hai đường chéo | `SGK – Thực hành` | Tập 1 – Bài 14 (tr. 67–72): Hình thoi và hình vuông | 18 | 1 | PASS | Đã nghiệm thu |
| `H8-10` | Chương III | Dựng hình vuông biết độ dài cạnh | `SGK – Thực hành` | Tập 1 – Bài 14 (tr. 67–72): Hình thoi và hình vuông | 16 | 1 | PASS | Đã nghiệm thu |
| `H8-11` | Chương III | Dựng hình vuông biết độ dài đường chéo | `SGK – Kiến thức` | Tập 1 – Bài 14 (tr. 67–72): Hình thoi và hình vuông | 17 | 1 | PASS | Đã nghiệm thu |
| `H8-12` | Chương IV | Vẽ hai đoạn thẳng theo tỉ số độ dài cho trước | `SGK – Thực hành` | Tập 1 – Bài 15 (tr. 76–83): Định lí Thalès trong tam giác | 11 | 1 | PASS | Đã nghiệm thu |
| `H8-13` | Chương IV | Kẻ đường thẳng song song với một cạnh tam giác (Định lí Thalès) | `SGK – Thực hành` | Tập 1 – Bài 15 (tr. 76–83): Định lí Thalès trong tam giác | 14 | **2** (`1/2`, `2/5`) | PASS | Đã nghiệm thu |
| `H8-14` | Chương IV | Lấy trung điểm hai cạnh tam giác và vẽ đường trung bình | `SGK – Thực hành` | Tập 1 – Bài 16 (tr. 84–85): Đường trung bình của tam giác | 13 | 1 | PASS | Đã nghiệm thu |
| `H8-15` | Chương IV | Vẽ ba đường trung bình của một tam giác | `SGK – Kiến thức` | Tập 1 – Bài 16 (tr. 84–85): Đường trung bình của tam giác | 15 | 1 | PASS | Đã nghiệm thu |
| `H8-16` | Chương IV | Minh họa tính chất đường phân giác của tam giác | `SGK – Thực hành` | Tập 1 – Bài 17 (tr. 86–88): Tính chất đường phân giác của tam giác | 18 | 1 | PASS | Đã nghiệm thu |
| `H8-17` | Chương VII | Vẽ hệ trục tọa độ vuông góc Oxy và chia đơn vị | `SGK – Thực hành` | Tập 2 – Bài 26 (tr. 40–43): Mặt phẳng tọa độ | 10 | 1 | PASS | Đã nghiệm thu |
| `H8-18` | Chương VII | Biểu diễn điểm có tọa độ cho trước trên mặt phẳng Oxy | `SGK – Thực hành` | Tập 2 – Bài 26 (tr. 40–43): Mặt phẳng tọa độ | 10 | **2** (dương, âm, trên trục) | PASS | Đã nghiệm thu |
| `H8-19` | Chương VII | Vẽ đồ thị hàm số bậc nhất `y = 2x - 2` | `SGK – Thực hành` | Tập 2 – Bài 28 (tr. 48–52): Hàm số bậc nhất và đồ thị | 10 | 1 | PASS | Đã nghiệm thu |
| `H8-20` | Chương VII | Vẽ hai đường thẳng và nhận xét vị trí tương đối | `SGK – Kiến thức` | Tập 2 – Bài 29 (tr. 53–56): Hệ số góc của đường thẳng | 10 | **3** (cắt, song song, trùng) | PASS | Đã nghiệm thu |
| `H8-21` | Chương IX | Vẽ hai tam giác đồng dạng theo trường hợp góc–góc (`g.g`) | `SGK – Thực hành` | Tập 2 – Bài 34 (tr. 84–88): Ba trường hợp đồng dạng | 21 | 1 | PASS | Đã nghiệm thu |
| `H8-22` | Chương IX | Vẽ hai tam giác đồng dạng theo trường hợp cạnh–cạnh–cạnh (`c.c.c`) | `SGK – Thực hành` | Tập 2 – Bài 34 (tr. 84–88): Ba trường hợp đồng dạng | 15 | 1 | PASS | Đã nghiệm thu |
| `H8-23` | Chương IX | Vẽ hai tam giác đồng dạng theo trường hợp cạnh–góc–cạnh (`c.g.c`) | `SGK – Thực hành` | Tập 2 – Bài 34 (tr. 84–88): Ba trường hợp đồng dạng | 18 | 1 | PASS | Đã nghiệm thu |
| `H8-24` | Chương IX | Vẽ tam giác đồng dạng bằng đường thẳng song song một cạnh | `SGK – Thực hành` | Tập 2 – Bài 33 (tr. 78–83): Hai tam giác đồng dạng | 15 | 1 | PASS | Đã nghiệm thu |
| `H8-25` | Chương IX | Phóng to, thu nhỏ hình theo tỉ số đồng dạng | `SGK – Thực hành` | Tập 2 – Bài 37 (tr. 102–107): Hình đồng dạng | 16 | **2** (`k = 2`, `k = 1/2`) | PASS | Đã nghiệm thu |
| `H8-26` | Chương IX | Vẽ tam giác vuông và ba hình vuông minh họa Định lí Pythagore | `SGK – Kiến thức` | Tập 2 – Bài 35 (tr. 89–95): Định lí Pythagore và ứng dụng | 16 | 1 | PASS | Đã nghiệm thu |
| `H8-27` | Chương IX | Vẽ đường cao từ đỉnh góc vuông tới cạnh huyền | `SGK – Thực hành` | Tập 2 – Bài 36 (tr. 96–101): Đồng dạng tam giác vuông | 13 | 1 | PASS | Đã nghiệm thu |
| `H8-28` | Chương IX | Vẽ và đo hai đoạn hình chiếu trên cạnh huyền *(Bổ trợ)* | `Web – Mở rộng` | Bổ trợ Chương IX – Bài 36 (tr. 96–101, Toán 8 Tập 2) | 14 | 1 | PASS | Đã nghiệm thu |
| `H8-29` | Chương X | Vẽ biểu diễn hình chóp tam giác đều `S.ABC` | `SGK – Thực hành` | Tập 2 – Bài 38 (tr. 111–115): Hình chóp tam giác đều | 15 | 1 | PASS | Đã nghiệm thu |
| `H8-30` | Chương X | Vẽ biểu diễn hình chóp tứ giác đều `S.ABCD` | `SGK – Thực hành` | Tập 2 – Bài 39 (tr. 116–121): Hình chóp tứ giác đều | 18 | 1 | PASS | Đã nghiệm thu |
| `H8-31` | Chương X | Vẽ và ký hiệu chiều cao, trung đoạn, cạnh đáy, cạnh bên hình chóp đều | `SGK – Kiến thức` | Tập 2 – Bài 39 (tr. 116–121): Hình chóp tứ giác đều | **24** | 1 | PASS | Đã nghiệm thu |
