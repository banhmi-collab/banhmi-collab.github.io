// #83 C chỉ web: phơi đồ giúp khách. Nạp sau web-vuon-rau.js (dùng CozyWeb).
// Mỗi ngày 1–2 mẻ (tháng 3 trở đi Tiệm giặt đầu hẻm nhờ thêm 1 mẻ). Kéo từng món lên dây; thỉnh thoảng gió thổi bay 1 món → kéo về.
// Xong: tip nhỏ + khách bớt bực. Bỏ qua không bị gì; mẻ hôm nay hết ngày thì thôi, không phạt.
(() => {
  'use strict';
  const C=window.CozyWeb;if(!C)return;
  const {doc,luu,ghi,ngayKhoa,bam,el,nut,daVao,khachO,lamVui,gio}=C;
  const TIP=C.TIEN.phoiTip,CO_TIP=C.TIEN.phoiCoTip,SO_MON=4,O_DAY=[.18,.39,.61,.82];
  const MON={ao:'Áo',quan:'Quần',khan:'Khăn',tat:'Đôi vớ',vay:'Váy',yem:'Áo khoác'};
  const MAU=['#e07a5f','#81b29a','#f2cc8f','#7aa6c2','#c08497','#a3b18a'];
  const veMon=(k,m)=>`<svg viewBox="0 0 60 60" aria-hidden="true">${{
    ao:`<path d="M18 8 L8 18 L14 26 L18 22 V54 H42 V22 L46 26 L52 18 L42 8 Q30 16 18 8Z" fill="${m}" stroke="#5b4330" stroke-width="2"/>`,
    quan:`<path d="M16 8 H44 L48 54 H34 L30 24 L26 54 H12Z" fill="${m}" stroke="#5b4330" stroke-width="2"/>`,
    khan:`<path d="M12 8 H48 V52 H12Z" fill="${m}" stroke="#5b4330" stroke-width="2"/><path d="M12 44 H48" stroke="#fff" stroke-width="3"/>`,
    tat:`<path d="M14 8 H24 V36 L30 44 Q32 52 22 52 L12 44 Q10 40 14 36Z" fill="${m}" stroke="#5b4330" stroke-width="2"/><path d="M36 8 H46 V36 L52 44 Q54 52 44 52 L34 44 Q32 40 36 36Z" fill="${m}" stroke="#5b4330" stroke-width="2"/>`,
    vay:`<path d="M22 8 H38 L40 20 L52 54 H8 L20 20Z" fill="${m}" stroke="#5b4330" stroke-width="2"/>`,
    yem:`<path d="M18 8 L6 22 L12 30 L18 26 V54 H42 V26 L48 30 L54 22 L42 8 L30 18Z" fill="${m}" stroke="#5b4330" stroke-width="2"/><path d="M30 18 V54" stroke="#5b4330" stroke-width="2"/>`
  }[k]}<path d="M26 4 V12 M34 4 V12" stroke="#8a6240" stroke-width="3"/></svg>`;
  // Ngày mới: mẻ mới. Giờ máy lùi về trước ngày đã lưu: không có mẻ (không tạo thêm lượt tip).
  const docP=()=>{const v=doc('phoi');if(v.ngay&&ngayKhoa()<v.ngay)return {...v,lui:true};if(v.ngay!==ngayKhoa())return {ngay:ngayKhoa(),xong:0,tong:v.tong||0};return v;};
  const goc=()=>1+bam('phoi'+ngayKhoa())%2;
  const soMe=()=>goc()+(window.HemWeb?.mo()?1:0);
  const conLai=()=>{const v=docP();return v.lui?0:Math.max(0,soMe()-v.xong);};
  // Ai nhờ mẻ thứ lan: khách trọ đang ở; mẻ thêm của Tiệm giặt là chị Hoa.
  function nguoiNho(lan){
    if(lan>=goc())return {ten:'Chị Hoa tiệm giặt',x:null};
    const x=khachO(lan);return x?{ten:x.p.khach.ten,x}:{ten:'Bà Tư hàng xóm',x:null};
  }
  let me=null;   // mẻ đang phơi: {lan, mon:[{k,mau,tt:'gio'|'day'|'roi',o,x,y}], gio, daThoi, bd}
  function batDau(tuy={}){
    const v=docP(),lan=v.xong;if(v.lui||lan>=soMe())return null;
    const h=bam('mon'+ngayKhoa()+lan),ks=Object.keys(MON),mon=[];
    for(let i=0;i<SO_MON;i++){const k=ks[(h>>>(i*3))%ks.length];mon.push({k,mau:MAU[(h>>>(i*2+1)+i)%MAU.length],tt:'gio',o:-1});}
    me={lan,mon,gio:tuy.gio??bam('gio'+ngayKhoa()+lan)%3!==0,daThoi:false,bd:gio(),nguoi:nguoiNho(lan)};
    return me;
  }
  function xong(){
    if(!me||me.mon.some(m=>m.tt!=='day'))return null;
    const v=docP();if(v.lui||v.xong!==me.lan)return null;
    v.xong++;v.tong=(v.tong||0)+1;if(!luu('phoi',v))return null;
    const giay=Math.round((gio()-me.bd)/1000),n=me.nguoi,tip=me.lan<CO_TIP?TIP:0;
    if(tip)doiTien(tip,'+'+dong(tip)+' tip phơi đồ');
    if(n.x)lamVui(n.x);
    ghi('web_phoi_xong',{so_mon:me.mon.length,giay});
    const kq={tip,ten:n.ten,giay};me=null;return kq;
  }
  // Treo món i lên ô gần nhất còn trống (theo tỉ lệ x của khung); trả về ô hay -1.
  function treo(i,tiLeX){
    const m=me?.mon[i];if(!m||m.tt==='day')return -1;
    const dung=new Set(me.mon.filter(x=>x.tt==='day').map(x=>x.o));
    const o=O_DAY.map((x,j)=>({j,d:Math.abs(x-tiLeX)})).filter(x=>!dung.has(x.j)).sort((a,b)=>a.d-b.d)[0]?.j;
    if(o==null)return -1;
    m.tt='day';m.o=o;
    // Gió: món thứ 2 vừa lên dây thì gió thổi bay món đầu tiên trên dây (1 lần mỗi mẻ).
    if(me.gio&&!me.daThoi&&me.mon.filter(x=>x.tt==='day').length===2){
      const bay=me.mon.find(x=>x.tt==='day'&&x!==m);me.daThoi=true;setTimeout(()=>{if(bay.tt==='day'){bay.tt='roi';bay.o=-1;veCanh();}},500);
    }
    return o;
  }

  // ── Giao diện: kéo thả bằng pointer (chạm/chuột) ────────────────────────
  let canh=null;
  function viTri(m,i,w,h){
    if(m.tt==='day')return [O_DAY[m.o]*w-27,40];
    if(m.tt==='roi')return [w-62,h-120];
    return [w*.14+i*(w*.72/(SO_MON-1))-27,h-66];
  }
  function veCanh(){
    if(!canh?.isConnected||!me)return;
    const w=canh.clientWidth,h=canh.clientHeight;
    me.mon.forEach((m,i)=>{const n=canh.querySelector(`[data-mon="${i}"]`);if(!n||n.classList.contains('keo'))return;const [x,y]=viTri(m,i,w,h);n.style.left=x+'px';n.style.top=y+'px';n.dataset.tt=m.tt;});
    const con=me.mon.filter(m=>m.tt!=='day').length,roi=me.mon.some(m=>m.tt==='roi');
    const tt=canh.parentNode.querySelector('.g83-phoi-tt');
    if(tt)tt.textContent=roi?'Gió thổi bay một món rồi, kéo về dây nhé.':con?`Kéo đồ lên dây phơi · còn ${con} món`:'Xong!';
    if(!con){const kq=xong();if(kq){try{loa(kq.ten+' cảm ơn!'+(kq.tip?' +'+dong(kq.tip)+' tip':''),3000);}catch{}setTimeout(()=>C.veLai(),700);}}
  }
  function keo(n,i){
    n.addEventListener('pointerdown',e=>{
      if(!me||me.mon[i].tt==='day')return;
      e.preventDefault();n.setPointerCapture?.(e.pointerId);n.classList.add('keo');
      const r=canh.getBoundingClientRect(),ox=e.clientX-n.offsetLeft-r.left,oy=e.clientY-n.offsetTop-r.top;
      const di=ev=>{n.style.left=(ev.clientX-r.left-ox)+'px';n.style.top=(ev.clientY-r.top-oy)+'px';};
      const tha=ev=>{
        n.removeEventListener('pointermove',di);n.removeEventListener('pointerup',tha);n.removeEventListener('pointercancel',tha);
        n.classList.remove('keo');
        const cx=ev.clientX-r.left,cy=ev.clientY-r.top;
        if(cy<110&&cy>-30)treo(i,cx/r.width);
        veCanh();
      };
      n.addEventListener('pointermove',di);n.addEventListener('pointerup',tha);n.addEventListener('pointercancel',tha);
    });
  }
  function vePhoi(noi){
    const con=conLai();
    if(!me){
      noi.append(el('p','g83-chu',con?`Hôm nay còn ${con} mẻ đồ nhờ phơi. Phơi giúp được tip nhỏ, khách vui.`:'Hôm nay phơi xong hết rồi. Mai có đồ mới nhé.'));
      if(con){const n=nguoiNho(docP().xong),h=el('div','g83-hang');const b=nut('Phơi giúp '+n.ten,()=>{batDau();C.veLai();});b.dataset.phoi='bat';h.append(b);noi.append(h);}
      noi.append(el('p','g83-chu g83-mo','Không bắt buộc. Bỏ qua cũng không sao.'));
      return;
    }
    noi.append(el('p','g83-chu',me.nguoi.ten+' nhờ phơi '+me.mon.length+' món.'));
    canh=el('div','g83-phoi');
    canh.innerHTML='<svg viewBox="0 0 300 230" preserveAspectRatio="none" aria-hidden="true"><rect width="300" height="230" fill="#e9f3f6"/><rect y="170" width="300" height="60" fill="#d8c6a8"/><rect x="14" y="30" width="7" height="150" fill="#8a6240"/><rect x="279" y="30" width="7" height="150" fill="#8a6240"/><path d="M18 40 Q150 54 282 40" stroke="#5b4330" stroke-width="2.5" fill="none"/><ellipse cx="150" cy="200" rx="120" ry="22" fill="#7aa6c2" opacity=".55"/></svg>';
    me.mon.forEach((m,i)=>{const n=el('div','g83-mon');n.dataset.mon=i;n.setAttribute('aria-label',MON[m.k]);n.innerHTML=veMon(m.k,m.mau);keo(n,i);canh.append(n);});
    noi.append(canh,el('p','g83-chu g83-phoi-tt',''));
    const h=el('div','g83-hang');const b=nut('Để sau',()=>{me=null;C.veLai();},'g83-nut g83-nhe');b.dataset.phoi='sau';h.append(b);noi.append(h);
    requestAnimationFrame(veCanh);veCanh();
  }
  const css=document.createElement('style');
  css.textContent='#gocNha .g83-phoi{position:relative;height:230px;touch-action:none;user-select:none;-webkit-user-select:none;border:3px solid #8a6240;border-radius:10px;overflow:hidden}#gocNha .g83-phoi>svg{position:absolute;inset:0;width:100%;height:100%}#gocNha .g83-mon{position:absolute;width:54px;height:54px;touch-action:none;cursor:grab;transition:left .35s,top .35s}#gocNha .g83-mon.keo{transition:none;z-index:2;cursor:grabbing;filter:drop-shadow(0 4px 3px #0004)}#gocNha .g83-mon[data-tt=roi]{transform:rotate(-24deg)}#gocNha .g83-mon svg{width:100%;height:100%;pointer-events:none}#gocNha .g83-mo{font-size:12px;color:#7a5a3e}';
  document.head.append(css);
  C.dangKy({ma:'phoi',co:'phoi',ten:'👕 Phơi đồ',gioi:'Khách nhờ phơi đồ: kéo từng món lên dây, gió thổi bay thì kéo về.',mo:()=>daVao(),khoa:()=>'',ve:vePhoi,roi:()=>{me=null;},
    san:()=>conLai()>0,nhac:()=>conLai()?'👕 Có đồ nhờ phơi giúp, mở Hoạt động nhé':''});
  window.PhoiDoWeb={TIP,CO_TIP,SO_MON,O_DAY,soMe,conLai,batDau,treo,xong,me:()=>me,trang:docP};
})();
