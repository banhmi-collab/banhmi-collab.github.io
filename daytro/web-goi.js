// Chỉ giới thiệu gói trên web; không thay nguồn hay cầu nối app.
(function(){
  'use strict';
  if(window.ReactNativeWebView || !window.DayTroWeb?.moGoi)return;
  const giaGoiHienThi=id=>window.DayTroWeb.GIA[id].toLocaleString('vi-VN')+'đ';
  // #94: chưa có Bản đầy đủ thì thẻ gói ghi rõ phải mua kèm và tổng tiền thật (cộng từ GIA, không đổi giá);
  // 2 dòng này thay cho "Gói trang trí"/tên gói/giá lẻ để thẻ không cao hơn, vùng phòng giữ nguyên (tên gói vẫn ở aria-label và bảng gói).
  const chuaDayDu=()=>!window.DayTroWeb.uiMua?.dayDu?.();
  const tongDayDu=id=>(window.DayTroWeb.GIA.web_day_du+window.DayTroWeb.GIA[id]).toLocaleString('vi-VN')+'đ';
  const canDayDu=id=>chuaDayDu()?'cần bản đầy đủ · tổng '+tongDayDu(id):'';
  const mauGoi = () => window.DayTroWeb.GOI_TRANG_TRI.filter(g=>!g.mon||DO[g.mon]).map(g=>({goi:g.id,nhan:g.nhan,ten:g.tenMon||(g.meo?'Mèo cưng':DO[g.mon]?.ten)||g.nhan,ve:()=>g.treo?TREO.find(t=>t.goi===g.id).ve():g.meo?veMeo(false):DO[g.mon].ve()}));
  window.DayTroWeb.hinhGoiTrangTri=goi=>{const d=mauGoi().find(d=>d.goi===goi);return d?`<svg class="tem-goi" viewBox="-150 -290 300 350" aria-hidden="true">${d.ve()}</svg>`:'';};
  function monGoiKhoa() {
  // #74: gói tầng lầu chỉ mời khi đã đủ 6 phòng (trước đó chưa dùng được).
  const ds = mauGoi().filter(d => !coGoi(d.goi) && (window.DayTroWeb.conBan?.(d.goi) ?? true) && (d.goi !== 'tang_lau' || !!st.phong[5]?.mo));
  const dau = ds.length ? st.thang % ds.length : 0;
  const xoay = [...ds.slice(dau), ...ds.slice(0,dau)];
  const mua=window.MuaLeWeb?.muaLe();
  const uuTien=mua?.goi||(ganTet()?'goi_tet':null);
  if (uuTien) xoay.sort((a,b) => Number(b.goi === uuTien) - Number(a.goi === uuTien));
  return xoay.slice(0,2);
}

  const css=document.createElement('style');
  css.textContent="  .goi-khoa {position:relative;border-style:dashed;cursor:pointer}\n  .goi-khoa .do-khoa {opacity:.4}\n  .goi-khoa .nhan-khoa {position:absolute;top:4px;right:4px;z-index:1}\n  .goi-khoa .nhan-khoa svg {width:20px;height:20px}\n  .goi-khoa .gia span {display:block}\n  .goi-khoa .gia {font-size:12px;line-height:1.2;white-space:normal;overflow-wrap:anywhere}\n  .goi-khoa .gia .tong {white-space:nowrap;font-weight:700}\n  /* Màn thấp: nhường chỗ hình cho nhãn gói, giữ nguyên chiều cao vùng chơi. */\n  @media(max-height:799px) and (orientation:portrait){\n    .goi-khoa .do-khoa {height:61px}\n  }\n  @media(max-height:799px) and (orientation:portrait) and (max-width:360px){\n    .goi-khoa .do-khoa {height:24px}\n  }\n";
  document.head.append(css);
  const veCu=veTiem;
  veTiem=function(...a){
    const kq=veCu(...a);
    document.getElementById('ke').insertAdjacentHTML('beforeend',monGoiKhoa().map(d => `<div class="the goi-khoa" data-goi-khoa="${d.goi}" tabindex="0" role="button" aria-label="${d.ten} · mở khóa ${GOI_INFO[d.goi].ten.trim()} · ${giaGoiHienThi(d.goi)}${canDayDu(d.goi)?' · '+canDayDu(d.goi):''}">`
    + `<span class="nhan-khoa" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`
    + `<svg class="do-khoa" viewBox="-150 -290 300 350" aria-hidden="true">${d.ve()}</svg><div class="ten">${d.ten}</div><div class="gia">${canDayDu(d.goi)?`<span class="can-day-du">tiền thật · cần bản đầy đủ</span><span class="tong">tổng ${tongDayDu(d.goi)}</span>`:`<span>Gói trang trí</span><span>${d.nhan} · tiền thật</span><span>${giaGoiHienThi(d.goi)}</span>`}</div></div>`).join(''));

    document.querySelectorAll('#ke .do-khoa').forEach(v=>{
      const b=v.getBBox(),canh=Math.max(b.width,b.height)+24;
      v.setAttribute('viewBox', [b.x+b.width/2-canh/2,b.y+b.height/2-canh/2,canh,canh].map(f).join(' '));
    });
    return kq;
  };
  // Chặn riêng thao tác kéo của thẻ khóa trước listener nguồn dùng chung.
  document.getElementById('ke').addEventListener('pointerdown',e=>{
    if(e.target.closest('[data-goi-khoa]'))e.stopImmediatePropagation();
  },true);
  function bamMonKhoa(e) {
  const the = e.target.closest('[data-goi-khoa]');
  if (!the || st.dem || document.querySelector('.phu.hien,.web-bang')) return;
  if (e.type === 'keydown' && !['Enter',' '].includes(e.key)) return;
  e.preventDefault();
  try { window.warmJarThongKe?.('goi_xem_khoa', { goi:the.dataset.goiKhoa }); } catch { /* Đo lỗi vẫn mua được. */ }
  window.DayTroWeb.moGoi(the.dataset.goiKhoa);
}
$('#ke').addEventListener('click', bamMonKhoa);
$('#ke').addEventListener('keydown', bamMonKhoa);

  veTiem();
  window.DayTroWeb.goiKhoaSanSang=true;
})();
