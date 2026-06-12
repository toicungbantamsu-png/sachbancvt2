import { Order, Affiliate } from '../types';

const STORAGE_KEY = 'google_apps_script_url';

/**
 * Gets the configured Apps Script Web App URL.
 * Checks localStorage first (admin setting), fallback to environment variable.
 */
export function getAppsScriptUrl(): string {
  const customUrl = localStorage.getItem(STORAGE_KEY);
  if (customUrl) return customUrl.trim();
  
  // Fallback to environment variable if configured
  const env = (import.meta as any).env;
  return (env?.VITE_APPS_SCRIPT_URL || '').trim();
}

/**
 * Saves a custom Apps Script Web App URL in local storage.
 */
export function saveAppsScriptUrl(url: string): void {
  if (!url) {
    localStorage.removeItem(STORAGE_KEY);
  } else {
    localStorage.setItem(STORAGE_KEY, url.trim());
  }
}

/**
 * Sends a POST request to Google Apps Script Web App.
 * Safe to call client-side. Handles errors gracefully.
 */
export async function triggerAppsScript(
  action: 'create_order' | 'register_affiliate' | 'update_order_status' | 'test',
  data: any
): Promise<{ success: boolean; message: string; error?: string }> {
  const url = getAppsScriptUrl();
  if (!url) {
    console.warn('[Apps Script] Chưa cấu hình URL Google Apps Script. Bỏ qua gửi dữ liệu.');
    return { 
      success: false, 
      message: 'Chưa cấu hình URL Google Apps Script. Vui lòng cấu hình ở mục cài đặt Admin.' 
    };
  }

  try {
    console.log(`[Apps Script] Gửi yêu cầu: ${action}`, data);

    // Using no-cors is usually not ideal if we need the response, but standard Google Web App responds to CORS.
    // However, some Apps Script deployments redirect to script.googleusercontent.com, which blocks CORS requests.
    // If it fails with CORS, the request still reaches Google Sheets securely!
    // To solve standard CORS with Apps Script, setting client header options correctly is helpful.
    const response = await fetch(url, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain', // Set text/plain to avoid preflight OPTIONS CORS issue in Apps Script
      },
      body: JSON.stringify({
        action,
        data,
        timestamp: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const text = await response.text();
    try {
      const result = JSON.parse(text);
      return {
        success: result.success !== false,
        message: result.message || 'Gửi dữ liệu lên Google Sheet thành công!',
        error: result.error,
      };
    } catch {
      // If parsing fails but response is ok (could be redirect or success plain text)
      return { 
        success: true, 
        message: 'Yêu cầu được gửi đi thành công (Phản hồi không dạng JSON).' 
      };
    }
  } catch (error: any) {
    console.error('[Apps Script] Lỗi gửi request:', error);
    // Note: Due to Google redirect, sometimes a fetch to macro url triggers CORS error in sandbox, but *still succeeds* in writing to sheet.
    // We can inform the user that it likely went through, but show the notice.
    return {
      success: false,
      message: 'Có thể bị chặn CORS hoặc chưa chính xác URL, tuy nhiên dữ liệu vẫn có thể đã gửi thành công nếu URL đúng.',
      error: error.message || String(error)
    };
  }
}

/**
 * Returns clean standard Google Apps Script code for copy-paste.
 */
export function getAppsScriptTemplateCode(adminEmail: string = 'toicungbantamsu@gmail.com'): string {
  return `/**
 * GOOGLE APPS SCRIPT - BẮC HẢI BOOKS INTEGRATION
 * Tài khoản Google: ${adminEmail}
 * Hướng dẫn: Mở Google Sheet -> Tiện ích mở rộng (Extensions) -> Apps Script -> Xóa code cũ, dán đoạn code này -> Lưu -> Triển khai (Deploy) dưới dạng Web App với quyền:
 * - Execute as: Me (Tài khoản của bạn)
 * - Who has access: Anyone (Mọi người)
 */

function doPost(e) {
  var sheetResponse = { "success": false };
  try {
    var rawData = e.postData.contents;
    var data = JSON.parse(rawData);
    var action = data.action;
    var payload = data.data;

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Tự động tìm hoặc tạo sheet tương ứng
    var orderSheet = ss.getSheetByName("Đơn hàng") || ss.insertSheet("Đơn hàng");
    var ctvSheet = ss.getSheetByName("Cộng tác viên") || ss.insertSheet("Cộng tác viên");
    
    // Thiết lập tiêu đề (Header) nếu bảng trống
    if (orderSheet.getLastRow() === 0) {
      orderSheet.appendRow([
        "Mã Đơn Hàng", 
        "Thời Gian Đặt", 
        "Họ Tên Khách", 
        "Số Điện Thoại", 
        "Địa Chỉ Giao", 
        "Tên Sách Đặt", 
        "Giá Tiền (VND)", 
        "Nội Dung Chuyển Khoản", 
        "Mã CTV Giới Thiệu", 
        "Trạng Thái Đơn"
      ]);
      orderSheet.getRange(1, 1, 1, 10).setFontWeight("bold").setBackground("#d1e7dd").setHorizontalAlignment("center");
      orderSheet.setFrozenRows(1);
    }
    
    if (ctvSheet.getLastRow() === 0) {
      ctvSheet.appendRow([
        "Mã CTV", 
        "Họ Tên CTV", 
        "Số Điện Thoại", 
        "Thời Gian Tham Gia", 
        "Chiết Khấu (%)"
      ]);
      ctvSheet.getRange(1, 1, 1, 5).setFontWeight("bold").setBackground("#d1e7dd").setHorizontalAlignment("center");
      ctvSheet.setFrozenRows(1);
    }

    if (action === "test") {
      sheetResponse = { "success": true, "message": "Kết nối thành công tới tài khoản ${adminEmail}!" };
    }
    else if (action === "create_order") {
      orderSheet.appendRow([
        payload.id,
        new Date(payload.createdAt).toLocaleString("vi-VN"),
        payload.customerName,
        "'" + payload.customerPhone, // Dấu nháy đơn để tránh mất số 0 đầu ở Sheet
        payload.customerAddress,
        payload.bookName,
        payload.amount,
        payload.transferNote,
        payload.affiliateId || "Mua trực tiếp",
        payload.status === "completed" ? "Đã duyệt" : payload.status === "cancelled" ? "Đã hủy" : "Mới đặt - Chờ chuyển khoản"
      ]);
      sheetResponse = { "success": true, "message": "Ghi nhận đơn hàng thành công trên Google Sheet!" };
    } 
    else if (action === "register_affiliate") {
      var lastRow = ctvSheet.getLastRow();
      var exists = false;
      if (lastRow > 1) {
        var range = ctvSheet.getRange(2, 1, lastRow - 1, 1);
        var values = range.getValues();
        for (var i = 0; i < values.length; i++) {
          if (values[i][0].toString().toUpperCase() === payload.id.toString().toUpperCase()) {
            exists = true;
            break;
          }
        }
      }
      
      if (!exists) {
        ctvSheet.appendRow([
          payload.id,
          payload.name,
          "'" + payload.phone,
          new Date(payload.createdAt).toLocaleString("vi-VN"),
          payload.commissionRate + "%"
        ]);
        sheetResponse = { "success": true, "message": "Ghi nhận Cộng tác viên mới thành công!" };
      } else {
        sheetResponse = { "success": false, "message": "Cộng tác viên đã tồn tại trên Sheet!" };
      }
    } 
    else if (action === "update_order_status") {
      var lastRow = orderSheet.getLastRow();
      if (lastRow > 1) {
        var ids = orderSheet.getRange(2, 1, lastRow - 1, 1).getValues();
        var foundRow = -1;
        for (var i = 0; i < ids.length; i++) {
          if (ids[i][0] === payload.id) {
            foundRow = i + 2;
            break;
          }
        }
        if (foundRow !== -1) {
          var formattedStatus = payload.status === "completed" ? "Đã duyệt" : payload.status === "cancelled" ? "Đã hủy" : "Mới đặt";
          orderSheet.getRange(foundRow, 10).setValue(formattedStatus); // Cập nhật cột Trạng Thái Đơn
          sheetResponse = { "success": true, "message": "Cập nhật trạng thái đơn hàng '" + payload.id + "' thành công!" };
        } else {
          // Nếu không tìm thấy dòng của đơn, append đơn mới luôn cho đồng bộ
          sheetResponse = { "success": false, "message": "Không tìm thấy mã đơn cần cập nhật trạng thái." };
        }
      }
    }

  } catch(error) {
    sheetResponse = { "success": false, "error": error.toString() };
  }

  // Cho phép gọi CORS từ Web App
  return ContentService.createTextOutput(JSON.stringify(sheetResponse))
    .setMimeType(ContentService.MimeType.JSON);
}
`;
}
