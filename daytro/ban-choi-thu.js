// Ghép riêng vào website bằng tools/dong-goi-web.mjs, không sửa nguồn/app.
(() => {
  if (window.ReactNativeWebView) return;
  const W=window.DayTroWeb, K_DAY='day-tro-web-day-du', K_DON='day-tro-web-don', K_LAN='day-tro-web-lan', K_MAY='day-tro-web-ma-may';
  const doc=(k,mac=null)=>{try{return JSON.parse(localStorage.getItem(k))??mac;}catch{return mac;}};
  const luuWeb=(k,v)=>{localStorage.setItem(k,JSON.stringify(v));};
  const dayDu=()=>!!doc(K_DAY);
  const quyTac=window.DotWeb, khoaNhom='day-tro-ab-mn', khoaLuot='day-tro-ab-luot';
  // Số tháng chơi miễn phí không giới hạn trước khi tính lượt mỗi ngày (Thảo chốt 8/11: 2 tháng).
  const MIEN_PHI=2;
  let nhomDaChon='A';
  if(quyTac){
    try{
      const cu=localStorage.getItem(khoaNhom);
      nhomDaChon=quyTac.nhom(cu,!!docLuu(),crypto.getRandomValues(new Uint32Array(1))[0]/4294967296);
      localStorage.setItem(khoaNhom,nhomDaChon);
    }catch{nhomDaChon='A';}
  }
  const nhomHienTai=()=>quyTac?.nhomBat(nhomDaChon,cauHinh.abMoiNgay)||'A';
  function luotNgay(dung=false){
    const k=quyTac.luot(doc(khoaLuot,{}),quyTac.ngay(),dung);
    try{luuWeb(khoaLuot,k.luu);}catch{return false;}
    return k.con;
  }
  const maMayDung=ma=>typeof ma==='string'&&/^[0-9a-f]{32}$/.test(ma);
  function mayTrongDB(ma) {
    return new Promise(xong=>{
      let db,daXong=false;
      const tra=k=>{if(daXong)return;daXong=true;clearTimeout(henDB);db?.close();xong(k);};
      const henDB=setTimeout(()=>tra(null),1500);
      try {
        const mo=indexedDB.open('day-tro-web-may',1);
        mo.onupgradeneeded=()=>{if(!mo.result.objectStoreNames.contains('may'))mo.result.createObjectStore('may');};
        mo.onerror=mo.onblocked=()=>tra(null);
        mo.onsuccess=()=>{
          db=mo.result;if(daXong){db.close();return;}
          db.onversionchange=()=>db.close();
          try{
            const gd=db.transaction('may',ma?'readwrite':'readonly'),kho=gd.objectStore('may');
            const yc=ma?kho.put(ma,K_MAY):kho.get(K_MAY);
            gd.oncomplete=()=>tra(ma||yc.result);gd.onerror=gd.onabort=()=>tra(null);
          }catch{tra(null);}
        };
      }catch{tra(null);}
    });
  }
  let mayDaDoc;
  function maMay() {
    // Chia sẻ cùng lời hẹn để hai thao tác mua/khôi phục không tạo hai mã.
    return mayDaDoc??= (async()=>{
      let ma=doc(K_MAY);
      if(!maMayDung(ma))ma=await mayTrongDB();
      if(!maMayDung(ma))try{ma=document.cookie.split(';').map(x=>x.trim()).find(x=>x.startsWith(K_MAY+'='))?.slice(K_MAY.length+1);}catch{}
      if(!maMayDung(ma))ma=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
      try{luuWeb(K_MAY,ma);}catch{}
      try{document.cookie=K_MAY+'='+ma+'; Max-Age=34560000; Path=/daytro/; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');}catch{}
      await mayTrongDB(ma);
      return ma;
    })();
  }
  const goiChu=id=>({web_day_du:'Bản đầy đủ',nang_tron_bo:'Nâng lên Trọn bộ',tron_bo:'Trọn bộ',combo_tet:'Bản đầy đủ + Gói Tết'}[id]||ten(id))+' · '+W.GIA[id].toLocaleString('vi-VN')+'đ';
  const ten=id=>id==='the_cham'?'Thẻ Chủ trọ chăm 30 ngày':id==='li_xi'?'Lì xì bản đầy đủ tặng bạn':id==='nang_tron_bo'?'Nâng lên Trọn bộ':id==='tron_bo'?'Trọn bộ: bản đầy đủ + 4 gói':id==='combo_tet'?'Bản đầy đủ + Gói Tết':id==='web_day_du'?'Mở bản đầy đủ trên web':GOI_INFO[id]?.ten.trim();
  let daDoHetBanThu=false;
  function doWeb(ten,thamSo={}) {
    try {window.warmJarThongKe?.(ten,{...thamSo,ab_mn:nhomHienTai()});} catch { /* Đo lỗi vẫn cho chơi/mua. */ }
  }
  function bamMua(goi) {doWeb('web_bam_mua',{goi});return mua(goi);}
  let cauHinh={}, nganHang=null, hen=null, luot=0, dangNhap=false, loiTaiCauHinh=false, dungHoiDon=null;
  const taiJSON=async u=>{const r=await fetch(u,{cache:'no-store',signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('Chưa kết nối được');return r.json();};
  const sanSang=Promise.all([
    taiJSON('cau-hinh-web.json').then(x=>{cauHinh=x;},()=>{loiTaiCauHinh=true;}),
    taiJSON('ngan-hang.json').then(x=>{if(W.nganHangDung(x))nganHang=x;})
  ]).catch(()=>{});
  W.sanSang=sanSang;
  W.nhomMoiNgay=nhomHienTai;
  // #47: ván mang từ trình duyệt khác đem theo nhóm A/B; ghi lại để người chơi không đổi nhóm.
  W.datNhomMoiNgay=n=>{if(!quyTac||!['A','B'].includes(n))return;nhomDaChon=n;try{localStorage.setItem(khoaNhom,n);}catch{}try{window.warmJarNhomAB?.(n);}catch{}};
  if(quyTac)try{window.warmJarNhomAB?.(nhomDaChon);}catch{}
  const css=document.createElement('style');
  css.textContent=`.web-bang{position:fixed;inset:0;z-index:100000;background:#281e14b8;display:flex;overflow:auto;padding:16px;overscroll-behavior:contain}.web-hop{margin:auto;flex:none;width:100%;max-width:380px;padding:20px;background:#fff8ee;color:#3b2f25;border-radius:18px;font:15px/1.5 'Be Vietnam Pro',sans-serif;box-sizing:border-box}.web-hop h2{font:700 23px 'Mali',sans-serif;margin:0 0 12px}.web-hop button,.web-hop a{min-height:44px;box-sizing:border-box}.web-hop .nut{display:block;width:100%;margin:12px 0;white-space:normal}.web-hop input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #96785f;border-radius:8px;font:inherit;margin:6px 0}.web-qr{padding:20px;background:white;width:max-content;max-width:100%;margin:12px auto}.web-qr img,.web-qr canvas{max-width:100%;height:auto}.web-ma{font:700 24px monospace;overflow-wrap:anywhere}.web-hop .lai{display:block;margin:8px auto;padding:10px}.web-hop p{margin:8px 0}.web-hop [role=status]{min-height:24px}`;
  document.head.append(css);
  css.textContent+=`.web-tu-dong{padding:16px}.web-tu-dong h2{font-size:20px;line-height:1.3;margin-bottom:8px}.web-tu-dong p{margin:4px 0;line-height:1.35;font-size:14px}.web-tu-dong .web-qr{padding:10px;margin:8px auto}.web-tu-dong .web-nhan{font-size:12px}.web-tu-dong .web-ma{font-size:22px;margin-top:8px}.web-tu-dong .web-ghichu{font-size:12px}.web-tu-dong .lai{margin:0 auto;padding:8px}.web-vande summary{font-size:13px;text-decoration:underline;cursor:pointer;min-height:24px;text-align:center}.web-vande[open]{margin-top:12px}.web-vande[open] summary{margin-bottom:10px}.web-hop .web-loi{color:#8b3229}.web-tin{background:#eef4e6;border-radius:8px;padding:6px 10px;margin:8px 0}.web-hop .web-tin p{margin:2px 0;font-size:12px;line-height:1.4}.web-hop .web-tin a{min-height:0;color:#3d5a2a;font-weight:700}`;
  css.textContent+=`.web-han-ban{color:#b0472f;font-weight:700;margin:4px 0}.web-mua-som{background:#fff3c4;border-radius:8px;padding:4px 8px;margin:6px 0;font-size:14px}.web-tron-bo{border:2px solid #b0472f;border-radius:10px;background:#fff6e8;padding:10px;margin:12px 0;text-align:center}.web-tron-bo .nut{white-space:normal}.web-combo{border:1px dashed #96785f;padding:10px;margin:12px 0;text-align:center}.web-combo .tem-goi{display:block;width:90px;height:70px;margin:auto}.web-combo .nut{white-space:normal;line-height:1.4;margin:8px 0}.web-hop .web-ghichu{font-size:12px;text-align:center}.web-combo p{font-size:12px}`;
  css.textContent+=`.web-goi-card{border:1px solid #b99b80;border-radius:12px;padding:12px;margin:12px 0}.web-goi-card header{display:flex;align-items:center;gap:12px}.web-goi-card .tem-goi{flex:none;width:76px;height:76px}.web-goi-card h4{font-size:16px;margin:0}.web-goi-card p{font-size:13px;line-height:1.5}.web-goi-card .nut{font-size:13px}.web-con-cho{background:#f8efdf;border-radius:12px;padding:12px;margin:12px 0}.web-con-cho h3{margin:0 0 6px;font-size:17px}.web-con-cho p{display:flex;align-items:center;gap:8px}.web-con-cho svg{flex:none;width:24px;height:24px}.web-goi-card .web-gia-goi{font-weight:700;font-size:15px}`;
  function dong() {dungHoiDon?.();clearTimeout(hen);luot++;document.querySelector('.web-bang')?.remove();}
  function bang(tieuDe) {
    dong();const lop=document.createElement('div');lop.className='web-bang';lop.setAttribute('role','dialog');lop.setAttribute('aria-modal','true');lop.setAttribute('aria-label',tieuDe);
    const hop=document.createElement('div');hop.className='web-hop';lop.append(hop);
    const h=document.createElement('h2');h.textContent=tieuDe;hop.append(h);document.body.append(lop);nhacTrongApp(hop);
    return hop;
  }
  function chu(h,noiDung,lop='') {const p=document.createElement('p');p.textContent=noiDung;p.className=lop;h.append(p);return p;}
  function nut(h,nhan,fn,lop='nut') {if(/\d[\d.]*đ/.test(nhan)){if(h.classList.contains('web-muc-ung-ho')){if(!h.previousElementSibling?.classList.contains('web-tien-that')){const p=document.createElement('p');p.className='web-ghichu web-tien-that';p.textContent='Thanh toán bằng tiền thật';h.before(p);}}else chu(h,'Thanh toán bằng tiền thật','web-ghichu');}const b=document.createElement('button');b.type='button';b.className=lop;b.textContent=nhan;b.onclick=fn;h.append(b);return b;}
  function lienKet(h,nhan,url) {try{if(new URL(url).protocol!=='https:')return;}catch{return;}const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=nhan;a.className='nut';h.append(a);}
  const linkGame='https://banhmi-collab.github.io/daytro/';
  const ua=navigator.userAgent;
  const appTrongWeb=/Messenger/i.test(ua)?'messenger':/FBAN|FBAV|FB_IAB/i.test(ua)?'fb':/Instagram/i.test(ua)?'ig':/Zalo/i.test(ua)?'zalo':/BytedanceWebview|musical_ly/i.test(ua)?'tiktok':/Line\//i.test(ua)?'khac':null;
  const trongApp=appTrongWeb&&!navigator.standalone&&!window.matchMedia('(display-mode: standalone)').matches;
  css.textContent+=`.web-nhac{background:#f8e4ba;border:1px solid #bc8c45;border-radius:10px;padding:8px;margin:8px 0;font:12px/1.4 'Be Vietnam Pro',sans-serif;color:#3b2f25}.web-nhac p{font-size:12px}.web-nhac-thao-tac{display:flex;gap:8px;flex-wrap:wrap}.web-nhac a,.web-sao-chep{display:inline-flex;align-items:center;justify-content:center;padding:8px;border:1px solid #96785f;border-radius:8px;background:#fff8ee;color:#543b24;font:inherit;cursor:pointer;text-decoration:none;min-height:44px}.web-buoc{font-size:12px;line-height:1.45}.web-buoc p{margin:3px 0}`;
  function saoChep(h,nhan,noiDung) {
    nut(h,nhan,async()=>{try{await navigator.clipboard.writeText(noiDung);}catch{const o=document.createElement('textarea');o.value=noiDung;h.append(o);o.select();const duoc=document.execCommand('copy');o.remove();if(!duoc){chu(h,'Bạn nhấn giữ để sao chép: '+noiDung);return;}}chu(h,'Đã sao chép');},'web-sao-chep');
  }
  function nhacTrongApp(h) {
    if(!trongApp||h.querySelector('.web-nhac'))return;
    const n=document.createElement('aside');n.className='web-nhac';h.append(n);
    const tenApp={messenger:'Messenger',fb:'Facebook',ig:'Instagram',zalo:'Zalo',tiktok:'TikTok',khac:'ứng dụng này'}[appTrongWeb];
    if(window.MangVanWeb){
      chu(n,'Bạn đang mở trong '+tenApp+'. Mang dãy trọ sang Chrome/Safari để mai chơi tiếp. Gói đã mua vẫn khôi phục bằng mã đơn.');
      const tt=document.createElement('div');tt.className='web-nhac-thao-tac';n.append(tt);
      if(/Android/i.test(ua))window.MangVanWeb.ganNut(tt,{chrome:true}).addEventListener('click',()=>doWeb('web_trong_app_mo_chrome'));
      window.MangVanWeb.ganNut(tt);if(!/Android/i.test(ua))window.MangVanWeb.huongDan(n);
      doWeb('web_trong_app_hien',{app:appTrongWeb});return;
    }
    chu(n,'Bạn đang mở trong '+tenApp+'. Mở bằng Chrome/Safari để không mất bản đã mua.');
    const thaoTac=document.createElement('div');thaoTac.className='web-nhac-thao-tac';
    if(/Android/i.test(ua)){
      const a=document.createElement('a');a.className='lai';a.textContent='Mở bằng Chrome';a.href='intent://banhmi-collab.github.io/daytro/#Intent;scheme=https;package=com.android.chrome;end';
      a.onclick=()=>doWeb('web_trong_app_mo_chrome');thaoTac.append(a);
    }else chu(n,'Bấm ••• → Mở trong trình duyệt');
    n.append(thaoTac);saoChep(thaoTac,'Sao chép link',linkGame);doWeb('web_trong_app_hien',{app:appTrongWeb});
  }
  function chuanMa(ma){ma=ma.replace(/\s/g,'').toUpperCase();if(/[O0I1]/.test(ma))throw Error('Mã không có chữ O, I và số 0, 1; kiểm tra lại nhé');return ma;}
  function buocMua(h,ma='DTxxxxxx') {
    const ds=document.createElement('div');ds.className='web-buoc';h.append(ds);
    for(const t of ['① Mở bằng Chrome/Safari trước khi mua.','② Quét QR, chuyển đúng số tiền, giữ nguyên nội dung '+ma+'.','③ Chờ trên màn này, game tự mở.','④ Chụp lại mã đơn này; đổi máy dùng nó để khôi phục.'])chu(ds,t);
  }
  function huongDanMua(){const h=bang('Hướng dẫn mua');buocMua(h);nut(h,'Đóng',()=>{dong();tiepHang();},'lai');}
  function hoTroDuMay(h,ma) {
    h.closest('.web-hop')?.querySelectorAll('[data-tao-don]').forEach(b=>b.remove());
    h.querySelector('[data-ho-tro-may]')?.remove();
    const n=document.createElement('div');n.dataset.hoTroMay='';h.append(n);
    lienKet(n,'Nhắn Warm Jar qua nhóm Xóm Trọ','https://www.facebook.com/groups/xomtrowarmjar');saoChep(n,'Sao chép mã',ma.replace(/\s/g,'').toUpperCase());doWeb('web_khoi_phuc_du_may');
  }
  function moKhoiPhuc() {
    const h=bang('Khôi phục bản web');
    chu(h,'① Nhập mã đơn đã chuyển tiền (DT…, trong ảnh chụp hoặc nội dung chuyển khoản).');
    chu(h,'② Không bấm mua lại để lấy mã mới: mã mới chưa trả tiền nên không mở được.');
    chu(h,'③ Mã đơn DT… → ô trên. Mã 8 chữ Warm Jar gửi riêng → ô dưới.');
    oNhap(h,'Khôi phục bằng mã đơn',khoiPhuc);const d=doc(K_DON);
    if(d?.ma)chu(h,'Bạn đang có đơn '+d.ma+' chưa trả tiền. Nếu đã mua trước đó, nhập mã đơn cũ đã chuyển tiền.');
    oNhap(h,'Nhập mã mở bản đầy đủ',ma=>nhapMa('web_day_du',ma));dongNut(h,true);
  }
  function dieuKhoan(h){if(h.querySelector('[data-dieu-khoan]'))return;const p=document.createElement('p');p.style.cssText='font-size:12px;text-align:center;margin:12px 0 0';const a=document.createElement('a');a.textContent='Điều khoản mua';a.href='https://banhmi-collab.github.io/daytro/dieu-khoan.html';a.target='_blank';a.rel='noopener noreferrer';a.dataset.dieuKhoan='';p.append(a);h.append(p);}
  function chanMua(h) {if(!h.querySelector('[data-huong-dan-mua]'))nut(h,'Hướng dẫn mua',huongDanMua,'lai').dataset.huongDanMua='';dieuKhoan(h);}
  function dongNut(h,coMua=false,don=null) {nut(h,'Đóng, xem dãy trọ',()=>{if(don)dongQR(h,don);else {dong();tiepHang();}},'lai');if(coMua)chanMua(h);}
  function hienQR(h,n,tien,nd,gon=false,nhanTien='') {
    if(!W.nganHangDung(n)){chu(h,'Đang cập nhật cách ủng hộ');return;}
    const q=document.createElement('div');q.className='web-qr';h.append(q);
    new QRCode(q,{text:W.vietQR(n,tien,nd),width:gon?176:220,height:gon?176:220,correctLevel:QRCode.CorrectLevel.M});
    q.removeAttribute('title');
    chu(h,n.ten+' · '+(n.bin==='970418'?'BIDV':'Ngân hàng '+n.bin)+' · '+n.soTk,'web-nhan');
    if(!gon)chu(h,'Tài khoản nhận của người làm game Warm Jar');
    if(tien)chu(h,nhanTien+tien.toLocaleString('vi-VN')+'đ');chu(h,'Nội dung: '+nd+(gon?' · giữ nguyên, đừng sửa':''));
    W.thanhToanDe?.hien(q,n,tien,nd);
  }
  function moQuyen(goi,bangChung,cach,hop=null) {
    if(!Object.hasOwn(W.GIA,goi))throw Error('Gói không hợp lệ');
    // #79.2 thẻ 30 ngày: không vào danh sách gói (mua lại được), hạn tính từ lúc máy chủ nhận tiền.
    // #79.3 lì xì: máy người mua nhận mã để tặng; nhập mã ở "Khôi phục" mới mở bản đầy đủ.
    if(goi==='the_cham'||(goi==='li_xi'&&cach!=='khoi_phuc')){
      if(goi==='the_cham'&&!dayDu())throw Error('Bạn cần mở bản đầy đủ trước nhé');
      if(doc(K_DON)?.goi===goi)localStorage.removeItem(K_DON);
      document.getElementById('webNhacDon')?.remove();document.getElementById('hetBanThu')?.remove();
      const moi=goi==='the_cham'?window.TheChamWeb?.nhan(bangChung):window.LiXiWeb?.ghiMa(bangChung);
      if(moi)doWeb('web_mo_khoa',{goi,cach});
      const h=bang(goi==='the_cham'?'Đã nhận, cảm ơn bạn!':'Lì xì của bạn đây!');h.querySelector('h2').dataset.trangThai='';h.querySelector('h2').setAttribute('role','status');
      if(goi==='the_cham')window.TheChamWeb?.manDaMua(h);else window.LiXiWeb?.manMa(h,bangChung);
      dongNut(h);return;
    }
    if(goi==='li_xi'){
      // Người nhận nhập mã lì xì: mở bản đầy đủ như mua 19k.
      const daCo=dayDu();luuWeb(K_DAY,bangChung);if(st)luu();
      if(!daCo)doWeb('web_mo_khoa',{goi,cach});window.dispatchEvent(new Event('webMoDayDu'));
      document.getElementById('hetBanThu')?.remove();
      const h=bang('Đã mở bản đầy đủ!');h.querySelector('h2').dataset.trangThai='';chu(h,'Lì xì từ bạn bè đã mở bản đầy đủ. Ván đang chơi vẫn được giữ nguyên. Chúc bạn năm mới phát tài!');dongNut(h);
      veTiem();return;
    }
    if(!['web_day_du','combo_tet','tron_bo','nang_tron_bo'].includes(goi)&&!dayDu())throw Error('Bạn cần mở bản đầy đủ trước nhé');
    const daCo=['tron_bo','nang_tron_bo'].includes(goi)?dayDu()&&W.GOI_TRON_BO.every(coGoi):goi==='combo_tet'?dayDu()&&coGoi('goi_tet'):goi==='web_day_du'?dayDu():coGoi(goi);
    if(['combo_tet','tron_bo','nang_tron_bo'].includes(goi)){
      luuWeb(K_DAY,bangChung);
      const ds=new Set([...GOI,...(goi!=='combo_tet'?W.GOI_TRON_BO:['goi_tet'])]);localStorage.setItem(KHOA_GOI,JSON.stringify([...ds]));GOI=ds;nhanGoi();if(st)luu();
    }
    else if(goi==='web_day_du')luuWeb(K_DAY,bangChung);
    else {const ds=new Set([...GOI,goi]);localStorage.setItem(KHOA_GOI,JSON.stringify([...ds]));GOI=ds;nhanGoi();if(st)luu();}
    const lucTra=Date.parse(bangChung?.traLuc||'');
    const muaSom=Number.isFinite(lucTra)?cauHinh.muaSom?.goi?.includes(goi)&&lucTra<=Date.parse(cauHinh.muaSom.den):muaSomCon(goi);
    if(muaSom&&!coGoi('tet_mua_som')){GOI.add('tet_mua_som');localStorage.setItem(KHOA_GOI,JSON.stringify([...GOI]));if(st)luu();}
    if(doc(K_DON)?.goi===goi)localStorage.removeItem(K_DON);
    document.getElementById('webNhacDon')?.remove();
    if(!daCo)doWeb('web_mo_khoa',{goi,cach});
    if(['web_day_du','combo_tet','tron_bo','nang_tron_bo'].includes(goi))window.dispatchEvent(new Event('webMoDayDu'));
    document.getElementById('hetBanThu')?.remove();
    // Tiền đã nhận: thay toàn bộ màn QR, không để người chơi tiếp tục chuyển tiền.
    const daNhan=bang('Đã nhận, cảm ơn bạn!');
    daNhan.querySelector('h2').dataset.trangThai='';daNhan.querySelector('h2').setAttribute('role','status');
    chu(daNhan,(goi==='web_day_du'?'Đã mở bản đầy đủ':goi==='nang_tron_bo'?'Đã nâng lên Trọn bộ':'Đã mở '+ten(goi))+'. Ván đang chơi vẫn được giữ nguyên.');dongNut(daNhan);
    daNhan.parentNode.scrollTop=0;daNhan.scrollTop=0;daNhan.querySelector('button').focus({preventScroll:true});
    veTiem();
    if(document.getElementById('manCH').classList.contains('hien'))moCuaHang();
    if(goi==='web_day_du'&&!daCo){
      // Giữ lời mời gói cũ sau mua; phần nâng chỉ nằm trong bảng sẵn có.
      if(cach==='tu_dong')moiThem(daNhan);
      const h=document.querySelector('.web-hop');if(h)khoiNangTronBo(h);
    }
  }
  async function nhapMa(goi,ma) {
    ma=chuanMa(ma);
    if(dangNhap)throw Error('Đang kiểm mã…');
    const lan=doc(K_LAN,[]).filter(t=>Date.now()-t<60000);
    if(lan.length>=5)throw Error('Bạn thử lại sau một phút nhé');
    lan.push(Date.now());luuWeb(K_LAN,lan);dangNhap=true;
    try {
      if(!new RegExp('^['+W.CHU+']{8}$').test(ma.trim().toUpperCase()))throw Error('Mã chưa đúng, bạn kiểm tra lại nhé');
      const bam=await W.bamMa(ma),ds=await taiJSON('ma-web.json');
      if(!ds.some(x=>x.bam===bam&&x.goi===goi))throw Error('Mã chưa đúng gói hoặc đã được thu hồi');
      moQuyen(goi,{maTay:ma.trim().toUpperCase()},'ma_tay');
    } finally {dangNhap=false;}
  }
  function oNhap(h,nhan,fn) {
    const o=document.createElement('input');o.setAttribute('aria-label',nhan);o.placeholder=nhan;o.autocomplete='off';o.maxLength=32;h.append(o);
    const bao=chu(h,'');bao.setAttribute('role','status');
    o.oninput=()=>{o.value=o.value.replace(/\s/g,'').toUpperCase();bao.textContent=/[O0I1]/.test(o.value)?'Mã không có chữ O, I và số 0, 1; kiểm tra lại nhé':'';};
    nut(h,nhan,async()=>{bao.textContent='';try{await fn(chuanMa(o.value));}catch(e){bao.textContent=e.message;if(e.ma==='du_may')hoTroDuMay(h,o.value);}});
    return o;
  }
  async function api(duong,than) {
    const loiKetNoi=()=>Object.assign(Error('Chưa kết nối được máy chủ. Nếu đã chuyển, đừng chuyển lại nhé.'),{ketNoi:true});
    await sanSang;
    if(loiTaiCauHinh)throw loiKetNoi();
    const url=new URL(cauHinh.mayChu);
    if(url.protocol!=='https:'||url.pathname!=='/'||url.username||url.password)throw Error('Chưa bật mua tự động');
    let r;try{r=await fetch(url.origin+duong,{method:than?'POST':'GET',headers:than?{'Content-Type':'application/json'}:{},body:than?JSON.stringify(than):undefined,cache:'no-store',signal:AbortSignal.timeout(10000)});}catch{throw loiKetNoi();}
    if(r.status>=500)throw Object.assign(loiKetNoi(),{status:r.status});
    let d;try{d=await r.json();}catch{if(r.ok)throw Error('Máy chủ trả dữ liệu chưa hợp lệ. Bạn thử lại hoặc nhắn Warm Jar nhé.');d={};}
    if(!r.ok){
      const loi=typeof d?.loi==='string'?d.loi:'';
      const lyDo={chua_du_dieu_kien_nang:'Chỉ nâng Trọn bộ khi máy đã có đơn bản đầy đủ đã trả và chưa có gói nào trong 4 gói này: Tết, Noel, Mèo cưng, Khởi nghiệp.',het_han_ban:'Gói này đã hết mùa bán. Đồ đã mua vẫn giữ và khôi phục được.'};
      const maCu=loi==='Chỉ nâng Trọn bộ khi máy đã có đơn bản đầy đủ đã trả và chưa có gói trang trí nào'?'chua_du_dieu_kien_nang':loi==='Gói này đã hết mùa bán'?'het_han_ban':loi;
      const ma=typeof d?.maLoi==='string'&&Object.hasOwn(lyDo,d.maLoi)?d.maLoi:maCu;
      const chu=Object.hasOwn(lyDo,ma)?lyDo[ma]:r.status===404?'Không tìm thấy mã đơn, bạn kiểm tra lại từng chữ nhé':loi==='da_co_goi'?(ten(than?.goi)||'Gói này')+' đã có rồi. Khôi phục bằng mã đơn để nhận lại nhé.':loi==='da_co_day_du'?'Bạn đã có bản đầy đủ. Chỉ mua lẻ gói còn thiếu trong Tiệm để không mua trùng nhé.':loi==='du_may'?'Mã này đã dùng đủ 3 máy. Nhắn Warm Jar kèm mã đơn để được mở thêm (miễn phí)':loi==='chua_tra'?'Mã này chưa nhận được tiền. Nếu đã mua trước đó, hãy nhập mã đơn cũ đã thanh toán.':r.status===429?'Bạn thử lại sau một phút nhé':'Chưa thực hiện được. Bạn kiểm tra lại hoặc nhắn Warm Jar nhé.';
      throw Object.assign(Error(chu),{ma:loi,status:r.status});
    }
    return d;
  }
  async function khoiPhuc(ma) {
    ma=chuanMa(ma);if(!/^DT[A-HJ-NP-Z2-9]{6}$/.test(ma))throw Error('Mã đơn chưa đúng');
    const d=await api('/api/don/'+ma+'/khoi-phuc',{maMay:await maMay()});
    if(!d.daTra)throw Error('Mã này chưa nhận được tiền. Nếu đã mua trước đó, hãy nhập mã đơn cũ đã thanh toán.');
    moQuyen(d.goi,{maDayDu:ma,...(d.traLuc?{traLuc:d.traLuc}:{})},'khoi_phuc');
  }
  function duPhong(h,goi,maCu,huongDan=true) {
    if(huongDan)chu(h,'Nếu đã chuyển, nhắn mã đơn cho Warm Jar qua FB/Zalo để kiểm tra. Đừng chuyển lại nhé.');
    if(maCu)chu(h,maCu,'web-ma');
    lienKet(h,'Liên hệ Warm Jar',cauHinh.lienHe);
    chu(h,'① Nhập mã đơn DT… đã chuyển tiền vào ô trên; mã 8 chữ Warm Jar gửi riêng vào ô dưới.');
    chu(h,'② Không mua lại lấy mã mới: mã mới chưa trả tiền nên không mở được.');
    oNhap(h,'Khôi phục bằng mã đơn',khoiPhuc);const d=doc(K_DON);
    if(d?.ma)chu(h,'Bạn đang có đơn '+d.ma+' chưa trả tiền. Nếu đã mua trước đó, nhập mã đơn cũ đã chuyển tiền.');
    oNhap(h,'Nhập mã mở gói',ma=>nhapMa(goi,ma));
  }
  function gapVanDe(h,goi,coDon=true) {
    const g=document.createElement('details');g.className='web-vande';
    const s=document.createElement('summary');s.textContent='Gặp vấn đề?';g.append(s);h.append(g);
    duPhong(g,goi,null,false);
    if(coDon)nut(g,'Tạo đơn mới (chỉ khi chưa chuyển)',()=>{if(confirm('Chỉ tạo đơn mới nếu bạn chưa chuyển tiền cho đơn cũ. Tiếp tục?')){localStorage.removeItem(K_DON);mua(goi);}},'lai').dataset.taoDon='';
    const dk=h.querySelector('[data-dieu-khoan]')?.parentNode;if(dk)h.append(dk);
    return g;
  }
  function hienMaTay(h,goi,ma,n,loi='') {
    h.classList.remove('web-tu-dong');h.replaceChildren(h.firstChild);
    nhacTrongApp(h);if(loi)chu(h,loi,'web-loi');
    chu(h,'Nhờ Warm Jar kiểm tra đơn');hienQR(h,n,W.GIA[goi],ma);duPhong(h,goi,ma);dongNut(h,true);
  }
  // #93: máy chủ vẫn tự mở đơn trong 24 giờ kể từ lúc tạo (tuMoDen), dù mã QR quá 30 phút.
  const hanMo=(d,k={})=>Number.isFinite(k?.tuMoDen)?k.tuMoDen:Number.isFinite(d?.tuMoDen)?d.tuMoDen:Number(d?.hetHan)+23.5*3600000;
  async function choDon(d,h,phien,bao) {
    if(phien!==luot)return;
    donNen.get(d.ma)?.();
    let daDung=false,dangHoi=false;
    const dung=()=>{daDung=true;clearTimeout(hen);document.removeEventListener('visibilitychange',doiAnHien);if(dungHoiDon===dung)dungHoiDon=null;};
    const doiAnHien=()=>{clearTimeout(hen);if(!document.hidden)void hoi();};
    const hoi=async()=>{
      if(daDung||phien!==luot||document.hidden||dangHoi)return;
      if(Date.now()>hanMo(d)){dung();bao.textContent='Đơn đã quá 24 giờ. Nếu đã chuyển, nhắn mã đơn để Warm Jar kiểm tra.';return;}
      dangHoi=true;h.__dangHoiTien=true;
      try {
        const k=await api('/api/don/'+d.ma);
        if(daDung||phien!==luot||document.hidden)return;
        if(k.daTra){
          h.__daTra=true;
          const quyen=await api('/api/don/'+d.ma+'/khoi-phuc',{maMay:await maMay()});if(phien!==luot)return;
          if(!quyen.daTra||quyen.goi!==d.goi)throw Error('Chưa xác nhận được quyền mở gói');
          dung();
          moQuyen(quyen.goi,{maDayDu:d.ma,...(quyen.traLuc?{traLuc:quyen.traLuc}:{})},'tu_dong',h);return;
        }
        if(Date.now()>hanMo(d,k)){dung();bao.textContent='Đơn đã quá 24 giờ. Nếu đã chuyển, nhắn mã đơn để Warm Jar kiểm tra.';return;}
        const daHetHan=k.hetHan||Date.now()>=d.hetHan;
        if(daHetHan)bao.textContent='Nếu đã chuyển, game sẽ tự mở khi tiền về (trong 24 giờ). Giữ mã đơn, đừng chuyển lại.';
        hen=setTimeout(hoi,daHetHan?60000:4000);
      }catch(e){if(daDung||phien!==luot)return;
        // #93: máy chủ bận (429) hoặc lỗi tạm (5xx) thì chờ 1 phút hỏi lại, không bỏ đơn đang chờ.
        if(e.status===429||e.status>=500){bao.textContent='Máy chủ đang bận, game tự kiểm lại sau 1 phút. Đơn vẫn giữ, đừng chuyển lại.';hen=setTimeout(hoi,60000);return;}
        dung();if(e.ketNoi)hienMaTay(h,d.goi,d.ma,d.nganHang,e.message);else {bao.textContent=e.message;bao.classList.add('web-loi');if(e.ma==='du_may')hoTroDuMay(h,d.ma);}}
      finally{dangHoi=false;h.__dangHoiTien=false;}
    };
    dungHoiDon=dung;document.addEventListener('visibilitychange',doiAnHien);await hoi();
  }
  // Đóng QR không làm mất đơn đang chờ: chỉ đọc trạng thái rồi khôi phục
  // bằng đường cũ khi máy chủ xác nhận tiền, không đổi cách nhận giao dịch.
  const donNen=new Map(),lyDoDaLuu=doc('day-tro-web-ly-do-da-hoi',[]),daHoiLyDo=new Set(Array.isArray(lyDoDaLuu)?lyDoDaLuu:[]);
  function theoDoiNen(d){
    if(donNen.has(d.ma))return;
    let henNen,daDung=false;
    const dung=()=>{daDung=true;clearTimeout(henNen);donNen.delete(d.ma);};donNen.set(d.ma,dung);
    const hoi=async()=>{
      if(daDung)return;
      if(doc(K_DON)?.ma!==d.ma||Date.now()>(d.tuMoDen||d.hetHan+23.5*3600000)){dung();return;}
      try{
        if(!document.hidden){
          const k=await api('/api/don/'+d.ma);
          if(daDung||doc(K_DON)?.ma!==d.ma)return;
          if(k.daTra){
            const q=await api('/api/don/'+d.ma+'/khoi-phuc',{maMay:await maMay()});
            if(daDung||doc(K_DON)?.ma!==d.ma)return;
            if(q.daTra&&q.goi===d.goi){dung();moQuyen(q.goi,{maDayDu:d.ma,...(q.traLuc?{traLuc:q.traLuc}:{})},'tu_dong');return;}
          }
        }
      }catch{/* Đơn vẫn giữ nguyên, lần sau hỏi lại. */}
      if(!daDung)henNen=setTimeout(hoi,Date.now()>=d.hetHan?60000:6000);
    };
    henNen=setTimeout(hoi,6000);
  }
  function dongQR(h,d){
    const coQR=!!h.querySelector('.web-qr'),hoi=!h.__daTra&&!h.__dangHoiTien&&coQR&&!daHoiLyDo.has(d.ma);
    dong();if(coQR)theoDoiNen(d);
    if(!hoi){tiepHang();return;}
    daHoiLyDo.add(d.ma);try{luuWeb('day-tro-web-ly-do-da-hoi',[...daHoiLyDo]);}catch{}
    const khung=bang('Sao bạn chưa thanh toán?');khung.dataset.lyDoChuaTra='';
    for(const [chon,nhan] of [['khong_app','Không có app ngân hàng'],['khong_quet','Không quét được'],['chua_muon','Chưa muốn mua'],['de_sau','Để sau'],['bo_qua','Bỏ qua']]){
      const b=nut(khung,nhan,()=>{W.thanhToanDe?.ghi('web_tt_ly_do',{chon});dong();tiepHang();},chon==='bo_qua'?'lai':'nut');b.dataset.lyDo=chon;
    }
  }
  // #65 D: mở trong Zalo/FB/TikTok 0/13 người trả (1–3/11); hỏi mở Chrome trước khi tạo đơn, vẫn cho trả tại chỗ.
  const K_O_LAI='daytro-tra-o-day';let oLai=false;
  function traODay(){if(oLai)return true;try{return sessionStorage.getItem(K_O_LAI)==='1';}catch{return false;}}
  function buocChrome(goi) {
    const h=bang('Mở bằng Chrome để thanh toán');h.dataset.buocChrome='';
    chu(h,'Trong app này thường không lưu được ảnh QR và khó mở app ngân hàng. Mở bằng '+(/Android/i.test(ua)?'Chrome':'Safari')+' thì trả nhanh hơn, dãy trọ đang chơi đi theo.');
    h.querySelector('.web-nhac')?.addEventListener('click',e=>{if(e.target.closest('a,button'))W.thanhToanDe?.ghi('web_tt_buoc_chrome',{chon:'mo_chrome'});});
    nut(h,'Vẫn trả ở đây',()=>{oLai=true;try{sessionStorage.setItem(K_O_LAI,'1');}catch{ /* Phiên này vẫn nhớ. */ }W.thanhToanDe?.ghi('web_tt_buoc_chrome',{chon:'o_lai'});mua(goi);},'lai').dataset.oLai='';
    nut(h,'Đóng, xem dãy trọ',()=>{dong();tiepHang();},'lai');
  }
  // Việc 1 (3/11): 83% người tạo đơn không bấm gì ở màn QR; nói rõ ai nhận tiền và có người giúp nếu chưa mở.
  function camKet(h) {
    const a=document.createElement('aside');a.className='web-tin';a.dataset.camKet='';const sau=h.querySelector('.web-tt-nut');if(sau)sau.before(a);else h.append(a);
    {const n=Math.floor(Number(cauHinh.daMoDayDu)/10)*10;chu(a,(n>=20?'✓ Hơn '+n+' chủ trọ đã mở bản đầy đủ · ':'✓ ')+'game tự mở khi tiền về');}   // 8/12: cùng số với màn nghỉ (daMo), trước ghi cứng 100
    chu(a,'Quét được bằng app ngân hàng, MoMo hoặc ZaloPay · giữ nguyên nội dung chuyển khoản');
    const p=chu(a,'Đã chuyển mà chưa mở? ');
    const l=document.createElement('a');l.href=/^https:\/\//.test(cauHinh.lienHe||'')?cauHinh.lienHe:'https://www.facebook.com/groups/xomtrowarmjar';l.target='_blank';l.rel='noopener noreferrer';l.textContent='Nhắn Warm Jar';p.append(l,' kèm ảnh chuyển khoản, mình mở giúp.');
  }
  async function mua(goi) {
    if(!Object.hasOwn(W.GIA,goi))return;
    if(goi==='combo_tet'&&(dayDu()||coGoi('goi_tet'))){const h=bang('Bạn đã có một phần của combo');chu(h,'Giữ quyền đã mua; chọn phần còn thiếu, không cần mua lại combo.');if(!dayDu())nut(h,'Mở bản đầy đủ · 19.000đ',()=>bamMua('web_day_du'));else if(!coGoi('goi_tet'))nut(h,'Gói Tết · 25.000đ',()=>bamMua('goi_tet'));dongNut(h,true);return;}
    // #61: Trọn bộ chỉ cho người chưa có bản đầy đủ; đã có thì mua lẻ phần thiếu.
    if(!conBan(goi)&&!coGoi(goi)){const h=bang('Gói này đã hết mùa bán');chu(h,'Hẹn bạn mùa sau nha. Đồ đã mua trước đó vẫn giữ nguyên.');dongNut(h);return;}
    if(goi==='tron_bo'&&dayDu()){const h=bang('Bạn đã có bản đầy đủ');chu(h,'Trọn bộ gồm cả bản đầy đủ, nên bạn chỉ cần mua lẻ gói còn thiếu trong Tiệm.');dongNut(h,true);return;}
    if(!['web_day_du','combo_tet','tron_bo','nang_tron_bo','li_xi'].includes(goi)&&!dayDu()){chonBanDayDu(false);return;}
    if(goi==='nang_tron_bo'&&!duocNangTronBo()){const h=bang('Chưa nâng Trọn bộ được');chu(h,'Gói này dành cho bạn đã mở bản đầy đủ và chưa có gói nào trong 4 gói này: Tết, Noel, Mèo cưng, Khởi nghiệp. Gói mùa bán riêng. Bạn giữ quyền đã mua và chọn mua lẻ phần còn thiếu nhé.');dongNut(h,true);return;}
    if(!['web_day_du','combo_tet','tron_bo','nang_tron_bo'].includes(goi)&&coGoi(goi)){const h=bang('Bạn đã có gói này');dongNut(h);return;}
    if(trongApp&&!traODay()){buocChrome(goi);return;}
    const h=bang(ten(goi)),phien=luot;chu(h,'Đang chuẩn bị…');await sanSang;if(phien!==luot)return;
    h.lastChild.remove();
    const cu=doc(K_DON);
    let d;
    try {
      if(cu&&cu.goi!==goi&&Date.now()<cu.hetHan){
        chu(h,'Bạn đang có đơn '+cu.ma+' ('+ten(cu.goi)+'). Kiểm tra đơn này trước khi mua thêm nhé.');
        nut(h,'Xem đơn đang chờ',()=>mua(cu.goi));
        nut(h,'Đổi sang '+(goi==='web_day_du'?'Bản đầy đủ':ten(goi))+' · '+W.GIA[goi].toLocaleString('vi-VN')+'đ',()=>doiGoi(cu,goi),'lai').dataset.doiGoi='';
        chu(h,'Chỉ đổi khi bạn chưa chuyển tiền cho đơn '+cu.ma+'.','web-ghichu');
        dongNut(h,true);return;
      }
      d=cu&&cu.goi===goi ? cu : await api('/api/don',{goi,...(doc(K_DAY,{})||{}),maMay:await maMay()});
      if(phien!==luot)return;
      if(d.goi!==goi||d.soTien!==W.GIA[goi]||!/^DT[A-HJ-NP-Z2-9]{6}$/.test(d.ma)||!Number.isFinite(d.hetHan))throw Error('Đơn không hợp lệ');
      if(!(cu&&cu.goi===goi))doWeb('web_tao_don',{goi});
      luuWeb(K_DON,d);
      h.classList.add('web-tu-dong');h.firstChild.textContent=ten(goi)+' · '+d.soTien.toLocaleString('vi-VN')+'đ';
      if(Date.now()<d.hetHan){hienQR(h,d.nganHang,d.soTien,d.noiDung,true);camKet(h);}
      else if(Date.now()<=hanMo(d)){chu(h,'Đơn vẫn còn, chuyển đúng mã là game tự mở.').dataset.donVanCon='';hienQR(h,d.nganHang,d.soTien,d.noiDung,true);camKet(h);}
      else chu(h,'Đơn cũ hết hạn; kiểm tra trước khi tạo đơn mới.');
      const bao=chu(h,'Đang chờ tiền về… game tự mở sau vài giây');bao.setAttribute('role','status');bao.dataset.trangThai='';
      chu(h,d.ma,'web-ma');if(!W.thanhToanDe){buocMua(h,d.ma);saoChep(h,'Sao chép mã đơn',d.ma);}
      if(goi==='web_day_du'&&!coGoi('goi_tet'))nut(h,'Đổi sang Bản đầy đủ + Gói Tết · 39.000đ',()=>doiGoi(d,'combo_tet'),'lai').dataset.doiGoi='';
      dongNut(h,true,d);gapVanDe(h,goi);await choDon(d,h,phien,bao);
    } catch(e) {
      if(phien!==luot)return;
      // Nếu đơn cũ tồn tại, dùng lại mã để không làm người đã chuyển trả lần nữa.
      const ma=cu?.goi===goi?cu.ma:'DT '+({web_day_du:'DAYDU',combo_tet:'COMBO',tron_bo:'TRON',nang_tron_bo:'NANG',phong_sv:'SV',tang_lau:'LAU',the_cham:'THE',li_xi:'LIXI',goi_tet:'TET',goi_noel:'NOEL',meo_cung:'MEO',khoi_nghiep:'KN'}[goi])+' '+W.taoMa(4);
      if(e.status&&!e.ketNoi){chu(h,e.message,'web-loi');dongNut(h,true);gapVanDe(h,goi,false);}
      else hienMaTay(h,goi,ma,cu?.goi===goi?cu.nganHang:nganHang,e.ketNoi?e.message:'');
    }
  }
  // Combo là nút to ngang nút 19k; hiện ở mọi màn mời mở bản đầy đủ.
  function khoiCombo(h) {
    if(coGoi('goi_tet'))return;
    const combo=document.createElement('div');combo.className='web-combo';combo.innerHTML=hinhGoi('goi_tet');h.append(combo);
    if(!conBan('combo_tet'))combo.hidden=true;
    // #61: Trọn bộ làm giá neo, đứng trên combo.
    const tron=document.createElement('div');tron.className='web-tron-bo';tron.dataset.tronBo='';combo.before(tron);
    nut(tron,'Trọn bộ · 69.000đ (tiết kiệm 34.000đ)',()=>bamMua('tron_bo'));
    chu(tron,'Bản đầy đủ + 4 gói: Tết, Noel, Mèo cưng, Khởi nghiệp.');chu(tron,'Trọn bộ gồm 4 gói đã ghi, gói mùa mới bán riêng.');
    nut(combo,'Bản đầy đủ + Gói Tết · 39.000đ (tiết kiệm 5.000đ)',()=>bamMua('combo_tet'));
    if(muaSomCon())chu(tron,'🎁 Mua Trọn bộ hoặc Combo Tết trước 30/11 tặng thêm Câu đối mua sớm','web-mua-som');
    if(dongHan('combo_tet'))chu(combo,dongHan('combo_tet'),'web-han-ban');
    chu(combo,'Mở đủ hai quyền lợi, giữ nguyên ván đang chơi. Đồ có giá trong tiệm vẫn mua bằng tiền trong game.');
  }
  const goiTrangTri=W.GOI_TRANG_TRI.map(g=>g.id);
  const duocNangTronBo=()=>dayDu()&&!W.GOI_TRON_BO.some(coGoi);
  function khoiNangTronBo(h){
    if(!duocNangTronBo()||h.querySelector('[data-nang-tron-bo]'))return;
    const the=document.createElement('section');the.className='web-tron-bo';the.dataset.nangTronBo='';
    chu(the,'Nâng lên Trọn bộ: Tết, Noel, Mèo cưng, Khởi nghiệp.');
    chu(the,'Đã trừ 19.000đ bạn đã trả.');
    nut(the,'Nâng lên Trọn bộ · 50.000đ',()=>bamMua('nang_tron_bo'));
    const deSau=[...h.children].find(n=>n.matches('button.lai')&&n.textContent==='Để sau');
    if(h.id==='chNoi')h.prepend(the);else if(deSau)deSau.before(the);else h.append(the);
  }
  // #65 A: bán có hạn theo cau-hinh-web.json; hết hạn thì ẩn, người đã mua vẫn giữ và khôi phục được.
  const hanBan=goi=>{const t=Date.parse(W.GOI_TRANG_TRI.find(g=>g.id===goi)?.den||cauHinh.hanBan?.[goi]?.den||'');return Number.isFinite(t)?t:null;};
  const conBan=goi=>{const t=hanBan(goi);return t===null||Date.now()<=t;};
  const dongHan=goi=>{const t=hanBan(goi);if(t===null)return '';const n=Math.ceil((t-Date.now())/86400000);if(goi==='phong_sv')return 'Bán đến hết 31/12/2026';return n<=7?'Còn '+n+' ngày':'Bán đến '+cauHinh.hanBan[goi].chu;};
  const muaSomCon=goi=>{const m=cauHinh.muaSom,t=Date.parse(m?.den||'');return Number.isFinite(t)&&Date.now()<=t&&(!goi||m.goi?.includes(goi));};
  W.conBan=conBan;
  W.muaSomCon=muaSomCon;
  // #67 Xóm trọ dùng chung đường gọi máy chủ và mã máy.
  W.goiMayChu=api;W.maMay=maMay;
  const doCuaHang=(ten,p)=>W.thanhToanDe?.ghi(ten,p);
  function theGoi(h,goi,nhan,chon){
    const the=document.createElement('section');the.className='web-goi-card';the.dataset.goiTrangTri=goi;
    const dau=document.createElement('header');dau.innerHTML=W.hinhGoiTrangTri?.(goi)||hinhGoi(goi);
    const t=document.createElement('h4');t.textContent=GOI_INFO[goi].ten.trim();dau.append(t);the.append(dau);
    const mau=W.GOI_TRANG_TRI.find(g=>g.id===goi);if(mau?.anh){const anh=document.createElement('img');anh.src=mau.anh;anh.alt=mau.alt||'Cùng một phòng trước và sau khi bày đồ Phòng sinh viên năm nhất';anh.width=600;anh.height=300;anh.style.cssText='display:block;width:100%;height:auto;border-radius:8px';the.append(anh);}
    chu(the,GOI_INFO[goi].mo);chu(the,W.GIA[goi].toLocaleString('vi-VN')+'đ','web-gia-goi');
    if(!coGoi(goi)&&dongHan(goi))chu(the,dongHan(goi),'web-han-ban').dataset.hanBan='';
    if(!coGoi(goi)&&muaSomCon(goi))chu(the,'🎁 Mua trước 30/11 tặng thêm Câu đối mua sớm','web-mua-som').dataset.muaSom='';
    const bam=nut(the,nhan,chon);bam.disabled=coGoi(goi)||!conBan(goi);if(!coGoi(goi)&&!conBan(goi))bam.hidden=true;h.append(the);
    const v=the.querySelector('svg');if(v&&W.hinhGoiTrangTri){const b=v.getBBox(),d=Math.max(b.width,b.height)+24;v.setAttribute('viewBox',`${b.x+b.width/2-d/2} ${b.y+b.height/2-d/2} ${d} ${d}`);}
    if(typeof IntersectionObserver==='function'){
      const io=new IntersectionObserver(ds=>{for(const e of ds)if(!the.isConnected||e.isIntersecting&&e.intersectionRatio>=.25){if(the.isConnected)doCuaHang('web_ch_xem_goi',{goi});io.disconnect();}},{threshold:.25});io.observe(the);
    }
    return the;
  }
  function gioiThieuGoi(h){
    const muc=document.createElement('section');muc.dataset.trangTri='';const t=document.createElement('h3');t.textContent='Gói trang trí';muc.append(t);h.append(muc);
    for(const goi of goiTrangTri.filter(g=>GOI_INFO[g]&&(coGoi(g)||conBan(g)))){
      const the=theGoi(muc,goi,coGoi(goi)?'Bạn đã có gói này':'Mua sau khi mở bản đầy đủ',()=>{
        (h.closest('.web-hop')||h).querySelector('[data-mo-day-du]')?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
      });the.querySelector('header').insertAdjacentHTML('beforeend',bieuTuong('khoa'));
    }
  }
  let daMoiThem=false;
  function moiThem(hop=null){
    try{if(localStorage.getItem('day-tro-web-moi-them')==='1')return;}catch{}
    if(daMoiThem)return;
    const mua=window.MuaLeWeb?.muaLe(),ds=[mua?.goi,'meo_cung',...goiTrangTri].filter((g,i,a)=>g&&a.indexOf(g)===i&&!coGoi(g)&&conBan(g)).slice(0,2);
    if(!ds.length)return;daMoiThem=true;try{localStorage.setItem('day-tro-web-moi-them','1');}catch{}
    const h=hop?.isConnected?hop:bang('Cảm ơn bạn đã ủng hộ!');h.parentNode.id='webMoiThem';
    for(const goi of ds)theGoi(h,goi,'Mua · '+W.GIA[goi].toLocaleString('vi-VN')+'đ',()=>{doCuaHang('web_moi_them',{goi,bam:'mua'});bamMua(goi);});
    nut(h,'Để sau',()=>{for(const goi of ds)doCuaHang('web_moi_them',{goi,bam:'de_sau'});dong();tiepHang();},'lai');
  }
  // #50: người hết thử thấy chính căn phòng mình đã bày và số liệu ván, ngay trên nút mua.
  css.textContent+=`.web-van{background:#f8efdf;border-radius:12px;padding:8px 10px;margin:10px 0;text-align:center}.web-van h3{margin:0 0 4px;font-size:16px}.web-van img{display:block;width:100%;max-height:120px;object-fit:contain;margin:0 auto 6px;border-radius:8px}.web-van ul{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;font-size:11px;line-height:1.3}.web-van li b{display:block;font-size:14px;white-space:nowrap}`;
  function anhPhong(){
    const goc=document.getElementById('phong');
    if(!goc?.childElementCount||!goc.viewBox?.baseVal?.width)return null;
    const sv=(window.PhongZoom?.tamTat||(f=>f()))(()=>goc.cloneNode(true));
    sv.insertAdjacentHTML('afterbegin','<style>'+[...document.querySelectorAll('style')].map(x=>x.textContent).join('\n')+'</style>');
    const vb=sv.viewBox.baseVal;sv.setAttribute('width',600);sv.setAttribute('height',Math.round(600*vb.height/vb.width));
    const img=new Image();img.alt='';img.decoding='async';
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(sv));
    return img;
  }
  function vanCuaBan(h){
    if(typeof st==='undefined'||!st||!Array.isArray(st.phong)||h.querySelector('[data-van-cua-ban]'))return;
    const hop=document.createElement('section');hop.className='web-van';hop.dataset.vanCuaBan='';
    const t=document.createElement('h3');t.textContent='Dãy trọ bạn đang giữ';hop.append(t);
    try{const img=anhPhong();if(img)hop.append(img);}catch{ /* Không chụp được phòng thì vẫn hiện số liệu. */ }
    const ds=document.createElement('ul');hop.append(ds);
    const o=(so,nhan)=>{const li=document.createElement('li');const b=document.createElement('b');b.textContent=so;li.append(b,nhan);ds.append(li);};
    o(String(st.thang),'tháng');
    o(st.phong.slice(0,6).filter(p=>p.mo).length+'/6','phòng');
    if(Number.isFinite(st.tien))o(typeof gon==='function'?gon(st.tien):st.tien.toLocaleString('vi-VN')+'đ','trong két');
    if(typeof saoDay==='function'&&typeof veSao==='function')o(veSao(saoDay()),'uy tín');
    h.append(hop);
  }
  function conCho(h){
    const hop=document.createElement('section');hop.className='web-con-cho';hop.dataset.conCho='';const t=document.createElement('h3');t.textContent='Còn chờ bạn';hop.append(t);h.append(hop);
    const phong=Array.isArray(st?.phong)?st.phong:[],con=6-phong.slice(0,6).filter(p=>p.mo).length;
    const dong=(icon,noiDung)=>{const p=document.createElement('p');p.innerHTML=bieuTuong(icon);const s=document.createElement('span');s.textContent=noiDung;p.append(s);hop.append(p);};
    hop.dataset.phong=String(con);dong('nha',con?con+' phòng nữa chưa mở':'Bạn đã mở đủ 6 phòng trọ');
    if(!phong[6]?.mo)dong('nha','Tiệm bánh hoặc quán trà sữa');
    dong('chiaKhoa',phong[7]?.mo?'Bạn đã có căn hộ riêng':'Căn hộ riêng 60 triệu');dong('qua','Noel, Tết ở xóm trọ');
  }
  // #78 màn mua gọn: 1 nút chính, nói rõ mua xong được gì, số người đã mở (số thật trong cau-hinh-web.json),
  // các gói khác gấp vào "Xem thêm gói". Số liệu 30/10–13/11: máy chỉ tạo 1 đơn trả 7%, combo 39k trả 9% < 19k 16%.
  css.textContent+=`.web-loi-ich{list-style:none;padding:0;margin:10px 0 0;font-size:13px;line-height:1.45}.web-loi-ich li{padding-left:20px;position:relative;margin:2px 0}.web-loi-ich-gon{display:flex;flex-wrap:wrap;gap:2px 14px;justify-content:center;margin:6px 0 0}.web-loi-ich-gon li{margin:0}.web-loi-ich li::before{content:'✓';position:absolute;left:2px;color:#3d7a2a;font-weight:700}.web-hop .web-da-mo{text-align:center;font-size:13px;color:#5b4a3a;margin:-6px 0 8px}.web-them-goi{border-top:1px dashed #b99b80;margin:10px 0;padding-top:4px}.web-them-goi>summary{cursor:pointer;text-align:center;font-weight:700;min-height:44px;display:flex;align-items:center;justify-content:center;color:#7a4a25;font-size:14px;line-height:1.35}`;
  const LOI_ICH=['Chơi tiếp không giới hạn, đúng ván bạn đang chơi','Mở thêm phòng, tiệm bánh, căn hộ riêng theo tiến độ','Trả một lần, dùng mãi, không trừ tiền hằng tháng'];
  // gon: màn hết lượt ngày đã dài, chỉ giữ 2 ý ngắn để nút 19k vẫn thấy ngay trên điện thoại.
  const LOI_ICH_GON=['Chơi không giới hạn, đúng ván này','Trả một lần, dùng mãi'];
  function loiIch(h,gon=false){
    if(h.querySelector('[data-loi-ich]'))return;
    const ul=document.createElement('ul');ul.className='web-loi-ich'+(gon?' web-loi-ich-gon':'');ul.dataset.loiIch='';
    for(const s of gon?LOI_ICH_GON:LOI_ICH){const li=document.createElement('li');li.textContent=s;ul.append(li);}
    h.append(ul);
  }
  // Chỉ hiện khi có số thật trong cấu hình; làm tròn xuống hàng chục để không nói quá.
  function daMo(h){
    const n=Math.floor(Number(cauHinh.daMoDayDu)/10)*10;
    if(!(n>=20)||h.querySelector('[data-da-mo]'))return;
    chu(h,'Hơn '+n+' chủ trọ đã mở bản đầy đủ','web-da-mo').dataset.daMo='';
  }
  function thuGon(h,lam){
    const d=document.createElement('details');d.className='web-them-goi';d.dataset.themGoi='';
    const s=document.createElement('summary');s.textContent='Xem thêm gói: Trọn bộ, Combo Tết, gói trang trí';d.append(s);h.append(d);
    lam(d);
    if(!d.querySelector('.nut,.web-goi-card')){d.remove();return null;}
    if(muaSomCon()&&d.querySelector('.web-mua-som'))s.textContent+=' (quà mua sớm đến 30/11)';
    d.addEventListener('toggle',()=>{if(d.open)doWeb('web_xem_them_goi');});
    return d;
  }
  function nutChinh(h,gon=false){
    loiIch(h,gon);
    const b=nut(h,'Mở bản đầy đủ · 19.000đ',()=>bamMua('web_day_du'));b.dataset.moDayDu='';
    daMo(h);
    return b;
  }
  // Đổi đơn chờ sang gói khác. Hỏi máy chủ trước: đơn cũ đã nhận tiền thì
  // mở quyền đơn cũ, không tạo đơn mới (tránh người đã chuyển phải trả lần nữa).
  async function doiGoi(cu,goiMoi) {
    const h=bang('Đổi gói'),phien=luot;chu(h,'Đang kiểm tra đơn '+cu.ma+'…');
    try {
      const k=await api('/api/don/'+cu.ma);if(phien!==luot)return;
      if(k.daTra){
        const quyen=await api('/api/don/'+cu.ma+'/khoi-phuc',{maMay:await maMay()});if(phien!==luot)return;
        if(!quyen.daTra)throw Error('Chưa xác nhận được đơn cũ');
        moQuyen(quyen.goi,{maDayDu:cu.ma},'tu_dong');return;
      }
    } catch(e) {
      if(phien!==luot)return;h.lastChild.remove();
      chu(h,'Chưa kiểm tra được đơn '+cu.ma+'. Thử lại sau ít phút nhé.','web-loi');dongNut(h,true);return;
    }
    localStorage.removeItem(K_DON);
    return bamMua(goiMoi);
  }
  function chonBanDayDu(daHet) {
    if(dayDu())return;
    const het=daHet||(st?.thang>=MIEN_PHI);
    // Nhóm B mở từ Cửa hàng: mai vẫn chơi miễn phí được, không nói là đã hết.
    const conMienPhi=!daHet&&het&&nhomHienTai()==='B';
    // #94: nhóm B (chặn theo ngày) ghi đúng luật thật: MIEN_PHI tháng đầu + mỗi ngày 1 lượt tháng (luotNgay), mở lại 0:00 giờ máy.
    const moiNgay=nhomHienTai()==='B',luatNgay=MIEN_PHI+' tháng đầu chơi thoải mái, sau đó mỗi ngày chơi thêm 1 tháng (mở lại lúc 0:00). ';
    const h=bang(conMienPhi?'Mở bản đầy đủ':het?'Hết bản chơi thử rồi!':moiNgay?'Bạn đang chơi miễn phí':'Bạn đang chơi miễn phí '+MIEN_PHI+' tháng đầu');h.parentNode.id='hetBanThu';
    chu(h,conMienPhi?'Mỗi ngày bạn vẫn chơi miễn phí thêm 1 tháng (mở lại lúc 0:00). Mở bản đầy đủ để chơi không giới hạn, tiếp tục đúng ván này. Các gói trang trí mua riêng.':het?'Bạn đã giữ dãy trọ của bà qua '+MIEN_PHI+' tháng đầu. Mở bản đầy đủ trên web để chơi tiếp ván này. Các gói trang trí mua riêng.':(moiNgay?luatNgay:'')+'Mở bản đầy đủ bất cứ lúc nào để chơi không giới hạn. Các gói trang trí mua riêng.');
    if(het){vanCuaBan(h);conCho(h);}
    nutChinh(h);
    thuGon(h,d=>{khoiCombo(d);gioiThieuGoi(d);(W.themVaoManMua||[]).forEach(f=>{try{f(d,{dayDu:false});}catch{}});});
    nut(h,'Đã mua? Khôi phục bằng mã đơn',moKhoiPhuc,'lai');
    lienKet(h,'Vào nhóm Xóm Trọ','https://www.facebook.com/groups/xomtrowarmjar');
    nut(h,'Đóng, xem dãy trọ',()=>{dong();tiepHang();if(daHet&&!dayDu())window.dispatchEvent(new Event('webDongHetBanThu'));},'lai');
    chanMua(h);
    nut(h,'Chơi lại từ đầu',()=>{if(confirm('Chơi lại sẽ xoá ván hiện tại. Bạn chắc chứ?')){localStorage.removeItem('day-tro-cua-toi-v2');location.reload();}},'lai');
  }
  function hetBanThu() {if(dayDu())return;if(!daDoHetBanThu){daDoHetBanThu=true;doWeb('het_ban_thu');}chonBanDayDu(true);}
  window.moHetBanThu=hetBanThu;
  window.moHetLuotNgay=()=>nghiHomNay();
  const hetCu=hetThang;
  function nghiHomNay(){
    if(document.getElementById('hetLuotNgay'))return;
    const h=bang('Hôm nay dãy trọ nghỉ rồi');h.parentNode.id='hetLuotNgay';
    chu(h,'Mai quay lại chơi tiếp tháng '+(st.thang+1)+' nhé — hoặc mở bản đầy đủ để chơi thoải mái (19.000đ).');
    chu(h,'Mai có khách mới. Hôm nay bạn vẫn xem và trang trí phòng được nha.');
    vanCuaBan(h);
    nutChinh(h,true);
    thuGon(h,khoiCombo);
    nut(h,'Mai chơi tiếp',()=>{dong();tiepHang();},'lai');doWeb('ab_het_luot_ngay');
    if(!daDoHetBanThu){daDoHetBanThu=true;doWeb('het_ban_thu');}
  }
  hetThang=function(...a){if(st?.thang>=MIEN_PHI&&!dayDu()){
    if(nhomHienTai()!=='B'){hetBanThu();return;}
    // Đợt 2: tháng bạn bè tặng (web-ru-ban.js) dùng khi hết lượt hôm nay.
    if(!luotNgay()&&!window.RuBanWeb?.dungThuong?.()){nghiHomNay();return;}
  }return hetCu(...a);};
  const sangCu=sangThang;
  sangThang=function(...a){const truoc=st?.thang;const r=sangCu(...a);if(quyTac&&nhomHienTai()==='B'&&!dayDu()&&truoc>=MIEN_PHI&&st.thang>truoc)luotNgay(true);return r;};
  const batDauCu=batDau;
  batDau=function(...a){try{localStorage.removeItem(khoaLuot);}catch{}return batDauCu(...a);};
  // Chặn ở đầu hetThang khi thang >= MIEN_PHI.
  const cuaHangCu=moCuaHang;
  moCuaHang=function(){
    // Chưa mở bản đầy đủ: cho chọn 19k hoặc combo, không tạo đơn ngay.
    if(!dayDu()){chonBanDayDu(false);return;}
    cuaHangCu();const noi=document.getElementById('chNoi');
    for(const g of W.GOI_TRANG_TRI.filter(g=>g.mua&&GOI_INFO[g.id])){
      noi.querySelector('[data-hinh-goi="'+g.id+'"]')?.closest('.nv')?.remove();
      if(coGoi(g.id)||conBan(g.id)){const the=theGoi(noi,g.id,coGoi(g.id)?'Bạn đã có gói này':'Mua · '+W.GIA[g.id].toLocaleString('vi-VN')+'đ',()=>bamMua(g.id));if(coGoi(g.id))the.querySelector('button').disabled=true;noi.prepend(the);}
    }
    khoiNangTronBo(noi);
    (W.themVaoManMua||[]).forEach(f=>{try{f(noi,{dayDu:true});}catch{}});
    document.querySelector('#chNoi [data-hinh-goi="khong_quang_cao"]')?.closest('.nv').remove();
    document.querySelectorAll('#chNoi [data-goi]').forEach(b=>{b.disabled=coGoi(b.dataset.goi)||!conBan(b.dataset.goi);b.textContent=coGoi(b.dataset.goi)?'Bạn đã có gói này':!conBan(b.dataset.goi)?'Đã hết mùa bán':'Mua · '+W.GIA[b.dataset.goi].toLocaleString('vi-VN')+'đ';});
  };
  W.moGoi=goi=>{if(Object.hasOwn(W.GIA,goi))bamMua(goi);};
  // 15/11: nút "Xem gói…" mở thẻ giới thiệu gói trước; bấm Mua mới tạo đơn và hiện mã QR.
  W.xemGoi=goi=>{
    const g=goi==='combo_tet'?'goi_tet':goi;
    if(!Object.hasOwn(W.GIA,goi)||typeof GOI_INFO==='undefined'||!GOI_INFO[g]){W.moGoi(goi);return;}
    doCuaHang('web_xem_goi',{goi:g});
    const h=bang(GOI_INFO[g].ten.trim());
    if(coGoi(g)){chu(h,'Bạn đã có gói này rồi. Đồ trong gói nằm ở tiệm, bày lúc nào cũng được.');dongNut(h);return;}
    const kemDayDu=!dayDu()&&g==='goi_tet'&&conBan('combo_tet');
    const muaGoi=kemDayDu?'combo_tet':g;
    const the=theGoi(h,g,(kemDayDu?'Mua kèm Bản đầy đủ · ':'Mua · ')+W.GIA[muaGoi].toLocaleString('vi-VN')+'đ',()=>bamMua(muaGoi));
    const gia=the.querySelector('.web-gia-goi');
    if(kemDayDu&&gia)gia.textContent='Gói Tết + Bản đầy đủ: '+W.GIA.combo_tet.toLocaleString('vi-VN')+'đ (mua riêng '+(W.GIA.goi_tet+W.GIA.web_day_du).toLocaleString('vi-VN')+'đ)';
    if(kemDayDu)chu(h,'Gói Tết dùng cùng Bản đầy đủ, nên mua chung được cả hai.');
    else if(!dayDu())chu(h,'Gói này dùng cùng Bản đầy đủ. Bấm Mua sẽ có hướng dẫn mở Bản đầy đủ trước.');
    nut(h,'Để sau',()=>{dong();tiepHang();},'lai');
  };
  // #79: module thẻ/lì xì dùng chung khung bảng và thẻ gói.
  W.uiMua={bang,chu,nut,dongNut,dayDu,theGoi,moKhoiPhuc,doWeb};
  document.getElementById('nutCH').addEventListener('click',e=>{e.stopImmediatePropagation();if(!dayDu())chonBanDayDu(false);else moCuaHang();},true);
  document.getElementById('chNoi').addEventListener('click',e=>{const b=e.target.closest('[data-goi]');if(b){e.stopImmediatePropagation();bamMua(b.dataset.goi);}},true);
  const caiDat=document.getElementById('cdXong').parentNode;
  css.textContent+=`.web-ung-ho{padding:16px;font-size:13px}.web-ung-ho h2{font-size:21px}.web-muc-ung-ho{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0}.web-muc-ung-ho button{min-height:60px;padding:6px;border:1px solid #a58669;border-radius:10px;background:#fff8ee;color:#543b24;font:inherit;font-size:12px;line-height:1.4}.web-muc-ung-ho button[aria-pressed=true]{background:#f8e4ba;border:2px solid #76543c;font-weight:700}.web-ung-ho input{font-size:13px;min-height:44px;margin:2px 0}.web-ung-ho label{display:block;font-size:12px}.web-ung-ho [role=status]:empty{display:none}.web-ung-ho .web-qr{padding:8px;margin:6px auto}.web-ung-ho .web-qr img,.web-ung-ho .web-qr canvas{width:144px;height:144px}.web-ung-ho-qr p{font-size:12px;margin:2px 0}.web-ung-ho .nut{margin:6px 0}.web-ung-ho .lai{margin:0 auto}`;
  async function moUngHo() {
    doWeb('web_ung_ho_mo');const h=bang('Ủng hộ Warm Jar'),p=luot;
    h.classList.add('web-ung-ho');await sanSang;if(p!==luot)return;
    chu(h,'Thích game thì mời mình ly trà sữa nha. Không bắt buộc, chơi game là vui rồi.');
    // #94: bước giới thiệu trước, bấm "Ủng hộ" mới hiện mức + QR; không chọn sẵn mức nào.
    const gt=document.createElement('div');gt.className='web-ung-ho-gt';h.append(gt);
    chu(gt,'Ủng hộ là tùy tâm, không mở khoá gì trong game.');
    chu(gt,dayDu()?'Bạn đã có Bản đầy đủ rồi, ủng hộ chỉ là lời cảm ơn nhóm làm game.':'Khác với Bản đầy đủ '+W.GIA.web_day_du.toLocaleString('vi-VN')+'đ trong Cửa hàng (mở chơi không giới hạn).');
    nut(gt,'Ủng hộ',()=>{if(p===luot)buoc2();});dongNut(gt);
    function buoc2(){
    gt.remove();
    const muc=document.createElement('div');muc.className='web-muc-ung-ho';muc.setAttribute('role','group');muc.setAttribute('aria-label','Chọn mức ủng hộ');h.append(muc);
    const ds=[];
    for(const [tien,nhan] of [[10000,'🧋 Ly trà đá · 10.000đ'],[20000,'🧋 Ly trà sữa · 20.000đ'],[50000,'🍜 Tô bún · 50.000đ']]){
      const b=nut(muc,nhan,()=>{o.value='';bao.textContent='';o.removeAttribute('aria-invalid');chon(tien,tien);},'');b.dataset.muc=String(tien);ds.push(b);
    }
    const nhan=document.createElement('label');nhan.textContent='Tự nhập số khác (5.000–500.000đ)';h.append(nhan);
    const o=document.createElement('input');o.type='number';o.inputMode='numeric';o.min='5000';o.max='500000';o.step='1';o.setAttribute('aria-label','Tự nhập số khác');nhan.append(o);
    const bao=chu(h,'','web-loi');bao.setAttribute('role','status');
    const qr=document.createElement('div');qr.className='web-ung-ho-qr';h.append(qr);chu(qr,'Chọn một mức ở trên để hiện mã QR.','web-ghichu');
    function chon(tien,loai,doLuot=true){
      ds.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.muc)===loai)));
      qr.replaceChildren();hienQR(qr,nganHang,tien,'UNG HO WARMJAR',true,'Số tiền: ');
      if(doLuot)doWeb('web_ung_ho_chon',{muc:loai});
    }
    function docTien(){const tien=Number(o.value);return /^\d+$/.test(o.value)&&Number.isSafeInteger(tien)&&tien>=5000&&tien<=500000?tien:null;}
    o.oninput=()=>{const tien=docTien(),dung=tien!==null;bao.textContent=dung||!o.value?'':'Bạn nhập số nguyên từ 5.000đ đến 500.000đ nhé';o.setAttribute('aria-invalid',String(!dung&&!!o.value));if(dung)chon(tien,'tu_nhap',false);};
    o.onchange=()=>{o.oninput();if(docTien()!==null)doWeb('web_ung_ho_chon',{muc:'tu_nhap'});};
    if(cauHinh.kofi)lienKet(h,'Ủng hộ qua Ko-fi',cauHinh.kofi);dongNut(h);
    }
  }
  const ungHo=nut(caiDat,'Ủng hộ Warm Jar',moUngHo,'lai');
  ungHo.innerHTML=bieuTuong('qua')+'<span>Ủng hộ Warm Jar</span>';
  nut(caiDat,'Khôi phục bản web / mã đã mua',moKhoiPhuc,'lai');
  nut(caiDat,'Hướng dẫn mua',huongDanMua,'lai');
  dieuKhoan(caiDat);
  let yen=0,daHien=false;
  setInterval(()=>{if(nhomHienTai()==='B'||dayDu()||daHien||document.querySelector('.web-bang'))return;yen=st?.thang>=MIEN_PHI&&!document.querySelector('.phu.hien:not(#moDau)')?yen+1:0;if(yen>=3){daHien=true;hetBanThu();}},1000);
  sanSang.then(()=>{
    const p=document.createElement('p');p.id='webMienPhi';p.style.cssText='font-size:13px;line-height:1.5;margin:8px 0';
    p.textContent=nhomHienTai()==='B'?'Mỗi ngày chơi miễn phí, mở đầy đủ để chơi không giới hạn':MIEN_PHI+' tháng đầu miễn phí';
    document.getElementById('nutMo')?.parentNode.append(p);
    if(trongApp){let daNhac=false;try{daNhac=sessionStorage.getItem('day-tro-web-nhac-app')==='1';sessionStorage.setItem('day-tro-web-nhac-app','1');}catch{}if(!daNhac)nhacTrongApp(p.parentNode);}
  });
  void maMay();
  sanSang.then(async()=>{
    const d=doc(K_DON);if(!d||!Object.hasOwn(W.GIA,d.goi)||!/^DT[A-HJ-NP-Z2-9]{6}$/.test(d.ma))return;
    if(!W.thanhToanDe){void mua(d.goi);return;}
    try{
      const k=await api('/api/don/'+d.ma);
      if(doc(K_DON)?.ma!==d.ma)return;
      if(k.daTra){const quyen=await api('/api/don/'+d.ma+'/khoi-phuc',{maMay:await maMay()});if(quyen.daTra&&quyen.goi===d.goi)moQuyen(d.goi,{maDayDu:d.ma},'tu_dong');}
      else if(!Number.isFinite(d.hetHan)||Date.now()>hanMo(d,k)){try{localStorage.removeItem(K_DON);}catch{}W.thanhToanDe.nhacDon('',()=>mua(d.goi),true,true,goiChu(d.goi));}
      // #93: quá 30 phút nhưng còn trong 24 giờ thì giữ đơn trên máy và tiếp tục kiểm ngầm.
      else if(k.hetHan||Date.now()>=d.hetHan){theoDoiNen(d);W.thanhToanDe.nhacDon(d.ma,()=>mua(d.goi),true,false,goiChu(d.goi));}
      else {theoDoiNen(d);W.thanhToanDe.nhacDon(d.ma,()=>mua(d.goi),true,false,goiChu(d.goi));}
    }catch{if(doc(K_DON)?.ma===d.ma){theoDoiNen(d);W.thanhToanDe.nhacDon(d.ma,()=>mua(d.goi),false,false,goiChu(d.goi));}}
  });
})();
