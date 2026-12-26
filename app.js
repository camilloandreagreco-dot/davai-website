(function(){
'use strict';
var P=window.PX,C=P.C,RM=P.RM;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function mm2(s){s=Math.max(0,Math.round(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function m1(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function onView(el,fn,th){if(!el)return;new IntersectionObserver(function(es){es.forEach(function(e){fn(e.isIntersecting)})},{threshold:th||0}).observe(el)}
var small=function(){return innerWidth<=760};
var PLAY='<svg viewBox="0 0 10 10" aria-hidden="true" shape-rendering="crispEdges"><path d="M2 0h2v1h1v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-1v1h-2z"/></svg>';
var OK='<svg viewBox="0 0 10 10" aria-hidden="true" shape-rendering="crispEdges"><path d="M8 1h2v2h-1v1h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-2h2v1h1v1h1v-1h1v-1h1v-1h1v-1h1z"/></svg>';

/* ---------- pixel icons, drawn as text ---------- */
var IC={
talk:['................','.....XXXXX......','.....X...X......','.....X.X.X......','.....X...X......','.....X.X.X......','.....X...X......','...X.X.X.X.X....','...X.X...X.X....','...X.XXXXX.X....','...X.......X....','...XX.....XX....','....XXXXXXX.....','.......X........','.......X........','....XXXXXXX.....'],
msg:['................','.XXXXXXXXXX.....','.X........X.....','.X.XXXXXX.X.....','.X........XXXXX.','.X.XXXX...X...X.','.X........X.X.X.','.XX.XXXXXXX...X.','..X.X.X.XXX.X.X.','..XX..X.......X.','..X...XXXXXX.XX.','...........X.X..','...........XX...','............X...','................','................'],
list:['................','.XXXXXXXXXXXX...','.X..........X...','.X.XX.XXXXX.X...','.X..........X...','.X.XX.XXXX..X...','.X..........X...','.X.XX.XXXXX.X...','.X.......XXXXX..','.X.XX.XXX..X....','.X......X..X..X.','.X.XX.X.X.XXXX..','.X......X..X....','.XXXXXXXXXXXXX..','................','................'],
brief:['................','..XXXXXXXXXXX...','..X.........X...','..X.XXXX....X...','..X.X..X.XX.X...','..X.X..X....X...','..X.XXXX.XX.X...','..X.........X...','..X.XXXXXXX.X...','..X.........X...','..X.XXXXX...X...','..X.........X...','..X.XXXXXXX.X...','..X.........X...','..XXXXXXXXXXX...','................'],
map:['................','.....XXXXX......','.....X...X......','.....X...X......','.....XXXXX......','.......X........','.......X........','..XXXXXXXXXXX...','..X....X....X...','..X....X....X...','XXXXX.XXXXX.XXXX','X...X.XXXXX.X..X','X...X.XXXXX.X..X','XXXXX.XXXXX.XXXX','................','................'],
back:['................','.XX........XX...','XX..XXXXXX..XX..','X.XXX....XXX.X..','..X...XX...X....','.XX...XX...XX...','.X....XX....X...','.X....XX....X...','.X....XXXX..X...','.X..........X...','.XX........XX...','..X........X....','..XXX....XXX....','..X.XXXXXX.X....','.XX........XX...','................'],
log:['................','..XXXXXXXXXX....','..XX.......X....','..XX.......X....','..XX......XX....','..XX.....XX.X...','..XX.X..XX..X...','..XX.XXXX...X...','..XX..XX....X...','..XX........X...','..XX.......X....','..XX.......X....','..XXXXXXXXXX....','..X........X....','...XXXXXXXXX....','................'],
doc:['................','.XXXXX..........','.X...XXXXXXXX...','.X..........X...','.X.XXXXXXX..X...','.X.X.....XX.X...','.X.X.XXX..X.X...','.X.X......X.X...','.X.X.XXXX.X.X...','.X.X......X.X...','.X.X.XXXX.X.X...','.X.X......X.X...','.X.XXXXXXXX.X...','.XXXXXXXXXXXX...','................','................'],
camp:['.......X........','.......XXXX.....','.......XXXX.....','.......X........','......XXX.......','.....XX.XX......','....XX...XX.....','....X.....X.....','...XX..X..XX....','...X..XXX..X....','..XX..XXX..XX...','..X..XXXXX..X...','.XX..XXXXX..XX..','.XXXXXXXXXXXXX..','................','................'],
radar:['................','....XXXXXXX.....','..XXX.....XXX...','..X......X..X...','.XX.....X...XX..','.X..XXXX.....X..','.X.X...X.XX..X..','.X.X..XX.XX..X..','.X.X..X..X...X..','.X..XX..XX...X..','.XX...XX....XX..','..X.........X...','..XXX.....XXX...','....XXXXXXX.....','................','................']};
function icon(k,col){var d='';IC[k].forEach(function(r,y){for(var x=0;x<r.length;x++)if(r[x]==='X')d+='M'+x+' '+y+'h1v1h-1z'});return '<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path fill="'+(col||'currentColor')+'" d="'+d+'"/></svg>'}

/* ---------- a surface that appears or goes pixel by pixel ---------- */
var MASK=[];
(function(){for(var k=0;k<=8;k++){var c=document.createElement('canvas');c.width=c.height=32;var g=c.getContext('2d');for(var i=0;i<64;i++)if(P.B8[i]<k/8)g.fillRect((i&7)*4,(i>>3)*4,4,4);MASK.push('url('+c.toDataURL()+')')}})();
function dissolve(el,inn,ms){return new Promise(function(res){if(RM){res();return}var k=inn?0:8;(function f(){el.style.webkitMaskImage=el.style.maskImage=MASK[k];k+=inn?1:-1;if(k<0||k>8){if(inn)el.style.webkitMaskImage=el.style.maskImage='';res();return}setTimeout(f,ms||38)})()})}

/* ---------- the zoom outline an old computer drew when a window opened ---------- */
function zoom(a,b,done){if(RM){done&&done();return}var n=7,i=0,els=[];
  (function f(){if(i<n){var t=(i+1)/n,d=document.createElement('div');d.className='zr';d.style.cssText='left:'+(a.left+(b.left-a.left)*t)+'px;top:'+(a.top+(b.top-a.top)*t)+'px;width:'+(a.width+(b.width-a.width)*t)+'px;height:'+(a.height+(b.height-a.height)*t)+'px';document.body.appendChild(d);els.push(d)}
    if(i>=3&&els.length)els.shift().remove();i++;if(els.length)setTimeout(f,24);else done&&done()})()}
function dot(x,y){return {left:x-8,top:y-6,width:16,height:12}}

/* ---------- windows move ---------- */
var Z=10;
function draggable(w){var b=$('.win-b',w);if(!b)return;var sx,sy,ox=0,oy=0,on=false;
  b.addEventListener('pointerdown',function(e){if(e.button||e.target.closest('button'))return;on=true;sx=e.clientX-ox;sy=e.clientY-oy;b.setPointerCapture(e.pointerId);w.classList.add('dropping');if(!w.classList.contains('dw')||true)w.style.zIndex=++Z>58?(Z=30):Z;w._moved=true});
  b.addEventListener('pointermove',function(e){if(!on)return;ox=e.clientX-sx;oy=e.clientY-sy;w.style.translate=ox+'px '+oy+'px'});
  function up(){on=false;w.classList.remove('dropping')}
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)}
$$('[data-drag]').forEach(draggable);

/* ---------- menu bar ---------- */
(function(){
  var menu=$('#menu'),mb=$('#menuBtn'),ck=$('#clock');
  function set(o){menu.classList.toggle('open',o);mb.setAttribute('aria-expanded',String(o))}
  mb.addEventListener('click',function(e){e.stopPropagation();set(!menu.classList.contains('open'))});
  document.addEventListener('click',function(e){if(!menu.contains(e.target))set(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){set(false);mb.focus()}});
  menu.addEventListener('click',function(e){if(e.target.tagName==='A')set(false)});
  function tick(){var d=new Date();ck.textContent=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}tick();setInterval(tick,15000);
  var links=$$('a',menu),secs=links.map(function(a){return $(a.getAttribute('href'))}),q=0;
  function mark(){q=0;var y=innerHeight*.4,cur=-1;secs.forEach(function(s,i){var r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>y)cur=i});links.forEach(function(a,i){a.classList.toggle('on',i===cur);if(i===cur)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
  addEventListener('scroll',function(){if(!q)q=requestAnimationFrame(mark)},{passive:true});
  /* a rolled-up section opens again when you ask for it */
  $$('.bar-x').forEach(function(b){b.addEventListener('click',function(){var s=b.closest('section'),open=b.getAttribute('aria-expanded')==='true';roll(s,!open)});var h=b.parentNode;h.addEventListener('click',function(e){var s=b.closest('section');if(e.target!==b&&s.classList.contains('rolled'))roll(s,true)})});
  $$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(){var s=$(a.getAttribute('href'));if(s&&s.classList.contains('rolled'))roll(s,true)})});
})();
function roll(s,open){var b=$('.bar-x',s),r=$('.roll',s),t=$('.bar b',s).textContent;b.setAttribute('aria-expanded',String(open));b.setAttribute('aria-label',(open?'Roll up: ':'Open: ')+t);
  if(open){s.classList.remove('rolled');dissolve(r,true);dispatchEvent(new Event('resize'))}else dissolve(r,false,26).then(function(){s.classList.add('rolled');r.style.webkitMaskImage=r.style.maskImage='';var y=s.getBoundingClientRect().top;if(y<0)scrollTo({top:scrollY+y-60,behavior:'auto'})})}

/* ---------- oscilloscope ---------- */
function Osc(cv,opt){
  var g=cv.getContext('2d'),w,h,vis=false,amp=0,to=0,t=0,last=0,raf=0,px=3;opt=opt||{};
  function size(){w=Math.ceil(cv.clientWidth/px)||100;h=Math.ceil(cv.clientHeight/px)||20;cv.width=w;cv.height=h;draw()}
  function draw(){g.fillStyle='#09090b';g.fillRect(0,0,w,h);g.fillStyle='#3a3a55';for(var x=0;x<w;x+=8)for(var y=(h>>1)%8;y<h;y+=8)g.fillRect(x,y,1,1);for(x=0;x<w;x+=2)g.fillRect(x,h>>1,1,1);
    g.fillStyle=opt.col||'#ff5a1f';var py=null;for(x=0;x<w;x++){var u=x/w,e=Math.sin(u*Math.PI),s=Math.sin(x*.31+t*9)*.5+Math.sin(x*.83-t*13)*.3+Math.sin(x*.11+t*4)*.45+(Math.random()-.5)*.35;
      var v=Math.round(h/2+s*e*amp*h*.46*(.55+.45*Math.sin(t*5+u*7)));v=Math.max(1,Math.min(h-2,v));if(py==null)py=v;g.fillRect(x,Math.min(py,v),1,Math.abs(v-py)+2);py=v}}
  function loop(n){raf=0;if(!vis)return;if(n-last>55){t+=.055;last=n;amp+=(to-amp)*.35;draw();if(to===0&&amp<.01){amp=0;draw();return}}raf=requestAnimationFrame(loop)}
  function kick(){if(!raf&&vis&&!RM)raf=requestAnimationFrame(loop)}
  onView(cv,function(v){vis=v;kick()});new ResizeObserver(size).observe(cv);if(RM)amp=.7;size();
  return {talk:function(on){to=on?1:0;kick()}};
}

/* ---------- a scene: a story that waits when it is off screen or paused ---------- */
function Tale(el){var S={ep:0,vis:false,paused:false};onView(el,function(v){S.vis=v},.05);
  S.hold=function(ms){var ep=S.ep;return new Promise(function(res,rej){var left=ms,l=performance.now();(function f(){if(ep!==S.ep)return rej('stop');var n=performance.now();if(S.vis&&!S.paused)left-=Math.min(140,n-l);l=n;if(left<=0)res();else setTimeout(f,Math.min(50,Math.max(10,left)))})()})};
  S.loop=function(fn){S.ep++;var ep=S.ep;(async function(){try{while(ep===S.ep)await fn()}catch(e){if(e!=='stop')throw e}})()};return S}
function words(t){return t.split(/(\[[^\]]+\])/).map(function(p){var m=p.match(/^\[([^|\]]+)\|(\w+)\]$/);
  function w(x){return x.split(/(\s+)/).map(function(q){return q?(/^\s+$/.test(q)?' ':'<span class="wd">'+esc(q)+'</span>'):''}).join('')}
  return m?'<mark data-k="'+m[2]+'">'+w(m[1])+'</mark>':w(p)}).join('')}
function plain(t){return t.replace(/\[([^|\]]+)\|\w+\]/g,'$1')}
async function speak(S,el,t,ms,on){el.innerHTML=words(t);var ws=$$('.wd',el);for(var i=0;i<ws.length;i++){ws[i].classList.add('in');var m=ws[i].parentNode;if(m.tagName==='MARK'&&m.lastElementChild===ws[i]){m.classList.add('on');on&&on(m.getAttribute('data-k'))}await S.hold(ms)}}

/* ---------- the hero: the landscape, the telephone, the example call ---------- */
var tel={lift:0,tilt:0,shake:0,dial:0,ring:0,to:0,spin:0};
(function(){
  var cv=$('#sky');var geo={x:0,y:0,k:1};
  var birds=[[.1,0],[.13,0],[.155,0]],fly=0;
  function hz(S){return Math.round(S.h*(small()?.8:.84))}
  /* motion of the set; the answer tells whether anything moved */
  function sig(S){
      if(!RM){tel.lift+=(tel.to*(small()?15:26)-tel.lift)*.35;tel.tilt=-tel.lift*.006;tel.shake=tel.ring>0?((Math.floor(S.t*11)%2)?1.6:-1.6):0;if(tel.ring>0)tel.ring-=.09;if(tel.spin>0){tel.spin-=.09;tel.dial=tel.spin>.55?tel.dial+.42:tel.dial*.72}else tel.dial*=.7}
    return [Math.round(tel.lift*4),Math.round(tel.dial*50),tel.shake,tel.ring>0?Math.floor(S.t*11):0,S.w,S.h].join()}
  var St=P.Stage(cv,{sig:sig,back:P.sky([C.sky,C.sky,C.peri,C.violet,C.soft],hz,[C.violet,C.peri],{ground:function(x,y,b,S,h){return (y-h)/(S.h-h)*1.25>b?C.soft:C.white}}),
    draw:function(S,g){
      var h=hz(S),m=small();
      if(m){var gap=$('.phone-gap').getBoundingClientRect(),c0=cv.getBoundingClientRect();var gy=(gap.top-c0.top)/S.px,gh=gap.height/S.px;geo.k=Math.min(S.w*.8/184,gh*.94/190);geo.x=S.w*.53;geo.y=gy+gh-89*geo.k+2;h=Math.round(gy+gh*.72)}
      else{geo.k=Math.min(S.w*.31/184,S.h*.6/178);geo.x=S.w*.475;geo.y=S.h*.955-89*geo.k}
      P.poles(g,S,{hz:h,vx:geo.x-10*geo.k,side:-1,h:m?S.h*.2:S.h*(innerHeight<761?.2:.34),reach:S.w*(m?.5:.455),drop:(S.h-h)*(m?.3:.8)});
      if(tel.ring>0){g.strokeStyle=P.grey(0);g.lineWidth=2;for(var i=0;i<3;i++)[-1,1].forEach(function(s){g.beginPath();var a=s>0?0:Math.PI;g.arc(geo.x+s*62*geo.k,geo.y-58*geo.k,(24+i*9+(Math.floor(S.t*11)%2)*3)*geo.k,a-.5,a+.5);g.stroke()})}
      g.save();g.translate(geo.x,geo.y);g.scale(geo.k,geo.k);P.cord(g,-88,78,-66+tel.lift*.2,-36-tel.lift*.75,34,12,4.6);P.telephone(g,tel);g.restore();
    }});
  cv.style.cursor='';
  $('.hero').addEventListener('click',function(e){if(e.target.closest('a,button,.win'))return;var r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/St.px,y=(e.clientY-r.top)/St.px,dx=(x-geo.x)/geo.k,dy=(y-geo.y)/geo.k;if(Math.abs(dx)<92&&dy>-84&&dy<90){if(dx*dx+(dy-30)*(dy-30)<1700)tel.spin=1;else tel.ring=1.6}});

  /* the example call */
  var say=$('#hSay'),T=$('#hT'),li={},st=$('#hSt'),osc=Osc($('#hOsc')),pl=$('#hPlay'),pz=$('#hPause');$$('#hTodo li').forEach(function(l){li[l.getAttribute('data-k')]=l});
  if(RM){say.textContent="Perfect. I'll email you the case study.";T.textContent='02:14';pz.hidden=true;return}
  var S=Tale($('#wAfter')),Sv=Tale(cv),clk=0,sec=0;setInterval(function(){if(clk&&!S.paused&&(S.vis||Sv.vis)){sec++;T.textContent=mm2(sec)}},1000);
  S.hold=(function(){return function(ms){var ep=S.ep;return new Promise(function(res,rej){var left=ms,l=performance.now();(function f(){if(ep!==S.ep)return rej('stop');var n=performance.now();if((S.vis||Sv.vis)&&!S.paused)left-=Math.min(140,n-l);l=n;if(left<=0)res();else setTimeout(f,Math.min(50,Math.max(10,left)))})()})}})();
  pz.addEventListener('click',function(){S.paused=!S.paused;pz.textContent=S.paused?'Play':'Pause';osc.talk(false)});
  var first=true;
  /* each line fills in as the words are said */
  function ready(k){k={a:'inv',c:'mail',log:'log'}[k];if(k){li[k].classList.remove('wait');dissolve(li[k],true)}}
  S.loop(async function(){
    Object.keys(li).forEach(function(k){li[k].classList.add('wait')});pl.classList.remove('down');say.innerHTML='';sec=0;T.textContent='00:00';clk=0;tel.to=0;
    st.textContent='Calling from your phone';tel.spin=1;await S.hold(first?350:1200);tel.ring=1.3;await S.hold(first?700:1500);tel.to=1;clk=1;sec=126;T.textContent='02:06';st.textContent='Listening to your side';
    await S.hold(first?150:500);first=false;osc.talk(true);await speak(S,say,'So [Tuesday at three|a] works for you?',150,ready);osc.talk(false);await S.hold(1000);
    osc.talk(true);await speak(S,say,"Perfect. I'll [email you|b] the [case study.|c]",150,ready);osc.talk(false);await S.hold(900);
    tel.to=0;clk=0;st.textContent='You hung up. Getting it ready';await S.hold(800);
    ready('log');await S.hold(420);
    st.textContent='Ready. Press play';await S.hold(2200);pl.classList.add('down');await S.hold(260);pl.classList.remove('down');st.textContent='Opened in your mail app';await S.hold(4200);
  });
})();

/* ---------- three numbers ---------- */
(function(){if(RM)return;var a=$('#nA'),b=$('#nB'),done=false;onView($('.nums'),function(v){if(!v||done)return;done=true;var t0=performance.now();(function f(n){var p=Math.min(1,(n-t0)/1100);p=Math.round(p*14)/14;a.textContent=mm2(960*p);b.textContent=Math.max(1,Math.round(12*p));if(p<1)requestAnimationFrame(f)})(t0)},.25)})();

/* ---------- sixty of a hundred ---------- */
(function(){var cv=$('#dots'),g=cv.getContext('2d'),N=10,c=16,n=RM?60:0;cv.width=cv.height=N*c;
  var ph=['..XXXXXXXXX..','.XXXXXXXXXXX.','.XX..XXX..XX.','.....XXX.....','...XXXXXXX...','..XXX...XXX..','..XX.....XX..','.XXX.....XXX.','.XXXX...XXXX.','.XXXXXXXXXXX.','.XXXXXXXXXXX.'];
  function draw(){g.clearRect(0,0,N*c,N*c);for(var i=0;i<100;i++){var x=(i%N)*c+1,y=Math.floor(i/N)*c+2,off=i<n;g.fillStyle=off?'#93b3ec':'#09090b';ph.forEach(function(r,yy){for(var xx=0;xx<13;xx++)if(r[xx]==='X')g.fillRect(x+xx,y+yy,1,1)});if(off){g.fillStyle='#ff5a1f';for(var k=0;k<12;k++){g.fillRect(x+k,y+k-1,2,1);g.fillRect(x+12-k,y+k-1,2,1)}}}}
  draw();var go=false;onView(cv,function(v){if(v&&!go&&!RM){go=true;(function f(){n+=2;draw();if(n<60)setTimeout(f,45)})()}},.4)})();

/* ---------- the tab tax: windows pile up as you scroll ---------- */
(function(){
  var desk=$('#desk'),pin=$('#pin'),hud=$('#hud'),hT=$('#hudT'),dv=$('#dDavai');
  function sh(rows){return '<table class="sheet">'+rows.map(function(r){return '<tr>'+r.map(function(c){return '<td'+(/N\/A|REF|\?\?|wrong/i.test(c)?' class="err"':'')+'>'+esc(c)+'</td>'}).join('')+'</tr>'}).join('')+'</table>'}
  var W=[
   ['call_list_FINAL (3).xls','Spreadsheet','Pick the next name',15,sh([['Name','Company','Mobile','Notes'],['Giulia R.','Esempio Software','+39 3** *417','no answer'],['Marco B.','Esempio Software','#N/A','wrong number??'],['Sofia R.','Brezzalink','+39 3** *906','call back thu?']]),3,25,2,31,470,330],
   ['People search','People search','Right person?',90,'<div class="row3"><b>Giulia R.</b><span>Head of Operations</span></div><div class="row3"><b>Giulia R.</b><span>Operations analyst</span></div><div class="row3"><b>Giulia R.</b><span>Shop manager</span></div><p class="lbl">3 results. Which Giulia is yours?</p>',55,15,38,40,330,240],
   ['Data tools (3)','3 data tools','Hunt for a mobile',120,'<div class="row3"><b>Tool one</b><span>No mobile found</span></div><div class="row3"><b>Tool two</b><span>No mobile found</span></div><div class="row3"><b>Tool three</b><span>+39 3** *** *417</span></div>',30,45,6,52,310,240],
   ['CRM, contact','CRM','Check past touches',60,'<p><b>Giulia R.</b><br>Owner: Marco (left in June)</p><div class="row3"><b>Call</b><span>No answer</span></div><div class="row3"><b>Task: "follow up???"</b><span>12 days late</span></div>',66,44,30,60,340,250],
   ['Softphone','Softphone','Copy, paste, dial',30,'<p class="bit" style="font-size:17px;margin-bottom:8px">+39 3** *** *417</p><div class="keys"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span></div>',5,55,58,33,210,170],
   ['New tab (212 open)','Browser tab','Scribble the notes',45,'<p class="mailp" style="min-height:0;font-size:14px">giulia tue 3pm?? send case study + pricing?? ask about marco</p><div class="row3" style="margin-top:8px"><span>Search: giulia tue 3pm meaning</span></div>',38,19,10,66,320,240],
   ['CRM, log a call','CRM','Log it, 7 fields',90,'<p class="lbl" style="margin-bottom:7px">Review the errors on this page (3)</p><div class="fldx"><span>Type *</span><span class="bad">None</span><span>Result *</span><span class="bad">None</span><span>Due date *</span><span class="bad">None</span><span>Subject</span><span>Call</span></div>',70,20,34,46,310,240],
   ['Sales > Decks > FINAL','File share','Find the right deck',75,'<div class="row3"><b>Case_Study.ppt</b><span>12 Mar</span></div><div class="row3"><b>Case_Study_final.ppt</b><span>2 Apr</span></div><div class="row3"><b>Case_Study_final_v7_FINAL.ppt</b><span>3 Apr</span></div><p class="lbl">Which one is the latest?</p>',18,66,4,38,350,262],
   ['Mail, new message','Mail','Write the follow-up',240,'<div class="fldx" style="grid-template-columns:5em 1fr"><span>To</span><span>giulia.r***</span><span>Subject</span><span>Following up on our call</span></div><p style="margin:9px 0">Hi Giulia, thanks for your time today. As discussed, please find attached</p><div class="row3"><b>Case_Study_v7_FINAL.ppt</b><span>38 MB, too large to send</span></div>',46,56,14,55,390,262],
   ['Calendar, new event','Calendar','Build the invite',90,'<div class="fldx" style="grid-template-columns:4.6em 1fr"><span>Title</span><span>Acme / Esempio ???</span><span>When</span><span>Tue, 15:00 to 15:30</span><span>Zone</span><span>Amsterdam, Berlin, Rome</span></div>',1,40,42,68,320,230],
   ['Sequencer','Sequencer','Add the next step',45,'<p><b>Q4 cold list, 7 steps, 21 days</b></p><p style="margin:7px 0 0">Giulia R. is already in 2 other sequences. Add anyway?</p>',68,69,24,36,310,220],
   ['Forecast_Q4_v3.xls','Spreadsheet','Comment, forecast',60,sh([['Account','Value','Stage'],['Esempio Software','12,000','Meeting?'],['Brezzalink','8,500','??'],['Total','#REF!','Due 17:00']]),33,32,5,47,390,262]];
  var els=W.map(function(w,i){var d=document.createElement('div');d.className='win dw';d.setAttribute('data-drag','');d.style.cssText='--x:'+w[5]+'%;--y:'+w[6]+'%;--mx:'+w[7]+'%;--my:'+w[8]+'%;--w:'+w[9]+'px;--mw:'+w[10]+'px;z-index:'+(10+i);d.innerHTML='<div class="win-b"><i></i><b>'+esc(w[0])+'</b></div><div class="win-c">'+w[4]+'</div>';desk.insertBefore(d,dv);draggable(d);
    $('.win-b i',d).addEventListener('pointerdown',function(e){e.stopPropagation();nag(d)});return d});
  var nags=['You have unsaved notes: "giulia tue 3pm??"','Reminder: the forecast is due today, 17:00','Your manager: any update on Milan??','Call Sofia back Thu 9!!'],ni=0;
  function nag(from){var n=document.createElement('div');n.className='win nag';var r=desk.getBoundingClientRect(),f=from.getBoundingClientRect();n.style.left=P.clamp(f.left-r.left+30,8,r.width-280)+'px';n.style.top=P.clamp(f.top-r.top+30,90,r.height-170)+'px';n.innerHTML='<div class="win-b"><i></i><b>Wait</b></div><div class="win-c"><p>'+esc(nags[ni++%nags.length])+'</p><button class="btn sm" type="button" tabindex="-1">OK</button></div>';desk.appendChild(n);$('button',n).addEventListener('click',function(){n.remove()});draggable(n);$$('.nag',desk).slice(0,-3).forEach(function(x){x.remove()})}
  if(small())els.forEach(function(d,i){if(i%2)$('.win-b',d).style.background='#f3dfbd'});
  var shown=0,closed=false,secs=0,target=0,raf=0;
  function clock(){raf=0;var d=target-secs;if(Math.abs(d)<1)secs=target;else secs+=d*.2+(d>0?.5:-.5);hud.textContent=m1(secs);if(secs!==target)raf=requestAnimationFrame(clock)}
  function goTo(t){target=t;if(RM){secs=t;hud.textContent=m1(t)}else if(!raf)raf=requestAnimationFrame(clock)}
  function set(n,end){
    var i;
    if(n!==shown){
      for(i=0;i<12;i++){var on=i<n;if(on&&!els[i].classList.contains('open')&&!end){(function(el,anim){if(!anim){el.classList.add('open');return}var r=desk.getBoundingClientRect(),b=el.getBoundingClientRect();zoom(dot(r.left+r.width/2,r.top+r.height),b,function(){if(shown>els.indexOf(el)&&!closed)el.classList.add('open')})})(els[i],i>=n-2)}else if(!on)els[i].classList.remove('open')}
      shown=n;var s=0;for(i=0;i<n;i++)s+=W[i][3];if(!end){goTo(s);
        hT.innerHTML=n?'<strong>'+esc(W[n-1][2])+'</strong>'+esc(W[n-1][1])+', tab '+(n+(n>2?2:0))+', +'+m1(W[n-1][3]):'<strong>One call, the old way</strong>Keep scrolling. Tabs will open.'}
    }
    if(end!==closed){closed=end;desk.classList.toggle('done',end);
      if(end){$$('.nag',desk).forEach(function(x){x.remove()});els.forEach(function(el,k){if(!el.classList.contains('open'))return;var b=el.getBoundingClientRect(),r=desk.getBoundingClientRect();setTimeout(function(){el.classList.remove('open');if(k%2===0)zoom(b,dot(r.left+r.width/2,r.top+r.height/2))},RM?0:k*38)});
        goTo(52);hT.innerHTML='<strong>The same call with Davai</strong>One place. You talk, Davai does it.';dv.hidden=false;if(!RM){dv.style.visibility='hidden';setTimeout(function(){if(!closed)return;dv.style.visibility='';dissolve(dv,true)},520)}}
      else{dv.hidden=true;shown=-1;set(n,false)}}
  }
  function read(){q=0;var r=pin.getBoundingClientRect(),len=r.height-desk.clientHeight;if(len<40){return}var p=P.clamp((innerHeight-desk.clientHeight-r.top)/len,0,1);set(P.clamp(Math.floor(p/.76*12.6),0,12),p>.84)}
  var q=0;addEventListener('scroll',function(){if(!q)q=requestAnimationFrame(read)},{passive:true});addEventListener('resize',read);
  if(RM||getComputedStyle(desk).position!=='sticky'){els.forEach(function(e){e.classList.add('open')});shown=12;hud.textContent='16:00';hT.innerHTML='<strong>One call, the old way</strong>Twelve tabs, about 16 minutes.'}else read();
})();

/* ---------- click, talk, press play: each one answers ---------- */
var LONG="Hi Giulia,\n\nThanks for your time today. The invite for Tuesday at 15:00 is on its way. Here is the case study I mentioned, so your team can read it before we speak.\n\nSee you Tuesday,\nAlex",SHORT="Hi Giulia,\n\nInvite for Tuesday at 15:00 on its way. Case study here.\n\nSee you then,\nAlex";
(function(){
  var b=$('#b1b'),t=$('#b1t'),on=0;b.addEventListener('click',function(){clearTimeout(on);b.classList.add('go');$('span',b).textContent='Calling Giulia';t.textContent='Your own phone rings out. No dialer.';on=setTimeout(function(){b.classList.remove('go');$('span',b).textContent='+39 3** *** *417';t.textContent='Try it. The number is the button.'},2600)});
  var o=Osc($('#b2o'),{col:'#a8cdf7'}),s=$('#b2s'),c=$('#b2c'),LB={a:'Tue 15:00',b:'Follow-up',c:'Case study'},TX="[Tuesday at three|a] works. I'll [send you|b] the [case study.|c]";
  if(RM){s.innerHTML=words(TX);$$('mark',s).forEach(function(m){m.classList.add('on')});c.innerHTML='<span>Tue 15:00</span><span>Follow-up</span><span>Case study</span>'}
  else{var S=Tale($('#b2'));S.loop(async function(){c.innerHTML='';s.innerHTML='';await S.hold(700);o.talk(true);await speak(S,s,TX,210,function(k){c.insertAdjacentHTML('beforeend','<span>'+LB[k]+'</span>');dissolve(c.lastChild,true)});o.talk(false);await S.hold(4200)})}
  var m=$('#b3m'),p=$('#b3p'),v=$('#b3s'),h=$('#b3t'),sh=false;
  v.addEventListener('click',function(){sh=!sh;dissolve(m,false,18).then(function(){m.textContent=sh?SHORT:LONG;dissolve(m,true,24)});if(RM)m.textContent=sh?SHORT:LONG;v.textContent=sh?'Bring the long one back':'Say “Make it shorter”';h.textContent=sh?'Done. Shorter.':'Case study linked from your library.'});
  p.addEventListener('click',function(){h.textContent='In real life this opens in your own mail app, ready to send. You press send.';p.innerHTML=OK;setTimeout(function(){p.innerHTML=PLAY},2200)});
})();

/* ---------- one calling day: six moments that usually slip ---------- */
(function(){
  function ln(a,b,c){return '<div class="ln"><div><b>'+a+'</b>'+(b?'<small>'+b+'</small>':'')+'</div>'+(c?'<span>'+c+'</span>':'')+'</div>'}
  var D=[
   ['08:30','The day','Your day, in one line.','Every working morning one line says what is due. No list to go through.','Good morning',ln('Due today: 2 call-backs, 1 task','Press it and the list opens')+ln('Sofia R.','Brezzalink','10:30')+ln('Marco B.','Esempio Software','15:00')],
   ['10:30','The call-back','You said half past ten. It is.','The call-back comes up by itself, on whatever page you are. If you are on a call, it waits for you to hang up.','Call-back due',ln('Sofia R., Brezzalink','You agreed on Thursday, 10:30','Due now')+'<div class="chips"><span>Call</span><span>Move</span></div>'],
   ['11:40','The connection','The Wi-Fi drops. You don\'t.','In a camp, somebody Davai has just checked still rings. The result saves itself when you are back online.','No connection',ln('Marco B.','Checked 6 minutes ago','Rings')+ln('Meeting booked','Kept on this device','Saved 11:52')],
   ['14:05','The team','Two reps press Next.','One list, the whole team on it. Next never gives one person to two reps.','Next in the queue',ln('You','','Giulia R.')+ln('Luca','','Chiara L.')+ln('The same person twice','','Never')],
   ['15:20','The no','“Please don\'t call me again.”','Mark it once. It holds on every saved record of that person, for every rep in your company.','Do not contact',ln('Paolo V.','Dentrova Labs','Do not contact')+ln('Next','Goes past them, for everybody')+ln('Call and Message','','Off')],
   ['17:30','The day off','Off tomorrow? Covered.','Your manager gives your call-backs to a colleague in one press. They come up there at their hour.','Tasks',ln('2 call-backs, 1 task','Yours, for tomorrow')+ln('Now with Luca','One press, and you both see it','Undo')]];
  var T=$('#dyT'),c=$('#dyC'),h=$('#dyH'),x=$('#dyX'),nm=$('#dyN'),v=$('#dyV'),pn=$('#dyP'),st=$('#dyS'),cur=-1,auto=!RM,run=0;
  T.innerHTML=D.map(function(d,i){return '<button type="button" role="tab" id="dy'+i+'" aria-controls="dyP" tabindex="-1" aria-selected="false"><b>'+d[0]+'</b><span>'+d[1]+'</span></button>'}).join('');
  var bs=$$('button',T);
  function mins(t){return +t.slice(0,2)*60+ +t.slice(3)}
  function hhmm(m){m=Math.round(m);return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2)}
  function show(i){if(i===cur)return;var d=D[i],me=++run,from=cur<0?mins(d[0]):mins(c.textContent),to=mins(d[0]),k=0;cur=i;
    bs.forEach(function(b,n){b.setAttribute('aria-selected',String(n===i));b.tabIndex=n===i?0:-1;b.classList.toggle('past',n<i)});pn.setAttribute('aria-labelledby','dy'+i);
    h.textContent=d[2];x.textContent=d[3];nm.textContent=d[4];v.innerHTML=d[5];dissolve(v,true,26);
    if(RM||from===to){c.textContent=d[0];return}(function f(){if(me!==run)return;k++;c.textContent=k>=12?d[0]:hhmm(from+(to-from)*k/12);if(k<12)setTimeout(f,38)})()}
  function halt(){auto=false;st.textContent='Play'}
  bs.forEach(function(b,i){b.addEventListener('click',function(){halt();show(i)})});
  T.addEventListener('keydown',function(e){var k=e.key,n=k==='ArrowRight'?(cur+1)%6:k==='ArrowLeft'?(cur+5)%6:k==='Home'?0:k==='End'?5:-1;if(n<0)return;e.preventDefault();halt();show(n);bs[n].focus()});
  st.addEventListener('click',function(){auto=!auto;st.textContent=auto?'Pause':'Play';if(auto)show((cur+1)%6)});
  show(0);if(RM){st.hidden=true;return}
  var S=Tale($('#dy'));S.loop(async function(){await S.hold(500);if(!auto)return;var at=cur;await S.hold(4600);if(auto&&cur===at)show((cur+1)%6)});
})();

