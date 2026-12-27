window.Mon=(()=>{

const $=i=>document.getElementById(i),v=$('v'),c=$('m'),g=c.getContext('2d');
let W,H,F;function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);F=Math.max(W,H)*.75}addEventListener('resize',size);size();
let held=false,bt=4,zt=6,chomp=0,aim={x:0,y:0},lock=null,R=null,gotMotion=false,dragYaw=0,dragPitch=0,mons=[],parts=[],score=0,hp=3,playing=false,last=0,spawnT=0,shot=0,hurt=0,cool=0,ac;
let best=0;try{best=+localStorage.getItem('mc-best')||0}catch(e){}
const rad=Math.PI/180;
function onOri(e){if(e.beta==null)return;const x=e.beta*rad,y=e.gamma*rad,z=e.alpha*rad,cX=Math.cos(x),cY=Math.cos(y),cZ=Math.cos(z),sX=Math.sin(x),sY=Math.sin(y),sZ=Math.sin(z);
R=[cZ*cY-sZ*sX*sY,-cX*sZ,cY*sZ*sX+cZ*sY, cY*sZ+cZ*sX*sY,cZ*cX,sZ*sY-cZ*cY*sX, -cX*sY,sX,cX*cY];gotMotion=true}
function matrix(){if(gotMotion)return R;const a=dragYaw,b=Math.PI/2+dragPitch,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);return[ca,-sa*cb,sa*sb, sa,ca*cb,-ca*sb, 0,sb,cb]}
const toCam=(M,w)=>[M[0]*w[0]+M[3]*w[1]+M[6]*w[2],M[1]*w[0]+M[4]*w[1]+M[7]*w[2],M[2]*w[0]+M[5]*w[1]+M[8]*w[2]];
function turn(q){if(!gotMotion)return q;const a=(screen.orientation?screen.orientation.angle:window.orientation||0)*rad,c=Math.cos(a),n=Math.sin(a);return[q[0]*c-q[1]*n,q[0]*n+q[1]*c,q[2]]}
function heading(){const M=matrix();return Math.atan2(-M[5],-M[2])}
function spawn(first){const h=heading()+(first?0:(Math.random()-.5)*4.2),p=first?0:(Math.random()-.4)*.6;
mons.push({w:[Math.cos(p)*Math.cos(h),Math.cos(p)*Math.sin(h),Math.sin(p)],d:6,sp:.25+Math.random()*.15,hue:Math.random()*360|0,k:Math.random()*8|0,t:Math.random()*9,hp:1})}
// forest boss: a walking tree stump, 5 hits
function boss(){spawn(true);const b=mons[mons.length-1];b.b=1;b.hp=5;b.d=3;b.sp=.2;beep(90,50,.9,'square')}
function stump(x,y,r,m){const step=Math.sin(m.t*4),poly=(c,p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();g.stroke()};
g.save();g.translate(x,y+Math.abs(step)*r*.06);g.rotate(step*.05);g.scale(r/100,r/100);g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#2a1a0e';const wood=m.flash>0?'#fff':'#8a5a32';
for(const k of[-1,1]){const up=Math.max(0,step*k)*14;poly(wood,[k*20,50,k*62,50,k*92,100-up,k*68,92-up,k*56,108-up,k*42,90-up,k*16,100-up]);poly(wood,[k*66,-12,k*112,8,k*118,44,k*100,34,k*96,52,k*86,30,k*62,24])}
poly(wood,[-70,-62,70,-62,62,0,76,66,-76,66,-62,0]);
g.strokeStyle='#5b3719';g.beginPath();for(const a of[-48,-22,30,52]){g.moveTo(a,-40);g.lineTo(a+6,-14);g.lineTo(a-2,8);g.moveTo(a,36);g.lineTo(a+5,58)}g.stroke();g.strokeStyle='#2a1a0e';
g.fillStyle='#d8ad73';g.beginPath();g.ellipse(0,-62,70,22,0,0,7);g.fill();g.stroke();g.strokeStyle='#9c7144';g.lineWidth=2;for(const k of[48,30,13]){g.beginPath();g.ellipse(0,-62,k,k*.3,0,0,7);g.stroke()}
g.fillStyle='#5f9e3a';for(const[a,b,c]of[[-62,-58,17],[-42,-48,11],[58,-55,15],[44,-44,8]]){g.beginPath();g.arc(a,b,c,0,7);g.fill()}
g.fillStyle='#170d06';for(const k of[-1,1]){g.beginPath();g.ellipse(k*27,-18,18,14,k*.35,0,7);g.fill()}g.fillStyle='#ffb52e';for(const k of[-1,1]){g.beginPath();g.arc(k*25,-17,7,0,7);g.fill()}
poly('#170d06',[-40,18,-24,26,-10,16,4,28,18,16,30,26,40,18,28,50,-28,50]);
g.fillStyle='#000';g.fillRect(-50,-104,100,11);g.fillStyle='#7ddc4a';g.fillRect(-48,-102,96*Math.max(0,m.hp)/5,7);g.restore()}
function zombie(){spawn();const z=mons[mons.length-1];z.z=1;z.hp=3;z.d=6;z.sp=.4;beep(110,70,.8,'sawtooth')}
function beep(f,to,dur,type){if(!ac)return;const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+dur);a.gain.setValueAtTime(.15,t);a.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+dur)}
function fire(){if(!playing||performance.now()<cool)return;cool=performance.now()+220;shot=1;aim=lock&&lock.s?{...lock.s}:{x:W/2,y:H/2};beep(700,300,.12,'sine');
const hit=lock&&lock.s&&mons.includes(lock)?lock:null;
if(!hit)return;hit.hp--;hit.flash=1;if(hit.hp>0)return;
mons.splice(mons.indexOf(hit),1);score++;beep(500,1400,.3,'sine');for(let i=0;i<26;i++){const a=Math.random()*7,s=80+Math.random()*320;parts.push({x:hit.s.x,y:hit.s.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,hue:hit.hue})}}
function blob(x,y,r,m){g.save();g.translate(x,y+Math.sin(m.t*4)*r*.08);g.rotate(Math.sin(m.t*3)*.08);
const k=m.k,h=[275,28,325,205,0,100,48,240][k],lt=m.flash>.3?85:k===4?45:55;g.strokeStyle='#180a20';g.lineWidth=Math.max(2,r*.06);
const rect=(a,b,w,d,col)=>{g.fillStyle=col;g.fillRect(a*r,b*r,w*r,d*r);g.strokeRect(a*r,b*r,w*r,d*r)},col=l=>`hsl(${h} 75% ${l}%)`;
const tri=(p,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0]*r,p[1]*r);g.lineTo(p[2]*r,p[3]*r);g.lineTo(p[4]*r,p[5]*r);g.closePath();g.fill();g.stroke()};
for(const n of[-1,1]){rect(n*.9-.14,-.05+Math.sin(m.t*6+n)*.15,.28,.45,col(lt-8));rect(n*.4-.2,.72,.4,.3,col(lt-12))}
if(k===4)tri([-.75,-.5,-1.35,.9,-.4,.7],'#3a0d45'),tri([.75,-.5,1.35,.9,.4,.7],'#3a0d45');
rect(-.75,-.85,1.5,1.6,col(lt));
if(k===0||k===4)for(const n of[-1,1])tri([n*.75,-.85,n*.85,-1.4,n*.35,-.85],'#f4ead2');
if(k===1)for(const n of[-.5,0,.5])tri([n-.2,-.85,n,-1.3,n+.2,-.85],col(lt+15));
if(k===2){tri([-.6,-.85,-.6,-1.35,-.15,-.85],'#ffd23f');tri([-.3,-.85,0,-1.45,.3,-.85],'#ffd23f');tri([.15,-.85,.6,-1.35,.6,-.85],'#ffd23f')}
if(k===3){rect(-.05,-1.25,.1,.4,'#ccd');rect(-.15,-1.45,.3,.22,'#ff4d6d')}
if(k===7){rect(-.95,-.95,1.9,.18,'#222');rect(-.55,-1.55,1.1,.62,'#222')}
if(k===3)rect(-.6,-.58,1.2,.4,'#ff4d6d');
else if(k===5){rect(-.32,-.62,.64,.52,'#fff');rect(-.13,-.47,.26,.28,'#180a20')}
else for(const e of[-.35,.35]){rect(e-.2,-.55,.4,.4,k===4?'#ffe14d':'#fff');g.fillStyle='#180a20';g.fillRect((e-.08)*r,-.42*r,.18*r,.22*r)}
if(k===6){rect(.13,-.6,.46,.48,'#180a20');g.beginPath();g.moveTo(-.75*r,-.75*r);g.lineTo(.75*r,-.3*r);g.stroke()}
if(k===1||k===4||k===7){g.beginPath();g.moveTo(-.6*r,-.75*r);g.lineTo(-.15*r,-.55*r);g.moveTo(.6*r,-.75*r);g.lineTo(.15*r,-.55*r);g.stroke()}
rect(-.4,.2,.8,.28,'#180a20');g.fillStyle=k===6||k===0?'#fff':'#ff7a90';if(g.fillStyle==='#ffffff')for(const n of[-.3,-.05,.2])g.fillRect(n*r,.2*r,.14*r,.12*r);else g.fillRect(-.18*r,.34*r,.36*r,.14*r);g.restore()}
function zed(x,y,r,m){g.save();g.translate(x,y);g.rotate(Math.sin(m.t*5)*.14);g.strokeStyle='#10200a';g.lineWidth=Math.max(2,r*.06);
const box=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a*r,b*r,w*r,h*r);g.strokeRect(a*r,b*r,w*r,h*r)},skin=m.flash>.3?'#e8ffd0':'#7fbf5a';
box(-.45,.75,.35,.55,'#4a4a6a');box(.1,.75,.35,.55,'#4a4a6a');box(-.65,-.1,1.3,.9,'#3d7a8c');box(-.55,-1.15,1.1,1.05,skin);
box(-.4,-.85,.32,.32,'#fff');box(.12,-.9,.24,.24,'#fff');box(-.28,-.73,.1,.1,'#10200a');box(.2,-.82,.1,.1,'#10200a');box(-.35,-.45,.7,.25,'#2a0f12');
g.fillStyle='#fff';for(const a of[-.28,-.05,.18])g.fillRect(a*r,-.45*r,.1*r,.1*r);
for(const n of[-1,1]){const w=Math.sin(m.t*5+n)*.08;box(n*.75-.18,0+w,.36,.36,skin);box(n*.75-.22,.3+w,.44,.3,skin)}g.restore()}
const MX=()=>W*.6,MY=()=>H-Math.min(250,H*.3);
function gun(k){const u=Math.min(W,H,520)/390;g.save();g.translate(MX()+k*10*u,MY()+k*16*u);g.scale(u,u);g.lineWidth=3;g.strokeStyle='#0b0d12';g.lineJoin='round';
const poly=(c,p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();g.stroke()};
poly('#2b2f38',[70,120,150,92,215,330,110,330]);
poly('#4a505c',[0,12,26,-2,190,170,190,290,118,270,4,48]);
poly('#6b7280',[26,-2,52,4,210,150,190,170]);
poly('#383d47',[40,42,86,44,150,110,150,135,108,128]);
for(let i=0;i<4;i++)poly('#1d2027',[62+i*26,22+i*25,78+i*26,21+i*25,92+i*26,36+i*25,76+i*26,37+i*25]);
poly('#ff8c1a',[-8,8,18,-10,36,8,10,30]);
poly('#1d2027',[96,150,140,150,152,250,112,262]);
poly('#20242c',[70,170,128,150,150,200,128,232,78,224]);for(let i=0;i<3;i++)poly('#2c313b',[66+i*4,168+i*20,108+i*4,160+i*20,112+i*4,176+i*20,72+i*4,186+i*20]);
g.fillStyle='#3ff0c8';g.fillRect(150,160,26,9);
if(k>.3){g.fillStyle='rgba(255,230,120,.95)';g.beginPath();for(let i=0;i<12;i++){const a=i*Math.PI/6,d=i%2?14:46;g.lineTo(Math.cos(a)*d,Math.sin(a)*d)}g.fill()}g.restore()}
function frame(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;g.clearRect(0,0,W,H);const M=matrix();
if(playing){zt-=dt;if(zt<=0&&!mons.some(m=>m.z)){zombie();zt=7}if(held)fire();bt-=dt;if(bt<=0&&!mons.some(m=>m.b)){boss();bt=14}spawnT-=dt;if(spawnT<=0&&mons.length<Math.min(9,5+(score/5|0))){spawn();spawnT=Math.max(.5,1.2-score*.02)}}
mons.sort((a,b)=>b.d-a.d);let near=null;
for(const m of[...mons]){if(playing){m.t+=dt;m.d-=m.sp*dt;m.flash=Math.max(0,(m.flash||0)-dt*5)}
if(!m.z)m.d=Math.max(2.2,m.d);else if(m.d<1){mons.splice(mons.indexOf(m),1);hp--;chomp=1.6;zt=6;beep(160,40,.5,'square');navigator.vibrate&&navigator.vibrate(300);if(hp<=0){hp=3;chomp=3;mons=[];score=0}continue}
const q=turn(toCam(M,m.w)),r=Math.min(Math.min(W,H)*.27,F*.45/m.d);let x=W/2+F*q[0]/-q[2],y=H/2-F*q[1]/-q[2];
if(q[2]<0&&x>-r&&x<W+r&&y>-r&&y<H+r){m.s={x,y,r};m.b?stump(x,y,r*1.35,m):m.z?zed(x,y,r,m):blob(x,y,r,m)}else{m.s=null;if(!near||m.d<near.d)near={d:m.d,q}}}
const dist=m=>Math.hypot(m.s.x-W/2,m.s.y-H/2),seen=mons.filter(m=>m.s&&m.s.x>0&&m.s.x<W&&m.s.y>0&&m.s.y<H);if(!seen.includes(lock))lock=seen.sort((a,b)=>dist(a)-dist(b))[0]||null;const zz=seen.find(m=>m.z);if(zz)lock=zz;
const zo=mons.find(m=>m.z&&!m.s);if(zo)near={d:zo.d,q:turn(toCam(M,zo.w))};
if(near&&(zo||!lock)){const a=Math.atan2(-near.q[1],near.q[0]),rr=Math.min(W,H)*.38;g.save();g.translate(W/2+Math.cos(a)*rr,H/2+Math.sin(a)*rr);g.rotate(a);g.fillStyle='#ff4d6d';g.beginPath();g.moveTo(18,0);g.lineTo(-10,-14);g.lineTo(-10,14);g.fill();g.restore()}
for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;p.life-=dt*1.6;g.globalAlpha=Math.max(0,p.life);g.fillStyle=`hsl(${p.hue} 90% 65%)`;g.font='22px system-ui';g.textAlign='center';g.fillText('★',p.x,p.y)}g.globalAlpha=1;parts=parts.filter(p=>p.life>0);
if(playing){if(shot>0){g.strokeStyle=`rgba(63,240,200,${shot})`;g.lineWidth=10*shot;g.beginPath();g.moveTo(MX(),MY());g.lineTo(aim.x,aim.y);g.stroke();shot-=dt*7}
const ax=lock?lock.s.x:W/2,ay=lock?lock.s.y:H/2,ar=lock?Math.max(30,lock.s.r*1.15):22;gun(Math.max(0,shot));g.strokeStyle=lock?'#ff4d6d':'#fff';g.lineWidth=lock?4:2.5;g.beginPath();g.arc(ax,ay,ar,0,7);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){g.moveTo(ax+a*ar*.65,ay+b*ar*.65);g.lineTo(ax+a*ar*1.4,ay+b*ar*1.4)}g.stroke();
g.font='700 22px system-ui';g.fillStyle='#fff';g.shadowColor='#000';g.shadowBlur=6;g.textAlign='left';g.fillText('★ '+score,18,44);g.textAlign='right';g.fillText('♥'.repeat(Math.max(0,hp)),W-18,44);
{const fx=W-66,fy=H-(W>H?100:130);g.fillStyle=shot>0?'rgba(255,60,90,.95)':'rgba(255,60,90,.65)';g.beginPath();g.arc(fx,fy,50,0,7);g.fill();g.lineWidth=4;g.strokeStyle='#fff';g.stroke();g.shadowBlur=0;g.fillStyle='#fff';g.textAlign='center';g.font='900 22px system-ui';g.fillText('FIRE',fx,fy+8)}
if(!gotMotion){g.textAlign='center';g.font='14px system-ui';g.fillText('Motion off: drag to look around',W/2,H-30)}g.shadowBlur=0}
if(chomp>0){chomp-=dt;g.fillStyle='rgba(40,0,10,.85)';const t=H*.24;g.fillRect(0,0,W,t);g.fillRect(0,H-t,W,t);g.fillStyle='#fff';for(let i=0;i<6;i++){const a=i*W/6;g.beginPath();g.moveTo(a,t);g.lineTo(a+W/12,t+50);g.lineTo(a+W/6,t);g.moveTo(a,H-t);g.lineTo(a+W/12,H-t-50);g.lineTo(a+W/6,H-t);g.fill()}
g.textAlign='center';g.font='900 44px system-ui';g.fillText(chomp>1.6?'ZOMBIE SNACK!':'CHOMP!',W/2,H/2)}
if(hurt>0){g.fillStyle=`rgba(255,20,60,${hurt*.5})`;g.fillRect(0,0,W,H);hurt-=dt*2}
requestAnimationFrame(frame)}
function unused(){playing=false;if(score>best){best=score;try{localStorage.setItem('mc-best',best)}catch(e){}}mons=[];$('title').textContent='Game over';$('info').textContent=`Score ${score}. Best ${best}.`;$('go').textContent='Play again';setTimeout(()=>$('menu').style.display='flex',400)}
async function motion(){try{const D=window.DeviceOrientationEvent;if(D&&D.requestPermission&&await D.requestPermission()!=='granted')return;addEventListener('deviceorientation',onOri)}catch(e){}}
function start(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}score=0;hp=3;mons=[];parts=[];spawnT=.6;bt=4;zt=6;chomp=0;hurt=0;lock=null;playing=true;spawn(true)}
function stop(){playing=false;mons=[];parts=[];chomp=0;hurt=0;shot=0}
let px,py,moved=0;addEventListener('pointerdown',e=>{if(!playing||e.target.closest('#menu'))return;px=e.clientX;py=e.clientY;held=Math.hypot(e.clientX-(W-66),e.clientY-(H-(W>H?100:130)))<56;fire()});
for(const n of['pointerup','pointercancel'])addEventListener(n,()=>held=false);
addEventListener('pointermove',e=>{if(!playing||gotMotion||px==null)return;dragYaw+=(e.clientX-px)/F;dragPitch=Math.max(-1,Math.min(1,dragPitch+(e.clientY-py)/F));px=e.clientX;py=e.clientY});
addEventListener('pointerup',()=>px=null);
requestAnimationFrame(frame);

// lets the battle screen pin bullet marks to the room as the phone turns
function pin(x,y,f){if(!gotMotion)return null;const a=(screen.orientation?screen.orientation.angle:window.orientation||0)*rad,co=Math.cos(a),n=Math.sin(a),sx=(x-innerWidth/2)/f,sy=-(y-innerHeight/2)/f,d=[sx*co+sy*n,-sx*n+sy*co,-1];return[R[0]*d[0]+R[1]*d[1]+R[2]*d[2],R[3]*d[0]+R[4]*d[1]+R[5]*d[2],R[6]*d[0]+R[7]*d[1]+R[8]*d[2]]}
function place(w,f){const q=turn(toCam(R,w));return q[2]<0?{x:innerWidth/2+f*q[0]/-q[2],y:innerHeight/2-f*q[1]/-q[2]}:null}
return{pin,place,motion,start,stop,get on(){return playing}}})();
