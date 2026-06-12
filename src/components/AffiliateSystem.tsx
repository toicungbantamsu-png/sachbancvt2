import React, { useState } from 'react';
import { dbService } from '../lib/database';
import { triggerAppsScript } from '../lib/appsScript';
import { Affiliate, Book } from '../types';
import { 
  Users, Award, DollarSign, ExternalLink, Copy, Check, Search, 
  UserPlus, BarChart3, TrendingUp, HandHelping, BookOpen, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AffiliateSystemProps {
  books: Book[];
}

export default function AffiliateSystem({ books }: AffiliateSystemProps) {
  // Common states
  const [activeTab, setActiveTab] = useState<'info' | 'register' | 'dashboard'>('info');

  // Register state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCode, setRegCode] = useState('');
  const [regSuccess, setRegSuccess] = useState<Affiliate | null>(null);
  const [regError, setRegError] = useState('');

  // Dashboard search state
  const [searchCode, setSearchCode] = useState('');
  const [searchedCTV, setSearchedCTV] = useState<Affiliate | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Copy helpers
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  // Derive base URL for affiliate link
  const getBaseUrl = () => {
    return window.location.origin + window.location.pathname;
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess(null);

    if (!regName.trim() || !regPhone.trim()) {
      setRegError('Vui lòng điền đầy đủ tất cả các trường!');
      return;
    }

    // Generate affiliate code dynamically from phone (discard leading '0', then reverse digits)
    const digits = regPhone.trim().replace(/\D/g, '');
    const withoutLeadingZero = digits.startsWith('0') ? digits.slice(1) : digits;
    const computedCode = withoutLeadingZero.split('').reverse().join('').toUpperCase();

    if (computedCode.length < 3) {
      setRegError('Số điện thoại không hợp lệ để tự động tạo mã CTV!');
      return;
    }

    const res = dbService.registerAffiliate(computedCode, regName, regPhone);
    if (!res.success) {
      setRegError(res.message);
    } else {
      setRegSuccess(res.affiliate || null);
      
      // Sync CTV registration to Google Sheet via Google Apps Script (in background)
      if (res.affiliate) {
        triggerAppsScript('register_affiliate', res.affiliate)
          .then(sheetRes => {
            if (sheetRes.success) {
              console.log('[Google Sheet] Ghi nhận cộng tác viên mới thành công:', sheetRes.message);
            } else {
              console.warn('[Google Sheet] Không ghi được CTV lên Sheet:', sheetRes.message);
            }
          })
          .catch(err => console.error('[Google Sheet] Lỗi kết nối gửi CTV:', err));
      }

      // Clean inputs
      setRegName('');
      setRegPhone('');
      setRegCode('');
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    setSearchedCTV(null);
    setHasSearched(true);

    const input = searchCode.trim();
    if (!input) {
      setSearchError('Vui lòng điền mã cộng tác viên hoặc số điện thoại để tìm kiếm!');
      return;
    }

    // Try finding by ID first
    let ctv = dbService.getAffiliateById(input);

    // If not found, try finding by phone number matching digits
    if (!ctv) {
      const cleanSearchPhone = input.replace(/\D/g, '');
      const affiliates = dbService.getAffiliates();
      ctv = affiliates.find(a => {
        const cleanCtvPhone = a.phone.replace(/\D/g, '');
        return (cleanSearchPhone && cleanCtvPhone === cleanSearchPhone) || a.phone === input;
      }) || null;
    }

    if (!ctv) {
      setSearchError(`Không tìm thấy Cộng Tác Viên nào ứng với mã hoặc SĐT "${input}". Vui lòng kiểm tra lại!`);
    } else {
      setSearchedCTV(ctv);
    }
  };

  const copyRefLink = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(id);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  const formattedRefLink = (code: string) => {
    return `${getBaseUrl()}?ref=${code.toUpperCase()}`;
  };

  return (
    <div id="affiliate-platform" className="bg-white rounded-3xl shadow-sm border border-emerald-100 p-6 md:p-8 space-y-8">
      {/* Platform Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-emerald-50 pb-6">
        <div>
          <span className="text-xs font-bold text-emerald-800 uppercase tracking-widest bg-emerald-100 px-3 py-1 rounded-full">
            Chương trình Affiliate
          </span>
          <h2 className="font-display font-extrabold text-2xl text-neutral-800 mt-2 flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-600" />
            Kiếm Tiền Cùng Hệ Thống Bắc Hải Book
          </h2>
          <p className="text-sm text-neutral-500 mt-1">
            Hệ thống quản lý cộng tác viên tự động, minh bạch, hoa hồng cao nhất từ trước tới nay.
          </p>
        </div>

        {/* Custom Tab Toggles */}
        <div className="flex bg-neutral-100 p-1 rounded-xl border border-neutral-200/50 self-start md:self-center">
          <button
            onClick={() => setActiveTab('info')}
            className={`px-3 py-2 text-xs md:text-sm font-semibold rounded-lg transition-all cursor-pointer ${activeTab === 'info' ? 'bg-white text-emerald-800 shadow-xs' : 'text-neutral-500 hover:text-neutral-800'}`}
          >
            Quyền Lợi & Giới thiệu
          </button>
          <button
            onClick={() => setActiveTab('register')}
            className={`px-3 py-2 text-xs md:text-sm font-semibold rounded-lg transition-all cursor-pointer ${activeTab === 'register' ? 'bg-white text-emerald-800 shadow-xs' : 'text-neutral-500 hover:text-neutral-800'}`}
          >
            Đăng ký CTV
          </button>
          <button
            onClick={() => {
              setActiveTab('dashboard');
              setHasSearched(false);
              setSearchedCTV(null);
              setSearchCode('');
            }}
            className={`px-3 py-2 text-xs md:text-sm font-semibold rounded-lg transition-all cursor-pointer ${activeTab === 'dashboard' ? 'bg-white text-emerald-800 shadow-xs' : 'text-neutral-500 hover:text-neutral-800'}`}
          >
            Bảng Tra Cứu CTV
          </button>
        </div>
      </div>

      {/* Tabs Contents */}
      <AnimatePresence mode="wait">
        {activeTab === 'info' && (
          /* --- TAB 1: INFO --- */
          <motion.div
            key="tab-info"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {/* Promo Card 1 */}
            <div className="bg-emerald-50/40 p-6 rounded-2xl border border-emerald-100/30 flex flex-col items-start space-y-4">
              <div className="bg-emerald-500 text-white p-3 rounded-xl shadow-sm">
                <DollarSign className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-neutral-800">Hoa hồng 20% flat</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Nhận ngay 20% giá trị sách cho mỗi đơn hàng được giới thiệu thành công. Thống kê thông tin tự động, không lo mất đơn, sót số liệu.
              </p>
            </div>

            {/* Promo Card 2 */}
            <div className="bg-emerald-50/40 p-6 rounded-2xl border border-emerald-100/30 flex flex-col items-start space-y-4">
              <div className="bg-emerald-500 text-white p-3 rounded-xl shadow-sm">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-neutral-800">Hệ Thống Tự Động 100%</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Người mua nhấp link của bạn sẽ được giữ cookie giới thiệu. Khách đặt mua, chuyển khoản tới chủ TK HKD BAC HAI là tiền ví của bạn cộng số lập tức.
              </p>
            </div>

            {/* Promo Card 3 */}
            <div className="bg-emerald-50/40 p-6 rounded-2xl border border-emerald-100/30 flex flex-col items-start space-y-4">
              <div className="bg-emerald-500 text-white p-3 rounded-xl shadow-sm">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-neutral-800">Rút Tiền Nhanh Gọn</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Thanh toán linh hoạt định kỳ hoặc khi đạt hoa hồng trên 100.000đ. Chủ TK HKD BAC HAI xử lý nhanh chóng bằng chuyển khoản ngân hàng trực tiếp.
              </p>
            </div>

            {/* Guide Step Banner */}
            <div className="md:col-span-3 bg-neutral-50 border border-neutral-200/80 rounded-2xl p-6">
              <h3 className="font-display font-bold text-base text-neutral-800 mb-4 flex items-center gap-2">
                <HandHelping className="w-5 h-5 text-emerald-600" />
                Làm thế nào để bắt đầu kiếm tiền?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-neutral-600">
                <div className="relative pl-7">
                  <div className="absolute left-0 top-0 w-5 h-5 bg-emerald-600 text-white flex items-center justify-center font-bold font-display rounded-full">1</div>
                  <h4 className="font-bold text-neutral-800 mb-1">Đăng ký mã CTV</h4>
                  <p>Nhấp tab **Đăng ký CTV**, điền Họ Tên & SĐT. Hệ thống sẽ tự động tạo mã CTV từ số điện thoại của bạn (bỏ số 0 đầu, đảo ngược lại).</p>
                </div>
                <div className="relative pl-7">
                  <div className="absolute left-0 top-0 w-5 h-5 bg-emerald-600 text-white flex items-center justify-center font-bold font-display rounded-full">2</div>
                  <h4 className="font-bold text-neutral-800 mb-1">Lấy link & Chia sẻ</h4>
                  <p>Hệ thống cung cấp link riêng của bạn. Chia sẻ lên Facebook, Zalo, Tiktok... để tiếp cận nhiều độc giả nhất.</p>
                </div>
                <div className="relative pl-7">
                  <div className="absolute left-0 top-0 w-5 h-5 bg-emerald-600 text-white flex items-center justify-center font-bold font-display rounded-full">3</div>
                  <h4 className="font-bold text-neutral-800 mb-1">Kiểm tra & Nhận tiền</h4>
                  <p>Truy cập tab **Bảng Tra Cứu**, điền mã của bạn để theo dõi số nhấp chuột, đơn hàng thành công và số hoa hồng.</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'register' && (
          /* --- TAB 2: REGISTER --- */
          <motion.div
            key="tab-register"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-md mx-auto"
          >
            {regSuccess ? (
              /* Success Registration Banner */
              <motion.div
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                className="bg-emerald-50 p-6 rounded-2xl border border-emerald-200 text-center space-y-4 shadow-sm"
              >
                <div className="inline-flex bg-emerald-500 text-white p-3 rounded-full mx-auto">
                  <UserPlus className="w-6 h-6" />
                </div>
                <h3 className="font-display font-extrabold text-xl text-emerald-950">Chúc mừng Cộng tác viên mới!</h3>
                <p className="text-xs text-emerald-800 leading-relaxed max-w-sm mx-auto">
                  Tài khoản CTV của bạn với mã <strong className="font-bold uppercase text-sm px-2 py-0.5 bg-emerald-100 rounded text-emerald-900 border border-emerald-200">{regSuccess.id}</strong> đã được lưu trữ trên dữ liệu. Bạn có thể bắt đầu chia sẻ link kiếm tiền ngay.
                </p>

                {/* Referral Link Box */}
                <div className="bg-white p-4 rounded-xl border border-emerald-100 text-left space-y-2">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block font-display">
                    Link giới thiệu của bạn:
                  </span>
                  <div className="flex gap-2 items-center bg-neutral-50 p-2.5 rounded-lg border border-neutral-200/50">
                    <span className="font-mono text-xs text-neutral-700 truncate select-all flex-grow font-semibold">
                      {formattedRefLink(regSuccess.id)}
                    </span>
                    <button
                      onClick={() => copyRefLink(formattedRefLink(regSuccess.id), 'reg-link')}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white p-1.5 rounded-md transition-colors cursor-pointer"
                    >
                      {copiedLink === 'reg-link' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="text-[10px] text-neutral-400">
                    Sử dụng link này để gửi cho bạn bè, khách hàng mua sách. Hệ thống sẽ lưu giữ dấu vết nhấp chuột để tính thưởng.
                  </p>
                </div>

                <div className="flex gap-3 justify-center pt-2">
                  <button
                    onClick={() => {
                      setSearchCode(regSuccess.id);
                      setActiveTab('dashboard');
                      setSearchedCTV(regSuccess);
                      setHasSearched(true);
                      setRegSuccess(null);
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Xem Bảng Thống Kê CTV
                  </button>
                  <button
                    onClick={() => setRegSuccess(null)}
                    className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-semibold text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                  >
                    Đăng ký tiếp
                  </button>
                </div>
              </motion.div>
            ) : (
              /* Register Form */
              <form onSubmit={handleRegister} className="bg-neutral-50/50 p-6 rounded-2xl border border-neutral-150 space-y-4">
                <h3 className="font-display font-bold text-lg text-neutral-800 flex items-center gap-1.5">
                  <UserPlus className="w-5 h-5 text-emerald-600" />
                  Gia nhập cộng đồng CTV
                </h3>

                {regError && (
                  <div className="bg-red-50 text-red-600 p-3 rounded-xl border border-red-100 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{regError}</span>
                  </div>
                )}

                {/* Input 1 */}
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Họ và Tên</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Hoàng Hải"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full bg-white border border-neutral-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none px-4 py-2.5 rounded-xl text-sm"
                  />
                </div>

                {/* Input 2 */}
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">Số điện thoại liên lạc</label>
                  <input
                    type="tel"
                    required
                    placeholder="Để nhận tin và chuyển khoản"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full bg-white border border-neutral-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none px-4 py-2.5 rounded-xl text-sm"
                  />
                </div>

                {/* Dynamic Affiliate Code Preview card */}
                <div>
                  <label className="block text-xs font-bold text-neutral-600 mb-1 uppercase">
                    Mã CTV tự động của bạn
                  </label>
                  <div className="bg-emerald-50/55 border border-emerald-150 p-4 rounded-2xl flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-emerald-800 font-bold block uppercase tracking-wider">
                        Mã Affiliate được cấp:
                      </span>
                      <strong className="font-mono text-sm tracking-widest text-emerald-950 font-black uppercase">
                        {regPhone.trim() ? (
                          (() => {
                            const digits = regPhone.trim().replace(/\D/g, '');
                            const withoutLeadingZero = digits.startsWith('0') ? digits.slice(1) : digits;
                            return withoutLeadingZero.split('').reverse().join('').toUpperCase() || 'ĐANG TẠO...';
                          })()
                        ) : 'VUI LÒNG NHẬP SĐT'}
                      </strong>
                    </div>
                    <span className="text-[9px] bg-emerald-100 text-emerald-900 border border-emerald-200/50 px-2.5 py-1 rounded-lg font-extrabold uppercase shrink-0">
                      SĐT Đảo Ngược
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  id="btn-affiliate-submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl shadow-xs transition-colors cursor-pointer mt-2"
                >
                  Đăng Ký Hoàn Tất
                </button>
              </form>
            )}
          </motion.div>
        )}

        {activeTab === 'dashboard' && (
          /* --- TAB 3: DASHBOARD --- */
          <motion.div
            key="tab-dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Search Tool bar */}
            <form onSubmit={handleSearch} className="max-w-md mx-auto flex gap-2">
              <div className="relative flex-grow">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Nhập mã CTV hoặc Số điện thoại để tra cứu..."
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none pl-10 pr-4 py-2.5 rounded-xl text-sm font-semibold uppercase tracking-wider"
                />
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-xs cursor-pointer active:scale-95 transition-all"
              >
                Tra cứu
              </button>
            </form>

            {searchError && (
              <div className="bg-amber-50 text-amber-700 p-4 rounded-2xl border border-amber-100 text-xs max-w-md mx-auto flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{searchError}</span>
              </div>
            )}

            {searchedCTV && (
              /* CTV stats display */
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6 bg-neutral-50 p-6 rounded-3xl border border-neutral-150"
              >
                {/* Header overview */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/50 pb-4">
                  <div>
                    <h3 className="font-display font-extrabold text-lg text-neutral-800 uppercase flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-emerald-600" />
                      CTV: {searchedCTV.name}
                    </h3>
                    <p className="text-xs text-neutral-500 mt-1">
                      Số điện thoại: {searchedCTV.phone} • Tham gia ngày: {new Date(searchedCTV.createdAt).toLocaleDateString('vi-VN')}
                    </p>
                  </div>
                  <div className="bg-emerald-100 px-3 py-1.5 rounded-full border border-emerald-200 flex items-center gap-1.5 shadow-5xs">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-xs font-bold text-emerald-950">Mã: {searchedCTV.id}</span>
                  </div>
                </div>

                {/* Metrics boxes */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {/* Clicks */}
                  <div className="bg-white p-4 rounded-2xl border border-neutral-100 flex flex-col justify-center shadow-4xs">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Lượt nhấp Link</span>
                    <span className="text-2xl font-display font-black text-neutral-800 mt-1">{searchedCTV.clicksCount}</span>
                  </div>

                  {/* Orders */}
                  <div className="bg-white p-4 rounded-2xl border border-neutral-100 flex flex-col justify-center shadow-4xs">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Đơn thành công</span>
                    <span className="text-2xl font-display font-black text-emerald-600 mt-1">{searchedCTV.signupsCount}</span>
                  </div>

                  {/* Pending Income */}
                  <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50 flex flex-col justify-center shadow-4xs">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest">Ví chờ thanh toán</span>
                    <span className="text-xl font-display font-extrabold text-emerald-700 mt-1">
                      {searchedCTV.pendingCommission.toLocaleString('vi-VN')}đ
                    </span>
                  </div>

                  {/* Paid Income */}
                  <div className="bg-neutral-100/50 p-4 rounded-2xl border border-neutral-200/50 flex flex-col justify-center shadow-4xs">
                    <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Đã rút / Đã chi</span>
                    <span className="text-xl font-display font-extrabold text-neutral-700 mt-1">
                      {searchedCTV.paidCommission.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                </div>

                {/* Referral Link and Book Link Generator */}
                <div className="bg-white p-5 rounded-2xl border border-neutral-100 space-y-4">
                  <div>
                    <h4 className="font-display font-bold text-sm text-neutral-800">Tạo Link Referral sách cụ thể:</h4>
                    <p className="text-xs text-neutral-400">Chọn một cuốn sách để tạo link giới thiệu riêng biệt liên kết tới mã CTV của bạn.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {books.map(b => (
                      <div key={b.id} className="border border-neutral-150 p-3.5 rounded-xl hover:border-emerald-200 transition-colors flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <BookOpen className="w-5 h-5 text-emerald-700 flex-shrink-0" />
                          <div className="min-w-0">
                            <h5 className="text-xs font-bold text-neutral-800 truncate">{b.title}</h5>
                            <p className="text-[10px] text-neutral-400">Hoa hồng: {Math.round(b.price * searchedCTV.commissionRate / 100).toLocaleString('vi-VN')}đ</p>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => copyRefLink(`${formattedRefLink(searchedCTV.id)}&book=${b.id}`, b.id)}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 p-2 rounded-lg font-bold text-xs transition-colors flex-shrink-0 cursor-pointer flex items-center gap-1"
                        >
                          {copiedLink === b.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          Copy Link
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Referred Customers and Purchased Books History */}
                {(() => {
                  const ctvOrders = dbService.getOrders().filter(
                    o => o.affiliateId && o.affiliateId.toUpperCase() === searchedCTV.id.toUpperCase()
                  );
                  
                  return (
                    <div className="bg-white p-5 rounded-2xl border border-neutral-100 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-50 pb-3">
                        <div>
                          <h4 className="font-display font-bold text-sm text-neutral-850 flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-emerald-600" />
                            Đơn hàng đã bán & Khách hàng quả giới thiệu ({ctvOrders.length})
                          </h4>
                          <p className="text-xs text-neutral-400">
                            Danh sách chi tiết độc giả mua sách qua liên kết giới thiệu của bạn.
                          </p>
                        </div>
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold uppercase py-1 px-2.5 rounded-full border border-emerald-100/40 w-fit self-start">
                          Cập nhật tự động
                        </span>
                      </div>

                      {ctvOrders.length === 0 ? (
                        <div className="text-center py-10 border border-dashed border-neutral-200 rounded-2xl text-xs text-neutral-400 bg-neutral-50/50">
                          Chưa có đơn hàng nào được mua qua link của bạn. Hãy chia sẻ link để nhận ngay 20% hoa hồng nhé!
                        </div>
                      ) : (
                        <div className="overflow-x-auto border border-neutral-150 rounded-2xl shadow-6xs">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-neutral-50 border-b border-neutral-200 font-display font-bold text-neutral-600 text-[10px] uppercase tracking-wider">
                                <th className="p-3.5">Khách hàng / SĐT</th>
                                <th className="p-3.5">Sách đã bán</th>
                                <th className="p-3.5">Giá trị đơn</th>
                                <th className="p-3.5">Hoa hồng được hưởng</th>
                                <th className="p-3.5 text-center">Trạng thái đối soát</th>
                                <th className="p-3.5 text-right">Ngày mua</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-150">
                              {ctvOrders.map(order => {
                                const commission = Math.round((order.amount * searchedCTV.commissionRate) / 100);
                                return (
                                  <tr key={order.id} className="hover:bg-neutral-50/50 transition-colors">
                                    <td className="p-3.5">
                                      <span className="font-semibold text-neutral-800 block">
                                        {order.customerName}
                                      </span>
                                      <span className="text-[11px] text-neutral-500 font-mono font-bold block mt-0.5">
                                        {order.customerPhone}
                                      </span>
                                    </td>
                                    <td className="p-3.5">
                                      <span className="font-bold text-emerald-950 bg-emerald-50/65 px-2 py-0.5 rounded text-[11px] border border-emerald-100/30">
                                        {order.bookName}
                                      </span>
                                    </td>
                                    <td className="p-3.5 font-bold text-neutral-700">
                                      {order.amount.toLocaleString('vi-VN')}đ
                                    </td>
                                    <td className="p-3.5 font-bold text-emerald-600">
                                      +{commission.toLocaleString('vi-VN')}đ
                                    </td>
                                    <td className="p-3.5 text-center">
                                      {order.status === 'pending' && (
                                        <span className="inline-block bg-amber-50 text-amber-700 border border-amber-250/35 px-2.5 py-0.5 rounded-full font-extrabold text-[9px] uppercase">
                                          Chờ chuyển khoản
                                        </span>
                                      )}
                                      {order.status === 'completed' && (
                                        <span className="inline-block bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-extrabold text-[9px] uppercase">
                                          Thành công (Đã cộng ví)
                                        </span>
                                      )}
                                      {order.status === 'cancelled' && (
                                        <span className="inline-block bg-neutral-200 text-neutral-600 px-2.5 py-0.5 rounded-full font-extrabold text-[9px] uppercase">
                                          Đã hủy bỏ
                                        </span>
                                      )}
                                    </td>
                                    <td className="p-3.5 text-right text-neutral-400 font-medium">
                                      {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Guidelines Cashout requests */}
                <div className="border-t border-neutral-200/60 pt-4 text-xs text-neutral-500 space-y-1">
                  <p className="font-bold text-neutral-700">Yêu cầu thanh toán tiền:</p>
                  <p>• Hệ thống tổng hợp tự động doanh thu được đối soát bởi **HKD BAC HAI** liên kết qua VietinBank.</p>
                  <p>• Số tiền sẽ được thanh toán tự động chuyển trực tiếp tới Tài khoản Ngân hàng của bạn mỗi Chủ Nhật hàng tuần hoặc khi số dư tích lũy vượt trên 100.000đ.</p>
                </div>
              </motion.div>
            )}

            {!hasSearched && !searchedCTV && (
              <div className="bg-neutral-50 rounded-2xl border border-neutral-150 p-8 text-center max-w-sm mx-auto space-y-3">
                <Search className="w-8 h-8 text-neutral-300 mx-auto" />
                <h4 className="font-display font-bold text-sm text-neutral-700">Tra cứu số liệu của bạn</h4>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Nhập mã giới thiệu CTV của bạn phía trên để xem ngay số nhấp chuột, kết quả đặt hàng thành công và số tiền hoa hồng cần thanh toán.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
