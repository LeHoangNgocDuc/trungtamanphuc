# BÁO CÁO NGHIỆM THU – CHẾ ĐỘ TOÀN MÀN HÌNH & GIÁO VIÊN THUYẾT MINH TIẾNG VIỆT (H6-10)

- **Dự án:** Smart Hình Học V4.0 (nâng cấp trực tiếp trên nền mã nguồn V3.0)
- **Bài tích hợp và kiểm thử trọng tâm:** `H6-10` – Vẽ đoạn thẳng có độ dài cho trước (`AB = 6 cm`, 13 bước đơn thao tác)
- **Trạng thái hiện tại:** **Chờ giáo viên nghiệm thu** (chưa tự động phê duyệt; chưa lập trình thêm bài dựng mới ngoài phạm vi đã có)
- **Địa chỉ chạy thử cục bộ:** `http://localhost:5173/#H6-10`

---

## 1. Tóm tắt kiến trúc & tệp đã tạo / cập nhật

| Tệp | Vai trò |
| --- | --- |
| `src/guide/fullscreen.js` | Module mới: `FullscreenController` (Fullscreen API + fallback CSS Immersive + nhận diện màn hình lớn/điện thoại dọc/ngang + cỡ chữ) và `SvgViewportZoom` (phóng to/thu nhỏ/khôi phục/pinch/kéo riêng cho bảng SVG). |
| `src/guide/voice-guide.js` | Module mới: `VoiceGuide` (Web Speech API), `formatMathForSpeech`, `resolveStepSpeech`, `isVietnameseVoice`, lọc chặt giọng `vi-VN`, cách ly phiên bằng `sessionId`. |
| `src/core/player.js` | Bổ sung hàng rào đồng bộ âm thanh (`onStepStart`, `onCancel`, `onPause`, `onResume`, `isAudioBusy`, `waitingForAudio`, `notifyAudioDone(token)`), bảo toàn tương thích ngược với toàn bộ bài cũ. |
| `src/data/grade6/H6-10.js` | Bổ sung trường `speechText` tự nhiên bằng tiếng Việt cho đầy đủ **13/13 bước** (đọc đầy đủ “xăng-ti-mét”, “vạch không”, tách rõ tên điểm “A B”). |
| `index.html` | Bổ sung `viewport-fit=cover`, nút `#fullscreenBtn`, gợi ý xoay ngang `#rotateHint`, bộ nút phóng to SVG (`#zoomOut`, `#zoomLevel`, `#zoomIn`, `#zoomReset`), nút thu gọn hướng dẫn ngang `#guideCollapseBtn`, bộ điều khiển giọng đọc (`#voiceToggle`, `#voiceNotice`, `#speakingBadge`, `#speakStep`, `#voiceRate`, `#voiceSelect`, `#fontSizeSelect`). |
| `src/guide/app.js` | Kết nối `FullscreenController`, `SvgViewportZoom`, `VoiceGuide` với `ConstructionPlayer`; xử lý bấm Tiếp giữa bước, Xem lại, Tạm dừng/Tiếp tục, Đổi bài, `visibilitychange`, `pagehide`, `beforeunload`. |
| `src/guide/style.css` | Bố cục toàn màn hình máy tính/TV/máy chiếu (`68% / 32%`, `100dvh`), cỡ chữ lớn/rất lớn, bố cục điện thoại dọc/ngang với `env(safe-area-inset-*)`, nút chạm tối thiểu `44px`, hiệu ứng dịu khi đang đọc (`.teacher-card.is-speaking`), không cuộn ngang. |
| `tests/fullscreen-voice.test.mjs` | Bộ kiểm thử tự động 8 kịch bản cho Fullscreen, SVG Zoom, chuẩn hóa lời đọc, lọc giọng `vi-VN`, đồng bộ Player–Voice và tích hợp UI `H6-10`. |

---

## 2. Chi tiết hai chức năng đã triển khai

### A. Chức năng 1 – Chế độ Toàn màn hình & Phóng to riêng hình vẽ SVG

