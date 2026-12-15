# Feature Specification: Chuyển trang thanh toán EPAY sang nền tảng mới

**Feature Branch**: `update-ui`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "Thay đổi code sang nextjs"

## Bối cảnh

Trang thanh toán EPAY đang chạy trên một nền tảng đã hết được hỗ trợ, nên không còn nhận bản vá bảo mật. Chủ sản phẩm yêu cầu chuyển sang Next.js.

Đây là việc thay phần nền bên dưới, không phải làm lại sản phẩm. Người trả tiền và trang bán hàng không được nhận ra sự khác biệt, trừ đúng hai điểm được cải thiện có chủ đích: mất mạng thoáng qua không còn làm mất thông tin chuyển khoản, và khách đã trả tiền không còn bị báo nhầm là giao dịch bị huỷ.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Chuyển khoản theo thông tin trên trang (Priority: P1)

Người trả tiền mở đường dẫn thanh toán từ trang bán hàng, thấy số tiền, tài khoản nhận, nội dung chuyển khoản và mã QR. Họ quét mã hoặc sao chép từng thông tin sang ứng dụng ngân hàng, rồi quay lại trang và thấy kết quả khi tiền về.

**Why this priority**: Đây là luồng chính, phục vụ ba trong năm loại đường dẫn. Nếu chỉ có luồng này, hệ thống vẫn thu được tiền.

**Independent Test**: Mở một đơn đang chờ bằng từng loại đường dẫn đơn lẻ, sao chép đủ bốn thông tin, đổi trạng thái đơn thành "thành công" ở hệ thống phía sau và quan sát trang tự cập nhật.

**Acceptance Scenarios**:

1. **Given** một đơn đang chờ tiền, **When** người trả tiền mở đường dẫn, **Then** trang hiện số tiền, ngân hàng, người nhận, số tài khoản, nội dung chuyển khoản và mã QR khớp với dữ liệu của đơn.
2. **Given** trang đang hiện số tiền 2.500.000 VND, **When** người trả tiền bấm sao chép số tiền, **Then** giá trị nhận được là `2500000`, không có dấu phân cách hay đơn vị, và nút báo đã chép.
3. **Given** đơn có nhiều ngân hàng nhận, **When** người trả tiền chọn ngân hàng khác, **Then** tên ngân hàng, người nhận, số tài khoản và mã QR cùng đổi theo ngân hàng vừa chọn.
4. **Given** trang đang mở và đơn chuyển sang thành công hoặc bị huỷ, **When** tối đa 10 giây trôi qua, **Then** trang tự chuyển sang màn hình kết quả tương ứng mà không cần tải lại.
5. **Given** thông tin chuyển khoản đã hiện, **When** một hoặc nhiều lần tự cập nhật bị lỗi, **Then** toàn bộ thông tin vẫn giữ nguyên trên màn hình và trang tiếp tục tự thử lại.
6. **Given** người trả tiền vừa có mạng trở lại sau khi bị ngắt, **When** tối đa 10 giây trôi qua, **Then** trang hiện trạng thái mới nhất của đơn.
7. **Given** trang đã hiện "thành công", **When** một phản hồi "đang chờ" cũ về muộn, **Then** trang vẫn hiện "thành công".

---

### User Story 2 - Trang bán hàng không phải thay đổi gì (Priority: P1)

Các trang bán hàng đang gửi khách tới EPAY bằng những đường dẫn sẵn có. Sau khi chuyển nền tảng, các đường dẫn đó vẫn mở đúng màn hình và khách vẫn được đưa về đúng nơi sau khi thanh toán.

**Why this priority**: Một đường dẫn hỏng đồng nghĩa với mất đơn hàng ở trang bán hàng, và EPAY không kiểm soát được lịch sửa của họ.

**Independent Test**: Lấy danh sách đường dẫn thật của cả năm loại, mở trên bản cũ và bản mới, so sánh màn hình hiện ra và địa chỉ được chuyển tới.

**Acceptance Scenarios**:

