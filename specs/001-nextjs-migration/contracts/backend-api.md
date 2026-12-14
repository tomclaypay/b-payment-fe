# Contract: API phía sau

Bản mới gọi đúng các địa chỉ mà bản Nuxt đang gọi, và không đòi hỏi thay đổi nào ở API (FR-021). Phần request được ghi lại từ bản Nuxt đang chạy. Phần response lấy từ các trường mà giao diện đọc, chưa đối chiếu với tài liệu của API.

## Quy tắc chung

- Trình duyệt của khách gọi thẳng tới `API_URL`, nên API phải cho phép CORS như hiện nay (preflight với `content-type`).
- Luôn là `POST`, `Content-Type: application/json`, `Accept: application/json, text/plain, */*`.
- Không gửi cookie sang tên miền khác. Không có thời gian chờ tối đa.
- Địa chỉ ghép từ `API_URL` (bỏ dấu `/` ở cuối) và đường dẫn. `API_URL` rỗng nghĩa là gọi trên tên miền của trang.
- Mã ngoài 2xx hoặc mất kết nối được coi là lỗi. Nội dung lỗi đọc từ `message` nếu có. Phản hồi lỗi không phải JSON không được làm hỏng trang.

## Tải đơn

| Trang | Địa chỉ |
|-------|---------|
| `/` | `/orders/load-info` |
| `/bank` | `/bank/deposits/load-order-info` |
| `/virtual`, `/virtuals` | `/virtual/deposits/load-order-info` |
| `/card` | `/card/deposits/load-order-info` |

**Request**: mã đơn được mã hoá kiểu URL rồi đặt trong JSON.

```json
{ "data": "a%2Bb%2Fc%3D" }
```

**Response**: xem các trường ở [data-model.md](../data-model.md). Phản hồi 2xx không có nội dung được bỏ qua: trang giữ nguyên trạng thái đang có.

Trường tài khoản ảo có tên là `vitualTx` (thiếu chữ "r"). Đây là tên thật của API, không được sửa. Nó là một đối tượng ở `/virtual` và một mảng ở `/virtuals`.

**Tần suất**: bốn trang chuyển khoản gọi ngay khi mở rồi lặp lại mỗi 10 giây, dừng khi `status` là `SUCCEED` hoặc `CANCELED`. Trang `/card` chỉ gọi một lần.

| Tình huống lỗi | Bản Nuxt | Bản mới |
|----------------|----------|---------|
| Lần tải đầu tiên bị từ chối (4xx; API thật trả 400 cho đơn sai) | "Không tìm thấy giao dịch" | Giữ nguyên |
| Lần tải đầu tiên mất mạng hoặc 5xx | "Không tìm thấy giao dịch" | Giữ màn hình đang tải và thử lại tới 90 giây, rồi mới báo không tìm thấy. Quá 8 giây thì báo hệ thống đang chậm (cập nhật 14/12/2026) |
| Lỗi sau khi đơn đã hiện | "Không tìm thấy giao dịch" | Giữ thông tin, thử lại sau 10 giây (FR-009) |

## Tạo phiên thanh toán thẻ

`POST /card/deposits/create-order`

```json
{ "data": "<bản mã base64>" }
```

Trước khi mã hoá, nội dung là JSON với đúng các trường và thứ tự sau:

```json
{
  "fullname": "…",
  "mobile": "…",
  "email": "…",
  "address": "…",
  "paymentMethodCode": "ATM | MASTERCARD | VISACARD | JCBCARD",
  "hashId": "<giá trị order, không mã hoá URL>"
}
```

Mã hoá: RSA với khoá trong `PUPLIC_KEY`, đệm OAEP-SHA1, chia khối, ghép lại rồi đổi sang base64. Dùng lại `rsaEncrypt` hiện có.

| Phản hồi | Trang làm gì |
|----------|--------------|
| 2xx có `checkoutUrl` | Chuyển tới địa chỉ đó |
| 2xx không có `checkoutUrl` | Mở lại nút, không báo gì (như hiện nay) |
| Lỗi có `message` | Hiện thông báo với nội dung nguyên văn trong 3 giây, mở lại nút, giữ dữ liệu đã nhập |
| Lỗi không có `message` | Mở lại nút, không báo gì (như hiện nay) |

## Dịch vụ ảnh VietQR

Chỉ dùng ở `/` và `/bank`. Địa chỉ ảnh phải giống từng ký tự (FR-007):

```text
https://img.vietqr.io/image/{Ngân hàng}-{bankAccount}-compact2.jpg?addInfo={code}&amount={amount}
```

`{Ngân hàng}` là `bankName` viết hoa chữ cái đầu. Các giá trị được chèn nguyên văn, không mã hoá thêm. Ở `/virtual` và `/virtuals`, ảnh lấy từ `qrUrl` của API.
