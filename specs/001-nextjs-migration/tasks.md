---

description: "Task list: chuyển trang thanh toán EPAY sang Next.js"
---

# Tasks: Chuyển trang thanh toán EPAY sang Next.js

**Input**: Design documents from `/specs/001-nextjs-migration/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: Có. SC-002 đòi mọi kịch bản nghiệm thu đạt trên cả hai bản, và kế hoạch chọn một bộ kịch bản chạy trong trình duyệt để chứng minh. Trong mỗi luồng, kịch bản được viết trước và phải **đạt trên bản Nuxt** rồi mới viết phần Next.

**Organization**: Nhóm theo luồng người dùng trong spec. Vì vậy kịch bản được viết ở đầu từng luồng, không viết hết một lần ở bước 1 như bảng trình tự trong plan.md; nguyên tắc "đạt trên bản Nuxt trước" không đổi.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Làm song song được (khác file, không phụ thuộc việc chưa xong)
- **[Story]**: Luồng người dùng tương ứng trong spec (US1 đến US6)

## Quy ước chung

- Mọi đường dẫn tính từ gốc kho mã. Lệnh dùng Git Bash. Máy không có `yarn` thì dùng `npx yarn@1.22.22`.
- Xem mã gốc của bản Nuxt bằng `git show nuxt-final:<đường dẫn>`, ví dụ `git show nuxt-final:pages/card.vue`.
- Chép nguyên văn các lớp Tailwind và câu chữ từ file `.vue` gốc (FR-016). Không "sửa cho đẹp" trong lúc chuyển.
- Khi viết xong một file `.jsx`, xoá file `.vue` tương ứng trong cùng việc đó.
- **Chạy trên bản Nuxt**: `BASE_URL=http://localhost:3001 yarn e2e <file>`. **Chạy trên bản Next**: `BASE_URL=http://localhost:3002 yarn e2e <file>`, sau khi build với `API_URL=http://localhost:4010 PUPLIC_KEY=$(cat e2e/.keys/public.b64) yarn build` và `PORT=3002 yarn start`.
- Chủ dự án đã đồng ý commit ở máy sau mỗi chặng (14/12/2026). Không push.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Có mốc Nuxt chạy được để so sánh, và khung dự án Next

