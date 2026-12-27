// Loads the baked creatures and drives their bones by hand-written animation.
import * as T from 'three';
export const lib={};
export async function loadCreatures(url){const b=await(await fetch(url)).arrayBuffer(),n=new DataView(b).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n;
for(const m of meta){const g=new T.BufferGeometry(),A=(C,off,k)=>new C(b,o+off,m.n*k),at=(name,arr,k,norm)=>g.setAttribute(name,new T.BufferAttribute(arr,k,norm));
const q=A(Int16Array,m.pos,4),p=new Float32Array(m.n*3);for(let i=0;i<m.n;i++)for(let j=0;j<3;j++)p[i*3+j]=q[i*4+j]/32767*m.S;
at('position',p,3);at('normal',A(Int8Array,m.nor,4),4,true);at('tint',A(Uint8Array,m.col,4),4,true);at('skinIndex',A(Uint8Array,m.si,4),4);at('skinWeight',A(Uint8Array,m.sw,4),4,true);
g.setIndex(new T.BufferAttribute(new(m.big?Uint32Array:Uint16Array)(b,o+m.idx,m.ni),1));g.boundingSphere=new T.Sphere(new T.Vector3(0,m.h/2,0),m.h);lib[m.name]={g,bones:m.bones,h:m.h}}}
export const shared={uTime:{value:0},uLight:{value:new T.Color(1,1,1)},uTorch:{value:1}};
const ND=32,nd=new Uint8Array(ND**3);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*255;const n3d=new T.Data3DTexture(nd,ND,ND,ND);n3d.format=T.RedFormat;n3d.minFilter=n3d.magFilter=T.LinearFilter;n3d.wrapS=n3d.wrapT=n3d.wrapR=T.RepeatWrapping;n3d.unpackAlignment=1;n3d.needsUpdate=true;
Object.assign(shared,{uN:{value:n3d},uDark:{value:0},uRes:{value:new T.Vector2(1,1)},uTR:{value:.55},uFlashL:{value:0}});
const NOISE='uniform highp sampler3D uN;uniform vec2 uRes;uniform float uDark,uTR,uFlashL;float n3(vec3 x){return texture(uN,x/32.).r;}\n';
export function fleshMaterial(o={}){const u={uDis:{value:0},uFlash:{value:0},uCloak:{value:0},uGlow:{value:1},uTintC:{value:new T.Color(o.tint||0xffffff)},uEdge:{value:new T.Color(o.edge||0xff5a14)}};
const m=new T.MeshStandardMaterial({roughness:.5,metalness:.05,envMapIntensity:.8,transparent:!!o.cloak});m.userData.u=u;
m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,shared);
s.vertexShader='attribute vec4 tint;varying vec4 vT;varying vec3 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=tint;vR=position;');
s.fragmentShader='varying vec4 vT;varying vec3 vR;uniform float uDis,uFlash,uCloak,uGlow,uTime;uniform vec3 uTintC,uEdge,uLight;\n'+NOISE+s.fragmentShader
.replace('#include <color_fragment>',`float dn=n3(vR*14.)*.65+n3(vR*37.)*.35;if(dn<uDis)discard;float em=smoothstep(.2,.85,vT.a);vec3 base=vT.rgb*vT.rgb*1.35*uTintC;float fine=n3(vR*70.);diffuseColor.rgb=mix(base*(.72+.5*fine),vT.rgb*.4,em);
if(uCloak>0.)diffuseColor.a=1.-uCloak*(.86+.1*sin(vR.y*30.+uTime*7.));`)
.replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.3,.78,n3(vR*22.));')
.replace('#include <normal_fragment_maps>',`{vec3 q=vR*48.;float e=.35,a=n3(q);vec3 gN=vec3(n3(q+vec3(e,0,0))-a,n3(q+vec3(0,e,0))-a,n3(q+vec3(0,0,e))-a);normal=normalize(normal-gN*.55);}`)
.replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=vT.rgb*vT.rgb*em*uGlow*(1.15+.45*sin(uTime*5.+vR.y*6.))*(.35+1.1*n3(vR*26.+uTime*.6));totalEmissiveRadiance+=uEdge*3.5*smoothstep(uDis+.09,uDis,dn)*step(.001,uDis);totalEmissiveRadiance+=vec3(1.,.2,.08)*uFlash*.75*pow(1.-saturate(dot(normalize(vViewPosition),normal)),1.6);
{float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);totalEmissiveRadiance+=fr*vec3(.05,.07,.1)*uLight*2.;if(uCloak>0.)totalEmissiveRadiance+=fr*vec3(.25,.6,1.)*uCloak*1.3;}`);
s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{vec2 a=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y);float t=smoothstep(uTR,uTR*.2,length(a));float lit=mix(1.,.1+.95*t,uDark)+uFlashL*.3;outgoingLight=totalEmissiveRadiance+(outgoingLight-totalEmissiveRadiance)*lit;}
#include <opaque_fragment>`)};
m.customProgramCacheKey=()=>'flesh'+(o.cloak?1:0);return m}
export class Body{
constructor(name,o={}){const L=lib[name];this.name=name;this.h=L.h;this.B={};this.rest={};const bones=L.bones.map(b=>{const x=new T.Bone();x.name=b.n;this.B[b.n]=x;return x});
L.bones.forEach((b,i)=>{const p=b.p>=0?L.bones[b.p].at:[0,0,0];bones[i].position.set(b.at[0]-p[0],b.at[1]-p[1],b.at[2]-p[2]);this.rest[b.n]=bones[i].position.clone();if(b.p>=0)bones[b.p].add(bones[i])});
this.mat=fleshMaterial(o);this.u=this.mat.userData.u;const m=this.mesh=new T.SkinnedMesh(L.g,this.mat);L.bones.forEach((b,i)=>{if(b.p<0)m.add(bones[i])});m.updateMatrixWorld(true);m.bind(new T.Skeleton(bones));m.frustumCulled=false;
this.root=new T.Group();this.root.add(m);this.root.scale.setScalar(o.scale||1);this.t=Math.random()*9;this.seed=Math.random()*9;this.hit=0;this.hitDir=1;this.atk=0;this.pose='walk'}
r(b,x=0,y=0,z=0){const k=this.B[b];if(k)k.rotation.set(x,y,z)}
// speed: how fast it is really moving; atk: 0..1 through a swing; look: head yaw/pitch
anim(dt,speed,look){const t=this.t+=dt*(.6+speed*1.1),s=Math.sin,c=Math.cos,n=this.name,hit=this.hit=Math.max(0,this.hit-dt*4.5),h=hit*hit,ho=this.B.hips.position,rest=this.rest.hips,q=this.seed,at=this.atk,sw=at>0?(at<.45?-(at/.45):-1+2.4*Math.min(1,(at-.45)/.2))*(at>.75?(1-at)/.25:1):0;
const w=Math.min(1,speed*1.4),ph=t*3.4,j=Math.max(0,s(t*1.7+q))*.12;
if(n==='skitter'){ho.set(rest.x,rest.y+s(ph*4)*.02*w+(at?sw*-.12:0),rest.z);this.r('hips',sw*.35+h*.4,s(ph*2)*.06,s(ph*2)*.05);['a','b','c'].forEach((l,i)=>{for(const S of['L','R']){const k=S==='L'?1:-1,p=ph*3+i*2.1+(k>0?0:Math.PI);this.r(l+S+'1',0,s(p)*.42*w+(i===0?sw*.5*k:0),(Math.max(0,c(p))*.42*w+(i===0&&at?-sw*.7:0))*k);this.r(l+S+'2',0,0,-Math.max(0,c(p))*.35*w*k)}});this.r('head',look?look[1]:0,(look?look[0]:0)+s(t*7)*.08,s(t*3)*.2);this.r('jaw',.15+Math.abs(s(t*9))*.3+(at?.5:0));this.r('tail',s(t*4)*.12,s(t*2)*.15);return}
if(n==='maw'){ho.set(rest.x,rest.y+s(t*1.6)*.09,rest.z);this.r('hips',s(t*1.1)*.08-h*.25+sw*.3,(look?look[0]:0)+s(t*.7)*.1,s(t*.9)*.09);this.r('jaw',.1);for(let i=0;i<6;i++){const p=t*2.1+i*1.1;this.r('t'+i+'a',s(p)*.32-sw*.6,0,c(p*.8)*.3);this.r('t'+i+'b',s(p-1)*.4,0,c(p*.8-1)*.35);this.r('t'+i+'c',s(p-2)*.5,0,c(p*.8-2)*.45)}return}
const lean={husk:.28,spitter:.1,wraith:.18,brute:.2,warden:.16,archon:.02}[n];
this.r('head',(look?look[1]:0)-lean*.55-h*.7+(at?-sw*.25:0),(look?look[0]:0)+(n==='husk'&&s(t*2.3+q)>.86?s(t*41)*.35:0),s(t*1.3+q)*.16+(n==='husk'?.12:0));this.r('neck',-lean*.3,0,s(t*.9)*.06);this.r('jaw',.12+j+(at?.55*Math.abs(sw):0)+h*.4);
if(n==='wraith'){ho.set(rest.x,rest.y+s(t*2)*.07,rest.z);this.r('hips',.15*w+sw*.2,0,s(t)*.05);this.r('spine',lean-h*.6,s(t*1.2)*.06-h*.4*this.hitDir);this.r('chest',sw*.3);for(const S of['L','R']){const k=S==='L'?1:-1;this.r('arm'+S+'1',-.35+s(t*1.6+k)*.14-sw*1.5*(at?1:0)-(at?.8:0),0,k*(.12+s(t*1.1)*.1));this.r('arm'+S+'2',-.55+s(t*1.3+k)*.15+(at?.3+sw*.4:0));this.r('arm'+S+'3',-.2+s(t*2+k)*.2)}this.r('t1',.2*w+s(t*2.2)*.14,0,s(t*1.7)*.12);this.r('t2',.25*w+s(t*2.2-1)*.2,0,s(t*1.7-1)*.18);this.r('t3',.3*w+s(t*2.2-2)*.28,0,s(t*1.7-2)*.24);return}
const big=n==='brute'||n==='warden',st=n==='archon'?.38:big?.5:.62,f=big?ph*.62:n==='archon'?ph*.5:ph;
ho.set(rest.x+s(f)*.03*w,rest.y-Math.abs(c(f))*.035*w-(n==='husk'?.05:0)+(at&&big?-Math.abs(sw)*.07:0),rest.z);this.r('hips',0,s(f)*.12*w,s(f)*.05*w);this.r('spine',lean-h*.55+sw*.25,-s(f)*.12*w-h*.45*this.hitDir,-s(f)*.05*w);this.r('chest',lean*.5+sw*.32+s(t*1.5)*.02,-s(f)*.1*w,s(t*.8)*.03);
for(const S of['L','R']){const k=S==='L'?1:-1,p=f+(k>0?0:Math.PI);const kn=Math.max(0,c(p))*.95*w;this.r('leg'+S+'1',-s(p)*st*w-kn*.35,0,0);this.r('leg'+S+'2',kn+.05);this.r('leg'+S+'3',-kn*.35+s(p)*st*.5*w);
const both=n!=='husk'||s(q*7)>0||at===0,mine=both||(k>0)===(s(q*3)>0);let a=s(p)*.34*w,e=-.25,z=k*.06;if(n==='husk'){a+=-.55-.35*w+s(t*1.9+k)*.1;e=-.75+s(t*2.3+k)*.2}if(n==='spitter'){a-=.35;e=-.5}if(n==='brute'){a-=.12;z=k*.1;e=-.45}if(n==='warden'){a-=.15;e=-.55;z=k*.12}if(n==='archon'){a=-.12+s(t+k)*.05;z=k*.16;e=-.4}
if(at&&mine){a+=-1.1+-sw*1.15*-1*-1;e+=sw<0?-.6:.35;z*=.4}this.r('arm'+S+'1',a-h*.3,0,z+k*h*.35);this.r('arm'+S+'2',e);this.r('arm'+S+'3',-.15+s(t*3+k)*.14);
if(n==='warden'){this.r('brm'+S+'1',-.25+s(t*1.4+k*2)*.18,0,k*.15);this.r('brm'+S+'2',-.3+s(t*2.1+k)*.3)}
if(n==='archon'){this.r('wing'+S+'1',0,k*(s(t*.9)*.1-.1-sw*.35),k*(s(t*.9)*.08+sw*.3));this.r('wing'+S+'2',0,k*s(t*.9-.7)*.14,k*s(t*.9-.7)*.12)}}}}
