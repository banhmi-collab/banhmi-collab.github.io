// #86 Xóm mẫu (chỉ web, Thảo chốt 20/11/2026) — thay #67 Xóm trọ có máy chủ.
// Chỉ xem phòng Warm Jar bày sẵn (+ phòng Thảo chọn trong cau-hinh-web.json → xomTro: [{ten, link}]).
// KHÔNG gọi máy chủ, không đăng phòng, không tặng quà giữa người chơi: bỏ tương tác người–người (NĐ 147/2024).
// Giữ 3 món TREO của #67 (chỉ số ván cũ; ai đã nhận vẫn còn) và phần sửa nút Trang trí.
(() => {
  'use strict';
  if(window.ReactNativeWebView||!window.MoiBanWeb)return;
  const W=window.DayTroWeb;
  const doWeb=(ten,p={})=>{try{window.warmJarThongKe?.(ten,p);}catch{}};
  // Quà Xóm để trang trí. Chỉ thêm ở cuối TREO (file nạp sau cùng): chỉ số món cũ trong ván lưu giữ nguyên.
  TREO.push({ten:'Bó hoa hàng xóm',gia:0,thue:40,qua:'xom_hoa',ve:()=>`<rect class="n" x="228" y="-210" width="84" height="70" rx="6" fill="#FFF5DC"/>`
    +[[250,-188,'#E88FA3'],[270,-196,'#F2C94C'],[290,-188,'#E88FA3'],[260,-174,'#F2A3B8'],[280,-174,'#F2C94C']].map(([x,y,m])=>`<circle cx="${x}" cy="${y}" r="9" fill="${m}"/>`).join('')
    +`<path class="n" fill="#8DBB9D" d="M262,-164 L270,-146 L278,-164 Z"/>`});
  TREO.push({ten:'Kệ cây hàng xóm',gia:0,thue:40,qua:'xom_cay',ve:()=>`<rect class="n" x="214" y="-160" width="112" height="10" rx="2" fill="#B98A5E"/>`
    +[240,300].map(x=>`<path class="n" fill="#C97B5A" d="M${x-12},-182 L${x+12},-182 L${x+9},-160 L${x-9},-160 Z"/><path class="n" fill="#8DBB9D" d="M${x},-182 Q${x-20},-212 ${x-6},-220 Q${x},-200 ${x},-182 Q${x+6},-216 ${x+18},-210 Q${x+12},-192 ${x},-182 Z"/>`).join('')});
  TREO.push({ten:'Khung ảnh hàng xóm',gia:0,thue:30,qua:'xom_ghe',ve:()=>`<rect class="n" x="216" y="-220" width="108" height="80" fill="#8DBB9D"/><rect x="226" y="-210" width="88" height="60" fill="#FFF5DC"/>`
    +`<path fill="#C97B5A" d="M236,-160 L256,-186 L272,-170 L288,-192 L304,-160 Z"/><circle cx="296" cy="-198" r="7" fill="#F2C94C"/>`});
  const trangTriCu=moTrangTri;
  moTrangTri=function(...a){
    const kq=trangTriCu(...a),nhan={xom_hoa:'hàng xóm tặng',xom_cay:'hàng xóm tặng',xom_ghe:'đi thăm Xóm'};
    for(const nut of document.querySelectorAll('#ttNoi [data-l="treo"]')){
      const mon=TREO[Number(nut.dataset.i)];
      if(nhan[mon?.qua]&&!st.quaTrangTri?.includes(mon.qua))nut.lastChild.textContent=nut.lastChild.textContent.replace('quà việc hôm nay',nhan[mon.qua]);
      if(mon?.goi==='tet_mua_som'&&!coGoi(mon.goi)){
        // Giữ nguyên chỉ số TREO của ván cũ, chỉ ẩn nút hết hạn.
        if(!W.muaSomCon?.('goi_tet')){nut.remove();continue;}
        nut.lastChild.textContent=nut.lastChild.textContent.replace(/ · gói$/,' · mua Tết trước 30/11');
      }
    }
    return kq;
  };
  const daVao=()=>!!st&&typeof daVaoGame!=='undefined'&&daVaoGame;
  // Trả tên món vừa nhận (chưa có / chưa vào ván thì null).
  function nhanQua(ma){
    // Màn đầu st chỉ là ván trống tạm: lưu lúc đó sẽ ghi đè ván thật.
    if(!daVao())return null;st.quaTrangTri ||= [];if(st.quaTrangTri.includes(ma))return null;
    st.quaTrangTri.push(ma);luu();
    return TREO.find(t=>t.qua===ma)?.ten||null;
  }
  // Phòng mẫu Warm Jar bày sẵn — cùng dạng phòng mà link khoe #46 (MoiBanWeb.docLink) trả về.
  const goc={o:0,treo:0,den:0,loai:'',web42GocHoc:{viTri:'',trangTri:''}};
  const d=(k,gx,gy,id,them={})=>({k,gx,gy,lat:false,huong:0,id,...them});
  const MAU=[
    {ten:'Phòng sinh viên gọn gàng',p:{...goc,rong:5,son:3,san:1,rem:2,dat:[d('giuong',0,0,1),d('banHoc',3,0,2),d('denNgu',3,0,3,{tren:2}),d('keSach',4,0,4),d('thamLot',1,2,5),d('quatCay',4,3,6),d('xuongRong',0,4,7),d('gheNhua',3,1,8),d('tuVai',0,2,9),d('binhNuoc',4,4,10),d('senDa',4,0,11,{tren:4})]}},
    {ten:'Góc xanh mát',p:{...goc,rong:5,son:0,san:2,rem:1,dat:[d('cayKhe',0,0,1),d('luoiHo',1,0,2),d('banTra',2,2,3),d('senDa',2,2,4,{tren:3}),d('sofa',2,3,5),d('thamLot',2,1,6),d('oMeo',0,4,7),d('quatCay',4,0,8),d('xuongRong',0,2,9),d('loaGo',4,4,10),d('luoiHo',4,3,11)]}},
    {ten:'Phòng có gác, đủ tiện nghi',p:{...goc,rong:6,son:2,san:0,rem:3,dat:[d('gac',0,0,1),d('tuLanh',5,0,2),d('bepGa',4,0,3),d('mayGiat',5,2,4),d('banTra',2,4,5),d('loaGo',2,4,6,{tren:5}),d('thamLot',1,3,7),d('luoiHo',5,5,8),d('sofa',3,4,9),d('keSach',0,4,10),d('xuongRong',0,4,11,{tren:10}),d('quatCay',5,4,12)]}},
    {ten:'Phòng ấm cúng nuôi mèo',p:{...goc,rong:5,son:5,san:1,rem:4,dat:[d('man',0,0,1),d('chanGoi',0,1,2),d('tuVai',4,0,3),d('guong',3,0,4),d('oMeo',1,3,5),d('banTra',3,3,6),d('denNgu',3,3,7,{tren:6}),d('senDa',0,4,8),d('dayPhoi',3,4,9)]}},
  ];
  // Vẽ phòng vào ảnh SVG rồi trả lại đúng ván đang chơi (cùng cách màn mời bạn #46).
  function anhPhong(p){
    const cuSt=st,cuN=N,cuNT=NT,phong=document.getElementById('phong'),cuHTML=phong.innerHTML,cuVB=phong.getAttribute('viewBox');
    try{
      st=ganPhong({phong:[{...p,mo:true,rac:[],khach:null}],o:0,dem:false,chon:null,suCo:null});veLai();
      const anh=phong.cloneNode(true);anh.removeAttribute('id');anh.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));return anh;
    }finally{st=cuSt;N=cuN;NT=cuNT;phong.innerHTML=cuHTML;phong.setAttribute('viewBox',cuVB);}
  }
  const docLink=l=>{l=String(l||'');const i=l.indexOf('#phong=');return i>=0?window.MoiBanWeb.docLink(l.slice(i)):null;};
  const css=document.createElement('style');
  css.textContent='#xomTro{position:fixed;inset:0;z-index:1001;background:rgba(40,30,20,.55);display:flex;align-items:flex-end;justify-content:center}#xomTro .hop{background:#fff8ec;color:#483c32;width:min(520px,100%);max-height:88vh;overflow:auto;border-radius:16px 16px 0 0;padding:14px 14px 18px}#xomTro h2{margin:0 0 4px;font-size:20px}#xomTro .luoi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:10px 0}#xomTro figure{margin:0;background:#f3e6cf;border-radius:12px;padding:6px}#xomTro figure svg{width:100%;height:120px;cursor:pointer}#xomTro figcaption{font-size:14px;text-align:center;overflow-wrap:anywhere}#xomTro .to svg{width:100%;height:min(52vh,420px)}#xomTro .hop>button{min-height:44px;width:100%;margin-top:6px}';
  document.head.append(css);
  function dong(){document.getElementById('xomTro')?.remove();}
  let chon=[];
  const tatCa=()=>[...chon,...MAU];
  // Đọc lại phòng Thảo chọn mỗi lần mở (đổi cấu hình là thấy, không cần tải lại trang); chậm quá 1,5 s thì dùng bản đã có.
  const taiChon=()=>Promise.race([fetch('cau-hinh-web.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(c=>{
    chon=(Array.isArray(c?.xomTro)?c.xomTro:[]).slice(0,12).map(x=>({ten:String(x?.ten||'Phòng nổi bật').slice(0,40),p:docLink(x?.link)})).filter(x=>x.p);
  }).catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);
  async function moXom(){
    dong();doWeb('web_xom_mo');
    const nen=document.createElement('div');nen.id='xomTro';nen.setAttribute('role','dialog');nen.setAttribute('aria-label','Xóm mẫu');
    const hop=document.createElement('div');hop.className='hop';nen.append(hop);
    nen.addEventListener('click',e=>{if(e.target===nen)dong();});document.body.append(nen);
    hop.textContent='Đang mở Xóm…';await taiChon();if(!nen.isConnected)return;
    const trangThai=document.createElement('p');trangThai.setAttribute('role','status');trangThai.setAttribute('aria-live','polite');trangThai.style.cssText='margin:0;font-weight:700';
    const veDanhSach=()=>{
      hop.replaceChildren();
      const h=document.createElement('h2');h.textContent='Xóm mẫu';
      const g=document.createElement('p');g.textContent='Phòng đẹp Warm Jar bày sẵn để bạn lấy ý tưởng trang trí. Bấm vào phòng để xem to.';
      const luoi=document.createElement('div');luoi.className='luoi';
      for(const x of tatCa()){
        const f=document.createElement('figure');f.dataset.xomPhong='mau';
        try{f.append(anhPhong(x.p));}catch{continue;}
        const c=document.createElement('figcaption');c.textContent=x.ten;f.append(c);
        f.querySelector('svg').addEventListener('click',()=>{
          doWeb('web_xom_xem');hop.replaceChildren();trangThai.textContent='';
          const t=document.createElement('h2');t.textContent=x.ten;const to=document.createElement('div');to.className='to';to.append(anhPhong(x.p));
          const lai=document.createElement('button');lai.className='nut';lai.textContent='← Các phòng khác';lai.onclick=veDanhSach;
          hop.append(t,trangThai,to,lai);
          const moi=nhanQua('xom_ghe');if(moi)trangThai.textContent='Bạn nhận '+moi+' (Trang trí → Treo tường)';
        });
        luoi.append(f);
      }
      const nhom=document.createElement('a');nhom.textContent='Khoe phòng của bạn trong nhóm Xóm Trọ Warm Jar';nhom.href='https://www.facebook.com/groups/xomtrowarmjar';nhom.target='_blank';nhom.rel='noopener noreferrer';
      const dongNut=document.createElement('button');dongNut.className='nut';dongNut.textContent='Về dãy trọ của mình';dongNut.onclick=dong;
      hop.append(h,g,luoi,nhom,dongNut);
    };
    veDanhSach();
  }
  // Thêm nút Xóm cạnh nút khoe phòng mỗi lần vẽ lại dãy phòng.
  const veDayCu=veDay;
  veDay=function(...a){
    const kq=veDayCu(...a);
    if(!document.querySelector('#dayPhong [data-xom]'))document.querySelector('#dayPhong [data-khoe]')?.insertAdjacentHTML('afterend','<button class="tab" data-xom="1" aria-label="Xóm trọ">🏘️ Xóm</button>');
    return kq;
  };
  document.getElementById('dayPhong')?.addEventListener('click',e=>{if(e.target.closest('[data-xom]')){e.stopImmediatePropagation();if(!st?.dem)moXom();}},true);
  if(st)veDay();
  // xemQua giữ tên cho mã cũ gọi tới; nay không làm gì (không còn hỏi máy chủ).
  window.XomTroWeb={moXom,xemQua(){},soPhong:()=>tatCa().length,MAU};
})();
