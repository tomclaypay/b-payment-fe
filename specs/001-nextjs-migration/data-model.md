# Data Model: Chuyển trang thanh toán EPAY sang Next.js

**Plan**: [plan.md](./plan.md) | **API**: [contracts/backend-api.md](./contracts/backend-api.md)

Ứng dụng không có cơ sở dữ liệu. Mọi dữ liệu đến từ API, hoặc chỉ tồn tại trong lúc trang đang mở, trừ lựa chọn ngôn ngữ. Các trường dưới đây là những trường giao diện thực sự đọc.

## Đơn thanh toán

| Trường | Kiểu | Dùng ở | Ghi chú |
|--------|------|--------|---------|
| `amount` | số hoặc chuỗi số | Mọi trang | Hiện theo ngôn ngữ, sao chép dạng gốc |
| `code` | chuỗi | `/`, `/bank`, `/virtual`, `/card` | Nội dung chuyển khoản; ở `/card` là "Nội dung" |
| `status` | xem dưới | Mọi trang | |
| `ref` | chuỗi | `/card` | Mã giao dịch |
| `error` | chuỗi | `/card` | Hiện nguyên văn khi `status` là `ERROR` |
| `returnUrl` | địa chỉ | `/bank`, `/virtual`, `/virtuals` | Chuyển tới khi có kết quả cuối |
| `banks` | mảng Tài khoản nhận tiền | `/`, `/bank` | Phần tử đầu được chọn sẵn |
| `vitualTx` | một hoặc nhiều Giao dịch tài khoản ảo | `/virtual` (đối tượng), `/virtuals` (mảng) | Tên trường thật của API |
| `cardTx` | Phiên thanh toán thẻ | `/card` | Có thể không có |

## Tài khoản nhận tiền

| Trường | Ghi chú |
|--------|---------|
| `bankName` | Tên ngắn. Dùng trong ô chọn và trong địa chỉ ảnh VietQR |
| `bankFullname` | Tên hiển thị. Không có thì dùng `bankName` |
| `bankAccountName` | Người nhận |
| `bankAccount` | Số tài khoản |

Ô chọn ngân hàng chỉ hiện khi có từ hai tài khoản trở lên. Lựa chọn được nhớ theo `bankName` và giữ nguyên qua các lần tự cập nhật (FR-010).

## Giao dịch tài khoản ảo

| Trường | Ghi chú |
|--------|---------|
| `amount` | Số tiền của riêng giao dịch này (dùng ở `/virtuals`) |
| `bankCode` | Tên ngân hàng hiện ở `/virtual` |
| `bankName` | Tên ngân hàng hiện ở `/virtuals` |
| `bankAccountName`, `bankAccountNo` | Người nhận, số tài khoản |
| `qrUrl` | Ảnh QR |
| `status` | `INITIAL`: chờ chuyển, hiện QR. `SUCCEED`: đã nhận, thay QR bằng thông báo. Giá trị khác: không nhãn, không QR |

Ở `/virtuals`, giao dịch đang chọn được nhớ theo vị trí, bắt đầu từ 0, và giữ nguyên qua các lần tự cập nhật. Trang này không hiện nội dung chuyển khoản.

## Phiên thanh toán thẻ

| Trường | Ghi chú |
|--------|---------|
| `checkoutUrl` | Có thì chuyển khách đi ngay khi tải đơn |
| `paymentMethodCode` | Có thì chọn sẵn loại thẻ này |

Loại thẻ: `ATM` (Napas, mặc định), `MASTERCARD`, `VISACARD`, `JCBCARD`.

## Thông tin người trả bằng thẻ

Chỉ tồn tại trong bộ nhớ của trang và được mã hoá trước khi gửi (FR-013, FR-014).

| Ô | Bắt buộc | Quy tắc | Kiểm tra khi |
|---|----------|---------|--------------|
| `fullname` | Có | Không rỗng | Gõ, rời ô, gửi |
| `mobile` | Có | `/([0-9. -+]{8,15})/` | Rời ô, gửi |
| `email` | Có | Biểu thức `patternEmail` trong `pages/card.vue` | Rời ô, gửi |
| `address` | Có | Không rỗng | Gõ, rời ô, gửi |
| `paymentMethodCode` | Có sẵn | Một trong bốn loại thẻ | |

Những điểm của bản hiện tại phải giữ nguyên (FR-012, FR-024), dù trông như thiếu sót:

- Ô chỉ có dấu cách vẫn được coi là đã điền.
- Biểu thức số điện thoại được chép nguyên văn. Nó chấp nhận `+84 912 345 678`, và cả số dài hơn 15 ký tự.
- Lỗi của số điện thoại và email không biến mất trong lúc gõ, chỉ được kiểm tra lại khi rời ô hoặc gửi.
- Ô rỗng và ô sai định dạng có hai câu lỗi khác nhau.
- Đổi ngôn ngữ thì lỗi đang hiện đổi theo, ô chưa có lỗi không bị kiểm tra thêm.

## Lựa chọn ngôn ngữ

`vi` hoặc `en`, lưu trong cookie `epay_lang`. Xem [contracts/urls.md](./contracts/urls.md#cookie).

## Trạng thái của trang chuyển khoản

```text
                 lỗi, chưa có đơn
   ĐANG TẢI ───────────────────────► KHÔNG TÌM THẤY (khách tự bấm tải lại)
      │
      │ có đơn, chưa có kết quả
      ▼
   ĐANG CHỜ ◄──┐ mỗi 10 giây: cập nhật đơn
      │   └────┘ lỗi: giữ nguyên thông tin, thử lại ở lần sau   ← thay đổi so với bản Nuxt (FR-009)
      │
      │ SUCCEED hoặc CANCELED
      ▼
   KẾT QUẢ (ngừng tự cập nhật, bỏ qua phản hồi về muộn: FR-025)
      ├─ có returnUrl và không phải trang "/" → chuyển đi ngay
      └─ có redirectURL hợp lệ → đếm ngược từ 10 rồi chuyển đi
```

- Đơn đã có kết quả ngay ở lần tải đầu thì đi thẳng từ ĐANG TẢI sang KẾT QUẢ.
- Phản hồi 2xx không có nội dung không làm đổi trạng thái.
- Mọi trạng thái khác `SUCCEED` ở màn hình KẾT QUẢ đều hiện là "Giao dịch bị huỷ". Vì vậy ở bản Nuxt, một phản hồi "đang chờ" về muộn làm hiện nhầm "đã huỷ"; FR-025 chặn việc này.

## Trạng thái của trang thẻ

```text
   ĐANG TẢI ── lỗi ──► KHÔNG TÌM THẤY, kèm thông báo của API nếu có
      │
      ├─ có checkoutUrl ─────► chuyển sang cổng thẻ
      ├─ PENDING ────────────► BIỂU MẪU ── gửi ──► ĐANG GỬI ── checkoutUrl ──► cổng thẻ
      │                            ▲                  │
      │                            └───── lỗi ────────┘ (giữ dữ liệu đã nhập)
      └─ SUCCEED / CANCELED / ERROR ──► KẾT QUẢ (ERROR có nút tải lại)
```

Trạng thái thẻ khác các giá trị trên: chỉ hiện số tiền và mã giao dịch, như bản hiện tại.
