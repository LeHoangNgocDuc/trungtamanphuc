# SMART HÌNH HỌC V4.1 — WEB DỰNG HÌNH TOÁN 6–9

Trang `/` là **giao diện học từng bước (V4.0/V4.1)** hỗ trợ học sinh trung bình – yếu: 4 tab lớp 6–9, mục lục chương/bài theo SGK *Kết nối tri thức với cuộc sống*, bảng vẽ SVG trực quan, hướng dẫn từng thao tác đơn lẻ, cảnh báo lỗi, chế độ **toàn màn hình**, **phóng to/thu nhỏ SVG**, **thuyết minh giọng đọc tiếng Việt (`vi-VN`)** và **tự động bố trí/kéo chỉnh nhãn điểm**. Trong 157 mã dạng bài của mục lục, hiện đã triển khai **102 bài có hoạt ảnh thực tế** (**33/33 bài Lớp 6**, **37/37 bài Lớp 7**, **31/31 bài Lớp 8** và bài **`H9-28` Lớp 9**), các bài còn lại đánh dấu đang biên soạn.

**Giữ nguyên V2.1:** truy cập `/classic.html` để sử dụng bảng vẽ tự do và thư viện 42 kỹ năng cũ.

Xem thêm tài liệu: [`docs/HUONG_DAN_V3.md`](docs/HUONG_DAN_V3.md), [`docs/TIEN_DO_DUNG_HINH_LOP6.md`](docs/TIEN_DO_DUNG_HINH_LOP6.md), [`docs/BAO_CAO_HOAN_THIEN_TOAN_7.md`](docs/BAO_CAO_HOAN_THIEN_TOAN_7.md), [`docs/BAO_CAO_HOAN_THIEN_TOAN_8.md`](docs/BAO_CAO_HOAN_THIEN_TOAN_8.md).

---

# Smart Hình Học V2.1 — Dựng hình tương tác THCS

Ứng dụng chạy bằng **HTML5 + CSS3 + JavaScript ES Modules + SVG**, không dùng CDN, không cần tài khoản, API key hay dịch vụ backend. Dành cho giáo viên và học sinh lớp 6–9.

## 1. Các tính năng V2

- **42 bài dựng/kỹ năng** sắp theo Lớp 6, 7, 8, 9 và Luyện dụng cụ. Lớp 7 có **2 cách dựng tam giác cân**, trường hợp bằng nhau c.c.c, c.g.c, g.c.g, các trường hợp tam giác vuông, ba đường đặc biệt của tam giác.
- **Ê-ke SVG** hình tam giác vuông 45°–45°–90°, mặt nhựa trong, vạch chia. Bài vuông góc, đường cao và song song có bước đặt hoặc trượt ê-ke.
- Thước, compa, bút chì, tẩy và ê-ke có **huy hiệu chữ Đ**. Compa giữ **hai chân bằng nhau** về mặt hình học khi thay đổi khẩu độ/quay.
- Nền trắng, lưới chấm hoặc **ô vở học sinh**. Tỉ lệ thiết kế: **1 cm = 50 đơn vị SVG = 5 ô ly, mỗi ô ly 10 đơn vị**.
- Bài vẽ đoạn thẳng hỗ trợ chọn độ dài 1–15 cm, cách 0,5 cm; bài vẽ góc hỗ trợ 1–180°, các nút chọn nhanh 30°, 45°, 60°, 90°, 120°, 135°, 150°.
- Các nét dựng phụ ẩn khi hoàn tất bài (mặc định); bật **Xem lại nét phụ** nếu muốn quan sát. Có bước giải thích và mẹo thao tác trên giấy.
- **Bảng vẽ tự do**: điểm/đoạn/đường tròn/bút/tẩy/kéo đối tượng; kéo nhãn điểm để tránh chồng hình; nhấp đúp điểm để đổi tên; đoạn thẳng tùy chọn độ dài; kẻ góc và đánh dấu ký hiệu; **5 phép dựng nhanh** (trung điểm, trung trực, vuông góc, song song, tia phân giác) và công cụ ký hiệu góc.
- Khi hoàn thành đường tròn, compa quay 360° và nét tròn hiện theo chuyển động. Một số phép dựng nhanh cũng có trình diễn ngắn bằng compa/ê-ke/thước.
- Chế độ **Em tự thực hành (thử nghiệm)**: học sinh kéo chỉ dẫn theo một số bước để kiểm tra vị trí/thao tác. Đây mới là kiểm tra dung sai vị trí, **chưa phải đánh giá toàn diện tư thế dụng cụ hoặc chứng minh hình học**.
- Lưu tự động trên trình duyệt, tải/mở bài JSON; **xuất PNG và SVG**, chọn có hoặc không kèm logo Đ.

