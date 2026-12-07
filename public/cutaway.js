// Both construction options share the courtyard's WebGL renderer, camera and original planted terrace.
(() => {
  'use strict';
  const presets={garden:{angle:.39,elevation:.38,span:22.8}};
  const color=hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  const options=(s={})=>({mode:s.mode==='prefab'?'prefab':'custom',view:'garden'});
  const labels=mode=>mode==='custom'?
    [{text:'Formed basin',at:[.6,-1.23,.75],pos:[.60,.81]},{text:'Finished grade',at:[-6.3,0,.6],pos:[.12,.79]}]:
    [{text:'Pool shell',at:[-.5,1.30,1.28],pos:[.32,.81]},{text:'Delivery route',at:[6.3,.28,-.1],pos:[.80,.75]}];
  const description=s=>s.mode==='custom'?'Cutaway of the shaded courtyard with the site-built basin exposed below the surrounding finished grade.':'Cutaway of the same courtyard with a prefabricated pool shell lifted above the prepared recess and a delivery route entering from the side.';
  const poster=s=>'/media/cutaway-'+s.mode+(typeof matchMedia==='function'&&matchMedia('(max-width: 540px)').matches?'-mobile':'')+'.webp';
  function geometry(s,originalMesh) {
    const mesh=[], prefab=s.mode==='prefab';
    // Preserve the built rear terrace, palms and pergola. The open front edge reveals the section.
    for(let i=0;i<originalMesh.length;i+=18){
      const ys=[1,7,13].map(j=>originalMesh[i+j]),xs=[0,6,12].map(j=>originalMesh[i+j]),zs=[2,8,14].map(j=>originalMesh[i+j]);
      if(Math.min(...ys)>=-.012 && (Math.max(...zs)<-2.12 || Math.min(...zs)<1.0 && Math.max(...xs)<-5.9))
        for(let k=0;k<18;k++) mesh.push(originalMesh[i+k]);
    }
    function triangle(a,b,c,ink,t=1) {
      const rgb=color(ink).map(v=>v*t);
      for(const v of [a,b,c])mesh.push(...v,...rgb);
    }
    function quad(a,b,c,d,ink,t=1){triangle(a,b,c,ink,t);triangle(a,c,d,ink,t);}
    function rect(x,y,z,w,h,d,ink){
      const X=x+w,Y=y+h,Z=z+d;
      quad([x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z],ink);
      quad([x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z],ink,.87);
      quad([x,y,z],[X,y,z],[X,Y,z],[x,Y,z],ink,.69);
      quad([x,y,Z],[x,y,z],[x,Y,z],[x,Y,Z],ink,.76);
      quad([X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z],ink,.70);
      quad([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],ink,.72);
    }
    // Soil horizons are physically separated from the basin void.
    for(const [x,z,w,d] of [[-8,-5.7,16,3.5],[-8,-2.2,3,3.4],[5,-2.2,3,3.4]]){
      rect(x,-2.40,z,w,.48,d,'a98d73');
      rect(x,-1.92,z,w,.97,d,'c6a98b');
      rect(x,-.95,z,w,.72,d,'d2bda2');
      rect(x,-.23,z,w,.17,d,'b9a792');
      rect(x,-.06,z,w,.06,d,'ded3ba');
    }
    rect(-5,-2.4,-2.2,10,.42,3.4,'a98d73');
    rect(-5,-1.98,-2.2,10,.28,3.4,'baa98d');
    // Shallow hatching follows the exposed strata.
    for(const [x,w] of [[-8,3],[5,3]])for(let n=0;n<17;n++){
      const px=x+.05+(n*.647)%(w-.2), py=-2.30+((n*.399)%2.03);
      quad([px,py,1.204],[px+.10,py+.03,1.204],[px+.12,py+.04,1.204],[px+.04,py+.031,1.204],'9e8b75',1.04);
    }
    if(!prefab) {
      rect(-5,-1.70,-2.20,10,.32,3.4,'b0aaa0');
      rect(-5,-1.38,-2.20,10,1.43,.29,'c0baaf');
      rect(-5,-1.38,-1.91,.3,1.43,3.11,'b6b1a8');
      rect(4.7,-1.38,-1.91,.3,1.43,3.11,'b6b1a8');
      rect(-4.70,-1.378,-1.91,9.4,.04,3.11,'73a5a0');
      rect(-4.7,-1.36,-1.91,9.4,1.40,.035,'81b8b2');
      rect(-4.704,-1.36,-1.87,.035,1.40,3.07,'81b8b2');
      rect(4.67,-1.36,-1.87,.035,1.40,3.07,'81b8b2');
      for(let i=0;i<4;i++)rect(-4.66+i*.34,-1.34,-1.85,.34,1.06-i*.26,1.63,'8db9af');
      for(const [x,z,w,d] of [[-5.08,-2.31,10.16,.47],[-5.08,-1.84,.45,3.04],[4.63,-1.84,.45,3.04]])rect(x,.035,z,w,.11,d,'e6d7bd');
    }else{
      // Rounded, tapered shell shown above its bed. Open far side = visible interior wall.
      const ring=(w,d,y,r)=>{
        const list=[];
        for(let j=0;j<4;j++){
          const [cx,cz,a]=[[w-r,d-r,0],[-w+r,d-r,90],[-w+r,-d+r,180],[w-r,-d+r,270]][j];
          for(let k=0;k<=7;k++){const angle=(a+90*k/7)*Math.PI/180;list.push([cx+r*Math.cos(angle),y,cz+r*Math.sin(angle)-.52]);}
        }
        return list;
      };
      const lip=ring(4.50,1.65,1.85,.46),inside=ring(4.33,1.48,1.85,.38),base=ring(4.01,1.15,.62,.32);
      const outside=ring(4.08,1.22,.54,.36);
      for(let i=0;i<lip.length;i++) {
        const j=(i+1)%lip.length;
        const shade=.80+.13*(Math.cos(2*Math.PI*i/lip.length)+1)/2;
        quad(outside[i],outside[j],lip[j],lip[i],'377d7c',shade);
        quad(inside[i],inside[j],base[j],base[i],'67aca5',shade);
        quad(lip[i],lip[j],inside[j],inside[i],'aad1be');
        triangle([0,.62,-.52],base[i],base[j],'74b1a9');
        triangle([0,.54,-.52],outside[i],outside[j],'337476');
      }
      for(let x=5.05;x<7.7;x+=.47)rect(x,.012,-.37,.30,.027,.14,'ac783c');
      triangle([5.12,.047,-.63],[4.61,.047,-.30],[5.12,.047,.03],'a87338');
      for(const [x,z] of [[-4.45,-1.55],[4.45,-1.55],[-4.45,.67],[4.45,.67]]) {
        for(let j=0;j<7;j++)rect(x,-1.67+j*.32,z,.025,.19,.025,'a4906f');
      }
    }
    return new Float32Array(mesh);
  }
  function annotate(el,m,s,width,height) {
    const ns='http://www.w3.org/2000/svg',make=type=>document.createElementNS(ns,type);
    const small=width<500,font=small?12:15;
    const fragment=document.createDocumentFragment();
    el.setAttribute('viewBox','0 0 '+width+' '+height);
    for(const item of labels(s.mode)){
      const [x,y,z]=item.at,ax=(1+x*m[0]+y*m[4]+z*m[8]+m[12])*width/2,ay=(1-x*m[1]-y*m[5]-z*m[9]-m[13])*height/2;
      const tw=font*(item.text.length*.57)+14,lx=Math.min(width-tw/2-4,Math.max(tw/2+4,item.pos[0]*width)),ly=item.pos[1]*height;
      const line=make('path'),point=make('circle'),box=make('rect'),text=make('text');
      line.setAttribute('d','M'+ax+' '+ay+' L'+lx+' '+(ly-8));line.setAttribute('stroke','#54716a');line.setAttribute('stroke-width','1');
      point.setAttribute('cx',ax);point.setAttribute('cy',ay);point.setAttribute('r','3');point.setAttribute('fill','#275951');
      box.setAttribute('x',lx-tw/2);box.setAttribute('y',ly-font);box.setAttribute('width',tw);box.setAttribute('height',font+8);box.setAttribute('rx','2');box.setAttribute('fill','#f8f5ed');
      text.setAttribute('x',lx);text.setAttribute('y',ly+1);text.setAttribute('text-anchor','middle');text.setAttribute('fill','#263e3a');text.setAttribute('style','font:500 '+font+'px Arial,sans-serif');text.textContent=item.text;
      fragment.append(line,point,box,text);
    }
    el.replaceChildren(fragment);
  }
  if(typeof document==='undefined'){globalThis.cutawayPoster={geometry,labels,presets};return;}
  window.mountCutaway=(el,supplied={})=>{
    let opts={...supplied},live,disposed=false;
    const show=()=>{const pic=new Image();pic.src=poster(options(opts));pic.alt=description(options(opts));pic.style.cssText='width:100%;height:100%;object-fit:contain';el.replaceChildren(pic);};
    const start=()=>{
      if(disposed)return;
      let base;
      live=window.mountSafaScene(el,opts,{name:'Construction cutaway',presets,options,poster,description,meshKey:s=>s.mode,annotate,
        geometry:s=>geometry(s,base||=(window.safaCourtyardMesh('aqua','limestone')))});
    };
    if(window.mountSafaScene)start();else {show();import('/viewer.js').then(start).catch(()=>{if(!disposed)show();});}
    return {update(next){opts={...opts,...next};if(live)live.update(next);else if(!disposed)show();},reset(){live?.reset();},destroy(){disposed=true;live?.destroy();el.replaceChildren();}};
  };
})();
