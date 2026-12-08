# Hướng dẫn mở rộng

## Nguyên tắc kiến trúc

Một bài dựng là dữ liệu `{title, sub, intro, base, steps}`. `base` chứa hình ban đầu; `steps` chứa thao tác, hướng dẫn, thời lượng và các đối tượng được thêm sau khi hoàn thành. Bộ phát chỉ quản lý thứ tự/thời gian; bộ vẽ quyết định dụng cụ và nét vẽ. Giao diện gọi bộ phát, không tự tính giao điểm.

Luồng dữ liệu: người dùng chọn kỹ năng → factory tạo bài → ConstructionPlayer phát trạng thái → renderScene sinh SVG → lưu trạng thái hoàn thành. Một lần bấm chỉ chạy một bước. Khi đổi bài hoặc quay lại, hủy callback cũ trước khi dựng lại cảnh.

## Thêm một kỹ năng

1. Tạo file trong `src/lessons`, xuất factory trả về cấu trúc bài như `angle.js`.
2. Tính hình học trong factory hoặc `core/geometry.js`, không tính trực tiếp trong HTML.
3. Tái sử dụng `step`, `point`, `line`, `arc`, `midpointSteps` trong `helpers.js`.
4. Đăng ký bài vào `lessons` và nhóm vào `meta` tại `registry.js`.
5. Thêm kiểm tra tính đúng và trường hợp dữ kiện không hợp lệ.

Ví dụ kỹ năng đơn giản:

```js
import { initial, step, line, point } from './helpers.js';

export function createConnectPoints() {
  const A = [280, 390];
  const B = [690, 280];
  const result = line(A, B, true);
  const lesson = initial(
    [point(A, 'A'), point(B, 'B')],
    'Nối hai điểm', 'Thước + bút', 'Kẻ đoạn AB.'
  );
  lesson.steps = [
    step('ruler', 'Căn thước', 'Đặt mép thước qua A và B.',
      'Cả hai điểm nằm trên cùng một mép.', { a: A, b: B }),
    step('line', 'Kẻ AB', 'Đưa bút từ A đến B.',
      'Dừng bút tại B.', { obj: result }, [result], 2200)
  ];
  return lesson;
}
```

Không dùng `reveal` để thay thế thao tác kẻ đường. Đường được kẻ bằng `line`, cung bằng `arc`; `reveal` phù hợp đánh dấu giao điểm/kết luận.

## Các thao tác có sẵn

| kind | Dữ liệu riêng | Tác dụng |
|---|---|---|
| compass | c, r, a, from, r0 | Đặt tâm và mở compa |
| transfer | from, c, r, fromAngle, a | Chuyển tâm, giữ khẩu độ |
| arc | obj: hình arc | Quay compa và tạo cung |
| ruler | a, b | Căn thước thẳng |
| line | obj: hình line | Kẻ theo mép thước |
| lift | a, b | Nhấc thước và bút |
| reveal | add | Hiện điểm, ký hiệu, kết luận |
| protractor | o | Đặt thước đo góc |
| protractorMark | o, degrees | Chỉ vạch và chấm điểm |
| protractorLift | o, degrees | Nhấc thước đo góc |
| parabola | o | Đặt thước parabol cố định |
| curve | obj: hình curve | Vẽ theo mép parabol |
| paralift | o | Nhấc thước parabol |
| free | obj: hình free | Mô phỏng nét chì |
| erase | pts | Mô phỏng tẩy một vùng nét |

Mọi bước có `title`, `desc`, `why`, `duration` và `add`. Thời lượng tính bằng mili giây. `add` là các hình tồn tại sau bước; nó phải khớp với hình đang tạo để nét không nhảy khi hoàn thành.

## Thêm dụng cụ

- Thêm hàm SVG thuần vào `src/instruments`, xuất qua `index.js`.
- Mỗi dụng cụ nhận tâm/vị trí/góc; không đọc DOM hoặc local storage.
- Dùng prefix cho ID gradient/filter để tránh trùng khi có nhiều hình minh họa.
- Đăng ký thao tác tương ứng trong `toolFor` và, nếu cần, phần vẽ tiến độ trong `renderScene`.
- Thêm mục chọn tại `ui/tool-rack.js`.

Compa: `compassPose` đặt khớp trên đường trung trực của hai chân, nên hai chiều dài bằng nhau. Bán kính là khoảng cách chân kim–đầu chì. Với khẩu độ quá lớn, mô hình tăng cùng độ dài hai chân; các bài mẫu dùng độ dài chân cố định 220 đơn vị bảng. Bảng tự do giới hạn bán kính 400.

## Nếu bổ sung thư viện ngoài

Các gói dưới đây là hướng tích hợp, **chưa cài trong V1**:

| Nhu cầu tương lai | Hướng tích hợp |
|---|---|
| Điểm phụ thuộc, kéo hình giữ tính chất, đồ thị động | JSXGraph qua adapter hình học; không để thư viện quyết định thứ tự sư phạm |
| Nhiều màn hình, tài khoản, kho bài lớn | Chuyển lớp UI sang React, giữ core/lessons/player và các test |
| Công thức trong lời giải | KaTeX cho phần nội dung, giữ geometry độc lập |
| Camera và dụng cụ thật trong không gian 3D | Three.js thay lớp instruments/render, giữ hợp đồng thao tác |
| Đồng bộ nhiều máy | Adapter storage thêm backend và đăng nhập; giữ JSON versioned để xuất/nhập |

Khi có import npm, thay script build sao chép hiện tại bằng bundler như Vite và khóa phiên bản bằng lockfile. Không đưa `import 'react'` hoặc `import 'jsxgraph'` trực tiếp vào web hiện tại mà chưa có bundler/import map phù hợp. Kiểm tra giấy phép và tài liệu chính thức của gói trước khi phân phối. Các địa chỉ tham khảo: https://jsxgraph.org/docs/ , https://react.dev/ , https://katex.org/docs/api , https://threejs.org/docs/ , https://vite.dev/guide/ .

## Hình học động và bài dựng tự chọn

Nâng cấp tiếp nên có đối tượng được định danh và đồ thị phụ thuộc. Ví dụ midpoint phụ thuộc A, B; median phụ thuộc A, midpoint(B,C). Khi kéo điểm gốc, tính lại các đối tượng theo thứ tự phụ thuộc. Chặn A=B, ba điểm thẳng hàng, đường tròn không giao nhau và các trường hợp suy biến. Không suy ra quan hệ chỉ từ vị trí pixel trông có vẻ đúng.

## Lưu trữ và tương thích

Tệp bài có `app: smart-hinh-hoc`, `version: 1`, `lessonId`, `cursor`, `angle`, `mode`, `shapes`, `title`. Bộ đọc lấy danh sách thuộc tính cho phép và escape nhãn khi xuất SVG; không chạy mã từ JSON. Khi đổi schema, tăng version và viết bộ chuyển đổi rõ ràng.

Local storage hiện lưu bước hoàn thành gần nhất, không lưu thời điểm lẻ giữa chuyển động. Bản vẽ tự do tối đa 200 đối tượng, 16.000 điểm nét chì; tệp nhập tối đa 2 MB. Lịch sử hoàn tác 50 lần chỉ tồn tại trong phiên đang mở, không ghi vào JSON.
