# Quickstart: Kiểm chứng bản Next.js

**Plan**: [plan.md](./plan.md) | **Spec**: [spec.md](./spec.md)

Hướng dẫn chạy và chứng minh bản mới hoạt động giống bản cũ. Các lệnh dưới đây có hiệu lực sau khi phần cài đặt hoàn tất; `yarn e2e` và thư mục `e2e/` chưa tồn tại ở thời điểm lập kế hoạch.

## Chuẩn bị

- Node 24 trở lên, Google Chrome, Git Bash (các lệnh dùng cú pháp bash).
- Yarn 1. Máy chưa có thì thay `yarn` bằng `npx yarn@1.22.22`.
- Bản Nuxt đã được commit và gắn tag `nuxt-final`.

## 1. Chạy bản Nuxt để lấy mốc so sánh

Từ thư mục dự án:

```bash
git worktree add ../../epay-nuxt nuxt-final
cd ../../epay-nuxt
yarn install --frozen-lockfile --ignore-engines
API_URL=http://localhost:4010 NODE_OPTIONS=--openssl-legacy-provider yarn build
NUXT_PORT=3001 yarn start
```

**Kết quả mong đợi**: `http://localhost:3001/bank?order=one` mở được khi API giả đang chạy ở cổng 4010. `yarn e2e` tự bật API giả này.

## 2. Chạy bản Next

Ở một cửa sổ khác, từ thư mục dự án:

```bash
yarn install --frozen-lockfile
yarn test
API_URL=http://localhost:4010 yarn build
PORT=3002 yarn start
```

**Kết quả mong đợi**: `yarn test` không có lỗi. Bản build liệt kê đủ `/`, `/bank`, `/card`, `/virtual`, `/virtuals`.

## 3. Chạy cùng một bộ kịch bản trên cả hai bản

```bash
BASE_URL=http://localhost:3001 yarn e2e --update-snapshots
BASE_URL=http://localhost:3002 yarn e2e
```

| | Bản Nuxt | Bản Next |
|---|----------|----------|
| Mọi kịch bản, trừ hai dòng dưới | Đạt | Đạt |
| `@fr009`: mất mạng sau khi đơn đã hiện | **Không đạt** | Đạt |
| `@fr025`: phản hồi "đang chờ" về muộn sau "thành công" | **Không đạt** | Đạt |
| So ảnh chụp | Tạo ảnh mẫu | Khớp ảnh mẫu |

Kịch bản `@fr009` và `@fr025` không đạt trên bản Nuxt là đúng: điều đó chứng minh bộ kiểm tra thật sự phát hiện được lỗi. Nếu một kịch bản khác hỏng trên bản Nuxt thì kịch bản đó viết sai, phải sửa trước khi dùng nó để đánh giá bản Next.

**Kết quả ngày 14/12/2026** (177 kịch bản, gồm ảnh chụp):

| | Bản Nuxt | Bản Next |
|---|----------|----------|
| Chrome, toàn bộ | 173 đạt, 4 hỏng: đúng 2 `@fr009` và 2 `@fr025` | 177 đạt |
| WebKit (nhân của Safari), không so ảnh | Không chạy | 141 đạt |
| `yarn test` | Không chạy | 4 đạt |

Hai trong số 141 kịch bản WebKit chạy bằng bản sao có sửa, vì Playwright không cấp được quyền đọc bộ nhớ tạm cho WebKit: nội dung sao chép được ghi lại lúc gọi `writeText`.

## 4. Kịch bản phải có

API giả chọn tình huống theo giá trị `order`.

| Luồng | Kiểm tra | Yêu cầu |
|-------|----------|---------|
| Chuyển khoản | Đủ thông tin, ảnh QR đúng địa chỉ, sao chép ra `2500000`, đổi ngân hàng | FR-005, FR-006, FR-007 |
| Tự cập nhật | Từ chờ sang thành công, từ chờ sang huỷ, ngừng gọi API sau đó, giữ ngân hàng đang chọn | FR-008, FR-010 |
| Mất mạng | Lỗi vài lần rồi có lại; ngắt 60 giây; lỗi ngay lần đầu | FR-009, SC-003 |
| Phản hồi về muộn | "Đang chờ" về sau "thành công" | FR-025 |
| Đường dẫn | Năm trang, chữ hoa, dấu `/` ở cuối, mã đơn có `+` và `/`, đường dẫn lạ | FR-001 |
| Quay về | `returnUrl` theo từng trang, `redirectURL` hợp lệ chuyển đúng một lần, `javascript:` bị chặn | FR-002, FR-003, FR-004 |
| Thẻ | Lỗi từng ô, đổi ngôn ngữ khi đang có lỗi, gửi thành công, API từ chối, bấm hai lần, đơn có sẵn `checkoutUrl`, ba kết quả | FR-011 đến FR-015 |
| Nhiều giao dịch | Danh sách, giao dịch đã nhận, giữ giao dịch đang chọn | FR-005, FR-010 |
| Ngôn ngữ | Mặc định, đã lưu, không nháy, dạng số tiền; mở mọi màn hình bằng cả hai ngôn ngữ, không sót chữ của ngôn ngữ kia | FR-017, FR-018, SC-005 |
| Trường hợp biên | API trả lời chậm, trình duyệt chặn sao chép, ảnh QR hỏng, giảm chuyển động | Mục Edge Cases của spec |
| Giao diện | Ảnh chụp ở 320, 390, 768, 1280, 1920px, số tiền 1.250.000.000, không tràn ngang | FR-016, SC-006 |