/* ---------- built in: ten items, one window ---------- */
(function(){
  var L=[
   ['list','Need a list? Ask.','Say who you want. Numbers come from your own Lusha account. No credits spent until you say go.','<p class="q">“Heads of Operations at software companies in Milan. With mobiles.”</p><div class="ln"><b>Plan ready</b><span>0 credits spent</span></div><div class="ln"><b>Giulia R.</b><span>+39 3** *** *417</span></div><div class="ln"><b>Marco B.</b><span>+39 3** *** *147</span></div><div class="ln"><div>and 48 more</div><button class="btn hot sm" type="button" data-a="go">Go</button></div>'],
   ['brief','Briefed before you dial.','Who they are, what just happened there and a first line to open with.','<p class="q">Esempio Software, Milan, 180 people</p><div class="ln"><div><b>New office in Turin</b><small>12 Dec, their own news page</small></div></div><div class="ln"><div><b>Davai suggests</b><small>“You just opened Turin. Who runs operations there?”</small></div></div>'],
   ['msg','Where they answer.','Email, WhatsApp, SMS, LinkedIn or Telegram. Davai writes it, your own app opens, you send it.','<div class="ln" style="border:0"><b>Email</b><span>Opens ready written</span></div><div class="ln"><b>WhatsApp</b><span>Opens ready written</span></div><div class="ln"><b>SMS</b><span>Opens ready written</span></div><div class="ln"><b>LinkedIn</b><span>Copied, ready to paste</span></div><div class="ln"><b>Telegram</b><span>Copied, ready to paste</span></div>'],
   ['map','Wrong person? Found.','See who else matters at the company. Names and titles cost nothing.','<div class="ln" style="border:0"><div><b>Giulia R.</b><small>Head of Operations</small></div><span>Not my budget</span></div><div class="ln"><div><b>Marco B.</b><small>Head of Procurement</small></div><button class="btn hot sm" type="button" data-a="num">Show number, 5 credits</button></div><div class="ln"><div><b>Chiara L.</b><small>Chief Financial Officer</small></div><button class="btn sm" type="button" data-a="num">Show number, 5 credits</button></div>'],
   ['back','Callbacks that happen.','Say “Thursday at nine”. It lands in your tasks.','<p class="q">“Thursday at nine, talk then.”</p><div class="ln"><div><b>Call Sofia R.</b><small>Brezzalink. In your tasks</small></div><span>Thu 09:00</span></div>'],
   ['log','Logged in Davai. Automatically.','Every call and every follow-up on one timeline. Nobody types.','<div class="ln" style="border:0"><b>Call, 02:14, meeting booked</b><span>09:02</span></div><div class="ln"><b>Invite, Tue 15:00</b><span>09:03</span></div><div class="ln"><b>Email opened in your mail app</b><span>09:03</span></div><div class="ln"><b>Fields typed</b><span style="font-size:34px">0</span></div>'],
   ['doc','The right document.','Your case studies and decks, linked from your own library.','<div class="ln" style="border:0"><s>Case_Study_final_v7_FINAL.ppt</s><span>38 MB</span></div><div class="ln"><s>Case study (1) (2).doc</s><span>9 May</span></div><div class="ln" style="background:var(--soft);margin:0 -16px -16px;padding:10px 16px"><div><b>Case study, Milan</b><small>Linked in the follow-up to Giulia</small></div><span>Yes</span></div>'],
   ['camp','Call Camps.','One live queue for the team, with targets and rankings.','<div class="ln" style="border:0"><b>Q1 push, Milan</b><span>Live, 4 reps</span></div>'+[['Anna',64],['You',59],['Luca',54],['Sara',37]].map(function(r,i){return '<div class="ln"><span style="width:5em;white-space:nowrap;text-align:left">'+(i+1)+' '+r[0]+'</span><i class="meter'+(r[0]==='You'?'':' old')+'"><i style="width:'+(r[1]/64*100)+'%"></i></i><span style="width:2em">'+r[1]+'</span></div>'}).join('')+'<div class="ln"><b>Team target</b><span>214 / 250</span></div>'],
   ['talk','Set up by talking.','Say who you sell to. Davai builds the set-up and shows every change before you save it.','<p class="q">“I sell HR software. I want HR directors in Italy, 200 people and up.”</p><div class="ln"><b>Who</b><span>HR directors</span></div><div class="ln"><b>Where</b><span>Italy</span></div><div class="ln"><b>Size</b><span>200 people and up</span></div><div class="ln"><b>Ready for you to check</b><span>0 forms</span></div>'],
   ['radar','Back from an event with calls to make.','Davai finds the events. You capture the people. They land in a Call Camp of their own.','<div class="ln" style="border:0"><div><b>Outbound Floor Milano</b><small>Corvalto is speaking. Your account</small></div><span>12 Mar</span></div><div class="ln"><div><b>Badge, card or QR code</b><small>One photo at the stand, one voice note</small></div><span>Captured</span></div><div class="ln"><div><b>The speakers\' slide</b><small>One photo, a list of names to tick</small></div><span>6 names</span></div><div class="ln"><div><b>31 people to call</b><small>In the event\'s own Call Camp</small></div><span>Ready</span></div>']];
  var fl=$('#fl'),fv=$('#fv'),cur=-1,home=fv.parentNode;
  fl.innerHTML=L.map(function(l,i){return '<button type="button" data-i="'+i+'" aria-pressed="false">'+icon(l[0])+'<span>'+l[1]+'</span></button>'}).join('');
  var bs=$$('button',fl);
  function place(){if(small()){if(fv.previousElementSibling!==bs[cur])bs[cur].after(fv)}else if(fv.parentNode!==home)home.appendChild(fv)}
  function show(i,anim){if(i===cur)return;var before=bs[i].getBoundingClientRect().top;cur=i;bs.forEach(function(b,k){b.setAttribute('aria-pressed',String(k===i))});fv.innerHTML='<p>'+L[i][2]+'</p><div class="pv">'+L[i][3]+'</div>';place();if(anim){if(small()){var d=bs[i].getBoundingClientRect().top-before;if(d)scrollBy({top:d,behavior:'instant'})}dissolve($('.pv',fv),true)}}
  fl.addEventListener('click',function(e){var b=e.target.closest('button[data-i]');if(b)show(+b.getAttribute('data-i'),true)});
  fv.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;var s=document.createElement('span');s.textContent=b.getAttribute('data-a')==='go'?'50 ready to call':'+39 3** *** *147';s.style.cssText='background:var(--soft);padding:8px';b.replaceWith(s);dissolve(s,true)});
  addEventListener('resize',place);show(0);
})();

