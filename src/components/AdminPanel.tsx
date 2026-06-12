import React, { useState, useEffect } from 'react';
import { dbService } from '../lib/database';
import { Order, Affiliate, Book } from '../types';
import { getAppsScriptUrl, saveAppsScriptUrl, triggerAppsScript, getAppsScriptTemplateCode } from '../lib/appsScript';
import { 
  Users, ShoppingBag, ShieldCheck, Check, Ban, DollarSign, 
  Search, Lock, Eye, RefreshCw, Layers, Sparkles, ChevronDown, ChevronUp,
  FileText, Copy, Save, ExternalLink
} from 'lucide-react';
import { motion } from 'motion/react';

interface AdminPanelProps {
  books: Book[];
  onDataChange: () => void;
}

export default function AdminPanel({ books, onDataChange }: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Dashboard lists states
  const [orders, setOrders] = useState<Order[]>([]);
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'affiliates' | 'sheets'>('orders');

  // Search & Filters state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [affiliateSearch, setAffiliateSearch] = useState('');
  const [expandedAffiliateId, setExpandedAffiliateId] = useState<string | null>(null);

  // Sheets Settings state
  const [scriptUrl, setScriptUrl] = useState(getAppsScriptUrl());
  const [testingConnection, setTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; error?: string } | null>(null);
  const [copiedCodeCode, setCopiedCodeCode] = useState(false);

  // Global notification banner for actions
  const [actionNotify, setActionNotify] = useState<string | null>(null);

  // Master credentials
  const ADMIN_PASSWORD = '9916';

  const loadDashboardData = () => {
    setOrders(dbService.getOrders());
    setAffiliates(dbService.getAffiliates());
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (adminPassword === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
    } else {
      setAuthError('Mật khẩu quản trị chưa chính xác. Vui lòng nhập lại!');
    }
  };

  const triggerNotification = (msg: string) => {
    setActionNotify(msg);
    setTimeout(() => setActionNotify(null), 4000);
  };

  // Confirm order payment and credit CTV instantly
  const handleCompleteOrder = (orderId: string) => {
    const res = dbService.completeOrder(orderId);
    if (res.success) {
      triggerNotification(`Hệ thống đã xác nhận thanh toán đơn {${orderId}}. Hoa hồng đã được tính tự động cho CTV!`);
      
      // Update status on Google Sheets Web App
      triggerAppsScript('update_order_status', { id: orderId, status: 'completed' })
        .then(sheetRes => console.log('[Google Sheet] Cập nhật duyệt đơn:', sheetRes.message))
        .catch(err => console.error('[Google Sheet] Lỗi kết nối duyệt đơn:', err));

      loadDashboardData();
      onDataChange(); // notify parent
    } else {
      alert(res.message);
    }
  };

  // Cancel order
  const handleCancelOrder = (orderId: string) => {
    const res = dbService.cancelOrder(orderId);
    if (res.success) {
      triggerNotification(`Đơn hàng {${orderId}} đã được hủy thành công.`);
      
      // Update status on Google Sheets Web App
      triggerAppsScript('update_order_status', { id: orderId, status: 'cancelled' })
        .then(sheetRes => console.log('[Google Sheet] Cập nhật hủy đơn:', sheetRes.message))
        .catch(err => console.error('[Google Sheet] Lỗi kết nối hủy đơn:', err));

      loadDashboardData();
      onDataChange();
    } else {
      alert(res.message);
    }
  };

  // Pay commission out to affiliate
  const handlePayoutAffiliate = (code: string) => {
    const res = dbService.payAffiliateCommission(code);
    if (res.success) {
      triggerNotification(`Đã hạch toán chi hoa hồng cho Cộng Tác Viên: ${code.toUpperCase()}!`);
      loadDashboardData();
      onDataChange();
    } else {
      alert(res.message);
    }
  };

  // Quick reset all data for testing
  const handleResetAllData = () => {
    if (window.confirm('Bạn có chắc muốn đặt lại toàn bộ lưu trữ demo dữ liệu về mặc định không?')) {
      dbService.resetData();
      triggerNotification('Đã khôi phục dữ liệu ban đầu!');
      loadDashboardData();
      onDataChange();
    }
  };

  // Filtering Orders
  const filteredOrders = orders.filter(o => {
    const matchesSearch = 
      o.customerPhone.includes(orderSearch) || 
      o.customerName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.id.includes(orderSearch) ||
      (o.affiliateId && o.affiliateId.toLowerCase().includes(orderSearch.toLowerCase()));
    
    if (orderStatusFilter === 'all') return matchesSearch;
    return matchesSearch && o.status === orderStatusFilter;
  });

  // Filtering Affiliates
  const filteredAffiliates = affiliates.filter(a => {
    return (
      a.id.toLowerCase().includes(affiliateSearch.toLowerCase()) ||
      a.name.toLowerCase().includes(affiliateSearch.toLowerCase()) ||
      a.phone.includes(affiliateSearch)
    );
  });

  return (
    <div id="admin-workspace" className="bg-white rounded-3xl shadow-sm border border-emerald-100 p-6 md:p-8 space-y-6">
      {!isAuthenticated ? (
        /* --- ADMIN LOGIN GATED SCREEN --- */
        <div className="max-w-md mx-auto py-8">
          <form onSubmit={handleLogin} className="bg-emerald-50/20 border border-emerald-100 p-6 rounded-2xl flex flex-col items-center space-y-4 shadow-3xs">
            <div className="bg-emerald-600 text-white p-3.5 rounded-full shadow-sm">
              <Lock className="w-5 h-5" />
            </div>
            
            <div className="text-center">
              <h3 className="font-display font-extrabold text-lg text-emerald-950">Quản Trị Viên (HKD BAC HAI)</h3>
              <p className="text-xs text-neutral-500 mt-1">
                Khu vực mật riêng cho chủ tài khoản duyệt đơn, đối soát tiền ngân hàng & chiết khấu hoa hồng CTV.
              </p>
            </div>

            {authError && (
              <p className="text-xs font-semibold text-red-600 bg-red-50 py-2.5 px-3 rounded-lg border border-red-100 text-center w-full">
                {authError}
              </p>
            )}

            <div className="w-full">
              <label className="text-xs font-bold text-neutral-600 mb-1.5 block uppercase">Mật Khẩu Phân Hệ</label>
              <input
                type="password"
                required
                placeholder="Nhập mật khẩu quản trị..."
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full bg-white border border-neutral-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none px-4 py-2.5 rounded-xl text-center font-semibold text-sm tracking-widest placeholder:tracking-normal"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition-all shadow-sm cursor-pointer active:scale-98"
            >
              Mở Khóa Bảng Điều Khiển
            </button>
          </form>
        </div>
      ) : (
        /* --- MAIN ADMIN CONSOLE PANEL --- */
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-50 pb-5">
            <div className="flex items-center gap-2.5">
              <div className="bg-emerald-600 text-white p-2.5 rounded-xl shadow-xs">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-xl text-neutral-800">
                  Phân Hệ Quản Trị Tự Động Bắc Hải
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Đang hoạt động: <strong className="text-emerald-700">HKD BAC HAI</strong> • Công cụ đối soát chuyển khoản qua VietinBank
                </p>
              </div>
            </div>

            {/* Actions for Admin */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleResetAllData}
                className="bg-red-50 hover:bg-red-100 border border-red-100/50 text-red-700 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Khôi phục Demo
              </button>
              <button
                onClick={() => setIsAuthenticated(false)}
                className="bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 text-neutral-700 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all"
              >
                Đăng xuất
              </button>
            </div>
          </div>

          {/* Action toast notifies */}
          {actionNotify && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-50 text-emerald-800 border border-emerald-100/80 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse flex-shrink-0" />
              <span>{actionNotify}</span>
            </motion.div>
          )}

          {/* Tab Selection */}
          <div className="flex border-b border-neutral-100 flex-wrap">
            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-1.5 px-6 py-3 border-b-2 font-display font-bold text-sm transition-all cursor-pointer ${activeTab === 'orders' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-neutral-400 hover:text-neutral-600'}`}
            >
              <ShoppingBag className="w-4 h-4" />
              Quản Lý Đơn Mua ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab('affiliates')}
              className={`flex items-center gap-1.5 px-6 py-3 border-b-2 font-display font-bold text-sm transition-all cursor-pointer ${activeTab === 'affiliates' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-neutral-400 hover:text-neutral-600'}`}
            >
              <Users className="w-4 h-4" />
              Quản Lý Cộng Tác Viên ({affiliates.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('sheets');
                setScriptUrl(getAppsScriptUrl());
                setTestResult(null);
              }}
              className={`flex items-center gap-1.5 px-6 py-3 border-b-2 font-display font-bold text-sm transition-all cursor-pointer ${activeTab === 'sheets' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-neutral-400 hover:text-neutral-600'}`}
            >
              <FileText className="w-4 h-4" />
              Cấu Hình Google Sheets
            </button>
          </div>

          {activeTab === 'orders' && (
            /* --- ORDERS VIEW --- */
            <div className="space-y-4">
              {/* Order filters layout */}
              <div className="flex flex-col md:flex-row gap-3">
                {/* Search */}
                <div className="relative flex-grow">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Tìm theo số điện thoại, tên khách, mã ĐH, mã CTV..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 focus:border-emerald-500 outline-none pl-9 pr-3 py-2 rounded-xl text-xs"
                  />
                </div>

                {/* Status select dropdown */}
                <div className="flex gap-2">
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="bg-neutral-50 border border-neutral-200 outline-none px-3 py-2 rounded-xl text-xs font-semibold text-neutral-700"
                  >
                    <option value="all">Tất cả trạng thái</option>
                    <option value="pending">Chờ chuyển khoản (Pending)</option>
                    <option value="completed">Đã chuyển/Đã duyệt (Completed)</option>
                    <option value="cancelled">Đã hủy bỏ (Cancelled)</option>
                  </select>
                </div>
              </div>

              {/* Table or Card list */}
              {filteredOrders.length === 0 ? (
                <div className="text-center py-10 bg-neutral-50 rounded-2xl border border-neutral-100 text-xs text-neutral-400">
                  Không tìm thấy đơn hàng nào khớp với tìm kiếm.
                </div>
              ) : (
                <div className="border border-neutral-200 rounded-2xl overflow-hidden shadow-4xs overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-neutral-50 border-b border-neutral-200 font-display font-bold text-neutral-600 uppercase tracking-wider text-[10px]">
                        <th className="p-4">Mã Đơn / Ngày đặt</th>
                        <th className="p-4">Khách Hàng / SĐT</th>
                        <th className="p-4">Sách Đặt</th>
                        <th className="p-4">Tổng Tiền</th>
                        <th className="p-4">Nội Dung CK / CTV Refferal</th>
                        <th className="p-4 text-center">Trạng Thái</th>
                        <th className="p-4 text-right">Thao Tác Duyệt Đơn</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {filteredOrders.map(o => {
                        const affiliateDetails = o.affiliateId ? affiliates.find(a => a.id.toUpperCase() === o.affiliateId?.toUpperCase()) : null;
                        
                        return (
                          <tr key={o.id} className="hover:bg-neutral-50/50 transition-colors">
                            <td className="p-4">
                              <span className="font-mono font-bold text-neutral-800 block text-xs">{o.id}</span>
                              <span className="text-[10px] text-neutral-400 block mt-0.5">
                                {new Date(o.createdAt).toLocaleString('vi-VN')}
                              </span>
                            </td>
                            <td className="p-4">
                              <span className="font-semibold text-neutral-800 block">{o.customerName}</span>
                              <span className="text-[11px] font-mono font-bold text-neutral-500 block mt-0.5">{o.customerPhone}</span>
                              <span className="text-[10px] text-neutral-400 italic block mt-0.5 max-w-xs truncate">{o.customerAddress}</span>
                            </td>
                            <td className="p-4">
                              <span className="font-bold text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded text-[11px]">{o.bookName}</span>
                            </td>
                            <td className="p-4 font-bold text-emerald-700">
                              {o.amount.toLocaleString('vi-VN')}đ
                            </td>
                            <td className="p-4">
                              <span className="font-mono text-emerald-950 font-bold bg-emerald-50 px-2 py-1 rounded block w-fit border border-emerald-100/50">
                                {o.transferNote}
                              </span>
                              {affiliateDetails ? (
                                <div className="mt-1.5 pb-1 pt-0.5 px-2 bg-indigo-50/70 border border-indigo-150 rounded text-[10px] text-indigo-900 max-w-[200px] space-y-0.5">
                                  <span className="font-bold uppercase block text-indigo-850 tracking-tight">
                                    CTV: {affiliateDetails.name} ({affiliateDetails.id})
                                  </span>
                                  <span className="font-mono block text-indigo-600 font-semibold">
                                    SĐT: {affiliateDetails.phone}
                                  </span>
                                </div>
                              ) : o.affiliateId ? (
                                <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-1.5 py-0.5 rounded font-bold uppercase mt-1 inline-block">
                                  CTV: {o.affiliateId} (Chưa tìm thấy hồ sơ)
                                </span>
                              ) : (
                                <span className="text-[10px] text-neutral-400 mt-1 inline-block">Không có CTV (Mua Trực tiếp)</span>
                              )}
                            </td>
                            <td className="p-4 text-center">
                              {o.status === 'pending' && (
                                <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full font-bold text-[10px] uppercase">
                                  Chờ Chuyển
                                </span>
                              )}
                              {o.status === 'completed' && (
                                <span className="bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-bold text-[10px] uppercase flex items-center justify-center gap-1 w-fit mx-auto">
                                  <Check className="w-3 h-3" /> Đã Duyệt
                                </span>
                              )}
                              {o.status === 'cancelled' && (
                                <span className="bg-neutral-200 text-neutral-600 px-2.5 py-1 rounded-full font-bold text-[10px] uppercase">
                                  Đã Hủy
                                </span>
                              )}
                            </td>
                            <td className="p-4 text-right">
                              {o.status === 'pending' ? (
                                <div className="flex justify-end gap-1.5">
                                  <button
                                    onClick={() => handleCompleteOrder(o.id)}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1 px-2.5 rounded-lg text-[11px] flex items-center gap-0.5 cursor-pointer shadow-3xs transition-all active:scale-95"
                                  >
                                    Duyệt Đơn
                                  </button>
                                  <button
                                    onClick={() => handleCancelOrder(o.id)}
                                    className="bg-neutral-100 hover:bg-neutral-200 text-neutral-600 hover:text-red-700 font-bold py-1 px-2.5 rounded-lg text-[11px] cursor-pointer transition-colors"
                                  >
                                    <Ban className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <span className="text-neutral-400 text-[11px] font-medium italic">Không thể sửa đổi</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'affiliates' && (
            /* --- AFFILIATES/CTV MANAGER VIEW --- */
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Tìm kiếm theo mã giới thiệu, tên hoặc số điện thoại..."
                  value={affiliateSearch}
                  onChange={(e) => setAffiliateSearch(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 focus:border-emerald-500 outline-none pl-9 pr-3 py-2 rounded-xl text-xs"
                />
              </div>

              {filteredAffiliates.length === 0 ? (
                <div className="text-center py-10 bg-neutral-50 rounded-2xl border border-neutral-100 text-xs text-neutral-400">
                  Không tìm thấy CTV nào khớp với tìm kiếm.
                </div>
              ) : (
                <div className="border border-neutral-200 rounded-2xl overflow-hidden shadow-4xs overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-neutral-50 border-b border-neutral-200 font-display font-bold text-neutral-600 uppercase tracking-wider text-[10px]">
                        <th className="p-4">Mã giới thiệu (Code)</th>
                        <th className="p-4">CTV Thông tin</th>
                        <th className="p-4 text-center">Lượt nhấp Link (Clicks)</th>
                        <th className="p-4 text-center">Đơn thành công (Conversions)</th>
                        <th className="p-4">Hoa hồng CHỜ THANH TOÁN</th>
                        <th className="p-4">Hoa hồng ĐÃ NHẬN</th>
                        <th className="p-4 text-right">Chiết Khẩu & Chi trả</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {filteredAffiliates.map(a => {
                        const isExpanded = expandedAffiliateId === a.id;
                        const ctvOrders = orders.filter(o => o.affiliateId?.toUpperCase() === a.id.toUpperCase());

                        return (
                          <React.Fragment key={a.id}>
                            <tr className="hover:bg-neutral-50/50 transition-colors">
                              <td className="p-4">
                                <span className="bg-emerald-100 text-emerald-950 px-2.5 py-1 rounded-md font-bold text-xs uppercase border border-emerald-200">
                                  {a.id}
                                </span>
                              </td>
                              <td className="p-4">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <span className="font-bold text-neutral-800 block text-xs">{a.name}</span>
                                    <span className="text-[10px] text-neutral-400 font-mono font-medium block mt-0.5">{a.phone}</span>
                                    <span className="text-[9px] text-neutral-400 block mt-0.5">Tham gia: {new Date(a.createdAt).toLocaleDateString('vi-VN')}</span>
                                  </div>
                                  <button
                                    onClick={() => setExpandedAffiliateId(isExpanded ? null : a.id)}
                                    className="text-emerald-700 hover:text-emerald-800 font-bold text-[10px] uppercase border border-emerald-200 hover:bg-emerald-50 px-2 py-1 rounded-lg flex items-center gap-1 transition-all cursor-pointer flex-shrink-0"
                                  >
                                    {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                    {isExpanded ? 'Ẩn đơn' : `Xem đơn (${ctvOrders.length})`}
                                  </button>
                                </div>
                              </td>
                              <td className="p-4 text-center font-bold text-neutral-800">{a.clicksCount}</td>
                              <td className="p-4 text-center font-bold text-emerald-600">{a.signupsCount}</td>
                              <td className="p-4 font-bold text-emerald-700 bg-emerald-50/30">
                                {a.pendingCommission.toLocaleString('vi-VN')}đ
                              </td>
                              <td className="p-4 font-semibold text-neutral-500">
                                {a.paidCommission.toLocaleString('vi-VN')}đ
                              </td>
                              <td className="p-4 text-right">
                                <button
                                  onClick={() => handlePayoutAffiliate(a.id)}
                                  disabled={a.pendingCommission <= 0}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded-lg text-[11px] cursor-pointer shadow-3xs transition-all disabled:opacity-30 disabled:pointer-events-none active:scale-95 flex items-center gap-0.5 ml-auto"
                                >
                                  <DollarSign className="w-3 h-3" /> Thanh Toán Hoa Hồng
                                </button>
                              </td>
                            </tr>
                            {isExpanded && (
                              <tr className="bg-neutral-50/40">
                                <td colSpan={7} className="p-4">
                                  <div className="bg-white/80 p-4 rounded-xl border border-neutral-150 space-y-3.5 shadow-5xs">
                                    <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                                      <h5 className="font-display font-black text-xs text-emerald-950 flex items-center gap-1.5 uppercase tracking-wide">
                                        <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
                                        Danh sách đơn hàng của CTV: <span className="text-emerald-700">{a.name} ({a.id})</span>
                                      </h5>
                                      <span className="text-[10px] text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded font-extrabold uppercase">
                                        Đơn hàng giới thiệu ({ctvOrders.length})
                                      </span>
                                    </div>
                                    {ctvOrders.length === 0 ? (
                                      <div className="text-center py-6 text-neutral-400 italic text-xs">
                                        Cộng tác viên này chưa có phát sinh đơn hàng nào qua link giới thiệu.
                                      </div>
                                    ) : (
                                      <div className="border border-neutral-200 rounded-xl overflow-hidden shadow-6xs">
                                        <table className="w-full text-left border-collapse text-[11px]">
                                          <thead>
                                            <tr className="bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-600">
                                              <th className="p-2.5">Mã đơn / Ngày</th>
                                              <th className="p-2.5">Khách hàng / SĐT</th>
                                              <th className="p-2.5">Tên Sách</th>
                                              <th className="p-2.5">Giá trị đơn</th>
                                              <th className="p-2.5 text-center">Trạng thái</th>
                                              <th className="p-2.5 text-right font-bold">Hoa hồng tự động</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-neutral-150 bg-white">
                                            {ctvOrders.map(order => {
                                              const commission = Math.round((order.amount * a.commissionRate) / 100);
                                              return (
                                                <tr key={order.id} className="hover:bg-neutral-50/40">
                                                  <td className="p-2.5 font-mono font-bold text-neutral-800">
                                                    {order.id}
                                                    <span className="block font-sans font-normal text-[9px] text-neutral-400 mt-0.5">
                                                      {new Date(order.createdAt).toLocaleDateString('vi-VN')} {new Date(order.createdAt).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}
                                                    </span>
                                                  </td>
                                                  <td className="p-2.5">
                                                    <span className="font-bold text-neutral-750 block">{order.customerName}</span>
                                                    <span className="text-[10px] text-neutral-500 font-mono font-bold">{order.customerPhone}</span>
                                                  </td>
                                                  <td className="p-2.5">
                                                    <span className="font-bold text-neutral-700 bg-neutral-50/55 border border-neutral-100 rounded px-1.5 py-0.5 text-[10px] inline-block">
                                                      {order.bookName}
                                                    </span>
                                                  </td>
                                                  <td className="p-2.5 font-bold text-neutral-700">
                                                    {order.amount.toLocaleString('vi-VN')}đ
                                                  </td>
                                                  <td className="p-2.5 text-center">
                                                    {order.status === 'pending' && (
                                                      <span className="bg-amber-50 text-amber-700 border border-amber-250/35 px-2 py-0.5 rounded font-extrabold text-[9px] uppercase">
                                                        Chờ chuyển khoản
                                                      </span>
                                                    )}
                                                    {order.status === 'completed' && (
                                                      <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-extrabold text-[9px] uppercase">
                                                        Thành công
                                                      </span>
                                                    )}
                                                    {order.status === 'cancelled' && (
                                                      <span className="bg-neutral-200 text-neutral-600 px-2 py-0.5 rounded font-extrabold text-[9px] uppercase">
                                                        Đã hủy bỏ
                                                      </span>
                                                    )}
                                                  </td>
                                                  <td className="p-2.5 text-right font-bold text-emerald-600">
                                                    +{commission.toLocaleString('vi-VN')}đ
                                                  </td>
                                                </tr>
                                              );
                                            })}
                                          </tbody>
                                        </table>
                                      </div>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'sheets' && (
            <div className="space-y-6">
              {/* Card 1: Configuration */}
              <div className="bg-emerald-50/20 border border-emerald-100 p-6 rounded-2xl space-y-4 shadow-3xs">
                <div className="flex items-center gap-2.5">
                  <div className="bg-emerald-600 text-white p-2.5 rounded-xl">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-neutral-800 text-base">Cấu Hình Kết Nối Google Sheet</h4>
                    <p className="text-xs text-neutral-500">Gửi trực tiếp các thông tin đặt sách và đơn CTV mới về Google Sheet thuộc email <strong className="text-emerald-700">toicungbantamsu@gmail.com</strong>.</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-neutral-600 mb-1.5 uppercase">Google Apps Script Web App URL</label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="url"
                        placeholder="Ví dụ: https://script.google.com/macros/s/AKfycb.../exec"
                        value={scriptUrl}
                        onChange={(e) => setScriptUrl(e.target.value)}
                        className="flex-grow bg-white border border-neutral-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none px-4 py-2.5 rounded-xl text-xs font-mono"
                      />
                      <button
                        onClick={() => {
                          saveAppsScriptUrl(scriptUrl);
                          triggerNotification('Đã cập nhật URL kết nối Google Sheets hoàn tất!');
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1 transition-all cursor-pointer shadow-3xs"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Lưu URL Cấu Hình
                      </button>
                    </div>
                    <p className="text-[10px] text-neutral-400 mt-1.5">
                      URL này được cung cấp khi bạn "Triển khai mới" tập lệnh Google Apps Script của Sheet. Hãy dán URL vào hệ thống để bắt đầu đồng bộ.
                    </p>
                  </div>
                </div>

                {/* Test Connection Button */}
                <div className="pt-3 border-t border-emerald-100/40 flex flex-col sm:flex-row sm:items-center gap-3.5 justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-neutral-700 block">Kiểm tra đường truyền:</span>
                    <span className="text-[10px] text-neutral-400 block">Gửi dữ liệu kiểm tra Action "test" để nhận diện phản hồi từ Apps Script.</span>
                  </div>
                  
                  <button
                    onClick={async () => {
                      if (!scriptUrl.trim()) {
                        alert('Vui lòng điền Web App URL trước khi thực hiện thử kết nối!');
                        return;
                      }
                      setTestingConnection(true);
                      setTestResult(null);
                      const res = await triggerAppsScript('test', {});
                      setTestingConnection(false);
                      setTestResult({
                        success: res.success,
                        message: res.success 
                          ? (res.message || 'Hệ thống Google Apps Script phản hồi kết nối OK!') 
                          : `${res.message}. Chi tiết: ${res.error || 'N/A'}`
                      });
                    }}
                    disabled={testingConnection || !scriptUrl.trim()}
                    className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-250/35 text-emerald-800 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                  >
                    {testingConnection ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    Thử Kết Nối Ngay
                  </button>
                </div>

                {/* Connection Test feedback */}
                {testResult && (
                  <div className={`p-4 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${testResult.success ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>
                    <div className={`p-1 rounded-full text-white mt-0.5 ${testResult.success ? 'bg-emerald-500' : 'bg-amber-500'}`}>
                      <Check className="w-3 h-3 stroke-[3.5]" />
                    </div>
                    <div>
                      <strong className="font-bold block mb-0.5">{testResult.success ? 'KẾT NỐI KHỞI ĐỘNG THÀNH CÔNG!' : 'YÊU CẦU ĐỐI SOÁT KẾT NỐI:'}</strong>
                      <span>{testResult.message}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Card 2: Instructions */}
              <div className="bg-white border border-neutral-150 p-6 rounded-2xl space-y-4 shadow-4xs">
                <h4 className="font-display font-extrabold text-neutral-800 text-sm border-b border-neutral-100 pb-2 uppercase tracking-wide">
                  Hướng Dẫn Từng Bước Cho Gmail <span className="text-emerald-700 underline font-mono">toicungbantamsu@gmail.com</span>
                </h4>

                <div className="space-y-4 text-xs text-neutral-600 leading-relaxed">
                  <div className="flex gap-3">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center font-display shrink-0 text-xs shadow-5xs">1</span>
                    <div>
                      <strong className="text-neutral-800 font-bold block mb-0.5">Bước 1: Tạo Google Sheet mới</strong>
                      <p>Hãy truy cập trang tính bằng cách mở tab mới và vào <a href="https://sheets.new" target="_blank" rel="noreferrer" className="text-emerald-600 underline font-semibold inline-flex items-center gap-0.5 hover:text-emerald-700">sheets.new <ExternalLink className="w-3 h-3" /></a>. Đảm bảo bạn đang đăng nhập bằng Google Email <strong className="text-neutral-800">toicungbantamsu@gmail.com</strong>. Đặt tên Sheet là <strong className="font-semibold text-neutral-800">Bắc Hải Books - Quản Lý Đơn & CTV</strong>.</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center font-display shrink-0 text-xs shadow-5xs">2</span>
                    <div>
                      <strong className="text-neutral-800 font-bold block mb-0.5">Bước 2: Mở Trình soạn thảo Apps Script</strong>
                      <p>Tại thanh thực đơn đầu trang Google Sheet, click chọn <strong className="font-semibold text-neutral-800">Tiện ích mở rộng (Extensions)</strong> &gt; chọn mục <strong className="font-semibold text-neutral-800">Apps Script</strong>. Một trang code mới sẽ mở ra, xóa sạch mọi câu chữ mặc định đang có sẵn tại đó.</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center font-display shrink-0 text-xs shadow-5xs">3</span>
                    <div>
                      <strong className="text-neutral-800 font-bold block mb-0.5">Bước 3: Sao chép & Dán mã tệp cấu hình</strong>
                      <p>Nhấn vào nút <strong className="text-emerald-700">Sao Chép Mã Apps Script</strong> ở góc dưới hộp đen của mục này. Quy quay về tab Google Apps Script và dán toàn bộ đoạn mã này vào. Ấn tổ hợp <strong className="font-mono">Ctrl + S</strong> (hoặc nhấn nút Lưu hình cái đĩa) để lưu lại.</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center font-display shrink-0 text-xs shadow-5xs">4</span>
                    <div>
                      <strong className="text-neutral-800 font-bold block mb-0.5">Bước 4: Triển khai Ứng Dụng Web (Triển khai & Cấp quyền)</strong>
                      <p>Ấn vào nút màu xanh nước biển <strong className="font-semibold text-neutral-800">Triển khai (Deploy)</strong> ở góc trên bên phải &gt; chọn <strong className="font-semibold text-neutral-800">Triển khai mới (New deployment)</strong>.</p>
                      <ul className="list-disc pl-5 mt-2 space-y-1 bg-emerald-50/30 p-3 rounded-xl border border-emerald-100/50">
                        <li>Chọn Loại cấu hình (Select type): Ấn nút bánh răng và chọn <strong className="font-extrabold text-neutral-800">Ứng dụng web (Web app)</strong>.</li>
                        <li>Phần mô tả (Description): Điền mô tả tuỳ ý (ví dụ: <code className="font-mono bg-white px-1 py-0.5 border text-[11px] rounded text-neutral-700">bachai_sync_web</code>).</li>
                        <li>Thực thi dưới dạng (Execute as): Chọn tùy chọn mặc định là <strong className="font-semibold text-neutral-800">Tôi (toicungbantamsu@gmail.com)</strong>.</li>
                        <li>Người có quyền truy cập (Who has access): RẤT QUAN TRỌNG, bạn hãy sửa lại thành <strong className="font-extrabold text-emerald-800">Bất kỳ ai (Anyone)</strong>.</li>
                        <li>Ấn nút <strong className="font-bold text-neutral-800">Triển khai</strong>.</li>
                        <li>Google sẽ hỏi cấp quyền: Click chọn <strong className="font-bold text-indigo-700">Ủy quyền truy cập (Authorize Access)</strong> &gt; Đăng nhập Email của bạn &gt; Nhấp vào <strong className="font-bold">Advanced (Nâng cao)</strong> ở dưới &gt; Click dòng chữ <strong className="font-bold underline text-neutral-700">Go to Untitled project (Không an toàn)</strong> &gt; Nhấp nút <strong className="font-bold text-indigo-600">Allow (Cho phép)</strong>.</li>
                        <li>Sao chép dòng <strong className="font-bold text-neutral-800">URL Ứng dụng web (Web App URL)</strong> ở bảng thành công và dán vào hộp Cài đặt phía trên của chúng tôi, rồi ấn <strong className="font-bold">Lưu URL Cấu Hình</strong>!</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Code block copy generator */}
              <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl space-y-4 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <h5 className="font-mono text-white text-xs font-bold flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      Mã Lập Trình Google Apps Script (GS) Chuẩn Hóa
                    </h5>
                    <p className="text-[11px] text-neutral-400">Được tối ưu riêng biệt cho hạch toán Đơn hàng và Cộng tác viên Bắc Hải Books.</p>
                  </div>

                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(getAppsScriptTemplateCode('toicungbantamsu@gmail.com'));
                      setCopiedCodeCode(true);
                      setTimeout(() => setCopiedCodeCode(false), 2000);
                    }}
                    className="bg-neutral-800 hover:bg-neutral-700 text-white font-bold py-1.5 px-3 rounded-lg text-[11px] flex items-center gap-1 cursor-pointer transition-all self-start sm:self-center"
                  >
                    {copiedCodeCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Đã Sao Chép!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-neutral-300" />
                        Sao Chép Mã Apps Script
                      </>
                    )}
                  </button>
                </div>

                <div className="relative">
                  <pre className="text-[10px] font-mono text-neutral-200 bg-neutral-950/80 p-4 rounded-xl max-h-[300px] overflow-y-auto selection:bg-emerald-750 border border-neutral-850 scrollbar-thin">
                    <code>{getAppsScriptTemplateCode('toicungbantamsu@gmail.com')}</code>
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
