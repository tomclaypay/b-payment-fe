# Implementation Plan: Chuyển trang thanh toán EPAY sang Next.js

**Branch**: `update-ui` | **Date**: 2026-12-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-nextjs-migration/spec.md`

## Summary

Thay Nuxt 2 bằng Next.js 16 ngay trong kho mã hiện tại, giữ nguyên địa chỉ trang, API, cấu hình, giao diện và hai ngôn ngữ. Khách chỉ thấy hai thay đổi: mất mạng thoáng qua không còn xoá thông tin chuyển khoản (FR-009), và phản hồi về muộn không còn làm hiện nhầm "đã huỷ" (FR-025).

Cách làm: viết một bộ kịch bản chạy trong trình duyệt và cho nó đạt trên bản Nuxt trước, sau đó thay nền tảng và chạy lại đúng bộ đó. Những phần không phụ thuộc Vue được giữ nguyên: chữ hai ngôn ngữ, mã hoá thẻ, định dạng tiền, chặn địa chỉ quay về, lớp Tailwind, font và ảnh.

## Technical Context

**Language/Version**: JavaScript (ES modules, JSX), Node.js 24 LTS

**Primary Dependencies**: next 16.5.1, react và react-dom 19.3.1, node-rsa 1.1.1; khi build: tailwindcss 3.4.19, postcss, autoprefixer

**Storage**: Không có. Một cookie `epay_lang` ở trình duyệt

**Testing**: `node --test` cho các hàm thuần (đã có), `@playwright/test` 1.66 cho kịch bản trong trình duyệt (mới), API giả bằng Node

**Target Platform**: Container Linux (`node:24-alpine`); trình duyệt điện thoại và máy tính hiện hành

**Project Type**: Ứng dụng web chỉ có giao diện, gọi API có sẵn

**Performance Goals**: Thấy thông tin thanh toán trong 3 giây ở 95% lần mở trên 4G (SC-004). JavaScript mỗi trang không vượt bản Nuxt: 332 KB gzip, riêng `/card` 481 KB

**Constraints**: Không đổi đường dẫn, API, tên biến cấu hình. Chạy được cả khi trang không có HTTPS, như hiện nay. Quay lại bản cũ được mà không đổi gì khác

**Scale/Scope**: 5 trang, 13 thành phần, khoảng 1.600 dòng mã nguồn

Không còn mục NEEDS CLARIFICATION. Các quyết định và phép thử nằm ở [research.md](./research.md).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` vẫn là mẫu chưa điền, nên dự án chưa có nguyên tắc nào để đối chiếu. **Không có cổng kiểm tra nào được áp dụng**, cả trước nghiên cứu lẫn sau thiết kế. Nếu muốn có, chạy `/speckit-constitution` rồi kiểm tra lại kế hoạch này.

Thay vào đó, kế hoạch tự đối chiếu với các ràng buộc của spec:

| Ràng buộc | Trạng thái sau thiết kế |
|-----------|-------------------------|
| Trang bán hàng và API không phải đổi gì (FR-001, FR-021) | Đạt. Đã thử cả chữ hoa và dấu `/` ở cuối |
| Cấu hình giữ nguyên (FR-020) | Đạt ngoài Docker. Trong Docker, `NUXT_PORT` đổi thành `PORT`, mặc định vẫn 3000; cần người vận hành xác nhận không có chỗ nào ghi đè biến cũ |
| Chỉ FR-009 và FR-025 thay đổi hành vi (FR-024) | Đạt. Các điểm trông như thiếu sót được ghi rõ là giữ nguyên |
| Chỉ còn một nền tảng (FR-023) | Đạt ở bước 6 |

## Project Structure

### Documentation (this feature)

```text
specs/001-nextjs-migration/
├── spec.md
├── plan.md              # File này
├── research.md          # Quyết định và kết quả thử nghiệm
├── data-model.md        # Dữ liệu, quy tắc kiểm tra, trạng thái màn hình
├── quickstart.md        # Cách chạy và chứng minh hai bản giống nhau
├── contracts/
│   ├── urls.md          # Đường dẫn và tham số cho trang bán hàng
│   ├── backend-api.md   # Lời gọi API
│   └── deployment.md    # Cấu hình, Docker, quay lại bản cũ
├── checklists/requirements.md
└── tasks.md             # Do /speckit-tasks tạo, chưa có
```

### Source Code (repository root)

