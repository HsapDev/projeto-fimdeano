function office(host,select){
 const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.1,130),renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"high-performance"});
 renderer.setPixelRatio(Math.min(1.3,devicePixelRatio,1350/innerWidth));host.append(renderer.domElement);
 const V=T.Vector3,pi=Math.PI,colors=[0xffac40,0x71ffd4,0x77adff],people=[],presents=[],fans=[],materials={},geos={};
 scene.background=new T.Color(0x101538);scene.fog=new T.FogExp2(0x222453,.025);
 const group=(p,x=0,y=0,z=0)=>{let a=new T.Group();p.add(a);a.position.set(x,y,z);return a};
 function mesh(p,geo,c,x,y,z,lit=false){
 let key=c+'-'+lit,mat=materials[key]??=(lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.57}));
 let m=new T.Mesh(geo,mat);p.add(m);m.position.set(x,y,z);return m
 }
 function box(p,c,x,y,z,w,h,d,l){let m=mesh(p,geos.box??=new T.BoxGeometry(),c,x,y,z,l);m.scale.set(w,h,d);return m}
 function ball(p,c,x,y,z,w,h=w,d=w,l){let m=mesh(p,geos.ball??=new T.SphereGeometry(1,24,18),c,x,y,z,l);m.scale.set(w,h,d);return m}
 function tube(p,c,x,y,z,r,h,l){let m=mesh(p,geos.tube??=new T.CylinderGeometry(1,1,1,32),c,x,y,z,l);m.scale.set(r,h,r);return m}
 function hoop(p,c,x,y,z,r,t,l){return mesh(p,new T.TorusGeometry(r,t,8,36),c,x,y,z,l)}
 function light(x,y,z,c,i){let a=new T.PointLight(c,i,14);a.position.set(x,y,z);scene.add(a)}
 scene.add(new T.HemisphereLight(0xfff0fc,0x7465ad,1.65));light(-4,5,3,0xffba76,48);light(5,4,2,0x82caff,39);light(0,6,-2,0xff8225,64);
 const sun=new T.DirectionalLight(0xffe0b0,1.45);sun.position.set(2,5,6);scene.add(sun);
 const dark=0x11172b,brass=0xe59d47,wood=0x80412d;
 // Skyline behind the floor-to-ceiling studio windows
 let rand=()=>{seed=seed*16807%2147483647;return seed/2147483647},seed=48;
 let windows=new T.InstancedMesh(new T.BoxGeometry(.16,.21,.1),new T.MeshBasicMaterial(),4500),count=0;
 for(let j=0;j<3;j++)for(let i=-18;i<=18;i++){
 let x=i*1.7+j*.66,z=-8-j*4,h=rand()*6+j*1.2;
 box(scene,[0x0c1732,0x16224d,0x243976][j],x,h-6,z,1.54,12,1.5);
 for(let y=h-.4;y>-3;y-=.55)for(let k=-1;k<=1;k++)if(rand()>.47&&count<4500){
 windows.setMatrixAt(count,new T.Matrix4().makeTranslation(x+k*.4,y,z+.77));windows.setColorAt(count++,new T.Color([0x678cd8,0xfcba56,0xffe8ac,0x4974bc][Math.floor(rand()*4)]))}
 }
 windows.count=count;scene.add(windows);
 for(let x=-12;x<=12;x+=4)box(scene,dark,x,3,-4,.12,11,.15);
 box(scene,dark,0,.6,-4,26,.16,.22);
 box(scene,0x242135,0,-.12,0,15,.24,10);
 for(let i=-15;i<=15;i++)box(scene,0x362539,i*.45,.01,0,.44,.02,9);
 for(let i=-24;i<=24;i++){
 let x=i*.35,y=5.5-.65*Math.cos(x*1.13);
 ball(scene,i%3?0xffdb73:0xff9753,x,y,-3.5,.082,.108,.082,true);
 let cord=box(scene,dark,x,y+.13,-3.5,.38,.027,.03);cord.rotation.z=.58*Math.sin(x*1.13)
 }
 for(let x of [-5.6,5.6]){
 box(scene,dark,x,1.86,-1,1.5,3.72,1.35);
 for(let j=0;j<9;j++){
 box(scene,0x353a51,x,.29+.39*j,-.31,1.36,.32,.07);
 for(let i=0;i<4;i++)box(scene,i?0x50f1c4:0xff8752,x-.49+i*.19,.29+.39*j,-.265,.1,.047,.03,true)
 }}
 box(scene,wood,0,1.28,.55,10,.21,2.5);box(scene,brass,0,1.29,1.81,10,.035,.02);
 for(let x of [-4.6,4.6])for(let z of [-.46,1.55])box(scene,dark,x,.61,z,.2,1.22,.2);
 function guy(i){
 let x=(i-1)*3.2,p=group(scene,x,0,-.55),head=group(p,0,2.97,0),skin=[0xeaa079,0xc87b4e,0xe49a66][i],hair=[0x42211d,0x181219,0x211621][i],shirt=[0xf8ebd8,0x61703d,0x162e6a][i];
 ball(p,shirt,0,1.85,0,.76,.93,.5);tube(p,skin,0,2.32,0,.24,.4);
 ball(head,skin,0,0,0,.78,.76,.7);
 for(let d of [-1,1]){
 ball(head,skin,d*.76,-.01,0,.135,.19,.12);ball(head,0xd57b61,d*.45,-.15,.538,.13,.067,.046);
 ball(head,white(),d*.282,.035,.636,.128,.164,.068);ball(head,0x1d1420,d*.275,.028,.693,.085,.116,.045);ball(head,0xffffff,d*.285-.03,.076,.733,.023);
 ball(head,hair,d*.286,.246,.61,.155,.037,.045).rotation.z=d*(i===1?.23:-.11);
 if(!i)hoop(head,dark,d*.285,.03,.73,.235,.032);
 }
 if(!i)box(head,dark,0,.05,.74,.1,.04,.045);
 ball(head,skin,0,-.087,.694,.09,.077,.088);
 ball(head,0x571e28,0,-.28,.635,.207,.105,.035);ball(head,0xfff6de,0,-.24,.665,.168,.048,.017);
 ball(head,hair,0,.51,-.08,.81,.45,.74);
 for(let j=0;j<20;j++){
 let a=j*pi/10,r=i===1?.217:.155;
 ball(head,hair,.66*Math.cos(a),.47+.15*Math.sin(a)+.055*Math.cos(j*3),.57*Math.sin(a),r,r*(i===1?1.2:.96),r)
 }
 for(let j=0;j<7;j++)ball(head,hair,(j-3)*.16,.65+.16*Math.sin(j*.7),.44,.21,i===1?.29:.17,.21);
 let arms=[];
 for(let d of [-1,1]){
 let arm=group(p,.62*d,2.12,0);arms.push(arm);
 ball(arm,shirt,0,-.19,0,.258,.4,.25);
 ball(arm,skin,0,-.53,.09,.205,.375,.2);
 ball(arm,skin,0,-.77,.39,.19,.19,.4);
 ball(arm,skin,0,-.73,.76,.22,.19,.21);
 if(i===2)box(p,0x4aa7ff,d*.14,2.02,.46,.052,.71,.04).rotation.z=-d*.36
 }
 if(i===2)box(p,white(),0,1.77,.55,.31,.37,.03);
 if(!i)for(let j=0;j<3;j++)ball(p,brass,0,2.15-.22*j,.49,.037);
 people.push({head,arms});
 let monitor=group(scene,x+.82,1.4,.49);monitor.rotation.y=-.3;
 box(monitor,dark,0,.24,0,.1,.5,.12);box(monitor,dark,0,.59,0,1.23,.77,.1);
 box(monitor,0x0c1732,0,.59,.057,1.13,.67,.012,true);
 for(let j=0;j<8;j++){let w=.25+rand()*.62;box(monitor,[0x46e3c2,0xc18bff,0xffc979][j%3],-.48+w/2,.84-j*.07,.07,w,.023,.015,true)}
 box(scene,dark,x-.25,1.43,.4,1.25,.085,.47);
 for(let j=0;j<4;j++)box(scene,colors[i],x-.25,1.48,.23+j*.1,1.13,.02,.035,true);
 let gift=group(scene,x,1.44,1.34);presents.push(gift);
 const gold=0xffc253;
 if(!i){tube(gift,white(),0,.29,0,.276,.53);tube(gift,0x542519,0,.558,0,.24,.01);hoop(gift,white(),.3,.29,0,.157,.045);ball(gift,0xff753f,0,.29,.254,.103,.103,.03)}
 if(i===1){ball(gift,gold,0,.257,0,.3,.26,.26);for(let d of [-1,1])mesh(gift,new T.ConeGeometry(.22,.36,7),gold,d*.38,.26,0).rotation.z=d*pi/2}
 if(i===2){tube(gift,0x699fcd,0,.39,0,.215,.72);ball(gift,0x699fcd,0,.73,0,.21,.14,.21);tube(gift,dark,0,.88,0,.138,.155);tube(gift,gold,0,.77,0,.17,.049)}
 hoop(gift,colors[i],0,0,0,.52,.021,true).rotation.x=pi/2;
 }
 function white(){return 0xfff9ed}
 for(let i=0;i<3;i++)guy(i);
 let angle=0,tilt=.21,dist=10,target=new V(0,1.45,0),look=target.clone(),drag,focus=-1;
 function size(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
 size();addEventListener('resize',size);
 const el=renderer.domElement;el.style.cursor='grab';
 el.onpointerdown=e=>{drag=[e.clientX,e.clientY,angle,tilt];el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(!drag||!api.free)return;angle=Math.max(-1.25,Math.min(1.25,drag[2]+(drag[0]-e.clientX)*.006));tilt=Math.max(.03,Math.min(.8,drag[3]+(e.clientY-drag[1])*.005))};
 el.onpointerup=e=>{
 if(drag&&api.free&&Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY)<8){
 let ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
 let hit=ray.intersectObjects(presents,true)[0];if(hit)select(presents.indexOf(hit.object.parent))}
 drag=null};
 el.onpointercancel=()=>drag=null;
 el.onwheel=e=>{if(api.free)dist=Math.min(24,Math.max(4,dist+e.deltaY*.007))};
 const sets=createSets({T,host,people,presents,group,mesh,box,ball,tube,hoop,renderer,camera});
 let api={sets,free:false,active:true,aim(i=-1){
 focus=i;angle=0;tilt=i<0?.23:.16;dist=i<0?Math.max(9.4,13/camera.aspect):Math.max(api.free?6.6:5.75,4.2/camera.aspect);target.set(i<0?0:(i-1)*3.2,i<0?1.3:api.free?1.65:2.03,0)
 }};
 api.aim();camera.position.set(0,4,dist);
 function frame(ms){
 requestAnimationFrame(frame);if(!api.active||document.querySelector('dialog').open||document.hidden)return;
 if(sets.frame(ms))return;
 let t=ms*.001;
 people.forEach(({head,arms},i)=>{
 head.rotation.y=.18*Math.sin(t*1.5+i);head.rotation.z=.07*Math.sin(t*3+i);
 head.position.y=2.98+.053*Math.cos(3*t+i);
 arms.forEach((a,j)=>{a.rotation.z=(j?1:-1)*(.27+(i===1?.45+.43*Math.sin(t*3):.1));a.rotation.x=-.23+.18*Math.cos(t*8+j*3+i);if(!api.free&&focus===i){a.rotation.z=(j?1:-1)*(1.8+.48*Math.cos(t*5+j));a.rotation.x=-.42}});
 presents[i].position.y=1.48+.043*Math.sin(t*2+i);presents[i].rotation.y=.3*Math.sin(t*2+i)
 });
 look.lerp(target,.18);if(look.distanceTo(target)<.012)look.copy(target);let a=angle+(api.free?0:Math.sin(t*.65)*.14);
 let dest=new V(target.x+Math.sin(a)*dist*Math.cos(tilt),target.y+dist*Math.sin(tilt),Math.cos(a)*dist*Math.cos(tilt));camera.position.lerp(dest,.18);if(camera.position.distanceTo(dest)<.012)camera.position.copy(dest);
 camera.lookAt(look);renderer.render(scene,camera);
 if(api.free)presents.forEach((p,i)=>{let b=document.querySelector('#labels').children[i];if(!b)return;let pt=p.position.clone();pt.y=1.19;pt.project(camera);b.style.left=Math.round((pt.x+1)*innerWidth/2)+'px';b.style.top=Math.round((1-pt.y)*innerHeight/2)+'px';b.hidden=pt.z>1||Math.abs(pt.x)>.97||pt.y<-.42})
 }requestAnimationFrame(frame);return api
}

