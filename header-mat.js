// Cutting mat: matSVG() is the printed grid (currentColor), matCutsSVG() the knife marks on top.
(function(){
const wrap=(w,h,b)=>`<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style="display:block;position:absolute;inset:0">${b}</svg>`;
const n=v=>Math.round(v*10)/10;
function geo(w,h){const nx=Math.round((w-96)/80),u=(w-96)/nx,ny=Math.floor((h-104)/u);return {nx,ny,u,x0:48,y0:(h-ny*u)/2,x1:w-48,y1:(h+ny*u)/2}}
window.matSVG=function(w,h){
 const {nx,ny,u,x0,y0,x1,y1}=geo(w,h),q=u/4;
 let fine='',half='',major='',ticks='',txt='';
 for(let i=0;i<=nx*4;i++){const x=n(x0+i*q),s=`M${x} ${n(y0)}V${n(y1)}`;if(i%4===0)major+=s;else if(i%2===0)half+=s;else fine+=s}
 for(let i=0;i<=ny*4;i++){const y=n(y0+i*q),s=`M${x0} ${y}H${n(x1)}`;if(i%4===0)major+=s;else if(i%2===0)half+=s;else fine+=s}
 // inches along the top and left, eighths marked
 const T=(x,y,t,s=17,a='middle',r='')=>`<text x="${n(x)}" y="${n(y)}" font-size="${s}" text-anchor="${a}"${r}>${t}</text>`;
 for(let i=0;i<=nx*8;i++){const x=n(x0+i*u/8),l=i%8===0?14:i%4===0?10:6;ticks+=`M${x} ${n(y0)}v${-l}`;if(i%8===0)txt+=T(x,y0-19,i/8)}
 for(let i=0;i<=ny*8;i++){const y=n(y1-i*u/8),l=i%8===0?14:i%4===0?10:6;ticks+=`M${x0} ${y}h${-l}`;if(i%8===0&&i)txt+=T(x0-18,y+6,i/8,17,'end')}
 // centimetres along the bottom and right
 const cm=u/2.54;
 for(let i=0;x0+i*cm/2<=x1+.5;i++){const x=n(x0+i*cm/2),b=i%2===0;ticks+=`M${x} ${n(y1)}v${i%10===0?14:b?10:6}`;if(b)txt+=T(x,y1+(i%10===0?31:26),i/2,i%10===0?17:12)}
 for(let i=0;y1-i*cm/2>=y0-.5;i++){const y=n(y1-i*cm/2),b=i%2===0;ticks+=`M${n(x1)} ${y}h${i%10===0?14:b?10:6}`;if(b&&i)txt+=T(x1+18,y+(i%10===0?6:4),i/2,i%10===0?17:12,'start')}
 // angle guides
 let ang='';const ray=(cx,cy,deg,dir)=>{const a=deg*Math.PI/180,L=Math.min((y1-y0)/Math.sin(a),(x1-x0)/Math.cos(a));return [cx+dir*Math.cos(a)*L,cy-Math.sin(a)*L]};
 for(const [cx,dir] of [[x0,1],[x1,-1]])for(const d of [30,45,60]){const e=ray(cx,y1,d,dir);ang+=`M${n(cx)} ${n(y1)}L${n(e[0])} ${n(e[1])}`;
  for(const f of dir>0?[.36,.93]:[.93]){const px=cx+(e[0]-cx)*f,py=y1+(e[1]-y1)*f;txt+=`<g transform="translate(${n(px)} ${n(py)}) rotate(${-dir*d})">${T(0,-7,d+'°',17)}</g>`}}
 // protractor in the bottom right corner
 let arc='',R=Math.min(3.5*u,(x1-x0)*.62);
 for(const r of [R,R-16,R*.5])arc+=`M${n(x1-r)} ${n(y1)}A${n(r)} ${n(r)} 0 0 1 ${n(x1)} ${n(y1-r)}`;
 for(let d=0;d<=90;d+=5){const a=d*Math.PI/180,l=d%15?16:28;arc+=`M${n(x1-Math.cos(a)*R)} ${n(y1-Math.sin(a)*R)}L${n(x1-Math.cos(a)*(R-l))} ${n(y1-Math.sin(a)*(R-l))}`;
  if(d%15===0&&d&&d<90)txt+=T(x1-Math.cos(a)*(R+17),y1-Math.sin(a)*(R+17)+6,d,16)}
 // nested size guides from the top left, with dimensions
 let box='';for(const [a,b] of [[3,2],[5,3],[7,5]])if(a<nx&&b<ny){box+=`M${n(x0+a*u-6)} ${n(y0)}V${n(y0+b*u-6)}H${x0}`;txt+=T(x0+a*u-14,y0+b*u-14,`${a} × ${b}`,15,'end')}
 const title=w>h?`SELF-HEALING CUTTING MAT  ·  ${nx} × ${ny} IN  ·  J. SHAO`:`CUTTING MAT  ·  ${nx} × ${ny} IN  ·  J. SHAO`;
 return wrap(w,h,`<g fill="none" stroke="currentColor"><path d="${fine}" stroke-width="1" opacity=".38"/><path d="${half}" stroke-width="1.6" opacity=".6"/><path d="${ang}" stroke-width="2" opacity=".8" stroke-dasharray="12 6"/><path d="${box}" stroke-width="2.4" stroke-dasharray="3 6"/><path d="${major}" stroke-width="3.2" opacity=".92"/><path d="${arc}" stroke-width="2.4"/><path d="${ticks}" stroke-width="2"/><rect x="${x0}" y="${n(y0)}" width="${n(x1-x0)}" height="${n(y1-y0)}" stroke-width="5.5"/></g>`+
  `<g fill="currentColor" stroke="var(--mat)" stroke-width="7" stroke-linejoin="round" paint-order="stroke" font-family="Oswald,sans-serif" font-weight="600" letter-spacing=".5">${txt}</g>`+
  `<g fill="currentColor" font-family="Oswald,sans-serif" font-weight="600">${`<text x="${x0}" y="${n(y1+48)}" font-size="13" letter-spacing="3">${title}</text>`}<text x="${x0-24}" y="${n(y0-19)}" font-size="12" text-anchor="middle">IN</text><text x="${n(x1+22)}" y="${n(y1+26)}" font-size="12" text-anchor="middle">CM</text></g>`);
};
window.matCutsSVG=function(w,h){
 const {u,x0,y0,x1,y1}=geo(w,h);let s=20261,sh='',hi='',sc='';
 const r=()=>(s=(s*16807)%2147483647)/2147483647, X=f=>x0+(x1-x0)*f, Y=f=>y0+(y1-y0)*f;
 // a slit that is widest in the middle and tapers to nothing; bend curves it
 const slit=(ax,ay,bx,by,wd,bend=0)=>{const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,mx=(ax+bx)/2+nx*bend,my=(ay+by)/2+ny*bend;wd*=1.35;
  const p=(o,k)=>`M${n(ax+o)} ${n(ay+o)}Q${n(mx+nx*wd*k+o)} ${n(my+ny*wd*k+o)} ${n(bx+o)} ${n(by+o)}Q${n(mx-nx*wd*k+o)} ${n(my-ny*wd*k+o)} ${n(ax+o)} ${n(ay+o)}Z`;
  sh+=p(1.4,1.35);hi+=p(0,.8)};
 const polar=(x,y,a,L,wd,b)=>slit(x,y,x+Math.cos(a)*L,y+Math.sin(a)*L,wd,b);
 // long ruler cuts, some doubled where the blade went over twice
 const long=w>h?[[.02,.07,.6,.045],[.55,.03,.585,.98],[.67,.52,.995,.485],[.04,.9,.42,.965],[.83,.02,.79,.62],[.985,.3,.975,.93]]:[[.05,.05,.95,.085],[.03,.02,.05,.55],[.96,.2,.93,.7],[.06,.83,.9,.8],[.55,.7,.6,.99]];
 for(const [a,b,c,d] of long){slit(X(a),Y(b),X(c),Y(d),2.6);if(r()>.35)slit(X(a)+4+r()*4,Y(b)+5,X(c)-20*r(),Y(d)+4+r()*3,1.7)}
 // rectangles cut out with the corners overshot
 for(const [cx,cy,a,b,t] of (w>h?[[.72,.44,1.5,1.05,.05],[.33,.9,1.9,.9,-.04],[.93,.63,1,1.3,.08]]:[[.55,.07,2.4,1.1,-.05],[.3,.93,2,1.2,.06]])){
  const c=Math.cos(t),q=Math.sin(t),P=(x,y)=>[X(cx)+(x*c-y*q)*u,Y(cy)+(x*q+y*c)*u],o=()=>.08+r()*.16;
  for(const [p1,p2] of [[P(-a/2-o(),-b/2),P(a/2+o(),-b/2)],[P(a/2,-b/2-o()),P(a/2,b/2+o())],[P(a/2+o(),b/2),P(-a/2-o(),b/2)],[P(-a/2,b/2+o()),P(-a/2,-b/2-o())]])slit(...p1,...p2,2.1)}
 // freehand curves
 for(const [a,b,c,d,k] of (w>h?[[.9,.05,.99,.34,46],[.62,.88,.8,.985,-38],[.3,.02,.44,.12,20]]:[[.1,.62,.5,.7,-40],[.7,.86,.98,.97,34]]))slit(X(a),Y(b),X(c),Y(d),2.2,k);
 // scattered nicks and short slices, mostly along a few working directions
 const N=Math.round(w*h/15500);for(let i=0;i<N;i++){const d=[0,Math.PI/2,-.7,.35][Math.floor(r()*4)]+(r()-.5)*.35;polar(X(r()),Y(r()),d,14+r()*r()*150,.8+r()*1.2,(r()-.5)*8)}
 // worn patches: bunches of fine parallel scratches
 for(const [cx,cy] of (w>h?[[.7,.1],[.2,.06],[.885,.47],[.4,.95],[.96,.9]]:[[.8,.05],[.12,.95],[.85,.8]])){const a=-.5+r()*1;for(let i=0;i<13;i++){const x=X(cx)+(r()-.5)*90,y=Y(cy)+(r()-.5)*56,L=22+r()*62,b=a+(r()-.5)*.16;sc+=`M${n(x)} ${n(y)}l${n(Math.cos(b)*L)} ${n(Math.sin(b)*L)}`}}
 return wrap(w,h,`<path d="${sc}" fill="none" stroke="#fff" stroke-width=".9" opacity=".34"/><path d="${sh}" fill="#0b1424" opacity=".55"/><path d="${hi}" fill="#fff" opacity=".78"/>`);
};
})();

// Fit the mat to the header: one inch keeps the same size next to the letters at any width.
(function(){
  const bg=document.querySelector('.hb-bg'), hero=document.querySelector('.hero.hb'), scene=document.querySelector('.hb-scene');
  if(!bg||!hero||!scene)return;
  let last='';
  const draw=()=>{
    const w=hero.clientWidth,h=hero.clientHeight; if(!w||!h)return;
    const phone=window.matchMedia('(max-width: 640px)').matches;
    const z=phone?624/w:1/Math.min(scene.clientWidth/1374,scene.clientHeight/855), key=[w,h,z.toFixed(3)].join();
    if(key===last)return; last=key;
    bg.innerHTML='<div class="hb-print">'+matSVG(w*z,h*z)+'</div><div class="hb-cuts">'+matCutsSVG(w*z,h*z)+'</div>';
  };
  draw();
  // the drawings can't be dragged out or saved from a right-click / long-press
  ['contextmenu','dragstart','selectstart'].forEach(t=>hero.addEventListener(t,e=>e.preventDefault()));
  if('ResizeObserver' in window)new ResizeObserver(draw).observe(hero); else addEventListener('resize',draw);
})();