1. **Nút Toàn màn hình (`#fullscreenBtn`):**
   - Dùng `Element.requestFullscreen()` (và tiền tố `webkitRequestFullscreen` nếu có) khi trình duyệt hỗ trợ.
   - Lắng nghe `fullscreenchange` / `webkitfullscreenchange` và phím `ESC` để luôn đồng bộ trạng thái nút.
   - Ẩn thanh điều hướng phụ, danh sách chương, ô tìm kiếm; giữ nguyên bảng vẽ SVG, lời hướng dẫn, cảnh báo và cụm nút điều khiển học tập.
   - **Cơ chế dự phòng trung thực (iPhone/Safari hoặc trình duyệt chặn Fullscreen API):** tự động chuyển sang **Chế độ học tập mở rộng (Immersive Layout)** bằng CSS (`100dvh`) và thông báo rõ rằng đang dùng chế độ mở rộng, không tuyên bố sai rằng thanh địa chỉ hệ thống đã bị ẩn và không dùng thủ thuật trái chuẩn.
2. **Bố cục máy tính, TV, máy chiếu:**
   - Khi bật Toàn màn hình: bảng vẽ chiếm ~68% chiều rộng, khung hướng dẫn chiếm ~32%, khóa gọn trong `100dvh`.
   - Hỗ trợ chọn cỡ chữ trong mục *Cài đặt giọng đọc & cỡ chữ*: `Mặc định`, `Lớn (máy chiếu)` (~23px) và `Rất lớn (TV / bảng)` (~26px).
3. **Bố cục điện thoại:**
   - **Đặt dọc:** bảng vẽ đặt ưu tiên phía trên, lời giáo viên và cảnh báo ngay bên dưới, nút Trước / Phát-Tạm dừng / Tiếp có chiều cao chạm tối thiểu `44px`, dùng `100dvh` và `env(safe-area-inset-*)`, chặn cuộn ngang (`overflow-x: hidden`). Hiển thị gợi ý nhẹ *“Xoay ngang để xem hình lớn hơn”* có nút đóng, không ép xoay màn hình.
   - **Xoay ngang:** tự chuyển bố cục 2 cột ngang, có nút `Thu gọn hướng dẫn` / `Mở hướng dẫn` để tối đa hóa bảng vẽ.
4. **Phóng to riêng hình vẽ SVG (độc lập với Toàn màn hình):**
   - Nút `−`, hiển thị tỉ lệ (`100%` – `250%`), `+` và `1:1` (khôi phục khung nhìn).
   - Hỗ trợ chụm/mở 2 ngón tay (pinch-to-zoom) và kéo di chuyển vùng xem khi đang phóng to.
   - Cơ chế: thay đổi thuộc tính `viewBox` theo cùng hệ số trên cả hai trục X và Y → giữ nguyên tỉ lệ 2 chiều, không làm méo hình, tọa độ thước thẳng và điểm `A`, `B` luôn trùng khớp tuyệt đối; lời thoại và nút điều khiển không phóng to theo.

### B. Chức năng 2 – Giáo viên thuyết minh tự động bằng tiếng Việt

1. **Công nghệ:** Web Speech API (`window.speechSynthesis`, `SpeechSynthesisUtterance`), chạy trực tiếp trên trình duyệt, không cần API key và không gọi máy chủ bên ngoài.
2. **Chọn giọng tiếng Việt nghiêm ngặt:**
   - Lọc giọng có mã ngôn ngữ bắt đầu bằng `vi` (ưu tiên `vi-VN` nội bộ của thiết bị), tự động cập nhật khi sự kiện `voiceschanged` kích hoạt.
   - Nếu thiết bị có nhiều giọng `vi-VN`, cho phép chọn trong mục *Cài đặt giọng đọc & cỡ chữ*.
   - **Tuyệt đối không đọc tiếng Việt bằng giọng tiếng Anh:** nếu thiết bị chỉ có giọng `en-US`/khác hoặc trình duyệt không hỗ trợ Web Speech API, hệ thống không gọi `speechSynthesis.speak`, hiển thị thông báo tiếng Việt rõ ràng hướng dẫn cài giọng `vi-VN`, và học sinh vẫn học bình thường bằng chữ hiển thị.
