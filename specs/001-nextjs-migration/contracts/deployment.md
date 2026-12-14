# Contract: Cấu hình và triển khai

Dành cho người vận hành (FR-020, FR-022).

## Biến cấu hình

| Biến | Đọc lúc nào | Ý nghĩa | So với bản Nuxt |
|------|-------------|---------|-----------------|
| `API_URL` | Build | Địa chỉ API, được ghi cố định vào mã trình duyệt | Không đổi |
| `PUPLIC_KEY` | Build | Khoá công khai PEM bọc base64 (giữ nguyên tên viết sai chính tả) | Không đổi |
| `PORT` | Khởi động | Cổng phục vụ | Không đổi khi chạy ngoài Docker |

- Biến môi trường thật luôn được ưu tiên hơn `.env`, kể cả khi nó rỗng.
- Đổi `API_URL` hoặc `PUPLIC_KEY` phải build lại. Điều này cũng đúng với bản Nuxt.
- Không cần thêm biến bắt buộc nào.

## Docker

| | Bản Nuxt | Bản mới |
|---|----------|---------|
| Image nền | `node:20-alpine` (hết hỗ trợ 30/04/2026) | `node:24-alpine` |
| Build | `docker build --build-arg API_URL=…` | Không đổi |
| Khởi động | `yarn start` | Không đổi |
| Cổng trong container | 3000, đặt bằng `NUXT_PORT` | 3000, đặt bằng `PORT` |
| Địa chỉ lắng nghe | `0.0.0.0`, đặt bằng `NUXT_HOST` | Mọi địa chỉ, không cần biến |

`.env` được chép vào image và cung cấp `PUPLIC_KEY`, nên file `.dockerignore` mới **không** được loại `.env`. Nó loại `node_modules`, `.next`, `.git` để máy build không chép nhầm gói của hệ điều hành khác vào image.

Bước cài gói xoá luôn bộ nhớ đệm của yarn (1,8 GB), nếu không nó nằm lại trong image.

**Cần kiểm tra trước khi đưa lên**: nếu môi trường thật ghi đè `NUXT_PORT` hoặc `NUXT_HOST`, phải đổi sang `PORT`. Bản mới không đọc hai biến cũ.

## Lệnh

| Lệnh | Tác dụng |
|------|----------|
| `yarn install --frozen-lockfile` | Cài gói. `yarn.lock` là lockfile duy nhất. |
| `yarn dev` | Chạy để phát triển, dùng `PORT` trong `.env` |
| `yarn build` | Tạo bản production |
| `yarn start` | Chạy bản production |
| `yarn test` | Kiểm tra nhanh, không cần trình duyệt |
| `yarn e2e` | Kiểm tra toàn bộ kịch bản với API giả |

`yarn generate` của Nuxt không còn nữa.

## Quay lại bản cũ

1. Triển khai lại image của bản Nuxt, hoặc build từ tag `nuxt-final`.
2. Không cần đổi cấu hình, DNS, API hay trang bán hàng. Nếu đã đổi `NUXT_PORT` sang `PORT` thì khôi phục.

Không có dữ liệu nào phải chuyển đổi. Cookie `epay_lang` dùng chung được cho cả hai bản. Trang khách đang mở vẫn tự cập nhật trong lúc đổi bản, vì trình duyệt gọi thẳng tới API; trường hợp API đi qua tên miền của trang thì phụ thuộc proxy.
