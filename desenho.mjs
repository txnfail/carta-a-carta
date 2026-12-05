// Postal em retrato e pré-visualização de link de cada carta, em canvas, com o desenho do postal da página. Usado só no build.
import {createCanvas, GlobalFonts, Path2D} from '@napi-rs/canvas';
import assert from 'node:assert';

const INK='#1F1B16',PAP='#FBF7EE';
for(const [pkg,peso,nome] of [['zilla-slab',700,'Zilla Slab'],['ibm-plex-mono',500,'IBM Plex Mono']])
  assert(GlobalFonts.registerFromPath(`node_modules/@fontsource/${pkg}/files/${pkg}-latin-${peso}-normal.woff2`,nome),`fonte ${nome}`);
const SLAB=px=>`700 ${px}px "Zilla Slab"`,MONO=px=>`500 ${px}px "IBM Plex Mono"`;

function linhas(x,txt,max){
  const out=[];let l='';
  for(const w of txt.split(' ')){const t=l?l+' '+w:w;if(x.measureText(t).width>max&&l){out.push(l);l=w}else l=t}
  if(l)out.push(l);return out;
}
// mancha de cor do nível, com trama de pontos, gravura (escala s) e rótulo
function cena(x,n,w,h,s,rotulo=n.nome){
  x.fillStyle=n.cor;x.fillRect(0,0,w,h);
  x.fillStyle='rgba(0,0,0,.16)';
  for(let yy=8;yy<h;yy+=16)for(let xx=8;xx<w;xx+=16)if(yy/h*.75+xx/w*.25>.42){x.beginPath();x.arc(xx,yy,2.6,0,7);x.fill()}
  const fg=n.id===1?INK:PAP;
  x.save();x.translate(44,h+4-120*s);x.scale(s,s);
  x.strokeStyle=fg;x.lineWidth=2.4;x.lineCap='round';x.lineJoin='round';
  n.gravura.forEach(d=>x.stroke(new Path2D(d)));x.restore();
  x.fillStyle=fg;x.font=MONO(26);x.fillText(rotulo.toUpperCase(),48,70);
}
// selo picotado, centrado em (cx,cy)
function selo(x,n,num,cx,cy,k){
  x.save();x.translate(cx,cy);x.rotate(.05);x.scale(k,k);
  x.fillStyle=PAP;x.fillRect(-90,-108,180,216);x.fillStyle=n.cor;
  for(let i=-90;i<=90;i+=18)for(const y of [-108,108]){x.beginPath();x.arc(i,y,7,0,7);x.fill()}
  for(let j=-108;j<=108;j+=18)for(const xx of [-90,90]){x.beginPath();x.arc(xx,j,7,0,7);x.fill()}
  x.strokeStyle=INK;x.lineWidth=2;x.strokeRect(-74,-92,148,184);
  x.fillStyle=INK;x.textAlign='center';
  x.font=SLAB(84);x.fillText(String(num).padStart(2,'0'),0,22);
  x.font=MONO(22);x.fillText('DE '+n.p.length,0,66);
  x.restore();
}
// pergunta centrada na caixa; falha o build se não couber no tamanho mínimo
function pergunta(x,t,esq,topo,maxW,maxH,fs,min){
  let ls;
  for(;;fs-=4){
    x.font=SLAB(fs);ls=linhas(x,t,maxW);
    if(ls.length*fs*1.16<=maxH&&ls.every(l=>x.measureText(l).width<=maxW))break;
    assert(fs>min,`A pergunta não cabe na imagem: ${t}`);
  }
  const lh=fs*1.16;let y=topo+(maxH-ls.length*lh)/2+fs*.8;
  x.fillStyle=INK;x.textAlign='left';for(const l of ls){x.fillText(l,esq,y);y+=lh}
}
function tela(W,H){const cv=createCanvas(W,H),x=cv.getContext('2d');x.fillStyle=PAP;x.fillRect(0,0,W,H);return [cv,x]}
function moldura(cv,x){x.strokeStyle=INK;x.lineWidth=4;x.strokeRect(2,2,cv.width-4,cv.height-4);return cv.toBuffer('image/jpeg',88)}

// postal em retrato 1000×1400, para enviar a carta como fotografia
export function postal(n,i,il=null){
  const W=1000,H=1400,[cv,x]=tela(W,H);
  let SH=440;
  if(il){SH=Math.round(W*il.height/il.width);x.drawImage(il,0,0,W,SH);
    x.fillStyle='#F2EBDD';x.font=MONO(26);const r=n.nome.toUpperCase(),w=x.measureText(r).width;
    x.fillRect(36,34,w+24,48);x.fillStyle=INK;x.fillText(r,48,68)}
  else cena(x,n,W,SH,SH*.9/120);
  selo(x,n,i+1,W-48-90,40+108,1);
  x.fillStyle=n.cor;x.fillRect(72,SH+56,96,6);
  pergunta(x,n.p[i],72,SH+90,W-144,H-SH-240,72,36);
  x.strokeStyle='#CFC3AC';x.lineWidth=2;x.setLineDash([10,8]);x.beginPath();x.moveTo(0,H-120);x.lineTo(W,H-120);x.stroke();x.setLineDash([]);
  x.fillStyle='#6B6358';x.font=MONO(22);x.textAlign='left';x.fillText('Responde com uma história, não com uma palavra.',72,H-58);
  x.fillStyle=INK;x.font=SLAB(34);x.textAlign='right';x.fillText('Carta a carta',W-72,H-56);
  return moldura(cv,x);
}

// pré-visualização de link 1200×630; sem i, é a capa do site
export function previa(n,i,texto=n.p[i],il=null){
  if(il)return previaIlustrada(n,i,texto,il);
  const W=1200,H=630,E=480,[cv,x]=tela(W,H);
  cena(x,n,E,H,2.4,i==null?'120 perguntas':n.nome);
  if(i!=null)selo(x,n,i+1,E-28-72,28+87,.8);
  x.fillStyle=n.cor;x.fillRect(E+56,70,96,6);
  pergunta(x,texto,E+56,110,W-E-112,H-220,56,30);
  x.fillStyle=INK;x.font=SLAB(30);x.fillText('Carta a carta',E+56,H-48);
  x.fillStyle='#6B6358';x.font=MONO(22);x.textAlign='right';x.fillText('CARTA-A-CARTA.WEB.APP',W-56,H-50);
  return moldura(cv,x);
}

// com ilustração: a imagem enche o fundo e a pergunta fica no terço direito, que a ilustração deixa em papel
function previaIlustrada(n,i,texto,il){
  const W=1200,H=630,E=770,[cv,x]=tela(W,H);
  const h=W*il.height/il.width;x.drawImage(il,0,(H-h)/2,W,h);
  x.fillStyle='#F2EBDD';x.fillRect(E,0,W-E,H);
  selo(x,n,i+1,W-40-58,24+70,.64);
  x.fillStyle=INK;x.font=MONO(20);x.fillText(n.nome.toUpperCase(),E+30,52);
  x.fillStyle=n.cor;x.fillRect(E+30,206,80,6);
  pergunta(x,texto,E+30,230,W-E-70,H-330,48,26);
  x.fillStyle=INK;x.font=SLAB(28);x.fillText('Carta a carta',E+30,H-44);
  return moldura(cv,x);
}
