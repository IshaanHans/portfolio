// Packs portrait-dots.svg into portrait-dots.bin. The SVG is the source of truth: every dot is read from it,
// turned back into its place on the angled screen, and checked to 0.1 unit. Usage, from the project folder: node tools/bake-portrait.cjs
// Format: 'HT02' | u16 width | u16 height | u16 dots | u8 pitch*10 | u8 angle in degrees | i16 first row | i16 last row | i16 first col | i16 last col | tokens
// Tokens walk the screen row by row: 0-44 = a dot (colour*15 + width step; width = 12 + 4*step, tenths of a unit), 45-255 = skip (v-44) cells.
const fs=require('fs'),z=require('zlib');const svg=fs.readFileSync(process.argv[2]||'src/assets/portrait-dots.svg','utf8'),K=+process.argv[3]||4.5,deg=22;
const[,,W,H]=svg.match(/viewBox="0 0 (\d+) (\d+)"/).map((v,i)=>i?v/10:0).reduce((a,v)=>(a.push(v),a),[0]);
const c=Math.cos(deg*Math.PI/180),q=Math.sin(deg*Math.PI/180),hues=['#fff','#a6300f','#17181c'],cells=new Map();let n=0;
for(const g of svg.matchAll(/<g stroke="([^"]+)">(.*?)<\/g>/g)){const col=hues.indexOf(g[1]);if(col<0)throw Error('new colour '+g[1]);
 for(const p of g[2].matchAll(/<path stroke-width="(\d+)" d="([^"]*)"/g)){const st=(p[1]-12)/4;if(st%1||st<0||st>14)throw Error('width '+p[1]);let x=0,y=0;
  for(const m of p[2].matchAll(/m(-?\d+) ?(-?\d+)h0/g)){x+=+m[1];y+=+m[2];const dx=x/10-W/2,dy=y/10-H/2,i=Math.round((dx*c+dy*q)/K),k=Math.round((dy*c-dx*q)/K);
   const X=Math.round((W/2+i*K*c-k*K*q)*10),Y=Math.round((H/2+i*K*q+k*K*c)*10);if(X!==x||Y!==y)throw Error(`off the screen ${x},${y} vs ${X},${Y}`);const key=i+','+k;if(cells.has(key))throw Error('two dots in a cell');cells.set(key,col*15+st);n++}}}
const I=[...cells.keys()].map(s=>s.split(',').map(Number)),lo=j=>I.reduce((a,v)=>Math.min(a,v[j]),1e9),hi=j=>I.reduce((a,v)=>Math.max(a,v[j]),-1e9),i0=lo(0),i1=hi(0),k0=lo(1),k1=hi(1);
const t=[];let gap=0;for(let i=i0;i<=i1;i++)for(let k=k0;k<=k1;k++){const v=cells.get(i+','+k);if(v===undefined){gap++;continue}while(gap){const s=Math.min(211,gap);t.push(44+s);gap-=s}t.push(v)}
const h=Buffer.alloc(20);h.write('HT02');h.writeUInt16LE(W,4);h.writeUInt16LE(H,6);h.writeUInt16LE(n,8);h[10]=Math.round(K*10);h[11]=deg;[i0,i1,k0,k1].forEach((v,j)=>h.writeInt16LE(v,12+j*2));
const out=Buffer.concat([h,Buffer.from(t)]);fs.writeFileSync('src/assets/portrait-dots.bin',out);console.log({W,H,dots:n,declared:(svg.match(/h0/g)||[]).length,bytes:out.length,gzip:z.gzipSync(out).length,brotli:z.brotliCompressSync(out).length});
