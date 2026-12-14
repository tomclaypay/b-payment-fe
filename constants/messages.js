// Both languages sit side by side so a key can never exist in only one of them.
export default {
  otherLanguage: { vi: "English", en: "Tiếng Việt" },
  loading: { vi: "Đang tải giao dịch…", en: "Loading your transaction…" },
  loadingSlow: {
    vi: "Hệ thống đang phản hồi chậm. Vui lòng giữ trang này mở.",
    en: "The system is responding slowly. Please keep this page open.",
  },

  // Amount panel
  amount: { vi: "Số tiền", en: "Amount" },
  amountDue: { vi: "Số tiền cần chuyển", en: "Amount to transfer" },
  depositTotal: { vi: "Tổng tiền nạp", en: "Total deposit" },
  waiting: {
    vi: "Đang chờ tiền về. Trang này tự cập nhật.",
    en: "Waiting for your transfer. This page updates itself.",
  },
  scan: {
    vi: "Quét bằng ứng dụng ngân hàng",
    en: "Scan with your banking app",
  },
  qrAlt: {
    vi: "Mã QR chuyển khoản {amount} VND",
    en: "QR code to transfer {amount} VND",
  },

  // Bank transfer
  transferTitle: {
    vi: "Chuyển khoản đúng thông tin này",
    en: "Transfer with these exact details",
  },
  chooseBank: { vi: "Chọn ngân hàng nhận", en: "Choose a receiving bank" },
  bank: { vi: "Ngân hàng", en: "Bank" },
  accountName: { vi: "Người nhận", en: "Account name" },
  accountNumber: { vi: "Số tài khoản", en: "Account number" },
  transferContent: { vi: "Nội dung chuyển khoản", en: "Transfer content" },
  contentHint: {
    vi: "Nhập đúng từng ký tự, không thêm chữ nào khác.",
    en: "Enter it character for character, with nothing added.",
  },
  copy: { vi: "Sao chép", en: "Copy" },
  copied: { vi: "Đã chép", en: "Copied" },
  copyFailed: {
    vi: "Không sao chép được. Chạm vào nội dung để chọn rồi tự sao chép.",
    en: "Couldn't copy. Tap the text to select it, then copy it yourself.",
  },
  noticeTitle: { vi: "Trước khi chuyển", en: "Before you transfer" },
  noticeContent: {
    vi: "Không thêm nội dung khác như Fund, Forex, Crypto…",
    en: "Don't add other words such as Fund, Forex or Crypto.",
  },
  noticeLiability: {
    vi: "Hệ thống không chịu trách nhiệm nếu người gửi nhập sai, như sai số tài khoản hoặc sai nội dung chuyển khoản.",
    en: "We are not responsible for sender mistakes, such as a wrong account number or wrong transfer content.",
  },
  noticeSupport: {
    vi: "Đã chuyển mà trang chưa cập nhật? Vui lòng liên hệ trung tâm hỗ trợ.",
    en: "Sent the money but this page hasn't updated? Contact the support centre.",
  },

  // Deposit split into several transfers
  transfersInDeposit: {
    vi: "Các giao dịch của khoản nạp này",
    en: "Transfers in this deposit",
  },
  transferNumber: { vi: "Giao dịch {n}", en: "Transfer {n}" },
  transferDone: { vi: "Giao dịch {n} đã nhận tiền", en: "Transfer {n} received" },
  received: { vi: "Đã nhận", en: "Received" },
  pending: { vi: "Chờ chuyển", en: "Waiting" },

  // Result
  succeedTitle: { vi: "Giao dịch thành công", en: "Payment successful" },
  succeedText: {
    vi: "Vui lòng kiểm tra tài khoản của bạn.",
    en: "Please check your account.",
  },
  canceledTitle: { vi: "Giao dịch bị huỷ", en: "Transaction cancelled" },
  expiredText: {
    vi: "Giao dịch bị huỷ do đã quá thời gian giao dịch.",
    en: "The transaction was cancelled because its time limit passed.",
  },
  canceledText: {
    vi: "Để biết thêm chi tiết, vui lòng liên hệ trung tâm hỗ trợ.",
    en: "Contact the support centre for details.",
  },
  failedTitle: { vi: "Giao dịch không thành công", en: "Payment failed" },
  goBack: { vi: "Quay lại trang trước", en: "Back to the previous page" },
  redirectIn: { vi: "Tự động chuyển sau {n}s", en: "Redirecting in {n}s" },
  reload: { vi: "Tải lại trang", en: "Reload page" },
  notFoundTitle: {
    vi: "Không tìm thấy giao dịch",
    en: "Transaction not found",
  },
  notFoundText: {
    vi: "Kiểm tra lại thông tin giao dịch, hoặc tải lại trang để thử lần nữa.",
    en: "Check the transaction details, or reload the page to try again.",
  },

  // Card payment
  cardTitle: {
    vi: "Thanh toán bằng thẻ quốc tế",
    en: "Pay by international card",
  },
  cardIntro: {
    vi: "Nhập thông tin đúng như trên thẻ thanh toán.",
    en: "Enter your details exactly as they appear on your card.",
  },
  cardType: { vi: "Loại thẻ", en: "Card type" },
  reference: { vi: "Mã giao dịch", en: "Transaction ID" },
  description: { vi: "Nội dung", en: "Description" },
  fullname: { vi: "Tên đầy đủ trên thẻ", en: "Full name on card" },
  fullnameRequired: {
    vi: "Nhập tên đầy đủ trên thẻ.",
    en: "Enter the full name on the card.",
  },
  mobile: { vi: "Số điện thoại", en: "Phone number" },
  mobileRequired: { vi: "Nhập số điện thoại.", en: "Enter a phone number." },
  mobileInvalid: {
    vi: "Số điện thoại chưa đúng. Ví dụ: 0912345678.",
    en: "That phone number isn't valid. Example: 0912345678.",
  },
  email: { vi: "Email", en: "Email" },
  emailRequired: { vi: "Nhập email.", en: "Enter an email address." },
  emailInvalid: {
    vi: "Email chưa đúng. Ví dụ: ten@example.com.",
    en: "That email isn't valid. Example: name@example.com.",
  },
  address: { vi: "Địa chỉ", en: "Address" },
  addressRequired: { vi: "Nhập địa chỉ.", en: "Enter an address." },
  pay: { vi: "Thanh toán", en: "Pay now" },
  alertTitle: { vi: "Thông báo", en: "Notice" },
};
