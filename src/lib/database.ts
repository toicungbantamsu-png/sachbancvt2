import { Book, Affiliate, Order } from '../types';

// Seed Books standard list
const SEED_BOOKS: Book[] = [
  {
    id: 'dac-nhan-tam',
    title: 'Đắc Nhân Tâm',
    author: 'Dale Carnegie',
    coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600',
    originalPrice: 160000,
    price: 110000,
    description: 'Cuốn sách bán chạy nhất mọi thời đại về nghệ thuật ứng xử và kết nối con người. Giúp bạn thu phục lòng người, tạo dựng mối quan hệ chân thành và phát huy tối đa tiềm năng bản thân.',
    highlights: [
      'Nghệ thuật giao tiếp nâng tầm giá trị bản thân',
      'Cách thu phục lòng người tự nhiên và bền bỉ',
      'Xây dựng mạng lưới cộng tác và thăng tiến vượt bậc',
      'Giải quyết tranh chấp và bất đồng một cách thấu tình đạt lý'
    ]
  },
  {
    id: 'nghi-giau-lam-giau',
    title: 'Nghĩ Giàu Làm Giàu',
    author: 'Napoleon Hill',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600',
    originalPrice: 180000,
    price: 125000,
    description: 'Một trong những cuốn sách truyền cảm hứng làm giàu kinhдени nhất toàn cầu. Đúc kết công thức thành công từ 500 người giàu nhất thế giới, định hình tư duy tài chính xuất chúng.',
    highlights: [
      'Công thức 13 nguyên tắc làm giàu của Napoleon Hill',
      'Đánh thức khát vọng và xây dựng niềm tin sắt đá',
      'Phương pháp lập mục tiêu và kế hoạch hành động chi tiết',
      'Cách thức vận dụng sức mạnh trí tuệ tập thể hiệu quả'
    ]
  },
  {
    id: 'hanh-trinh-ve-phuong-dong',
    title: 'Hành Trình Về Phương Đông',
    author: 'Baird T. Spalding',
    coverImage: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&q=80&w=600',
    originalPrice: 195000,
    price: 139000,
    description: 'Tác phẩm hồi ký tâm linh đánh thức lương tri con người. Hành trình khám phá các giá trị văn hóa, triết học và tâm linh phương Đông sâu thẳm đầy huyền bí của các nhà khoa học phương Tây.',
    highlights: [
      'Cánh cửa mở ra tri thức yoga, thiền định bí truyền',
      'Thấu lý nhân quả, luân hồi và giá trị cuộc sống',
      'Tìm lại sự tĩnh lặng và bình yên nội tâm sâu thẳm',
      'Bản dịch xuất sắc nhất của dịch giả Nguyên Phong'
    ]
  }
];

const SEED_AFFILIATES: Affiliate[] = [
  {
    id: 'HAIBOOKS',
    name: 'Bắc Hải Books CTV',
    phone: '0972717006',
    clicksCount: 15,
    signupsCount: 2,
    commissionRate: 20,
    pendingCommission: 50000,
    paidCommission: 100000,
    createdAt: new Date().toISOString()
  },
  {
    id: 'TESTCTV',
    name: 'Cộng Tác Viên Thử Nghiệm',
    phone: '0912345678',
    clicksCount: 8,
    signupsCount: 1,
    commissionRate: 20,
    pendingCommission: 25000,
    paidCommission: 0,
    createdAt: new Date().toISOString()
  }
];

