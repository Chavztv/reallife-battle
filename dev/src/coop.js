// Squad: every phone fights its own creatures, but the kill count, the boss and the wipe are shared.
import{N,send,byId,mine}from'./net.js';import{G,start,next,bossSync,wipe,over,popText,caption}from'./game.js';import{sfx}from'./audio.js';import{view,fx}from'./engine.js';import*as Pz from'./pose.js';
export const Q={on:false};export const qh={};
export function begin(){Object.assign(Q,{on:true,left:0,bhp:0,ready:new Set(),rev:0,bleed:0});for(const p of N.players)p.down=false;Pz.load().catch(()=>{});
start({host:N.host,n:()=>N.players.length,wave(w,q){Q.left=q;Q.bhp=null;Q.ready.clear();send({t:'cw',w,q})},
kill(){if(N.host)took(1);else send({t:'ck'},0);G.left=Math.max(0,G.left-1)},
bossHit(d){if(N.host)bhit(d);else{Q.acc=(Q.acc||0)+d}},
down(){Q.bleed=30;mine().down=true;send({t:'down'});caption('You are down. Get someone to hold their camera on you.');sfx.lose();check()}})}
function took(){Q.left=Math.max(0,Q.left-1);send({t:'cl',l:Q.left});G.left=Q.left;if(Q.left<=0&&!G.bossName&&G.state==='fight'){send({t:'cc'});clear()}}
function clear(){for(const p of N.players)p.down=false;if(G.downed){G.downed=0;G.hp=G.s.maxhp*.5}wipe()}
function bhit(d){if(!G.boss)return;if(Q.bhp==null)Q.bhp=G.boss.max;Q.bhp-=d;if(Q.bhp<=0){send({t:'cbd'});for(const p of N.players)p.down=false;bossSync(0);up2()}}
function up2(){if(G.downed){G.downed=0;G.hp=G.s.maxhp*.5}}
function check(){if(N.host&&N.players.every(p=>p.down)){send({t:'cover'});over(false)}}
export function ready(){Q.waiting=1;if(N.host)rdy(0);else send({t:'cr'},0)}function rdy(i){Q.ready.add(i);const n=N.players.filter(p=>Q.ready.has(p.id)).length;send({t:'cn',n});qh.wait&&qh.wait(n);if(n>=N.players.length){Q.ready.clear();qh.go&&qh.go();next()}}
export function msg(m){if(m.t==='cgo'){qh.start&&qh.start();begin();return}if(!Q.on)return;const p=byId(m.f);
if(N.host){if(m.t==='ck')took();if(m.t==='cb')bhit(Math.min(4000,+m.d||0));if(m.t==='cr')rdy(m.f);if(m.t==='left'){Q.ready.delete(m.f);if(Q.waiting)rdy(0);check()}}
if(m.t==='cw'){Q.left=m.q;qh.go&&qh.go();next(m.w,m.q)}if(m.t==='cl')G.left=m.l;if(m.t==='cc')clear();if(m.t==='cbh'&&G.boss)G.boss.hp=Math.min(G.boss.hp,m.hp);if(m.t==='cbd'){for(const p of N.players)p.down=false;bossSync(0);up2()}if(m.t==='cn')qh.wait&&qh.wait(m.n);if(m.t==='cover')over(false);
if(m.t==='down'&&p){p.down=true;popText(p.name.toUpperCase()+' IS DOWN');sfx.sting();caption('Point your camera at '+p.name+' for 3 seconds to revive.');check()}if(m.t==='up'&&p)p.down=false;if(m.t==='rev'&&G.downed){G.downed=0;G.hp=G.s.maxhp*.5;G.ward=2;mine().down=false;send({t:'up'});popText('BACK UP');sfx.power()}}
export function update(raw){if(Q.acc&&(Q.at=(Q.at||0)-raw)<=0){Q.at=.25;send({t:'cb',d:Q.acc},0);Q.acc=0}if(N.host&&Q.bhp!=null&&G.boss&&(Q.bt=(Q.bt||0)-raw)<=0){Q.bt=.3;send({t:'cbh',hp:Q.bhp});G.boss.hp=Math.min(G.boss.hp,Math.max(1,Q.bhp))}
const d=N.players.filter(p=>p.down&&p.id!==N.me);Q.show=0;if(d.length&&!G.downed&&G.state==='fight'){Pz.look();if(Pz.live()&&Pz.zone(view.W/2,view.H/2,20)){Q.rev+=raw/3;Q.show=Q.rev;if(Q.rev>=1){Q.rev=0;send({t:'rev'},d[0].id);popText('REVIVED '+d[0].name,1);sfx.perfect()}}else Q.rev=Math.max(0,Q.rev-raw)}if(G.downed){fx.glitch=Math.max(fx.glitch,.18);fx.hurt=.5;Q.bleed-=raw}}
export function stop(){Q.on=false;Q.waiting=0}
