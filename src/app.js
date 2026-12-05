const URL_JOGO='https://claude.ai/artifact/Mfxmrx2PRKDnR9cb3SN7Mj';
const GRAV={
 1:['M30 70h62v18a22 22 0 0 1-22 22H52a22 22 0 0 1-22-22z','M92 76h8a10 10 0 0 1 0 20h-9','M22 112h84','M48 58c-6-8 6-12 0-22M62 58c-6-8 6-12 0-22M76 58c-6-8 6-12 0-22','M118 112v-30M112 88l6-6 6 6M128 112l10-26 8 26'],
 2:['M82 48a20 20 0 1 1-40 0a20 20 0 1 1 40 0','M26 118c4-26 18-38 36-38s32 12 36 38','M54 46h.01M70 46h.01M56 56c4 3 8 3 12 0','M112 34l4 10 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z','M110 82h26M110 92h20M110 102h24'],
 3:['M2 116l34-40 18 18 28-38 32 40 14-14 30 34','M66 74l16-18 10 12','M122 30a16 16 0 1 1-14-22 13 13 0 0 0 14 22z','M32 30v8M28 34h8M78 16v6M75 19h6M144 52v6M141 55h6']
};
const GRAVURAS=Object.fromEntries(Object.entries(GRAV).map(([k,v])=>[k,v.map(d=>`<path d="${d}"/>`).join('')]));
const COR={1:'#C9922E',2:'#2F6B6A',3:'#B5402E'};
function linhas(x,txt,max){
  const out=[];let l='';
  for(const w of txt.split(' ')){const t=l?l+' '+w:w;if(x.measureText(t).width>max&&l){out.push(l);l=w}else l=t}
  if(l)out.push(l);return out;
}
async function desenhar(c,tipo){
  await Promise.all(['700 64px "Zilla Slab"','500 24px "IBM Plex Mono"','500 24px "Libre Franklin"'].map(f=>document.fonts.load(f).catch(()=>{})));
  const W=1000,H=1400,SH=440,ink='#1F1B16',pap='#FBF7EE',n=nivelDe(c.n);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  x.fillStyle=pap;x.fillRect(0,0,W,H);
  x.fillStyle=COR[c.n];x.fillRect(0,0,W,SH);
  x.fillStyle='rgba(0,0,0,.16)';
  for(let yy=8;yy<SH;yy+=16)for(let xx=8;xx<W;xx+=16){if(yy/SH*.75+xx/W*.25>.42){x.beginPath();x.arc(xx,yy,2.6,0,7);x.fill()}}
  const fg=c.n===1?ink:pap;
  x.save();const s=SH*.9/120;x.translate(44,SH+4-120*s);x.scale(s,s);
  x.strokeStyle=fg;x.lineWidth=2.4;x.lineCap='round';x.lineJoin='round';
  GRAV[c.n].forEach(d=>x.stroke(new Path2D(d)));x.restore();
  x.fillStyle=fg;x.font='500 26px "IBM Plex Mono",monospace';
  x.fillText((n.nome+(c.minha?' · tua':'')).toUpperCase(),48,70);
  // selo picotado
  x.save();x.translate(W-48-90,40+108);x.rotate(.05);
  x.fillStyle=pap;x.fillRect(-90,-108,180,216);x.fillStyle=COR[c.n];
  for(let i=-90;i<=90;i+=18){[-108,108].forEach(y=>{x.beginPath();x.arc(i,y,7,0,7);x.fill()})}
  for(let j=-108;j<=108;j+=18){[-90,90].forEach(xx=>{x.beginPath();x.arc(xx,j,7,0,7);x.fill()})}
  x.strokeStyle=ink;x.lineWidth=2;x.strokeRect(-74,-92,148,184);
  x.fillStyle=ink;x.textAlign='center';
  x.font='700 84px "Zilla Slab",Georgia,serif';x.fillText(c.minha?'+':c.id.split('-')[2].padStart(2,'0'),0,22);
  x.font='500 22px "IBM Plex Mono",monospace';x.fillText(c.minha?'TUA':'DE '+n.p.length,0,66);
  x.restore();x.textAlign='left';
  // pergunta
  x.fillStyle=COR[c.n];x.fillRect(72,SH+70,96,6);
  let fs=72,ls;const maxW=W-144,maxH=H-SH-300;
  do{x.font=`700 ${fs}px "Zilla Slab",Georgia,serif`;ls=linhas(x,c.t,maxW);fs-=4}while(ls.length*(fs+4)*1.16>maxH&&fs>36);
  fs+=4;const lh=fs*1.16,top=SH+120+(maxH-ls.length*lh)/2+fs*.8;
  x.fillStyle=ink;ls.forEach((l,i)=>x.fillText(l,72,top+i*lh));
  // carimbo
  if(tipo==='rec'){x.save();x.translate(W-150,H-250);x.rotate(-.25);x.strokeStyle='#B5402E';x.fillStyle='#B5402E';x.globalAlpha=.85;
    x.lineWidth=4;x.beginPath();x.arc(0,0,92,0,7);x.stroke();x.lineWidth=2;x.beginPath();x.arc(0,0,80,0,7);x.stroke();
    x.textAlign='center';x.font='500 22px "IBM Plex Mono",monospace';['RECEBIDA','CARTA','A CARTA'].forEach((t,i)=>x.fillText(t,0,-22+i*30));x.restore()}
  // pé
  x.strokeStyle='#CFC3AC';x.lineWidth=2;x.setLineDash([10,8]);x.beginPath();x.moveTo(0,H-120);x.lineTo(W,H-120);x.stroke();x.setLineDash([]);
  x.fillStyle='#6B6358';x.font='500 24px "IBM Plex Mono",monospace';x.fillText('Responde com uma história, não com uma palavra.',72,H-58);
  x.fillStyle=ink;x.font='700 34px "Zilla Slab",Georgia,serif';x.textAlign='right';x.fillText('Carta a carta',W-72,H-56);x.textAlign='left';
  x.strokeStyle=ink;x.lineWidth=4;x.strokeRect(2,2,W-4,H-4);
  return new Promise(r=>cv.toBlob(r,'image/png'));
}
let imgBlob=null,imgURL=null;
async function abrirImagem(){
  if(!atual)return;
  $('ovOk').textContent='';$('ov').hidden=false;$('ovImg').removeAttribute('src');
  imgBlob=await desenhar(atual,atual.recebida&&!atual.enviada?'rec':'nova');
  if(imgURL)URL.revokeObjectURL(imgURL);imgURL=URL.createObjectURL(imgBlob);$('ovImg').src=imgURL;
  $('fechar').focus();
}
const MIX={id:0,nome:'Misturar'};
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let minhas=store.get('cac-minhas',[]);
let nivel=store.get('cac-nivel',0);
let usadas=new Set(store.get('cac-usadas',[]));
let corr=store.get('cac-corr',[]);
let baralho=[],atual=null;
const $=id=>document.getElementById(id);
const nivelDe=id=>NIVEIS.find(n=>n.id===id);