class DatabaseService {
  private getStorageItem<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private setStorageItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('Lỗi lưu trữ dữ liệu:', e);
    }
  }

  // Gets list of books
  public getBooks(): Book[] {
    const books = this.getStorageItem<Book[]>('books_store', []);
    if (books.length === 0) {
      this.setStorageItem('books_store', SEED_BOOKS);
      return SEED_BOOKS;
    }
    return books;
  }

  // Get affiliates list
  public getAffiliates(): Affiliate[] {
    const affiliates = this.getStorageItem<Affiliate[]>('affiliates_store', []);
    if (affiliates.length === 0) {
      this.setStorageItem('affiliates_store', SEED_AFFILIATES);
      return SEED_AFFILIATES;
    }
    return affiliates;
  }

  // Find affiliate by referral code
  public getAffiliateById(code: string): Affiliate | null {
    const key = code.trim().toUpperCase();
    const affiliates = this.getAffiliates();
    return affiliates.find(a => a.id.toUpperCase() === key) || null;
  }

  // Register new affiliate
  public registerAffiliate(code: string, name: string, phone: string): { success: boolean; message: string; affiliate?: Affiliate } {
    const digits = phone.trim().replace(/\D/g, '');
    const withoutLeadingZero = digits.startsWith('0') ? digits.slice(1) : digits;
    const affiliateId = withoutLeadingZero.split('').reverse().join('').toUpperCase();

    if (!affiliateId) {
      return { success: false, message: 'Số điện thoại không hợp lệ để tự động tạo mã CTV!' };
    }
    if (affiliateId.length < 3) {
      return { success: false, message: 'Số điện thoại quá ngắn để tự động tạo mã CTV!' };
    }

    const affiliates = this.getAffiliates();
    const exists = affiliates.some(a => a.id === affiliateId);
    if (exists) {
      return { success: false, message: `Mã cộng tác viên tự động "${affiliateId}" đã có người đăng ký. Bạn đã từng đăng ký trước đây?` };
    }

    const newAffiliate: Affiliate = {
      id: affiliateId,
      name: name.trim(),
      phone: phone.trim(),
      clicksCount: 0,
      signupsCount: 0,
      commissionRate: 20, // 20% commission default
      pendingCommission: 0,
      paidCommission: 0,
      createdAt: new Date().toISOString()
    };

    affiliates.push(newAffiliate);
    this.setStorageItem('affiliates_store', affiliates);
    return { success: true, message: 'Đăng ký làm Cộng Tác Viên thành công!', affiliate: newAffiliate };
  }

  // Track click event from affiliate link (avoid duplicate click count within the same session)
  public trackAffiliateClick(code: string): void {
    const affiliateId = code.trim().toUpperCase();
    const sessionKey = `clicked_ref_${affiliateId}`;
    
    if (sessionStorage.getItem(sessionKey)) {
      return; // Already counted this session
    }

    const affiliates = this.getAffiliates();
    const index = affiliates.findIndex(a => a.id === affiliateId);
    if (index !== -1) {
      affiliates[index].clicksCount += 1;
      this.setStorageItem('affiliates_store', affiliates);
      sessionStorage.setItem(sessionKey, 'true');
    }
  }

  // Orders list operations
  public getOrders(): Order[] {
    return this.getStorageItem<Order[]>('orders_store', []);
  }

  // Create purchase order
  public createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'status' | 'transferNote'>): Order {
    const orders = this.getOrders();
    const cleanPhone = orderData.customerPhone.replace(/[^0-9]/g, '');
    
    // Normalize Vietnamese characters for bank transfer content (no accent, capital letters)
    const normalizeText = (text: string): string => {
      return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .trim();
    };

    const cleanBookName = normalizeText(orderData.bookName).toUpperCase();
    const transferNote = `${cleanPhone} ${cleanBookName}`.substring(0, 50); // limit chars for safe transfers

    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const orderId = `DH1412-${randomSuffix}`;

    const newOrder: Order = {
      ...orderData,
      id: orderId,
      status: 'pending',
      transferNote: transferNote,
      createdAt: new Date().toISOString()
    };

    orders.push(newOrder);
    this.setStorageItem('orders_store', orders);

    return newOrder;
  }

  // AUTOMATIC COLLABORATOR SYSTEM: APPROVE PAYMENT
  // HKD BAC HAI confirms transfer -> order marked as 'completed'
  // -> affiliate gets 20% commission automatically credited!
  public completeOrder(orderId: string): { success: boolean; message: string; order?: Order } {
    const orders = this.getOrders();
    const orderIndex = orders.findIndex(o => o.id === orderId);

    if (orderIndex === -1) {
      return { success: false, message: 'Không tìm thấy đơn hàng!' };
    }

    const order = orders[orderIndex];
    if (order.status === 'completed') {
      return { success: false, message: 'Đơn hàng này đã được xác nhận hoàn thành trước đó!' };
    }

    // Set order completed
    order.status = 'completed';
    orders[orderIndex] = order;
    this.setStorageItem('orders_store', orders);

    // If order is referred by an affiliate, automatically update commission!
    if (order.affiliateId) {
      const affiliates = this.getAffiliates();
      const affIndex = affiliates.findIndex(a => a.id === order.affiliateId);
      
      if (affIndex !== -1) {
        const affiliate = affiliates[affIndex];
        const commissionAmount = Math.round((order.amount * affiliate.commissionRate) / 100);
        
        affiliate.signupsCount += 1;
        affiliate.pendingCommission += commissionAmount;
        
        affiliates[affIndex] = affiliate;
        this.setStorageItem('affiliates_store', affiliates);
        console.log(`[Affiliate Automations] Reffered by CTV ${affiliate.id}: credited +${commissionAmount}đ!`);
      }
    }

    return { success: true, message: 'Đã xác nhận đơn hàng hoàn thành và cộng hoa hồng cho CTV tự động!', order };
  }

  // Cancel order (won't affect CTV commission since it was pending)
  public cancelOrder(orderId: string): { success: boolean; message: string; order?: Order } {
    const orders = this.getOrders();
    const orderIndex = orders.findIndex(o => o.id === orderId);

    if (orderIndex === -1) {
      return { success: false, message: 'Không tìm thấy đơn hàng!' };
    }

    const order = orders[orderIndex];
    if (order.status === 'completed') {
      return { success: false, message: 'Đơn hàng đã hoàn thành, không thể hủy!' };
    }

    order.status = 'cancelled';
    orders[orderIndex] = order;
    this.setStorageItem('orders_store', orders);

    return { success: true, message: 'Đơn hàng đã được hủy bỏ!', order };
  }

  // Paid commission to standard CTV (Admin settles CTV balances)
  public payAffiliateCommission(code: string): { success: boolean; message: string; affiliate?: Affiliate } {
    const affiliateId = code.trim().toUpperCase();
    const affiliates = this.getAffiliates();
    const affIndex = affiliates.findIndex(a => a.id === affiliateId);

    if (affIndex === -1) {
      return { success: false, message: 'Không tìm thấy Cộng tác viên!' };
    }

    const aff = affiliates[affIndex];
    if (aff.pendingCommission <= 0) {
      return { success: false, message: 'Cộng tác viên này hiện không có hoa hồng chờ thanh toán!' };
    }

    aff.paidCommission += aff.pendingCommission;
    aff.pendingCommission = 0;

    affiliates[affIndex] = aff;
    this.setStorageItem('affiliates_store', affiliates);

    return { success: true, message: `Thanh toán hoa hồng hoàn tất cho CTV ${aff.name}!`, affiliate: aff };
  }

  // Reset demo data helper
  public resetData(): void {
    localStorage.removeItem('books_store');
    localStorage.removeItem('affiliates_store');
    localStorage.removeItem('orders_store');
    this.getBooks(); // trigger seeeding again
  }
}

export const dbService = new DatabaseService();
