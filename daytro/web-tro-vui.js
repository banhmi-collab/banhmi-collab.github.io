// #84 chỉ web: nút "🎮 Trò vui" ở hàng nút tròn trên cùng (cạnh Cửa hàng/Sổ/Thư/Cài đặt).
// Khung chung: nút, bảng chọn trò, đếm 3 lượt có thưởng mỗi ngày (giờ máy), 1 bong bóng nhắc mỗi lần mở game
// (cờ chung window.WJBongBong với #83). Hai trò: web-duoi-gian.js, web-xep-xe.js tự đăng ký vào đây.
// Không đổi RNG của game (không dùng Math.random), không ghi vào ván: trạng thái riêng ở localStorage 'day-tro-84'.
(() => {
  'use strict';
  if(window.ReactNativeWebView)return;
  if(typeof doiTien!=='function')return;

  // ── Mọi con số thưởng của Trò vui (nghìn đồng), chỉnh ở đây ─────────────
  // Trần 1 ngày thật: 3 lượt; xếp xe chỉ thưởng 1 lần/ngày → tối đa xeXong + 2 × gianMoiCon × gianToiDaCon = 100k.
  const TIEN=Object.freeze({
    gianMoiCon:3,      // mỗi chú gián đuổi được
    gianToiDaCon:10,   // tính thưởng tối đa 10 con/lượt
    xeXong:40,         // xong màn xếp xe hôm nay
    luotToiDa:3        // trần số lượt có thưởng/ngày (cấu hình chỉ được hạ, không tăng)
  });

  const KHOA='day-tro-84';
  const gio=()=>Date.now();
  const ngayKhoa=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const bam=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}return h;};
  const docTv=()=>{try{const v=JSON.parse(localStorage.getItem(KHOA));return v&&typeof v==='object'?v:{};}catch{return {};}};
  const luuTv=v=>{try{localStorage.setItem(KHOA,JSON.stringify(v));return true;}catch{return false;}};
  // Ngày của lần lưu ván cuối TRƯỚC khi mở trang này (ván cũ, hoặc ván mang từ app/trình duyệt khác: khoá này đi theo ván).
  let vangNgay=null;try{const t=Number(localStorage.getItem('day-tro-vang'));if(t>0)vangNgay=ngayKhoa(new Date(t));}catch{}
  function ghi(ten,p={}){
    try{
      if(location.hostname==='banhmi-collab.github.io'){
        if(window['ga-disable-G-8TG4SYPDPV'])return;
        window.gtag?.('event',ten,{send_to:'G-8TG4SYPDPV',nen_tang:'web',game:'daytro',...p});
      }else(window.__troVuiSk??=[]).push([ten,p]);
    }catch{ /* Thống kê lỗi vẫn chơi được. */ }
  }
  const coSt=()=>typeof st!=='undefined'&&!!st&&Array.isArray(st.phong);
  const daVao=()=>coSt()&&typeof daVaoGame!=='undefined'&&daVaoGame&&(typeof hdXong==='undefined'||hdXong);
  const thang=()=>coSt()&&Number.isInteger(st.thang)?st.thang:0;
  const el=(tag,lop,chu)=>{const n=document.createElement(tag);if(lop)n.className=lop;if(chu!=null)n.textContent=chu;return n;};
  const nut=(chu,fn,lop='tv-nut')=>{const b=el('button',lop,chu);b.type='button';b.onclick=fn;return b;};

  // Cờ: cau-hinh-web.json → "troVui84":{"bat":true,"xepXe":true,"duoiGian":true,"luotThuong":3}. Chưa đọc được = tắt hết.
  let co=null;
  const bat=k=>!!co&&co.bat===true&&(!k||co[k]===true);
  function datCo(c){co=c&&typeof c==='object'&&window.Ab8384?.thay!==false?{...c}:{};   // #8384: nhóm khong = tắt hết
    try{capNut();if(!bat())dongBang();else veLai();}catch{}}
  try{fetch('cau-hinh-web.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(c=>datCo(c?.troVui84),()=>datCo({}));}catch{datCo({});}
  const soLuot=()=>{const n=Number(co?.luotThuong);return Number.isInteger(n)?Math.max(0,Math.min(TIEN.luotToiDa,n)):TIEN.luotToiDa;};

  // ── Ngày chơi thứ 2 ─────────────────────────────────────────────────────
  // Ngày đầu = ngày đầu tiên thấy người chơi xong hướng dẫn (hoặc ngày lưu ván cũ nếu sớm hơn hôm nay). Đã mở thì giữ.
  function ngay2(){
    if(!daVao())return false;
    const v=docTv();if(v.mo2)return true;
    const t=ngayKhoa();
    if(!v.ngayDau){v.ngayDau=vangNgay&&vangNgay<t?vangNgay:t;luuTv(v);}
    if(t>v.ngayDau){v.mo2=true;luuTv(v);return true;}
    return false;
  }
  // ── Lượt có thưởng: 3/ngày theo giờ máy ─────────────────────────────────
  // Giờ lùi về trước ngày đã dùng lượt: 0 lượt (không tạo thêm). Giờ tiến xa: vẫn chỉ 3 (không cộng dồn).
  function con(){
    const v=docTv(),l=v.luot||{},t=ngayKhoa(),L=soLuot();
    if(l.ngay&&t<l.ngay)return 0;
    return l.ngay===t?Math.max(0,L-(l.dung||0)):L;
  }
  function dungLuot(){
    if(con()<=0)return false;
    const v=docTv(),t=ngayKhoa(),l=v.luot||{};
    v.luot={ngay:t,dung:(l.ngay===t?(l.dung||0):0)+1};
    return luuTv(v);
  }
  // Trả thưởng (nếu còn lượt) và trừ 1 lượt. Trả về số tiền đã cộng (0 nếu hết lượt).
  function thuong(k,chu){
    k=Math.max(0,Math.round(k)||0);
    if(!k||!dungLuot())return 0;
    try{doiTien(k,'+'+dong(k)+' '+chu);}catch{}
    return k;
  }
  // Khách đang ở phòng đang xem: vui ra mặt vài giây (chỉ hình, không đổi tiền/uy tín).
  function khachVui(){
    try{
      const p=coSt()&&st.phong[st.o];if(!p?.khach?.o)return '';
      vuiDenLuc=gio()+4000;window.veLai?.();
      return p.khach.ten||'';
    }catch{return '';}
  }

  // ── Bảng ────────────────────────────────────────────────────────────────
  const tro=[];   // {ma, co, ten, icon, mo(), khoa(), tom(), batDau(noi), dung()}
  let dang=null;
  function dangKy(t){tro.push(t);tro.sort((a,b)=>a.thuTu-b.thuTu);capNut();}
  const dangBat=()=>tro.filter(t=>bat(t.co));
  const coTroMo=()=>daVao()&&ngay2()&&dangBat().some(t=>t.mo());

  const css=el('style');
  css.textContent=`#nutTroVui[hidden]{display:none!important}
@media (max-width:420px){.phai .hang-nut.tv-chat{gap:2px}.phai .hang-nut.tv-chat .nut-tron{width:40px;min-width:40px}}#nutTroVui{font-size:18px;line-height:1;padding:0}
#troVui{position:fixed;inset:0;z-index:100000;background:#281e14b8;display:flex;align-items:center;justify-content:center;padding:12px;font:14px/1.45 'Be Vietnam Pro',sans-serif;color:#3b2f25;overflow:hidden}
#troVui .tv-hop{width:100%;max-width:380px;max-height:calc(100dvh - 24px);overflow:auto;background:#fff8ee;border-radius:18px;padding:10px 12px 8px;box-sizing:border-box}
#troVui h2{font:700 19px 'Mali',sans-serif;margin:0;text-align:center}
#troVui .tv-moi{display:block;text-align:center;font-size:11px;color:#8a6a4a;margin:0 0 6px}
#troVui .tv-luot{margin:4px 0 8px;padding:6px 10px;background:#fffdf6;border:1.5px dashed #bc8c45;border-radius:10px;font-size:13px;text-align:center}
#troVui .tv-the{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 8px;padding:10px;border:2px solid #6b4a32;border-radius:14px;background:#fff;text-align:left;color:#3b2f25;font:inherit;cursor:pointer;box-sizing:border-box}
#troVui .tv-the b{display:block;font:700 15px 'Be Vietnam Pro',sans-serif}#troVui .tv-the small{display:block;font-size:12px;color:#6b5440}
#troVui .tv-the .tv-icon{font-size:30px;flex:none}#troVui .tv-the.khoa{border-style:dashed;opacity:.7}
#troVui .tv-chu{margin:6px 0;font-size:13px;text-align:center;overflow-wrap:anywhere}
#troVui .tv-nut{display:inline-flex;align-items:center;justify-content:center;min-height:44px;margin:4px;padding:6px 12px;border:0;border-radius:12px;background:#6b4a32;color:#fff;font:700 14px 'Be Vietnam Pro',sans-serif;cursor:pointer}
#troVui .tv-nut.tv-nhe{background:#efe0c8;color:#4a2f20}#troVui .tv-nut:disabled{opacity:.45}
#troVui .tv-hang{display:flex;flex-wrap:wrap;justify-content:center}
#troVui .tv-dong{display:block;margin:4px auto 0;min-height:44px;padding:8px 16px;background:none;border:0;color:#7a4a25;text-decoration:underline;font:inherit;cursor:pointer}
@media (prefers-reduced-motion:reduce){#troVui *{animation:none!important;transition:none!important}}`;
  document.head.append(css);

  function mo(ma){
    if(!coTroMo()||(coSt()&&st.dem))return;
    let nen=document.getElementById('troVui');
    if(!nen){
      nen=el('div','web-bang');nen.id='troVui';nen.setAttribute('role','dialog');nen.setAttribute('aria-modal','true');nen.setAttribute('aria-label','Trò vui');
      const h=el('div','tv-hop');h.append(el('h2','','🎮 Trò vui'),el('small','tv-moi','Mới trên web · chơi cho vui, mỗi lượt dưới 30 giây'),el('div','tv-noi'));
      h.append(nut('Đóng',()=>dongBang(),'tv-dong'));nen.append(h);document.body.append(nen);
      // Back điện thoại đóng bảng. Chỉ thêm 1 mục lịch sử nếu trên cùng chưa có.
      try{if(!history.state?.tv84)history.pushState({...(history.state||{}),tv84:1},'');}catch{}
      const v=docTv();if(!v.gioi){v.gioi=1;luuTv(v);}
    }
    dungTro();
    dang=ma&&dangBat().find(t=>t.ma===ma&&t.mo())?ma:null;
    veLai();
  }
  function dungTro(){const t=tro.find(x=>x.ma===dang);try{t?.dung?.();}catch{}}
  function dongBang(){
    dungTro();dang=null;
    document.querySelectorAll('#troVui').forEach(n=>n.remove());
    capNut();
  }
  addEventListener('popstate',()=>{if(document.getElementById('troVui'))dongBang();});
  // Bảng bị lớp khác gỡ (vd Cửa hàng mở bảng .web-bang của nó): dừng trò đang chạy.
  setInterval(()=>{if(dang&&!document.getElementById('troVui')){dungTro();dang=null;}},1000);
  const veMenu=noi=>{
    const n=con(),L=soLuot();
    noi.append(el('p','tv-luot',n>0?`Còn ${n}/${L} lượt có thưởng hôm nay`:`Hôm nay đã dùng hết ${L} lượt có thưởng. Vẫn chơi được cho vui (thưởng 0), mai có lượt mới.`));
    for(const t of dangBat()){
      const b=el('button','tv-the');b.type='button';b.dataset.tro=t.ma;
      const moTro=t.mo();if(!moTro)b.classList.add('khoa');
      const chu=el('span');chu.append(el('b','',t.ten),el('small','',moTro?t.tom():t.khoa()));
      b.append(el('span','tv-icon',t.icon),chu);
      b.onclick=()=>{if(!t.mo()){try{loa(t.khoa());}catch{}return;}dang=t.ma;veLai();};
      noi.append(b);
    }
  };
  function veLai(){
    const nen=document.getElementById('troVui');if(!nen)return;
    const noi=nen.querySelector('.tv-noi');noi.textContent='';
    const t=tro.find(x=>x.ma===dang&&bat(x.co)&&x.mo());
    if(!t){dang=null;veMenu(noi);}
    else{noi.dataset.dang=t.ma;t.batDau(noi);}
    capNut();
  }
  const veTro=()=>{dungTro();dang=null;veLai();};

  // ── Nút ở hàng nút tròn trên cùng (trước Cài đặt) ───────────────────────
  function damBaoNut(){
    let b=document.getElementById('nutTroVui');
    if(b)return b;
    const hang=document.querySelector('.hang-nut');if(!hang)return null;
    b=el('button','nut-tron');b.id='nutTroVui';b.type='button';b.dataset.troVui='1';b.hidden=true;
    b.setAttribute('aria-label','Trò vui: đuổi gián, xếp xe');b.textContent='🎮';
    b.addEventListener('click',e=>{e.stopPropagation();if(!(coSt()&&st.dem))mo();});
    const cd=document.getElementById('nutCD');
    cd&&cd.parentNode===hang?hang.insertBefore(b,cd):hang.append(b);
    try{new MutationObserver(()=>capNut()).observe(hang,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});}catch{}
    return b;
  }
  function capNut(){
    const b=damBaoNut();if(!b)return;
    const an=!bat()||!coTroMo();
    if(b.hidden!==an)b.hidden=an;
    // Hàng nút có từ 6 nút trở lên (thêm nút của #83): thu khoảng cách + nút 40px để không tràn/xuống dòng ở 360px.
    const hang=b.parentNode,chat=!!hang&&[...hang.children].filter(n=>n.classList.contains('nut-tron')&&!n.hidden).length>=6;
    if(hang&&hang.classList.contains('tv-chat')!==chat)hang.classList.toggle('tv-chat',chat);
  }

  // ── Bong bóng: tối đa 1 mỗi lần mở game, chung với #83 (window.WJBongBong) ─
  let daNhac=false,vaoLuc=0;
  function thuNhac(){
    if(daNhac||!bat()||!coTroMo())return;
    if(!vaoLuc){vaoLuc=gio();return;}
    if(gio()-vaoLuc<10000||document.querySelector('.phu.hien,.web-bang,#gocNha,#troVui,#hetLuotNgay,#vongQuay,#coGiMoi'))return;
    daNhac=true;
    if(window.WJBongBong)return;
    const v=docTv(),t=ngayKhoa();
    let chu='';
    if(!v.gioi&&!v.nhacGioi){v.nhacGioi=1;chu='🎮 Mới trên web: nút Trò vui có đuổi gián, xếp xe. Rảnh thì ghé chơi nha';}
    else if(v.nhac!==t&&con()===soLuot()&&!(v.nhac&&t<v.nhac)){v.nhac=t;chu='🎮 Hôm nay có '+soLuot()+' lượt Trò vui, rảnh thì ghé nha';}
    if(!chu)return;
    luuTv(v);window.WJBongBong='84';try{loa(chu,3200);}catch{}
  }
  setInterval(()=>{try{capNut();thuNhac();}catch{}},5000);
  // Bài kiểm: coi như vừa mở game lại.
  const datLaiPhien=()=>{if(window.WJBongBong==='84')window.WJBongBong=undefined;daNhac=false;vaoLuc=0;};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',capNut,{once:true});else capNut();

  window.TroVuiWeb={TIEN,KHOA,bat,datCo,dangKy,mo,dong:dongBang,veLai,veTro,capNut,con,dungLuot,thuong,khachVui,ngay2,soLuot,
    ngayKhoa,bam,docTv,luuTv,ghi,daVao,thang,gio,el,nut,datLaiPhien,dang:()=>dang,
    datVangNgay:k=>{vangNgay=k;}};   // datVangNgay: chỉ bài kiểm (giả ván cũ đã lưu từ hôm trước)
})();