1. **Given** một đường dẫn thanh toán đã phát hành trước khi chuyển nền tảng, **When** khách mở nó trên bản mới, **Then** khách thấy đúng loại màn hình và đúng đơn như trên bản cũ.
2. **Given** đơn chuyển khoản qua ngân hàng hoặc tài khoản ảo có địa chỉ quay về do hệ thống cung cấp, **When** đơn thành công hoặc bị huỷ, **Then** khách được chuyển ngay tới địa chỉ đó.
3. **Given** đường dẫn có kèm địa chỉ quay về của trang bán hàng, **When** màn hình kết quả hiện ra, **Then** khách thấy nút quay lại và đồng hồ đếm ngược 10 giây, hết giờ thì được chuyển đi đúng một lần.
4. **Given** đường dẫn bị chỉnh sửa để địa chỉ quay về chứa mã lệnh, **When** khách mở nó, **Then** không có mã nào được chạy và nút quay lại không xuất hiện.

---

### User Story 3 - Thanh toán bằng thẻ (Priority: P2)

Người trả tiền chọn loại thẻ, nhập tên, số điện thoại, email, địa chỉ rồi được chuyển sang cổng thẻ. Khi quay lại, họ thấy kết quả giao dịch.

**Why this priority**: Đây là luồng thu tiền thứ hai, tách biệt với chuyển khoản và có dữ liệu cá nhân cần bảo vệ.

**Independent Test**: Mở một đơn thẻ đang chờ, gửi biểu mẫu thiếu thông tin, sửa cho đúng, gửi lại và xác nhận được đưa sang cổng thẻ.

**Acceptance Scenarios**:

1. **Given** biểu mẫu thẻ còn trống, **When** người trả tiền bấm thanh toán, **Then** mỗi ô thiếu hiện lỗi riêng bằng ngôn ngữ đang chọn và không có gì được gửi đi.
2. **Given** biểu mẫu hợp lệ, **When** người trả tiền bấm thanh toán, **Then** thông tin được mã hoá trước khi gửi và họ được chuyển sang cổng thẻ.
3. **Given** yêu cầu đang được xử lý, **When** người trả tiền bấm thanh toán thêm lần nữa, **Then** không có yêu cầu thứ hai nào được tạo.
4. **Given** cổng thẻ từ chối tạo giao dịch, **When** lỗi trả về, **Then** người trả tiền thấy nội dung lỗi, dữ liệu đã nhập còn nguyên và có thể bấm lại.
5. **Given** đơn thẻ đã có phiên thanh toán ở cổng thẻ, **When** người trả tiền mở đường dẫn, **Then** họ được chuyển thẳng sang cổng thẻ.
6. **Given** đơn thẻ đã thành công, bị huỷ hoặc lỗi, **When** người trả tiền mở đường dẫn, **Then** họ thấy đúng kết quả đó cùng số tiền và mã giao dịch.

---

### User Story 4 - Khoản nạp chia thành nhiều giao dịch (Priority: P2)

Với khoản nạp lớn được chia nhỏ, người trả tiền xem danh sách giao dịch, chọn từng giao dịch để lấy thông tin và biết giao dịch nào đã nhận tiền.

**Why this priority**: Chỉ một loại đường dẫn dùng tới, nhưng nhầm giao dịch sẽ khiến khách chuyển sai hoặc chuyển trùng tiền.

**Independent Test**: Mở khoản nạp có ba giao dịch, trong đó một giao dịch đã nhận tiền, rồi lần lượt chọn từng giao dịch.

**Acceptance Scenarios**:

1. **Given** khoản nạp có nhiều giao dịch, **When** trang mở ra, **Then** người trả tiền thấy tổng tiền, số tiền và trạng thái của từng giao dịch.
2. **Given** một giao dịch chưa nhận tiền, **When** người trả tiền chọn nó, **Then** thông tin nhận tiền và mã QR thuộc đúng giao dịch đó.
3. **Given** một giao dịch đã nhận tiền, **When** người trả tiền chọn nó, **Then** mã QR được thay bằng thông báo đã nhận tiền.
4. **Given** người trả tiền đang xem giao dịch thứ hai, **When** trang tự cập nhật, **Then** giao dịch thứ hai vẫn được chọn.

