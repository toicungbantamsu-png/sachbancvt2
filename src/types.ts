export interface Book {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  originalPrice: number;
  price: number;
  description: string;
  highlights: string[];
}

export interface Affiliate {
  id: string; // custom code chosen by CTV
  name: string;
  phone: string;
  clicksCount: number;
  signupsCount: number;
  commissionRate: number; // e.g. 20 (for 20%)
  pendingCommission: number; // in VND
  paidCommission: number; // in VND
  createdAt: string;
}

export interface Order {
  id: string; // formatted e.g. DH1412-XXXX
  bookId: string;
  bookName: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  affiliateId: string | null; // code of CTV who referred
  amount: number;
  status: 'pending' | 'completed' | 'cancelled';
  transferNote: string; // prefilled content: phone + book title
  createdAt: string;
}

export interface CommissionLog {
  id: string;
  affiliateId: string;
  orderId: string;
  amount: number;
  status: 'unpaid' | 'paid';
  createdAt: string;
}
