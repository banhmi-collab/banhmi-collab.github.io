// #89 chỉ web: đo quay lại theo TUỔI VÁN (số ngày kể từ ngày bắt đầu ván), không theo cookie trình duyệt.
// Ngày bắt đầu nằm trong ván (st.webNgayDau) nên đi theo ván khi mang sang Chrome/PWA.
// Mỗi ván gửi tối đa 1 sự kiện web_mo_van mỗi ngày (giờ Việt Nam). Không gửi dữ liệu cá nhân, không đổi tiền/RNG.
(() => {
  'use strict';
  const NGAY = 86400000;
  const ngayVN = (t = Date.now()) => new Date(t + 7 * 3600000).toISOString().slice(0, 10);
  const hopLe = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d + 'T00:00:00Z'));
  const soNgay = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / NGAY);
  // Thứ Hai của tuần bắt đầu ván: dùng làm nhóm thuần tập theo tuần.
  const dauTuan = d => { const t = Date.parse(d + 'T00:00:00Z'); return new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * NGAY).toISOString().slice(0, 10); };

  // Trả {doi, gui}: doi = ván vừa được ghi thêm (cần lưu), gui = tham số sự kiện hoặc null.
  // cu = dấu hiệu ván có từ trước khi có #89 (không biết ngày bắt đầu thật).
  function tinh(van, luc = Date.now(), cu = false) {
    if (!van || typeof van !== 'object') return { doi: false, gui: null };
    const hom = ngayVN(luc);
    let doi = false;
    if (!hopLe(van.webNgayDau) && van.webNgayDau !== 'khong_ro') {
      van.webNgayDau = (cu || (van.thang || 0) > 0) ? 'khong_ro' : hom;
      doi = true;
    }
    if (!hopLe(van.webNgayDau) || van.webNgayGui === hom) return { doi, gui: null };
    const n = soNgay(van.webNgayDau, hom);
    if (n < 0) return { doi, gui: null }; // đồng hồ máy bị lùi: không gửi số sai.
    van.webNgayGui = hom;
    return { doi: true, gui: { ngay_van: Math.min(n, 90), tuan_van: dauTuan(van.webNgayDau) } };
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { ngayVN, soNgay, dauTuan, tinh }; return; }
  if (window.ReactNativeWebView) return;

  // Người chơi cũ: đã nhận quà ngày từ hôm trước (cùng dấu hiệu "người cũ" của #77).
  const laNguoiCu = () => { try { const q = JSON.parse(localStorage.getItem('day-tro-ngay')) || {}; return !!q.ngay && q.ngay !== new Date().toDateString(); } catch { return false; } };
  function kiem() {
    try {
      if (typeof st === 'undefined' || !st || typeof daVaoGame === 'undefined' || !daVaoGame) return;
      const r = tinh(st, Date.now(), !st.webNgayDau && laNguoiCu());
      if (r.doi) luu(true);
      if (r.gui) window.warmJarThongKe?.('web_mo_van', r.gui);
    } catch { /* đo hỏng không được làm hỏng game */ }
  }
  window.TuoiVanWeb = { ngayVN, soNgay, dauTuan, tinh, kiem };
  // Kiểm thưa: đủ bắt lần vào game đầu tiên và lúc qua nửa đêm khi tab vẫn mở.
  setInterval(kiem, 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kiem(); });
})();