/* ---------- take the call ---------- */
(function(){
  var T={
    p_pick:{w:'P',o:[['Giulia speaking.','r_open'],["Yes? I've got two minutes.",'r_open']]},
    r_open:{w:'R',o:[['Hi Giulia, Alex from Acme. We cut the hours teams lose to supplier invoices. Got a minute?','p_pain'],['Hi Giulia, how are you today?','p_how'],['Hi Giulia, quick one: who owns the invoice tools at Esempio?','p_role']]},
    p_how:{w:'P',o:[['Fine. Who is this?','r_open2']]},
    r_open2:{w:'R',o:[['Alex from Acme. Teams like yours lose days to supplier invoices. Sound familiar?','p_pain'],['Alex from Acme, a leading provider of invoice solutions.','p_notint']]},
    p_role:{w:'P',o:[["That's me. What's it about?",'r_open2'],['Not me. The tools sit with another team.','r_who']]},
    p_pain:{w:'P',o:[["Honestly, yes. We're drowning in them.",'r_close'],['Just send me something by email.','r_info'],['Not my budget. You want someone else.','r_who'],["I'm walking into a meeting. Call me later.",'r_cb'],["We're happy with what we have. Remove my number.",'r_dnc']]},
    p_notint:{w:'P',o:[['Not interested. Remove my number.','r_dnc'],['Send me an email.','r_info']]},
    r_close:{w:'R',o:[["Then it's worth thirty minutes. Does Tuesday at three work?",'p_meet'],["Great, I'll send you some material.",'p_info2']]},
    p_meet:{w:'P',o:[['Tuesday at three works.','r_tue'],["Tuesday's full. Thursday at ten?",'r_thu']]},
    r_tue:{w:'R',o:[["[Tuesday at three|tue], perfect. I'll [send the invite|inv] and the [case study|doc].",'END:meeting']]},
    r_thu:{w:'R',o:[["[Thursday at ten|thu] it is. I'll [send the invite|inv] and the [case study|doc].",'END:meeting_thu']]},
    r_info:{w:'R',o:[['Sure. What should the email answer for you?','p_info2'],['Happy to. Shall we also book twenty minutes?','p_meet']]},
    p_info2:{w:'P',o:[['Then make it about how long it takes to go live.','r_binfo']]},
    r_binfo:{w:'R',o:[["How long it takes to go live, got it. I'll [email you|mail] the [brochure|bro] and [follow up Friday|fri].",'END:info']]},
    r_who:{w:'R',o:[['Understood. Who owns the invoice tools?','p_who'],['OK, sorry to bother you.','END:mapped']]},
    p_who:{w:'P',o:[['Marco, our Head of Procurement. Tell him I sent you.','r_ref'],["Sorry, I can't give out names.",'r_map']]},
    r_ref:{w:'R',o:[["Thanks. I'll [call Marco|ref] and say you sent me.",'END:referral']]},
    r_map:{w:'R',o:[['No problem. Thanks for your time.','END:mapped']]},
    r_cb:{w:'R',o:[['No problem. Is Thursday at nine better?','p_cb'],["Sure, I'll [try you next week|cb2].",'END:callback_vague']]},
    p_cb:{w:'P',o:[['Thursday at nine works.','r_bcb']]},
    r_bcb:{w:'R',o:[["[Thursday at nine|cb], talk then. I'll [send a short note|mail].",'END:callback']]},
    r_dnc:{w:'R',o:[['Understood. Is that a no for now, or for good?','p_dnc2'],["Understood. I'll [remove your number|dnc] today.",'END:dnc']]},
    p_dnc2:{w:'P',o:[['For now. Budget is locked until spring.','r_nur'],['For good. Thank you.','r_bdnc']]},
    r_nur:{w:'R',o:[["Budget locked until spring, understood. I'll [call you in April|apr].",'END:nurture']]},
    r_bdnc:{w:'R',o:[["Understood. I'll [remove your number|dnc] today.",'END:dnc']]}};
  var CT={tue:'Tue 15:00',thu:'Thu 10:00',inv:'Invite',doc:'Case study',mail:'Follow-up email',bro:'Brochure',fri:'Follow up Friday',ref:'Call Marco',cb:'Callback Thu 09:00',cb2:'Callback',apr:'Call in April',dnc:'Do not call'};
  var EN={meeting:'Meeting booked',info:'Send me info',referral:'Found the decision maker',mapped:'Wrong person, no name',callback:'Call me back',nurture:'Not now',dnc:'Remove my number'},OR=Object.keys(EN);
  var subs=$('#gSubs'),opts=$('#gOpts'),st=$('#gSt'),B=$('#gB'),gE=$('#gEnds'),ep=0,sec=0,clk=0,busy=false,found={},osc=null,caught=[];
  try{found=JSON.parse(localStorage.getItem('davai-endings')||'{}')||{}}catch(e){}
  function later(ms,fn){var e=ep;setTimeout(function(){if(e===ep)fn()},RM?Math.min(ms,40):ms)}
  function ends(){gE.textContent='Endings '+OR.filter(function(k){return found[k]}).length+'/7'}
  function wait(t){opts.innerHTML='<p class="gwait">'+esc(t)+'</p>'}
  function trim(){var s=$$('.sub',subs);s.forEach(function(x,i){x.classList.toggle('old',i<s.length-1)});while($$('.sub',subs).length>3)$('.sub',subs).remove()}
  function note(t){subs.insertAdjacentHTML('beforeend','<p class="sub note">'+esc(t)+'</p>');trim()}
  function start(){
    ep++;clearInterval(clk);sec=0;busy=false;caught=[];st.textContent='Ready';
    subs.innerHTML='<canvas id="gTel" aria-hidden="true"></canvas><p class="sub">First call. Giulia has never heard of you.</p>';
    var t={lift:0,shake:0,tilt:0,dial:0};window._gt=t;
    P.Stage($('#gTel'),{px:function(){return 2},ms:110,draw:function(S,g){var k=Math.min(S.w/210,S.h/186);if(t.ring){t.shake=(Math.floor(S.t*10)%2)?2:-2;t.dial=Math.max(0,1.6-S.t*.9)}g.translate(S.w/2,S.h-90*k);g.scale(k,k);P.telephone(g,t)}});
    opts.innerHTML='<button class="btn hot" type="button" id="gDial">Call Giulia</button><p class="lbl" style="text-align:center;margin-top:6px">Your goal: book the meeting</p>';
    $('#gDial').addEventListener('click',ring);
    B.innerHTML='<div class="ga"><h3>Before you dial</h3><p style="font-weight:600;font-size:19px;letter-spacing:-.03em;line-height:1.2;margin:6px 0">Esempio Software just opened an office in Turin.</p><p class="hd" style="margin:0">Giulia R., Head of Operations. Mobile found. No calls yet.</p></div><div class="ga"><h3>Next steps</h3><p style="margin-top:6px">Say a time, a document or a follow-up. Davai picks it out.</p></div><div class="ga" style="background:var(--violet)"><h3>Seven ways this call can end</h3><div class="ends">'+OR.map(function(k){return '<span'+(found[k]?' class="got">'+EN[k]:'>?')+'</span>'}).join('')+'</div></div>';
  }
  function ring(){st.textContent='Ringing';if(window._gt)window._gt.ring=1;wait('Calling from your phone');
    B.innerHTML='<div class="ga"><h3>Your side, written down</h3><canvas class="osc" id="gO" aria-hidden="true"></canvas><p id="gTr" style="min-height:4.2em;font-weight:500"></p></div><div class="ga"><h3>Next steps it picks out</h3><div class="chips" id="gC" style="margin-top:9px"></div></div>';osc=Osc($('#gO'));
    later(1500,function(){subs.innerHTML='';note('Connected');st.textContent='00:00';clk=setInterval(function(){sec++;st.textContent=mm2(sec)},1000);step('p_pick')})}
  function step(k){if(k.indexOf('END:')===0)return end(k.slice(4));busy=false;var n=T[k];
    if(n.w==='R'&&n.o.length>1){opts.innerHTML=n.o.map(function(o,i){return '<button class="gopt" type="button" data-i="'+i+'"><i>'+(i+1)+'</i><span>'+esc(plain(o[0]))+'</span></button>'}).join('');$$('.gopt',opts).forEach(function(b){b.addEventListener('click',function(){pick(n,n.o[+b.getAttribute('data-i')])})})}
    else if(n.w==='R'){wait('You');later(300,function(){pick(n,n.o[0])})}
    else{wait('Giulia is answering');later(700,function(){pick(n,n.o[Math.floor(Math.random()*n.o.length)])})}}
  function pick(n,o){if(busy)return;busy=true;var me=n.w==='R',e=ep;wait(me?'You are talking':'Giulia is talking');
    var d=document.createElement('p');d.className='sub '+(me?'me':'pro');d.innerHTML='<small>'+(me?'You':'Giulia')+'</small>'+words(o[0]);subs.appendChild(d);trim();
    var ws=$$('.wd',d),i=0,tr=$('#gTr');sec+=Math.round(ws.length*.4);osc.talk(me);if(me&&tr)tr.textContent='';
    (function nx(){if(e!==ep)return;if(i<ws.length){var w=ws[i];w.classList.add('in');if(me&&tr)tr.textContent+=(i?' ':'')+w.textContent;var m=w.parentNode;if(m.tagName==='MARK'&&m.lastElementChild===w){m.classList.add('on');var k=m.getAttribute('data-k');if(caught.indexOf(k)<0){caught.push(k);var c=$('#gC');c.insertAdjacentHTML('beforeend','<span>'+CT[k]+'</span>');dissolve(c.lastChild,true)}}i++;if(RM)nx();else setTimeout(nx,52)}
      else{osc.talk(false);later(420,function(){step(o[1])})}})()}
  function end(key){clearInterval(clk);st.textContent='Ended '+mm2(sec);note('You hung up. '+mm2(sec));wait('Davai is getting it ready');
    var thu=key==='meeting_thu',vague=key==='callback_vague',base=key.replace(/_thu|_vague/,''),day=thu?'Thursday':'Tuesday',tm=thu?'10:00':'15:00';
    var D={meeting:{a:[['inv'],['mail']],min:16,doc:'Case study linked',l:'Hi Giulia,\n\nThanks for your time today. The invite for '+day+' at '+tm+' is on its way. In 30 minutes we will show your team how others got their invoice days back. Here is the case study.\n\nSee you '+day+',\nAlex',s:'Hi Giulia,\n\nInvite for '+day+' at '+tm+' on its way. Case study here.\n\nSee you then,\nAlex'},
      info:{a:[['mail'],['task','Follow-up, Fri 10:00','In your tasks']],min:10,doc:'Brochure linked',l:'Hi Giulia,\n\nThanks for picking up today. You wanted to know how long it takes to go live. The answer is on page 2 of this brochure.\n\nCould we take 20 minutes next week to walk through it?\n\nBest,\nAlex',s:'Hi Giulia,\n\nBrochure here. Page 2 answers your question. 20 minutes next week?\n\nAlex'},
      referral:{a:[['map',1]],min:15},mapped:{a:[['map',0]],min:20},
      callback:{a:[['task',vague?'Callback, Mon 10:00':'Callback, Thu 09:00','In your tasks']].concat(vague?[]:[['mail']]),min:6,doc:'Two-page overview linked',l:'Hi Giulia,\n\nAs agreed, I will call you back on Thursday at 9:00. To keep it short, here is a two-page overview.\n\nTalk soon,\nAlex',s:'Hi Giulia,\n\nI will call you Thursday at 9:00. Overview here.\n\nAlex'},
      nurture:{a:[['task','Call Giulia in April','Budget locked until then']],min:4},dnc:{a:[['task','Do not call','Saved on the contact']],min:3}}[base];
    later(900,function(){
      var isNew=!found[base];found[base]=1;try{localStorage.setItem('davai-endings',JSON.stringify(found))}catch(e){}ends();
      B.innerHTML='<p class="bit" style="font-size:17px" id="gRdy">'+(D.a.some(function(a){return a[0]==='mail'||a[0]==='inv'})?'Ready. Press play.':'Ready.')+'</p>';B.scrollTop=0;
      D.a.forEach(function(a){var el=document.createElement('div');el.className='ga';B.appendChild(el);
        if(a[0]==='task')el.innerHTML=row(a[1],a[2],'<span class="tick">'+OK+'</span>');
        else if(a[0]==='inv'){el.innerHTML=row('Invite, '+day.slice(0,3)+' '+tm,'Calendar file, 30 minutes','<button class="play" type="button" aria-label="Open the invite">'+PLAY+'</button>');$('.play',el).addEventListener('click',function(){done(this,el,'Opened in your calendar app')})}
        else if(a[0]==='mail'){var sh=false,tx=D.l;el.innerHTML=row('Follow-up to Giulia',D.doc,'<button class="play" type="button" aria-label="Open the email in your mail app">'+PLAY+'</button>')+'<textarea class="mailp" aria-label="The follow-up email" spellcheck="false"></textarea><div class="mctl"><button class="btn sm" type="button">Say “Make it shorter”</button></div>';var ta=$('textarea',el),bt=$('.btn',el);ta.value=tx;ta.style.height='214px';
          bt.addEventListener('click',function(){sh=!sh;var go=function(){ta.value=sh?D.s:D.l;ta.style.height=sh?'150px':'214px'};if(RM)go();else dissolve(ta,false,16).then(function(){go();dissolve(ta,true,22)});bt.textContent=sh?'Bring the long one back':'Say “Make it shorter”'});
          $('.play',el).addEventListener('click',function(){done(this,el,'Opened in your mail app. You press send')})}
        else{el.innerHTML='<h3>'+(a[1]?'Giulia named Marco. Found.':'Likely owners at Esempio Software')+'</h3><div class="pv" style="border:0;box-shadow:none;padding:4px 0 0">'+[['Marco B.','Head of Procurement'],['Chiara L.','Chief Financial Officer']].map(function(p,i){return '<div class="ln"><div><b>'+p[0]+'</b><small>'+p[1]+'</small></div><button class="btn sm'+(i?'':' hot')+'" type="button">Show number, 5 credits</button></div>'}).join('')+'</div>';$$('.btn',el).forEach(function(b){b.addEventListener('click',function(){var s=document.createElement('span');s.textContent='+39 3** *** *552';b.replaceWith(s);dissolve(s,true)})})}
        dissolve(el,true,50)});
      B.insertAdjacentHTML('beforeend','<div class="ga" style="background:var(--violet)">'+row('Call logged','Automatically','<span class="tick">'+OK+'</span>')+'</div>');
      opts.innerHTML='<div class="gend"><p class="lbl">'+(isNew?'New ending':'Ending')+', '+OR.filter(function(k){return found[k]}).length+' of 7</p><b>'+EN[base]+'</b>'+(base==='meeting'?'<div class="b2"><span>Old way</span><i class="meter old"><i style="width:100%"></i></i><b>'+D.min+' min</b></div><div class="b2"><span>With Davai</span><i class="meter"><i style="width:5%"></i></i><b>52 s</b></div><p class="hd lbl" style="margin-top:6px">Admin around this call, our estimate.</p>':'')+'<div class="mctl"><button class="btn hot sm" type="button" id="gAg">Call again</button><a class="btn sm" href="#wReg">Request a demo</a></div></div>';
      $('#gAg').addEventListener('click',start);
      if(small()){var y=$('#gA').getBoundingClientRect();if(y.top>innerHeight*.55)scrollTo({top:scrollY+y.top-innerHeight*.5,behavior:RM?'auto':'smooth'})}
    })}
  function row(a,b,c){return '<div class="todo"><li style="list-style:none"><div><b>'+esc(a)+'</b><small>'+esc(b)+'</small></div>'+c+'</li></div>'}
  function done(b,el,t){b.disabled=true;b.innerHTML=OK;var s=$('.todo small',el);s.textContent=t;var m=$('.mctl',el);if(m)m.remove();if(!$('.play:not(:disabled)',B))$('#gRdy').textContent='All done. Next call.'}
  $('#gRe').addEventListener('click',start);
  document.addEventListener('keydown',function(e){if(!/^[1-3]$/.test(e.key)||e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;var r=opts.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;var b=$$('.gopt',opts)[+e.key-1];if(b){e.preventDefault();b.click()}});
  ends();start();
  P.Stage($('#gSky'),{ms:130,speed:3,flat:true,back:P.sky([C.sky,C.sky,C.sky,C.violet],function(S){return S.h},[C.violet,C.peri],{scale:1.6,speed:3}),draw:function(){}});
})();

/* ---------- two reps ---------- */
(function(){
  var A=[['a',9],['p',3],['a',10],['p',4],['a',12],['p',3],['a',8],['a',6],['p',4],['a',11],['p',2],['a',10],['p',3],['a',15]],Bb=[['a',2],['p',16],['a',1],['p',14],['a',2],['p',12],['a',6],['p',15],['a',1],['p',14],['a',1],['p',13],['a',3]];
  function build(el,s){el.innerHTML=s.map(function(x){return '<i class="'+x[0]+'" style="width:'+x[1]+'%"></i>'}).join('')+'<span class="cover"></span>';return $('.cover',el)}
  var cA=build($('#dayA'),A),cB=build($('#dayB'),Bb);
  var K=['on the phone','calls','conversations','meetings','touches not logged'],SA=[60,30,5,1,9],SB=[300,150,24,5,0];
  [['#stA',SA],['#stB',SB]].forEach(function(x){$(x[0]).innerHTML=K.map(function(k,i){return '<div><b>0</b><small>'+k+'</small></div>'}).join('')});
  function set(t){var m=Math.round(t*510);$('#rclock').textContent=String(9+Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');[cA,cB].forEach(function(c){c.style.width=((1-t)*100)+'%';c.style.borderLeftWidth=t>=1?0:'2px'});
    [['#stA',SA],['#stB',SB]].forEach(function(x){$$('b',$(x[0])).forEach(function(b,i){var v=x[1][i]*t;if(i)b.nextSibling.textContent=Math.round(v)===1?['','call','conversation','meeting','touch not logged'][i]:K[i];b.textContent=i?Math.round(v):Math.floor(v/60)+'h'+String(Math.round(v)%60).padStart(2,'0')})})}
  var run=false,bt=$('#raceBtn');
  function go(){if(run)return;run=true;bt.textContent='Running';var t0=0;requestAnimationFrame(function f(n){if(!t0)t0=n;var t=RM?1:Math.min(1,(n-t0)/6500);t=Math.min(1,Math.round(t*170)/170);set(t);if(t<1)requestAnimationFrame(f);else{run=false;bt.textContent='Run it again'}})}
  bt.addEventListener('click',go);set(1);var once=false;onView($('#dayA'),function(v){if(v&&!once&&!RM){once=true;set(0);go()}},.6);
})();

/* ---------- the belief: a handset left hanging ---------- */
P.Stage($('#swing'),{px:function(w){return w<700?3:4},ms:80,inks:[C.ink,C.ink,C.soft,C.soft,C.white],draw:function(S,g){
  var m=small(),a=RM?.12:Math.sin(S.t*1.5)*.12,k=m?Math.min(S.w/262,S.h/330):Math.min(S.w/330,S.h/250),len=m?S.h*.94-150*k:S.h*.2,px=S.w*(m?.62:.875);
  g.save();g.translate(px,-6);g.rotate(a);g.lineWidth=Math.max(1.6,2*k);g.strokeStyle=P.grey(m?.66:0);g.beginPath();var tn=Math.max(3,Math.round(len/(8.5*k))),st=tn*14;for(var i=0;i<=st;i++){var u=i/st,q=u*tn*Math.PI*2,y=u*(len+6*k),x=Math.sin(q)*6*k;if(i)g.lineTo(x,y+Math.cos(q)*3.4*k);else g.moveTo(x,y)}g.stroke();
  g.translate(0,len+58*k);g.rotate(Math.PI/2+a*.6);g.scale(k*1.05,k*1.05);P.handset(g);g.restore()}});

/* ---------- the maths ---------- */
(function(){
  var f=$('#calc'),eur=new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}),nf=new Intl.NumberFormat('en-IE',{maximumFractionDigits:0});
  function money(v){return v>=1e6?'€'+(v/1e6).toFixed(v>=1e7?0:1)+'M':v>=1e4?'€'+Math.round(v/1e3)+'k':eur.format(Math.round(v))}
  function n(v){return nf.format(Math.max(0,Math.round(v)))}
  var F={xRev:money,xC0:n,xC1:n,xM0:n,xM1:n,xN0:n,xN1:n,xH:n},sh={},fr={},to={},raf=0,t0=0;
  function g(i){return +$('#'+i).value}
  function tick(now){var p=RM?1:Math.min(1,(now-t0)/420);p=Math.round(p*10)/10;Object.keys(to).forEach(function(k){var a=fr[k]==null?to[k]:fr[k];sh[k]=a+(to[k]-a)*p;$('#'+k).textContent=F[k](sh[k])});raf=p<1?requestAnimationFrame(tick):0}
  /* what fits in a day: 8 hours, two minutes a call, one minute between calls with Davai */
  var wish={calls:+$('#r-calls').value,mult:2};
  function room(m){var c=$('#r-calls'),most=Math.min(120,Math.floor(480/(m+2)));c.max=most;c.value=Math.min(wish.calls,most);
    var fit=(m+2)/3,off=0,best=null;$$('input[name=mult]',f).forEach(function(r){r.disabled=+r.value>fit;if(r.disabled)off++;else if(!best||+r.value<=wish.mult)best=r});best.checked=true;
    $('#h-mult').textContent=off?'Down from '+m+' minutes to about one, this is the most a day can hold.':'';return most}
  function calc(){
    var reps=g('r-reps'),mins=g('r-min'),top=room(mins),calls=Math.min(g('r-calls'),top),rate=g('r-rate'),win=g('r-win'),deal=g('r-deal'),x=+$('input[name=mult]:checked',f).value;
    $('#o-reps').textContent=reps;$('#o-calls').textContent=calls;$('#o-min').textContent=mins+' min';$('#o-rate').textContent=rate;$('#o-win').textContent=win+'%';$('#o-deal').textContent=eur.format(deal);
    var c0=reps*calls*21,m0=c0*rate/100,n0=m0*12*win/100,h=c0*Math.max(0,mins-1)/60,more=n0*x-n0,d=h/8;
    to={xRev:more*deal,xC0:c0,xC1:c0*x,xM0:m0,xM1:m0*x,xN0:n0,xN1:n0*x,xH:h};
    ['bC0','bM0','bN0'].forEach(function(i){$('#'+i).style.width=(100/x)+'%'});
    $('#xRevS').textContent='at '+x+'× outbound activity. That is about '+(more<1&&more>0?'one':n(more))+' more customer'+(Math.round(more)===1||(more<1&&more>0)?'':'s')+' a year.';
    var show=Math.min(Math.round(d),40);$('#xD').innerHTML=new Array(show+1).join('<i></i>')+(Math.round(d)>40?'<em>+'+n(d-40)+'</em>':'');
    $('#xDT').textContent='hours a month less admin, at today\'s number of calls. '+(d<1?'Less than one working day for now.':'About '+n(d)+' working day'+(Math.round(d)===1?'':'s')+', across your team.');
    $$('input[type=range]',f).forEach(function(i){i.style.setProperty('--f',((i.value-i.min)/(i.max-i.min)*100)+'%')});
    fr=Object.assign({},sh);t0=performance.now();if(!raf)raf=requestAnimationFrame(tick)}
  $$('input',f).forEach(function(i){i.addEventListener('input',function(){if(i.id==='r-calls')wish.calls=+i.value;if(i.name==='mult')wish.mult=+i.value;calc()})});calc();
})();

