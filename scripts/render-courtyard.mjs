// Rebuild all matching non-WebGL studio images. Run from the project directory.
// Requires Node and ImageMagick with WebP support.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { spawnSync } from 'node:child_process';

const ctx={};
runInNewContext(readFileSync('public/viewer.js','utf8'),ctx);
const {geometry,camera,presets}=ctx.courtyardPoster;
const width=1440,height=900;
for (const pool of ['aqua','slate']) for(const deck of ['limestone','travertine']) {
  const mesh=geometry(pool,deck);
  for (const [view,{angle,elevation,span}] of Object.entries(presets)) {
    const m=camera(angle,elevation,span,width/height);
    const pixels=Buffer.alloc(width*height*3,Buffer.from([238,234,226]));
    const depth=new Float32Array(width*height).fill(Infinity);
    function project(i) {
      const [x,y,z]=mesh.subarray(i,i+3);
      return [(m[0]*x+m[4]*y+m[8]*z+m[12]+1)*width/2,
        (1-m[1]*x-m[5]*y-m[9]*z-m[13])*height/2,m[2]*x+m[6]*y+m[10]*z+m[14]];
    }
    for(let i=0;i<mesh.length;i+=18) {
      const a=project(i),b=project(i+6),c=project(i+12);
      const det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
      if(Math.abs(det)<.001)continue;
      const [r,g,blue]=[3,4,5].map(j=>Math.min(255,Math.round(mesh[i+j]*255)));
      const ax=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),bx=Math.min(width-1,Math.ceil(Math.max(a[0],b[0],c[0])));
      const ay=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),by=Math.min(height-1,Math.ceil(Math.max(a[1],b[1],c[1])));
      for(let y=ay;y<=by;y++)for(let x=ax;x<=bx;x++){
        const v=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/det;
        const w=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/det;
        const u=1-v-w;
        if(v<0||w<0||u<0)continue;
        const index=y*width+x,z=v*a[2]+w*b[2]+u*c[2];
        if(z>depth[index]+1e-7)continue;
        depth[index]=z;
        pixels[index*3]=r;pixels[index*3+1]=g;pixels[index*3+2]=blue;
      }
    }
    const output='public/media/scene-'+pool+'-'+deck+'-'+view+'.webp';
    const result=spawnSync('convert',['-size',width+'x'+height,'-depth','8','rgb:-','-resize','1080x675','-quality','88',output],{input:pixels});
    if(result.status!==0)throw Error(String(result.stderr));
    console.log(output);
  }
}