3. **Chuẩn hóa lời đọc Toán học:**
   - Toàn bộ 13 bước của `H6-10` có trường `speechText` riêng tự nhiên (ví dụ: *“Em chấm điểm B đúng tại vạch sáu xăng-ti-mét.”*, *“Em đã vẽ được đoạn thẳng A B dài sáu xăng-ti-mét.”*).
   - Hàm `formatMathForSpeech` tự động chuẩn hóa dự phòng cho các bài khác (`AB = 6 cm`, `90°`, `∠xOy`, `1/2`, `vạch 0`, `⊥`, `∥`, `∈`).
4. **Đồng bộ chặt với hoạt ảnh dụng cụ:**
   - **Chính sách âm thanh:** không tự động phát khi vừa tải trang; người học chủ động bấm nút `🔊 Bắt đầu học có giọng nói`.
   - **Chế độ Tự động vẽ:** ở mỗi bước, hoạt ảnh và giọng đọc chạy cùng nhau; nếu hình vẽ xong trước khi giọng đọc kết thúc, hệ thống giữ trạng thái chờ (`waitingForAudio`) và chỉ chuyển sang bước tiếp theo khi **cả hình vẽ lẫn giọng đọc** đều hoàn tất.
   - **Không chồng tiếng / không nhảy bước:** mỗi câu đọc gắn mã phiên `sessionId` và đồng bộ với `generation` của `ConstructionPlayer`; mọi thao tác bấm Tiếp giữa bước, Xem lại bước, Dựng lại, Đổi bài, hoặc chuyển tab (`visibilitychange` / `pagehide` / `beforeunload`) đều gọi `speechSynthesis.cancel()` ngay lập tức và bỏ qua callback `onend` cũ.
   - **Tạm dừng & Tiếp tục:** tạm dừng đồng thời hoạt ảnh và giọng đọc; khi tiếp tục, nếu trình duyệt không giữ được vị trí tạm dừng của `speechSynthesis`, hệ thống đọc lại trọn câu của bước hiện tại một cách an toàn thay vì kẹt bước.
   - **Nghe lại & Tốc độ đọc:** nút `🔊 Nghe lại` đọc lại bước hiện tại không giới hạn số lần; hỗ trợ 3 tốc độ đọc (`0.75x`, `0.90x`, `1.05x`), lưu tùy chọn bằng `localStorage`.

---

## 3. Kết quả kiểm thử thực tế

### A. Kiểm thử tự động & Build (`npm.cmd run verify`)

- **Kiểm tra cú pháp & import (`scripts/check.mjs`):** Đạt (`41` tệp nguồn hợp lệ).
- **Bộ test tự động (`node --test tests/*.test.mjs`):** **85/85 bài kiểm thử ĐẠT** (`0` thất bại), bao gồm:
  - `77/77` test hiện có (hình học nền tảng, 33 bài lớp 6, `H6-10`, `H7-03`, player, lưu trữ, `classic.html`) đều giữ nguyên trạng thái đạt.
  - `8/8` test mới trong `tests/fullscreen-voice.test.mjs`:
    1. Native Fullscreen API bật/tắt & đồng bộ `fullscreenchange`.
    2. Fallback CSS Immersive trung thực (iPhone/Safari), thoát bằng `ESC`, xoay ngang điện thoại + thu gọn hướng dẫn + cỡ chữ.
    3. SVG Zoom (`+`, `−`, `1:1`, pinch-to-zoom, pan clamping) giữ đúng tỉ lệ 2 chiều và giữ nguyên tọa độ hình học `H6-10` (`AB = 300` đơn vị SVG = `6 cm`).
    4. Chuẩn hóa ký hiệu toán học & 13/13 bước `H6-10` có `speechText` tiếng Việt đầy đủ.
    5. Lọc chặt giọng `vi-VN`, lắng nghe `voiceschanged`, chặn tuyệt đối việc đọc tiếng Việt bằng giọng `en-US`, xử lý trình duyệt không hỗ trợ.
    6. Đồng bộ `ConstructionPlayer` + `VoiceGuide` ở chế độ tự động (chờ cả hình và tiếng), tạm dừng/tiếp tục + fallback an toàn, chặn `onend` cũ, chế độ tắt tiếng.
    7. Kiểm tra hợp đồng HTML/CSS (`viewport-fit=cover`, `100dvh`, `env(safe-area-inset-*)`, `min-height:44px`, `.is-fullscreen`, `.is-landscape-phone`, `overflow-x:hidden`).
    8. Kiểm thử tích hợp UI `H6-10` trên mock DOM (bật giọng nói, nghe lại, đổi tốc độ, bấm Tiếp giữa bước, phóng to SVG, toàn màn hình, ẩn tab).