/* ---------- managers ---------- */
(function(){
  var LF=[['09:02','Giulia R., meeting booked','Rep 1'],['09:05','Follow-up opened, case study','Rep 1'],['09:11','Voicemail logged','Rep 3'],['09:14','Callback set, Thu 09:00','Rep 2'],['09:26','LinkedIn message opened','Rep 2'],['09:31','Referral, Head of Procurement','Rep 3'],['09:38','Meeting booked, Wed 11:00','Rep 4'],['09:44','Do not call saved','Rep 1']],el=$('#fdl'),i=0;
  function r(x){return '<div><span>'+x[0]+'</span><span>'+x[1]+'</span><span>'+x[2]+'</span></div>'}
  el.innerHTML=LF.slice(0,6).map(r).join('');i=6;
  if(!RM){var vis=false;onView(el,function(v){vis=v});setInterval(function(){if(!vis)return;el.insertAdjacentHTML('afterbegin',r(LF[i++%LF.length]));dissolve(el.firstChild,true);while(el.children.length>7)el.lastChild.remove()},2300)}
  [$('#one'),$('#push')].forEach(function(one){$$('[data-w]',one).forEach(function(b){b.style.width=b.getAttribute('data-w')+'%'});
  if(!RM){var d=false;onView(one,function(v){if(!v||d)return;d=true;var k=0;(function f(){k++;var p=k/12;$$('[data-n]',one).forEach(function(e){e.textContent=Math.round(e.getAttribute('data-n')*p)});$$('[data-w]',one).forEach(function(b){b.style.width=b.getAttribute('data-w')*p+'%'});if(k<12)setTimeout(f,55)})()},.35)}});
})();

