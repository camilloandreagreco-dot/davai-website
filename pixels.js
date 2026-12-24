/* DAVAI.SI picture engine: every illustration on the page is drawn here, small, in a handful of colours,
   with an ordered dither, then shown at whole-pixel size. No image files. */
(function(){
'use strict';
var B8=[0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21].map(function(v){return (v+.5)/64});
var C={ink:[9,9,11],white:[255,255,255],pink:[255,182,223],violet:[220,218,254],peri:[186,186,255],hot:[255,91,181],sky:[168,200,255]};
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function clamp(v,a,b){return v<a?a:v>b?b:v}
function smooth(a,b,v){v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)}

/* ---- a cloud map that tiles sideways ---- */
var CW=512,CH=160,cloudMap=null;
function clouds(){
  if(cloudMap)return cloudMap;
  var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  function layer(gx,gy){var g=[];for(var i=0;i<gx*(gy+1);i++)g.push(rnd());
    return function(x,y){var u=x/CW*gx,v=y/CH*gy,x0=Math.floor(u),y0=Math.floor(v),fx=u-x0,fy=v-y0;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
      var a=g[y0*gx+x0%gx],b=g[y0*gx+(x0+1)%gx],c=g[Math.min(gy,y0+1)*gx+x0%gx],d=g[Math.min(gy,y0+1)*gx+(x0+1)%gx];
      return (a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy}}
  /* puffs: round heaps standing on a flat base, roughened by noise */
  var n1=layer(24,12),n2=layer(56,26),n3=layer(110,50),heap=new Float32Array(CW*CH),i,x,y;
  var groups=[[60,58,1.15],[178,96,.8],[262,44,.95],[372,84,1.2],[470,38,.7],[318,122,.62],[110,128,.7],[430,134,.6]];
  groups.forEach(function(g){
    for(i=0;i<13;i++){
      var px=g[0]+(rnd()-.5)*92*g[2],spread=1-Math.abs(px-g[0])/(56*g[2]),r=(7+rnd()*15)*g[2]*(.55+.6*Math.max(0,spread)),py=g[1]-r*.35-Math.max(0,spread)*9*g[2]*rnd();
      for(y=Math.max(0,Math.floor(py-r));y<Math.min(CH,py+r);y++)for(x=Math.floor(px-r);x<px+r;x++){
        if(y>g[1]+2)continue;var dx=x-px,dy=y-py,d=1-(dx*dx+dy*dy)/(r*r);if(d<=0)continue;
        var k=y*CW+((x%CW)+CW)%CW;var lit=.5+.5*(-dy/r*.75-dx/r*.35);d*=clamp((g[1]+3-y)/7,0,1);heap[k]=Math.max(heap[k],Math.sqrt(d)*(.45+.55*lit))}
    }});
  cloudMap=new Float32Array(CW*CH);
  for(y=0;y<CH;y++)for(x=0;x<CW;x++){var h=heap[y*CW+x],n=n1(x,y)*.5+n2(x,y)*.3+n3(x,y)*.2;cloudMap[y*CW+x]=h>0?clamp(h*1.25+(n-.5)*.75,0,1.2):Math.max(0,(n-.66)*1.5)}
  return cloudMap;
}

/* ---- vector shapes in grey, later dithered to the phone's five inks ---- */
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function grad(g,x0,y0,x1,y1,st){var q=g.createLinearGradient(x0,y0,x1,y1);st.forEach(function(s){var v=Math.round(s[1]*255);q.addColorStop(s[0],'rgb('+v+','+v+','+v+')')});return q}
function grey(v){v=Math.round(v*255);return 'rgb('+v+','+v+','+v+')'}

/* the handset, lying flat, centred on 0,0, about 150 wide */
function handset(g){
  g.beginPath();
  g.moveTo(-74,16);g.bezierCurveTo(-80,-2,-74,-15,-58,-18);
  g.bezierCurveTo(-30,-27,30,-27,58,-18);g.bezierCurveTo(74,-15,80,-2,74,16);
  g.bezierCurveTo(73,20,69,22,64,22);g.lineTo(42,22);g.bezierCurveTo(37,22,34,19,33,14);
  g.bezierCurveTo(31,3,20,0,0,0);g.bezierCurveTo(-20,0,-31,3,-33,14);
  g.bezierCurveTo(-34,19,-37,22,-42,22);g.lineTo(-64,22);g.bezierCurveTo(-69,22,-73,20,-74,16);g.closePath();
  g.fillStyle=grad(g,0,-26,0,22,[[0,.98],[.16,.86],[.4,.6],[.75,.42],[1,.28]]);g.fill();
  g.lineWidth=2.2;g.strokeStyle=grey(0);g.stroke();
  /* light along the grip */
  g.save();g.clip();g.beginPath();g.moveTo(-52,-13);g.bezierCurveTo(-24,-20,24,-20,46,-14);g.lineWidth=2.4;g.strokeStyle=grey(1);g.stroke();
  /* seams of the two caps */
  g.lineWidth=1.4;g.strokeStyle=grey(.02);g.beginPath();g.moveTo(-76,11);g.lineTo(-32,11);g.moveTo(32,11);g.lineTo(76,11);g.stroke();g.restore();
}
/* the desk telephone: opt = {lift, tilt, shake, dial} */
function telephone(g,opt){
  opt=opt||{};var i,a;
  /* shadow on the ground */
  g.save();g.scale(1,.13);g.beginPath();g.arc(8,86/.13,104,0,7);g.fillStyle=grey(.0);g.globalAlpha=.999;g.restore();
  /* base */
  g.beginPath();g.moveTo(-92,84);g.bezierCurveTo(-96,70,-86,56,-74,38);g.bezierCurveTo(-62,18,-56,0,-50,-20);
  g.bezierCurveTo(-48,-28,-42,-31,-34,-31);g.lineTo(34,-31);g.bezierCurveTo(42,-31,48,-28,50,-20);
  g.bezierCurveTo(56,0,62,18,74,38);g.bezierCurveTo(86,56,96,70,92,84);g.bezierCurveTo(91,88,88,89,84,89);g.lineTo(-84,89);g.bezierCurveTo(-88,89,-91,88,-92,84);g.closePath();
  g.fillStyle=grad(g,-92,-10,92,30,[[0,.9],[.12,.74],[.38,.62],[.72,.46],[.9,.28],[1,.16]]);g.fill();
  g.save();g.clip();
  g.fillStyle=grad(g,0,60,0,90,[[0,0],[1,0]]);g.globalAlpha=.22;g.fillRect(-100,76,200,16);g.globalAlpha=1;
  g.lineWidth=2.6;g.strokeStyle=grey(1);g.beginPath();g.moveTo(-84,74);g.bezierCurveTo(-82,60,-70,46,-60,28);g.bezierCurveTo(-52,10,-47,-4,-43,-22);g.stroke();
  g.lineWidth=1.3;g.strokeStyle=grey(0);g.beginPath();g.moveTo(-94,78);g.lineTo(94,78);g.stroke();
  g.restore();
  g.lineWidth=2.4;g.strokeStyle=grey(0);g.stroke();
  /* the line above strokes the last path (seam); draw the outline again */
  g.beginPath();g.moveTo(-92,84);g.bezierCurveTo(-96,70,-86,56,-74,38);g.bezierCurveTo(-62,18,-56,0,-50,-20);
  g.bezierCurveTo(-48,-28,-42,-31,-34,-31);g.lineTo(34,-31);g.bezierCurveTo(42,-31,48,-28,50,-20);
  g.bezierCurveTo(56,0,62,18,74,38);g.bezierCurveTo(86,56,96,70,92,84);g.bezierCurveTo(91,88,88,89,84,89);g.lineTo(-84,89);g.bezierCurveTo(-88,89,-91,88,-92,84);g.closePath();g.stroke();
  /* cradle */
  [-1,1].forEach(function(s){g.save();g.scale(s,1);
    g.beginPath();g.moveTo(14,-31);g.lineTo(16,-42);g.lineTo(27,-42);g.lineTo(29,-36);g.lineTo(38,-36);g.lineTo(40,-46);g.lineTo(47,-46);g.lineTo(46,-28);g.closePath();
    g.fillStyle=grad(g,14,0,48,0,[[0,s<0?.55:.5],[1,s<0?.8:.25]]);g.fill();g.lineWidth=2;g.stroke();g.restore()});
  /* dial */
  g.beginPath();g.arc(0,30,41,0,7);g.fillStyle=grad(g,-30,0,30,66,[[0,.3],[.5,.55],[1,.92]]);g.fill();g.lineWidth=2.2;g.stroke();
  g.beginPath();g.arc(0,30,36,0,7);g.fillStyle=grey(1);g.fill();g.lineWidth=1.2;g.stroke();
  g.fillStyle=grey(0);g.textAlign='center';g.textBaseline='middle';
  g.save();g.translate(0,30);g.rotate(opt.dial||0);
  g.beginPath();g.arc(0,0,35,0,7);
  for(i=0;i<10;i++){a=(-62-i*29.5)*Math.PI/180;g.moveTo(Math.cos(a)*25+6.2,Math.sin(a)*25);g.arc(Math.cos(a)*25,Math.sin(a)*25,6.2,0,7,true)}
  g.fillStyle=grad(g,-28,-28,28,28,[[0,1],[.35,.72],[.7,.5],[1,.3]]);g.fill('evenodd');
  g.lineWidth=1.5;for(i=0;i<10;i++){a=(-62-i*29.5)*Math.PI/180;g.beginPath();g.arc(Math.cos(a)*25,Math.sin(a)*25,6.2,0,7);g.stroke()}
  g.restore();
  /* number dots under the holes */
  for(i=0;i<10;i++){a=(-62-i*29.5)*Math.PI/180;g.beginPath();g.arc(Math.cos(a)*25,30+Math.sin(a)*25,1.5,0,7);g.fillStyle=grey(0);g.fill()}
  /* finger stop */
  g.lineWidth=3.4;g.strokeStyle=grey(0);g.beginPath();g.moveTo(39,46);g.lineTo(26,39);g.stroke();
  g.beginPath();g.arc(0,30,13.5,0,7);g.fillStyle=grey(1);g.fill();g.lineWidth=1.8;g.stroke();
  /* play mark in the middle: the page's one sign */
  g.beginPath();g.moveTo(-4.6,22.8);g.lineTo(7.4,30);g.lineTo(-4.6,37.2);g.closePath();g.fillStyle=grey(0);g.fill();
  /* handset */
  g.save();g.translate((opt.shake||0)+(opt.lift||0)*.35,-55-(opt.lift||0));g.rotate(opt.tilt||0);handset(g);g.restore();
}
function cord(g,x0,y0,x1,y1,sag,n,r){
  g.lineWidth=2.6;g.strokeStyle=grey(0);g.beginPath();
  for(var i=0;i<=n*14;i++){var t=i/(n*14),bx=x0+(x1-x0)*t-Math.sin(t*Math.PI)*sag,by=y0+(y1-y0)*t+Math.sin(t*Math.PI*2)*6,a=t*n*Math.PI*2;
    var X=bx+Math.sin(a)*r,Y=by+Math.cos(a)*r*.8;if(i)g.lineTo(X,Y);else g.moveTo(X,Y)}
  g.stroke();
}

var LE=new Uint8Array(new Uint32Array([1]).buffer)[0]===1;
function u32(c){return LE?(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0:(c[0]<<24|c[1]<<16|c[2]<<8|255)>>>0}

/* a small canvas shown at whole-pixel size. draw(px) fills the frame */
function Stage(cv,o){
  var S={cv:cv,w:0,h:0,px:3,t:0,vis:false,show:RM?1:0,mx:0,my:0},ctx=cv.getContext('2d'),img=null,off=document.createElement('canvas'),og=off.getContext('2d',{willReadFrequently:true}),last=0,raf=0,px32,back,was=null;S.ct=-1;
  S.size=function(){
    var W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
    S.px=o.px?o.px(W):(W<700?2:3);S.w=Math.ceil(W/S.px);S.h=Math.ceil(H/S.px);cv.width=S.w;cv.height=S.h;off.width=S.w;off.height=S.h;img=ctx.createImageData(S.w,S.h);px32=new Uint32Array(img.data.buffer);back=o.back?new Uint32Array(S.w*S.h):null;S.ct=-1;was=null;S.frame()};
  /* the sky is only worked out again when the clouds have moved a whole pixel; nothing at all is drawn while nothing moves */
  S.frame=function(){if(!img)return;
    var ct=Math.floor(S.t*(o.speed||2.2)),fresh=back&&ct!==S.ct,sh=S.show,sig=(o.sig?o.sig(S):o.back&&o.flat?'':S.t)+'|'+sh+'|'+ct;
    if(sig===was)return;was=sig;
    var x,y,k,W=S.w,H=S.h,b,c;
    if(fresh){S.ct=ct;for(y=0,k=0;y<H;y++){var r0=(y&7)*8;for(x=0;x<W;x++,k++){c=o.back(x,y,B8[r0+(x&7)],S);back[k]=c?u32(c):0}}}
    if(back)px32.set(back);else px32.fill(0);
    if(!o.flat){og.setTransform(1,0,0,1,0,0);og.clearRect(0,0,W,H);o.draw(S,og);
      var shape=og.getImageData(0,0,W,H).data,inks=(o.inks||INKS).map(u32),nk=inks.length-1;
      for(y=0,k=0;y<H;y++){var row=(y&7)*8;for(x=0;x<W;x++,k++)if(shape[k*4+3]>127){b=B8[row+(x&7)];var v=shape[k*4]/255*nk,f=v|0;if(f<nk&&v-f>b)f++;px32[k]=inks[f]}}}
    if(sh<1)for(y=0,k=0;y<H;y++)for(x=0;x<W;x++,k++)if(B8[((y>>2)&7)*8+((x>>2)&7)]>sh)px32[k]=0;
    ctx.putImageData(img,0,0)};
  function loop(now){raf=0;if(!S.vis)return;if(now-last>=(o.ms||90)){S.t+=Math.min(.2,(now-last)/1000);last=now;if(S.show<1)S.show=Math.min(1,S.show+.09);S.frame();if(o.still&&S.show>=1&&!S.busy)return}raf=requestAnimationFrame(loop)}
  S.kick=function(){if(!raf&&S.vis&&!RM){raf=requestAnimationFrame(loop)}};
  new IntersectionObserver(function(e){S.vis=e[0].isIntersecting;if(S.vis){if(RM)S.frame();S.kick()}},{threshold:0}).observe(cv);
  if('ResizeObserver' in window)new ResizeObserver(S.size).observe(cv);else addEventListener('resize',S.size);
  S.size();return S;
}
var INKS=[C.ink,C.ink,C.hot,C.hot,C.pink,C.white];

/* sky ramp + clouds, used as the back of a stage. ramp from the top to the horizon */
function sky(ramp,horizon,cloudInk,opt){
  opt=opt||{};var n=ramp.length-1;
  return function(x,y,b,S){
    var hz=horizon(S);if(y>=hz)return opt.ground?opt.ground(x,y,b,S,hz):null;
    var m=clouds(),q=opt.scale||1,vy=hz>CH*1.5*q?y/q:y/hz*(CH-1),lap=Math.floor(vy/CH),cx=Math.floor((x/q+lap*190+S.ct)%CW),cy=Math.floor(vy)%CH,c=m[cy*CW+cx];
    if(c>.34){var lit=c>.62+b*.36?0:c>.42+b*.2?1:2;return lit===0?C.white:lit===1?cloudInk[0]:cloudInk[1]}
    if(c>.1&&c*1.7>b)return cloudInk[1];
    var v=y/hz*n,f=v|0;if(v-f>b)f++;return ramp[f>n?n:f];
  }}

/* telegraph poles marching to the horizon, with sagging wires and birds */
function poles(g,S,o){
  var hz=o.hz,vx=o.vx,sgn=o.side,k,prev=null,n=7;g.strokeStyle=grey(0);g.fillStyle=grey(0);
  for(k=0;k<n;k++){
    var z=1/(1+k*.62),h=o.h*z,x=vx+sgn*(o.reach*z),base=hz+o.drop*z,top=base-h,w=Math.max(1,3.4*z*o.h/150);
    g.fillRect(Math.round(x-w/2),Math.round(top),Math.max(1,Math.round(w)),Math.round(h));
    var arms=[.05,.17],pts=[];
    arms.forEach(function(a,ai){var ay=Math.round(top+h*a),aw=h*(.2-.04*ai);g.fillRect(Math.round(x-aw/2),ay,Math.max(1,Math.round(aw)),Math.max(1,Math.round(w*.7)));
      [-.46,-.18,.18,.46].forEach(function(p){var ix=x+aw*p;pts.push([ix,ay-Math.max(1,2.4*z)]);if(z>.3)g.fillRect(Math.round(ix-1*z),Math.round(ay-3*z),Math.max(1,Math.round(2*z)),Math.max(1,Math.round(3*z)))})});
    if(prev)for(var i=0;i<pts.length;i++){g.lineWidth=1;g.beginPath();var a=prev[i],b=pts[i];g.moveTo(a[0],a[1]);g.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+Math.abs(a[0]-b[0])*.11,b[0],b[1]);g.stroke()}
    else for(var j=0;j<pts.length;j++){g.lineWidth=1;g.beginPath();g.moveTo(pts[j][0],pts[j][1]);g.quadraticCurveTo(pts[j][0]+sgn*o.reach*.5,pts[j][1]+o.h*.1,pts[j][0]+sgn*o.reach*1.2,pts[j][1]-o.h*.35);g.stroke()}
    prev=pts;
  }}
window.PX={B8:B8,C:C,RM:RM,Stage:Stage,sky:sky,telephone:telephone,handset:handset,cord:cord,poles:poles,grey:grey,grad:grad,clamp:clamp,smooth:smooth,rr:rr};
})();
