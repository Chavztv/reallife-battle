// Every sound in the game is synthesised here. No audio files.
import{cam,fwd}from'./engine.js';
let A,out,rev,nb,mus;export const opt={music:.55,sfx:1,voice:false};
export function init(){if(A){A.resume();return}try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}A=new(window.AudioContext||window.webkitAudioContext)();const c=A.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;c.connect(A.destination);out=A.createGain();out.gain.value=opt.sfx;out.connect(c);mus=A.createGain();mus.gain.value=opt.music;mus.connect(c);
rev=A.createConvolver();const n=A.sampleRate*1.7,b=A.createBuffer(2,n,A.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}rev.buffer=b;const rg=A.createGain();rg.gain.value=.28;rev.connect(rg);rg.connect(out);
nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;A.resume();music()}
export const setVol=()=>{if(!A)return;out.gain.value=opt.sfx;mus.gain.value=opt.music};
document.addEventListener('visibilitychange',()=>{if(!A)return;document.hidden?A.suspend():A.resume()});
function env(g,t,a,p,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function dest(pos,wet=.4){let n=out;if(pos){const p=A.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=1.6;p.rolloffFactor=.8;p.positionX?(p.positionX.value=pos.x,p.positionY.value=pos.y,p.positionZ.value=pos.z):p.setPosition(pos.x,pos.y,pos.z);p.connect(out);n=p}const g=A.createGain();g.connect(n);if(wet){const w=A.createGain();w.gain.value=wet;g.connect(w);w.connect(rev)}return g}
function noise(d,t,type,f0,f1,dur,vol,Q=1){const s=A.createBufferSource();s.buffer=nb;s.loop=true;const f=A.createBiquadFilter();f.type=type;f.Q.value=Q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);const g=A.createGain();env(g,t,.002,vol,dur);s.connect(f).connect(g).connect(d);s.start(t,Math.random());s.stop(t+dur+.05)}
function tone(d,t,type,f0,f1,dur,vol,a=.002){const o=A.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(10,f1),t+dur);const g=A.createGain();env(g,t,a,vol,dur);o.connect(g).connect(d);o.start(t);o.stop(t+dur+a+.05);return o}
const on=()=>A&&A.state==='running';
export const listen=()=>{if(!on())return;const l=A.listener;if(l.forwardX){l.positionY.value=1.45;l.forwardX.value=fwd.x;l.forwardY.value=fwd.y;l.forwardZ.value=fwd.z}else{l.setPosition(0,1.45,0);l.setOrientation(fwd.x,fwd.y,fwd.z,0,1,0)}};
const G={viper:[2600,170,.13,.8],hornet:[3200,210,.08,.55],breacher:[1500,95,.32,1.3],longbow:[4200,70,.5,1.2],havoc:[700,80,.3,1]};
export const sfx={
shot(w){if(!on())return;const t=A.currentTime,d=dest(null,.55);if(w==='tesla'){noise(d,t,'bandpass',3000+Math.random()*3000,900,.07,.4,3);tone(d,t,'sawtooth',90+Math.random()*50,60,.08,.22);return}const[c,b,l,v]=G[w];const r=.93+Math.random()*.14;noise(d,t,'lowpass',c*2.4*r,180,l,.75*v);noise(d,t,'highpass',3800,2200,.03,.45*v);tone(d,t,'sine',b*2.2*r,b*.35,l*1.1,.9*v);tone(d,t,'square',b*3*r,b,.03,.25*v);if(w==='longbow'){tone(d,t,'sawtooth',1900,60,.45,.22);noise(d,t+.03,'bandpass',900,140,.9,.3)}},
flesh(p,crit){if(!on())return;const t=A.currentTime,d=dest(p,.2);noise(d,t,'lowpass',crit?1700:900,140,.13,1.1);tone(d,t,'sine',160,50,.1,.7);if(crit){noise(d,t,'bandpass',2600,1200,.07,.8,4);tone(dest(null,0),t,'triangle',1500,1100,.06,.16)}},
armor(p){if(!on())return;const t=A.currentTime,d=dest(p,.3);for(const f of[2100,3170,4790])tone(d,t,'square',f*(.95+Math.random()*.1),f*.97,.09,.09)},
mark(){if(!on())return;tone(dest(null,0),A.currentTime,'square',2400,1900,.025,.07)},
kill(p){if(!on())return;const t=A.currentTime,d=dest(p,.6);noise(d,t,'lowpass',1200,60,.45,1.4);tone(d,t,'sine',110,30,.4,1);tone(dest(null,.2),t,'triangle',620,920,.09,.18)},
growl(p,k='husk',v=1){if(!on())return;const S={husk:[85,620,.7],skitter:[340,2300,.3],spitter:[60,420,.9],wraith:[190,1250,1.2],brute:[42,300,1.1],warden:[36,330,2],maw:[31,240,2.2],archon:[70,820,2.2]}[k]||[80,500,.8],t=A.currentTime,d=dest(p,.7),dur=S[2]*(.8+Math.random()*.5),r=.85+Math.random()*.3;const g=A.createGain();env(g,t,dur*.18,.95*v,dur);const f1=A.createBiquadFilter();f1.type='bandpass';f1.Q.value=3;f1.frequency.setValueAtTime(S[1]*r*.7,t);f1.frequency.linearRampToValueAtTime(S[1]*r*1.4,t+dur*.4);f1.frequency.linearRampToValueAtTime(S[1]*r*.5,t+dur*1.1);const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=S[1]*1.1;const sh=A.createWaveShaper(),c=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;c[i]=Math.tanh(x*4)}sh.curve=c;
for(const m of[1,1.013,.5]){const o=A.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(S[0]*r*m*1.3,t);o.frequency.exponentialRampToValueAtTime(S[0]*r*m*.7,t+dur*1.1);const l=A.createOscillator(),lg=A.createGain();l.type='square';l.frequency.value=17+Math.random()*16;lg.gain.value=S[0]*.35;l.connect(lg).connect(o.frequency);o.connect(sh);o.start(t);l.start(t);o.stop(t+dur*1.3);l.stop(t+dur*1.3)}const s=A.createBufferSource();s.buffer=nb;s.loop=true;const ng=A.createGain();ng.gain.value=.5;s.connect(ng).connect(sh);s.start(t);s.stop(t+dur*1.3);sh.connect(f1).connect(g);sh.connect(lp);const g2=A.createGain();g2.gain.value=.25;lp.connect(g2).connect(g);g.connect(d)},
step(p,big){if(!on())return;const t=A.currentTime,d=dest(p,.3);tone(d,t,'sine',big?70:120,28,big?.25:.1,big?1.2:.35);noise(d,t,'lowpass',big?400:900,90,.09,big?.5:.2)},
rift(p){if(!on())return;const t=A.currentTime,d=dest(p,1);noise(d,t,'bandpass',180,2600,.8,.8,2);tone(d,t,'sawtooth',45,140,.9,.4,.2);tone(d,t+.7,'sine',90,30,.6,.8)},
swing(p){if(!on())return;noise(dest(p,.2),A.currentTime,'bandpass',500,2400,.22,.9,2)},
hurt(){if(!on())return;const t=A.currentTime,d=dest(null,.3);tone(d,t,'sine',140,35,.35,1.2);noise(d,t,'lowpass',1800,120,.25,1)},
dodge(){if(!on())return;const d=dest(null,.6);noise(d,A.currentTime,'bandpass',300,3800,.35,.7,2);tone(d,A.currentTime,'sine',300,1200,.3,.25)},
blast(p){if(!on())return;const t=A.currentTime,d=dest(p,.9);noise(d,t,'lowpass',3000,50,.9,1.8);tone(d,t,'sine',120,22,.8,1.8);noise(d,t+.05,'bandpass',400,90,1.2,.6)},
click(){if(!on())return;tone(dest(null,0),A.currentTime,'square',900,500,.03,.1)},ui(up=1){if(!on())return;const t=A.currentTime,d=dest(null,.3);tone(d,t,'triangle',up?440:330,up?660:220,.09,.2)},
dry(){if(!on())return;tone(dest(null,0),A.currentTime,'square',300,180,.04,.15)},
reload(s){if(!on())return;const t=A.currentTime,d=dest(null,.15);noise(d,t,'bandpass',s?2600:1500,900,.05,.7,5);tone(d,t+.01,'square',s?520:260,120,.05,.2)},
perfect(){if(!on())return;const t=A.currentTime,d=dest(null,.4);[660,990,1320].forEach((f,i)=>tone(d,t+i*.05,'triangle',f,f,.14,.2))},
beep(f=880){if(!on())return;tone(dest(null,.2),A.currentTime,'square',f,f,.12,.1)},
heart(){if(!on())return;const t=A.currentTime,d=dest(null,0);tone(d,t,'sine',62,38,.13,1);tone(d,t+.2,'sine',55,34,.13,.7)},
sting(){if(!on())return;const t=A.currentTime,d=dest(null,1);for(const f of[55,58.3,82.4,110])tone(d,t,'sawtooth',f,f*.96,1.8,.17,.02);noise(d,t,'highpass',1000,6000,.6,.2)},
win(){if(!on())return;const t=A.currentTime,d=dest(null,.7);[196,233,294,392].forEach((f,i)=>{tone(d,t+i*.11,'sawtooth',f,f,.6,.12,.01);tone(d,t+i*.11,'square',f/2,f/2,.6,.1,.01)})},
lose(){if(!on())return;const t=A.currentTime,d=dest(null,.8);[196,185,155,98].forEach((f,i)=>tone(d,t+i*.2,'sawtooth',f,f*.9,.7,.16,.01))},
radio(){if(!on())return;const t=A.currentTime,d=dest(null,0);noise(d,t,'bandpass',2200,1800,.09,.35,2);tone(d,t+.09,'sine',1250,1250,.05,.07)},
power(){if(!on())return;const t=A.currentTime,d=dest(null,.8);tone(d,t,'sawtooth',80,640,.45,.22);tone(d,t,'sine',160,1280,.45,.25);noise(d,t,'highpass',500,7000,.5,.25)}};
// ---- music: a dark pulse that thickens with danger. level 0 off, 1 dread, 2 fight, 3 boss
export const score={level:0,root:36.7};let step=0,next=0;
function music(){setInterval(()=>{if(!on()||document.hidden)return;if(next<A.currentTime)next=A.currentTime+.05;while(next<A.currentTime+.2){const L=score.level,bpm=L===3?142:L===2?126:96,q=60/bpm/4,t=next,s=step%16,bar=step>>4,R=score.root*[1,1,1.189,.891][(bar>>1)%4];
if(L>0){if(step%32===0){for(const m of[2,2.012,3])tone(mus,t,'sawtooth',R*m,R*m,q*32,.028,q*8);tone(mus,t,'sine',R,R,q*32,.2,.4)}if(L===1&&step%32===20)noise(mus,t,'bandpass',300+Math.random()*900,200,2,.05,6)}
if(L>1){if([0,3,6,8,11,14].includes(s)||L===3&&s%2===0){const f=A.createBiquadFilter();f.type='lowpass';f.Q.value=9;f.frequency.setValueAtTime(260+(bar%4)*120+L*140,t);f.frequency.exponentialRampToValueAtTime(90,t+q*1.6);f.connect(mus);tone(f,t,'sawtooth',R*2*(s===14?1.5:s===11?1.189:1),R*2,q*1.5,.32)}
if(s%4===0){tone(mus,t,'sine',130,36,.17,.75);noise(mus,t,'highpass',3000,2000,.015,.2)}if(s%8===4){noise(mus,t,'bandpass',1700,900,.15,.4,.8);tone(mus,t,'triangle',190,110,.1,.2)}if(s%2)noise(mus,t,'highpass',8000,7000,.03,.07+(s%4===3?.05:0))}
if(L===3&&s%4===2)tone(mus,t,'square',R*8*[1,1.189,1.498,1.782][(step>>2)%4],R*8,q*1.2,.035);step++;next+=q}},60)}
export function say(t){if(!opt.voice||!('speechSynthesis'in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=1.08;u.pitch=.6;u.volume=1;speechSynthesis.speak(u)}catch(e){}}