/* ---------- let's go, five ways ---------- */
(function(){
  var W=["let's go.",'on y va.','vamos.','andiamo.',"los geht's."],LG=['en','fr','es','it','de'],w=$('#lgW'),bs=$$('#lgP button'),cur=0,auto=!RM,vis=false,lens={};
  function fit(){w.style.fontSize='100px';w.style.width='max-content';var em=w.getBoundingClientRect().width/100;w.style.width='';w.style.fontSize='';w.style.setProperty('--n',Math.max(em,3.5).toFixed(3))}
  function show(i){cur=i;bs.forEach(function(b,k){b.setAttribute('aria-pressed',String(k===i))});var go=function(){w.textContent=W[i];w.lang=LG[i];fit()};if(RM){go();return}dissolve(w,false,34).then(function(){go();dissolve(w,true,34)})}
  bs.forEach(function(b,i){b.addEventListener('click',function(){auto=false;show(i)})});onView(w,function(v){vis=v},.4);
  setInterval(function(){if(auto&&vis&&document.visibilityState==='visible')show((cur+1)%5)},2800);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);fit();
})();

/* ---------- dusk ---------- */
P.Stage($('#dusk'),{ms:120,speed:1.6,sig:function(S){return S.w+','+S.h},back:(function(){var s=P.sky([C.violet,C.violet,C.peri,C.soft,C.hot],function(S){return Math.round(S.h-Math.min(S.h*.16,64))},[C.soft,C.peri],{scale:1.3,speed:1.6,ground:function(x,y,b,S,hz){var v=(y-hz)/(S.h-hz);return v>.72+b*.3?C.ink:v+.18>b?C.peri:C.hot}});
  return function(x,y,b,S){var hz=Math.round(S.h-Math.min(S.h*.16,64)),R=Math.min(S.w*.2,S.h*.2),cx=S.w*(small()?.3:.2),dx=x-cx,dy=y-hz+R*.25;if(y<hz&&dx*dx+dy*dy<R*R){var v=(dy+R)/(R*1.25);return v>b*1.2?C.soft:C.white}return s(x,y,b,S)}})(),
  draw:function(S,g){var hz=S.h-Math.min(S.h*.16,64),m=small();P.poles(g,S,{hz:hz,vx:S.w*(m?.2:.12),side:1,h:Math.min(S.h*.5,m?150:230),reach:S.w*.86,drop:Math.min(S.h*.16,64)*.7})}});

