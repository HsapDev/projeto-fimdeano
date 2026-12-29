const lugares=['Sala de reunião','Fábrica de bombons','Biblioteca do scraping','Arena das IAs','Corredor dos 15 minutos','Estação da saudade','Academia do grosso','Templo de Amodeus','Cobertura das antenas','Fibra submarina','Pesadelo do gravador','Sala dos servidores','Laboratório de comerciais','Dimensão dos 15 minutos','O inferno do APMON'];
const fundos=[0,12,1,2,3,4,5,6,7,10,8,13,14,11,9];
const fundo=i=>'assets/set'+fundos[i]+'.webp';

function createSets({T,host,people,presents,group,mesh,box,ball,tube,hoop,renderer,camera}){
 const pi=Math.PI,V=T.Vector3,sin=Math.sin,cos=Math.cos,dark=0x101631,gold=0xffbe3a,cyan=0x41ecff;
 const world=new T.Scene(),cache=[],back=document.createElement('div');back.className='backdrop';host.prepend(back);
 const sun=new T.DirectionalLight(0xffebcb,2.05);sun.position.set(4,6,5);
 const rim=new T.DirectionalLight(0xffa64e,4.6);rim.position.set(-4,3,-4);
 world.add(sun,rim,new T.HemisphereLight(0xfff6fe,0xa9a8d6,1.64));
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128;
 const ctx=glowCanvas.getContext('2d'),rad=ctx.createRadialGradient(64,64,0,64,64,64);
 rad.addColorStop(0,'white');rad.addColorStop(.35,'#ffffff88');rad.addColorStop(1,'#ffffff00');ctx.fillStyle=rad;ctx.fillRect(0,0,128,128);
 const map=new T.CanvasTexture(glowCanvas);
 function aura(p,color,x,y,z,w){
 let a=new T.Sprite(new T.SpriteMaterial({map,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));a.position.set(x,y,z);a.scale.set(w,w,1);p.add(a);return a
 }
 function sign(p,text,x,y,z,w,color='#fbd36c'){
 let c=document.createElement('canvas');c.width=768;c.height=192;
 let g=c.getContext('2d');g.fillStyle='#071326ed';g.strokeStyle=color;g.lineWidth=7;g.beginPath();g.roundRect(5,5,758,182,38);g.fill();g.stroke();
 g.font='bold 82px Text,Arial';g.textAlign='center';g.fillStyle=color;g.fillText(text,384,124,690);
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 let a=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:tex,transparent:true}));a.position.set(x,y,z);p.add(a);return a
 }
 function make(i){
 const root=group(world),steps=[],step=f=>steps.push(f),sides=[-1,1];
 function actor(id,x,z=0,scale=1){
 let original=people[id],src=original.head.parent,p=src.clone(),head=p.children[src.children.indexOf(original.head)],arms=original.arms.map(a=>p.children[src.children.indexOf(a)]);
 ball(head,[0x42211d,0x181219,0x211621][id],0,.19,-.32,.79,.72,.49);
 if(i===5||i===10){
 const mouth=head.children.find(o=>o.material?.color?.getHex()===0x571e28);
 if(mouth){mouth.scale.set(.134,.143,.064);mouth.position.y=-.29}
 }
 root.add(p);p.position.set(x,0,z);p.scale.setScalar(scale);
 const sh=new T.Mesh(new T.PlaneGeometry(3*scale,1.6*scale),new T.MeshBasicMaterial({map,color:0x120821,transparent:true,opacity:.85,depthWrite:false}));
 root.add(sh);sh.rotation.x=-pi/2;sh.position.set(x,0,z);
 const legs=sides.map(d=>{let leg=group(p,d*.32,1.27,0);tube(leg,0x263351,0,-.53,0,.245,1.07);ball(leg,0x151929,0,-1.04,.11,.3,.205,.43);ball(leg,0xebe3df,0,-1.16,.11,.31,.085,.44);return leg});
 step(t=>{
 sh.position.x=p.position.x;sh.position.z=p.position.z;
 head.rotation.y=.15*sin(2*t+id);head.rotation.z=.046*sin(3*t+id);head.position.y=2.98+.04*sin(t*3+id);
 arms.forEach((a,j)=>{a.rotation.z=sides[j]*(.32+.08*sin(3*t+j));a.rotation.x=-.15});p.rotation.y=-x*.085;
 });
 return {p,head,arms,legs,sh}
 }
 function disc(x,y,z,color,r){let o=hoop(root,color,x,y,z,r,.027,true);o.rotation.x=pi/2;return o}
 function shower(color,rain=false){
 let a=new Float32Array(3*260);for(let k=0;k<a.length;k+=3){a[k]=Math.random()*16-8;a[k+1]=Math.random()*9-2;a[k+2]=Math.random()*8-5}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(a,3));
 let obj=new T.Points(geo,new T.PointsMaterial({color,size:rain?.036:.05,transparent:true,opacity:.86}));root.add(obj);
 let base=a.slice();step(t=>{for(let k=0;k<a.length;k+=3){a[k+1]=((base[k+1]+500+(rain?-6:1.1)*t)%9+9)%9-2;a[k]=base[k]+.23*sin(k+t)}geo.attributes.position.needsUpdate=true})
 }
 if(i===0){
 for(let j=0;j<3;j++){let {arms}=actor(j,(j-1)*2.65);step(t=>{arms[1].rotation.z=2.45+.31*sin(t*5+j)})}
 box(root,0x8c4526,0,1.32,1.28,8.7,.2,1.6);box(root,0xbb7040,0,1.45,1.28,8.8,.08,1.65);
 for(let d of sides)box(root,dark,3.8*d,.62,1.5,.18,1.25,.18);
 presents.forEach((o,j)=>{let m=o.clone();root.add(m);m.position.set((j-1)*2.6,1.5,1.3);m.children.at(-1).visible=false})
 }else if(i===1){
 tube(root,0x5e2433,0,.76,0,2.4,1.5);tube(root,gold,0,1.54,0,2.48,.14);
 let carousel=group(root,0,1.62,0);
 presents.forEach((m,j)=>{let p=m.clone(),a=j*2*pi/3;carousel.add(p);p.position.set(1.51*sin(a),0,1.51*cos(a));p.scale.setScalar(2.26);p.children.at(-1).visible=false;step(t=>p.rotation.y=2*pi*t/9.4)});
 step(t=>carousel.rotation.y=-2*pi*t/9.4);shower(gold);
 }else if(i===2){
 const {arms}=actor(0,0);box(root,dark,0,1.65,.95,2.1,.08,.59);
 for(let j=0;j<8;j++){
 let f=group(root);box(f,0x122443,0,0,0,1.89,1.14,.06);box(f,0x967bff,0,.5,.04,1.88,.12,.02,true);
 for(let k=0;k<5;k++)box(f,[cyan,0xe295fb,0x5c7bff][k%3],-.22,-.38+k*.16,.043,.53+.59*Math.abs(sin(j+k)),.045,.012,true);
 step(t=>{let a=j*pi/4+t*.76;f.position.set(3.45*cos(a),2.55+sin(a*2+t*.7),-1.4+1.4*sin(a));f.rotation.y=-.45*cos(a)})
 }
 step(t=>arms.forEach((a,j)=>a.rotation.x=-.58+.19*sin(t*19+j*pi)));shower(cyan)
 }else if(i===3){
 const {arms,head}=actor(1,0);
 sides.forEach((d,j)=>{
 let c=j?0x34ffae:0x5abaff,h=group(root,d*2.36,2.63,0);
 aura(h,c,0,0,0,3.25);ball(h,c,0,0,0,.29,.29,.29,true);
 for(let l=0;l<3;l++){let ring=hoop(h,c,0,0,0,.65+l*.11,.03,true);step(t=>{ring.rotation.set(t+l,t*d+l*2,t*.5)})}
 sign(h,j?'ChatGPT':'Gemini',0,-1.13,0,1.88,j?'#73ffd2':'#92ccff');
 step(t=>{h.position.y=2.74+.22*sin(t*2+d);arms[j].rotation.z=d*(1.53+.28*sin(t*2+d));head.rotation.y=.57*sin(t*2)})
 });disc(0,.1,0,cyan,2.3)
 }else if(i===4){
 let {p,arms,legs}=actor(1,0);
 for(let j=0;j<7;j++){let roll=group(root);tube(roll,0xfff7da,0,0,0,.22,.36).rotation.z=pi/2;tube(roll,0x795130,0,0,0,.088,.38).rotation.z=pi/2;step(t=>{roll.position.set((j%2?1:-1)*(1.6+j*.36),.6+Math.abs(sin(t*3+j))*2.5,(j*2+t*4)%9-6);roll.rotation.set(t*5,j,t)})}
 step(t=>{p.position.y=.19*Math.abs(sin(t*9));p.position.x=.34*sin(t*2);p.rotation.y=pi+.3*sin(t*2);p.position.z=.8-Math.min(7,t*.95);
 legs.forEach((l,j)=>{l.rotation.x=.98*sin(t*9+j*pi);arms[j].rotation.x=-l.rotation.x})})
 }else if(i===5){
 let {p,head,arms}=actor(0,.65);let bag=group(root,-1.1,.65,.2);box(bag,0x993b24,0,0,0,1.2,1.17,.69);
 for(let d of sides)box(bag,0xe59a47,d*.37,0,.36,.09,1.18,.04);hoop(bag,gold,0,.58,0,.21,.05);
 for(let j=0;j<16;j++){let tear=ball(root,0x7adfff,0,0,0,.05,.12,.05,true);step(t=>{let q=(t*1.7+j/16)%1;tear.position.set(.65+(j%2?1:-1)*(.31+q*.67),2.86-q*q*2.8,.77+q*.44)})}
 step(t=>{p.rotation.z=.03*sin(t*17);head.rotation.x=.13;arms[1].rotation.z=2.47+.24*sin(t*5)});shower(0x88c4f0,true)
 }else if(i===6){
 for(let j=0;j<2;j++){
 let {arms,p}=actor(j+1,(j-.5)*3.68);for(let [k,a] of arms.entries()){
 let weight=group(a,0,-.73,.83);tube(weight,0xb7bdd1,0,0,0,.072,.95).rotation.z=pi/2;
 for(let d of sides){tube(weight,dark,d*.37,0,0,.31,.19).rotation.z=pi/2;tube(weight,0xff5b27,d*.48,0,0,.21,.05).rotation.z=pi/2}
 step(t=>{a.rotation.z=sides[k]*(1.29+.98*sin(3*t+j));a.scale.x=1.23+Math.min(.51,t*.1);weight.rotation.z=-a.rotation.z;p.position.y=.09*sin(t*6)})
 }}
 }else if(i===7){
 let {p,head,arms}=actor(0,0);let halo=hoop(head,gold,0,1.16,0,.75,.06,true);halo.rotation.x=1.28;
 aura(p,gold,0,2,-.65,6);for(let j=0;j<3;j++){let r=disc(0,.08,0,gold,1+j*.47);step(t=>r.rotation.y=.18*sin(t+j))}
 step(t=>{p.position.y=.37+.22*sin(t*2);arms.forEach((a,j)=>a.rotation.z=sides[j]*1.84)});shower(0xffeb66)
 }else if(i===8){
 let {arms}=actor(2,-1.35),dish=group(root,1.65,2.34,0);tube(root,dark,1.65,1,0,.11,2);
 ball(dish,0xb9c4d5,0,0,0,1.22,1.22,.24);tube(dish,dark,0,0,.44,.06,.9).rotation.x=pi/2;ball(dish,0xff5544,0,0,.94,.16);
 for(let j=0;j<3;j++){let q=hoop(dish,cyan,0,0,0,1,.023,true);step(t=>{let a=(t*.7+j/3)%1;q.position.z=1+a*1.55;q.scale.setScalar(.24+a*.74)})}
 step(t=>{dish.rotation.set(-.51,.8*sin(t),0);arms[1].rotation.z=1.44+.36*sin(t*3)})
 }else if(i===9){
 let {p,arms}=actor(2,0);hoop(p,cyan,0,2.97,.12,1.04,.047,true);
 for(let j=0;j<11;j++){
 let cube=group(root);box(cube,0x0676aa,0,0,0,.62,.62,.62);box(cube,cyan,0,0,.32,.42,.064,.02,true);
 step(t=>{let x=(j*1.34+t*2.8)%15-7.5;cube.position.set(x,1+sin(x*1.14)*.5,1.21);cube.rotation.set(t+j,t*.5,0)})
 }step(t=>{p.position.y=.38+.21*sin(t*2);arms[0].rotation.z=-1.47;arms[1].rotation.z=1.47});shower(cyan)
 }else if(i===10){
 let {p,arms,head}=actor(2,-.94);let tv=group(root,1.28,2.45,.32);
 box(tv,0x342234,0,0,0,1.98,1.54,.86);box(tv,0x120d19,0,0,.44,1.73,1.23,.06);
 for(let d of sides){ball(tv,0xff3438,d*.39,.16,.5,.21,.094,.05,true).rotation.z=d*.34;tube(tv,0x888895,d*.23,1,0,.03,.84).rotation.z=-d*.5}
 for(let j=0;j<9;j++){let b=box(tv,0xff7549,(j-4)*.12,-.31,.5,.076,.12,.05,true);step(t=>b.scale.y=.05+.24*Math.abs(sin(t*15+j)))}
 aura(tv,0xff3022,0,0,-.54,4);step(t=>{tv.rotation.y=-.53;tv.rotation.z=.17*sin(t*8);tv.position.y=2.54+.36*sin(t*3);head.rotation.y=.79;p.rotation.z=.05*sin(17*t);arms[0].rotation.z=-2.8;arms[1].rotation.z=2.8})
 }else if(i===11){
 let {arms}=actor(2,-1.58);let cone=group(root,1.58,.35,0);
 box(cone,0xff6b08,0,0,0,2.1,.2,2.1);
 for(let j=0;j<5;j++)mesh(cone,new T.CylinderGeometry(.86-(j+1)*.157,.86-j*.157,.47,32),j%2?0xfff5ec:0xff6200,0,.33+j*.47,0);
 step(t=>{let q=Math.min(1,Math.max(0,(t%9.4-4.2)*1.6));cone.rotation.z=-1.42*q;cone.position.x=1.55+q*3;arms[1].rotation.z=1.3+q*.76});
 }else if(i===12){
 let {arms}=actor(0,-1.42),glass=group(root,1.04,2.73,1);
 hoop(glass,gold,0,0,0,.84,.08);box(glass,dark,0,-1.3,0,.18,1,.18);
 let candy=presents[1].clone();candy.children.at(-1).visible=false;candy.scale.setScalar(2.1);root.add(candy);candy.position.set(1.33,1.92,.01);
 step(t=>{glass.position.x=1.32+.58*sin(2*t);glass.rotation.z=.46;arms[1].rotation.z=1.3;candy.rotation.y=t});
 }else if(i===13){
 let {p,arms}=actor(1,0);
 for(let j=0;j<12;j++){let a=j*pi/6;box(root,gold,2.48*sin(a),2.21+2.48*cos(a),-.8,.105,.36,.1,true).rotation.z=-a}
 hoop(root,gold,0,2.21,-.82,2.76,.07,true);let hand=group(root,0,2.21,-.78);box(hand,0xff633c,0,1.13,0,.1,2.26,.09,true);
 step(t=>{hand.rotation.z=-t*1.6;p.rotation.y=.29*sin(t*4);arms[0].rotation.z=-1.4;arms[1].rotation.z=1.4});shower(gold)
 }else{
 for(let j=0;j<3;j++){
 let x=(j-1)*2.65,{p,arms}=actor(j,x,j===1?.9:0,.82),c=[gold,0xcf76ff,cyan][j];
 tube(p,c,0,3.27,0,.818,.135,true);
 let cape=mesh(p,new T.CylinderGeometry(.56,.89,1.95,24),c,0,1.34,-.56);cape.scale.z=.21;cape.rotation.x=.24;
 step(t=>cape.rotation.z=.12*sin(t*6+j));aura(p,c,0,2,-.45,4);disc(x,.08,p.position.z,c,1);
 let beam=group(root,x,2.04,p.position.z);let end=new V(0,3.8,-5);beam.lookAt(end);let len=beam.position.distanceTo(end);let b=tube(beam,c,0,0,len/2,.092,len,true);b.rotation.x=pi/2;
 step(t=>{arms.forEach((a,k)=>a.rotation.z=sides[k]*2.04);p.rotation.y=pi+x*.13;p.position.y=.08*sin(t*6+j);beam.scale.x=beam.scale.y=.66+.43*sin(12*t+j);beam.visible=t%8>1.8})
 }shower(0xff8c43)
 }
 return {root,steps}
 }
 let active=-1,start=0,elapsed=0,paused=false,orbit=0,zoom=1,drag=null,pitch=0;
 const el=renderer.domElement;
 el.addEventListener('pointerdown',e=>{if(active>=0)drag=[e.clientX,e.clientY,orbit,pitch]});
 el.addEventListener('pointermove',e=>{if(drag){orbit=Math.max(-.65,Math.min(.65,drag[2]+(drag[0]-e.clientX)*.004));pitch=Math.max(-1,Math.min(2,drag[3]+(e.clientY-drag[1])*.009))}});
 for(let e of ['pointerup','pointercancel'])el.addEventListener(e,()=>drag=null);
 el.addEventListener('wheel',e=>{if(active>=0)zoom=Math.max(.72,Math.min(1.42,zoom+e.deltaY*.0007))});
 return {
 show(i){
 if(active>=0)cache[active].root.visible=false;
 active=i;back.hidden=i<0;drag=null;if(i<0)return;
 back.style.backgroundImage='url("'+fundo(i)+'")';
 (cache[i]??=make(i)).root.visible=true;
 start=performance.now();elapsed=0;paused=false;orbit=pitch=0;zoom=1;
 rim.color.set([gold,gold,0xc889ff,cyan,0xffce6b,0x68b7ff,0xff5021,gold,0xff86bb,cyan,0xff2a39,cyan,gold,gold,0xff5634][i]);
 host.animate([{opacity:.22},{opacity:1}],{duration:460});
 if(i<14){let next=new Image();next.src=fundo(i+1)}
 },
 pause(v){if(v===paused)return;if(!v)start=performance.now()-elapsed;paused=v},
 frame(ms){
 if(active<0)return false;
 if(!paused)elapsed=Math.max(0,ms-start);
 const t=elapsed*.001,i=active;
 cache[i].steps.forEach(f=>f(t));
 let a=orbit+.105*sin(t*.6+i*2),radius=zoom*Math.max(9.48+1.4*Math.exp(-t*.45)+.26*sin(t*.8),[0,6,14].includes(i)?11.9/camera.aspect:8.1/camera.aspect);
 back.style.backgroundPosition=(50+orbit*50)+'% center';
 camera.position.set(sin(a)*radius,2.86+pitch+.24*sin(t*.64),cos(a)*radius);
 camera.lookAt(0,i===14?1.68:1.38,0);
 renderer.render(world,camera);return true
 }
 }
}
