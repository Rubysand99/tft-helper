# TFT Helper

App Android tra cứu TFT bằng tiếng Việt: tướng, tộc hệ, ghép đồ, lõi, đội hình, vàng lãi.
Gợi ý đội hình tự động được tạo theo quy tắc (`advice.js`); đội hình meta lấy từ trang cộng đồng.

## Cài đặt
Mở mục **Releases** trên điện thoại, tải `tft-helper.apk` rồi cài.
APK được ký bằng khoá cố định lưu trong GitHub Secrets (`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`).
Nếu đang cài bản ký bằng khoá khác, gỡ nó một lần trước khi cài.

## Dữ liệu
Tên và ảnh lấy từ Data Dragon của Riot. Chỉ số, kỹ năng, tộc hệ, đồ gợi ý nằm trong `set19.js`
(chép từ nguồn cộng đồng, bản 19.1, không tự cập nhật).
Công thức và mô tả đồ ghép Mùa 19 nằm trong `items19.js`; `recipes.js` (Mùa 18) chỉ để dự phòng.
Đội hình meta (`comps19.js`), bậc lõi (`augments19.js`) và kinh tế (`economy19.js`) cũng chép tay ngày 4/12/2026.
Đồ Ánh Sáng và Tạo Tác nằm trong `special19.js` (chép ngày 5/12/2026).
Hạng tướng và đồ nằm trong `rank19.js`.
Tab **Gợi ý** xếp đội meta theo tướng, đồ, lõi bạn nhập tay; thứ hay chọn được đưa lên đầu.
Đội tự tạo (ghi nhãn "tự tạo, chưa kiểm chứng") cũng được chấm điểm trong tab Gợi ý, ngay sau đội meta.
Mỗi đội có mục "Lõi nên lấy theo bậc" (Bạc, Vàng, Kim Cương) xếp theo quy tắc từ mô tả lõi.
Trang đội hình có phương án theo từng cấp, dựng tự động theo quy tắc.
Hình ảnh cần mạng ở lần xem đầu.

## Phát triển
`node tools/test.js` để test phần đọc dữ liệu. Push lên `main` thì GitHub Actions tự build APK.

TFT Helper không phải sản phẩm của Riot Games.