---

### User Story 5 - Dùng trang bằng tiếng Việt hoặc tiếng Anh (Priority: P3)

Người trả tiền đổi qua lại giữa tiếng Việt và tiếng Anh trên mọi màn hình, và lựa chọn được giữ cho lần sau.

**Why this priority**: Tính năng đã có ở bản hiện tại và phải được giữ lại, nhưng thiếu nó vẫn thanh toán được.

**Independent Test**: Đổi sang tiếng Anh, đi qua từng màn hình, đóng trình duyệt rồi mở lại.

**Acceptance Scenarios**:

1. **Given** khách vào lần đầu, **When** trang mở ra, **Then** nội dung hiện bằng tiếng Việt.
2. **Given** khách đã chọn tiếng Anh, **When** họ mở lại trang hoặc mở một đơn khác, **Then** nội dung hiện bằng tiếng Anh ngay từ đầu, không nháy qua tiếng Việt.
3. **Given** biểu mẫu thẻ đang hiện lỗi và đã nhập dở, **When** khách đổi ngôn ngữ, **Then** các lỗi đổi ngôn ngữ theo và dữ liệu đã nhập còn nguyên.
4. **Given** số tiền 2500000, **When** xem bằng tiếng Việt rồi tiếng Anh, **Then** trang lần lượt hiện `2.500.000` và `2,500,000`.

---

### User Story 6 - Đưa bản mới lên và quay lại khi cần (Priority: P3)

Người vận hành triển khai bản mới theo quy trình hiện có và đưa bản cũ trở lại nếu phát hiện vấn đề, không phải phối hợp với trang bán hàng.

**Why this priority**: Không ảnh hưởng trực tiếp tới khách, nhưng quyết định mức rủi ro của lần chuyển.

**Independent Test**: Triển khai bản mới ở môi trường thử bằng cấu hình đang dùng, quay về bản cũ, rồi kiểm tra cùng một đường dẫn ở cả hai lần.

**Acceptance Scenarios**:

1. **Given** cấu hình vận hành hiện có, **When** người vận hành triển khai bản mới, **Then** trang hoạt động mà không cần thêm thông tin cấu hình bắt buộc nào khác.
2. **Given** bản mới đang chạy và gặp sự cố, **When** người vận hành đưa bản cũ trở lại, **Then** mọi đường dẫn đã phát hành vẫn mở được.

### Edge Cases

- **Đơn không tồn tại, thiếu mã đơn, hoặc lỗi ngay ở lần tải đầu tiên**: hiện màn hình "Không tìm thấy giao dịch" kèm nút tải lại.
- **Hệ thống phía sau trả lời chậm**: hiện trạng thái đang tải, không hiện trang trắng.
- **Khách chuyển sang ứng dụng ngân hàng nhiều phút rồi quay lại**: thông tin còn nguyên và trạng thái được cập nhật trong 10 giây.
- **Đơn chuyển khoản đã có kết quả cuối**: trang ngừng tự cập nhật, và phản hồi cũ về muộn sau đó không làm đổi kết quả.
- **Trình duyệt chặn sao chép**: khách được báo và có thể tự chọn nội dung; số tài khoản tự chọn không dính khoảng trắng.
- **Ảnh QR không tải được**: thông tin chuyển khoản dạng chữ vẫn dùng được.
- **Số tiền hàng tỷ trên màn hình hẹp 320px**: hiện đầy đủ, không làm trang bị tràn ngang.
- **Khách đang mở trang đúng lúc chuyển bản**: trang đang mở vẫn hiện thông tin và nhận được kết quả.
- **Khách bật chế độ giảm chuyển động**: không có hiệu ứng động.

## Requirements *(mandatory)*

### Functional Requirements

**Giữ nguyên đường vào và đường ra**

