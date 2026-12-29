const $=s=>document.querySelector(s),v=$('video'),body=document.body,d=$('dialog'),audit=$('#audit'),seek=$('#seek');
const chapters=[[0,'Abertura'],[5,'A contratação'],[32,'Desenvolvimento any%'],[41,'Henrique e as IAs'],[59,'Férias do chefe'],[77,'Daniel Amodeus'],[86,'APMON V2'],[104,'O delírio de Cauã'],[140,'A última auditoria'],[166,'Valeu, 2026'],[189,'Pós-créditos']];
let timer,resume=false,cc=true,passed=false;
function clock(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function reveal(){
 clearTimeout(timer);body.classList.remove('quiet');
 if(!v.paused&&!d.open)timer=setTimeout(()=>{if(!v.paused)body.classList.add('quiet')},2300)
}
function play(){
 body.classList.add('playing');
 v.play().catch(e=>{if(e.name!=='AbortError'){$('#sub').textContent='Abra o arquivo APMON.mp4 na pasta do site.';v.controls=true}})
}
function jump(t){
 t=Math.max(0,Math.min(198,t));v.currentTime=t;
 passed=t>=151;audit.hidden=true;reveal()
}
function toggle(){
 if(!audit.hidden){audit.click();return}
 if(v.ended)jump(0);
 if(v.paused)play();else v.pause()
}
function render(){
 let t=v.currentTime;
 seek.value=t;$('#time').textContent=clock(t);
 if(t<149)passed=false;
 if($('#interactive').checked&&!passed&&t>=150&&t<151.5&&!v.seeking){
  passed=true;v.pause();audit.hidden=false;audit.focus()
 }
 const order=[0,1,2,3,17,4,5,6,7,8,9,18,10,11,12,13,14,15,16];
 const n=Math.floor((t-5-(t>=157?8:0))/9);
 let line=cc&&t>=5&&(t<149||t>=157&&t<184)?falas[order[n]]:'';
 if(cc&&t>=68&&t<77)line=t<73.2?falas[6].split('“')[0]:t<76?'E agora, em setembro, vai entrar o grosso.':'Vai entrar o grosso.';
 let sub=$('#sub');if(sub.textContent!==line){sub.replaceChildren();if(line){let s=document.createElement('span');s.textContent=line;sub.append(s)}}
}
function controls(){
 let b=$('#toggle');b.textContent=v.ended?'↻':v.paused?'▶':'Ⅱ';
 b.title=b.ariaLabel=v.ended?'Rever filme':v.paused?'Continuar':'Pausar';reveal()
}
v.onplay=v.onpause=v.onended=controls;v.ontimeupdate=v.onseeked=render;
v.onclick=$('#toggle').onclick=toggle;
$('#start').onclick=()=>{jump(0);play()};
audit.onclick=()=>{jump(151);play()};
$('.brand').onclick=()=>{v.pause();jump(0);body.classList.remove('playing');$('#start').focus()};
$('#cc').onclick=()=>{cc=!cc;$('#cc').setAttribute('aria-pressed',cc);render()};
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
seek.oninput=()=>jump(+seek.value);
$('#volume').oninput=e=>{v.volume=+e.target.value;v.muted=false};
$('#mute').onclick=()=>{if(!v.volume)v.volume=.85;else v.muted=!v.muted};
v.onvolumechange=()=>{
 let off=v.muted||!v.volume;$('#volume').value=off?0:v.volume;
 $('#waves').setAttribute('d',off?'m16 10 5 5m0-5-5 5':'M16 8q4 4 0 8m3-11q7 7 0 14');$('#mute').ariaLabel=off?'Ativar som':'Desligar som'
};
$('#skip').onclick=()=>{jump(chapters.find(([s])=>s>v.currentTime+.2)?.[0]??0);play()};
for(let [s,name] of chapters){
 let b=document.createElement('button');b.innerHTML='<small>'+clock(s)+'</small>'+name;
 b.onclick=()=>{resume=false;d.close();jump(s);play()};$('nav').append(b)
}
$('#menu').onclick=()=>{
 resume=!v.paused;v.pause();
 let ch=chapters.findLastIndex(([s])=>s<=v.currentTime);
 [...$('nav').children].forEach((b,i)=>b.classList.toggle('here',i===ch));d.showModal()
};
$('#close').onclick=()=>d.close();d.onclose=()=>{if(resume)play()};
for(let name of ['pointermove','pointerdown','focusin'])addEventListener(name,reveal);
addEventListener('keydown',e=>{
 if(d.open||e.target.type==='checkbox')return;
 reveal();
 if(e.key===' '){e.preventDefault();toggle()}
 if(!body.classList.contains('playing')||e.target.type==='range')return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')jump(v.currentTime+(e.key==='ArrowLeft'?-10:10));
 if(e.key==='f')$('#full').click();
 if(e.key==='m')$('#mute').click();
 if(e.key==='c')$('#cc').click()
});
