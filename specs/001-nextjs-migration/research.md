# Research: Chuyển trang thanh toán EPAY sang Next.js

**Ngày**: 2026-12-14 | **Plan**: [plan.md](./plan.md) | **Spec**: [spec.md](./spec.md)

Các điểm chưa rõ được kiểm chứng bằng một bản thử Next.js 16.5.1 build production, chạy cạnh bản Nuxt hiện tại trên cùng máy với API giả. Mục nào chỉ suy ra từ đọc mã nguồn hoặc tài liệu thì ghi rõ.

## Số đo của bản hiện tại

| Trang | JavaScript tải về (gzip) |
|-------|--------------------------|
| `/`, `/bank` | 332 KB |
| `/virtuals` | 326 KB |
| `/card` | 481 KB |

Bản thử Next: 174 KB khi gần như chưa có giao diện, 338 KB khi trang có thêm `node-rsa`. Đây là mức sàn, chưa phải kích thước cuối cùng.

## R1. Phiên bản và kiểu ứng dụng

- **Decision**: Next.js 16.5.1 với App Router, React 19.3.1, JavaScript (không TypeScript), build bằng Turbopack mặc định, chạy bằng `next start`.
- **Rationale**: 16.5.1 là bản `latest` trên npm. App Router cho phép đọc cookie ở server để trả về đúng ngôn ngữ ngay từ đầu (FR-018). Mã hiện tại là JavaScript; đổi thêm ngôn ngữ chỉ làm khó việc so sánh hai bản.
- **Alternatives considered**: Pages Router (không có lợi ích gì cho dự án mới); xuất trang tĩnh (không đọc được cookie ở server, sẽ nháy tiếng Việt); `output: "standalone"` (image nhỏ hơn nhưng phải đổi cách khởi động, để sau).

## R2. Phiên bản Node khi triển khai

- **Decision**: `node:24-alpine`.
- **Rationale**: Image hiện tại dùng Node 20, đã hết hỗ trợ từ 30/04/2026. Node 24 được hỗ trợ tới 30/04/2028 và image vẫn có sẵn yarn 1.22.22, nên các lệnh `yarn` trong `Dockerfile` không phải đổi. Next 16 yêu cầu Node từ 20.9.
- **Alternatives considered**: `node:26-alpine` (hỗ trợ tới 2029 nhưng image không còn kèm yarn); giữ Node 20 (trái với lý do chuyển nền tảng).

## R3. Mã hoá thông tin thẻ

- **Decision**: Giữ `node-rsa` 1.1.1 và hàm `rsaEncrypt` trong `utils/crypto.js`. Xoá hàm `genKeyPair`.
- **Rationale**: Thư viện chạy được trong trình duyệt với Turbopack mà không cần cấu hình, và tạo khối mã hoá 256 byte từ khoá công khai thật. Giữ nguyên hàm nghĩa là không có rủi ro lệch với hệ thống phía sau (FR-013). `genKeyPair` không được gọi ở đâu nhưng in khoá riêng ra nhật ký, trái với FR-014.
- **Alternatives considered**: Web Crypto có sẵn trong trình duyệt. Cách này giải mã ra kết quả giống hệt `node-rsa` trong cả 4 phép thử (ngắn, tiếng Việt có dấu, dài nhiều khối, vừa khít một khối) và bớt khoảng 164 KB. Bị loại vì `crypto.subtle` không tồn tại khi trang chạy qua HTTP, trong khi `node-rsa` vẫn chạy. Nên xét lại nếu SC-004 không đạt và mọi môi trường đều dùng HTTPS.

**Cập nhật 14/12/2026**: phép đo cho thấy `node-rsa` chiếm hơn nửa JavaScript của `/card` và làm biểu mẫu hiện chậm khoảng 1 giây. Vẫn giữ `node-rsa`, nhưng chỉ tải sau khi biểu mẫu đã hiện (`loadCrypto` trong `components/CardPayment.jsx`). Nếu lần tải đó lỗi thì lúc bấm thanh toán sẽ tải lại.

Thông số hiện tại: RSA 2048, OAEP với SHA-1, khoá PEM dạng `BEGIN PUBLIC KEY` được bọc base64. Dữ liệu dài được chia thành các khối bằng nhau, mỗi khối tối đa 214 byte.

## R4. Địa chỉ trang và tham số