- [X] T001 Xin chủ dự án đồng ý, rồi commit giao diện hai ngôn ngữ hiện có (mọi thay đổi trong `assets/`, `components/`, `constants/`, `layouts/`, `pages/`, `plugins/`, `test/`, `utils/`, `nuxt.config.js`, `package.json`, `tailwind.config.js`) và gắn tag `nuxt-final`. Commit riêng `specs/`, `.specify/`, `.claude/`. Không đưa `.nuxt/` hay `node_modules/` vào
- [X] T002 [P] Viết `e2e/make-keys.mjs`: dùng `generateKeyPairSync` của `node:crypto` tạo cặp khoá RSA 2048 chỉ dành cho kiểm thử, ghi `e2e/.keys/private.pem` (PKCS#8) và `e2e/.keys/public.b64` (PEM SPKI bọc base64 trên một dòng, cùng dạng với `PUPLIC_KEY`)
- [X] T003 [P] Viết `e2e/mock-api.mjs`: server `node:http` cổng 4010, bật CORS, chọn tình huống theo mã đơn (giải mã từ `data`), đúng các trường trong `contracts/backend-api.md` và `data-model.md` (giữ tên `vitualTx`). Tình huống: `one`, `two` (số ngân hàng), `ok`, `cancel`, `error`, `missing` (404 có `message`), `html500` (lỗi không phải JSON), `slow` (không trả lời), `multi` (ba giao dịch: một `SUCCEED`, hai `INITIAL`), `big` (amount 1250000000), `return-ok` và `return-cancel` (có `returnUrl`), `checkout` (có `cardTx.checkoutUrl`), `saved-card` (có `cardTx.paymentMethodCode`), `reject` (create-order trả 400 có `message`). `create-order` giải mã `data` bằng `e2e/.keys/private.pem` (OAEP-SHA1, từng khối 256 byte), trả `checkoutUrl` khi nội dung có đúng sáu trường theo thứ tự `fullname, mobile, email, address, paymentMethodCode, hashId`, còn lại trả 400. Có thêm hai trang đích `/gateway` và `/shop`
- [X] T004 Dựng bản Nuxt làm mốc ở `../../epay-nuxt` theo mục 1 của `specs/001-nextjs-migration/quickstart.md`, build với khoá trong `e2e/.keys/public.b64`, chạy ở cổng 3001. Xong khi `http://localhost:3001/bank?order=one` hiện đủ thông tin (cần T001, T002, T003)
- [X] T005 Viết lại `package.json`: `next` 16.5.1, `react` và `react-dom` 19.3.1, `node-rsa` 1.1.1; gói phát triển `tailwindcss` 3.4.19, `postcss`, `autoprefixer`, `@playwright/test` 1.66.0. Lệnh: `dev` và `start` là `node --env-file-if-exists=.env node_modules/next/dist/bin/next dev|start`, `build` là `next build`, `test` là `node --test`, `e2e` là `playwright test`. Bỏ mọi gói Nuxt, Vue, Element UI, axios, lodash, Sass, webpack. Xoá `package-lock.json`, tạo lại `yarn.lock` bằng yarn 1.22.22 (cần T001)
- [X] T006 [P] Viết `next.config.mjs`: `turbopack.root` là `import.meta.dirname`, `poweredByHeader: false`, mục `env` chỉ gồm `API_URL` và `PUPLIC_KEY`. Không chặn build khi `API_URL` rỗng (research R5)
- [X] T007 [P] Viết `postcss.config.mjs` (tailwindcss, autoprefixer) và sửa `content` trong `tailwind.config.js` thành `./app/**/*.jsx`, `./components/**/*.jsx`; giữ nguyên phần màu
- [X] T008 [P] Viết `playwright.config.mjs`: thư mục `e2e`, `channel: "chrome"`, `baseURL` lấy từ `BASE_URL` (mặc định `http://localhost:3002`), `webServer` chạy `node e2e/mock-api.mjs` với `reuseExistingServer: true`, ảnh mẫu lưu ở `e2e/__screenshots__/`
- [X] T009 [P] Thêm vào `.gitignore`: `e2e/.keys/`, `e2e/__screenshots__/`, `test-results/`, `playwright-report/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Những phần mọi màn hình đều cần

**⚠️ CRITICAL**: Chưa xong phần này thì chưa bắt đầu luồng nào

- [X] T010 [P] Chuyển `static/` thành `public/` bằng `git mv`
- [X] T011 [P] Viết `utils/api.js`: hàm `post(path, body)` dùng `fetch`, header `Content-Type: application/json` và `Accept: application/json, text/plain, */*`. Ghép địa chỉ từ `process.env.API_URL` bỏ dấu `/` ở cuối; rỗng thì gọi trên tên miền của trang. Mã ngoài 2xx thì ném lỗi kèm `message` nếu đọc được từ JSON; nội dung lỗi không phải JSON không được gây lỗi khác. Phản hồi 2xx không có nội dung trả về `null`
- [X] T012 [P] Sửa `constants/index.js` sang `import` ảnh SVG và dùng `.src` (giữ nguyên `name` và `label`); trong `utils/crypto.js` xoá `genKeyPair`, giữ nguyên `rsaEncrypt`
- [X] T013 [P] Viết `app/globals.css` gộp: ba dòng `@tailwind`, `@font-face` từ `assets/css/_fonts.scss` (đường dẫn `../assets/fonts/beVietnam/…`), `assets/css/_styles.scss`, và khối `<style>` của `components/pay/Shell.vue`, `Transfer.vue`, `Field.vue`, `Result.vue`. Viết `&__sum` và tương tự thành lớp đầy đủ như `.pay__sum`. Thêm lớp ô nhập thay Element UI: cao 56px, viền 1px `#83959f`, bo 8px, đệm ngang 15px (phải 30px khi có nút xoá), viền `#072b45` khi đang nhập và `#c22f2f` khi lỗi; nhãn đậm 600, cách ô 6px; mỗi ô cách nhau 32px; chữ lỗi 14px đặt tuyệt đối ngay dưới ô, cách 4px. Giữ khối `prefers-reduced-motion`. Xoá `assets/css/`
- [X] T014 [P] Viết `components/Locale.jsx` (`"use client"`): context với `locale` và `t(key, params)`, thay `{name}` như `plugins/i18n.js`; nhận ngôn ngữ ban đầu từ server. Nút đổi ngôn ngữ thuộc T043
- [X] T015 [P] Viết `components/pay/Result.jsx` từ `components/pay/Result.vue`, giữ `role="alert"`
- [X] T016 Viết `components/pay/Shell.jsx` từ `components/pay/Shell.vue`: props `amount`, `label`, `currency`, `summary`, `stand`, `children`; không có `children` thì hiện `t("loading")` với `role="status"`; không có `amount` thì để trống phần tiền (cần T014)
- [X] T017 [P] Viết `components/Toast.jsx`: context với hàm `notify({ title, message, duration })`, mặc định 4500 ms, tự ẩn, có nút đóng, `role="alert"`. Theo Element UI: rộng 330px, góc phải trên cách 16px, bo 8px, viền `#EBEEF5`, biểu tượng lỗi 24px, tiêu đề 16px đậm, nội dung 14px
- [X] T018 Viết `components/pay/NotFound.jsx` từ `layouts/error.vue` (nút tải lại gọi `window.location.reload()`) và `app/not-found.jsx` dùng nó (cần T014, T015, T016)
- [X] T019 Viết `app/layout.jsx`: đọc cookie `epay_lang` bằng `cookies()`, chỉ chấp nhận `en`, còn lại là `vi`; đặt `<html lang>`; metadata gồm title `EPAY`, icon `/favicon.png`, `formatDetection.telephone: false`; header với logo và chữ EPAY từ `layouts/default.vue`; bọc `Locale` và `Toast`. Xoá `pages/`, `layouts/`, `plugins/`, `store/`, `nuxt.config.js` (cần T013, T014, T017)
- [X] T020 Sửa `test/ui.test.mjs`: quét `t("…")` trong các file `.jsx` của `app/` và `components/` thay cho `$t("…")` trong `.vue`; giữ nguyên ba phép thử còn lại. Chạy `yarn test` (cần T018, T019)

**Checkpoint**: `yarn build` thành công, `yarn test` đạt, đường dẫn lạ trả 404 cùng màn hình "Không tìm thấy giao dịch" bằng đúng ngôn ngữ trong cookie

---

## Phase 3: User Story 1 - Chuyển khoản theo thông tin trên trang (Priority: P1) 🎯 MVP

**Goal**: `/`, `/bank`, `/virtual` hiện đủ thông tin, sao chép được, tự cập nhật, và không mất thông tin khi mất mạng

**Independent Test**: `yarn e2e e2e/transfer.spec.mjs` trên bản Next đạt toàn bộ, kể cả kịch bản `@fr009` và `@fr025`

### Tests for User Story 1 ⚠️

- [X] T021 [US1] Viết `e2e/transfer.spec.mjs`, tìm phần tử theo vai trò và chữ, không theo lớp CSS; dùng `page.clock` để tua 10 giây và `page.route` cho chuỗi phản hồi. Gồm: đủ thông tin trên ba trang; sao chép bốn ô (`2500000` và số tài khoản không có khoảng trắng); đổi ngân hàng làm đổi cả bốn thông tin; địa chỉ ảnh VietQR đúng từng ký tự theo `contracts/backend-api.md` (chặn mạng ra ngoài); chờ sang thành công và sang huỷ trong 10 giây; ngừng gọi API sau kết quả cuối; giữ ngân hàng đang chọn qua lần cập nhật; lỗi ở lần tải đầu hiện "Không tìm thấy giao dịch". Gắn thẻ `@fr009` cho: lỗi 500 nhiều lần, ngắt mạng 60 giây rồi có lại và nhận kết quả trong 10 giây. Gắn thẻ `@fr025` cho: phản hồi "đang chờ" về muộn sau "thành công" không làm đổi kết quả
- [X] T022 [US1] Chạy `e2e/transfer.spec.mjs` trên bản Nuxt: `--grep-invert "@fr009|@fr025"` phải đạt hết, `--grep "@fr009|@fr025"` phải **không đạt**. Kịch bản nào khác hỏng thì sửa kịch bản, không sửa bản Nuxt

### Implementation for User Story 1

- [X] T023 [P] [US1] Viết `components/pay/Field.jsx` từ `components/pay/Field.vue`: sao chép giá trị gốc bằng `navigator.clipboard`, nhãn "Đã chép" trong 2 giây, huỷ hẹn giờ khi gỡ thành phần, lỗi thì gọi `notify` với `copyFailed`; chia nhóm 4 số bằng CSS, không chèn khoảng trắng vào văn bản
- [X] T024 [US1] Viết `components/pay/Transfer.jsx` từ `components/pay/Transfer.vue`; các slot `before`, `bank`, `stand` thành props (cần T023)
- [X] T025 [P] [US1] Viết `components/BankTransfer.jsx` từ `components/home/Info.vue`: ô chọn chỉ hiện khi có từ hai tài khoản; chọn sẵn phần tử đầu; nhớ theo `bankName`; tên hiển thị là `bankFullname`, không có thì `bankName`; địa chỉ VietQR chèn giá trị nguyên văn; danh sách rỗng thì không hiện gì và không gây lỗi (cần T024)
- [X] T026 [P] [US1] Viết `components/VirtualTransfer.jsx` từ `components/virtual/Info.vue`: đọc `vitualTx` dạng đối tượng, tên ngân hàng là `bankCode` (cần T024)
- [X] T027 [P] [US1] Viết `components/OrderResult.jsx` từ `components/home/Status.vue`, chưa có phần quay về: `SUCCEED` là thành công, mọi trạng thái khác là "Giao dịch bị huỷ"
- [X] T028 [US1] Viết `components/OrderPage.jsx` (`"use client"`) với props `path`, `view` (`"bank"` hoặc `"virtual"`), `order`: gọi `post(path, { data: encodeURIComponent(order) })` ngay khi mở rồi mỗi 10000 ms; `status` là `SUCCEED` hoặc `CANCELED` thì sang kết quả và ngừng; phản hồi rỗng thì bỏ qua; lỗi khi **chưa** có đơn thì hiện `NotFound` và ngừng; lỗi khi **đã** có đơn thì giữ nguyên và thử lại ở lần sau (FR-009); dọn bộ hẹn giờ khi gỡ thành phần. Đã có kết quả cuối thì bỏ qua mọi phản hồi về sau (FR-025) (cần T024 đến T027)
- [X] T029 [US1] Viết `app/page.jsx` (`/orders/load-info`, `bank`), `app/bank/page.jsx` (`/bank/deposits/load-order-info`, `bank`), `app/virtual/page.jsx` (`/virtual/deposits/load-order-info`, `virtual`): đọc `order` bằng `await searchParams` rồi truyền cho `OrderPage`. Xoá `components/home/` và `components/virtual/Info.vue` (cần T028)
- [X] T030 [US1] Build bản Next và chạy `e2e/transfer.spec.mjs`: mọi kịch bản đạt, kể cả `@fr009` và `@fr025`

**Checkpoint**: Ba trang chuyển khoản dùng được trọn vẹn

---

## Phase 4: User Story 2 - Trang bán hàng không phải thay đổi gì (Priority: P1)

**Goal**: Mọi đường dẫn đã phát hành vẫn mở đúng, khách được đưa về đúng nơi

**Independent Test**: `yarn e2e e2e/links.spec.mjs` trên bản Next đạt. Các kịch bản `@card` và `@virtuals` chỉ đạt sau US3 và US4

### Tests for User Story 2 ⚠️

- [X] T031 [US2] Viết `e2e/links.spec.mjs` theo `contracts/urls.md`: năm đường dẫn mở đúng màn hình (gắn thẻ `@card`, `@virtuals`); chữ hoa như `/Bank`, `/CARD`; dấu `/` ở cuối giữ nguyên tham số; mã đơn `a+b/c=` gửi lên đúng `a%2Bb%2Fc%3D`; đường dẫn lạ trả 404; `returnUrl` chuyển ngay ở `/bank`, `/virtual`, `/virtuals` nhưng không ở `/`; `redirectURL` hợp lệ hiện nút, đồng hồ bắt đầu từ 10, hiện 0 rồi chuyển đúng một lần; `javascript:` không chạy và không hiện nút; chấp nhận đường dẫn mở ứng dụng. Chạy trên bản Nuxt: phải đạt hết

### Implementation for User Story 2

- [X] T032 [P] [US2] Thêm `rewrites` vào `next.config.mjs` trỏ `/bank`, `/virtual`, `/virtuals`, `/card` về chính nó để nhận cả chữ hoa (research R4)
- [X] T033 [P] [US2] Thêm phần quay về vào `components/OrderResult.jsx`: nhận `redirectURL`, lọc bằng `safeRedirect` trong `utils/redirect.js`; hiện nút và đồng hồ từ 10, giảm mỗi giây, hiện 0, chuyển đi ở nhịp kế tiếp đúng một lần; dọn bộ hẹn giờ khi gỡ thành phần
- [X] T034 [US2] Trong `components/OrderPage.jsx` thêm prop `followReturnUrl`: có kết quả cuối và `returnUrl` thì chuyển đi ngay; truyền `redirectURL` xuống `OrderResult`. Bật `followReturnUrl` ở `app/bank/page.jsx` và `app/virtual/page.jsx`, không bật ở `app/page.jsx`; cả ba trang đọc thêm `redirectURL` từ `searchParams` (cần T033)
- [X] T035 [US2] Build bản Next và chạy `e2e/links.spec.mjs --grep-invert "@card|@virtuals"`: đạt hết

**Checkpoint**: Ba trang chuyển khoản thay được bản Nuxt mà trang bán hàng không nhận ra

---

## Phase 5: User Story 3 - Thanh toán bằng thẻ (Priority: P2)

**Goal**: Nhập thông tin, mã hoá, sang cổng thẻ và xem kết quả

**Independent Test**: `yarn e2e e2e/card.spec.mjs` trên bản Next đạt; API giả giải mã được dữ liệu đã gửi

### Tests for User Story 3 ⚠️

- [X] T036 [US3] Viết `e2e/card.spec.mjs` và cho đạt trên bản Nuxt: gửi biểu mẫu trống hiện bốn lỗi và không gọi API; ô rỗng và ô sai định dạng có câu lỗi khác nhau; lỗi số điện thoại chỉ đổi khi rời ô; ô toàn dấu cách được chấp nhận; gửi hợp lệ thì API giả giải mã đúng và trang sang `/gateway`; bấm hai lần chỉ tạo một yêu cầu; `reject` hiện nguyên văn lỗi, giữ dữ liệu, bấm lại được; `checkout` sang thẳng cổng thẻ; `saved-card` chọn sẵn đúng thẻ; ba kết quả `ok`, `cancel`, `error` có số tiền và mã giao dịch; trang thẻ chỉ tải đơn một lần; `missing` hiện thông báo của API và "Không tìm thấy giao dịch"; không có thông tin cá nhân trong địa chỉ trang, console hay bộ nhớ trình duyệt (FR-014)

### Implementation for User Story 3

- [X] T037 [US3] Viết phần tải đơn và kết quả trong `components/CardPayment.jsx` (`"use client"`), từ `pages/card.vue`, `components/visa/Final.vue`, `components/visa/OrderInfo.vue` của tag `nuxt-final`: gọi `/card/deposits/load-order-info` một lần; có `cardTx.checkoutUrl` thì chuyển đi; có `cardTx.paymentMethodCode` thì chọn sẵn; `SUCCEED`, `CANCELED`, `ERROR` (hiện `error` nguyên văn, có nút tải lại); trạng thái lạ chỉ hiện số tiền và mã giao dịch; lỗi thì gọi `notify` nếu có `message` (3000 ms) và hiện `NotFound`
- [X] T038 [US3] Thêm biểu mẫu vào `components/CardPayment.jsx`: bốn loại thẻ từ `constants/index.js` bằng radio thật, mặc định `ATM`; bốn ô có nhãn, `autocomplete="off"` và nút xoá, đúng `id` và `type` như bản gốc. Quy tắc nguyên văn từ `data-model.md`: `fullname` và `address` "Không rỗng", kiểm tra khi "Gõ, rời ô, gửi"; `mobile` theo `/([0-9. -+]{8,15})/` và `email` theo `patternEmail` của bản gốc, kiểm tra khi "Rời ô, gửi". Lưu **khoá** của câu lỗi chứ không lưu câu chữ, để lỗi tự đổi theo ngôn ngữ. Gắn `aria-invalid` và `aria-describedby` cho ô có lỗi
- [X] T039 [US3] Thêm phần gửi vào `components/CardPayment.jsx`: `rsaEncrypt(process.env.PUPLIC_KEY, { fullname, mobile, email, address, paymentMethodCode, hashId })` đúng thứ tự này, `hashId` là mã đơn chưa mã hoá URL; gọi `/card/deposits/create-order`; khoá nút và hiện vòng xoay khi đang gửi, chặn cả lần bấm thứ hai trong cùng một nhịp; có `checkoutUrl` thì chuyển đi; lỗi thì mở lại nút và giữ dữ liệu
- [X] T040 [US3] Viết `app/card/page.jsx`, xoá `components/visa/`, build rồi chạy `e2e/card.spec.mjs` và `e2e/links.spec.mjs --grep @card`: đạt hết

**Checkpoint**: Luồng thẻ chạy trọn vẹn với API giả

---

## Phase 6: User Story 4 - Khoản nạp chia thành nhiều giao dịch (Priority: P2)

**Goal**: `/virtuals` cho chọn từng giao dịch và biết giao dịch nào đã nhận tiền

**Independent Test**: `yarn e2e e2e/split.spec.mjs` trên bản Next đạt

### Tests for User Story 4 ⚠️

- [X] T041 [US4] Viết `e2e/split.spec.mjs` và cho đạt trên bản Nuxt: tổng tiền, số tiền và nhãn trạng thái từng giao dịch; chọn giao dịch nào thì thông tin và ảnh QR của đúng giao dịch đó; giao dịch `SUCCEED` thay QR bằng thông báo đã nhận; trạng thái lạ không nhãn, không QR; giữ giao dịch đang chọn sau khi tua 10 giây; không hiện nội dung chuyển khoản

### Implementation for User Story 4

- [X] T042 [US4] Viết `components/SplitTransfer.jsx` từ `components/virtual/Infos.vue` (đọc `vitualTx` dạng mảng, tên ngân hàng là `bankName`, nhớ theo vị trí từ 0, `aria-pressed` trên nút); thêm `view="split"` vào `components/OrderPage.jsx`; viết `app/virtuals/page.jsx` (`/virtual/deposits/load-order-info`, có `followReturnUrl` và `redirectURL`); xoá `components/virtual/`. Build rồi chạy `e2e/split.spec.mjs` và `e2e/links.spec.mjs --grep @virtuals`: đạt hết (cần T034)

**Checkpoint**: Đủ năm trang; toàn bộ `e2e/links.spec.mjs` đạt

---

## Phase 7: User Story 5 - Dùng trang bằng tiếng Việt hoặc tiếng Anh (Priority: P3)

**Goal**: Đổi ngôn ngữ ở mọi màn hình và được nhớ cho lần sau

**Independent Test**: `yarn e2e e2e/language.spec.mjs` trên bản Next đạt

### Implementation for User Story 5

- [X] T043 [US5] Thêm nút đổi ngôn ngữ từ `layouts/default.vue` vào `components/Locale.jsx`, đặt trong header của `app/layout.jsx`: đổi `locale` không tải lại trang, đổi `document.documentElement.lang`, ghi cookie `epay_lang` với `path=/; max-age=31536000; samesite=lax`, giữ thuộc tính `lang` trên nút

### Tests for User Story 5 ⚠️

- [X] T044 [US5] Viết `e2e/language.spec.mjs`, cho đạt trên bản Nuxt rồi trên bản Next: mặc định tiếng Việt; cookie `en` thì HTML từ server đã là tiếng Anh; cookie sai giá trị thì tiếng Việt; chọn xong mở lại và mở đơn khác vẫn giữ; `2.500.000` và `2,500,000`; đổi ngôn ngữ khi biểu mẫu thẻ đang có lỗi thì lỗi đổi theo, dữ liệu còn nguyên, ô chưa có lỗi không bị kiểm tra thêm; mở mọi màn hình bằng từng ngôn ngữ và đối chiếu `constants/messages.js` để không sót chữ của ngôn ngữ kia, trừ nút đổi ngôn ngữ (SC-005)

**Checkpoint**: Mọi luồng của bản Nuxt đã có trên bản Next

---

## Phase 8: User Story 6 - Đưa bản mới lên và quay lại khi cần (Priority: P3)

**Goal**: Triển khai bằng cấu hình hiện có và quay lại được

**Independent Test**: Image mới chạy ở cổng 3000 với cấu hình hiện có; image cũ thay vào vẫn mở được cùng đường dẫn

- [X] T045 [P] [US6] Viết `.dockerignore` loại `node_modules`, `.next`, `.nuxt`, `.git`, `e2e`, `specs`, `.specify`, `.claude`. **Không** loại `.env`, vì nó cung cấp `PUPLIC_KEY`
- [X] T046 [P] [US6] Sửa `Dockerfile` theo `contracts/deployment.md`: `node:24-alpine`, thay `NUXT_HOST` và `NUXT_PORT` bằng `PORT=3000`, thêm `NEXT_TELEMETRY_DISABLED=1`, giữ `ARG API_URL`, `yarn install --frozen-lockfile`, `yarn build`, `yarn start`
- [X] T047 [US6] Bật Docker, build `Dockerfile` với `--build-arg API_URL=http://localhost:4010`, chạy `-p 3000:3000`: năm đường dẫn mở được, cổng trong container là 3000 dù `.env` ghi 3001 (cần T045, T046)
- [ ] T048 [US6] Thử quay lại bản cũ theo `specs/001-nextjs-migration/contracts/deployment.md`: build image từ tag `nuxt-final`, thay cho image mới ở cùng cổng, mở lại cùng năm đường dẫn; lựa chọn ngôn ngữ đã lưu vẫn còn; trang chuyển khoản mở từ trước lúc đổi bản vẫn nhận được kết quả (cần T047)
  - Đã đạt: đổi qua lại hai bản ở cổng 3000, năm đường dẫn mở được, giữ ngôn ngữ, trang mở từ trước vẫn nhận kết quả. Bản Nuxt lúc đó chạy trực tiếp trên máy, không phải từ image.
  - Còn thiếu: image từ tag `nuxt-final`. `nuxt build` trong Docker xong, nhưng bước xuất image hỏng vì ổ C của máy thử hết chỗ. Cần khoảng 10 GB trống rồi chạy `git archive nuxt-final | docker build --build-arg API_URL=… -t epay-nuxt -`.

**Checkpoint**: Triển khai và quay lại đều đã thử

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Chứng minh hai bản giống nhau và đủ điều kiện đưa lên

- [X] T049 [P] Viết `e2e/visual.spec.mjs`: chụp mọi màn hình ở 320, 390, 768, 1280, 1920px với tình huống `big`, kiểm tra không tràn ngang; tạo ảnh mẫu từ bản Nuxt bằng `--update-snapshots`, rồi so với bản Next. Sửa CSS của bản Next cho tới khi khớp, không tạo lại ảnh mẫu từ bản Next
- [X] T050 [P] Viết `e2e/edge.spec.mjs` và cho đạt trên cả hai bản: `slow` hiện trạng thái đang tải; `html500` hiện "Không tìm thấy giao dịch"; trình duyệt chặn sao chép thì hiện thông báo và chọn số tài khoản bằng tay không dính khoảng trắng; ảnh QR hỏng vẫn đọc được thông tin; bật giảm chuyển động thì không có hiệu ứng
- [X] T051 Chạy toàn bộ `yarn test` và `yarn e2e` trên bản Next, rồi `yarn e2e` trên bản Nuxt; chép bảng kết quả vào `specs/001-nextjs-migration/quickstart.md`. Khác biệt duy nhất được phép là `@fr009` và `@fr025` (SC-002)
- [X] T052 [P] Tìm `nuxt`, `vue`, `element-ui`, `axios`, `lodash`, `.scss` trong `package.json`, `app/`, `components/`, `constants/`, `utils/`, `Dockerfile` và gỡ mọi phần còn sót (FR-023)
- [X] T053 Đo tốc độ và kích thước theo mục 5 của `specs/001-nextjs-migration/quickstart.md` cho cả hai bản: JavaScript không quá 332 KB gzip, `/card` không quá 481 KB; thấy thông tin trong 3 giây. Nếu `/card` không đạt, xem lại research R3
- [X] T054 Kiểm tra Lighthouse mọi màn hình trên cả hai bản và đi hết các luồng chỉ bằng bàn phím, theo mục 5 của `specs/001-nextjs-migration/quickstart.md` (FR-019, SC-007)
- [ ] T055 Hỏi người vận hành hai điểm ở cuối `specs/001-nextjs-migration/research.md` (`--build-arg API_URL` hay proxy cùng tên miền; có ghi đè `NUXT_PORT` hoặc `NUXT_HOST` không) và sửa `specs/001-nextjs-migration/contracts/deployment.md` theo câu trả lời
- [ ] T056 Kiểm tra với API thật ở môi trường thử theo mục 5 của `specs/001-nextjs-migration/quickstart.md`: đường dẫn đã phát hành của cả năm loại và **một lần gửi thẻ thành công**. Bắt buộc trước khi ghép vào `main` (SC-001, cần T051)
- [ ] T057 Đưa lên và theo dõi theo mục 6 của `specs/001-nextjs-migration/quickstart.md`: ghi tỷ lệ đơn hoàn tất 7 ngày trước, so với 7 ngày sau, giảm quá 1 điểm phần trăm thì quay lại bản cũ (SC-008, cần T048, T055, T056)
- [ ] T058 Gỡ worktree `../../epay-nuxt` theo phần Dọn dẹp của `specs/001-nextjs-migration/quickstart.md`, giữ tag `nuxt-final` (cần T057)

---

## Dependencies & Execution Order

### Phase Dependencies

```text
Setup ──► Foundational ──► US1 (P1) ──► US2 (P1) ──► US4 (P2) ──┐
                       ├─► US3 (P2) ───────────────────────────┼─► Polish
                       ├─► US5 (P3) ◄── màn hình của US1–US4 ───┤
                       └─► US6 (P3) ───────────────────────────┘
```

- **Setup**: T004 cần T001 đến T003. T005 chỉ làm sau T001, vì từ lúc đó thư mục chính không chạy Nuxt được nữa.
- **Foundational**: chặn mọi luồng.

### User Story Dependencies

- **US1**: Chỉ cần Foundational.
- **US2**: Sửa tiếp `OrderPage` và `OrderResult` của US1. Kịch bản `@card` và `@virtuals` chờ US3 và US4.
- **US3**: Chỉ cần Foundational, làm song song với US1 được.
- **US4**: Dùng `Transfer` và `OrderPage` của US1, cùng `followReturnUrl` của US2.
- **US5**: Nút đổi ngôn ngữ chỉ cần Foundational; kịch bản kiểm tra cần đủ các màn hình.
- **US6**: T045 và T046 làm được ngay sau Foundational; T047 và T048 cần đủ năm trang.

### Within Each User Story

- Kịch bản viết trước và phải đạt trên bản Nuxt, trừ `@fr009` và `@fr025`. Riêng US5 và Polish viết sau cũng được, nhưng vẫn phải đạt trên bản Nuxt trước khi dùng để đánh giá bản Next.
- Kịch bản hỏng trên bản Nuxt nghĩa là kịch bản sai, không phải bản Nuxt sai.

### Parallel Opportunities

- Setup: T002, T003 trước; T006 đến T009 sau.
- Foundational: T010 đến T015 và T017.
- US1: T023 cùng T027; sau T024 thì T025 cùng T026.
- US2: T032, T033.
- US3 chạy song song với US1 và US2, vì không chung file nào ngoài phần Foundational.
- US6: T045, T046.
- Polish: T049, T050, T052.

---

## Parallel Example: User Story 1

```bash
# Sau khi T021 và T022 xong:
Task: "Viết components/pay/Field.jsx"          # T023
Task: "Viết components/OrderResult.jsx"        # T027
# Xong T024 thì tiếp:
Task: "Viết components/BankTransfer.jsx"       # T025
Task: "Viết components/VirtualTransfer.jsx"    # T026
# Rồi lần lượt T028, T029, T030
```

---

## Implementation Strategy

### MVP First

1. Setup và Foundational.
2. US1, rồi **dừng lại kiểm tra**: ba trang chuyển khoản đạt, kể cả FR-009 và FR-025.

US1 là bản dùng để xem và đánh giá, **chưa đưa lên thật được**. Theo spec, việc chuyển diễn ra một lần cho cả năm trang, nên chỉ ghép vào `main` sau T056.

### Incremental Delivery

1. US1 và US2: thay được phần chuyển khoản.
2. US3: thêm thẻ.
3. US4: đủ năm trang.
4. US5 và US6: ngôn ngữ và triển khai.
5. Polish: so sánh toàn diện, thử API thật, đưa lên.

---

## Notes

- Việc gắn `[P]` chạy song song được khi các việc ghi trong "(cần …)" đã xong.
- Từ T005 đến T056, nhánh chưa dùng để triển khai được.
- Dừng ở bất kỳ checkpoint nào cũng kiểm tra được riêng luồng đó.