```text
app/
├── layout.jsx           # <html lang>, đọc cookie, header   ← layouts/default.vue, nuxt.config.js (head)
├── globals.css          # toàn bộ CSS riêng                  ← assets/css/*, <style> trong components/pay
├── not-found.jsx        # 404                                ← layouts/error.vue
├── page.jsx             # /                                  ← pages/index.vue
├── bank/page.jsx        #                                    ← pages/bank.vue
├── virtual/page.jsx     #                                    ← pages/virtual.vue
├── virtuals/page.jsx    #                                    ← pages/virtuals.vue
└── card/page.jsx        #                                    ← pages/card.vue

components/
├── Locale.jsx           # context, t(), nút đổi ngôn ngữ     ← plugins/i18n.js, layouts/default.vue
├── Toast.jsx            # thông báo góc phải                 ← Element UI Notification
├── OrderPage.jsx        # tự cập nhật, dùng chung 4 trang    ← phần script của 4 trang
├── BankTransfer.jsx     # / và /bank                         ← home/Info.vue
├── VirtualTransfer.jsx  # /virtual                           ← virtual/Info.vue
├── SplitTransfer.jsx    # /virtuals                          ← virtual/Infos.vue
├── OrderResult.jsx      # kết quả, đếm ngược                 ← home/Status.vue
├── CardPayment.jsx      # biểu mẫu và kết quả thẻ            ← pages/card.vue, visa/*
└── pay/                 # Shell, Transfer, Field, Result, NotFound (.jsx thay .vue)

constants/               # messages.js giữ nguyên; index.js đổi cách nạp ảnh
utils/                   # format.js, redirect.js giữ nguyên; crypto.js bỏ genKeyPair; api.js mới
assets/                  # fonts/, images/ giữ nguyên; css/ xoá
public/                  # ← static/
test/ui.test.mjs         # đổi phần quét từ .vue sang .jsx
e2e/                     # mock-api.mjs, *.spec.mjs (mới)

next.config.mjs, postcss.config.mjs, playwright.config.mjs, .dockerignore   # mới
tailwind.config.js, package.json, Dockerfile, yarn.lock, .gitignore          # sửa
```

Xoá khi hoàn tất: `pages/`, `layouts/`, `plugins/`, `store/`, `static/`, `assets/css/`, mọi file `.vue`, `nuxt.config.js`, `package-lock.json`.

**Structure Decision**: Một ứng dụng Next.js ở thư mục gốc, thay tại chỗ. Trang trong `app/` chỉ đọc tham số rồi giao cho thành phần chạy ở trình duyệt. `constants/`, `utils/`, `assets/` giữ nguyên vị trí để phần lớn mã không đổi và lịch sử git còn theo dõi được.

## Trình tự thực hiện

Mỗi bước kết thúc ở trạng thái kiểm tra được. Không bước nào để cả hai nền tảng trong cùng một `package.json`.

| Bước | Nội dung | Xong khi |
|------|----------|----------|
| 0. Mốc | Commit giao diện hai ngôn ngữ, gắn tag `nuxt-final` | Tag build và chạy được từ một worktree riêng |
| 1. Lưới an toàn | API giả, kịch bản Playwright, ảnh mẫu | Mọi kịch bản đạt trên bản Nuxt, trừ FR-009 và FR-025 |
| 2. Khung | Thay gói và cấu hình, `layout`, CSS, ngôn ngữ, 404, đủ 5 đường dẫn | Build được; kịch bản đường dẫn và ngôn ngữ đạt |
| 3. Chuyển khoản (US1, US2) | `pay/*`, `Toast`, `OrderPage`, `BankTransfer`, `VirtualTransfer`, `OrderResult` | `/`, `/bank`, `/virtual` đạt, gồm cả FR-009 và FR-025 |
| 4. Thẻ (US3) | `CardPayment` | Kịch bản thẻ đạt, API giả giải mã đúng |
| 5. Nhiều giao dịch (US4) | `SplitTransfer` | `/virtuals` đạt |
| 6. Triển khai (US6) | `Dockerfile`, `.dockerignore`, xoá phần Nuxt còn lại | Image chạy ở cổng 3000; không còn gói hay file Nuxt |
| 7. Nghiệm thu | Toàn bộ [quickstart.md](./quickstart.md), gồm kiểm tra với API thật | Mọi mục đạt |

Ngôn ngữ (US5) nằm ở bước 2 vì mọi màn hình đều cần. Từ bước 2 đến bước 5 nhánh chưa dùng được để triển khai; chỉ ghép vào `main` sau bước 7.

## Rủi ro

| Rủi ro | Cách xử lý |
|--------|------------|
| Hệ thống phía sau không giải mã được dữ liệu thẻ | Dùng lại nguyên hàm và thư viện; thử một lần gửi thật trước khi đưa lên |
| Môi trường thật dựa vào điều chưa ghi lại: proxy cùng tên miền, `NUXT_PORT` | Giữ cách hiểu `API_URL` rỗng; hai câu hỏi cho người vận hành trong research.md |
| Giao diện lệch khi bỏ Element UI | So ảnh chụp ở 5 bề rộng với bản Nuxt |
| Kịch bản viết theo cách hiểu sai về bản cũ | Phải đạt trên bản Nuxt trước khi dùng cho bản Next |

## Complexity Tracking

Không có vi phạm nào cần giải trình. Gói phát triển mới duy nhất ngoài Next và React là `@playwright/test`; lý do ở [research.md, R10](./research.md#r10-chứng-minh-hai-bản-giống-nhau).
