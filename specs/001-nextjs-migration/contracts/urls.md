# Contract: Đường dẫn dành cho trang bán hàng

Trang bán hàng gửi khách tới các đường dẫn này và không được yêu cầu thay đổi gì (FR-001 đến FR-004).

## Đường dẫn

| Đường dẫn   | Màn hình | Tự chuyển tới `returnUrl` của API khi có kết quả |
|-------------|----------|---------------------------|
| `/`         | Chuyển khoản, chọn một hoặc nhiều ngân hàng | Không |
| `/bank`     | Chuyển khoản nạp tiền qua ngân hàng | Có |
| `/virtual`  | Chuyển khoản tới tài khoản ảo | Có |
| `/virtuals` | Khoản nạp chia thành nhiều giao dịch | Có |
| `/card`     | Thanh toán bằng thẻ | Không; chuyển sang `checkoutUrl` khi đơn đã có phiên thẻ |

- Không phân biệt chữ hoa chữ thường: `/Bank` và `/bank` là một.
- Có dấu `/` ở cuối vẫn mở được và giữ nguyên tham số. Bản mới trả 308 về dạng không có dấu `/`.
- Đường dẫn khác: mã 404, màn hình "Không tìm thấy giao dịch".

## Tham số

| Tham số | Bắt buộc | Ý nghĩa |
|---------|----------|---------|
| `order` | Có | Mã đơn. Giải mã theo quy tắc URL thông thường, `+` là dấu cách, `%2B` là dấu cộng. |
| `redirectURL` | Không | Địa chỉ quay về trên màn hình kết quả của bốn trang chuyển khoản. Trang `/card` không dùng. |

Thiếu `order` thì trang vẫn gọi API và hiện "Không tìm thấy giao dịch" khi API báo lỗi.

### Quy tắc của `redirectURL`

| Giá trị | Kết quả |
|---------|---------|
| `https://shop.example/done?id=1` | Chấp nhận |
| `/done` | Chấp nhận |
| `shopapp://paid` | Chấp nhận |
| `javascript:…`, `data:…`, `vbscript:…`, kể cả viết hoa hoặc chèn dấu xuống dòng | Bỏ qua, không hiện nút |
| Rỗng hoặc không có | Không hiện nút |

Khi hợp lệ: hiện nút quay lại và đồng hồ bắt đầu từ 10. Đồng hồ giảm mỗi giây, hiện 0, rồi chuyển đi ở nhịp kế tiếp, đúng một lần.

## Cookie

| Tên | Giá trị | Thời hạn | Thuộc tính |
|-----|---------|----------|------------|
| `epay_lang` | `vi` hoặc `en` | 31536000 giây | `path=/; samesite=lax` |

Chỉ ghi khi khách bấm đổi ngôn ngữ. Thiếu hoặc sai giá trị thì dùng `vi`. Tên và giá trị giống hệt bản hiện tại, nên lựa chọn cũ của khách vẫn có hiệu lực.
