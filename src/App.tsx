import React, { useState, useEffect } from 'react';
import { dbService } from './lib/database';
import { Book, Order } from './types';
import BookCard from './components/BookCard';
import BookDetailView from './components/BookDetailView';
import OrderForm from './components/OrderForm';
import AffiliateSystem from './components/AffiliateSystem';
import AdminPanel from './components/AdminPanel';
import { 
  BookOpen, Heart, Landmark, ShieldCheck, ShoppingCart, 
  Percent, ArrowDown, Sparkles, MessageCircle, Info 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [activeDetailBook, setActiveDetailBook] = useState<Book | null>(null);
  
  // Active Affiliate Referral
  const [activeRef, setActiveRef] = useState<string | null>(null);
  const [referralName, setReferralName] = useState<string | null>(null);

  // Trigger state updates across siblings
  const [dataTrigger, setDataTrigger] = useState(0);

  // Local notifications
  const [showRefBanner, setShowRefBanner] = useState(false);
  const [showAdminSection, setShowAdminSection] = useState(false);
  const [showAffiliateSection, setShowAffiliateSection] = useState(false);

  useEffect(() => {
    // 1. Get and seed books
    const bookList = dbService.getBooks();
    setBooks(bookList);

    // 2. Parsers search coordinates (e.g. ?ref=HAIBOOKS&book=dac-nhan-tam)
    const params = new URLSearchParams(window.location.search);
    const refCode = params.get('ref');
    const bId = params.get('book');

    // Retrieve previous cookie referral from localStorage if none in current url
    const storedRef = localStorage.getItem('affiliate_cookie_ref');

    const finalRefCode = refCode || storedRef;

    if (finalRefCode) {
      const cleanRefCode = finalRefCode.trim().toUpperCase();
      // Find affiliate
      const ctv = dbService.getAffiliateById(cleanRefCode);
      
      // Save referral configuration
      setActiveRef(cleanRefCode);
      localStorage.setItem('affiliate_cookie_ref', cleanRefCode);
      setShowRefBanner(true);

      if (ctv) {
        // Increment clicks
        dbService.trackAffiliateClick(ctv.id);
        setReferralName(ctv.name);
        console.log(`[Affiliate Cookies] Ghi nhận nhấp chuột từ CTV: ${ctv.name} (${ctv.id})`);
      } else {
        setReferralName(null);
        console.log(`[Affiliate Cookies] Ghi nhận nhấp chuột từ CODE chưa đăng ký: ${cleanRefCode}`);
      }
    }

    // Direct book focus page
    if (bId) {
      const match = bookList.find(b => b.id === bId);
      if (match) {
        setActiveDetailBook(match);
        document.title = `${match.title} | Bắc Hải Books`;
      }
    }
  }, [dataTrigger]);

  // Synchronize browser backward and forward steps
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const bId = params.get('book');
      const bookList = dbService.getBooks();
      if (bId) {
        const match = bookList.find(b => b.id === bId);
        if (match) {
          setActiveDetailBook(match);
          document.title = `${match.title} | Bắc Hải Books`;
          return;
        }
      }
      setActiveDetailBook(null);
      document.title = 'Bắc Hải Books | Sách Hay Thay Đổi Tư Duy';
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleViewDetails = (book: Book | null) => {
    setActiveDetailBook(book);
    
    // Update URL query parameters seamlessly
    const params = new URLSearchParams(window.location.search);
    if (book) {
      params.set('book', book.id);
      document.title = `${book.title} | Bắc Hải Books`;
    } else {
      params.delete('book');
      document.title = 'Bắc Hải Books | Sách Hay Thay Đổi Tư Duy';
    }
    
    const newRelativePathQuery = window.location.pathname + '?' + params.toString();
    window.history.pushState(null, '', newRelativePathQuery);
  };

  const handleOrderSuccess = (order: Order) => {
    // Redraw and sync dashboard numbers
    setDataTrigger(p => p + 1);
  };

  const handleClearReferral = () => {
    localStorage.removeItem('affiliate_cookie_ref');
    setActiveRef(null);
    setReferralName(null);
    setShowRefBanner(false);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-emerald-200 selection:text-emerald-900 bg-emerald-50/20">
      
      {/* 1. Sticky Header Nav */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-emerald-100 z-40 shadow-5xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              handleViewDetails(null);
            }}
            className="flex items-center gap-2.5 hover:opacity-90 transition-opacity"
          >
            <div className="bg-emerald-600 text-white p-2 rounded-xl shadow-xs">
              <BookOpen className="w-5 h-5 flex-shrink-0" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-extrabold text-base md:text-lg text-emerald-950 leading-none">
                Bắc Hải Books
              </span>
              <span className="text-[10px] text-neutral-400 mt-1 uppercase tracking-widest font-bold">
                HKD BAC HAI Publisher
              </span>
            </div>
          </a>

          {/* Quick Menu */}
          <nav className="flex items-center gap-4">
            <button
              onClick={() => {
                handleViewDetails(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-xs md:text-sm font-bold text-emerald-800 hover:text-emerald-700 transition-colors bg-emerald-50/50 hover:bg-emerald-50 px-3.5 py-1.5 rounded-xl border border-emerald-200/50 cursor-pointer"
            >
              Tủ Sách Hay
            </button>
          </nav>
        </div>
      </header>

      {/* 2. CTV Active Referral Sticky Banner - Disabled as requested */}

      {/* Main switch layout with AnimatePresence */}
      <AnimatePresence mode="wait">
        {activeDetailBook ? (
          <motion.div
            key={`detail-${activeDetailBook.id}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
          >
            <BookDetailView
              book={activeDetailBook}
              activeRef={activeRef}
              referralName={referralName}
              onBack={() => handleViewDetails(null)}
              onOrder={(selected) => setSelectedBook(selected)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="catalog"
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            transition={{ duration: 0.3 }}
          >
            {/* 3. Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-b from-white to-emerald-50/40 py-16 md:py-24 border-b border-emerald-100/50">
              <div className="absolute inset-0 bg-[radial-gradient(#86efac_1.2px,transparent_1.2px)] [background-size:24px_24px] opacity-20"></div>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                
                {/* Hero Left Content */}
                <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                  <span className="inline-flex items-center gap-1.5 bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-5xs">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-700 animate-pulse" />
                    Đăng ký mua dễ dàng - Giao hàng miễn phí toàn quốc
                  </span>

                  <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-neutral-800 leading-[1.1] tracking-tight">
                    Khai Phá Tư Duy <br/>
                    <span className="text-emerald-700">Đổi Đời Qua Từng Trang Sách</span>
                  </h1>

                  <p className="text-neutral-600 text-base md:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                    Nhà sách Bắc Hải cung cấp những tựa sách phát triển bản thân và tư duy tài chính tinh tuyển nhất. Hỗ trợ thanh toán tiện lợi bằng mã QR thông minh quét ngân hàng an toàn 24/7.
                  </p>

                  {/* Quick Benefits flags */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-4 max-w-lg mx-auto lg:mx-0 text-xs text-neutral-700">
                    <div className="bg-white p-3.5 rounded-xl border border-emerald-100 flex items-center gap-2">
                      <Landmark className="w-5 h-5 text-emerald-600" />
                      <span className="font-bold">VietQR Ngân Hàng</span>
                    </div>
                    <div className="bg-white p-3.5 rounded-xl border border-emerald-100 flex items-center gap-2">
                      <Percent className="w-5 h-5 text-emerald-600" />
                      <span className="font-bold">Ưu đãi giảm sâu</span>
                    </div>
                    <div className="bg-white p-3.5 rounded-xl border border-emerald-100 flex items-center gap-2 col-span-2 md:col-span-1">
                      <ShieldCheck className="w-5 h-5 text-emerald-600" />
                      <span className="font-bold">Bản quyền 100%</span>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
                    <a
                      href="#book-collection"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm md:text-base px-6 py-3.5 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                    >
                      <ShoppingCart className="w-4.5 h-4.5" />
                      Khám Phá Sách Ngay
                    </a>
                    <button
                      onClick={() => {
                        setShowAffiliateSection(true);
                        setTimeout(() => {
                          document.getElementById('affiliate-platform')?.scrollIntoView({ behavior: 'smooth' });
                        }, 100);
                      }}
                      className="bg-white hover:bg-neutral-50 text-emerald-800 border border-emerald-200 font-semibold text-sm md:text-base px-6 py-3.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer text-center"
                    >
                      Trở Thành Cộng Tác Viên
                    </button>
                  </div>
                </div>

                {/* Hero Right Visual elements banner */}
                <div className="lg:col-span-5 flex justify-center relative">
                  <div className="w-72 h-72 md:w-96 md:h-96 rounded-full bg-emerald-400/10 absolute filter blur-3xl -z-10 animate-pulse"></div>
                  
                  {/* Visual Book Pile Graphic */}
                  <div 
                    onClick={() => {
                      const bookList = dbService.getBooks();
                      const match = bookList.find(b => b.id === 'dac-nhan-tam');
                      if (match) handleViewDetails(match);
                    }}
                    className="relative relative-perspective w-full max-w-sm bg-white p-6 rounded-3xl border border-emerald-100 shadow-xl cursor-pointer hover:shadow-2xl transition-all"
                  >
                    <div className="text-center pb-4 border-b border-neutral-100">
                      <h3 className="font-display font-extrabold text-neutral-800 text-sm">Top 1 Sách Bán Chạy Hôm Nay</h3>
                      <p className="text-[10px] text-emerald-600 font-bold uppercase mt-1">Đắc Nhân Tâm - Dale Carnegie</p>
                    </div>

                    <div className="py-6 flex justify-center relative">
                      <img
                        src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600"
                        alt="Dac Nhan Tam"
                        className="w-32 h-44 object-cover shadow-lg rounded-md border border-emerald-200 rotate-2 select-none"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-emerald-100 text-emerald-800 p-2.5 rounded-full shadow-lg border border-white">
                        <Heart className="w-5 h-5 fill-emerald-600 text-emerald-600 animate-bounce" />
                      </div>
                    </div>

                    <div className="bg-emerald-50/50 p-3 rounded-2xl border border-emerald-100 text-center text-xs text-neutral-600">
                      ⭐ <strong className="text-neutral-800">4.9/5</strong> • Được bình chọn tốt nhất bởi độc giả Bắc Hải Bookstore tuần qua. Click xem trích đoạn hay!
                    </div>
                  </div>
                </div>

              </div>
              <div className="flex justify-center mt-8">
                <a href="#book-collection" className="text-neutral-400 hover:text-emerald-700 transition-colors p-2 animate-bounce">
                  <ArrowDown className="w-5 h-5" />
                </a>
              </div>
            </section>

            {/* 4. Book Catalog Grid */}
            <section id="book-collection" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <h2 className="font-display font-black text-3xl md:text-4xl text-neutral-800">
                  Tủ Sách Hay Tinh Tuyển
                </h2>
                <p className="text-sm text-neutral-500">
                  Các đầu sách được chọn lựa khắt khe giúp đánh thức tiềm năng tư duy tài chính, hỗ trợ thành tài và hoàn thiện tri thức cuộc sống. Giao hàng tận nhà nhanh chóng.
                </p>
              </div>

              {/* Dynamic Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {books.map(book => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onOrder={(selected) => setSelectedBook(selected)}
                    onViewDetails={(selected) => handleViewDetails(selected)}
                  />
                ))}
              </div>
            </section>

          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. Affiliate program Area workspace (At the bottom of the page) */}
      <AnimatePresence>
        {showAffiliateSection && (
          <motion.section
            id="affiliate-platform"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-gradient-to-b from-white to-emerald-50/20 border-t border-emerald-100 overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
              <AffiliateSystem books={books} />
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* 6. Admin Panel Module workspace (Expandable for Testing - At the bottom of the page) */}
      <section id="admin-panel-section" className="bg-neutral-100/50 py-12 border-t border-b border-neutral-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex justify-between items-center bg-white p-4.5 rounded-2xl border border-neutral-200">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <div>
                <h4 className="font-display font-bold text-sm text-neutral-800">Khu vực quản trị</h4>
              </div>
            </div>
            
            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                onClick={() => setShowAdminSection(p => !p)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-3xs cursor-pointer transition-all"
              >
                {showAdminSection ? 'Thu Gọn Bảng Điều Quản' : 'Quản trị Admin'}
              </button>
              <button
                onClick={() => setShowAffiliateSection(p => !p)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-3xs cursor-pointer transition-all"
              >
                {showAffiliateSection ? 'Thu Gọn CTV' : 'Cộng tác viên'}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showAdminSection && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <AdminPanel books={books} onDataChange={() => setDataTrigger(prev => prev + 1)} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* 7. Footer details */}
      <footer className="bg-neutral-900 text-neutral-400 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Col 1: Brand details */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-white">
              <BookOpen className="w-5 h-5 text-emerald-500" />
              <span className="font-display font-extrabold text-lg">Bắc Hải Bookstore</span>
            </div>
            <p className="text-xs leading-relaxed text-neutral-500">
              Chuyên ấn phẩm kết tinh văn hóa, kinh tế, tâm lý và tư duy tài chính. Tạo dựng cơ hội tài chính thụ động cho hàng nghìn Cộng tác viên trên toàn quốc thông qua mô hình tiếp thị liên thông tự động.
            </p>
          </div>

          {/* Col 2: Bank transfer instructions */}
          <div className="space-y-3">
            <h4 className="text-white font-display font-bold text-sm">Hồ Sơ Thanh Toán</h4>
            <div className="text-xs space-y-1.5 text-neutral-500 bg-neutral-950 p-4 rounded-xl border border-neutral-800">
              <p>📍 Ngân hàng: <span className="text-white font-semibold">VietinBank (Công Thương Việt Nam)</span></p>
              <p>📍 Số tài khoản: <span className="text-emerald-400 font-mono font-bold">14122666</span></p>
              <p>📍 Chủ tài khoản: <span className="text-white font-semibold uppercase">HKD BAC HAI</span></p>
              <p>📍 Cú pháp ghi nhớ khi gửi tiền: <span className="text-emerald-400 font-mono">[Số điện thoại của bạn] [Tên sách]</span></p>
            </div>
          </div>

          {/* Col 3: Support Contact info */}
          <div className="space-y-3">
            <h4 className="text-white font-display font-bold text-sm">Liên Hệ Đối Soát</h4>
            <p className="text-xs text-neutral-500">
              Gặp vấn đề về đơn hàng, phân phối, hoặc đối soát hoa hồng rút tiền? Kết nối trực tiếp qua Zalo:
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <a
                href="https://zalo.me/0972717006"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 font-bold w-fit bg-neutral-950 px-3 py-2 rounded-xl border border-neutral-800 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-500" /> Zalo liên hệ: 0972717006
              </a>
              <div className="text-[10px] text-neutral-500">
                Địa chỉ kho sách: Bắc Hải, Phường 15, Quận 10, Thành phố Hồ Chí Minh.
              </div>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-neutral-800 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} Bắc Hải Book. Tất cả các quyền được bảo lưu.</p>
          
          <div className="flex items-center gap-4 text-[11px] font-semibold text-neutral-400">
            <button
              onClick={() => {
                setShowAffiliateSection(true);
                setTimeout(() => {
                  document.getElementById('affiliate-platform')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="text-neutral-400 hover:text-emerald-400 bg-transparent border-0 cursor-pointer transition-colors font-semibold"
            >
              Kiếm Tiền Affiliate
            </button>
            <span className="text-neutral-700">|</span>
            <button
              onClick={() => {
                setShowAdminSection(true);
                setTimeout(() => {
                  document.getElementById('admin-panel-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="text-neutral-400 hover:text-emerald-400 bg-transparent border-0 cursor-pointer transition-colors font-semibold"
            >
              Quản Trị Bán Hàng 💻
            </button>
          </div>

          <p className="text-neutral-600 flex items-center gap-1">
            <Info className="w-3.5 h-3.5" /> Powered by VietQR & Dynamic Affiliate Automatic Engine.
          </p>
        </div>
      </footer>

      {/* --- RENDER OVERLAY ORDER MODAL --- */}
      <AnimatePresence>
        {selectedBook && (
          <OrderForm
            book={selectedBook}
            activeRef={activeRef}
            onClose={() => setSelectedBook(null)}
            onOrderSuccess={handleOrderSuccess}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
