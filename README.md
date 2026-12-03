# TFT Helper

App Android tra cứu TFT bằng tiếng Việt: tướng, tộc hệ, ghép đồ, lõi, đội hình, vàng lãi.
Gợi ý đồ và đội hình được tạo theo quy tắc (`advice.js`), không dựa trên số liệu thắng thua.

## Cài đặt
Mở mục **Releases** trên điện thoại, tải `tft-helper.apk` rồi cài.
APK được ký bằng khoá cố định lưu trong GitHub Secrets (`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`).
Nếu đang cài bản ký bằng khoá khác, gỡ nó một lần trước khi cài.

## Dữ liệu
Lấy từ [CommunityDragon](https://raw.communitydragon.org/latest/cdragon/tft/). Sau bản vá, bấm **Cập nhật dữ liệu**.
Hình ảnh cần mạng ở lần xem đầu.

## Phát triển
`node tools/test.js` để test phần đọc dữ liệu. Push lên `main` thì GitHub Actions tự build APK.

TFT Helper không phải sản phẩm của Riot Games.
