import React, { useState, useEffect } from 'react';
import { Book, Order } from '../types';
import { dbService } from '../lib/database';
import { triggerAppsScript } from '../lib/appsScript';
import { 
  X, Check, Copy, CreditCard, User, Phone, MapPin, 
  ArrowRight, ShieldCheck, Ticket, Download 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface OrderFormProps {
  book: Book | null;
  onClose: () => void;
  activeRef: string | null;
  onOrderSuccess: (order: Order) => void;
}

export default function OrderForm({ book, onClose, activeRef, onOrderSuccess }: OrderFormProps) {
  if (!book) return null;

  // Form inputs
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [affiliateId, setAffiliateId] = useState(activeRef || '');
  
  // App states
  const [loading, setLoading] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [referringAffiliateName, setReferringAffiliateName] = useState<string | null>(null);

  // Synchronize affiliateId with parent's activeRef state
  useEffect(() => {
    if (activeRef) {
      setAffiliateId(activeRef);
    }
  }, [activeRef]);

  // Check if refferal code is valid
  useEffect(() => {
    if (affiliateId) {
      const aff = dbService.getAffiliateById(affiliateId);
      if (aff) {
        setReferringAffiliateName(aff.name);
      } else {
        setReferringAffiliateName(null);
      }
    } else {
      setReferringAffiliateName(null);
    }
  }, [affiliateId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      alert('Vui lòng điền đầy đủ thông tin giao hàng!');
      return;
    }

    setLoading(true);

    // Validate if the affiliate ref ID entered manually actually exists
    let exactAffiliateId: string | null = null;
    if (affiliateId.trim()) {
      const validAff = dbService.getAffiliateById(affiliateId.trim());
      if (validAff) {
        exactAffiliateId = validAff.id;
      }
    }

    setTimeout(() => {
      const order = dbService.createOrder({
        bookId: book.id,
        bookName: book.title,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        affiliateId: exactAffiliateId,
        amount: book.price
      });

      // Synchronize to Google Sheets via Google Apps Script (runs in the background)
      triggerAppsScript('create_order', order)
        .then(res => {
          if (res.success) {
            console.log('[Google Sheet] Gửi đơn hàng lên Sheet thành công:', res.message);
          } else {
            console.warn('[Google Sheet] Gửi đơn hàng lên Sheet thất bại:', res.message);
          }
        })
        .catch(err => console.error('[Google Sheet] Lỗi kết nối Google Sheets:', err));

      setCreatedOrder(order);
      setLoading(false);
      onOrderSuccess(order);
    }, 700);
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // VietQR configuration
  const VIETQR_BANK_ID = 'vietinbank';
  const VIETQR_ACCOUNT_NO = '14122666';
  const VIETQR_TEMPLATE = 'compact'; // compact, qr_only, print
  const VIETQR_ACCOUNT_NAME = 'HKD BAC HAI';

  const qrUrl = createdOrder
    ? `https://img.vietqr.io/image/${VIETQR_BANK_ID}-${VIETQR_ACCOUNT_NO}-${VIETQR_TEMPLATE}.png?amount=${createdOrder.amount}&addInfo=${encodeURIComponent(createdOrder.transferNote)}&accountName=${encodeURIComponent(VIETQR_ACCOUNT_NAME)}`
    : '';

  return (
    <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-3xl shadow-xl w-full max-w-2xl overflow-hidden border border-emerald-100 max-h-[90vh] flex flex-col"
      >
        {/* Modal Header */}
        <div className="bg-emerald-50 px-6 py-4 flex items-center justify-between border-b border-emerald-100">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-700" />
            <h2 className="font-display font-bold text-lg text-emerald-950">
              {!createdOrder ? 'Thông Tin Đặt Sách' : 'Thanh Toán Đơn Hàng'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-emerald-800 hover:text-emerald-950 p-1 hover:bg-emerald-100 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body Scroll Container */}
        <div className="flex-grow overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {!createdOrder ? (
              /* --- ORDER SUBMISSION FORM --- */
              <motion.form
                key="submit-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                {/* Book Brief Display */}
                <div className="flex gap-4 p-4 bg-emerald-50/40 rounded-2xl border border-emerald-100/50">
                  <img
                    src={book.coverImage}
                    alt={book.title}
                    className="w-16 h-22 object-cover rounded-md shadow-sm border border-emerald-100"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex flex-col justify-between">
                    <div>
                      <h4 className="font-display font-bold text-neutral-800 text-base leading-tight">
                        {book.title}
                      </h4>
                      <p className="text-xs text-neutral-500 mt-1">Tác giả: {book.author}</p>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-bold text-emerald-700">
                        {book.price.toLocaleString('vi-VN')} đ
                      </span>
                      <span className="text-xs text-neutral-400 line-through">
                        {book.originalPrice.toLocaleString('vi-VN')} đ
                      </span>
                    </div>
                  </div>
                </div>

                <h3 className="font-display font-bold text-neutral-800 text-sm uppercase tracking-wide border-b border-neutral-100 pb-2">
                  Thông tin giao hàng (Giao tận nhà miễn phí)
                </h3>

                {/* Form fields */}
                <div className="space-y-4">
                  {/* Name field */}
                  <div>
                    <label className="block text-xs font-bold text-neutral-600 mb-1.5 flex items-center gap-1.5 uppercase">
                      <User className="w-3.5 h-3.5 text-emerald-600" />
                      Họ tên người nhận <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Nguyễn Văn A"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all duration-200 outline-none px-4 py-3 rounded-xl text-sm"
                    />
                  </div>

                  {/* Phone field */}
                  <div>
                    <label className="block text-xs font-bold text-neutral-600 mb-1.5 flex items-center gap-1.5 uppercase">
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      Số điện thoại <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      pattern="[0-9]{9,11}"
                      placeholder="Ví dụ: 0912345678"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all duration-200 outline-none px-4 py-3 rounded-xl text-sm"
                    />
                    <p className="text-[10px] text-neutral-400 mt-1">
                      Số điện thoại sẽ dùng để đối chiếu khi chuyển khoản.
                    </p>
                  </div>

                  {/* Address field */}
                  <div>
                    <label className="block text-xs font-bold text-neutral-600 mb-1.5 flex items-center gap-1.5 uppercase">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      Địa chỉ nhận sách chi tiết <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Số nhà, tên đường, xã/phường, quận/huyện, tỉnh/thành phố..."
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all duration-200 outline-none px-4 py-3 rounded-xl text-sm resize-none"
                    />
                  </div>

                  {/* Affiliate field */}
                  <div className="bg-emerald-50/30 p-4 rounded-2xl border border-emerald-50 space-y-2">
                    <label className="block text-xs font-bold text-neutral-700 flex items-center gap-1.5 uppercase">
                      <Ticket className="w-3.5 h-3.5 text-emerald-600" />
                      Mã người giới thiệu (Affiliate)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        disabled={!!activeRef}
                        placeholder="Ví dụ: HAIDEPZAI (Bỏ trống nếu không có)"
                        value={affiliateId}
                        onChange={(e) => setAffiliateId(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 focus:border-emerald-500 transition-all duration-200 outline-none px-4 py-2.5 rounded-xl text-sm font-semibold uppercase tracking-wider disabled:opacity-75 disabled:bg-emerald-50/10"
                      />
                    </div>
                    {referringAffiliateName ? (
                      <p className="text-xs text-emerald-700 font-medium flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        Người giới thiệu hợp lệ: <strong className="underline">{referringAffiliateName}</strong>
                      </p>
                    ) : affiliateId ? (
                      <p className="text-xs text-amber-600 font-medium">
                        Mã giảm giá/Thành viên này sẽ được đối chiếu khi thanh toán.
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Footer and confirm order */}
                <div className="border-t border-neutral-100 pt-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-500">Phí giao hàng:</span>
                    <span className="text-sm text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded">Miễn phí toàn quốc</span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-base font-bold text-neutral-800">Tổng cộng thanh toán:</span>
                    <span className="text-2xl font-display font-extrabold text-emerald-700">
                      {book.price.toLocaleString('vi-VN')} đ
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    id="btn-confirm-order"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3.5 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer border border-emerald-700/10 active:scale-98 disabled:opacity-50"
                  >
                    {loading ? (
                      <span className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
                    ) : (
                      <>
                        Xác Nhận Đặt Sách & Tạo QR Thanh Toán
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </motion.form>
            ) : (
              /* --- INVOICE AND DYNAMIC QR PAYMENT screen --- */
              <motion.div
                key="payment-invoice"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Success alert */}
                <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex items-start gap-3">
                  <div className="bg-emerald-500 p-1.5 rounded-full text-white mt-1">
                    <Check className="w-4 h-4 stroke-[3px]" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-emerald-950 text-base">Đăng ký đơn hàng thành công!</h4>
                    <p className="text-xs text-emerald-800 mt-0.5">
                      Đơn hàng <strong className="font-bold">{createdOrder.id}</strong> đang được lưu duyệt. Vui lòng quét mã QR hoặc chuyển khoản để hoàn tất.
                    </p>
                  </div>
                </div>

                {/* QR and guidelines */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  {/* Bank detail cards */}
                  <div className="space-y-4">
                    <h3 className="font-display font-bold text-neutral-800 text-sm uppercase tracking-wide flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-emerald-600" />
                      Thông tin tài khoản ví
                    </h3>
                    
                    {/* Raw stats copy fields */}
                    <div className="space-y-3">
                      {/* Bank Name */}
                      <div className="bg-neutral-50 px-4 py-3 rounded-2xl border border-neutral-100 flex flex-col justify-center">
                        <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Ngân Hàng</span>
                        <div className="flex justify-between items-center mt-0.5">
                          <span className="text-sm font-bold text-neutral-800">VietinBank</span>
                          <span className="text-xs text-neutral-500">CTG - Công Thương Việt Nam</span>
                        </div>
                      </div>

                      {/* Account Number */}
                      <div className="bg-neutral-50 px-4 py-3 rounded-2xl border border-neutral-100 flex flex-col justify-center">
                        <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Số Tài Khoản</span>
                        <div className="flex justify-between items-center mt-0.5">
                          <span className="text-base font-mono font-bold text-neutral-900 tracking-wider">
                            {VIETQR_ACCOUNT_NO}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(VIETQR_ACCOUNT_NO, 'account')}
                            className="text-xs text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100/50 px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            {copiedField === 'account' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            {copiedField === 'account' ? 'Đã chép' : 'Sao chép'}
                          </button>
                        </div>
                      </div>

                      {/* Account Name */}
                      <div className="bg-neutral-50 px-4 py-3 rounded-2xl border border-neutral-100 flex flex-col justify-center">
                        <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Chủ Tài Khoản</span>
                        <div className="flex justify-between items-center mt-0.5">
                          <span className="text-sm font-bold text-neutral-800 uppercase">
                            {VIETQR_ACCOUNT_NAME}
                          </span>
                          <span className="text-[10px] bg-neutral-200/50 text-neutral-600 px-2 py-0.5 rounded font-medium">Hộ Kinh Doanh</span>
                        </div>
                      </div>

                      {/* Amount */}
                      <div className="bg-neutral-50 px-4 py-3 rounded-2xl border border-neutral-100 flex flex-col justify-center">
                        <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Số Tiền</span>
                        <div className="flex justify-between items-center mt-0.5">
                          <span className="text-base font-bold text-emerald-700">
                            {createdOrder.amount.toLocaleString('vi-VN')} đ
                          </span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(createdOrder.amount.toString(), 'amount')}
                            className="text-xs text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100/50 px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            {copiedField === 'amount' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            {copiedField === 'amount' ? 'Đã chép' : 'Sao chép'}
                          </button>
                        </div>
                      </div>

                      {/* Note */}
                      <div className="bg-emerald-50/20 px-4 py-3 rounded-2xl border border-emerald-100/50 flex flex-col justify-center">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest">Nội Dung Chuyển Khoản</span>
                          <span className="text-[10px] font-bold text-emerald-600">SĐT + Tên Sách</span>
                        </div>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-sm font-mono font-bold text-emerald-950 bg-emerald-50 px-2 py-1 rounded border border-emerald-100/50">
                            {createdOrder.transferNote}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(createdOrder.transferNote, 'note')}
                            className="text-xs text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100/30 px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            {copiedField === 'note' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            {copiedField === 'note' ? 'Đã chép' : 'Sao chép'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* QR code container */}
                  <div className="flex flex-col items-center justify-center p-4 border border-neutral-100 rounded-3xl bg-neutral-50/50">
                    <div className="relative bg-white p-3 rounded-2xl shadow-xs border border-neutral-200">
                      <img
                        src={qrUrl}
                        alt="VietQR VietinBank Payment"
                        className="w-56 h-56 object-contain"
                      />
                    </div>
                    
                    <p className="text-xs font-semibold text-center text-neutral-600 mt-3 leading-relaxed">
                      Sử dụng ứng dụng Ngân hàng di động<br/>
                      quét mã <strong className="text-emerald-700">VietQR</strong> để tự động nhập thông tin.
                    </p>
                    
                    <a
                      href={qrUrl}
                      download={`VietQR_${createdOrder.id}.png`}
                      className="mt-2.5 inline-flex items-center gap-1 text-[11px] text-neutral-400 hover:text-neutral-600 transition-colors"
                    >
                      <Download className="w-3 h-3" /> Tải ảnh QR xuống
                    </a>
                  </div>
                </div>

                {/* Secure warning instructions */}
                <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100 space-y-1.5 text-xs text-neutral-600">
                  <p className="font-bold text-neutral-700 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Bảo mật thanh toán & Tiếp thị CTV liên kết:
                  </p>
                  <p>
                    • Sau khi thanh toán, Cộng tác viên (nếu có) sẽ được <strong className="text-emerald-700">hạch toán cộng điểm hoa hồng tự động</strong> ngay khi tài khoản ngân hàng nhận được tiền và đối chiếu số máy.
                  </p>
                  <p>
                    • Khách hàng vui lòng lưu ảnh màn hình giao dịch chuyển khoản thành công để bổ túc khi cần thiết.
                  </p>
                </div>

                {/* Confirm button */}
                <div className="pt-2 border-t border-neutral-100">
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3.5 rounded-xl shadow-md transition-all cursor-pointer active:scale-98"
                  >
                    Hoàn Tất & Quay Lại Cửa Hàng
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