## 2. Cách chạy trên máy

Cài Node.js 24.x (khớp `.nvmrc` và môi trường Vercel), mở terminal tại thư mục chứa `package.json`:

```bash
npm ci
npm run dev
```

Vào `http://localhost:5173`. Nếu dùng Windows có thể thử `KHOI_DONG.bat`. **Không mở trực tiếp `index.html` qua đường dẫn file://**, vì ES modules cần được phục vụ bằng HTTP.

```bash
npm run check   # Kiểm tra cú pháp các module
npm test        # Bộ kiểm thử Node
npm run verify  # Check + test + build
npm run build   # Tạo dist/
npm run preview # Phục vụ bản đã build
```

## 3. Đưa lên GitHub và Vercel

1. Giải nén ZIP; mở thư mục dự án. Đưa **nội dung bên trong** thư mục dự án vào root GitHub repo, sao cho `index.html`, `package.json`, `vercel.json`, `src/`, `scripts/` ở cùng cấp.
2. Vercel → Add New → Project → Import repo GitHub.
3. Chọn **Framework Preset: Other**; **Build Command: `npm run build`**; **Output Directory: `dist`**; **Node.js: 24.x**. Không cần khai báo Environment Variables.
4. Deploy. Các thay đổi commit lên branch production sẽ được Vercel tự build lại theo thiết lập tích hợp Git của dự án.

## 4. Cách dùng nhanh

- **Bài dựng từng bước**: chọn lớp và tên bài → bấm **Bước tiếp theo**; có thể chạy tự động, tạm dừng, tua trước/sau. Với bài đoạn thẳng và bài góc hãy nhập số đo, rồi bấm **Áp dụng**.
- **Bảng vẽ tự do**: chọn **Điểm** đặt ít nhất hai điểm A,B → chọn công cụ dựng nhanh → nhấn đúng các điểm theo hướng dẫn. Để dựng vuông góc/song song, chọn **một điểm trước, một đoạn thẳng sau**. Để dựng phân giác hoặc đánh dấu góc, chọn **A, B, C**, trong đó B là đỉnh.
- **Đổi tên điểm**: kích đúp vào điểm hoặc tên điểm rồi nhập tên mới; cũng có thể chạm hai lần trên màn hình cảm ứng. Dùng chế độ **Di chuyển** để kéo điểm, hoặc kéo trực tiếp nhãn tên để đổi vị trí nhãn.
- **Đoạn có độ dài xác định**: trên bảng tự do bật **Đoạn theo cm**, nhập độ dài rồi nhấn điểm đầu, điểm thứ hai xác định hướng.
- **Lưới**: chọn kiểu **Ô vở học sinh**, bật bám lưới khi cần. Tùy chọn xuất logo Đ trước khi lưu SVG/PNG.
- **Hoàn tác**: Ctrl+Z hoặc nút Hoàn tác; Ctrl+Y hoặc Ctrl+Shift+Z để làm lại.

## 5. Cấu trúc mã

| Đường dẫn | Chức năng |
|---|---|
| `src/lessons/curriculum.js` | Thư viện bài dựng bổ sung lớp 6–9 |
| `src/lessons/registry.js` | Nhóm bài theo lớp và đăng ký các bài dựng |
| `src/lessons/base.js`, `angle.js`, `extended.js` | Các kịch bản nền tảng và góc |
| `src/instruments/setSquare.js`, `defs.js` | Ê-ke và logo chữ Đ dùng chung |
| `src/board/constructions.js` | Tính toán 5 phép dựng nhanh và phép dựng góc |
| `src/board/controller.js` | Sự kiện bút/chạm, kéo, đổi tên, hoạt ảnh, lịch sử |
| `src/board/model.js` | Hit-test, snap và Undo/Redo |
| `src/render/scene.js`, `primitives.js` | Nền ô vở, xuất SVG và vẽ đối tượng |
| `src/storage/project.js` | Kiểm tra và lưu JSON an toàn |
| `tests/` | Kiểm thử hình học, player, bảng tự do và UI |

