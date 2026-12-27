// Sculpts every creature from signed-distance primitives and bakes skinned meshes. node tools/bake.mjs
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),nrm=a=>{const l=len(a)||1;return mul(a,1/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const hash=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295};
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;const u=x*x*(3-2*x),v=y*y*(3-2*y),w=z*z*(3-2*z),L=(a,b,t)=>a+(b-a)*t;
return L(L(L(hash(X,Y,Z),hash(X+1,Y,Z),u),L(hash(X,Y+1,Z),hash(X+1,Y+1,Z),u),v),L(L(hash(X,Y,Z+1),hash(X+1,Y,Z+1),u),L(hash(X,Y+1,Z+1),hash(X+1,Y+1,Z+1),u),v),w)*2-1}
const fbm=(p,f)=>noise(p[0]*f,p[1]*f,p[2]*f)*.6+noise(p[0]*f*2.1+7,p[1]*f*2.1,p[2]*f*2.1)*.3+noise(p[0]*f*4.3,p[1]*f*4.3+3,p[2]*f*4.3)*.15;
function cone(p,a,b,ra,rb){const ba=sub(b,a),pa=sub(p,a),l=dot(ba,ba),t=l?Math.max(0,Math.min(1,dot(pa,ba)/l)):0;return len(sub(pa,mul(ba,t)))-(ra+(rb-ra)*t)}
function ell(p,c,r){const q=sub(p,c),k0=Math.hypot(q[0]/r[0],q[1]/r[1],q[2]/r[2]),k1=Math.hypot(q[0]/r[0]**2,q[1]/r[1]**2,q[2]/r[2]**2);return k1<1e-6?-Math.min(...r):k0*(k0-1)/k1}
const FL={L:'R'};const swap=b=>b.replace(/L(\d?)$/,'R$1'),mx=a=>[-a[0],a[1],a[2]];
class C{constructor(name,h,vox,bones,noiseAmp=.006,noiseF=14){Object.assign(this,{name,h,vox,noiseAmp,noiseF,P:[],S:[],bones:[]});for(const[n,par,p]of bones){this.bones.push({n,par,p});if(/L\d?$/.test(n))this.bones.push({n:swap(n),par:/L\d?$/.test(par||'')?swap(par):par,p:mx(p)})}}
bi(n){const i=this.bones.findIndex(b=>b.n===n);if(i<0)throw Error(this.name+' bone '+n);return i}
c(bone,a,b,ra,rb,col,o={}){this.P.push({t:0,b:this.bi(bone),a,e:b,ra,rb,col,k:.04,em:0,...o});return this}
e(bone,a,r,col,o={}){this.P.push({t:1,b:this.bi(bone),a,r,col,k:.04,em:0,...o});return this}
m(f){f(this,1,b=>b);const n=this.P.length,s=this.S.length;const T=new C('t',0,0,[]);T.bones=this.bones;f(T);for(const p of T.P.map(p=>({...p,a:mx(p.a),e:p.e&&mx(p.e),b:this.bi(swap(this.bones[p.b].n))})))this.P.push(p);for(const q of T.S)this.S.push({...q,a:mx(q.a),e:mx(q.e),bend:mx(q.bend),b:this.bi(swap(this.bones[q.b].n))});return this}
sp(bone,a,b,r,col,o={}){this.S.push({b:this.bi(bone),a,e:b,r,col,em:0,bend:[0,0,0],...o});return this}
ball(bone,a,r,col,em=1){this.S.push({b:this.bi(bone),a,e:a,r,col,em,bend:[0,0,0],ball:1});return this}
prim(q,p){return q.t?ell(p,q.a,q.r):cone(p,q.a,q.e,q.ra,q.rb)}
d(p,fine){let d=9;for(const q of this.P){if(q.sub)continue;const x=this.prim(q,p),h=Math.max(q.k-Math.abs(d-x),0)/q.k;d=Math.min(d,x)-h*h*q.k*.25}
for(const q of this.P){if(!q.sub)continue;const x=-this.prim(q,p),h=Math.max(q.k-Math.abs(d-x),0)/q.k;d=Math.max(d,x)+h*h*q.k*.25}
if(d<.12){if(this.disp)d+=this.disp(p);d+=fbm(p,this.noiseF)*this.noiseAmp}return d}
grad(p){const e=this.vox*.55,o=this.d(p);return nrm([this.d([p[0]+e,p[1],p[2]])-this.d([p[0]-e,p[1],p[2]]),this.d([p[0],p[1]+e,p[2]])-this.d([p[0],p[1]-e,p[2]]),this.d([p[0],p[1],p[2]+e])-this.d([p[0],p[1],p[2]-e])])}
bake(){const v=this.vox,lo=[9,9,9],hi=[-9,-9,-9];for(const q of this.P){if(q.sub)continue;const pts=q.t?[[q.a,Math.max(...q.r)]]:[[q.a,q.ra],[q.e,q.rb]];for(const[p,r]of pts)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]-r-.05);hi[i]=Math.max(hi[i],p[i]+r+.05)}}
const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/v)+2),[X,Y,Z]=n,g=new Float32Array(X*Y*Z),at=(x,y,z)=>x+X*(y+Y*z);
for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++)g[at(x,y,z)]=this.d([lo[0]+x*v,lo[1]+y*v,lo[2]+z*v]);
const id=new Int32Array(X*Y*Z).fill(-1),pos=[],idx=[];const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
for(let z=0;z<Z-1;z++)for(let y=0;y<Y-1;y++)for(let x=0;x<X-1;x++){const s=[];let k=0;for(let i=0;i<8;i++){s[i]=g[at(x+(i&1),y+(i>>1&1),z+(i>>2))];if(s[i]<0)k|=1<<i}if(!k||k===255)continue;let q=[0,0,0],c=0;for(const[a,b]of E)if(s[a]<0!==s[b]<0){const t=s[a]/(s[a]-s[b]);q[0]+=(a&1)+((b&1)-(a&1))*t;q[1]+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;q[2]+=(a>>2)+((b>>2)-(a>>2))*t;c++}id[at(x,y,z)]=pos.length;pos.push([lo[0]+(x+q[0]/c)*v,lo[1]+(y+q[1]/c)*v,lo[2]+(z+q[2]/c)*v])}
const quad=(a,b,c,d,f)=>f?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c);
for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){const s=g[at(x,y,z)]<0;
if(s!==g[at(x+1,y,z)]<0)quad(id[at(x,y-1,z-1)],id[at(x,y,z-1)],id[at(x,y,z)],id[at(x,y-1,z)],s);
if(s!==g[at(x,y+1,z)]<0)quad(id[at(x-1,y,z-1)],id[at(x-1,y,z)],id[at(x,y,z)],id[at(x,y,z-1)],s);
if(s!==g[at(x,y,z+1)]<0)quad(id[at(x-1,y-1,z)],id[at(x,y-1,z)],id[at(x,y,z)],id[at(x-1,y,z)],s)}
const nor=[],col=[],si=[],sw=[];
for(const p of pos){const N=this.grad(p);nor.push(N);const bw=new Float32Array(this.bones.length);let cr=[0,0,0],em=0,ws=0;
for(const q of this.P){const x=Math.abs(this.prim(q,p));if(!q.sub)bw[q.b]+=1/(Math.max(x,0)+.012)**4;const w=1/(x+.006)**(q.sub?3.6:4);if(q.sub&&!q.paint)continue;ws+=w;for(let i=0;i<3;i++)cr[i]+=q.col[i]*w;em+=q.em*w}
let ao=0;for(const s of[.03,.08,.16])ao+=Math.max(0,Math.min(1,this.d(add(p,mul(N,s)))/s));ao=.25+.75*ao/3;const nz=fbm(p,6),nn=fbm(p,30);let k=ao*(1+nz*.45+nn*.25);em/=ws;const c=cr.map(x=>Math.max(0,Math.min(1,x/ws*(em>.4?1:k))));if(this.vein&&em<.3){const r=Math.abs(noise(p[0]*9+3,p[1]*9,p[2]*9));if(r<.07){const t=(1-r/.07)*.65;for(let i=0;i<3;i++)c[i]=c[i]*(1-t)+this.vein[i]*t}}
col.push([...c,Math.max(0,Math.min(1,em))]);
const o=[...bw.keys()].sort((a,b)=>bw[b]-bw[a]).slice(0,4);const t=o.reduce((s,i)=>s+bw[i],0);si.push(o);sw.push(o.map(i=>bw[i]/t))}
for(const q of this.S){const base=pos.length,B=q.b,push=(p,n,c)=>{pos.push(p);nor.push(n);col.push([...c,q.em]);si.push([B,0,0,0]);sw.push([1,0,0,0])};
if(q.ball){const U=8,R=6;for(let j=0;j<=R;j++)for(let i=0;i<=U;i++){const a=i/U*Math.PI*2,b=j/R*Math.PI,n=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];push(add(q.a,mul(n,q.r)),n,q.col)}for(let j=0;j<R;j++)for(let i=0;i<U;i++){const a=base+j*(U+1)+i,b=a+U+1;idx.push(a,a+1,b,b,a+1,b+1)}continue}
const seg=q.seg||4,U=6,D=sub(q.e,q.a),c=t=>add(add(q.a,mul(D,t)),mul(q.bend,Math.sin(t*Math.PI)));for(let j=0;j<=seg;j++){const t=j/seg,T=nrm(sub(c(Math.min(1,t+.05)),c(t-.05))),u=nrm(cross(T,Math.abs(T[1])>.9?[1,0,0]:[0,1,0])),w=cross(T,u),r=q.r*(1-t)**(q.pow||.8);for(let i=0;i<=U;i++){const a=i/U*Math.PI*2,n=add(mul(u,Math.cos(a)),mul(w,Math.sin(a)));push(add(c(t),mul(n,r)),n,mul(q.col,.45+.75*t).map(x=>Math.min(1,x)))}}
for(let j=0;j<seg;j++)for(let i=0;i<U;i++){const a=base+j*(U+1)+i,b=a+U+1;idx.push(a,a+1,b,b,a+1,b+1)}}
console.log(this.name,'verts',pos.length,'tris',idx.length/3);return{pos,nor,col,si,sw,idx}}}
export{C};