- **Decision**: Mỗi đường dẫn là một trang riêng trong `app/`. Thêm `rewrites` trỏ `/bank`, `/virtual`, `/virtuals`, `/card` về chính nó.
- **Rationale**: Bản Nuxt chấp nhận cả `/Bank` và `/CARD`; Next thì phân biệt hoa thường. Với `rewrites`, bản thử trả về đúng trang cho `/Bank` và `/CARD`. Đường dẫn có dấu `/` ở cuối được chuyển 308 sang dạng không có, giữ nguyên tham số. Đường dẫn lạ vẫn trả 404 cùng màn hình "Không tìm thấy giao dịch".
- **Alternatives considered**: `trailingSlash: true` (làm mọi đường dẫn hiện có phải chuyển hướng thêm một lần); middleware (nhiều mã hơn cho cùng kết quả).

Mã đơn chứa `+`, `/`, `=` được đọc giống hệt ở hai bản. Khác biệt duy nhất: `?order` không có dấu `=` được gửi là chuỗi rỗng thay vì `null`; cả hai đều không phải mã đơn hợp lệ.

## R5. Cấu hình khi build và khi chạy

- **Decision**: Giữ tên `API_URL` và `PUPLIC_KEY`, đưa vào mã trình duyệt bằng mục `env` của `next.config.mjs`. Khởi động bằng `node --env-file-if-exists=.env node_modules/next/dist/bin/next start`, và tương tự với `dev`. Docker đặt `PORT=3000`.
- **Rationale**:
  - Next bỏ qua `PORT` trong `.env` (tài liệu Next xác nhận, bản thử chạy ở 3000), còn Nuxt dùng nó (chạy ở 3001). Cờ của Node khắc phục được, và biến môi trường thật vẫn được ưu tiên.
  - Cả hai bản đều cố định địa chỉ API lúc build.
  - Khi `API_URL` rỗng, bản Nuxt gọi API trên chính tên miền của trang. Bản mới giữ đúng như vậy và không chặn build, vì môi trường thật có thể đang dùng proxy cùng tên miền.
- **Alternatives considered**: tiền tố `NEXT_PUBLIC_` (bắt người vận hành đổi tên biến, trái FR-020); truyền cấu hình lúc chạy (hữu ích nhưng là thay đổi ngoài phạm vi).

Ghi chú: bản Nuxt đang đưa toàn bộ nội dung `.env` vào mã gửi tới trình duyệt. Hiện file này không có bí mật nào. Bản mới chỉ đưa ra hai biến đã khai báo.

## R6. Gọi API

- **Decision**: Một hàm `post(path, body)` dùng `fetch`, thay cho axios.
- **Rationale**: Ứng dụng chỉ có lệnh POST JSON. Request thật của bản hiện tại đã được ghi lại, gồm `Content-Type: application/json` và `Accept: application/json, text/plain, */*`; xem [contracts/backend-api.md](./contracts/backend-api.md).
- **Alternatives considered**: giữ axios (thêm một gói cho một hàm khoảng 10 dòng).

## R7. Thành phần giao diện

- **Decision**: Bỏ Element UI. Dùng ô nhập và biểu mẫu chuẩn của trình duyệt, tự viết phần kiểm tra và một thành phần thông báo nhỏ.
- **Rationale**: Element UI chỉ chạy với Vue 2. Ứng dụng chỉ dùng bốn thứ của nó: ô nhập có nút xoá, kiểm tra biểu mẫu, thông báo góc phải và vòng xoay chờ.
- **Alternatives considered**: một thư viện giao diện React (phải ghi đè gần hết kiểu dáng để giữ đúng FR-016).