Kịch bản gửi thẻ dùng một cặp khoá tạo riêng cho kiểm thử: API giả giải mã nội dung và kiểm tra đúng các trường trong [contracts/backend-api.md](./contracts/backend-api.md#tạo-phiên-thanh-toán-thẻ). Build cả hai bản với `PUPLIC_KEY` của cặp khoá đó.

## 5. Kiểm tra thủ công

| Việc | Cách làm | Đạt khi |
|------|----------|---------|
| Tốc độ (SC-004) | Chrome DevTools, "Slow 4G", CPU chậm 4 lần, 10 lần mở cho mỗi bản | Thấy thông tin thanh toán trong 3 giây, không chậm hơn bản Nuxt |
| Kích thước tải | Tổng JavaScript nén gzip của từng trang | Không quá 332 KB; `/card` không quá 481 KB |
| Trợ năng (SC-007) | Lighthouse ở mọi màn hình, cho cả hai bản | Không thấp hơn bản Nuxt; trang chuyển khoản và trang thẻ đạt 100/100 |
| Bàn phím (FR-019) | Chỉ dùng Tab, Enter, phím mũi tên để sao chép, đổi ngân hàng, gửi thẻ | Làm được hết, luôn thấy vị trí đang chọn |
| Docker | `docker build --build-arg API_URL=… -t epay-next .` rồi chạy với `-p 3000:3000` | Trang mở được ở cổng 3000 |
| API thật (SC-001) | Đường dẫn mẫu đã phát hành của cả năm loại, mở ở môi trường thử, gồm một lần gửi thẻ thành công | 100% đúng màn hình và đúng đơn, như bản Nuxt |
| Gỡ nền tảng cũ (FR-023) | Tìm `nuxt`, `vue`, `element-ui` trong mã nguồn và `package.json` | Không còn kết quả nào |

**Kết quả ngày 14/12/2026**, trên máy phát triển, giả lập 1,6 Mbps, trễ 150 ms, CPU chậm 4 lần, API giả:

| Trang | JavaScript Nuxt → Next | Thấy thông tin, trung vị Nuxt → Next | Next, p95 | Next, dưới 3 giây |
|-------|------------------------|--------------------------------------|-----------|-------------------|
| `/bank` | 343 → 145 KB | 4,2 → 2,7 giây | 2,7 giây | 40/40 |
| `/virtuals` | 337 → 145 KB | 4,1 → 2,7 giây | 2,9 giây | 40/40 |
| `/card` | 497 → 146 KB | 4,9 → 2,7 giây | 2,8 giây | 40/40 |

- Lượt đo ngay trước đó, khi máy đang làm việc khác, cho 35/40, 40/40 và 39/40. Biên còn lại mỏng: thêm mã hay ảnh vào trang thì phải đo lại.
- API giả trả lời ngay. Thời gian xử lý của API thật cộng thẳng vào các số trên, nên cần đo lại ở T056.
- Số của `/card` không gồm thư viện mã hoá (khoảng 170 KB), vì thư viện này tải sau khi biểu mẫu đã hiện.
- Trợ năng: Lighthouse 100/100 ở 13 màn hình, cả hai ngôn ngữ, cả hai bản.
- Bàn phím: sao chép, đổi ngân hàng, chọn giao dịch và gửi thẻ đều có kịch bản trong `e2e/edge.spec.mjs`.
- Docker: image mới (995 MB) và image từ tag `nuxt-final` (966 MB) đều mở được năm đường dẫn ở cổng 3000 dù `.env` ghi 3001. Đổi qua lại hai image, trang chuyển khoản mở từ trước vẫn nhận kết quả sau khoảng 5 giây và lựa chọn ngôn ngữ vẫn còn. Build bản cũ: `git archive nuxt-final | docker build --build-arg API_URL=… -t epay-nuxt -`.

Dòng "API thật" là bắt buộc trước khi đưa lên. API giả không chứng minh được hệ thống phía sau giải mã đúng dữ liệu thẻ.

## 6. Đưa lên và theo dõi

1. Trả lời hai câu hỏi cho người vận hành ở cuối [research.md](./research.md#điểm-còn-lại-cần-người-vận-hành-xác-nhận).
2. Ghi lại tỷ lệ đơn hoàn tất của 7 ngày trước (SC-008).
3. Triển khai, mở thử một đơn mỗi loại.
4. So tỷ lệ đơn hoàn tất trong 7 ngày. Giảm quá 1 điểm phần trăm thì quay lại bản cũ theo [contracts/deployment.md](./contracts/deployment.md#quay-lại-bản-cũ).

## Dọn dẹp

```bash
git worktree remove ../../epay-nuxt
```
