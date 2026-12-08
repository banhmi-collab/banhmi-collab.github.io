// #92 (chỉ web): người mới chắc chắn gặp 1 lựa chọn "tiền hay tình" sớm.
// Trước đây "khách khó đỡ" chỉ ra lúc sang tháng, 40% có sự kiện, rồi bốc 1 trong ~16 loại (~2,5%/tháng),
// nên phần lớn người mới chưa gặp lần nào đã bỏ đi.
// Giờ: lần sang tháng đầu tiên (tối đa 3 tháng) sau khi có khách thuê, thay sự kiện ngẫu nhiên tháng đó
// bằng "khách xin khất tiền trọ". Thay thế, không cộng thêm bảng. Tháng lễ (lớp web-sua-76) vẫn được ưu tiên.
// GA: su_kien ma=khatTienDau để tách với lần gặp ngẫu nhiên (ma=khatTien).
(() => {
  'use strict';
  if (window.ReactNativeWebView) return;
  if (typeof suKienThang !== 'function' || typeof khoDo !== 'function' || typeof KHO_DO === 'undefined') return;

  const le = () => thangSo(st.thang) === 9 || thangSo(st.thang) === 12 || laTet() || cauHinh('su_kien_mua', '') === 'noel';
  const canGap = () => !!st && !st.khoDau && st.thangThueDau != null && st.thang - st.thangThueDau >= 1
    && st.thang - st.thangThueDau <= 3 && st.skThang !== st.thang && !le() && dangO().length > 0;

  // Gặp khách khó đỡ ngẫu nhiên rồi thì thôi, không ép thêm.
  const khoDoCu = khoDo;
  khoDo = function(...a) { if (st) st.khoDau = true; return khoDoCu.apply(this, a); };

  function khatDau() {
    const ds = st.phong.map((p, i) => p.khach?.o ? i : -1).filter(i => i >= 0);
    if (!ds.length) { tiepHang(); return; }
    chuyenPhong(bat(ds), true);
    const mau = KHO_DO.find(f => f({ ten: '', tien: 0 }).ma === 'khatTien');
    const h = mau ? mau(st.khach) : bat(KHO_DO)(st.khach);
    st.khoDau = true; st.skTruoc = 'khachKho'; luu();
    // 8/12: icon 'tien' (không phải 'thu'): lớp web-it-bang hoãn bảng icon thư tới khi người chơi ngồi yên
    // 60 giây, nên người mới chơi liền tay hết lượt ngày trước khi kịp thấy bảng này.
    taiHoa({ ...h, icon: 'tien', ma: h.ma === 'khatTien' ? 'khatTienDau' : h.ma });
    hoaDangMa = 'khachKho';
  }

  const skCu = suKienThang;
  suKienThang = function(...a) {
    if (!canGap()) return skCu.apply(this, a);
    const thang = st.thang;
    st.skThang = thang; luu();
    xepHang(() => {
      if (st.dem || st.thang !== thang || !dangO().length) { tiepHang(); return; }
      khatDau();
    });
  };
})();