Quy tắc kiểm tra phải giữ nguyên nằm ở [data-model.md](./data-model.md#thông-tin-người-trả-bằng-thẻ).

## R8. Kiểu dáng

- **Decision**: Giữ Tailwind 3 (3.4.19, nhánh `v3-lts`) và `tailwind.config.js`. Gộp các file SCSS thành một `app/globals.css`, bỏ Sass.
- **Rationale**: Các lớp Tailwind được giữ nguyên từng chữ nên giao diện không đổi. Hàm `theme()` và CSS lồng nhau đều chạy trong bản thử. Phần riêng của Sass chỉ còn vài chỗ như `&__sum`.
- **Alternatives considered**: Tailwind 4 (đổi tên lớp và giá trị mặc định, gây lệch giao diện trong lúc cần so sánh); giữ Sass (thêm một gói cho khoảng 150 dòng CSS).

Font và ảnh giữ trong `assets/`. Next gắn mã băm vào tên file, và CSS chứa font được lưu đệm dài hạn (`max-age=31536000, immutable`).

## R9. Hai ngôn ngữ

- **Decision**: Giữ `constants/messages.js` và cookie `epay_lang`. Server đọc cookie trong `app/layout.jsx`, trình duyệt đổi ngôn ngữ qua React context.
- **Rationale**: Bản thử trả về đúng `<html lang>` và nội dung cho tiếng Việt, tiếng Anh và cookie sai giá trị. Đổi ngôn ngữ không làm mất chữ đang nhập. Lựa chọn khách đã lưu vẫn dùng được.
- **Alternatives considered**: `next-intl` hoặc đưa ngôn ngữ vào đường dẫn (thêm gói, hoặc đổi địa chỉ trang bán hàng đang dùng).

## R10. Chứng minh hai bản giống nhau

- **Decision**: Thêm `@playwright/test` làm gói phát triển. Một bộ kịch bản duy nhất trong `e2e/` chạy với API giả, tìm phần tử theo chữ và vai trò, không theo lớp CSS. Bộ này phải đạt trên bản Nuxt trước, rồi chạy nguyên vẹn trên bản Next.
- **Rationale**: SC-002 đòi so hai bản trên cùng dữ liệu. Cùng một bộ kiểm tra cho cả hai là bằng chứng trực tiếp nhất, và ảnh chụp từ bản Nuxt dùng làm mẫu cho FR-016. Kịch bản của FR-009 phải hỏng trên bản Nuxt và đạt trên bản Next.
- **Alternatives considered**: kiểm tra bằng tay (30 tổ hợp trang và bề rộng, khó lặp lại); kiểm thử từng thành phần (phải viết hai lần cho Vue và React).

Bộ kiểm tra nằm ngoài `test/` vì `node --test` tự chạy mọi file trong thư mục đó.

## R11. Cách thay thế trong kho mã

- **Decision**: Thay tại chỗ trong một nhánh, sau khi bản Nuxt hiện tại đã được commit và gắn tag. Để so sánh, bản Nuxt được mở từ tag đó bằng một git worktree riêng.
- **Rationale**: Hai nền tảng dùng chung `package.json` và thư mục `components/`, nên chạy chung một thư mục sẽ vướng nhau. Tag cũng là điểm quay lại theo FR-022.
- **Alternatives considered**: thư mục con `next/` (cấu trúc tạm rồi phải dời lại); chuyển dần từng trang qua proxy (quá phức tạp cho 5 trang).

Xoá `package-lock.json`, chỉ giữ `yarn.lock`: `Dockerfile` dùng yarn, và cài bằng `npm ci` hiện không build được. Khi có nhiều lockfile, Next cảnh báo và đoán sai thư mục gốc; worktree này nằm trong một thư mục có lockfile khác nên cần đặt `turbopack.root`.

## R12. Tự cập nhật trạng thái

- **Decision**: Một thành phần dùng chung cho bốn trang chuyển khoản, hỏi API mỗi 10 giây. Lỗi chỉ hiện màn hình "Không tìm thấy giao dịch" khi chưa từng tải được đơn.
- **Rationale**: Bốn trang hiện có bốn bản sao của cùng đoạn mã, chỉ khác địa chỉ API, cách hiển thị và việc có tự chuyển hướng hay không. Đây là chỗ duy nhất cần sửa cho FR-009.
- **Alternatives considered**: thư viện tải dữ liệu như SWR (thêm gói và hành vi khác, ví dụ tự tải lại khi quay lại tab).

FR-025 được sửa ở cùng chỗ này: bỏ qua mọi phản hồi sau khi đã có kết quả cuối.

## Điểm còn lại cần người vận hành xác nhận

Không điểm nào chặn việc viết mã, nhưng phải có câu trả lời trước khi đưa lên thật:

1. Môi trường thật có truyền `--build-arg API_URL` không, hay đang dùng proxy cùng tên miền?
2. Có nơi nào ghi đè `NUXT_PORT` hoặc `NUXT_HOST` không? Bản mới đọc `PORT`.
