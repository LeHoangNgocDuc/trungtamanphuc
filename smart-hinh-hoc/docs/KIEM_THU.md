# Báo cáo kiểm tra Smart Hình Học V2

## Kiểm tra tự động

- `npm run check`: xác minh cú pháp ES modules và đường dẫn import.
- `npm test`: 41 bài kiểm tra đã đạt (34 bài gốc và 7 bài kiểm tra mới) tính đến phiên bản đóng gói.
- `npm run build`: tạo thư mục `dist` thành công.
- Sinh SVG ở trạng thái hoàn thành cho các bài tam giác cân, c.c.c, song song, đường cao, đường tròn, tiếp tuyến. Xác minh XML hợp lệ và đã dựng thành công một mẫu PNG ô vở.

Kiểm tra mới bao gồm nhóm lớp 6–9, 2 phương án tam giác cân, 3 phương án tam giác bằng nhau, tỉ lệ 50 SVG / cm của đoạn tùy chọn, trung điểm/trung trực, song song/vuông góc, liên kết đoạn với điểm được kéo, ê-ke và họa tiết ô vở.

## Giới hạn kiểm thử

Kiểm thử giao diện hiện dùng mô hình DOM nhẹ; **chưa xác nhận tự động thao tác cảm ứng hoặc kéo-thả trên Chrome, Edge, Safari thực**. Cần kiểm tra thủ công trên thiết bị đích trước khi triển khai cho toàn trường. Các bài minh họa mới cần rà soát sư phạm đối với từng dữ kiện mẫu và cách đặt tên.

## Danh sách kiểm tra thủ công trước khi deploy

1. Chọn từng tab Lớp 6, 7, 8, 9; mở ngẫu nhiên 2–3 bài trong mỗi tab.
2. Dựng tam giác cân, c.c.c, c.g.c, g.c.g; xem hết các bước và kiểm tra ký hiệu cạnh/góc tương ứng.
3. Dựng đường vuông góc, song song: kiểm tra ê-ke và thước di chuyển, đường kết quả và ký hiệu vuông góc.
4. Đổi chiều dài đoạn từ 1 đến 15 cm, thử 6,5 cm; thử góc 1°, 90°, 135°, 180°.
5. Bảng tự do: đặt A,B rồi chọn Trung điểm; thêm đoạn, dựng vuông góc, đường song song và tia phân giác A–B–C.
6. Đổi tên điểm bằng nhấp đúp và kéo điểm A đã gắn với đoạn thẳng; xem đoạn bám theo.
7. Bật lưới ô vở và bám lưới; thử tẩy, Undo/Redo; thử kích đúp / chạm hai lần trên điện thoại.
8. Vẽ đường tròn và xem compa quay. Nếu bật Reduced Motion, cần xác nhận đường tròn vẫn được tạo.
9. Xuất SVG và PNG, đối chiếu tên điểm, nét, lưới, logo Đ. Mở lại tệp JSON vừa lưu.
10. Thử Chrome, Edge trên Windows và Chrome trên Android/iPhone nếu sử dụng; kiểm tra bố cục menu và thao tác kéo.
