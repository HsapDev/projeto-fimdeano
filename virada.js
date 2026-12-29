const $=q=>document.querySelector(q),home=$('#intro'),modal=$('#modal'),content=$('#content'),game=$('#game'),tags=$('#labels');
const cast=['Daniel','Henrique','Cauã'],items=['Caneca','Bombom','Garrafa'];
const gifts=[
 [5,7,'Daniel Amodeus','Uma caneca de café depois, Daniel já tinha feito três sites. Em setembro, chorou de saudade do chefe. Em outubro, voltou como Cybersec Master, QA Supremo e, segundo ele mesmo, fundador do Claude.','Claude Ultra • 1 milhão de tokens imaginários'],
 [12,17,'Mestre dos prompts','Henrique botou o Gemini pra revisar o ChatGPT e o ChatGPT pra revisar o Gemini. Ganhou quinze minutos livres. Por incrível que pareça, era exatamente o tempo de que precisava.','Passe livre • banheiro a cada 15 minutos'],
 [13,18,'Capitão API','Sr. Coragem. Sr. Backend. Sr. End. Cauã já tinha muitos nomes. Mas foi só quando o gravador parou pela décima vez que ele ouviu o aparelho chamar pelo dele. “Fecha o VLC, Cauã.”','Gravador vitalício • funciona até parar']
];
const acts=[
 [-1,0,'O primeiro dia'],[-1,1,'Kit de sobrevivência'],[0,3,'Daniel.exe'],[1,17,'Mestre dos prompts'],[1,4,'00:15:00'],[0,5,'Férias do chefe'],[-1,6,'Setembro chegou'],[0,7,'Daniel Amodeus'],[2,8,'Era só ver TV'],[2,9,'1,5 GB por bloco'],[2,18,'O delírio do Capitão API'],[2,10,'Fecha o VLC!'],[-1,11,'A caça ao intervalo'],[1,12,'Sincronização perfeita'],[-1,13,'A última auditoria']
];
const music=[0,1,2].map(n=>{let a=new Audio('assets/m'+n+'.mp3');a.loop=true;return a});
const found=new Set();
let engine,mode='home',act=0,track,voice,muted=true,changed=false,timer,until,wasTour=false,party=false,auto=false,waiting=0;
const now=()=>Date.now();
function sound(){for(let a of [...music,voice].filter(Boolean))a.muted=muted;
 $('#mute use').setAttribute('href',muted?'#silent':'#sound');$('#mute').ariaLabel=muted?'Ativar som':'Silenciar som'}
