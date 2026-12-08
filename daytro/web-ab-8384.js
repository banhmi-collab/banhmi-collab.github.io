// A/B #83+#84 (2/12/2026, Thảo duyệt cách C): người mới bốc ngẫu nhiên 50/50 co/khong;
// người chơi cũ = cu (vẫn thấy Hoạt động + Trò vui như bản thử). Nhóm ghi vào GA4: user property nhom_8384.
// "khong" = không hiện nút Hoạt động/Trò vui, không đổi gì khác của ván. Nạp TRƯỚC web-vuon-rau.js và web-tro-vui.js.
(() => {
  'use strict';
  if(window.ReactNativeWebView)return;
  const KHOA='day-tro-ab-8384';
  const nhom=(()=>{
    let n=null;try{n=localStorage.getItem(KHOA);}catch{}
    if(['co','khong','cu'].includes(n))return n;
    let cu=false;
    try{const q=JSON.parse(localStorage.getItem('day-tro-ngay'))||{};if(q.ngay&&q.ngay!==new Date().toDateString())cu=true;}catch{}
    try{const v=JSON.parse(localStorage.getItem('day-tro-cua-toi-v2'))||{};if((v.thang||0)>=3)cu=true;}catch{}
    // Bốc bằng crypto, không dùng Math.random để khỏi làm lệch chuỗi ngẫu nhiên của game.
    let r=0.5;try{const b=new Uint8Array(1);crypto.getRandomValues(b);r=b[0]/256;}catch{r=Math.random();}
    n=cu?'cu':(r<0.5?'co':'khong');
    try{localStorage.setItem(KHOA,n);}catch{}
    return n;
  })();
  window.Ab8384={nhom,thay:nhom!=='khong'};
  try{window.gtag?.('set','user_properties',{nhom_8384:nhom});}catch{}
})();
