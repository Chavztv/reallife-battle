import fs from 'fs';

const out=[],meta=[];let off=0;const put=b=>{const o=off;out.push(Buffer.from(b.buffer,b.byteOffset,b.byteLength));off+=b.byteLength;const p=(4-off%4)%4;if(p){out.push(Buffer.alloc(p));off+=p}return o};
const{ALL}=await import('./creatures.mjs');const only=process.argv[2];
for(const f of ALL){const c=f();if(only&&!only.split(',').includes(c.name))continue;const m=c.bake(),n=m.pos.length,S=Math.max(...m.pos.flat().map(Math.abs));const p=new Int16Array(n*4),no=new Int8Array(n*4),co=new Uint8Array(n*4),a=new Uint8Array(n*4),w=new Uint8Array(n*4);
for(let i=0;i<n;i++){for(let j=0;j<3;j++){p[i*4+j]=Math.round(m.pos[i][j]/S*32767);no[i*4+j]=Math.round(m.nor[i][j]*127)}for(let j=0;j<4;j++){co[i*4+j]=Math.round(m.col[i][j]*255);a[i*4+j]=m.si[i][j]}let t=0;for(let j=1;j<4;j++){w[i*4+j]=Math.round(m.sw[i][j]*255);t+=w[i*4+j]}w[i*4]=255-t}
meta.push({name:c.name,h:c.h,S,n,ni:m.idx.length,big:n>65535,pos:put(p),nor:put(no),col:put(co),si:put(a),sw:put(w),idx:put(n>65535?new Uint32Array(m.idx):new Uint16Array(m.idx)),bones:c.bones.map(b=>({n:b.n,p:c.bones.findIndex(x=>x.n===b.par),at:b.p.map(x=>+x.toFixed(4))}))})}
const j=Buffer.from(JSON.stringify(meta)),pad=(4-j.length%4)%4,h=Buffer.alloc(4);h.writeUInt32LE(j.length+pad);fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/creatures.bin',Buffer.concat([h,j,Buffer.alloc(pad,32),...out]));console.log('bytes',4+j.length+pad+off);