- **FR-001**: Hệ thống PHẢI phục vụ đủ năm loại đường dẫn thanh toán hiện có, cùng địa chỉ và cùng tham số mã đơn:

  | Đường dẫn   | Màn hình                                    |
  |-------------|---------------------------------------------|
  | `/`         | Chuyển khoản, chọn một hoặc nhiều ngân hàng |
  | `/bank`     | Chuyển khoản nạp tiền qua ngân hàng         |
  | `/virtual`  | Chuyển khoản tới tài khoản ảo               |
  | `/virtuals` | Khoản nạp chia thành nhiều giao dịch        |
  | `/card`     | Thanh toán bằng thẻ                         |

- **FR-002**: Với `/bank`, `/virtual` và `/virtuals`, hệ thống PHẢI chuyển khách ngay tới địa chỉ quay về do hệ thống phía sau cung cấp khi đơn thành công hoặc bị huỷ. Với `/`, hệ thống KHÔNG tự chuyển theo địa chỉ này.
- **FR-003**: Trên màn hình kết quả chuyển khoản, khi đường dẫn có tham số `redirectURL` hợp lệ, hệ thống PHẢI hiện nút quay lại và đồng hồ đếm ngược từ 10 giây, rồi tự chuyển đúng một lần khi đồng hồ về 0.
- **FR-004**: Hệ thống PHẢI bỏ qua giá trị `redirectURL` có khả năng chạy mã lệnh, và vẫn chấp nhận địa chỉ web cùng đường dẫn mở ứng dụng.

**Chuyển khoản**

- **FR-005**: Hệ thống PHẢI hiện số tiền, ngân hàng, người nhận, số tài khoản và mã QR của đơn. Nội dung chuyển khoản PHẢI hiện trên `/`, `/bank` và `/virtual`.
- **FR-006**: Khách PHẢI sao chép được riêng từng thông tin: người nhận, số tài khoản, số tiền và nội dung chuyển khoản. Giá trị sao chép PHẢI là dữ liệu gốc, không kèm định dạng hiển thị.
- **FR-007**: Nội dung mã QR PHẢI giống hệt bản hiện tại với cùng một đơn và cùng ngân hàng được chọn.
- **FR-008**: Bốn trang chuyển khoản PHẢI tự cập nhật trạng thái đơn mỗi 10 giây và dừng lại khi đơn thành công hoặc bị huỷ.
- **FR-009**: Sau khi thông tin đơn đã hiện, mọi lỗi ở các lần tự cập nhật tiếp theo KHÔNG được xoá hay thay thế thông tin đó; hệ thống PHẢI tiếp tục thử lại theo chu kỳ.
- **FR-025**: Khi đơn đã thành công hoặc bị huỷ, hệ thống PHẢI giữ nguyên kết quả đó và bỏ qua mọi phản hồi về sau.
- **FR-010**: Ngân hàng hoặc giao dịch khách đang chọn PHẢI được giữ nguyên qua các lần tự cập nhật.

**Thanh toán bằng thẻ**

- **FR-011**: Hệ thống PHẢI cho chọn một trong bốn loại thẻ Napas, Mastercard, Visa, JCB, và chọn sẵn loại thẻ mà đơn đã có.
- **FR-012**: Hệ thống PHẢI yêu cầu tên trên thẻ, số điện thoại, email và địa chỉ, đồng thời kiểm tra định dạng số điện thoại và email theo đúng quy tắc của bản hiện tại.
- **FR-013**: Thông tin cá nhân trên biểu mẫu PHẢI được mã hoá trước khi rời khỏi trình duyệt, theo cách mà hệ thống phía sau hiện đang giải mã được.
- **FR-014**: Hệ thống KHÔNG được đưa thông tin cá nhân hoặc khoá mã hoá vào địa chỉ trang, nhật ký hay bộ nhớ lưu lại của trình duyệt.
- **FR-015**: Hệ thống PHẢI ngăn gửi trùng trong lúc một yêu cầu đang được xử lý.

