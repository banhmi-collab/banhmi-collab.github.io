// #84 chỉ web: 🪳 Đuổi gián (mở từ ngày chơi thứ 2). 20 giây, vài chú gián tròn tròn bò ra từ khe/góc phòng;
// chạm vào là gián giật mình chạy trốn ra ngoài (không đập, không dập nát). Đường bò cố định theo băm (ngày + lượt),
// không dùng Math.random. Hoạt ảnh chỉ chạy khi bảng đang mở và tab đang hiện.
(() => {
  'use strict';
  const TV=window.TroVuiWeb;if(!TV)return;
  const GIAY=20,SO_CON=12,CACH=1.45;   // 12 chú, cứ ~1,45 giây ra 1 chú
  // Khe/góc phòng (tỉ lệ khung): gián bò ra từ đây và trốn vào khe khác nếu không bị đuổi.
  const KHE=[[.04,.2],[.96,.18],[.05,.92],[.95,.9],[.5,.06],[.3,.97],[.72,.97]];

  let tro=null;   // {cv, x, w, h, t, ds, dem, xong, chay, ts, luot}
  function taoGian(i,luot){
    const h=TV.bam(TV.ngayKhoa()+'|'+luot+'|'+i);
    const a=h%KHE.length,b=(a+1+(h>>>3)%(KHE.length-1))%KHE.length;
    const diem=[KHE[a],[.2+((h>>>6)%60)/100,.25+((h>>>12)%50)/100],[.2+((h>>>18)%60)/100,.25+((h>>>24)%50)/100],KHE[b]];
    return{i,ra:.4+i*CACH,diem,doan:0,u:0,toc:.16+((h>>>9)%8)/100,tt:'cho',x:0,y:0,huong:0,chan:(h%7)/7};
  }
  function batDau(noi){
    dung();
    const v=TV.docTv(),luot=((v.luot?.ngay===TV.ngayKhoa()?v.luot.dung:0)||0)+'-'+(v.gianSo=(v.gianSo|0)+1);TV.luuTv(v);
    noi.textContent='';
    const w=Math.max(234,Math.min(350,(noi.clientWidth||306)-6)),h=Math.max(200,Math.min(300,innerHeight-300));
    const tren=TV.el('div','xx-tren');tren.append(TV.el('span','gd-gio','⏱ '+GIAY+' giây'),TV.el('span','gd-dem','🪳 0'));
    const cv=document.createElement('canvas');const tl=Math.min(2,devicePixelRatio||1);
    cv.width=Math.round(w*tl);cv.height=Math.round(h*tl);cv.style.cssText=`display:block;width:${w}px;height:${h}px;margin:4px auto;border-radius:12px;touch-action:none;border:3px solid #8a6240;box-sizing:content-box`;
    cv.setAttribute('aria-label','Phòng có gián, chạm vào gián để đuổi');
    const chu=TV.el('p','tv-chu gd-chu',TV.con()>0?`Chạm vào gián để đuổi ra ngoài. Mỗi chú +${TV.TIEN.gianMoiCon}k (tối đa ${TV.TIEN.gianToiDaCon} chú).`:'Hôm nay hết lượt có thưởng: vẫn đuổi cho vui, thưởng 0.');
    const hang=TV.el('div','tv-hang');hang.append(TV.nut('← Về Trò vui',()=>TV.veTro(),'tv-nut tv-nhe'));
    noi.append(tren,cv,chu,hang);
    const x=cv.getContext('2d');x.setTransform(tl,0,0,tl,0,0);
    tro={cv,x,w,h,t:0,ds:Array.from({length:SO_CON},(_,i)=>taoGian(i,luot)),dem:0,xong:false,chay:false,ts:0,noi,ve:0,nen:veNen(w,h,tl)};
    // Chạm: pointer events; trình duyệt không có pointer thì dùng touchstart/mousedown.
    const cham=e=>{const t=e.touches?.[0]||e;chamTai(t.clientX,t.clientY);if(e.cancelable)e.preventDefault();};
    if(window.PointerEvent)cv.addEventListener('pointerdown',cham);else{cv.addEventListener('touchstart',cham,{passive:false});cv.addEventListener('mousedown',cham);}
    chay();
  }
  // Nền phòng vẽ sẵn 1 lần (gạch bông + chân tường + khe), mỗi khung chỉ chép lại: nhẹ cho máy yếu.
  function veNen(w,h,tl){
    const c=document.createElement('canvas');c.width=Math.round(w*tl);c.height=Math.round(h*tl);const x=c.getContext('2d');x.setTransform(tl,0,0,tl,0,0);
    x.fillStyle='#f1e2c6';x.fillRect(0,0,w,h);
    const o=34;for(let i=0;i*o<w;i++)for(let j=0;j*o<h;j++){x.fillStyle=(i+j)%2?'#ead6b2':'#f4e7cf';x.fillRect(i*o,j*o,o,o);x.fillStyle='#d9b98a55';x.beginPath();x.arc(i*o+o/2,j*o+o/2,5,0,7);x.fill();}
    x.fillStyle='#b98c5c';x.fillRect(0,0,w,8);x.fillRect(0,h-8,w,8);
    x.fillStyle='#3b2f25';for(const [kx,ky] of KHE){x.beginPath();x.ellipse(kx*w,ky*h,9,4,0,0,7);x.fill();}
    return c;
  }
  function viTri(g){
    const a=g.diem[g.doan],b=g.diem[g.doan+1];
    return[(a[0]+(b[0]-a[0])*g.u)*tro.w,(a[1]+(b[1]-a[1])*g.u)*tro.h];
  }
  function capNhat(dt){
    tro.t=Math.min(GIAY,tro.t+dt);
    for(const g of tro.ds){
      if(g.tt==='cho'&&tro.t>=g.ra){g.tt='bo';[g.x,g.y]=viTri(g);}
      if(g.tt==='bo'){
        const a=g.diem[g.doan],b=g.diem[g.doan+1],dai=Math.hypot((b[0]-a[0])*tro.w,(b[1]-a[1])*tro.h)||1;
        g.u+=g.toc*dt*tro.w/dai;
        if(g.u>=1){g.u=0;g.doan++;if(g.doan>=g.diem.length-1){g.tt='tron';continue;}}
        const [nx,ny]=viTri(g);g.huong=Math.atan2(ny-g.y,nx-g.x);g.x=nx;g.y=ny;g.chan+=dt*9;
      }else if(g.tt==='so'){
        g.x+=Math.cos(g.huong)*320*dt;g.y+=Math.sin(g.huong)*320*dt;g.chan+=dt*20;
        if(g.x<-30||g.y<-30||g.x>tro.w+30||g.y>tro.h+30)g.tt='di';
      }
    }
    if(tro.t>=GIAY)ketThuc();
  }
  function chamTai(cx,cy){
    if(!tro||tro.xong)return false;
    const r=tro.cv.getBoundingClientRect(),px=cx-r.left,py=cy-r.top;
    let gan=null,kc=30;   // vùng chạm rộng (≈ ngón tay)
    for(const g of tro.ds){if(g.tt!=='bo')continue;const d=Math.hypot(g.x-px,g.y-py);if(d<kc){kc=d;gan=g;}}
    if(!gan)return false;
    // Gián giật mình chạy về mép gần nhất. Mỗi chú chỉ đếm 1 lần.
    gan.tt='so';tro.dem++;
    const m=[[-1,0,gan.x],[1,0,tro.w-gan.x],[0,-1,gan.y],[0,1,tro.h-gan.y]].sort((a,b)=>a[2]-b[2])[0];
    gan.huong=Math.atan2(m[1],m[0]);
    const d=tro.noi.querySelector('.gd-dem');if(d)d.textContent='🪳 '+tro.dem;
    return true;
  }
  function veGian(x,g){
    x.save();x.translate(g.x,g.y);x.rotate(g.huong);x.scale(1.3,1.3);
    const lac=Math.sin(g.chan)*2.2;
    x.strokeStyle='#4a2f20';x.lineWidth=1.6;x.lineCap='round';
    for(const s of[-1,1])for(const k of[-5,0,5]){x.beginPath();x.moveTo(k,s*4);x.lineTo(k+(k===0?lac:-lac)*s,s*9);x.stroke();}
    x.beginPath();x.moveTo(8,-2);x.quadraticCurveTo(15,-6,19,-11+lac);x.moveTo(8,2);x.quadraticCurveTo(15,6,19,11-lac);x.stroke();
    x.fillStyle='#8a5a3c';x.beginPath();x.ellipse(-1,0,10,7,0,0,7);x.fill();
    x.fillStyle='#a8714c';x.beginPath();x.ellipse(7,0,5,5.5,0,0,7);x.fill();
    x.fillStyle='#fff';for(const s of[-1,1]){x.beginPath();x.arc(9,s*2.4,2,0,7);x.fill();}
    x.fillStyle='#2b2420';for(const s of[-1,1]){x.beginPath();x.arc(9.6,s*2.4,1,0,7);x.fill();}
    x.fillStyle='#f3a0a066';x.beginPath();x.arc(5,-4.5,1.6,0,7);x.arc(5,4.5,1.6,0,7);x.fill();
    if(g.tt==='so'){x.fillStyle='#7fc4ff';x.beginPath();x.arc(-6,-9,2.4,0,7);x.fill();}
    x.restore();
  }
  function veKhung(){
    if(!tro)return 0;
    const x=tro.x;x.drawImage(tro.nen,0,0,tro.w,tro.h);
    for(const g of tro.ds)if(g.tt==='bo'||g.tt==='so')veGian(x,g);
    const c=tro.noi.querySelector('.gd-gio');if(c)c.textContent='⏱ '+Math.ceil(GIAY-tro.t)+' giây';
    return ++tro.ve;
  }
  // Vòng vẽ: chỉ khi bảng đang mở và tab đang hiện; ẩn tab thì dừng hẳn (thời gian không trôi).
  function chay(){
    if(!tro||tro.xong||tro.chay)return;
    if(document.hidden||!tro.cv.isConnected)return;
    tro.chay=true;tro.ts=0;
    const buoc=ts=>{
      if(!tro||!tro.chay)return;
      if(document.hidden||!tro.cv.isConnected||!document.getElementById('troVui')){tro.chay=false;if(!tro.cv.isConnected)dung();return;}
      const dt=tro.ts?Math.min(.1,Math.max(0,(ts-tro.ts)/1000)):0;tro.ts=ts;
      capNhat(dt);if(!tro||tro.xong)return;veKhung();
      requestAnimationFrame(buoc);
    };
    requestAnimationFrame(buoc);
  }
  document.addEventListener('visibilitychange',()=>{if(!tro)return;if(document.hidden)tro.chay=false;else chay();});
  function ketThuc(){
    const g=tro;g.xong=true;g.chay=false;veKhung();
    const n=g.dem,tien=TV.thuong(Math.min(n,TV.TIEN.gianToiDaCon)*TV.TIEN.gianMoiCon,'đuổi gián');
    TV.ghi('web_gian_choi',{so_con:n,giay:GIAY});
    const ten=tien?TV.khachVui():'';
    const chu=g.noi.querySelector('.gd-chu');
    if(chu)chu.textContent=(n?`🎉 Đuổi được ${n} chú gián ra khỏi phòng! `:'Gián trốn hết vào khe rồi, lần sau nha. ')+(tien?`+${tien}k${ten?' · '+ten+' thở phào, phòng sạch sẽ':''}`:n?(TV.con()>0?'':'Hết lượt có thưởng hôm nay, thưởng 0.'):'');
    const h=g.noi.querySelector('.tv-hang');if(h&&!h.querySelector('[data-lai]')){const b=TV.nut('Chơi lại',()=>batDau(g.noi));b.dataset.lai='1';h.prepend(b);}
  }
  function dung(){
    if(!tro)return;
    // Thoát giữa chừng: không mất gì, không trừ lượt. Ghi đo thời gian đã chơi.
    if(!tro.xong&&tro.t>0)TV.ghi('web_gian_choi',{so_con:tro.dem,giay:Math.round(tro.t),xong:false});
    tro.chay=false;tro=null;
  }

  TV.dangKy({ma:'gian',co:'duoiGian',thuTu:1,ten:'Đuổi gián',icon:'🪳',
    mo:()=>true,   // mở cùng nút (ngày chơi thứ 2)
    khoa:()=>'Mở từ ngày chơi thứ 2',
    tom:()=>'20 giây · chạm cho gián chạy trốn khỏi phòng',
    batDau,dung});
  window.DuoiGianWeb={GIAY,SO_CON,veKhung,chamTai,trang:()=>tro&&{t:tro.t,dem:tro.dem,xong:tro.xong,chay:tro.chay,ds:tro.ds.map(g=>{const r=tro.cv.getBoundingClientRect();return{tt:g.tt,x:r.left+g.x,y:r.top+g.y};})}};
})();
