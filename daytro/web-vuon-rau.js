// #83 chỉ web: nút "Hoạt động" — 4 hoạt động nhỏ chạy theo giờ thật (vườn rau, bể cá, phơi đồ, đầu hẻm).
// File này dựng khung chung (nút "Hoạt động", bảng, lưu, đo, 1 bong bóng nhắc mỗi lần mở game) + phần A Vườn rau.
// Cozy: bỏ lỡ không mất gì. Không đổi lượt ngày, lời hẹn, A/B hay RNG của game (không dùng Math.random).
// Mỗi phần lưu riêng localStorage 'day-tro-83-*' (bọc try/catch), không ghi vào ván.
(() => {
  'use strict';
  if(window.ReactNativeWebView)return;
  if(typeof veDay!=='function')return;

  // ── Mọi con số tiền của 4 hoạt động (nghìn đồng), chỉnh ở đây ────────────
  // Trần mỗi ngày thật: mỗi chậu 1 lượt hái có tiền (bán hoặc ra sạp) + 2 mẻ phơi có tip.
  const TIEN=Object.freeze({
    rau:Object.freeze({muong:6,ca:12,ot:16}),   // bán tại vườn
    heSoSap:1.5,       // Sạp rau đầu hẻm mua giá hơn 50%
    chau3:300,         // mua sớm chậu 3
    haiCoTienMoiChau:1,// lượt hái có tiền mỗi chậu mỗi ngày (quá thì vẫn hái để tặng khách)
    phoiTip:15,        // tip mỗi mẻ phơi
    phoiCoTip:2,       // số mẻ có tip mỗi ngày (mẻ thêm chỉ được lời cảm ơn)
    caThuong:0         // bể cá chỉ thưởng món trang trí, không tiền
  });

  // ── Khung chung ─────────────────────────────────────────────────────────
  const gio=()=>Date.now();
  const ngayKhoa=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const homQua=(d=new Date())=>ngayKhoa(new Date(d.getFullYear(),d.getMonth(),d.getDate()-1));
  const soNgay=k=>{const [y,m,d]=String(k).split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/86400000);};
  // Băm chuỗi (FNV-1a) cho những lựa chọn "thỉnh thoảng": cố định theo ngày, không đụng Math.random của game.
  const bam=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}return h;};
  const doc=k=>{try{const v=JSON.parse(localStorage.getItem('day-tro-83-'+k));return v&&typeof v==='object'?v:{};}catch{return {};}};
  const luu=(k,v)=>{try{localStorage.setItem('day-tro-83-'+k,JSON.stringify(v));return true;}catch{return false;}};
  function ghi(ten,p={}){
    try{
      if(location.hostname==='banhmi-collab.github.io'){
        if(window['ga-disable-G-8TG4SYPDPV'])return;
        window.gtag?.('event',ten,{send_to:'G-8TG4SYPDPV',nen_tang:'web',game:'daytro',...p});
      }else(window.__cozySk??=[]).push([ten,p]);
    }catch{ /* Thống kê lỗi vẫn chơi được. */ }
  }
  const coSt=()=>typeof st!=='undefined'&&!!st&&Array.isArray(st.phong);
  const daVao=()=>coSt()&&typeof daVaoGame!=='undefined'&&daVaoGame&&(typeof hdXong==='undefined'||hdXong);
  const thang=()=>coSt()&&Number.isInteger(st.thang)?st.thang:0;
  const gioPhut=t=>{const d=new Date(t);return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');};
  const el=(tag,lop,chu)=>{const n=document.createElement(tag);if(lop)n.className=lop;if(chu!=null)n.textContent=chu;return n;};
  const nut=(chu,fn,lop='g83-nut')=>{const b=el('button',lop,chu);b.type='button';b.onclick=fn;return b;};
  // Khách đang ở (ưu tiên phòng đang xem): người nhận quà rau / nhờ phơi đồ.
  function khachO(chon=0){
    if(!coSt())return null;
    const ds=st.phong.map((p,i)=>({p,i})).filter(x=>x.p.mo&&x.p.khach?.o);
    if(!ds.length)return null;
    return ds.find(x=>x.i===st.o)&&chon===0?ds.find(x=>x.i===st.o):ds[chon%ds.length];
  }
  // Khách vui: bớt 1 nấc bực (như diuKhach của game) + mặt cười nếu đang ở phòng đó. Không đổi tiền, không đổi uy tín.
  function lamVui(x){
    if(!x)return;
    if(x.p.khach.buc)x.p.khach.buc--;
    if(x.i===st.o)try{vuiDenLuc=gio()+4000;}catch{}
    luuVan();try{window.veLai?.();}catch{}
  }
  // Lưu ván bằng hàm luu() của game (tên luu trong file này là kho riêng của #83).
  const luuVan=()=>{try{window.luu?.();}catch{}};

  // Bật/tắt từng hoạt động: cau-hinh-web.json → "cozy83":{"rau":true,"ca":true,"phoi":true,"hem":true}.
  // Chưa đọc được cấu hình (mất mạng, lỗi) = tắt hết: không hiện gì, không ảnh hưởng ván.
  let co=null;
  const bat=k=>!!co&&co[k]===true;
  function datCo(c){co=c&&typeof c==='object'&&window.Ab8384?.thay!==false?{...c}:{};try{capNut();veLai();}catch{}}   // #8384: nhóm khong = tắt hết
  try{fetch('cau-hinh-web.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(c=>datCo(c?.cozy83),()=>datCo({}));}catch{datCo({});}
  const phan=[];   // {ma, co, ten, gioi, mo(), khoa(), ve(noi), san(), nhac(), ngayMai()}
  const THU_TU=['vuon','ca','phoi','hem'];
  let dang=null;
  function dangKy(p){phan.push(p);phan.sort((a,b)=>THU_TU.indexOf(a.ma)-THU_TU.indexOf(b.ma));capNut();}
  const dangBat=()=>phan.filter(p=>bat(p.co));
  const hien=()=>dangBat().filter(p=>p.mo()||p.khoa());

  const css=el('style');
  css.textContent=`#gocNha{position:fixed;inset:0;z-index:100000;background:#281e14b8;display:flex;align-items:center;justify-content:center;padding:12px;font:14px/1.45 'Be Vietnam Pro',sans-serif;color:#3b2f25}
#gocNha .g83-hop{width:100%;max-width:380px;max-height:calc(100dvh - 24px);overflow:auto;background:#fff8ee;border-radius:18px;padding:12px 14px 10px;box-sizing:border-box}
#gocNha h2{font:700 20px 'Mali',sans-serif;margin:0 0 6px;text-align:center}
#gocNha .g83-tabs{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:0 0 8px}
#gocNha .g83-tab{flex:none;min-height:36px;padding:4px 9px;border:2px solid #6b4a32;border-radius:999px;background:#fff8ee;color:#3b2f25;font:700 13px 'Be Vietnam Pro',sans-serif;position:relative}
#gocNha .g83-tab.dang{background:#6b4a32;color:#fff}#gocNha .g83-tab.khoa{border-style:dashed;opacity:.75}
#gocNha .g83-tab.san::after,[data-goc83].san::after{content:'';position:absolute;top:2px;right:4px;width:9px;height:9px;border-radius:50%;background:#D9534F;box-shadow:0 0 0 2px #fff8ee}
[data-goc83]{position:relative}
.xu,#xu{white-space:nowrap}
@media (max-width:400px){.hang-nut:has(.nut-tron:nth-of-type(6)) .nut-tron{width:40px;min-width:40px;height:40px;min-height:40px}.hang-nut:has(.nut-tron:nth-of-type(6)){gap:4px}.phai:has(.nut-tron:nth-of-type(6)) .xu .dong{display:none}}
#gocNha .g83-noi{min-height:120px}
#gocNha .g83-gioi{margin:0 0 6px;padding:6px 10px;background:#fffdf6;border:1.5px dashed #bc8c45;border-radius:10px;font-size:13px;text-align:center}
#gocNha .g83-chu{margin:6px 0;font-size:13px;text-align:center;overflow-wrap:anywhere}
#gocNha .g83-nut{display:inline-flex;align-items:center;justify-content:center;min-height:44px;margin:4px;padding:6px 12px;border:0;border-radius:12px;background:#6b4a32;color:#fff;font:700 14px 'Be Vietnam Pro',sans-serif;cursor:pointer}
#gocNha .g83-nut.g83-nhe{background:#efe0c8;color:#4a2f20}#gocNha .g83-nut:disabled{opacity:.5}
#gocNha .g83-hang{display:flex;flex-wrap:wrap;justify-content:center}
#gocNha .g83-dong{display:block;margin:6px auto 0;min-height:44px;padding:8px 16px;background:none;border:0;color:#7a4a25;text-decoration:underline;font:inherit;cursor:pointer}
#gocNha .g83-chau{display:flex;justify-content:space-between;gap:6px;padding:8px 6px 0;background:linear-gradient(#cfe6ef,#e9f3f6 70%,#b98c5c 70%,#a67a4c);border:3px solid #8a6240;border-radius:10px}
#gocNha .g83-o{flex:1;min-width:0;border:2px solid transparent;border-radius:10px;background:none;padding:0;cursor:pointer;color:#3b2f25}
#gocNha .g83-o.chon{border-color:#b0472f;background:#fff8ee66}#gocNha .g83-o svg{display:block;width:100%;height:auto}
#gocNha .g83-o small{display:block;font:700 11px 'Be Vietnam Pro',sans-serif;min-height:30px;padding:0 2px 4px;line-height:1.3}
@media (prefers-reduced-motion:reduce){#gocNha *{animation:none!important;transition:none!important}}`;
  document.head.append(css);

  function mo(ma){
    if(!daVao()||(coSt()&&st.dem))return;
    const ds=hien();if(!ds.length)return;
    let nen=document.getElementById('gocNha');
    if(!nen){
      nen=el('div');nen.id='gocNha';nen.setAttribute('role','dialog');nen.setAttribute('aria-label','Hoạt động');
      const h=el('div','g83-hop');h.append(el('h2','','Hoạt động'),el('div','g83-tabs'),el('div','g83-noi'));
      h.append(nut('Đóng',()=>dongBang(),'g83-dong'));nen.append(h);document.body.append(nen);
      // Nút Back của điện thoại đóng bảng (không thoát trang).
      // Chỉ thêm 1 mục lịch sử nếu trên cùng chưa có (đóng bằng nút không gọi back để tránh chạy đua).
      try{if(!history.state?.g83)history.pushState({...(history.state||{}),g83:1},'');}catch{}
    }
    const truoc=dang;
    dang=ds.find(p=>p.ma===ma&&p.mo())?.ma||(ds.find(p=>p.mo()&&p.san?.())||ds.find(p=>p.mo()))?.ma;
    if(truoc&&truoc!==dang)phan.find(p=>p.ma===truoc)?.roi?.();
    veLai();
  }
  function dongBang(){const n=document.getElementById('gocNha');if(n){phan.forEach(p=>p.roi?.());n.remove();}dang=null;capNut();}
  addEventListener('popstate',()=>{if(document.getElementById('gocNha'))dongBang();});
  function veLai(){
    const nen=document.getElementById('gocNha');if(!nen)return;
    const tabs=nen.querySelector('.g83-tabs'),noi=nen.querySelector('.g83-noi');
    tabs.textContent='';
    for(const p of hien()){
      const b=nut(p.ten,()=>{if(!p.mo()){loa(p.khoa());return;}if(dang!==p.ma){phan.find(x=>x.ma===dang)?.roi?.();dang=p.ma;veLai();}},'g83-tab');
      b.dataset.phan=p.ma;if(p.ma===dang)b.classList.add('dang');if(!p.mo())b.classList.add('khoa');else if(p.san?.())b.classList.add('san');
      if(!p.mo())b.setAttribute('aria-label',p.ten+' · '+p.khoa());
      tabs.append(b);
    }
    noi.textContent='';noi.dataset.phan=dang||'';
    const p=phan.find(x=>x.ma===dang);
    // Lần đầu mở mỗi hoạt động: đúng 1 dòng giới thiệu.
    if(p?.gioi){const xem=doc('xem');if(!xem[p.ma]){xem[p.ma]=1;luu('xem',xem);noi.append(el('p','g83-gioi',p.gioi));}}
    p?.ve(noi);
    capNut();
  }
  // Nút tròn trên hàng Cửa hàng/Sổ/Thư/Cài đặt: luôn thấy, không phải cuộn thanh phòng. Hình vẽ cùng nét các nút kia.
  const HINH='<svg class="icon-ve" viewBox="0 0 48 48" fill="none" stroke="#6B4631" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path fill="#C97B5A" d="M13 30h22l-3 13H16Z"/><path d="M24 30V16"/><path fill="#9CAF8C" d="M24 21C15 21 10 15 11 8c8 0 13 5 13 13Z"/><path fill="#9CAF8C" d="M24 18c1-7 7-11 14-10 0 7-6 11-14 10Z"/></svg>';
  function ganNut(){
    if(document.querySelector('[data-goc83]'))return;
    const hang=document.querySelector('.hang-nut');if(!hang)return;
    const b=el('button','nut-tron');b.type='button';b.dataset.goc83='1';b.setAttribute('aria-label','Hoạt động: vườn rau, bể cá, phơi đồ, đầu hẻm');b.innerHTML=HINH;b.hidden=true;
    b.addEventListener('click',e=>{e.stopPropagation();mo();});
    hang.append(b);
  }
  function capNut(){
    ganNut();const b=document.querySelector('[data-goc83]');if(!b)return;
    b.hidden=!daVao()||!hien().length;
    b.classList.toggle('san',daVao()&&dangBat().some(p=>p.mo()&&p.san?.()));
  }
  const veDayCu=veDay;
  veDay=function(...a){
    const kq=veDayCu.apply(this,a);
    try{capNut();}catch{ /* Lỗi nút phụ không chặn game. */ }
    return kq;
  };

  // Tối đa 1 bong bóng nhắc mỗi lần mở game: chờ vào game 10 giây, không có bảng nào đang mở.
  let daNhac=false,vaoLuc=0;
  // Người chơi cũ: lần đầu có Hoạt động chỉ 1 lời giới thiệu chung. Thẻ "Có gì mới" (mã MA_MOI) đã hiện trong phiên này thì thôi.
  const MA_MOI='cozy-83-web';let moiLucNap=null;try{moiLucNap=JSON.parse(localStorage.getItem('day-tro-moi-da-xem'));}catch{}
  function thuNhac(){
    if(daNhac||!daVao())return;
    if(!vaoLuc){vaoLuc=gio();return;}
    if(gio()-vaoLuc<10000||document.querySelector('.phu.hien,.web-bang,#gocNha,#troVui,#hetLuotNgay,#vongQuay'))return;
    daNhac=true;
    // Cờ chung với các lớp khác (#84): cả game mỗi lần mở tối đa 1 bong bóng.
    if(window.WJBongBong)return;
    const xem=doc('xem');
    if(!xem.chung){
      xem.chung=1;luu('xem',xem);
      let theDaHien=false;try{theDaHien=moiLucNap!==MA_MOI&&JSON.parse(localStorage.getItem('day-tro-moi-da-xem'))===MA_MOI;}catch{}
      if(!theDaHien)try{window.WJBongBong='83';loa('🌿 Mới: nút Hoạt động có vườn rau, bể cá, phơi đồ',3200);}catch{}
      return;
    }
    const chu=dangBat().filter(p=>p.mo()).map(p=>p.nhac?.()).find(Boolean);
    if(chu)try{window.WJBongBong='83';loa(chu,3200);}catch{}
  }
  // Đo "quay lại": lần đầu vào game trong phiên, mỗi phần tự ghi (vd rau đã chín khi vắng).
  let daVe=false;
  function nhip(){
    if(!daVe&&daVao()&&co){daVe=true;dangBat().forEach(p=>{try{p.ve0?.();}catch{}});}
    thuNhac();capNut();
    const n=document.getElementById('gocNha');if(n)phan.find(p=>p.ma===dang)?.nhip?.();
  }
  setInterval(nhip,5000);
  // Bài kiểm: coi như vừa mở game lại (cho đo bong bóng / quay lại).
  const datLaiPhien=()=>{if(window.WJBongBong==='83')window.WJBongBong=undefined;daNhac=false;daVe=false;vaoLuc=0;try{moiLucNap=JSON.parse(localStorage.getItem('day-tro-moi-da-xem'));}catch{}};

  // Dòng cho màn nghỉ #80 "Ngày mai ở xóm".
  const ngayMai=()=>dangBat().filter(p=>p.mo()).map(p=>{try{return p.ngayMai?.()||'';}catch{return '';}}).filter(Boolean);

  const batNgayMai=()=>!!co&&co.ngayMai===true;   // 2/12: dòng màn nghỉ tắt mặc định, bật bằng cozy83.ngayMai
  const Cozy={TIEN,bat,batNgayMai,datCo,datLaiPhien,dangKy,mo,dong:dongBang,veLai,capNut,ngayMai,ngayKhoa,homQua,soNgay,bam,doc,luu,ghi,daVao,thang,gio,gioPhut,el,nut,khachO,lamVui,luuVan,nhip};
  window.CozyWeb=Cozy;

  // ── A. Vườn rau bậu cửa ─────────────────────────────────────────────────
  // Giá lấy từ TIEN ở đầu file. Trần: mỗi chậu 1 lượt hái có tiền mỗi ngày (xem bài kiểm 83).
  const HAT={
    muong:{ten:'Rau muống',gio:4,gia:TIEN.rau.muong},
    ca:{ten:'Cà chua',gio:8,gia:TIEN.rau.ca},
    ot:{ten:'Ớt',gio:12,gia:TIEN.rau.ot}
  };
  const GIA_CHAU3=TIEN.chau3,GIAI=['mầm','lá','chín'];
  const docV=()=>{const v=doc('rau');if(!Array.isArray(v.chau)||v.chau.length!==3)v.chau=[{mo:false},{mo:false},{mo:false}];v.gio??={};v.daHai??={};return v;};
  // Chậu này hôm nay đã có lượt hái lấy tiền chưa (bán hoặc ra sạp).
  // Giờ máy lùi về trước ngày đã bán: coi như đã dùng lượt (không tạo thêm lượt có tiền).
  const hetTien=c=>!!c.tienNgay&&ngayKhoa()<c.tienNgay||(c.tienNgay===ngayKhoa()?(c.tienLan||0):0)>=TIEN.haiCoTienMoiChau;
  // Chậu 1: ngày đầu (sau hướng dẫn). Chậu 2: tháng thuê 2. Chậu 3: tháng 3 hoặc mua sớm. Đã mở thì giữ luôn.
  function capMo(v){
    let doi=false;const t=thang();
    const can=[true,t>=1,t>=2];
    v.chau.forEach((c,i)=>{if(!c.mo&&can[i]){c.mo=true;doi=true;}});
    return doi;
  }
  // Giờ lùi: r âm → vẫn là mầm, không chín sớm. Giờ tiến xa: vẫn chỉ 1 lần chín (1 lượt hái).
  const giai=c=>{if(!c?.loai)return -1;const r=(gio()-c.gieo)/(HAT[c.loai].gio*3600000);return r>=1?2:r>=.5?1:0;};
  const chinLuc=c=>c.gieo+HAT[c.loai].gio*3600000;
  let chonChau=null;
  function trang(){const v=docV();if(capMo(v))luu('rau',v);return v;}
  function gieo(i,loai){
    const v=trang(),c=v.chau[i];if(!c?.mo||c.loai||!HAT[loai])return false;
    c.loai=loai;c.gieo=gio();luu('rau',v);ghi('web_rau_gieo',{loai});return true;
  }
  // cach: 'ban' (tiền), 'tang' (khách vui), 'sap' (để dành ra sạp đầu hẻm, phần D).
  function hai(i,cach){
    const v=trang(),c=v.chau[i];if(!c?.loai||giai(c)<2)return null;
    if(cach==='sap'&&!window.HemWeb?.mo())return null;
    let x=null;if(cach==='tang'){x=khachO();if(!x)return null;}
    if(cach!=='tang'){if(hetTien(c))return null;c.tienLan=c.tienNgay===ngayKhoa()?(c.tienLan||0)+1:1;c.tienNgay=ngayKhoa();}
    const loai=c.loai;delete c.loai;delete c.gieo;v.daHai[loai]=(v.daHai[loai]||0)+1;
    if(cach==='sap')v.gio[loai]=(v.gio[loai]||0)+1;
    if(!luu('rau',v))return null;
    if(cach==='ban')doiTien(HAT[loai].gia,'+'+dong(HAT[loai].gia)+' bán '+HAT[loai].ten.toLowerCase());
    else if(cach==='tang'){lamVui(x);loa(x.p.khach.ten+' cảm ơn rổ '+HAT[loai].ten.toLowerCase()+', vui ra mặt');}
    else loa('Đã để '+HAT[loai].ten.toLowerCase()+' vào giỏ, mang ra sạp đầu hẻm');
    ghi('web_rau_hai',{loai,cach});
    return {loai,cach,ten:x?.p.khach.ten};
  }
  function muaChau3(){
    const v=trang(),c=v.chau[2];if(c.mo)return false;
    if(st.tien<GIA_CHAU3){loa('Cần '+dong(GIA_CHAU3)+' để mua chậu');return false;}
    c.mo=true;c.mua=true;luu('rau',v);doiTien(-GIA_CHAU3,'−'+dong(GIA_CHAU3)+' mua chậu');return true;
  }

  // Hình chậu: mầm → lá → chín, vẽ bằng code.
  function veCay(loai,g){
    const L='#5f9a4a',L2='#7fb35f';
    if(g<0)return '';
    if(g===0)return `<path d="M50 70 V60" stroke="${L}" stroke-width="3"/><ellipse cx="44" cy="58" rx="7" ry="4" fill="${L2}" transform="rotate(-25 44 58)"/><ellipse cx="56" cy="58" rx="7" ry="4" fill="${L2}" transform="rotate(25 56 58)"/>`;
    const la=`<path d="M50 70 V36" stroke="${L}" stroke-width="3"/>`+[[40,58,-35],[60,54,35],[41,46,-30],[59,42,30]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="10" ry="5" fill="${L}" transform="rotate(${r} ${x} ${y})"/>`).join('');
    if(g===1)return la;
    if(loai==='muong')return [34,42,50,58,66].map((x,i)=>`<path d="M50 70 Q${x} 50 ${x} ${26+i%2*6}" stroke="${L}" stroke-width="3" fill="none"/><path d="M${x} ${26+i%2*6} l-6 8 l6 -3 l6 3z" fill="${L2}"/>`).join('');
    if(loai==='ca')return la+[[42,50],[58,44],[50,34]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#d9442b"/><path d="M${x-3} ${y-7} l3 2 l3 -2" stroke="${L}" stroke-width="2" fill="none"/>`).join('');
    return la+[[40,52,-20],[60,48,20],[50,38,-8]].map(([x,y,r])=>`<path d="M${x} ${y} q3 10 0 18 q-3 -8 0 -18z" fill="#e0321f" transform="rotate(${r} ${x} ${y})"/>`).join('');
  }
  function veChau(c){
    const mo=c?.mo;
    return `<svg viewBox="0 0 100 104" aria-hidden="true">${mo?veCay(c.loai,giai(c)):''}<path d="M24 70 H76 L70 100 H30Z" fill="${mo?'#c4683f':'#d8c6b2'}" stroke="#8a4a2a" stroke-width="2"/><rect x="21" y="66" width="58" height="8" rx="3" fill="${mo?'#d47a4f':'#e3d4c2'}" stroke="#8a4a2a" stroke-width="2"/>${mo?'<ellipse cx="50" cy="70" rx="24" ry="3" fill="#6b4a2f"/>':'<text x="50" y="92" text-anchor="middle" font-size="18" fill="#8a6240">?</text>'}</svg>`;
  }
  function chuChau(c,i){
    if(!c.mo)return i===1?'Mở ở tháng 2':'Mở ở tháng 3';
    if(!c.loai)return 'Chậu trống';
    const g=giai(c);
    return HAT[c.loai].ten+' · '+(g===2?'chín rồi':GIAI[g]+' · chín '+gioPhut(chinLuc(c)));
  }
  function veVuon(noi){
    const v=trang();
    if(chonChau==null||!v.chau[chonChau])chonChau=Math.max(0,v.chau.findIndex(c=>c.mo&&(!c.loai||giai(c)===2)));
    const hang=el('div','g83-chau');
    v.chau.forEach((c,i)=>{
      const b=el('button','g83-o'+(i===chonChau?' chon':''));b.type='button';b.dataset.chau=i;b.dataset.giai=c.mo?giai(c):'khoa';
      b.innerHTML=veChau(c);b.append(el('small','',chuChau(c,i)));
      b.onclick=()=>{chonChau=i;veLai();};hang.append(b);
    });
    noi.append(hang);
    const c=v.chau[chonChau],ct=el('div','g83-chi');noi.append(ct);
    if(!c.mo){
      ct.append(el('p','g83-chu',chonChau===1?'Chậu 2 mở khi tới tháng thuê thứ 2.':'Chậu 3 mở ở tháng thuê thứ 3, hoặc mua sớm.'));
      if(chonChau===2){const h=el('div','g83-hang');h.append(nut('Mua chậu · '+dong(GIA_CHAU3),()=>{if(muaChau3())veLai();}));ct.append(h);}
    }else if(!c.loai){
      ct.append(el('p','g83-chu','Chọn hạt để gieo. Rau lớn theo giờ thật, quá chín cũng không hỏng.'));
      const h=el('div','g83-hang');
      for(const [k,d] of Object.entries(HAT)){const b=nut(d.ten+' · '+d.gio+' giờ',()=>{if(gieo(chonChau,k)){loa('Đã gieo '+d.ten.toLowerCase()+', '+d.gio+' giờ nữa chín');veLai();}},'g83-nut g83-nhe');b.dataset.hat=k;h.append(b);}
      ct.append(h);
    }else if(giai(c)<2){
      ct.append(el('p','g83-chu',HAT[c.loai].ten+' đang '+GIAI[giai(c)]+'. Chín lúc '+gioPhut(chinLuc(c))+(ngayKhoa(new Date(chinLuc(c)))!==ngayKhoa()?' ngày mai':'')+'.'));
    }else{
      const d=HAT[c.loai],x=khachO(),h=el('div','g83-hang');
      const het=hetTien(c);
      ct.append(el('p','g83-chu',het?d.ten+' chín rồi! Chậu này hôm nay đã bán, tặng khách nhé (mai bán tiếp).':d.ten+' chín rồi! Hái để bán hay tặng khách trọ?'));
      const ban=nut('Bán · '+dong(d.gia),()=>{if(hai(chonChau,'ban'))veLai();});ban.dataset.hai='ban';ban.disabled=het;h.append(ban);
      const tang=nut(x?'Tặng '+x.p.khach.ten:'Chưa có khách',()=>{if(hai(chonChau,'tang'))veLai();},'g83-nut g83-nhe');tang.dataset.hai='tang';tang.disabled=!x;h.append(tang);
      if(window.HemWeb?.mo()){const s=nut('Ra sạp · '+dong(Math.round(d.gia*window.HemWeb.HE_SO)),()=>{if(hai(chonChau,'sap'))veLai();},'g83-nut g83-nhe');s.dataset.hai='sap';s.disabled=het;h.append(s);}
      ct.append(h);
    }
  }
  const dangLon=()=>trang().chau.filter(c=>c.mo&&c.loai&&giai(c)<2);
  const coChin=()=>trang().chau.some(c=>c.mo&&c.loai&&giai(c)===2);
  dangKy({ma:'vuon',co:'rau',ten:'🌱 Vườn rau',gioi:'Bậu cửa có chậu rau: gieo hạt, rau lớn theo giờ thật, chín thì hái bán hoặc tặng khách.',mo:()=>daVao(),khoa:()=>'',ve:veVuon,
    san:()=>coChin()||trang().chau.some(c=>c.mo&&!c.loai),
    nhac:()=>coChin()?'🌱 Rau ngoài bậu cửa chín rồi, mở Hoạt động hái nhé':'',
    nhip:()=>{const n=document.querySelector('#gocNha .g83-o');if(n)veLai();},
    // Quay lại khi rau đã chín (chín trong lúc vắng): ghi 1 lần mỗi ngày.
    ve0:()=>{const v=trang();if(v.ve===ngayKhoa()||!v.chau.some(c=>c.loai&&giai(c)===2))return;v.ve=ngayKhoa();luu('rau',v);ghi('web_rau_ve',{});},
    ngayMai:()=>{const c=dangLon().sort((a,b)=>chinLuc(a)-chinLuc(b))[0];if(!c)return '';
      return '🌱 '+HAT[c.loai].ten+' chín lúc '+gioPhut(chinLuc(c))+(ngayKhoa(new Date(chinLuc(c)))!==ngayKhoa()?' mai':'');}
  });
  window.RauWeb={HAT,GIA_CHAU3,trang,gieo,hai,giai,chinLuc,muaChau3,hetTien,ban:(loai,n)=>n*HAT[loai].gia};
  try{if(coSt())veDay();}catch{}
})();
