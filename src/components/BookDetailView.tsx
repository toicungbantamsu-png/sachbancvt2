import React, { useState, useEffect } from 'react';
import { Book } from '../types';
import { 
  ArrowLeft, BookOpen, Star, Sparkles, ShoppingCart, 
  ShieldCheck, Truck, Heart, Share2, Clipboard, Check,
  Flame, Award, Bookmark, Layers, MessageSquare, AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';

interface BookDetailViewProps {
  book: Book;
  activeRef: string | null;
  referralName: string | null;
  onBack: () => void;
  onOrder: (book: Book) => void;
}

export default function BookDetailView({ 
  book, 
  activeRef, 
  referralName, 
  onBack, 
  onOrder 
}: BookDetailViewProps) {
  const [activeTab, setActiveTab] = useState<'content' | 'highlights' | 'reviews' | 'shipping'>('content');
  const [copied, setCopied] = useState(false);
  const [loved, setLoved] = useState(false);
  const discountPercent = Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [book.id]);

  // Handle share link creation (keeps affiliate code so CTVs can share direct book pages)
  const handleCopyLink = () => {
    const rawUrl = window.location.origin + window.location.pathname;
    const finalUrl = activeRef 
      ? `${rawUrl}?ref=${activeRef}&book=${book.id}`
      : `${rawUrl}?book=${book.id}`;
    
    navigator.clipboard.writeText(finalUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Dedicated mock content/excerpts depending on the book
  const getExcerpt = (bookId: string) => {
    switch (bookId) {
      case 'dac-nhan-tam':
        return {
          quote: "“Muốn lấy mật thì đừng phá tổ ong.”",
          meaning: "Nguyên tắc đầu tiên và tối quan trọng của nghệ thuật giao tiếp đỉnh cao: Không chỉ trích, không oán trách, không than phiền. Muốn thu phục được lòng người chu toàn, ta cần dùng sự đồng cảm chân thành và thấu hiểu thay vì phán xét khắc nghiệt.",
          excerptText: "Lòng nhân ái và sự tử tế không bao giờ lãng phí. Khi đối xử với một người bằng sự quan tâm chân thật, bạn đang thắp lên một ngọn lửa cảm xúc tốt đẹp trong họ. Hãy khen ngợi người khác một cách thành thật và cởi mở, tự khắc thế giới sẽ thuộc về bạn."
        };
      case 'nghi-giau-lam-giau':
        return {
          quote: "“Hãy cho tôi biết bạn suy nghĩ gì, tôi sẽ nói cho bạn biết bạn là ai.”",
          meaning: "Tư duy chính là nguồn gốc của mọi tài sản hữu hình lẫn vô hình trên đời này. Napoleon Hill chỉ ra rằng, ranh giới giữa người giàu có xuất chúng và người nghèo khó chỉ nằm ở một khái niệm: Niềm tin sắt đá đi kèm khát khao mãnh liệt được chuyển hóa thành hành động cụ thể.",
          excerptText: "Khi bạn bắt tay thực hiện một mục tiêu với lòng kiên trì tuyệt đối, không có một thế lực nào có thể ngăn cản bước chân của bạn. Trí tuệ tập thể là đòn bẩy khổng lồ giúp nhân đôi sức mạnh tư duy của bạn, biến những ý nghĩ trừu tượng thành của cải vật chất thực tế."
        };
      case 'hanh-trinh-ve-phuong-dong':
        return {
          quote: "“Khi người học trò sẵn sàng, người thầy sẽ xuất hiện.”",
          meaning: "Tấm bản đồ tâm linh tuyệt diệu dẫn dắt hành giả đi tìm bản ngã chân thật sâu bên trong mình. Sự giàu sang đích thực của một đời người không cân đo bằng những vật chất tạm bợ, mà chính là sự bình yên tĩnh lặng trong tâm hồn trước mọi sóng gió cuộc đời.",
          excerptText: "Thiền định và yoga mở ra cánh cửa kết nối vô hạn giữa tiểu ngã và đại ngã vũ trụ. Quy luật nhân quả luôn vận hành công tâm, lặng lẽ gieo mầm bình an cho những ai nuôi dưỡng lòng từ bi và thấu suốt nhân sinh quan sâu sắc nhất."
        };
      default:
        return {
          quote: "“Trí thức là chìa khóa vạn năng khai mở mọi ranh giới.”",
          meaning: "Mỗi cuốn sách chứa đựng cả một cuộc đời, một bài học xương máu được kết tinh qua nhiều năm tháng trải nghiệm của tác giả.",
          excerptText: "Đừng chỉ đọc bằng mắt, hãy cảm nhận bằng tâm trí và áp dụng vào trong từng hoạt động thực tế hàng ngày để tạo nên sự đổi thay vượt bậc cho vận mệnh của chính bạn."
        };
    }
  };

  const excerpt = getExcerpt(book.id);

  // Reader reviews for visual proof
  const reviews = [
    { name: "Phạm Minh Hoàng", rating: 5, date: "02/06/2026", text: "Mua cực kỳ tiện ! Mình thanh toán quét VietQR của HKD BAC HAI chừng 5 giây là hệ thống xác nhận ngay. Sách đóng gói rất kỹ, nguyên màng co, xịn đét 100% bản quyền." },
    { name: "Nguyễn Thị Thu Hà", rating: 5, date: "28/05/2026", text: "Được bạn CTV giới thiệu mua cuốn này, tư vấn rất nhiệt tình. Giao nhanh ở TP.HCM chỉ trong 1 ngày, chất lượng giấy tốt, thơm mùi sách mới." },
    { name: "Trần Đức Nam", rating: 5, date: "15/05/2026", text: "Tuyển tập tủ sách này siêu chất lượng, mình mua cả bộ 3 cuốn tại Bắc Hải Books mà giá rẻ hơn mua lẻ nhiều. Khuyên mọi người nên sắm để khai phá tư duy nhé." }
  ];

  return (
    <div className="bg-emerald-50/10 min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation Breadcrumb & Back Bar */}
        <div className="mb-6 flex flex-wrap gap-4 items-center justify-between">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-neutral-600 hover:text-emerald-700 bg-white px-4 py-2 rounded-2xl border border-emerald-100/60 shadow-5xs hover:shadow-4xs transition-all font-semibold text-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại tủ sách hay
          </button>

          {/* Social share status widget */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setLoved(!loved)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                loved 
                  ? 'bg-rose-50 text-rose-500 border-rose-200' 
                  : 'bg-white text-neutral-400 border-emerald-100 hover:text-rose-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${loved ? 'fill-rose-500' : ''}`} />
            </button>
            
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 bg-white text-neutral-700 border border-emerald-100 hover:border-emerald-300 px-4 py-2 rounded-xl transition-all text-xs font-bold cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600">Đã sao chép liên kết CTV!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-neutral-500" />
                  <span>Sao chép Link giới thiệu</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Dynamic CTV Info indicator inside details page */}
        {activeRef && referralName && (
          <div className="mb-8 bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-4.5 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <div className="bg-emerald-500/30 p-2.5 rounded-xl border border-emerald-400/25">
                <Award className="w-6 h-6 text-emerald-200" />
              </div>
              <div>
                <p className="text-xs text-emerald-100 font-semibold uppercase tracking-wider">Đề cử đặc quyền từ Cộng tác viên</p>
                <h4 className="font-display font-bold text-sm mt-0.5">
                  Bạn đang được tư duy đồng hành bởi: <span className="underline decoration-emerald-200 decoration-2">{referralName}</span> (CTV-{activeRef})
                </h4>
              </div>
            </div>
            <div className="bg-white/10 px-3.5 py-1.5 rounded-xl border border-white/15 text-[11px] font-bold tracking-wide uppercase">
              Áp dụng hoàn xu 20% tự động
            </div>
          </div>
        )}

        {/* MAIN PRODUCT COLUMN CONTAINER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: 3D Book Cover Presentation Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl border border-emerald-100/80 p-8 shadow-sm flex flex-col items-center justify-center relative overflow-hidden h-[420px] md:h-[480px]">
              
              {/* Radial backgrounds */}
              <div className="absolute inset-0 bg-[radial-gradient(#10b981_1.1px,transparent_1.1px)] [background-size:20px_20px] opacity-15"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl -z-10"></div>
              
              <span className="absolute top-6 left-6 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[11px] uppercase tracking-wider font-extrabold px-3.5 py-1.5 rounded-full shadow-xs flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 animate-pulse" />
                Ưu Đãi {discountPercent}% Hôm Nay
              </span>

              {/* Book 3D Hardbound Cover Simulation */}
              <div className="relative transform hover:scale-103 transition-transform duration-500 cursor-zoom-in group">
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="w-48 h-68 md:w-56 md:h-80 object-cover rounded-md shadow-2xl border border-emerald-200/40 relative-perspective rotate-y-3"
                  referrerPolicy="no-referrer"
                />
                {/* Book spine lighting overlay */}
                <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/25 via-white/15 to-transparent rounded-l-md"></div>
                <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-black/5 rounded-r-md"></div>
              </div>

              {/* Bottom tag details */}
              <div className="mt-6 text-center z-10">
                <p className="text-[11px] text-neutral-400 font-bold uppercase tracking-widest">Mã ấn bản số</p>
                <p className="text-xs font-mono font-semibold text-neutral-500 mt-1">BH-{book.id.toUpperCase()}-2026</p>
              </div>
            </div>

            {/* Micro value-add details */}
            <div className="bg-white rounded-2xl border border-emerald-100/50 p-5 space-y-4 shadow-5xs">
              <div className="flex items-center gap-3 text-xs">
                <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <div>
                  <h5 className="font-bold text-neutral-800">Cam kết chính hãng 100%</h5>
                  <p className="text-neutral-500">HKD BAC HAI phân phối trực tiếp bản quyền trực tuyển.</p>
                </div>
              </div>
              <div className="border-t border-neutral-100 pt-3.5 flex items-center gap-3 text-xs">
                <Truck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <div>
                  <h5 className="font-bold text-neutral-800">Miễn phí giao hàng COD</h5>
                  <p className="text-neutral-500">Nhận hàng thanh toán, kiểm hàng thoải mái tại nhà 2-3 ngày quốc nội.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Title, pricing, excerpts & tab navigation */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Meta header Card */}
            <div className="bg-white rounded-3xl border border-emerald-100/80 p-6 sm:p-8 shadow-sm space-y-4">
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200/50 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                <BookOpen className="w-3.5 h-3.5" />
                {book.author}
              </span>

              <h1 className="font-display font-black text-3xl sm:text-4xl text-neutral-900 leading-tight">
                {book.title}
              </h1>

              <div className="flex items-center gap-2.5">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-xs text-neutral-400">•</span>
                <span className="text-xs font-bold text-neutral-600">4.9/5 (986 độc giả bình luận)</span>
                <span className="text-xs text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-md font-bold ml-auto">Bán chạy nhất</span>
              </div>

              {/* Pricing section inside details box */}
              <div className="bg-emerald-50/40 border border-emerald-100/40 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-neutral-400 text-xs line-through">{book.originalPrice.toLocaleString('vi-VN')} đ</p>
                  <p className="text-3xl font-display font-extrabold text-emerald-700 mt-1">
                    {book.price.toLocaleString('vi-VN')} đ
                  </p>
                </div>
                <div className="text-right">
                  <span className="bg-red-500 text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md">
                    Tiết kiệm {discountPercent}%
                  </span>
                  <p className="text-[10px] text-neutral-400 mt-1.5 font-medium">Bao gồm quà tặng kèm Bookmark</p>
                </div>
              </div>

              {/* Instant Purchase CTA */}
              <button
                onClick={() => onOrder(book)}
                id="btn-buy-detail-page"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-6 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer active:scale-99 border border-emerald-800/10 text-base"
              >
                <ShoppingCart className="w-5 h-5" />
                NHẤP ĐẶT ORDER MUA NHANH (NHẬN CODE VIETQR)
              </button>
            </div>

            {/* TAB CONTROLS */}
            <div className="bg-white rounded-3xl border border-emerald-100/80 shadow-sm overflow-hidden">
              <div className="flex border-b border-neutral-100 overflow-x-auto scrollbar-none bg-neutral-50/50">
                <button
                  onClick={() => setActiveTab('content')}
                  className={`flex-1 min-w-[110px] py-4 text-xs sm:text-sm font-bold border-b-2 text-center transition-all cursor-pointer ${
                    activeTab === 'content' 
                      ? 'border-emerald-600 text-emerald-700 bg-white' 
                      : 'border-transparent text-neutral-500 hover:text-emerald-700'
                  }`}
                >
                  📖 Mô tả tóm tắt
                </button>
                <button
                  onClick={() => setActiveTab('highlights')}
                  className={`flex-1 min-w-[110px] py-4 text-xs sm:text-sm font-bold border-b-2 text-center transition-all cursor-pointer ${
                    activeTab === 'highlights' 
                      ? 'border-emerald-600 text-emerald-700 bg-white' 
                      : 'border-transparent text-neutral-500 hover:text-emerald-700'
                  }`}
                >
                  ⚡ Điểm cốt lõi
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`flex-1 min-w-[110px] py-4 text-xs sm:text-sm font-bold border-b-2 text-center transition-all cursor-pointer ${
                    activeTab === 'reviews' 
                      ? 'border-emerald-600 text-emerald-700 bg-white' 
                      : 'border-transparent text-neutral-500 hover:text-emerald-700'
                  }`}
                >
                  💬 Đánh giá thực tế
                </button>
                <button
                  onClick={() => setActiveTab('shipping')}
                  className={`flex-1 min-w-[110px] py-4 text-xs sm:text-sm font-bold border-b-2 text-center transition-all cursor-pointer ${
                    activeTab === 'shipping' 
                      ? 'border-emerald-600 text-emerald-700 bg-white' 
                      : 'border-transparent text-neutral-500 hover:text-emerald-700'
                  }`}
                >
                  💳 Hướng dẫn mua
                </button>
              </div>

              {/* TAB CONTENTS PANELS */}
              <div className="p-6 sm:p-8 text-sm text-neutral-600 leading-relaxed min-h-[220px]">
                {activeTab === 'content' && (
                  <div className="space-y-4">
                    <h3 className="font-display font-extrabold text-neutral-800 text-base mb-2 flex items-center gap-2 text-emerald-800">
                      <Bookmark className="w-4 h-4 text-emerald-600" />
                      Giá trị nội dung mang lại
                    </h3>
                    <p>{book.description}</p>
                    <p className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100/40 text-neutral-600 italic">
                      "Đầu tư tốt nhất là đầu tư vào chính bản thân. Một cuốn sách thay đổi tư duy có thể tiết kiệm cho bạn 10 năm lạc lối trên con đường sự nghiệp và cuộc sống."
                    </p>
                  </div>
                )}

                {activeTab === 'highlights' && (
                  <div className="space-y-4">
                    <h3 className="font-display font-extrabold text-neutral-800 text-base mb-2 flex items-center gap-2 text-emerald-800">
                      <Layers className="w-4 h-4 text-emerald-600" />
                      Các giá trị bạn sẽ nắm giữ sau khi thẩm thấu:
                    </h3>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                      {book.highlights.map((hl, i) => (
                        <li key={i} className="flex items-start gap-2.5 bg-neutral-50 p-3 rounded-xl border border-neutral-200/50">
                          <span className="text-emerald-600 font-bold bg-emerald-100 rounded-full w-5 h-5 flex items-center justify-center text-xs mt-0.5 flex-shrink-0">✓</span>
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-display font-extrabold text-neutral-800 text-base flex items-center gap-2 text-emerald-800">
                        <MessageSquare className="w-4 h-4 text-emerald-600" />
                        Nhận xét từ quý độc giả
                      </h3>
                      <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-1 rounded-md">100% Khách mua thật</span>
                    </div>

                    <div className="space-y-4">
                      {reviews.map((rev, index) => (
                        <div key={index} className="bg-neutral-50/60 p-4 rounded-2xl border border-neutral-150/40 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-neutral-800">{rev.name}</span>
                            <span className="text-[10px] text-neutral-400 font-mono">{rev.date}</span>
                          </div>
                          <div className="flex items-center gap-0.5">
                            {[...Array(rev.rating)].map((_, r_idx) => (
                              <Star key={r_idx} className="w-3 h-3 fill-amber-400 text-amber-400" />
                            ))}
                          </div>
                          <p className="text-xs text-neutral-600 leading-relaxed italic">"{rev.text}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'shipping' && (
                  <div className="space-y-4">
                    <h3 className="font-display font-extrabold text-neutral-800 text-sm bg-neutral-100 px-3.5 py-1.5 rounded-lg w-fit">Các bước mua sách thuận tiện:</h3>
                    
                    <ol className="space-y-3 pt-1">
                      <li className="flex gap-2 text-xs">
                        <span className="font-mono font-bold bg-neutral-200 text-neutral-800 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
                        <div>
                          <strong>Điền đơn thông tin người nhận:</strong> Click nút <strong>Đặt mua nhanh</strong> ở trên, cung cấp tên đầy đủ, điện thoại và địa chỉ giao sách.
                        </div>
                      </li>
                      <li className="flex gap-2 text-xs">
                        <span className="font-mono font-bold bg-neutral-200 text-neutral-800 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
                        <div>
                          <strong>Nhận mã VietQR chuẩn hóa:</strong> Hệ thống tự động thiết kế mã chuyển khoản thông minh chứa sẵn ID đơn hàng, số tài khoản <strong>14122666 (VietinBank)</strong> và chủ tài khoản <strong>HKD BAC HAI</strong>.
                        </div>
                      </li>
                      <li className="flex gap-2 text-xs">
                        <span className="font-mono font-bold bg-neutral-200 text-neutral-800 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
                        <div>
                          <strong>Xác nhận gửi COD miễn phí:</strong> Sau khi tiến hành chuyển tiền thành công, Ban quản trị Bắc Hải Books sẽ xác nhận tức thời, phê duyệt hệ thống để kích hoạt cộng thưởng CTV tự động và đóng gói gửi bưu điện tốc hành EMS về tận nhà của bạn.
                        </div>
                      </li>
                    </ol>

                    <div className="mt-4 bg-amber-50 rounded-xl p-3.5 border border-amber-200/50 flex gap-2 text-xs text-amber-800">
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-700" />
                      <span><strong>Hỗ trợ đối soát nhanh:</strong> Quý đối tác CTV và khách hàng có thể liên hệ Zalo <strong>0972717006</strong> (hotline) bất kể thời điểm nào nếu cần hỗ trợ gấp đơn mua hàng!</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* DYNAMIC BOOK CORE PHILOSOPHY / EXCERPT DISPLAY */}
            <div className="bg-gradient-to-br from-neutral-800 to-neutral-900 text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <BookOpen className="w-40 h-40" />
              </div>

              <div className="space-y-4 relative z-10">
                <div className="flex items-center gap-2">
                  <span className="bg-emerald-500 text-white text-[10px] font-bold uppercase py-1 px-2.5 rounded-md">Trích đoạn tinh hoa quý giá</span>
                  <span className="text-xs text-neutral-400 italic">Được trích lọc từ ấn phẩm gốc</span>
                </div>

                <blockquote className="border-l-4 border-emerald-500 pl-4 py-1.5">
                  <p className="font-serif italic text-base sm:text-lg text-emerald-200 font-medium">
                    {excerpt.quote}
                  </p>
                </blockquote>

                <div className="space-y-2 text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  <p>
                    <strong className="text-white">Ý nghĩa cốt tủy:</strong> {excerpt.meaning}
                  </p>
                  <p className="text-neutral-400">
                    {excerpt.excerptText}
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
