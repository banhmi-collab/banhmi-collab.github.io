// Đợt 2 việc 2 (chỉ web): hết tháng 3, game xếp người chơi vào 1 trong 6 kiểu chủ trọ
// theo cách chơi, làm ảnh dọc để đăng story. Không chữ người chơi gõ; GA4 chỉ nhận mã kiểu.
// #91 (2/12): "khách trọ chấm điểm" — mỗi kiểu có số sao + 1 câu khen-chê nhẹ (chỉ chọc chủ trọ trong game),
// dòng số thật của ván (lấy từ st, không thêm dữ liệu mới, không hiện tiền), câu kêu gọi tag bạn. Câu chữ chờ Thảo duyệt.
(() => {
  'use strict';
  if(window.ReactNativeWebView)return;
  const K_DA='day-tro-chu-tro-da-xem',MUC='#483C32';
  const doWeb=(ten,p={})=>{try{window.warmJarThongKe?.(ten,p);}catch{}};
  const KIEU={
    but:{ten:'Chủ trọ hiền như Bụt',sao:5,cau:'Trễ tiền nhà 1 tuần cũng không nhắc. Khách ở tới lúc có cháu.',bieu:'😇'},
    decor:{ten:'Chủ trọ mê decor',sao:4,cau:'Phòng đẹp như quán cà phê, mà đẹp tới mức tiền phòng cũng như giá cà phê.',bieu:'🪴'},
    giau:{ten:'Chủ trọ giàu ngầm',sao:4,cau:'Nhìn bình thường mà két dày cộp. Sửa vòi nước thì vẫn hẹn tuần sau.',bieu:'💰'},
    mo_rong:{ten:'Chủ trọ mở rộng thần tốc',sao:3,cau:'Tháng nào cũng xây thêm phòng. Ồn quá nên khách ngủ không được.',bieu:'🏗️'},
    tiet_kiem:{ten:'Chủ trọ tiết kiệm có tâm',sao:4,cau:'Bóng đèn 3 phòng xài chung 1 công tắc, nhưng chủ cười rất tươi.',bieu:'🧮'},
    tay_mo:{ten:'Chủ trọ tay mơ đáng yêu',sao:3,cau:'Thu tiền xong quay qua vay bà. Khách thương nên ở lại.',bieu:'🐣'},
  };
  const KEU='Tag đứa bạn sẽ là khách khó ở nhất dãy 👉';
  const saoChu=n=>'★'.repeat(n)+'☆'.repeat(5-n);
  // Dòng số thật của ván: tháng · khách đã đón · phòng đang mở · phòng đẹp nhất N món. Trường 0/không có thì bỏ.
  // Ván không lưu số lần vay bà nên không ghi (phiếu cấm thêm dữ liệu mới). Không hiện tiền.
  function soLieu(s){
    if(!s)return '';
    const mo=(s.phong||[]).filter(p=>p&&p.mo&&!p.loai&&!p.mb);
    const n=x=>Number.isFinite(+x)&&+x>0?Math.floor(+x):0;
    const dep=mo.reduce((a,p)=>Math.max(a,p.dat?.length||0),0);
    return [n(s.thang)&&n(s.thang)+' tháng',n(s.soKhach)&&n(s.soKhach)+' khách',mo.length>=2&&mo.length+' phòng',dep&&'phòng đẹp nhất '+dep+' món'].filter(Boolean).join(' · ');
  }
  // Ngắt dòng theo bề rộng thật của chữ trên canvas.
  function ngat(g,chu,rong){
    const ra=[];let dong='';
    for(const tu of chu.split(' ')){const thu=dong?dong+' '+tu:tu;if(dong&&g.measureText(thu).width>rong){ra.push(dong);dong=tu;}else dong=thu;}
    if(dong)ra.push(dong);return ra;
  }
  function veSao(g,cx,cy,r,day){
    g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;g.lineTo(cx+rr*Math.cos(a),cy+rr*Math.sin(a));}g.closePath();
    if(day){g.fillStyle='#F2A93B';g.fill();}g.lineWidth=4;g.strokeStyle=MUC;g.stroke();
  }
  // Thứ tự xét: nét nổi bật nhất trước. Ngưỡng theo tiền trong game (đơn vị nghìn đồng).
  function xepKieu(s){
    const mo=(s.phong||[]).filter(p=>p.mo&&!p.loai&&!p.mb);
    const doTB=mo.length?mo.reduce((a,p)=>a+(p.dat?.length||0),0)/mo.length:0;
    const tien=Number(s.tien)||0,uy=Number(s.uyTin)||0;
    if(doTB>=9)return 'decor';
    if(mo.length>=3)return 'mo_rong';
    if(tien>=8000)return 'giau';
    if(uy>=3)return 'but';
    if(s.vayBa||tien<1500)return 'tay_mo';
    return 'tiet_kiem';
  }
  const daXem=()=>{try{return !!localStorage.getItem(K_DA);}catch{return true;}};
  const link=()=>{const u=new URL('https://banhmi-collab.github.io/daytro/');u.searchParams.set('utm_source','the_chu_tro');return u.href;};

  async function taoAnh(ma){
    const k=KIEU[ma],c=document.createElement('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d');
    await document.fonts?.ready;
    g.fillStyle='#FFF5DC';g.fillRect(0,0,1080,1920);g.fillStyle=MUC;g.textAlign='center';
    // 1/3 trên (tới ~y 640): khách chấm điểm + lời khách + số thật; dưới: ảnh phòng; đáy: câu kêu gọi.
    g.font="600 40px 'Be Vietnam Pro', sans-serif";g.fillText('Khách trọ chấm điểm chủ trọ',540,100,1000);
    g.font="800 74px 'Be Vietnam Pro', sans-serif";g.fillText(k.ten,540,200,1000);
    for(let i=0;i<5;i++)veSao(g,540+(i-2)*96,285,38,i<k.sao);
    g.fillStyle=MUC;g.font="44px 'Pangolin', cursive";let y=385;
    for(const d of ngat(g,'“'+k.cau+'”',940).slice(0,3)){g.fillText(d,540,y,960);y+=56;}
    g.font="italic 32px 'Be Vietnam Pro', sans-serif";g.fillText('— khách trọ trong dãy',540,y,960);y+=58;
    const so=soLieu(typeof st!=='undefined'?st:null);
    if(so){g.font="600 34px 'Be Vietnam Pro', sans-serif";g.fillText(so,540,y,1000);y+=40;}
    let phong=null;try{phong=await window.KhoeWeb?.taoAnh?.();}catch{}
    if(phong){const tren=Math.max(y+20,640),cao=1760-tren;let w=960,h=w*phong.height/phong.width;if(h>cao){w=w*cao/h;h=cao;}g.drawImage(phong,540-w/2,tren,w,h);}
    g.fillStyle=MUC;g.font="800 46px 'Be Vietnam Pro', sans-serif";g.fillText(KEU,540,1835,1000);
    return c;
  }

  async function moThe(ma){
    const k=KIEU[ma];if(!k)return;
    try{localStorage.setItem(K_DA,ma);}catch{}
    doWeb('web_chu_tro_hien',{kieu:ma,ban:2});
    document.getElementById('chuTroThe')?.remove();
    const nen=document.createElement('section');nen.id='chuTroThe';nen.setAttribute('role','dialog');nen.setAttribute('aria-label','Bạn là chủ trọ kiểu gì');
    nen.style.cssText='position:fixed;inset:0;z-index:1001;background:#0007;display:flex;align-items:center;justify-content:center;padding:16px';
    const hop=document.createElement('div');hop.style.cssText=`background:#FFF5DC;color:${MUC};border:2px solid;border-radius:16px;padding:18px;max-width:420px;width:100%;text-align:center;max-height:92vh;overflow:auto`;
    const t1=document.createElement('p');t1.textContent='Sau 3 tháng, bạn là…';
    const t2=document.createElement('p');t2.style.cssText='font-size:26px;font-weight:800;margin:6px 0';t2.textContent=k.bieu+' '+k.ten;
    const t4=document.createElement('p');t4.setAttribute('aria-label',k.sao+' trên 5 sao');t4.style.cssText='font-size:24px;letter-spacing:2px;margin:2px 0;color:#C47F17';t4.textContent=saoChu(k.sao);
    const t3=document.createElement('p');t3.textContent='“'+k.cau+'” — khách trọ';
    const t5=document.createElement('p');t5.style.cssText='font-weight:600;font-size:14px';t5.textContent=soLieu(st);t5.hidden=!t5.textContent;
    const t6=document.createElement('p');t6.style.cssText='font-weight:700;margin-top:8px';t6.textContent=KEU;
    const bao=document.createElement('p');bao.className='web-ghichu';bao.setAttribute('role','status');
    const chia=document.createElement('button');chia.className='nut';chia.textContent='Đăng story khoe bạn bè';chia.style.cssText='min-height:48px;width:100%;margin-top:12px';
    const dong=document.createElement('button');dong.className='lai';dong.textContent='Để sau';dong.style.cssText='min-height:44px;width:100%;margin-top:8px';
    dong.onclick=()=>nen.remove();
    chia.onclick=async()=>{
      chia.disabled=true;bao.textContent='Đang làm ảnh…';
      try{
        const c=await taoAnh(ma),blob=await new Promise(x=>c.toBlob(x,'image/png'));if(!blob)throw Error('anh');
        const tep=new File([blob],'chu-tro-kieu-gi.png',{type:'image/png'});
        const du={title:'Dãy Trọ Của Tôi',text:`Khách trọ chấm mình "${k.ten}" ${k.sao}/5 sao ${k.bieu} ${KEU}`,url:link()};
        if(navigator.share&&navigator.canShare?.({files:[tep]})){await navigator.share({...du,files:[tep]});bao.textContent='';}
        else{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=tep.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);bao.textContent='Đã lưu ảnh · mở Facebook/TikTok đăng story nhé';}
        doWeb('web_chu_tro_chia_se',{kieu:ma,ban:2});
      }catch(e){if(e?.name!=='AbortError')bao.textContent='Chưa làm được ảnh · thử lại nhé';}
      chia.disabled=false;
    };
    hop.append(t1,t2,t4,t3,t5,t6,chia,dong,bao);nen.append(hop);document.body.append(nen);
  }

  // Đợi các bảng đầu tháng đóng hết rồi mới mở, tránh chồng bảng; hết lượt chờ thì để tháng sau.
  function choMo(con){
    setTimeout(()=>{
      if(daXem()||document.getElementById('chuTroThe'))return;
      if(document.querySelector('.phu.hien,.web-bang,#hetLuotNgay')){if(con>0)choMo(con-1);return;}
      moThe(xepKieu(st));
    },2500);
  }
  const sangCu=sangThang;
  sangThang=function(...a){
    const r=sangCu(...a);
    // Đợi bảng đầu tháng hiện xong rồi mới mở thẻ, tránh chồng bảng.
    if(st?.thang>=3&&!daXem())choMo(40);
    return r;
  };
  window.ChuTroWeb={xepKieu,moThe,taoAnh,KIEU,soLieu,KEU};
})();