## 6. Lưu ý quan trọng

- V2 **duy trì định dạng JSON schema 1** để hỗ trợ các bản lưu V1. Những đoạn thẳng **đã được tạo trước khi có liên kết điểm** không tự trở thành đối tượng có ràng buộc khi kéo; các đoạn có `refA/refB` sẽ bám theo các điểm có ID. Các dấu ký hiệu phát sinh từ phép dựng có thể không tự cập nhật đầy đủ khi thay đổi hình gốc.
- Một số bài ở lớp 8–9 là **bài minh họa hình học với dữ kiện mẫu cố định**, chưa phải bộ giải tổng quát cho mọi dữ kiện do học sinh nhập. Phải được giáo viên kiểm tra trước khi dùng thay cho quy trình dựng hình chính quy.
- Chế độ thực hành là bản thử nghiệm theo khoảng cách cho một số bước; chưa kiểm tra toàn bộ vị trí, hướng quay hay khẩu độ vật lý của dụng cụ.
- Xuất hình PNG trên trình duyệt phụ thuộc hỗ trợ SVG/Canvas của trình duyệt đó. Khi dùng nền ô vở, ảnh giữ lại lưới; nên thử in để điều chỉnh độ đậm theo máy in.
- Dữ liệu autosave nằm trong `localStorage` của đúng tên miền trình duyệt, **không tự đồng bộ lên Google Sheets/Drive**.
- Không có đăng nhập, chấm bài học sinh hoặc xuất video tự động.

Tài liệu kiểm thử ở `docs/KIEM_THU.md`. Các tính năng mở rộng nên bổ sung cùng một kiểm thử hình học trong `tests/`.


## Cập nhật V2.1 — màn hình dạy học và dựng hình có thao tác trung gian

- **Bố cục một màn hình (100dvh):** thẻ bước, điều khiển, tiến trình và menu nổi "Danh sách các bước" nằm trên bảng SVG. Thư viện bài học và bộ dụng cụ gốc nằm trong cột bên cuộn độc lập. Phóng bảng ẩn thư viện. Không cuộn trang chính.
- **Ê-ke đúng hình học:** tính hình chiếu H của điểm A lên đường BC, vectơ đơn vị BC, tích có hướng để chọn mặt ê-ke; góc vuông thực đặt ở H, một cạnh vuông theo BC, cạnh còn lại theo HA. Ba pha đặt / trượt / kẻ và bước nhấc dụng cụ. Khi cần vẽ thẳng qua hai phía H thì lật ê-ke và vẽ từng nửa.
- **Đo rồi chuyển compa/thước đo góc:** bài mới "Dựng đoạn thẳng bằng đoạn cho trước", "Dựng góc bằng nhau bằng compa", "Dựng góc bằng nhau bằng thước đo góc". Các bài bằng nhau c.c.c, c.g.c, g.c.g lấy số đo trực tiếp từ tam giác mẫu, giữ khẩu độ hoặc số đo khi dời, rồi mới tạo hình đích.
- **Timeline rAF:** nội suy chuyển dụng cụ bằng `easeInOutCubic`, kẻ nét bằng `easeOutQuad`, xoay góc ngắn nhất; mũi bút và nét vẽ sử dụng cùng tiến độ. Nét dựng phụ mờ dần cuối phép kẻ (khoảng 500ms), có tùy chọn bật lại.
- **Đồ họa:** dụng cụ nhấc nhẹ khi vận chuyển, mốc điểm sáng, chữ số thước đo góc và dấu Đ không bị lật ngược khi đổi mặt.

**Kiểm thử:** chạy `npm run verify` gồm kiểm thử cũ và `tests/v21-pedagogy.test.mjs`. Bộ kiểm thử SVG kiểm tra toán học, nội suy và cấu trúc màn hình; cần kiểm tra bổ sung thực tế trên màn chiếu, Chrome/Edge và cảm ứng của từng thiết bị.

**Lưu ý hiện trạng:** chế độ “Em tự thực hành” vẫn ở mức thử nghiệm về dung sai thao tác; hiệu suất khung hình phụ thuộc phần cứng, không có cam kết duy trì 60fps trên mọi thiết bị. Các bài dựng hình lớp 8–9 dùng dữ kiện mẫu có sẵn chưa phải trình soạn dựng hình tùy biến hoàn toàn.