function run(a){a.play().catch(()=>{})}
function score(i){
 if(track!==music[i]){track?.pause();track=music[i];if(track)track.currentTime=0}
 if(track){track.volume=.2;sound();run(track)}
}
function speak(n){
 voice?.pause();voice=new Audio('assets/v'+n+'.mp3');sound();run(voice)
}
function stop(){clearTimeout(timer);clearTimeout(waiting);voice?.pause()}
function btn(text,click,primary=false){let b=document.createElement('button');b.textContent=text;if(primary)b.className='primary';b.onclick=click;return b}
function panel(tag,title,desc,...buttons){
 $('#tag').textContent=tag;$('#title').textContent=title;$('#desc').textContent=desc;$('#actions').replaceChildren(...buttons)
}
function init(){
 if(!changed)muted=false;sound();
 document.body.classList.add('inside');game.hidden=false;
 if(!engine)try{engine=office($('#world'),openGift)}catch(e){
 $('#world').style.background='linear-gradient(#07142a33,#07142a77),url(assets/virada.png) 75% center/cover';engine={aim(){},fallback:true}
 }
 engine.active=true
}
function setStage(i){
 if(engine.fallback)$('#world').style.backgroundImage='url('+(i<0?'assets/virada.png':'assets/'+[1,1,6,12,6,4,2,5,2,9,13,9,9,6,3][i]+'.png')+')';
 else engine.sets.show(i)
}
function explore(i){
 stop();init();mode='visit';act=i;engine.free=false;tags.hidden=true;setStage(i);
 score(i<2||i===5?0:i===14||i===6?2:1);speak(acts[i][1]);
 panel('CENÁRIO '+String(i+1).padStart(2,'0')+' / 15',lugares[i],falas[acts[i][1]],
 btn('← Anterior',()=>explore((i+14)%15)),btn('Ver tour daqui',()=>tour(i)),btn('Brindes',free),btn('Próximo →',()=>explore((i+1)%15),true))
}
let resumeTour=false;
function atlas(){
 resumeTour=mode==='tour';if(resumeTour)pause();
 if(mode==='visit'){voice.pause();engine.sets?.pause(true)}
 modal.classList.add('atlas');
 show('<div class="copy"><small>VIRADA DO APMON</small><h2>Escolha um cenário</h2><p>Arraste para girar a câmera e use a roda do mouse para aproximar.</p><div id="gallery"></div></div>',btn('Ir à mesa dos brindes',()=>{leaveAtlas();free()},true));
 lugares.forEach((title,i)=>{
 const tile=btn('',()=>{leaveAtlas();explore(i)});
 tile.innerHTML='<img src="'+fundo(i)+'" alt=""><span>'+String(i+1).padStart(2,'0')+' · '+title+'</span>';
 $('#gallery').append(tile)
 })
}
function leaveAtlas(){modal.classList.remove('atlas');modal.close()}
$('#mapa').onclick=atlas;
function tour(i=0){
 stop();init();if(i>=acts.length){free();return}
 mode='tour';act=i;setStage(i);engine.free=false;tags.hidden=true;
 let [id,n,title]=acts[i];engine.aim(id);
 score(i<2||i===5?0:i<5||i===8||i===9?1:2);speak(n);
 panel('ATO '+String(i+1).padStart(2,'0')+' / '+acts.length+'   •   '+lugares[i].toUpperCase(),title,falas[n],
 btn('Brindes',free),btn('Pausar',pause),btn(i===acts.length-1?'Abrir brindes':'Próximo →',()=>tour(i+1),true));
 until=now()+9400;timer=setTimeout(()=>tour(i+1),9400)
}
let remaining;
function pause(){
 if(mode==='tour'){
 remaining=Math.max(200,until-now());mode='paused';engine.sets?.pause(true);clearTimeout(timer);voice.pause();track.pause();$('#actions').children[1].textContent='Continuar'
 }else if(mode==='paused'){
 mode='tour';engine.sets?.pause(false);if(!voice.ended)run(voice);run(track);until=now()+remaining;timer=setTimeout(()=>tour(act+1),remaining);$('#actions').children[1].textContent='Pausar'
 }
}
function free(){
 stop();init();mode='free';setStage(-1);engine.free=true;engine.aim();score(0);tags.hidden=false;
 tags.replaceChildren(...items.map((name,i)=>{let b=btn((found.has(i)?'✓ ':'✦ ')+name,()=>openGift(i));if(found.has(i))b.classList.add('found');return b}));
 if(engine.fallback)tags.className='flat';
 panel('EXPLORAÇÃO LIVRE   •   '+found.size+' / 3 BRINDES',found.size===3?'Chegou a hora da auditoria.':'O que veio no kit?',engine.fallback?'Escolha um brinde para revelar uma memória.':'Arraste para girar, use a roda para aproximar e clique nos brindes.',
 btn('Ver tour',()=>tour()),...cast.map((c,i)=>btn(c,()=>{engine.aim(i);$('#desc').textContent=c+' • '+items[i]+' — clique no brinde para abrir.'})),btn('Visão geral',()=>engine.aim()),...(found.size===3?[btn('Auditoria de IA',audit,true)]:[]))
}
function show(html,...buttons){
 content.innerHTML=html;let copy=content.querySelector('.copy');copy.append(...buttons);
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function openGift(i){
 if(mode!=='free'||modal.open)return;
 engine.aim(i);let [img,n,title,story,reward]=gifts[i];const last=found.size===2&&!found.has(i);
 found.add(i);speak(n);
 show('<img alt="" src="assets/'+img+'.png"><div class="copy"><small>'+items[i].toUpperCase()+'  /  '+cast[i].toUpperCase()+'</small><h2>'+title+'</h2><p>'+story+'</p><p class="gift">✦ '+reward+'</p></div>',btn(last?'Ir para a auditoria':'Guardar brinde',()=>last?audit():closeModal(),true))
}
function audit(){
 stop();mode='audit';score(2);
 show('<img alt="Os três heróis diante do APMON" src="assets/3.png"><div class="copy"><small>APMON V2  /  BLOCO 00:15:00</small><h2>A última auditoria</h2><p id="status">Três desenvolvedores. Um anúncio perdido em quinze minutos de TV. Falta um clique.</p><progress hidden max="100"></progress></div>',btn('✦ Auditoria de IA',e=>{
 e.target.remove();score(-1);let start=now(),bar=$('progress');bar.hidden=false;
 function step(){
 let t=(now()-start)/1000;bar.value=t*25;
 $('#status').textContent=['Sintonizando o canal…','Transportando 1,5 GB…','Conferindo fingerprints…','Ajustando o corte…'][Math.min(3,Math.floor(t))];
 if(t<4){waiting=setTimeout(step,80);return}
 show('<img alt="Comercial do bombom" src="assets/8.png"><div class="copy"><small>00:30  /  PRONTO PARA SALVAR</small><h2>O primeiro bombom.</h2><p>O anúncio saiu cortado certinho. Era o bombom que vocês ganharam no primeiro dia.</p></div>',btn('Salvar e comemorar',()=>finale(false),true))
 }step()
 },true))
}
function finale(preview=true){
 if(mode==='tour')pause();wasTour=mode==='paused';stop();party=true;
 if(!changed)muted=false;score(2);
 if(!preview)speak(14);
 show('<img alt="Os três comemorando" src="assets/7.png"><div class="copy"><small>'+(preview?'CONTAGEM REGRESSIVA':'APMON V2  •  FUNCIONOU, PORRA!')+'</small><div class="year">3</div></div>');
 let start=now();
 function countdown(){
 let t=(now()-start)/1000;
 $('.year').textContent=t<3?3-Math.floor(t):'2027!';
 if(t<(preview?5:9)){waiting=setTimeout(countdown,80);return}
 score(0);speak(16);
 show('<div class="copy"><small>DANIEL  •  HENRIQUE  •  CAUÃ</small><h2>Feliz 2027!</h2><p id="msg">A gente entrou naquela sala e saiu com uma caneca, um bombom e uma garrafa. Só no fim do ano deu pra perceber o que mais veio no kit. Dois amigos pra rir quando o computador pegasse fogo. Valeu por cada intervalo desses quinze minutos.</p></div>',btn('Resumir',e=>{$('#msg').textContent='Valeu por 2026, seus malucos. Amo vocês. Agora fecha o VLC.';e.target.remove()}),btn('Pós-créditos →',()=>{
 stop();score(-1);speakEffect();show('<img alt="" src="assets/6.png"><div class="copy"><small>08:01  /  MENSAGEM DO CHEFE</small><h2>Bom dia, pessoal.</h2><p>Estava pensando aqui em umas melhorias para o APMON V3…</p></div>',btn('Voltar',closeModal,true),btn('Rever a virada',()=>finale()))
 },true))
 }countdown()
}
function speakEffect(){voice=new Audio('assets/e3.mp3');sound();run(voice)}
function closeModal(){
 if(modal.classList.contains('atlas')){
 leaveAtlas();if(resumeTour)pause();else if(mode==='visit'){engine.sets?.pause(false);if(!voice.ended)run(voice)}return
 }
 stop();modal.close();party=false;
 if(mode==='home'){score(-1);muted=true;sound();return}
 if(mode==='visit'){explore(act);return}
 if(wasTour&&mode==='paused'){wasTour=false;tour(act);return}
 free()
}
$('#close').onclick=closeModal;modal.oncancel=e=>{e.preventDefault();closeModal()};
$('#home').onclick=()=>{stop();mode='home';muted=true;changed=false;sound();if(engine)engine.active=false;score(-1);game.hidden=true;document.body.classList.remove('inside')};
$('#tour').onclick=()=>tour();$('#free').onclick=atlas;
$('#preview').onclick=$('#clock').onclick=()=>finale();
$('#mute').onclick=()=>{changed=true;muted=!muted;sound();if(mode==='home')score(muted?-1:0)};
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
let left;
function clock(){
 let delta=Math.ceil((Date.parse('2027-01-01T00:00:00-03:00')-now())/1000);
 let f=n=>String(Math.floor(n)).padStart(2,'0');
 $('#time').textContent=delta>0?f(delta/86400)+'d '+f(delta/3600%24)+':'+f(delta/60%60)+':'+f(delta%60):'Feliz 2027!';
 if(delta<=0){$('#clock span').textContent='VIRADA DO APMON';if(left>0&&!modal.open)finale()}
 left=delta
}
clock();setInterval(clock,500);
const sky=$('#sky'),ctx=sky.getContext('2d');
function skyFrame(ms){
 requestAnimationFrame(skyFrame);if(mode!=='home'&&!party){if(sky.width)sky.width=0;return}
 const w=innerWidth,h=innerHeight;if(sky.width!==w||sky.height!==h){sky.width=w;sky.height=h}
 ctx.clearRect(0,0,w,h);if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(let j=0;j<(party?9:2);j++){
 let t=ms*.00035+j*.411,u=t%1,x=w*(party?.07+.86*((j*31%17)/17):.39+j*.42),y=h*(party?.13+.64*((j*17%13)/13):.15);
 ctx.fillStyle=['#ffcc68','#ffe1ac','#75edff','#f981ac'][j%4];ctx.globalAlpha=(1-u)*(party?1:.78);
 for(let i=0;i<50;i++){
 let r=Math.min(w,h)*(.08+i%6*.019)*Math.sqrt(u)*(party?1.5:.75),a=i*2.4;
 ctx.fillRect(x+Math.cos(a)*r,y+Math.sin(a)*r+u*u*45,2,2)
 }}
 ctx.globalAlpha=1
}
requestAnimationFrame(skyFrame)