- **Build phát hành (`npm.cmd run build`):** Thành công, xuất sạch vào `dist/` (không phụ thuộc thư viện CDN ngoài).

### B. Kiểm thử trình duyệt trực tiếp & thiết bị thật (Báo cáo trung thực)

- **Chrome DevTools tự động trong phiên này:** **Chưa kết nối được** vì trình duyệt Google Chrome trên máy cục bộ chưa bật Remote Debugging (`chrome://inspect/#remote-debugging`, lỗi `ENOENT: DevToolsActivePort`).
- **Thiết bị di động thật (iPhone Safari / Android Chrome) và TV/máy chiếu thật:** **Chưa kiểm thử trực tiếp trên phần cứng thật** trong môi trường dòng lệnh này.

---

## 4. Hạn chế khách quan cần lưu ý khi nghiệm thu

1. **Giọng đọc `vi-VN` phụ thuộc trình duyệt & hệ điều hành:** Windows (Edge/Chrome), macOS/iOS (Safari) và Android (Chrome) cung cấp các bộ giọng `vi-VN` khác nhau về độ tự nhiên. Nếu máy chưa cài gói giọng Tiếng Việt, web sẽ không đọc bằng giọng tiếng Anh mà hiển thị hướng dẫn cài đặt.
2. **iOS Safari với Fullscreen API:** Safari trên iPhone hạn chế `Element.requestFullscreen()` cho phần tử Web, vì vậy khi bấm **Toàn màn hình** trên iPhone, ứng dụng sẽ mở **Chế độ học tập mở rộng (Immersive Layout)** bằng CSS (tối ưu tối đa không gian `100dvh` và `safe-area`), giữ nguyên hành vi chuẩn của Safari.
3. **Tạm dừng giọng nói giữa câu trên một số trình duyệt di động:** Một số trình duyệt di động không khôi phục chính xác vị trí tạm dừng của `speechSynthesis.resume()`. Ứng dụng đã cài đặt cơ chế dự phòng đọc lại câu của bước hiện tại để tránh kẹt bước hoặc mất tiếng.

---

## 5. Hướng dẫn giáo viên kiểm tra nhanh

1. Mở **`http://localhost:5173/#H6-10`** trên máy tính (Chrome hoặc Edge) và trên điện thoại (nếu truy cập cùng mạng LAN hoặc sau khi đưa lên web).
2. Bấm **⛶ Toàn màn hình** ở góc trên bên phải bảng vẽ; thử đổi cỡ chữ trong **⚙ Cài đặt giọng đọc & cỡ chữ** (`Lớn`, `Rất lớn`); bấm `ESC` hoặc nút thoát để quay lại.
3. Thử bấm nút **+**, **−**, **1:1** ngay góc bảng vẽ (và thử hai ngón tay trên điện thoại) để kiểm tra hình vẽ phóng to rõ nét, thước thẳng vẫn trùng vạch `0` tại `A` và `6 cm` tại `B`, trong khi chữ hướng dẫn giữ nguyên cỡ.
4. Bấm **🔊 Bắt đầu học có giọng nói**, sau đó bấm **▶ Tự động vẽ** để nghe giọng tiếng Việt đọc từng bước từ `01/13` đến `13/13` đồng bộ với thước và bút chì.
5. Kiểm tra các tình huống: bấm **🔊 Nghe lại**, đổi tốc độ đọc (`0.75x`, `0.90x`, `1.05x`), bấm **⏸ Tạm dừng** / **▶ Tiếp tục**, bấm **Bước tiếp theo →** khi chưa đọc xong, bấm **↺ Xem lại bước** và **↻ Dựng lại**.
6. Kiểm tra trên điện thoại ở cả hai tư thế **dọc** và **xoay ngang** (thử nút **Thu gọn hướng dẫn** khi xoay ngang).
