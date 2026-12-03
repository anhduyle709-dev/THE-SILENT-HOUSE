# THE SILENT HOUSE — Hồ sơ Lệ Chi Viên (Bản 0.2)

Game kinh dị góc nhìn thứ nhất chạy trên trình duyệt (Three.js), dựa trên vụ án Lệ Chi Viên năm 1442.
Giữ nguyên cách chạy của Prototype 0.1: không cần cài gì, không cần file ảnh/âm thanh (toàn bộ texture + âm thanh được tạo bằng code).

## Chạy thử
1. Giải nén.
2. Mở thư mục bằng VS Code, cài extension **Live Server**.
3. Nhấp phải `index.html` → **Open with Live Server** (cần Internet vì Three.js tải từ CDN jsDelivr).
4. Đeo tai nghe, chơi trong phòng tối. Nên dùng Chrome / Edge.

Có thể deploy GitHub Pages: đưa toàn bộ nội dung lên repository, bật Pages từ nhánh `main`, thư mục `/root`.

## Điều khiển
- PC: WASD đi · chuột nhìn · Shift chạy · E tương tác · F bật/tắt đèn · J sổ điều tra · Esc nhả chuột
- Điện thoại: joystick trái, kéo ngón tay bên phải để nhìn, nút E / ĐÈN / SỔ / RUN

## Cách chơi
- 3 chương: Kho văn thư → Ngôi nhà im lặng → Lệ Chi Viên. Mục tiêu xuyên suốt: gom 5 mảnh của "tờ 18" bị cắt khỏi hồ sơ.
- **Bóng oan** chỉ đứng yên khi bạn nhìn thấy nó. Giữ nó trong tầm mắt và lùi lại. Nhìn quá lâu nó sẽ lùi đi, nhưng chỉ một lúc.
- **Nến thờ đang cháy** xua bóng oan và hồi tỉnh táo. Hãy thắp nến để có chỗ trú.
- **Dầu đèn** cạn dần ở chương II–III, tìm bình dầu (có đốm sáng nhấp nháy). Ở trong bóng tối làm tụt tỉnh táo.
- Sổ điều tra (J) có 3 tab: Manh mối · Tư liệu lịch sử (sự thật có thật, mở dần) · Tờ 18.
- 2 kết thúc: **Minh oan** hoặc **Im lặng**.

## Cấu trúc mã
- `src/story.js`: toàn bộ lời thoại, tư liệu, kết thúc (sửa chữ ở đây)
- `src/world.js`: dựng 3 chương + bóng oan
- `src/main.js`: vòng lặp, AI bóng oan, tỉnh táo, kịch bản từng chương
- `src/tex.js` / `src/audio.js` / `src/fx.js`: texture, âm thanh, hậu kỳ (bloom, grain, méo hình theo tỉnh táo)

## Lưu ý về sử liệu
Có thật: bối cảnh năm 1442, cái chết đột ngột của vua Lê Thái Tông ở Lệ Chi Viên, việc Nguyễn Trãi bị xử tru di tam tộc, chiếu minh oan năm 1464 của Lê Thánh Tông, UNESCO 1980.
Hư cấu: Lâm, ông Đỗ, Bé Mai, trang tờ 18, mật chỉ và mọi hiện tượng siêu nhiên.
Nguyên nhân cái chết của nhà vua vẫn còn tranh luận; game không khẳng định ai là thủ phạm.
