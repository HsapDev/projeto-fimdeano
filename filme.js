const $=s=>document.querySelector(s), story=$('#story'), still=$('#still'), dialog=$('#chapters');
const sections=['Abertura','A contratação','Desenvolvimento any%','Férias do chefe','Daniel Amodeus','APMON V2','A última auditoria','Valeu, 2026'];
// capítulo, imagem, fala, cartela, título, detalhe
const scenes=[
[0,0,-1],
[1,1,0,'Arquivo da Propaganda  /  2026','O primeiro<br><b>dia.</b>','Três contratações. Nenhum aviso.'],
[1,1,1,'Inventário inicial','O kit de<br><b>sobrevivência.</b>','01 Caneca &nbsp; / &nbsp; 01 Bombom &nbsp; / &nbsp; 01 Garrafa'],
[1,11,2,'Novos funcionários','Daniel.<br>Henrique.<br><b>Cauã.</b>','Sr. Coragem'],
[2,6,3,'Speedrun  /  Desenvolvimento any%','Só mais<br><b>um site.</b>','Scraping desbloqueado • +500 XP'],
[2,6,4,'Henrique  /  Recorde pessoal','00:14:57','Sanidade mental −87%'],
[3,4,5,'Setembro  /  Dia 01 sem o chefe','Ele vai<br><b>voltar?</b>','Previsão de retorno • depois das férias'],
[3,2,6,'Setembro  /  Treino diário','Todo dia<br><b>o grosso.</b>','Henrique & Cauã • Série 01 de 30'],
[4,5,7,'Outubro  /  A ascensão','Daniel<br><b>Amodeus.</b>','Cybersec Master • QA Supremo'],
[5,2,8,'APMON V2  /  O projeto mais satânico já feito','É só ver<br><b>TV.</b>','Estimativa inicial • dois palitos'],
[5,9,9,'Missão 01  /  Captura','1,5 GB<br><b>por bloco.</b>','Sintonizando canal…'],
[5,9,10,'Dezembro  /  Sinal perdido','Fecha<br>o <b>VLC.</b>','Porta UDP ocupada • gravador sem sinal'],
[5,9,11,'Missão 02  /  Análise','Cadê a<br><b>mosca?</b>','Logo da emissora ausente • possível intervalo'],
[5,6,12,'Duração de cada bloco de gravação','00:15:<b>00</b>','Henrique • sincronização perfeita'],
[6,3,13,'Batalha final  /  Três contra um','A última<br><b>auditoria.</b>','Daniel • Ninja dos testes'],
[6,9,-1],
[6,7,14,'APMON V2  /  Anúncio detectado','Funcionou,<br><b>porra!</b>','Corte aprovado • pronto para salvar'],
[7,10,15,'31 de dezembro  /  De volta àquela sala','A mesma<br><b>mesa.</b>','Uma caneca. Um papel de bombom. Uma garrafa.'],
[7,7,16,'Daniel  /  Henrique  /  Cauã','Obrigado,<br><b>2026.</b>','Que venha 2027.'],
[7,6,-1,'Mensagem do chefe  /  08:01','Bom dia, pessoal.<br>Estava pensando aqui em umas melhorias para o APMON V3…']
];
scenes.push(
 [2,12,17,'Speedrun   /   Henrique','Mestre dos<br><b>prompts.</b>','Gemini • dominado'],
 [5,13,18,'Alerta   /   Gravador parado','Cauã em<br><b>delírio.</b>','Capitão API • sem sinal']
);
const order=[0,1,2,3,4,20,5,6,7,8,9,10,21,11,12,13,14,15,16,17,18,19];
const dublagem=criarDublagem();
const trilha=criarTrilha(dublagem.audio);
const faixas=[0,0,0,0,1,1,0,2,2,1,1,1,1,0,2,2,2,0,0,0,1,1];
const effects=[0,1,2,3].map(i=>new Audio("assets/e"+i+".mp3"));let effect;
let pos=0,on=false,paused=false,captions=true,timer,anim,done=false,auditing=false,vol=.85,elapsed=0,previous=0,ctx;
const num=n=>String(n).padStart(2,'0');
function ping(hz=350,d=.14){
 if(!on||paused)return;
 ctx??=new AudioContext();ctx.resume();let osc=ctx.createOscillator(),g=ctx.createGain();osc.connect(g);g.connect(ctx.destination);osc.frequency.value=hz;g.gain.value=.08*vol;g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+d);osc.start();osc.stop(ctx.currentTime+d)
}
function levels(){
 dublagem.audio.volume=vol;trilha.nivel(vol);
 effects.forEach(a=>a.volume=on?vol*(a===effects[2]?.27:.8):0);
 $('#sound span').textContent=on?'Som ligado':'Som desligado';$('#sound').ariaLabel=on?'Desligar som':'Ativar som';$('#waves').setAttribute('d',on?'M16 8q4 4 0 8m3-11q7 7 0 14':'m16 10 5 5m0-5-5 5');
 $('#volume').hidden=!on
}
function playEffect(){
 if(!effect)return;
 if(paused||!on)effect.pause();
 else if(!effect.ended)effect.play().catch(e=>{
   if(e.name!=='AbortError')console.warn('Efeito sonoro indisponível',e)
 })
}
function playAudio(){
 levels();
 const v=scenes[pos][2];
 if(paused||!on)dublagem.pausar();
 else if(v>=0){
   if(!iniciou){
     dublagem.tocar('v'+v);
     iniciou=true
   }else dublagem.continuar()
 }
 if(paused||!on)trilha.pausar();else trilha.tocar(faixas[pos]);
 playEffect()
}
let iniciou=false;
function audioFor(){
 dublagem.parar();
 iniciou=false;
 effect?.pause();
 effect=effects[({21:1,11:1,16:2,19:3})[pos]];
 if(effect)effect.currentTime=0;
 const next=order[order.indexOf(pos)+1];
 if(next!==undefined)dublagem.preparar(scenes[next][2])
}
function pause(value){
 paused=value;$('#play').textContent=paused?'▶':'Ⅱ';$('#play').title=$('#play').ariaLabel=paused?'Continuar':'Pausar';
 anim?.paused(paused);playAudio()
}
function sub(){
 let v=scenes[pos][2];$('#sub').innerHTML=captions&&v>=0?'<span>'+falas[v]+'</span>':'';
}
function chapterButtons(){
 sections.forEach((name,i)=>{
 let start=scenes.findIndex(s=>s[0]===i);
 for(let target of ['nav','#rail']){
 let b=document.createElement('button');b.title=b.ariaLabel=name;
 if(target==='nav')b.innerHTML='<small>'+num(i+1)+'</small>'+name;
 b.onclick=()=>{if(dialog.open)dialog.close();go(start)};$(target).append(b)
 }
 })
}
function cover(){
 return '<div class="label">Retrospectiva 2026</div><h1>APMON</h1><em>A Última Auditoria</em><div class="meta">Comédia <i></i> 8 capítulos <i></i> 5 min</div><button class="primary" id="start"><svg viewBox="0 0 16 18"><path d="M1 1v16l14-8z"/></svg>Iniciar experiência</button>'
}
function panel(){
 return '<div class="label">APMON V2 <span>Auditoria • 01</span></div><div class="preview"><strong></strong></div><div class="timeline"><i></i></div><p id="status">Bloco de 15 min · Aguardando análise</p><button class="primary" id="audit">✦ &nbsp; Auditoria de IA</button>'
}
function audit(){
 if(auditing||paused)return;auditing=true;elapsed=0;previous=performance.now();$('#audit').disabled=true;$('#audit').textContent='Analisando…';ping();
}
function tick(){
 const now=performance.now();if(!paused)elapsed+=now-previous;previous=now;if(paused)return;
 const t=elapsed/1000,tag=$('.tag')||$('#titles'),heading=$('article h2');
 if(pos===7&&captions&&$('#sub span'))$('#sub span').textContent=(on?dublagem.audio.currentTime:t)<5.2?falas[6].split('“')[0]:'E agora, em setembro, vai entrar o grosso. Vai entrar o grosso.';
 if(pos===15&&auditing){
 const k=Math.min(4,Math.floor(t/1.12));
 const status=['01 / Recebendo sinal…','02 / Intervalo comercial localizado','03 / Ajustando início e fim…','04 / Bombom · 00:30 · Pronto para salvar','Corte aprovado ✓'][k];
 if($('#status').textContent!==status){$('#status').textContent=status;ping(270+120*k)}
 if(k>=2){$('.timeline').classList.add('cut');$('.preview').classList.add('detected')}
 if(k>=3){$('.preview strong').textContent='O primeiro bombom.';$('#audit').textContent='✓ Pronto para salvar'}
 if(t>5.6){done=true;go(16)}
 }
 if(pos===17){
 const flash=[10,1,6,4,5,2,3,7,10][Math.max(0,Math.min(8,Math.floor((t-2)*1.45)))];
 if(still.dataset.frame!=flash){still.dataset.frame=flash;still.style.backgroundImage='url(assets/'+flash+'.png)'}
 }
 if(pos===4)$('.xp i').style.width=Math.min(100,t*15)+'%';
 if(!tag)return;
 const seq={20:['Gemini • dominado','ChatGPT • dominado','Gemini, revisa o ChatGPT.','ChatGPT, revisa o Gemini.','Henrique • ausente'],21:['Gravador • sem sinal','Cauã • sem sanidade','Cauã — Fala comigo, pelo amor de Deus!','Gravador • digitando…','Gravador — Fecha o VLC, Cauã.'],3:['Sr. Coragem','Sr. Backend','Sr. End','Capitão API','Cauã • Senhor das Redes'],4:['Scraping desbloqueado • +500 XP','Site criado • +1.500 XP','Outro site criado • +1.500 XP','Sanidade mental • −87%'],7:['Série 01 de 30','Série 15 de 30','Série 30 de 30 • +48 kg de músculo'],8:['Cybersec Master','QA Supremo','Destruidor de bugs','Fundador do Claude*','* Segundo fontes da própria cabeça.'],10:['Sintonizando canal…','Canal encontrado • conectando à rede','Transferindo arquivo TS…','Timeout • mas no VLC funciona!'],12:['Logo da emissora ausente • possível intervalo','Fingerprint • comparando áudio','Hashing • buscando correspondências','IA • refinando os cortes'],14:['Daniel • Ninja dos testes','Henrique • Guerreiro dos 15 minutos','Cauã • Capitão API','Um último clique.']};
 if(seq[pos])tag.textContent=seq[pos][Math.min(seq[pos].length-1,Math.floor(t/1.7))];
 if(pos===5){let n=Math.floor(t);if(n<3)heading.textContent='00:14:'+ (57+n);else if(!heading.dataset.hit){heading.dataset.hit=1;heading.innerHTML='00:15:<b>00</b>';tag.textContent='Henrique saiu para cagar. De novo.';ping(790,.5);effect=effects[0];effect.currentTime=0;playEffect()}}
}
function go(n){
 if(n<0||n>=scenes.length)return;
 if(pos===15&&n===16&&!done){$('#audit').focus();return}
 if(n<=15||n>=20)done=false;
 document.body.dataset.scene=n;pos=n;auditing=false;elapsed=0;previous=performance.now();clearInterval(timer);
 const [ch,img,,l,h,d]=scenes[n];
 still.dataset.frame=img;still.style.backgroundImage='url(assets/'+img+'.png)';
 story.className=n===15?'audit':'';
 story.innerHTML=n===0?cover():n===15?panel():n===19?'<div class="label">'+l+'</div><p class="post">'+h+'</p><button class="primary" onclick="go(0)">↻ &nbsp; Voltar ao início</button>':'<div class="label">'+l+'</div><h2>'+h+'</h2><div class="tag">'+d+'</div>';
 if(n===4)story.insertAdjacentHTML('beforeend','<div class="xp"><i></i></div>');
 if(n===3)story.innerHTML='<div class="cast"><div>Daniel<small>Desenvolvedor</small></div><div>Henrique<small>Desenvolvedor</small></div><div>Cauã<small id="titles">Sr. Coragem</small></div></div>';
 if(!n)$('#start').onclick=()=>{on=true;go(1)};
 if(n===15)$('#audit').onclick=audit;
 $('#counter').innerHTML='<strong>'+num(ch+1)+'</strong><small>/ &nbsp;08</small>';
 document.querySelectorAll('#rail button').forEach((b,i)=>b.classList.toggle('lit',i<=ch));
 document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('here',i===ch));
 $('#next span').textContent=n===19?'Recomeçar':n===15?'Auditar':'Role para avançar';
 $('#play').hidden=$('#cc').hidden=!n;
 anim?.kill();anim=gsap.fromTo(story,{opacity:0,y:14},{opacity:1,y:0,duration:.55,ease:'power2.out'});
 gsap.fromTo(still,{opacity:.38},{opacity:1,duration:.6});
 audioFor();pause(false);sub();timer=setInterval(tick,70);
 const preload=new Image();preload.src='assets/'+scenes[order[(order.indexOf(n)+1)%order.length]][1]+'.png';
}
$('#sound').onclick=()=>{on=!on;if(on&&dublagem.audio.ended)iniciou=false;playAudio()};
$('#volume').oninput=e=>{vol=e.target.value/100;levels()};
$('#cc').onclick=()=>{captions=!captions;$('#cc').setAttribute('aria-pressed',captions);sub()};
$('#play').onclick=()=>pause(!paused);
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
let wasPaused;
$('#menu').onclick=()=>{wasPaused=paused;pause(true);dialog.showModal()};
$('#close').onclick=()=>dialog.close();
dialog.onclose=()=>{if(paused)pause(wasPaused)};
function step(dir){
 if(paused||dialog.open)return;
 if(pos===15&&dir>0&&!done){$('#audit').focus();return}
 go(order[order.indexOf(pos)+dir]??pos)
}
$('#next').onclick=()=>pos===19?go(0):pos===15?audit():step(1);
let last=-1000;
function wheel(dir){const t=performance.now();if(t-last>720){step(dir);last=t}}
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.observe({target:window,type:'wheel,touch',tolerance:30,onDown:s=>wheel(s.event.type==='wheel'?1:-1),onUp:s=>wheel(s.event.type==='wheel'?-1:1)});
addEventListener('keydown',e=>{
 if(dialog.open||e.target.type==='range')return;
 if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();pos?pause(!paused):$('#start').click()}
 if(['ArrowDown','ArrowRight','PageDown'].includes(e.key))step(1);
 if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key))step(-1);
 if(e.key==='Home')go(0)
});
chapterButtons();go(0);
// Brasas em profundidade e confetes da vitória.
function particles(){
 const canvas=$('#fx');if(!canvas.getContext('webgl2'))return;
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true}),world=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,1,.1,30);
 cam.position.z=6;
 function resize(){renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
 resize();addEventListener('resize',resize);
 const points=new THREE.BufferGeometry(),coords=Float32Array.from({length:1152},()=>Math.random()*14-7);
 points.setAttribute('position',new THREE.BufferAttribute(coords,3));
 const mat=new THREE.PointsMaterial({color:0xffb35a,size:.018,transparent:true,opacity:.65});
 world.add(new THREE.Points(points,mat));
 function loop(){
 requestAnimationFrame(loop);if(paused)return;
 const win=pos===16,hot=[7,8,9,14].includes(pos);mat.size=win?.075:hot?.028:.012;mat.opacity=win?.95:hot?.75:.32;
 for(let i=1;i<coords.length;i+=3){coords[i]+=(win?-.035:hot?.014:.003)*(1+(i%7)/8);if(coords[i]>7)coords[i]=-7;if(coords[i]<-7)coords[i]=7}
 points.attributes.position.needsUpdate=true;renderer.render(world,cam)
 }loop()
}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)particles();