/* ---------- the real screens: press what blinks ---------- */
(function(){
  var tabs=$$('#see [role=tab]'),img=$('#seeI'),src=$('#seeS'),box=$('#sp'),spot=$('#spot'),lab=$('span',spot),go=$('#seeGo'),tour=$('#tour'),cur=0,run=0;
  function file(k,m){return 'shots/'+k+(m?'-m':'')+'.webp?v=7'}
  function load(k){return new Promise(function(r){var i=new Image();i.onload=i.onerror=r;i.src=file(k,small())})}
  function place(){var t=tabs[cur],q=t.getAttribute(small()?'data-m':'data-d').split(' ');spot.hidden=q.length<4;if(spot.hidden)return;
    ['left','top','width','height'].forEach(function(p,i){spot.style[p]=q[i]+'%'});spot.classList.toggle('low',+q[1]<14);spot.classList.toggle('rt',+q[0]+q[2]/2>60);lab.textContent=t.dataset.p}
  function words(){var t=tabs[cur],last=cur===tabs.length-1;$('#seeN').textContent=cur+1;$('#seeT').textContent=t.getAttribute('aria-label');$('#seeC').textContent=small()&&t.dataset.cm||t.dataset.c;go.textContent=last?'Request a demo':'Next'}
  function show(i,focus){if(i===cur)return;var me=++run,t=tabs[i];cur=i;spot.hidden=true;
    tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1});if(focus)t.focus();
    box.setAttribute('aria-labelledby',t.id);words();
    if(small()){var y=tour.getBoundingClientRect().top;if(y<40||y>90)scrollTo({top:scrollY+y-56,behavior:RM?'auto':'smooth'})}
    load(t.dataset.k).then(function(){if(me!==run)return;src.srcset=file(t.dataset.k,true);img.src=file(t.dataset.k);img.alt=t.dataset.alt;dissolve(img,true,34).then(function(){if(me===run)place()});if(tabs[i+1])load(tabs[i+1].dataset.k)})}
  tabs.forEach(function(t,i){t.addEventListener('click',function(){show(i)});
    t.addEventListener('keydown',function(e){var d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();show((i+d+tabs.length)%tabs.length,true)}})});
  spot.addEventListener('click',function(){show(cur+1);tabs[cur].focus({preventScroll:true})});
  go.addEventListener('click',function(e){if(cur<tabs.length-1){e.preventDefault();show(cur+1)}});
  words();place();addEventListener('resize',place);
  var near=false;onView(box,function(v){if(v&&!near){near=true;load(tabs[1].dataset.k)}},.05);
})();

