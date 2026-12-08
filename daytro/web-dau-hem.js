// #83 D chỉ web: Đầu hẻm — mở ở tháng thuê thứ 3. Nạp sau web-vuon-rau.js, web-phoi-do.js.
// 3 điểm: Sạp rau (bán rau vườn giá hơn), Tiệm giặt (nhận thêm mẻ phơi đồ), Quán nước (mỗi ngày 1 chuyện xóm).
// Không thêm hệ thống tiền mới: chỉ nối A/B/C. Người chưa mua vẫn vào được, không khoá sau thanh toán.
(() => {
  'use strict';
  const C=window.CozyWeb;if(!C)return;
  const {doc,luu,ghi,ngayKhoa,soNgay,el,nut,daVao,thang}=C;
  const HE_SO=C.TIEN.heSoSap,THANG_MO=2;   // st.thang 0-based: 2 = tháng thuê thứ 3
  const CHUYEN=[
    'Bà Tư đầu hẻm khoe mèo nhà mới đẻ ba con, ai xin thì ghé lấy.',
    'Nghe nói có cô giáo mới về trường gần đây, đang hỏi phòng trọ yên tĩnh.',
    'Thằng Tí nhà số 5 thi đậu cấp ba, cả hẻm được ăn chè.',
    'Tối qua cúp điện, cả hẻm kéo ghế ra đầu ngõ hóng mát, vui như Tết.',
    'Anh xe ôm kể có hai bạn sinh viên đang tìm phòng gần chợ.',
    'Chị bánh mì đầu hẻm mới có món xíu mại, sáng nào cũng hết sớm.',
    'Cô Năm sạp rau dặn: rau nhà trồng mang ra đây cô mua giá cao.',
    'Ông Sáu sửa xe nói mấy bữa nay gió to, phơi đồ nhớ kẹp chặt.',
    'Có đám cưới cuối hẻm, nhà nào cũng được mời ăn cỗ.',
    'Con mèo mướp quen ghé quán mỗi sáng, ai cũng cho miếng cá.',
    'Nghe đồn tháng sau phường sửa đèn đường, đi đêm khỏi sợ tối.',
    'Bé Na tập đàn bài mới, chiều nào cả hẻm cũng được nghe.'
  ];
  const docH=()=>doc('hem');
  // Đã mở thì giữ luôn (cozy: không mất chỗ đã khám phá).
  function mo(){
    if(!daVao()||!C.bat('hem'))return false;
    const v=docH();if(v.mo)return true;
    if(thang()<THANG_MO)return false;
    v.mo=ngayKhoa();luu('hem',v);ghi('web_hem_mo',{});return true;
  }
  const chuyenHomNay=()=>CHUYEN[((soNgay(ngayKhoa())%CHUYEN.length)+CHUYEN.length)%CHUYEN.length];
  // Rau người chơi đã hái mang ra sạp (giỏ) bày lên mặt sạp; giỏ trống thì có bảng chờ.
  const MAU_RAU={muong:'#7fb35f',ca:'#d9442b',ot:'#e0321f'};
  function rauSap(){
    const ds=Object.entries(gio()).flatMap(([k,n])=>Array(Math.min(4,n||0)).fill(k)).slice(0,6);
    if(!ds.length)return '<rect x="26" y="74" width="58" height="12" rx="2" fill="#fff8ee"/><text x="55" y="83" text-anchor="middle" font-size="8" fill="#5b4330">chờ rau nhà bạn</text>';
    return ds.map((k,i)=>k==='muong'?`<path data-rau-sap="${k}" d="M${26+i*11} 86 q2 -14 0 -18 M${30+i*11} 86 q1 -12 3 -16" stroke="${MAU_RAU[k]}" stroke-width="3" fill="none"/>`:`<circle data-rau-sap="${k}" cx="${30+i*11}" cy="82" r="5" fill="${MAU_RAU[k]}"/>`).join('');
  }
  function gio(){const v=C.doc('rau');return v.gio&&typeof v.gio==='object'?v.gio:{};}
  const tienGio=()=>Object.entries(gio()).reduce((s,[k,n])=>s+Math.round((window.RauWeb?.HAT[k]?.gia||0)*HE_SO)*(n||0),0);
  function banGio(){
    const v=C.doc('rau'),t=tienGio();if(!t)return 0;
    v.gio={};if(!C.luu('rau',v))return 0;
    doiTien(t,'+'+dong(t)+' Cô Năm mua rau');return t;
  }
  let diem=null;
  function bam(d){diem=d;ghi('web_hem_diem',{diem:d});if(d==='quan'){const v=docH();if(v.quan!==ngayKhoa()){v.quan=ngayKhoa();luu('hem',v);}}C.veLai();}
  const canh=()=>`<svg viewBox="0 0 320 150" class="g83-hem" aria-hidden="true"><rect width="320" height="150" fill="#f3e3c3"/><path d="M110 150 L140 40 H180 L210 150Z" fill="#cdbb9a"/>
<g><rect x="6" y="40" width="98" height="80" fill="#e8c9a0" stroke="#7a5a3e" stroke-width="2"/><path d="M0 44 L55 18 L110 44Z" fill="#b0472f"/><rect x="18" y="86" width="74" height="22" fill="#a67a4c"/>${rauSap()}<g class="g83-mai"><path d="M10 46 H100 L96 56 H14Z" fill="#e9b949"/><path d="M14 56 q7 6 14 0 q7 6 14 0 q7 6 14 0 q7 6 14 0 q7 6 14 0 q7 6 14 0" fill="#e9b949"/></g><text x="55" y="66" text-anchor="middle" font-size="13" font-weight="700" fill="#3b2f25">Sạp rau</text></g>
<g><rect x="216" y="36" width="98" height="84" fill="#d6e4ea" stroke="#7a5a3e" stroke-width="2"/><path d="M210 40 L265 14 L320 40Z" fill="#6b8fa8"/><circle cx="265" cy="92" r="16" fill="#fff" stroke="#5b4330" stroke-width="3"/><circle cx="265" cy="92" r="9" fill="#9cc9dc"/><text x="265" y="64" text-anchor="middle" font-size="13" font-weight="700" fill="#3b2f25">Tiệm giặt</text></g>
<g><rect x="128" y="96" width="64" height="30" rx="4" fill="#a67a4c"/><rect x="132" y="84" width="56" height="10" fill="#e9b949"/><circle cx="118" cy="128" r="7" fill="#d94f3d"/><circle cx="202" cy="128" r="7" fill="#d94f3d"/><path d="M118 52 H202" stroke="#5b4330" stroke-width="1.2"/>${[132,160,188].map((x,i)=>`<g class="g83-den" style="transform-origin:${x}px 52px;animation-delay:${i*.4}s"><path d="M${x} 52 V58" stroke="#5b4330"/><ellipse cx="${x}" cy="64" rx="7" ry="8" fill="#d9442b"/><rect x="${x-3}" y="71" width="6" height="3" fill="#e9b949"/></g>`).join('')}<text x="160" y="80" text-anchor="middle" font-size="13" font-weight="700" fill="#3b2f25">Quán nước</text></g>
<path d="M140 40 Q160 30 180 40" stroke="#5b4330" stroke-width="1.5" fill="none"/>
<g transform="translate(150 150)"><g class="g83-di"><g class="g83-buoc"><circle cx="0" cy="-34" r="6" fill="#f0c9a0"/><path d="M-6 -40 h12 l-2 -4 h-8z" fill="#d9a066"/><rect x="-6" y="-28" width="12" height="16" rx="3" fill="#7aa6c2"/><path d="M-3 -12 l-2 12 M3 -12 l2 12" stroke="#5b4330" stroke-width="3"/></g></g></g>
<g transform="translate(178 146)"><g class="g83-di2"><g class="g83-buoc"><circle cx="0" cy="-30" r="5" fill="#e8b98c"/><rect x="-5" y="-25" width="10" height="13" rx="3" fill="#c08497"/><path d="M-2 -12 l-2 10 M2 -12 l2 10" stroke="#5b4330" stroke-width="2.5"/></g></g></g></svg>`;
  function veHem(noi){
    const k=el('div','g83-hem-khung');k.innerHTML=canh();noi.append(k);
    const h=el('div','g83-hang');
    for(const [d,ten] of [['sap','Sạp rau'],['giat','Tiệm giặt'],['quan','Quán nước']]){
      const b=nut(ten,()=>bam(d),'g83-nut'+(diem===d?'':' g83-nhe'));b.dataset.hem=d;h.append(b);
    }
    noi.append(h);
    const ct=el('div','g83-hem-ct');noi.append(ct);
    if(diem==='sap'){
      const g=gio(),ds=Object.entries(g).filter(([,n])=>n>0).map(([k2,n])=>n+' '+(window.RauWeb?.HAT[k2]?.ten||k2).toLowerCase());
      ct.append(el('p','g83-chu','Cô Năm: "Rau nhà trồng cô mua giá hơn 50%."'));
      const da=Object.entries(C.doc('rau').daHai||{}).filter(([,n])=>n>0).map(([k2,n])=>n+' '+(window.RauWeb?.HAT[k2]?.ten||k2).toLowerCase());
      if(da.length)ct.append(el('p','g83-chu','Bạn đã hái: '+da.join(', ')+'.'));
      ct.append(el('p','g83-chu',ds.length?'Giỏ của bạn: '+ds.join(', ')+'.':'Giỏ đang trống. Rau chín thì chọn "Ra sạp" để mang ra đây.'));
      const hh=el('div','g83-hang');
      if(ds.length){const b=nut('Bán cả giỏ · '+dong(tienGio()),()=>{const t=banGio();if(t)C.veLai();});b.dataset.banGio='1';hh.append(b);}
      const v=nut('Ra vườn rau',()=>C.mo('vuon'),'g83-nut g83-nhe');v.dataset.den='vuon';hh.append(v);ct.append(hh);
    }else if(diem==='giat'){
      const con=window.PhoiDoWeb?.conLai()||0;
      ct.append(el('p','g83-chu','Chị Hoa tiệm giặt: "Đông khách quá, mỗi ngày nhờ bạn phơi thêm một mẻ nha."'));
      ct.append(el('p','g83-chu',con?`Hôm nay còn ${con} mẻ đồ chờ phơi.`:'Hôm nay phơi xong hết rồi.'));
      if(con){const hh=el('div','g83-hang'),b=nut('Nhận đồ phơi',()=>{diem=null;C.mo('phoi');window.PhoiDoWeb?.batDau();C.veLai();},'g83-nut');b.dataset.den='phoi';hh.append(b);ct.append(hh);}
    }else if(diem==='quan'){
      ct.append(el('p','g83-chu','Chú Bảy quán nước kể:'));
      ct.append(el('p','g83-chu g83-chuyen','"'+chuyenHomNay()+'"'));
      ct.append(el('p','g83-chu g83-mo','Mai ghé nghe chuyện mới.'));
    }else ct.append(el('p','g83-chu','Đầu hẻm đông vui. Chọn một chỗ để ghé.'));
  }
  const css=document.createElement('style');
  css.textContent='#gocNha .g83-di{animation:g83di 14s linear infinite}#gocNha .g83-di2{animation:g83di2 19s linear infinite}#gocNha .g83-buoc{animation:g83buoc .5s ease-in-out infinite alternate}#gocNha .g83-den{animation:g83dua 2.4s ease-in-out infinite alternate}#gocNha .g83-mai{animation:g83mai 3s ease-in-out infinite alternate;transform-origin:55px 46px}@keyframes g83di{from{transform:translateX(-30px)}50%{transform:translateX(50px)}to{transform:translateX(-30px)}}@keyframes g83di2{from{transform:translateX(37px)}50%{transform:translateX(-70px)}to{transform:translateX(37px)}}@keyframes g83buoc{to{transform:translateY(-2px)}}@keyframes g83dua{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}@keyframes g83mai{to{transform:skewX(-4deg)}}#gocNha .g83-hem{display:block;width:100%;height:auto;border:3px solid #8a6240;border-radius:10px;box-sizing:border-box}#gocNha .g83-chuyen{font-style:italic;background:#fffdf6;border:1.5px dashed #bc8c45;border-radius:10px;padding:8px}';
  document.head.append(css);
  // Không hiện tab khi chưa tới tháng 3 (khoa trả '' và mo() false).
  C.dangKy({ma:'hem',co:'hem',ten:'🏘️ Đầu hẻm',gioi:'Đầu hẻm mới mở: bán rau ở sạp, nhận đồ tiệm giặt, nghe chuyện ở quán nước.',mo,khoa:()=>'',ve:veHem,roi:()=>{diem=null;},
    san:()=>docH().quan!==ngayKhoa(),
    nhac:()=>docH().mo&&docH().quan!==ngayKhoa()?'🏘️ Quán nước đầu hẻm có chuyện mới hôm nay':''});
  window.HemWeb={HE_SO,THANG_MO,mo,chuyenHomNay,tienGio,banGio,CHUYEN};
})();