**Giao diện và ngôn ngữ**

- **FR-016**: Mọi màn hình PHẢI giữ giao diện, câu chữ và thứ tự nội dung của bản hiện tại, trên cả điện thoại và máy tính. Thay đổi đã được đồng ý ngày 14/12/2026: từ 640px đến 1023px chuyển sang hai cột để thông tin và mã QR nằm cạnh nhau. Ngày 15/12/2026 đổi logo, tên và biểu tượng trên tab, hình nền khung xanh sang VA Speedpay theo yêu cầu của chủ dự án.
- **FR-017**: Toàn bộ chữ do trang tạo ra PHẢI có đủ tiếng Việt và tiếng Anh; mặc định là tiếng Việt.
- **FR-018**: Lựa chọn ngôn ngữ PHẢI được nhớ ít nhất 12 tháng trên cùng trình duyệt. Lựa chọn khách đã lưu ở bản hiện tại PHẢI còn hiệu lực trên bản mới.
- **FR-019**: Khách PHẢI hoàn tất được mọi thao tác chỉ bằng bàn phím, và mọi ô nhập, nút bấm, ảnh mang thông tin PHẢI có tên để trình đọc màn hình đọc được.

**Vận hành**

- **FR-020**: Bản mới PHẢI triển khai được bằng các giá trị cấu hình hiện có: địa chỉ hệ thống phía sau, khoá công khai và cổng phục vụ.
- **FR-021**: Bản mới PHẢI làm việc với hệ thống phía sau hiện tại mà không đòi hỏi thay đổi nào ở đó.
- **FR-022**: Người vận hành PHẢI quay lại được bản cũ mà trang bán hàng không phải thay đổi gì.
- **FR-023**: Khi hoàn tất, mã nguồn và các gói phụ thuộc của nền tảng cũ PHẢI được gỡ bỏ, chỉ còn một bản ứng dụng được bảo trì.
- **FR-024**: Ngoài FR-009 và FR-025, bản mới KHÔNG được thay đổi hành vi nào khác mà khách hoặc trang bán hàng nhận thấy được. Ngoại lệ thêm ngày 14/12/2026: lần tải đầu tiên mất mạng hoặc lỗi 5xx thì thử lại tới 90 giây thay vì báo ngay không tìm thấy.

### Key Entities

- **Đơn thanh toán**: số tiền, nội dung chuyển khoản, mã giao dịch, trạng thái (đang chờ, thành công, bị huỷ, lỗi), địa chỉ quay về, thông báo lỗi nếu có.
- **Tài khoản nhận tiền**: tên ngân hàng, tên đầy đủ của ngân hàng, người nhận, số tài khoản. Một đơn có một hoặc nhiều tài khoản nhận.
- **Giao dịch tài khoản ảo**: số tiền, tài khoản nhận, mã QR, trạng thái riêng. Một khoản nạp có một hoặc nhiều giao dịch.
- **Phiên thanh toán thẻ**: loại thẻ đã chọn và địa chỉ cổng thẻ, gắn với một đơn.
- **Thông tin người trả bằng thẻ**: tên trên thẻ, số điện thoại, email, địa chỉ. Chỉ tồn tại trong lúc nhập và gửi, không được lưu lại.
- **Lựa chọn ngôn ngữ**: tiếng Việt hoặc tiếng Anh, gắn với trình duyệt của khách.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% đường dẫn mẫu của cả năm loại mở đúng màn hình và đúng đơn, không trang bán hàng nào phải sửa đổi.
- **SC-002**: 100% kịch bản nghiệm thu trong tài liệu này đạt trên bản mới. Khi so với bản hiện tại trên cùng dữ liệu, khác biệt duy nhất là FR-009 và FR-025.
- **SC-003**: Khi ngắt mạng 60 giây trên trang chuyển khoản đang mở, thông tin còn nguyên trong 100% lần thử, và trạng thái mới nhất hiện ra trong vòng 10 giây sau khi có mạng.
- **SC-004**: Trên điện thoại tầm trung dùng mạng 4G, khách thấy thông tin thanh toán trong vòng 3 giây ở ít nhất 95% lần mở, và không chậm hơn bản hiện tại trong cùng điều kiện đo.
- **SC-005**: 100% màn hình và thông báo do trang tạo ra hiện đúng ở cả hai ngôn ngữ, không sót chữ của ngôn ngữ kia (trừ nút đổi ngôn ngữ).
- **SC-006**: Không màn hình nào bị tràn ngang ở bề rộng từ 320px đến 1920px, kể cả với số tiền hàng tỷ. Từ 14/12/2026 kiểm tra thêm ở 280px, 3440px, điện thoại xoay ngang, và chữ phóng to 200% (`e2e/devices.spec.mjs`).
- **SC-007**: Điểm kiểm tra trợ năng tự động của mọi màn hình không thấp hơn bản hiện tại (100/100 ở trang chuyển khoản và trang thẻ, đo ngày 14/12/2026).
- **SC-008**: Trong 7 ngày đầu sau khi chuyển, tỷ lệ đơn hoàn tất không thấp hơn trung bình của 7 ngày liền trước quá 1 điểm phần trăm.