/* ---------- the form ---------- */
(function(){
  /* READY is true once enquiries.trustpavilion.com has delivered a real test. Until then the visitor's own mail app sends. */
  var READY=false,POST='https://enquiries.trustpavilion.com',TO='sales@trustpavilion.com';
  var form=$('#regForm'),msg=$('#formMsg'),bt=$('button[type=submit]',form),E=form.elements,busy=false,id='';
  function val(k){return E[k].value.trim()}
  function copy(t,b){function no(){b.textContent='Select and copy '+TO}try{navigator.clipboard.writeText(t).then(function(){b.textContent='Copied'},no)}catch(e){no()}}
  function byMail(lead){
    var text='Name: '+val('name')+'\nRole: '+val('role')+'\nCompany: '+val('company')+'\nEmail: '+val('email')+'\nReps on the phone: '+val('size')+(val('note')?'\n\n'+val('note'):'');
    msg.className='fm';msg.innerHTML='<p>'+lead+'</p><div class="mctl"><a class="btn hot sm" href="mailto:'+TO+'?subject='+encodeURIComponent('Demo request: '+val('company')+', '+val('size')+' reps')+'&body='+encodeURIComponent(text)+'">Open my mail app</a><button class="btn sm" type="button">Copy my request</button><button class="btn sm" type="button">Copy '+TO+'</button></div>';
    var b=$$('button',msg);b[0].addEventListener('click',function(){copy(text,this)});b[1].addEventListener('click',function(){copy(TO,this)});msg.scrollIntoView({block:'nearest'})}
  function done(){var w=document.createElement('div');w.className='ok';w.tabIndex=-1;w.innerHTML='<h3>Thanks, '+esc(val('name'))+'.</h3><p>Your request is with Camillo. The answer goes to <b>'+esc(val('email'))+'</b> within one working day: times for a demo, or a straight answer if Davai isn\'t right for you.</p><a class="btn" href="#call">Try an example call meanwhile</a>';form.hidden=true;form.after(w);w.focus({preventScroll:true});$('#wReg').scrollIntoView({block:'start'})}
  form.noValidate=true;
  form.addEventListener('submit',function(e){e.preventDefault();if(busy)return;
    var bad=['name','email','company','role','size'].filter(function(k){var no=k==='email'?!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(val(k)):!val(k);if(no)E[k].setAttribute('aria-invalid','true');else E[k].removeAttribute('aria-invalid');return no});
    if(bad.length){msg.className='fm err';msg.textContent=bad.length===1&&bad[0]==='email'?'That email address doesn\'t look right.':'Fill in the coloured boxes, then press again.';E[bad[0]].focus();return}
    if(!READY){byMail('<b>One step left, '+esc(val('name'))+'.</b> Your request is written. It leaves from your own mail app, so press send there.');return}
    busy=true;bt.disabled=true;bt.textContent='Sending';msg.className='fm';msg.textContent='Sending your request.';id=id||(crypto.randomUUID?crypto.randomUUID():'e'+Date.now()+Math.random().toString(36).slice(2));
    var stop=new AbortController(),t=setTimeout(function(){stop.abort()},15000);
    fetch(POST,{method:'POST',signal:stop.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({id:id,kind:'Demo request',name:val('name'),email:val('email'),company:val('company'),role:val('role'),size:val('size'),note:val('note'),zq_b:val('zq_b')})})
      .then(function(x){return x.ok?x.json():{ok:false}}).then(function(x){if(!x.ok)throw 0;done()})
      .catch(function(){byMail('<b>That didn\'t send.</b> Your answers are still here. Press the button to try again, or send it from your own mail app.')})
      .then(function(){clearTimeout(t);busy=false;bt.disabled=false;bt.textContent='Request a demo'})});
})();
})();
