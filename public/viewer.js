// Original procedural courtyard. Units are metres. The build-time poster renderer uses the same mesh and camera.
(() => {
  'use strict';
  const presets = {
    garden: {angle: 0.78, elevation: 0.51, span: 24.6},
    terrace: {angle: -0.68, elevation: 0.39, span: 22.8},
    overhead: {angle: 0.03, elevation: 1.45, span: 22.4}
  };
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const scale = (p,k) => p.map(n => n*k);
  const add = (a,b) => a.map((n,i)=>n+b[i]);
  const sub = (a,b) => a.map((n,i)=>n-b[i]);
  const dot = (a,b) => a.reduce((s,n,i)=>s+n*b[i],0);
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const unit = a => scale(a, 1/(Math.hypot(...a)||1));
  const mix = (a,b,t) => add(scale(a,1-t),scale(b,t));
  const rgb = h => [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);
  function geometry(pool,deck) {
    const vertices = [];
    let seed = 935887;
    const random = () => ((seed = (Math.imul(1664525,seed)+1013904223) >>> 0)/4294967296);
    function tri(a,b,c,color,gain=1) {
      const col = scale(typeof color==='string' ? rgb(color) : color, gain);
      for (const p of [a,b,c]) vertices.push(...p,...col);
    }
    function quad(a,b,c,d,color,gain=1) {
      tri(a,b,c,color,gain); tri(a,c,d,color,gain);
    }
    function plane(x1,z1,x2,z2,y,color,gain=1) {
      quad([x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2],color,gain);
    }
    function box(x,y,z,w,h,d,color) {
      const X=x+w,Y=y+h,Z=z+d;
      quad([x,y,z],[X,y,z],[X,Y,z],[x,Y,z],color,.66);
      quad([X,y,Z],[x,y,Z],[x,Y,Z],[X,Y,Z],color,.89);
      quad([x,y,Z],[x,y,z],[x,Y,z],[x,Y,Z],color,.78);
      quad([X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z],color,.70);
      plane(x,z,X,Z,Y,color);
    }
    function tube(start,end,r1,r2,color,sides=8) {
      const axis=unit(sub(end,start)), ref=Math.abs(axis[1])>.85 ? [1,0,0]:[0,1,0];
      const u=unit(cross(axis,ref)),v=cross(axis,u);
      for(let i=0;i<sides;i++) {
        const ring = angle=>add(scale(u,Math.cos(angle)),scale(v,Math.sin(angle)));
        const a=ring(2*Math.PI*i/sides),b=ring(2*Math.PI*(i+1)/sides);
        quad(add(start,scale(a,r1)),add(start,scale(b,r1)),add(end,scale(b,r2)),add(end,scale(a,r2)),color,.73+.2*a[0]-.04*a[2]);
      }
    }
    // Palms with gently arched fronds, individual pinnae and a ringed trunk.
    function palm(x,z,height,lean) {
      const crown=[x+lean,height,z-.15];
      tube([x,0,z],crown,height*.048,height*.028,'a68455',10);
      for(let i=1;i<15;i++){
        const t=i/15,p=mix([x,0,z],crown,t),r=height*(.049-.02*t);
        tube(p,add(p,[0,.045,0]),r,r*.99,'896d4b',10);
      }
      for(let i=0;i<14;i++) {
        const a=i*2.4+.2,dx=Math.cos(a),dz=Math.sin(a),side=[-dz,0,dx];
        const length=height*(.42+.13*random()),lift=i%3===0 ? .38:.16;
        function stem(t) {
          return add(crown,[dx*length*t, length*(.27*Math.sin(Math.PI*t)+lift*t-.31*t*t),dz*length*t]);
        }
        for(let j=0;j<12;j++){
          const t=(j+.35)/12,pt=stem(t),next=stem((j+1)/12);
          tube(pt,next,.025*(1-t)+.003,.016,'73814d',4);
          for(const s of [-1,1]){
            const reach=(.24+.55*Math.sin(Math.PI*t))*(1-t*.65)*height*.18;
            const tip=add(pt,add(scale(side,s*reach),[dx*reach*.54,-reach*(.5+.5*t),dz*reach*.54]));
            const leaf=['3e634a','648058','4e7150','708653'][Math.floor(random()*4)];
            tri(pt,tip,stem(Math.min(1,t+.08)),leaf);
          }
        }
      }
    }
    function agave(x,z,y,r) {
      for(let i=0;i<18;i++){
        const a=i*2.4,dx=Math.cos(a),dz=Math.sin(a),reach=r*(.3+random()*.7);
        const left=[x-dz*r*.16,y,z+dx*r*.16], right=[x+dz*r*.16,y,z-dx*r*.16];
        const mid=[x+reach*.49*dx,y+reach*.54,z+reach*.49*dz];
        const tip=[x+reach*dx,y+reach*(.75+random()*.65),z+reach*dz];
        tri(left,mid,tip,'73917d');tri(mid,right,tip,'496b58');
      }
    }
    function tiles(x,z,w,d,y,name,sx,sz) {
      const base=rgb(name);
      plane(x,z,x+w,z+d,y-.012,scale(base,.78));
      const nx=Math.ceil(w/sx),nz=Math.ceil(d/sz);
      for(let i=0;i<nx;i++) for(let j=0;j<nz;j++) {
        const a=x+i*w/nx,b=z+j*d/nz,fade=.965+.046*random();
        plane(a+.008,b+.008,a+w/nx-.008,b+d/nz-.008,y,base,fade);
      }
    }
    const floor=deck==='travertine'?'cba981':'ddd3bd';
    const coping=deck==='travertine'?'ddbf92':'ebe2ce';
    box(-8,-.52,-5.7,16,.08,11.4,'c6b79d');
    for (const [x,z,w,d] of [[-8,-5.7,16,3.89],[-8,1.81,16,3.89],[-8,-1.81,3.49,3.62],[4.51,-1.81,3.49,3.62]]) {
      box(x,-.44,z,w,.425,d,'c6b79d');
    }
    tiles(-8,-5.7,16,3.6,0,floor,1.56,.76);
    tiles(-8,2.1,16,3.6,0,floor,1.56,.76);
    tiles(-8,-2.1,3.2,4.2,0,floor,1.56,.76);
    tiles(4.8,-2.1,3.2,4.2,0,floor,1.56,.76);
    const rim=.29;
    tiles(-4.8,-2.1,9.6,rim,.044,coping,1.23,.4);
    tiles(-4.8,2.1-rim,9.6,rim,.044,coping,1.23,.4);
    tiles(-4.8,-2.1+rim,rim,4.2-2*rim,.044,coping,.4,1.06);
    tiles(4.8-rim,-2.1+rim,rim,4.2-2*rim,.044,coping,.4,1.06);
    const water=pool==='slate'?'477779':'46b9b8';
    box(-4.51,-.45,-1.81,9.02,.26,3.62,water);
    for(let n=0;n<430;n++){
      const x=-4.48+random()*8.85,z=-1.78+random()*3.49;
      const w=Math.min(.04+.14*random(),4.51-x),h=.004+random()*.013;
      quad([x,-.186,z],[x+w*.65,-.186,z+h],[x+w,-.186,z+h*.6],[x+w*.32,-.186,z-h],water,1.04+random()*.26);
    }
    for(let i=0;i<3;i++) box(-4.51+i*.30,-.24,-1.81,.30,.10-i*.018,3.62,water);
    for(let i=0;i<3;i++) plane(-4.23+i*.30,-1.8,-4.21+i*.30,1.8,-.136-i*.018,water,1.27);
    // Masonry boundary and planting beds.
    box(-8,0,-5.7,16,1.53,.22,'dccdb4');
    box(-8,0,-5.7,.21,1.20,7.5,'ddceb7');
    box(3.85,0,-5.43,3.9,.36,1.38,'c6b393');
    plane(4,-5.27,7.6,-4.19,.372,'716648');
    for(let n=0;n<12;n++) agave(4.18+random()*3.22,-5+random()*.6,.38,.38+random()*.34);
    box(-7.75,0,-5.37,1.53,.32,5.35,'bfad91');
    plane(-7.64,-5.24,-6.34,-.12,.33,'756545');
    for(let n=0;n<12;n++) agave(-7.45+random()*.86,-4.95+random()*4.3,.33,.46+random()*.30);
    palm(-7.02,-2.0,4.98,.24);palm(6.62,-4.7,4.12,-.20);
    // Low cedar pergola with slatted shade.
    for (const x of [-5.71,.17]) for(const z of [-5.15,-3.0]) box(x,0,z,.13,2.65,.13,'9e805e');
    for(const z of [-5.18,-3.04]) box(-5.85,2.64,z,6.32,.16,.17,'aa865c');
    for(let i=0;i<24;i++) box(-5.85+i*.267,2.8,-5.27,.133,.095,2.63,'bd9b70');
    for(let i=0;i<24;i++) {
      const x=-5.52+i*.267;
      quad([x,.013,-4.86],[x+.12,.013,-4.86],[x+.57,.013,-2.32],[x+.45,.013,-2.32],floor,.87);
    }
    box(-5.32,.12,-4.91,4.92,.29,.83,'a8906f');
    box(-5.28,.41,-4.86,4.84,.18,.76,'efe3c8');
    box(-5.28,.57,-4.90,4.84,.39,.14,'ded1b6');
    // Deck loungers with tilted backrests, small tables and folded teal towels.
    for(const x of [-2.65,-.9]) {
      box(x,.12,3.00,.91,.16,2.08,'a78460');
      box(x+.035,.28,3.02,.84,.13,1.37,'f3eddd');
      const l=x+.035,r=x+.875;
      quad([l,.41,4.38],[r,.41,4.38],[r,.84,4.96],[l,.84,4.96],'e6dec7');
      quad([l,.30,4.39],[l,.41,4.38],[l,.84,4.96],[l,.73,4.97],'b9ac91');
      for(const xx of [x+.06,x+.75]) for(const zz of [3.13,4.81]) box(xx,0,zz,.1,.12,.12,'987957');
      box(x+.09,.414,3.26,.73,.028,.30,'668c82');
    }
    tube([-1.31,.02,3.9],[-1.31,.36,3.9],.065,.065,'977c5d');
    tube([-1.31,.36,3.9],[-1.31,.41,3.9],.25,.25,'ba9d75');
    for(let i=0;i<12;i++) {
      const a=2*Math.PI*i/12,b=2*Math.PI*(i+1)/12;
      tri([-1.31,.414,3.9],[-1.31+.25*Math.cos(a),.414,3.9+.25*Math.sin(a)],[-1.31+.25*Math.cos(b),.414,3.9+.25*Math.sin(b)],'c9ad88');
    }
    return new Float32Array(vertices);
  }

  function camera(angle,elevation,span,aspect) {
    const back=[Math.sin(angle)*Math.cos(elevation),Math.sin(elevation),Math.cos(angle)*Math.cos(elevation)];
    const right=unit(cross([0,1,0],back)),up=cross(back,right);
    const mid=[0,1.8,-.4],w=Math.max(span,span*aspect/1.60),h=w/aspect;
    const r=scale(right,2/w),u=scale(up,2/h),d=scale(back,-1/30);
    return new Float32Array([r[0],u[0],d[0],0,r[1],u[1],d[1],0,r[2],u[2],d[2],0,-dot(r,mid),-dot(u,mid),-dot(d,mid),1]);
  }
  const options = (s={}) => ({
    pool:s.pool==='slate'?'slate':'aqua',
    deck:s.deck==='travertine'?'travertine':'limestone',
    view:Object.hasOwn(presets,s.view)?s.view:'garden'
  });
  if(typeof document==='undefined') {
    globalThis.courtyardPoster={geometry,camera,presets};
    return;
  }
  window.safaCourtyardMesh = geometry;
  function mountScene(container, supplied, scene) {
    const finite = (value,fallback) => typeof value==='number' && Number.isFinite(value) ? value : fallback;
    let configuration={...supplied};
    const zoomLimits = () => {
      const near=clamp(finite(configuration.minZoom,11),5,50);
      return [near,clamp(finite(configuration.maxZoom,36),near,65)];
    };
    const shot = () => {
      const fallback=scene.presets[state.view],saved=configuration.cameras?.[state.view]||{},[near,far]=zoomLimits();
      return {angle:finite(saved.angle,fallback.angle),elevation:clamp(finite(saved.elevation,fallback.elevation),.16,1.51),span:clamp(finite(saved.span,fallback.span),near,far)};
    };
    let state=scene.options(supplied),cam=shot(),disposed=false,visible=true;
    const frame=document.createElement('div'),canvas=document.createElement('canvas'),image=document.createElement('img');
    const controls=document.createElement('div'),status=document.createElement('span');
    frame.style.cssText='width:100%;height:100%;min-height:270px;position:relative;background:#eeeae2;overflow:hidden';
    canvas.style.cssText='width:100%;height:100%;min-height:270px;display:block;touch-action:pan-y';
    canvas.tabIndex=0;canvas.setAttribute('aria-label',scene.name+'. Arrow keys orbit, plus and minus zoom, Home resets the view.');
    image.style.cssText='display:block;width:100%;height:100%;object-fit:contain;min-height:270px';
    controls.style.cssText='position:absolute;bottom:12px;inset-inline-end:12px;display:flex;gap:4px;background:#ffffffee;padding:4px;border-radius:5px';
    status.setAttribute('role','status');
    status.style.cssText='position:absolute;bottom:10px;left:10px;background:white;color:#153445;font:14px sans-serif;padding:4px 7px;border-radius:3px';
    frame.append(canvas,controls); container.replaceChildren(frame);
    const annotations=document.createElementNS('http://www.w3.org/2000/svg','svg');
    annotations.setAttribute('aria-hidden','true');
    annotations.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    if(scene.annotate)frame.insertBefore(annotations,controls);
    const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false});
    let program,buffer,uniform,vertexCount=0,failed=false,frameId=0;
    function showFallback() {
      failed=true;canvas.hidden=true;canvas.style.display='none';controls.style.display='none';
      annotations.style.display='none';
      image.src=scene.poster(state);
      image.alt=scene.description(state);
      status.textContent='Static view';frame.append(image,status);
    }
    function draw() {
      frameId=0;if(failed||disposed||!visible||!gl)return;
      const width=canvas.clientWidth,height=canvas.clientHeight;
      if(!width||!height)return;
      const dpr=Math.min(window.devicePixelRatio||1,1.65);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      gl.viewport(0,0,canvas.width,canvas.height);
      const matrix=camera(cam.angle,cam.elevation,cam.span,width/height);
      gl.uniformMatrix4fv(uniform,false,matrix);
      scene.annotate?.(annotations,matrix,state,width,height);
      gl.clearColor(.933,.918,.886,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES,0,vertexCount);
    }
    const redraw=()=>{if(!frameId&&!disposed)frameId=requestAnimationFrame(draw);};
    function upload() {
      if(failed)return showFallback();
      const data=scene.geometry(state);vertexCount=data.length/6;
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);redraw();
    }
    function adjust(az,el,zoom) {
      cam.angle+=az;cam.elevation=clamp(cam.elevation+el,.16,1.51);
      cam.span=clamp(cam.span*zoom,...zoomLimits());redraw();
    }
    function reset(){cam=shot();redraw();}
    const shader=(type,source)=>{
      const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error('Shader unavailable');
      return shader;
    };
    try {
      if(!gl)throw new Error('WebGL unavailable');
      program=gl.createProgram();
      for(const s of [shader(gl.VERTEX_SHADER,'attribute vec3 pos,col;uniform mat4 camera;varying vec3 tint;void main(){gl_Position=camera*vec4(pos,1.);tint=col;}'),shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}')]) {
        gl.attachShader(program,s);gl.deleteShader(s);
      }
      gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Program unavailable');
      gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      for(const [name,offset] of [['pos',0],['col',12]]) {
        const index=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,3,gl.FLOAT,false,24,offset);
      }
      uniform=gl.getUniformLocation(program,'camera');gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);upload();
    }catch{showFallback();}
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();showFallback();});
    let drag;
    canvas.onpointerdown=e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);};
    canvas.onpointermove=e=>{if(!drag)return;adjust((drag.x-e.clientX)*.009,(e.clientY-drag.y)*.006,1);drag={x:e.clientX,y:e.clientY};};
    canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;};
    const actions={
      ArrowLeft:()=>adjust(-.16,0,1),ArrowRight:()=>adjust(.16,0,1),ArrowUp:()=>adjust(0,.10,1),ArrowDown:()=>adjust(0,-.10,1),
      '+':()=>adjust(0,0,.88),'-':()=>adjust(0,0,1.14),Home:reset
    };
    canvas.onkeydown=e=>{const action=actions[e.key==='='?'+':e.key];if(action){e.preventDefault();action();}};
    for(const [label,text,key] of [['Orbit left','‹','ArrowLeft'],['Orbit right','›','ArrowRight'],['Zoom in','+','+'],['Zoom out','−','-'],['Reset viewpoint','Reset','Home']]){
      const b=document.createElement('button');b.type='button';b.textContent=text;b.title=label;b.setAttribute('aria-label',label);
      b.style.cssText='cursor:pointer;min-width:38px;min-height:40px;padding:4px 8px;border:0;border-radius:2px;background:#fff;color:#153445;font:600 16px sans-serif';b.onclick=actions[key];controls.append(b);
    }
    const resize=new ResizeObserver(redraw);resize.observe(frame);
    const visibility=new IntersectionObserver(entries=>{visible=entries.some(entry=>entry.isIntersecting);if(visible)redraw();});
    visibility.observe(frame);
    return {
      reset,
      update(next={}) {
        const prev=state;configuration={...configuration,...next};state=scene.options(configuration);
        if(prev.view!==state.view||next.cameras||'minZoom' in next||'maxZoom' in next)reset();
        if(failed)showFallback();else if(scene.meshKey(prev)!==scene.meshKey(state))upload();
      },
      destroy() {
        disposed=true;resize.disconnect();visibility.disconnect();cancelAnimationFrame(frameId);
        if(gl){gl.deleteBuffer(buffer||null);gl.deleteProgram(program||null);}
        frame.remove();
      }
    };
  }
  window.mountSafaScene = mountScene;
  window.mountCourtyard = (container,supplied={}) => mountScene(container,supplied,{
    name:'Interactive shaded courtyard',presets,options,
    geometry:state=>geometry(state.pool,state.deck),meshKey:state=>state.pool+'-'+state.deck,
    poster:s=>'/media/scene-'+s.pool+'-'+s.deck+'-'+s.view+'.webp',
    description:s=>'Shaded courtyard design concept, '+s.view+' view, '+s.pool+' pool finish and '+s.deck+' deck.'
  });
})();