## Assumptions

- **Nền tảng đích là yêu cầu cho trước**: Next.js do chủ sản phẩm chỉ định. Cách chuyển đổi cụ thể thuộc về bước lập kế hoạch.
- **Bản hiện tại dùng để so sánh là giao diện mới hai ngôn ngữ** trong nhánh `update-ui`. Phần này chưa được lưu vào lịch sử mã nguồn tại thời điểm viết spec và cần được lưu lại trước khi bắt đầu chuyển, để có mốc so sánh và quay về.
- **Chuyển toàn bộ trong một lần**, thay thế ngay trong cùng kho mã và cùng địa chỉ; không chạy song song hai nền tảng lâu dài.
- **"Lỗi" trong FR-009 gồm cả mất mạng lẫn phản hồi lỗi từ hệ thống phía sau**, vì sau khi đơn đã hiện thì giữ lại thông tin an toàn hơn là xoá đi.
- **FR-025 được thêm ngày 14/12/2026** theo quyết định của chủ sản phẩm. Lỗi đã được mô phỏng lại bằng logic của bản hiện tại, chưa thử với hệ thống phía sau thật.
- **Thanh tải mặc định của nền tảng cũ không được dựng lại**: bản hiện tại nháy một vạch đen cao 2px ở mép trên màn hình khoảng nửa giây mỗi lần gọi hệ thống phía sau. Đây là phần có sẵn của nền tảng cũ, không thuộc thiết kế. Phát hiện ngày 14/12/2026 khi chụp ảnh mẫu, cần chủ sản phẩm xác nhận.
- **Trang thẻ không tự cập nhật trạng thái** như bốn trang chuyển khoản. Bản hiện tại hoạt động như vậy và được giữ nguyên.
- **Giữ nguyên các trường hợp hiện đang để trống**: danh sách ngân hàng hoặc giao dịch rỗng, và trạng thái thẻ ngoài các trạng thái đã biết. Nếu muốn có thông báo riêng, cần quyết định ở bước làm rõ.
- **Thông báo lỗi do hệ thống phía sau trả về** hiện nguyên văn, không được dịch.
- **Địa chỉ quay về của trang bán hàng chỉ bị chặn khi có thể chạy mã lệnh**; giới hạn theo danh sách tên miền tin cậy nằm ngoài phạm vi.
- **Ngoài phạm vi**: thiết kế lại giao diện, thêm ngôn ngữ, thêm phương thức thanh toán, thay đổi hệ thống phía sau.
- **Phụ thuộc**: hệ thống phía sau và dịch vụ tạo ảnh VietQR tiếp tục hoạt động như hiện nay; có môi trường thử với đơn mẫu cho cả năm loại đường dẫn; có số liệu tỷ lệ đơn hoàn tất để đo SC-008.
