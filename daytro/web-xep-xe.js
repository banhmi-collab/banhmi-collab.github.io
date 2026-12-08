// #84 chỉ web: 🛵 Xếp xe máy (mở từ tháng thuê 2). Bãi xe lưới 5 hàng × 6 cột, kéo xe theo hàng/cột để
// xe của khách đang về ra được cổng bên phải. 10 màn cố định dễ → khó, mỗi màn có lời giải (bài kiểm 84 giải bằng BFS).
// Mỗi ngày 1 màn "hôm nay" có thưởng (1 lần); chơi lại màn cũ không thưởng. Kẹt 20 giây hiện gợi ý 1 bước; sau 30 giây có "Xếp giúp".
(() => {
  'use strict';
  const TV=window.TroVuiWeb;if(!TV)return;
  const R=5,C=6,HANG_CONG=2;
  // '.' trống, 'A' xe khách đang về (nằm ngang ở hàng cổng), chữ khác là xe khác; xe dài 3 = xe ba gác.
  // Số ghi chú = số bước ít nhất (BFS, mỗi lần kéo 1 xe đi bao nhiêu ô cũng tính 1 bước).
  const MAN=Object.freeze([
    'B.EE..B...C.BAA.C..F.....FDD..', // 2
    'F.CC..F...E.F.AAED...B.D...B..', // 3
    '.EE...CCD..GAAD..G...BB...FF..', // 4
    '.........DD..AAEFBGG.EFB..CCC.', // 5
    '..FDDD..F..CB.AA.CBEEEGGB.HHH.', // 5
    'FF....G..BBBGAAE..D..EH.DCCCH.', // 6
    '.D.HH..DCCE.AA.FEI...FGI..BBG.', // 6
    'F.B.GGF.B....EAAJCIE.DJCI..DHH', // 7
    '..DEGG..DEF.AAC.F...CBBB......', // 8
    '..H..B..HJJBAA.CFE.IICFE..DDGG'  // 9
  ]);
  const MAU=['#e2574c','#4f8fc0','#6aa84f','#e8a33d','#8e6bb8','#3fa7a0','#d06a9a','#7d8b99','#c9824a','#5c7cbd','#a3b54a'];
  function docMan(s){
    const o={};for(let i=0;i<R*C;i++){const ch=s[i];if(ch!=='.')(o[ch]??=[]).push(i);}
    return Object.keys(o).sort((a,b)=>a==='A'?-1:b==='A'?1:a<b?-1:1).map(k=>{const c=o[k];const ngang=c[1]-c[0]===1;
      return{k,ngang,dai:c.length,r:Math.floor(c[0]/C),c:c[0]%C};});
  }
  const viTri=x=>x.ngang?x.c:x.r;
  function bang(ds,p){const g=new Array(R*C).fill(-1);ds.forEach((x,i)=>{for(let j=0;j<x.dai;j++){const r=x.ngang?x.r:p[i]+j,c=x.ngang?p[i]+j:x.c;g[r*C+c]=i;}});return g;}
  // Khoảng vị trí xe i đi được (không xuyên xe khác, không ra ngoài bãi).
  function khoang(ds,p,i){
    const g=bang(ds,p),x=ds[i],max=(x.ngang?C:R)-x.dai,o=(v)=>x.ngang?x.r*C+v:v*C+x.c;
    let lo=p[i],hi=p[i];
    while(lo>0&&g[o(lo-1)]===-1)lo--;
    while(hi<max&&g[o(hi+x.dai)]===-1)hi++;
    return[lo,hi];
  }
  const xong=(ds,p)=>p[0]+ds[0].dai===C;
  // Lời giải ngắn nhất từ vị trí p: [[i, vịTríMới], ...]. null nếu không giải được.
  function giai(ds,p0){
    const k0=p0.join(',');const truoc=new Map([[k0,null]]);let q=[p0];
    while(q.length){const nq=[];
      for(const p of q){
        if(xong(ds,p)){const duong=[];let k=p.join(',');while(truoc.get(k)){const [kt,i,v]=truoc.get(k);duong.unshift([i,v]);k=kt;}return duong;}
        const kp=p.join(',');
        for(let i=0;i<ds.length;i++){const [lo,hi]=khoang(ds,p,i);
          for(let v=lo;v<=hi;v++){if(v===p[i])continue;const pp=p.slice();pp[i]=v;const kk=pp.join(',');if(!truoc.has(kk)){truoc.set(kk,[kp,i,v]);nq.push(pp);}}}
      }
      q=nq;}
    return null;
  }

  // ── Tiến độ: cap = số màn đã xong theo thứ tự; ngayXong = ngày đã xong màn hôm nay ─
  const docX=()=>{const v=TV.docTv();const x=v.xe&&typeof v.xe==='object'?v.xe:{};return{cap:Math.max(0,Math.min(MAN.length,x.cap|0)),ngayXong:x.ngayXong||''};};
  const luuX=x=>{const v=TV.docTv();v.xe=x;return TV.luuTv(v);};
  // Giờ lùi về trước ngày đã xong: coi như hôm nay đã xong (không tạo thêm màn có thưởng).
  const homNayXong=()=>{const x=docX();return!!x.ngayXong&&TV.ngayKhoa()<=x.ngayXong;};
  const manHomNay=()=>{const x=docX();return x.cap<MAN.length?x.cap:TV.bam(TV.ngayKhoa())%MAN.length;};

  const css=document.createElement('style');
  css.textContent=`#troVui .xx-bai{position:relative;margin:4px auto 6px;background:#d9cbb3;border:3px solid #8a6240;border-radius:10px;touch-action:none;user-select:none;-webkit-user-select:none;box-sizing:content-box}
#troVui .xx-bai::before{content:'';position:absolute;inset:0;background-image:linear-gradient(#0000 calc(100% - 1px),#b8a688 0),linear-gradient(90deg,#0000 calc(100% - 1px),#b8a688 0);background-size:var(--o) var(--o);border-radius:7px;pointer-events:none}
#troVui .xx-cong{position:absolute;right:-17px;width:14px;background:#6aa84f;border-radius:0 6px 6px 0;color:#fff;font:700 9px/1.1 'Be Vietnam Pro',sans-serif;writing-mode:vertical-rl;text-align:center;display:flex;align-items:center;justify-content:center}
#troVui .xx-xe{position:absolute;box-sizing:border-box;padding:3px;touch-action:none;cursor:grab;transition:transform .16s ease-out}
#troVui .xx-xe.keo{transition:none;z-index:2;cursor:grabbing}
#troVui .xx-xe svg{display:block;width:100%;height:100%;filter:drop-shadow(0 2px 0 #0003)}
#troVui .xx-xe.chon svg{outline:3px solid #3b2f25;outline-offset:-1px;border-radius:9px}
#troVui .xx-xe.goi-y svg{animation:xxNhay .7s ease-in-out infinite alternate}
@keyframes xxNhay{to{transform:scale(1.07)}}
#troVui .xx-tren{display:flex;justify-content:space-between;align-items:center;font-size:12px;margin:0 2px}
#troVui .xx-man{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin:4px 0}
#troVui .xx-man button{min-width:36px;min-height:36px;border:2px solid #6b4a32;border-radius:10px;background:#fff;font:700 13px 'Be Vietnam Pro',sans-serif;color:#3b2f25}
#troVui .xx-man button.hom{background:#6b4a32;color:#fff}
#troVui .xx-ten{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:700 10px 'Be Vietnam Pro',sans-serif;color:#fff;pointer-events:none;white-space:nowrap;text-shadow:0 1px 0 #0006}`;
  document.head.append(css);

  // Xe nhìn từ trên xuống: 2 bánh, yên, ghi đông; xe ba gác (dài 3) có thùng hàng phía sau.
  function veXe(x,mau,w,h){
    const dai=Math.max(w,h),r=Math.min(w,h),g=r/2;
    const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');s.setAttribute('viewBox',`0 0 ${w} ${h}`);
    const tf=x.ngang?'':`translate(${w} 0) rotate(90)`;   // vẽ theo chiều ngang rồi xoay cho xe dọc
    const thung=x.dai===3?`<rect x="2" y="${r*.1}" width="${dai*.42}" height="${r*.8}" rx="${r*.12}" fill="#c9a26b" stroke="#8a6240" stroke-width="2"/><path d="M${dai*.14} ${r*.1}v${r*.8}M${dai*.28} ${r*.1}v${r*.8}" stroke="#8a6240" stroke-width="1.5"/>`:'';
    const dau=x.dai===3?dai*.44:2;
    s.innerHTML=`<g transform="${tf}">${thung}<rect x="${dau}" y="${g-r*.11}" width="${r*.42}" height="${r*.22}" rx="${r*.1}" fill="#2b2420"/>`
      +`<rect x="${dai-r*.46}" y="${g-r*.11}" width="${r*.42}" height="${r*.22}" rx="${r*.1}" fill="#2b2420"/>`
      +`<rect x="${dau+r*.24}" y="${g-r*.22}" width="${dai-dau-r*.56}" height="${r*.44}" rx="${r*.22}" fill="${mau}"/>`
      +`<rect x="${dau+r*.4}" y="${g-r*.14}" width="${(dai-dau)*.38}" height="${r*.28}" rx="${r*.14}" fill="#3b2f25" opacity=".8"/>`
      +`<path d="M${dai-r*.62} ${g-r*.4}v${r*.8}" stroke="#3b2f25" stroke-width="${r*.09}" stroke-linecap="round"/>`
      +`<circle cx="${dai-r*.22}" cy="${g}" r="${r*.09}" fill="#fff6c8"/></g>`;
    return s;
  }
  let van=null;   // {man, ds, p, buoc, dau, cuoi, chon, henGoi, henGiup, xong, homNay}
  function dung(){
    if(!van)return;
    clearInterval(van.hen);clearTimeout(van.henGiup);
    if(!van.xong&&van.buoc>0)TV.ghi('web_xe_choi',{man:van.man+1,so_buoc:van.buoc,giay:Math.round((TV.gio()-van.dau)/1000),xong:false});
    van=null;
  }
  function batDau(noi){
    // Lần đầu vào trò (từ bảng chọn): màn hôm nay.
    choi(noi,manHomNay());
  }
  function choi(noi,man){
    dung();
    const x=docX();man=Math.max(0,Math.min(MAN.length-1,man|0));
    const homNay=man===manHomNay()&&!homNayXong();
    const ds=docMan(MAN[man]);
    van={man,ds,p:ds.map(viTri),buoc:0,dau:TV.gio(),cuoi:TV.gio(),chon:-1,xong:false,homNay,noi,goiY:null};
    noi.textContent='';
    const tren=TV.el('div','xx-tren');
    tren.append(TV.el('span','','🛵 Màn '+(man+1)+(homNay?' · hôm nay':' · chơi lại')),TV.el('span','xx-buoc','0 bước'));
    noi.append(tren);
    const w=noi.clientWidth||300,o=Math.max(36,Math.min(50,Math.floor((w-30)/C)));
    const bai=TV.el('div','xx-bai');bai.style.width=o*C+'px';bai.style.height=o*R+'px';bai.style.setProperty('--o',o+'px');
    const cong=TV.el('div','xx-cong','CỔNG');cong.style.top=HANG_CONG*o+'px';cong.style.height=o+'px';bai.append(cong);
    van.o=o;van.bai=bai;
    ds.forEach((xe,i)=>{
      const n=TV.el('div','xx-xe');n.dataset.i=i;n.dataset.k=xe.k;n.setAttribute('role','button');
      n.setAttribute('aria-label',i===0?'Xe của khách đang về':(xe.dai===3?'Xe ba gác':'Xe máy')+(xe.ngang?' nằm ngang':' nằm dọc'));
      const w2=(xe.ngang?xe.dai:1)*o,h2=(xe.ngang?1:xe.dai)*o;n.style.width=w2+'px';n.style.height=h2+'px';
      n.style.left=(xe.ngang?0:xe.c*o)+'px';n.style.top=(xe.ngang?xe.r*o:0)+'px';
      n.append(veXe(xe,MAU[i%MAU.length],w2-6,h2-6));
      if(i===0)n.append(TV.el('span','xx-ten','Khách về'));
      ganKeo(n,i);bai.append(n);
    });
    noi.append(bai);
    const chu=TV.el('p','tv-chu xx-chu',homNay?(TV.con()>0?'Kéo xe dọc/ngang cho xe đỏ của khách ra cổng. Xong được +'+TV.TIEN.xeXong+'k.':'Hôm nay hết lượt có thưởng: xong màn vẫn vui, thưởng 0.'):'Màn chơi lại: không có thưởng, chơi cho vui.');
    noi.append(chu);
    const hang=TV.el('div','tv-hang xx-dk');noi.append(hang);
    veDieuKhien();
    // Danh sách màn: màn hôm nay + chơi lại màn đã xong.
    const dsMan=TV.el('div','xx-man');
    for(let m=0;m<MAN.length;m++){
      if(!(m<x.cap||m===manHomNay()))continue;
      const b=TV.nut(String(m+1),()=>choi(noi,m),m===manHomNay()?'hom':'');
      b.setAttribute('aria-label','Màn '+(m+1)+(m===manHomNay()?' hôm nay':' chơi lại'));dsMan.append(b);
    }
    noi.append(dsMan,TV.nut('← Về Trò vui',()=>TV.veTro(),'tv-nut tv-nhe'));
    datViTri();
    van.hen=setInterval(nhip,1000);
  }
  function datViTri(){
    if(!van)return;
    van.bai.querySelectorAll('.xx-xe').forEach(n=>{const i=+n.dataset.i;n.style.transform=van.ds[i].ngang?`translateX(${van.p[i]*van.o}px)`:`translateY(${van.p[i]*van.o}px)`;n.classList.toggle('chon',i===van.chon);n.classList.toggle('goi-y',van.goiY?.[0]===i);});
    const b=van.noi.querySelector('.xx-buoc');if(b)b.textContent=van.buoc+' bước';
  }
  function veDieuKhien(){
    const h=van?.noi.querySelector('.xx-dk');if(!h)return;h.textContent='';
    if(van.xong)return;
    // Dự phòng chạm: chọn xe rồi bấm mũi tên (khi trình duyệt trong app chặn kéo thả).
    if(van.chon>=0){const ng=van.ds[van.chon].ngang;
      h.append(TV.nut(ng?'◀':'▲',()=>di(van.chon,van.p[van.chon]-1)),TV.nut(ng?'▶':'▼',()=>di(van.chon,van.p[van.chon]+1)));}
    if(TV.gio()-van.dau>=30000)h.append(TV.nut('Xếp giúp',xepGiup,'tv-nut tv-nhe'));
  }
  function di(i,v){
    if(!van||van.xong||i<0)return false;
    const [lo,hi]=khoang(van.ds,van.p,i);
    if(v<lo||v>hi||v===van.p[i]){datViTri();return false;}
    van.p[i]=v;van.buoc++;van.cuoi=TV.gio();van.goiY=null;
    const chu=van.noi.querySelector('.xx-chu');if(chu?.dataset.goiY){delete chu.dataset.goiY;}
    datViTri();
    if(xong(van.ds,van.p))thang();
    return true;
  }
  function ganKeo(n,i){
    let bd=null;
    const toaDo=e=>van.ds[i].ngang?e.clientX:e.clientY;
    n.addEventListener('pointerdown',e=>{
      if(!van||van.xong)return;e.preventDefault();
      try{n.setPointerCapture(e.pointerId);}catch{}
      const [lo,hi]=khoang(van.ds,van.p,i);bd={x:toaDo(e),lo,hi,p:van.p[i],d:0,id:e.pointerId};n.classList.add('keo');
    });
    n.addEventListener('pointermove',e=>{
      if(!bd||e.pointerId!==bd.id||!van)return;
      const d=Math.max((bd.lo-bd.p)*van.o,Math.min((bd.hi-bd.p)*van.o,toaDo(e)-bd.x));bd.d=d;
      n.style.transform=(van.ds[i].ngang?'translateX(':'translateY(')+(bd.p*van.o+d)+'px)';
    });
    const tha=e=>{
      if(!bd||e.pointerId!==bd.id)return;const b=bd;bd=null;n.classList.remove('keo');if(!van)return;
      if(Math.abs(b.d)<6&&e.type==='pointerup'){van.chon=van.chon===i?-1:i;datViTri();veDieuKhien();return;}
      const v=b.p+Math.round(b.d/van.o);
      if(!di(i,v))datViTri();
      if(van&&!van.xong){van.chon=i;veDieuKhien();datViTri();}
    };
    n.addEventListener('pointerup',tha);n.addEventListener('pointercancel',tha);
  }
  function nhip(){
    if(!van||van.xong)return;
    if(!document.getElementById('troVui')||!van.noi.isConnected){dung();return;}
    // Kẹt ≥ 20 giây (không kéo được bước nào): gợi ý 1 bước.
    if(!van.goiY&&TV.gio()-van.cuoi>=20000){
      const g=giai(van.ds,van.p);if(g?.length){van.goiY=g[0];const [i,v]=g[0],x=van.ds[i];
        const chu=van.noi.querySelector('.xx-chu');if(chu){chu.dataset.goiY='1';chu.textContent='Gợi ý: đẩy xe đang nhún '+(x.ngang?(v>van.p[i]?'sang phải':'sang trái'):(v>van.p[i]?'xuống dưới':'lên trên'))+'.';}
        datViTri();}
    }
    if(TV.gio()-van.dau>=30000&&!van.noi.querySelector('.xx-dk .tv-nhe'))veDieuKhien();
  }
  function xepGiup(){
    if(!van||van.xong)return;
    const buoc=()=>{if(!van||van.xong)return;const g=giai(van.ds,van.p);if(!g?.length)return;di(g[0][0],g[0][1]);if(van&&!van.xong)van.henGiup=setTimeout(buoc,450);};
    buoc();
  }
  function thang(){
    const v=van;v.xong=true;clearInterval(v.hen);
    const giay=Math.round((TV.gio()-v.dau)/1000);
    let tien=0;
    if(v.homNay&&!homNayXong()){
      const x=docX();if(v.man===x.cap&&x.cap<MAN.length)x.cap++;x.ngayXong=TV.ngayKhoa();luuX(x);
      tien=TV.thuong(TV.TIEN.xeXong,'xếp xe gọn');
    }
    TV.ghi('web_xe_choi',{man:v.man+1,so_buoc:v.buoc,giay,xong:true});
    const ten=tien?TV.khachVui():'';
    const xe=v.bai.querySelector('.xx-xe[data-i="0"]');if(xe){xe.style.transition='opacity .5s ease-out .15s';xe.style.opacity='0';}   // xe khách qua cổng, mờ dần (không trượt ra ngoài bảng)
    const chu=v.noi.querySelector('.xx-chu');
    if(chu)chu.textContent='🎉 Xe khách ra cổng sau '+v.buoc+' bước! '+(tien?`+${tien}k${ten?' · '+ten+' cười tươi':''}.`:v.homNay?'Hết lượt có thưởng hôm nay, thưởng 0.':'Màn chơi lại, không thưởng.')+(v.homNay&&docX().cap<MAN.length?' Màn mới mở ngày mai.':'');
    veDieuKhien();
    window.__xeXong=(window.__xeXong||0)+1;
  }

  TV.dangKy({ma:'xe',co:'xepXe',thuTu:2,ten:'Xếp xe máy',icon:'🛵',
    mo:()=>TV.thang()>=1,
    khoa:()=>'Mở từ tháng thuê 2',
    tom:()=>homNayXong()?'Hôm nay xong rồi · chơi lại màn cũ cho vui':'Màn '+(manHomNay()+1)+' hôm nay · bãi xe chật, dẹp đường cho khách về',
    batDau,dung});
  window.XepXeWeb={MAN,docMan,giai,khoang,viTri,di,choi,manHomNay,homNayXong,docX,trang:()=>van&&{man:van.man,p:van.p.slice(),buoc:van.buoc,xong:van.xong,goiY:van.goiY,homNay:van.homNay,o:van.o}};
})();
