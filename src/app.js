const SITE='https://carta-a-carta.web.app';
// c-1-7 -> 1-07, como nos ficheiros gerados pelo build
const pag=id=>{const [,n,i]=id.split('-');return n+'-'+i.padStart(2,'0')};
const MIX={id:0,nome:'Misturar'};
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let minhas=store.get('cac-minhas',[]);
let nivel=store.get('cac-nivel',0);
let usadas=new Set(store.get('cac-usadas',[]));
let corr=store.get('cac-corr',[]);
let baralho=[],atual=null,imagem=null; // imagem: o postal da carta atual, pronto a partilhar
// partilhar ficheiros (Web Share): no telemóvel, a carta segue como fotografia em retrato
const PARTILHA=!!navigator.canShare?.({files:[new File([''],'t.jpg',{type:'image/jpeg'})]});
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
  $('copiar').disabled=!pode;$('passar').disabled=!pode;
  $('enviar').hidden=!pode;$('enviarImg').hidden=!(pode&&imagem);$('tirar').classList.toggle('principal',!pode);
  if(pode)$('enviar').href=linkWA(atual);
}
function mensagem(c){
  const nome=$('nome').value.trim();
  let m=`Carta a carta · ${nivelDe(c.n).nome}\n\n«${c.t}»\n\n`;
  m+=nome?`Responde quando puderes, e depois devolve-me uma. (${nome})\n`:'Responde quando puderes, e depois devolve-me uma.\n';
  m+=c.minha?SITE:`${SITE}/c/${pag(c.id)}`;
  return m;
}
function linkWA(c){
  const tel=$('numeroTel').value.replace(/\D/g,'');
  return `https://wa.me/${tel}?text=${encodeURIComponent(mensagem(c))}`;
}
function mostrar(c,tipo){
  const n=nivelDe(c.n);
  $('cena').className='cena '+n.classe;
  const il=!c.minha&&ILUSTRADAS.has(c.id);
  $('cena').classList.toggle('il',il);
  $('cena').style.backgroundImage=il?`url(/ilustracoes/c-${pag(c.id)}.webp)`:'';
  $('gravura').innerHTML=n.gravura.map(d=>`<path d="${d}"/>`).join('');
  $('corpo').style.setProperty('--cor',['','var(--ocre)','var(--verde)','var(--vermelho)','var(--azul)'][n.id]);
  $('nivelNome').textContent=n.nome+(c.minha?' · tua':'');
  if(c.minha){$('numero').textContent='+';$('de').textContent='TUA'}
  else{$('numero').textContent=c.id.split('-')[2].padStart(2,'0');$('de').textContent='DE '+n.p.length}
  $('texto').textContent=c.t;
  carimbo(tipo==='rec'?'rec':null);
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
    const c=atual=baralho.pop();imagem=null;
    // descarrega já o postal: o share tem de correr dentro do toque em Enviar imagem
    if(PARTILHA&&!c.minha)fetch(`/cartas/c-${pag(c.id)}.jpg`).then(r=>r.ok?r.blob():null)
      .then(b=>{if(b&&atual===c){imagem=new File([b],`carta-${pag(c.id)}.jpg`,{type:'image/jpeg'});estado()}}).catch(()=>{});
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
// carimbo no postal: 'rec' (Recebida), 'env' (Enviada) ou null para tirar
function carimbo(t){
  const p=$('postmark');p.className='postmark';
  if(!t)return;
  $('carimbo').textContent=t==='rec'?'RECEBIDA':'ENVIADA';
  void p.offsetWidth; // recomeça a animação
  p.className='postmark on '+t;
}
function marcarEnviada(msg){
  registar(atual,'env');
  $('ok').textContent=msg;
  atual.recebida=true;atual.enviada=true;$('aviso').textContent='Carta enviada';carimbo('env');estado();
}
function idRecebida(){
  const m=location.pathname.match(/\/c\/(\d)-0*(\d+)(\.html)?\/?$/);
  return m?`c-${m[1]}-${m[2]}`:decodeURIComponent(location.hash.slice(1)); // links antigos em #c-N-I
}
function abrirRecebida(){
  const h=idRecebida();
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
// o link wa.me abre noutro separador; a carta fica logo como enviada
$('enviar').addEventListener('click',()=>setTimeout(()=>marcarEnviada('Enviada. Agora é esperar pela resposta.'),0));
$('enviarImg').onclick=()=>{
  if(!imagem||!atual)return;
  navigator.share({files:[imagem],text:mensagem(atual)}).then(()=>marcarEnviada('Enviada. Agora é esperar pela resposta.'),err=>{
    if(err.name!=='AbortError')$('ok').textContent='Não consegui partilhar a imagem. Usa o botão Enviar.'; // desistir não conta como enviada
  });
};
$('copiar').onclick=async()=>{
  if(!atual)return;
  try{await navigator.clipboard.writeText(mensagem(atual));marcarEnviada('Mensagem copiada. Cola-a no WhatsApp.')}
  catch(err){$('ok').textContent='Não consegui copiar. Usa o botão Enviar.'}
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
if(idRecebida())abrirRecebida();