function todas(){
  return NIVEIS.flatMap(n=>n.p.map((t,i)=>({id:`c-${n.id}-${i+1}`,t,n:n.id})))
    .concat(minhas.map(m=>({id:m.id,t:m.t,n:m.n,minha:true})));
}
function guardar(){store.set('cac-usadas',[...usadas]);store.set('cac-corr',corr.slice(0,200))}
function baralhar(){
  baralho=todas().filter(c=>(nivel===0||c.n===nivel)&&!usadas.has(c.id));
  for(let i=baralho.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[baralho[i],baralho[j]]=[baralho[j],baralho[i]]}
  estado();
}
function estado(){
  const total=todas().filter(c=>nivel===0||c.n===nivel).length;
  $('restam').textContent=`${baralho.length} DE ${total} CARTAS`;
  $('tirar').textContent=atual?'Tirar outra':'Tirar carta';
  $('tirar').disabled=!baralho.length;
  if(!baralho.length&&!atual)$('legenda').textContent='Já trocaram todas as cartas deste nível. Escolhe outro ou recomeça o baralho.';
  const pode=!!atual&&!atual.recebida;
  $('enviar').setAttribute('aria-disabled',String(!pode));
  $('copiar').disabled=!pode;$('passar').disabled=!pode;$('imagem').disabled=!atual;
  if(pode)$('enviar').href=linkWA(atual);
}
function mensagem(c){
  const nome=$('nome').value.trim();
  let m=`Carta a carta · ${nivelDe(c.n).nome}\n\n«${c.t}»\n\n`;
  m+=nome?`Responde quando puderes, e depois devolve-me uma. (${nome})\n`:'Responde quando puderes, e depois devolve-me uma.\n';
  m+=c.minha?URL_JOGO:`${URL_JOGO}#${c.id}`;
  return m;
}
function linkWA(c){
  const tel=$('numeroTel').value.replace(/\D/g,'');
  return `https://wa.me/${tel}?text=${encodeURIComponent(mensagem(c))}`;
}
function mostrar(c,tipo){
  const n=nivelDe(c.n);
  $('cena').className='cena '+n.classe;
  $('gravura').innerHTML=GRAVURAS[n.id];
  $('corpo').style.setProperty('--cor',n.id===1?'var(--ocre)':n.id===2?'var(--verde)':'var(--vermelho)');
  $('nivelNome').textContent=n.nome+(c.minha?' · tua':'');
  if(c.minha){$('numero').textContent='+';$('de').textContent='TUA'}
  else{$('numero').textContent=c.id.split('-')[2].padStart(2,'0');$('de').textContent='DE '+n.p.length}
  $('texto').textContent=c.t;
  $('postmark').classList.toggle('on',tipo==='rec');
  $('dica').textContent=tipo==='rec'?'Responde no WhatsApp. Depois devolve uma carta.':'Responde com uma história, não com uma palavra.';
}
function virarPara(fn){
  const carta=$('carta');
  if(carta.classList.contains('virada')){carta.classList.remove('virada');setTimeout(()=>{fn();carta.classList.add('virada')},matchMedia('(prefers-reduced-motion:reduce)').matches?0:340)}
  else{fn();carta.classList.add('virada')}
}
function tirar(){
  if(!baralho.length)return;
  virarPara(()=>{
    atual=baralho.pop();
    mostrar(atual,'nova');
    $('aviso').textContent='A tua carta para enviar';
    $('legenda').textContent=`Carta tirada. Restam ${baralho.length} neste nível.`;
    $('ok').textContent='';estado();
  });
}
function passar(){
  if(!atual||atual.recebida)return;
  baralho.splice(Math.floor(Math.random()*baralho.length),0,atual);atual=null;tirar();
}
function registar(c,tipo){
  usadas.add(c.id);
  corr=corr.filter(x=>!(x.id===c.id&&x.tipo===tipo));
  corr.unshift({id:c.id,t:c.t,tipo,d:Date.now()});
  guardar();historico();
}
function marcarEnviada(msg){
  registar(atual,'env');
  $('ok').textContent=msg;
  atual.recebida=true;atual.enviada=true;$('aviso').textContent='Carta enviada';estado();
}
$('imagem').onclick=abrirImagem;
$('fechar').onclick=()=>{$('ov').hidden=true;$('imagem').focus()};
$('ov').addEventListener('click',e=>{if(e.target.id==='ov')$('ov').hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('ov').hidden)$('ov').hidden=true});
$('copImg').onclick=async()=>{
  try{
    if(!imgBlob)throw 0;
    await navigator.clipboard.write([new ClipboardItem({'image/png':imgBlob})]);
    $('ovOk').textContent='Imagem copiada. Cola-a no WhatsApp.';
    if(atual&&!atual.recebida)marcarEnviada('Imagem copiada. Não te esqueças de enviar também o link.');
  }catch(err){$('ovOk').textContent='Este navegador não deixa copiar imagens. Mantém o dedo na imagem.'}
};
function abrirRecebida(){
  const h=decodeURIComponent(location.hash.slice(1));
  const c=todas().find(x=>x.id===h);
  if(!c)return;
  virarPara(()=>{
    atual={...c,recebida:true};
    mostrar(c,'rec');
    $('aviso').innerHTML='Recebeste uma <span>pergunta</span>';
    $('legenda').textContent='Carta recebida por WhatsApp. Já não volta a sair do teu baralho.';
    registar(c,'rec');baralho=baralho.filter(x=>x.id!==c.id);estado();
  });
}
function historico(){
  const ul=$('historico');ul.textContent='';
  if(!corr.length){ul.innerHTML='<li class="vazio">Ainda não trocaram nenhuma carta.</li>';return}
  corr.forEach(c=>{
    const li=document.createElement('li');const a=document.createElement('span');
    a.className='mono '+c.tipo;a.textContent=c.tipo==='rec'?'Recebida':'Enviada';
    const b=document.createElement('span');b.textContent=c.t;li.append(a,b);ul.append(li);
  });
}
function listaMinhas(){
  const ul=$('minhas');ul.textContent='';
  if(!minhas.length){ul.innerHTML='<li class="vazio">Ainda não juntaste nenhuma.</li>';return}
  minhas.forEach((m,i)=>{
    const li=document.createElement('li');const s=document.createElement('span');
    s.textContent=m.t+' ';const t=document.createElement('span');t.className='mono';t.textContent='('+nivelDe(m.n).nome+')';s.append(t);
    const b=document.createElement('button');b.textContent='Tirar';b.setAttribute('aria-label','Remover pergunta');
    b.onclick=()=>{minhas.splice(i,1);store.set('cac-minhas',minhas);listaMinhas();baralhar()};
    li.append(s,b);ul.append(li);
  });
}
function botoesNivel(){
  $('niveis').innerHTML=[...NIVEIS,MIX].map(n=>`<button data-n="${n.id}" aria-pressed="${n.id===nivel}">${n.nome}</button>`).join('');
}
$('niveis').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  nivel=+b.dataset.n;store.set('cac-nivel',nivel);botoesNivel();baralhar();
});
$('novaNivel').innerHTML=NIVEIS.map(n=>`<option value="${n.id}">${n.nome}</option>`).join('');
$('juntar').onclick=()=>{
  const t=$('nova').value.trim();if(!t)return;
  minhas.push({id:'m-'+Date.now().toString(36),t,n:+$('novaNivel').value});store.set('cac-minhas',minhas);
  $('nova').value='';listaMinhas();baralhar();
};
['nome','numeroTel'].forEach(k=>{
  $(k).value=store.get('cac-'+k,'');
  $(k).addEventListener('input',e=>{store.set('cac-'+k,e.target.value);estado()});
});
$('tirar').onclick=tirar;$('passar').onclick=passar;
$('pilha').addEventListener('click',()=>{if(!atual||atual.recebida||!$('carta').classList.contains('virada'))tirar()});
$('enviar').addEventListener('click',e=>{if($('enviar').getAttribute('aria-disabled')==='true'){e.preventDefault();return}setTimeout(()=>marcarEnviada('Enviada. Agora é esperar pela resposta.'),0)});
$('copiar').onclick=async()=>{
  if(!atual)return;
  try{await navigator.clipboard.writeText(mensagem(atual));marcarEnviada('Mensagem copiada. Cola-a no WhatsApp.')}
  catch(err){$('ok').textContent='Não consegui copiar. Usa o botão do WhatsApp.'}
};
$('recomecar').onclick=()=>{
  if($('recomecar').dataset.c!=='1'){$('recomecar').dataset.c='1';$('recomecar').textContent='Tens a certeza? Carrega outra vez para apagar.';return}
  $('recomecar').dataset.c='';$('recomecar').textContent='Recomeçar o baralho e apagar a correspondência';
  usadas=new Set();corr=[];atual=null;guardar();historico();$('carta').classList.remove('virada');$('aviso').textContent='';baralhar();
};
document.addEventListener('keydown',e=>{
  if(e.target.closest('input,textarea,select,button,a'))return;
  if(e.code==='Space'){e.preventDefault();tirar()}
});
window.addEventListener('hashchange',abrirRecebida);
botoesNivel();listaMinhas();historico();baralhar();
if(location.hash.length>1)abrirRecebida();
