// #83 B chỉ web: bể cá trong phòng. Nạp sau web-vuon-rau.js (dùng CozyWeb).
// Mở ở ngày chơi thứ 3 hoặc tháng thuê 2 (mốc nào tới trước). Cho ăn 1 lần/ngày: mỗi ngày ăn → lớn 1 nấc (5 nấc).
// Bỏ ăn: cá chỉ buồn (bơi chậm), không chết, không tụt nấc. Nấc 5: thêm 1 món trang trí bể + chỗ cho cá thứ 2.
// Không có tiền: không đổi kinh tế game.
(() => {
  'use strict';
  const C=window.CozyWeb;if(!C)return;
  const {doc,luu,ghi,ngayKhoa,homQua,soNgay,el,nut,daVao,thang}=C;
  const NAC=5,MAU=['#B9B2A6','#D9A066','#E8893A','#E86A2F','#E04A2F','#F2B630'];
  const TEN=['Bé Vàng','Bé Cam'],TRANG_TRI=[{ma:'lau',ten:'lâu đài nhỏ'},{ma:'rong',ten:'cây rong đỏ'}];
  const docC=()=>{const v=doc('ca');if(!Array.isArray(v.ngayChoi))v.ngayChoi=[];if(!Array.isArray(v.ds))v.ds=[];if(!Array.isArray(v.trangTri))v.trangTri=[];return v;};
  // Đếm ngày chơi (tối đa 3 ngày khác nhau là đủ để mở).
  // Chỉ đếm ngày mới hơn mọi ngày đã đếm (giờ máy lùi không tạo thêm ngày).
  function ghiNgay(v){const h=ngayKhoa();if(v.ngayChoi.length>=3||v.ngayChoi.some(x=>x>=h))return false;v.ngayChoi.push(h);return true;}
  const duMo=v=>!!v.nhan||v.ngayChoi.length>=3||thang()>=1;
  function trang(){
    const v=docC();let doi=false;
    if(daVao())doi=ghiNgay(v)||doi;
    if(!v.nhan&&daVao()&&duMo(v)){v.nhan=ngayKhoa();v.ds=[{ten:TEN[0],nac:0}];doi=true;}
    if(doi)luu('ca',v);
    return v;
  }
  // "Đã ăn" cả khi giờ máy lùi về trước ngày ăn cuối: không cho ăn thêm lượt.
  const anHomNay=v=>!!v.anCuoi&&v.anCuoi>=ngayKhoa();
  // Buồn: đã qua trọn 1 ngày không ăn (hôm qua không ăn) và hôm nay chưa ăn.
  const buon=v=>!!v.nhan&&!anHomNay(v)&&(v.anCuoi?v.anCuoi<homQua():v.nhan<ngayKhoa());
  const ngayTuoi=v=>v.nhan?soNgay(ngayKhoa())-soNgay(v.nhan)+1:0;
  function choAn(){
    const v=trang();if(!v.nhan||anHomNay(v))return null;
    v.chuoi=v.anCuoi===homQua()?(v.chuoi||0)+1:1;v.anCuoi=ngayKhoa();
    const lon=[],thuong=[];
    for(const c of v.ds)if(c.nac<NAC){c.nac++;lon.push(c);}
    for(const [i,c] of v.ds.entries())if(c.nac===NAC&&!v.trangTri.includes(TRANG_TRI[i].ma)){v.trangTri.push(TRANG_TRI[i].ma);thuong.push(TRANG_TRI[i].ten);}
    let caMoi=false;if(v.ds.length<2&&v.ds[0].nac===NAC){v.ds.push({ten:TEN[1],nac:0});caMoi=true;}
    if(!luu('ca',v))return null;
    ghi('web_ca_an',{ngay_tuoi:ngayTuoi(v),chuoi:v.chuoi});
    if(lon.length)ghi('web_ca_lon',{nac:lon[0].nac});
    return {chuoi:v.chuoi,nac:v.ds.map(c=>c.nac),thuong,caMoi};
  }

  // ── Vẽ bể + cá bơi (rAF khi đang mở) ───────────────────────────────────
  const veCa=(c,i)=>{const m=MAU[c.nac],s=(.7+.08*c.nac).toFixed(2);
    return `<g class="g83-ca" data-ca="${i}"><g transform="scale(${s})"><path d="M-22 0 Q-6 -16 14 -4 L24 -12 L22 0 L24 12 L14 4 Q-6 16 -22 0Z" fill="${m}" stroke="#7a4a25" stroke-width="1.5"/><path d="M-2 -10 Q4 -18 10 -8" fill="${m}" stroke="#7a4a25" stroke-width="1.2"/><circle cx="-13" cy="-3" r="2.6" fill="#2b2118"/>${c.nac>=3?'<path d="M-4 -8 Q0 0 -4 8" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>':''}</g></g>`;};
  const veTrangTri=ds=>(ds.includes('lau')?'<g transform="translate(232 128)"><rect x="-16" y="-26" width="32" height="30" fill="#c9b18a" stroke="#7a5a3e"/><rect x="-22" y="-38" width="12" height="16" fill="#c9b18a" stroke="#7a5a3e"/><rect x="10" y="-38" width="12" height="16" fill="#c9b18a" stroke="#7a5a3e"/><path d="M-5 4 V-8 Q0 -14 5 -8 V4Z" fill="#5b4330"/></g>':'')
    +(ds.includes('rong')?'<g transform="translate(70 134)" fill="none" stroke="#c0392b" stroke-width="4" stroke-linecap="round"><path d="M0 0 Q-8 -20 0 -40 Q6 -52 0 -64"/><path d="M8 0 Q16 -18 10 -36"/></g>':'');
  function veBe(v){
    const bong=[40,110,190,260].map((x,i)=>`<circle class="g83-bong" cx="${x}" cy="150" r="${2+i%2}" style="animation-delay:${i*.7}s"/>`).join('');
    return `<svg viewBox="0 0 300 160" class="g83-be" aria-hidden="true"><defs><linearGradient id="g83nuoc" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#bfe6f0"/><stop offset="1" stop-color="#6fb7cf"/></linearGradient></defs>
<rect x="4" y="8" width="292" height="148" rx="10" fill="url(#g83nuoc)" stroke="#6b4a32" stroke-width="5"/><path d="M8 140 Q80 128 150 138 T292 136 V152 H8Z" fill="#e3c99a"/>
<g fill="#5f9a4a"><path d="M30 140 Q22 110 34 86 Q30 112 40 140Z"/><path d="M270 140 Q278 108 266 84 Q272 112 262 140Z"/></g>${veTrangTri(v.trangTri)}
<g class="g83-moi"></g>${v.ds.map(veCa).join('')}<g fill="#fff" opacity=".7">${bong}</g></svg>`;
  }
  let vong=null,moi=null;   // vòng rAF; mồi đang rơi {x,y,luc}
  function boi(noi,v){
    const ca=[...noi.querySelectorAll('.g83-ca')];
    const cham=buon(v)?.35:1,pha=ca.map((_,i)=>i*2.1),vt=ca.map((_,i)=>({x:90+i*90,y:70+i*18,h:1}));
    let t0=performance.now();
    const buoc=t=>{
      if(!ca[0]?.isConnected||document.hidden){vong=null;return;}
      const dt=Math.min(.2,(t-t0)/1000);t0=t;
      ca.forEach((g,i)=>{
        const p=vt[i];let dx,dy;
        if(moi){dx=moi.x-p.x;dy=moi.y-p.y;}else{const s=t/1000*cham+pha[i];dx=150+110*Math.sin(s*.45)-p.x;dy=70+26*Math.sin(s*.9)+i*12-p.y;}
        const toc=(moi?90:40)*cham;const d=Math.hypot(dx,dy)||1;const b=Math.min(d,toc*dt);
        p.x+=dx/d*b;p.y+=dy/d*b;if(Math.abs(dx)>2)p.h=dx<0?1:-1;
        g.setAttribute('transform',`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${p.h} 1)`);
      });
      vong=requestAnimationFrame(buoc);
    };
    if(vong)cancelAnimationFrame(vong);vong=requestAnimationFrame(buoc);
  }
  function veBeCa(noi){
    const v=trang();
    if(!v.nhan){noi.append(el('p','g83-chu','Bể cá mở ở ngày chơi thứ 3 hoặc tháng thuê thứ 2.'));return;}
    const khung=el('div','g83-be-khung');khung.innerHTML=veBe(v);noi.append(khung);
    const b=buon(v),an=anHomNay(v);
    const ds=el('div','g83-ca-ds');
    for(const c of v.ds)ds.append(el('p','g83-chu',`${c.ten} · nấc ${c.nac}/${NAC}`+(c.nac===NAC?' · lớn đẹp rồi':'')));
    ds.append(el('p','g83-chu',`${ngayTuoi(v)} ngày tuổi`+(v.chuoi&&(an||v.anCuoi===homQua())?` · cho ăn ${v.chuoi} ngày liền`:'')));
    noi.append(ds);
    const tt=el('p','g83-chu g83-ca-tt',an?'Hôm nay cá no rồi. Mai cho ăn tiếp nhé.':b?'Cá hơi buồn vì đói, bơi chậm. Rắc mồi là vui lại.':'Mỗi ngày cho ăn 1 lần, cá lớn 1 nấc.');
    noi.append(tt);
    const h=el('div','g83-hang'),r=nut(an?'Mai cho ăn tiếp':'Rắc mồi',()=>{
      if(r.disabled)return;r.disabled=true;
      const sv=khung.querySelector('svg'),m=sv.querySelector('.g83-moi');
      moi={x:150,y:60};m.innerHTML=[-14,0,12].map((d,i)=>`<circle class="g83-hat" cx="${150+d}" cy="${16+i*3}" r="3" fill="#8a5a2b"/>`).join('');
      setTimeout(()=>{const kq=choAn();moi=null;m.textContent='';
        if(kq){
          let chu='Cá ăn ngon lành.';
          if(kq.thuong.length)chu='Cá lớn đẹp nấc 5, được thêm '+kq.thuong.join(', ')+' cho bể.';
          if(kq.caMoi)chu+=' Bể có chỗ cho cá thứ hai: '+TEN[1]+' tới ở.';
          try{loa(chu,3200);}catch{}
        }
        C.veLai();
      },1400);
    });
    r.dataset.choAn='1';r.disabled=an;h.append(r);noi.append(h);
    boi(noi,v);
  }
  // Tab ẩn: vòng vẽ dừng; quay lại mà bảng còn mở ở bể cá thì vẽ lại.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!vong&&document.querySelector('#gocNha .g83-be'))C.veLai();});
  const css=document.createElement('style');
  css.textContent='#gocNha .g83-be{display:block;width:100%;height:auto}#gocNha .g83-bong{animation:g83len 3.2s linear infinite}#gocNha .g83-hat{animation:g83roi 1.3s ease-in forwards}@keyframes g83len{from{transform:translateY(0);opacity:.9}to{transform:translateY(-130px);opacity:0}}@keyframes g83roi{to{transform:translateY(46px)}}#gocNha .g83-ca-ds p{margin:2px 0}body.g83-an #gocNha *{animation-play-state:paused!important}';
  document.addEventListener('visibilitychange',()=>document.body.classList.toggle('g83-an',document.hidden));
  document.head.append(css);
  C.dangKy({ma:'ca',co:'ca',ten:'🐟 Bể cá',gioi:'Bể cá nhỏ trong phòng: mỗi ngày rắc mồi 1 lần, cá lớn dần và đổi màu.',mo:()=>daVao()&&!!trang().nhan,khoa:()=>daVao()&&!trang().nhan?'Bể cá mở ở ngày chơi thứ 3 hoặc tháng 2':'',
    ve:veBeCa,roi:()=>{if(vong)cancelAnimationFrame(vong);vong=null;moi=null;},
    san:()=>{const v=trang();return !!v.nhan&&!anHomNay(v);},
    nhac:()=>{const v=trang();return v.nhan&&!anHomNay(v)?(buon(v)?'🐟 Cá trong bể hơi đói, rắc mồi cho cá nhé':'🐟 Cá đang chờ ăn sáng'):'';},
    ve0:()=>trang(),
    ngayMai:()=>{const v=trang();if(!v.nhan)return '';const c=v.ds.find(x=>x.nac<NAC);
      return c?'🐟 Cá chờ ăn, lên nấc '+(c.nac+1):'🐟 Cá chờ ăn sáng';}
  });
  window.CaWeb={NAC,trang,choAn,buon,anHomNay,ngayTuoi};
})();
