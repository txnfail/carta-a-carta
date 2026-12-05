// Gera o site estático em dist/: página principal, uma página por carta e a pré-visualização de cada uma.
import {readFileSync, writeFileSync, mkdirSync, rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {previa} from './desenho.mjs';

const SITE='https://carta-a-carta.web.app';
const NIVEIS=JSON.parse(readFileSync('data/perguntas.json','utf8'));
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');

function pagina(titulo,desc,url,img){
  const [t,d]=[esc(titulo),esc(desc)];
  return modelo.replace('<!--META-->',`<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Carta a carta">
<meta property="og:locale" content="pt_PT">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`);
}

rmSync('dist',{recursive:true,force:true});
for(const d of ['c','og'])mkdirSync('dist/'+d,{recursive:true});
// nome com impressão digital: uma versão nova nunca fica presa na cache do telemóvel
const ficheiro=(ext,txt)=>{const f=`app.${createHash('sha1').update(txt).digest('hex').slice(0,8)}.${ext}`;writeFileSync('dist/'+f,txt);return '/'+f};
const css=ficheiro('css',readFileSync('src/app.css','utf8'));
const js=ficheiro('js',`const NIVEIS=${JSON.stringify(NIVEIS)};\n`+readFileSync('src/app.js','utf8'));
const modelo=readFileSync('src/index.html','utf8').replace('/app.css',css).replace('/app.js',js);

const lema='Perguntas para trocar à distância, uma carta de cada vez.';
writeFileSync('dist/og/capa.png',previa(NIVEIS[1],null,lema));
writeFileSync('dist/index.html',pagina('Carta a carta',lema,SITE+'/',SITE+'/og/capa.png'));

for(const n of NIVEIS)n.p.forEach((t,i)=>{
  const k=`${n.id}-${String(i+1).padStart(2,'0')}`; // c-1-7 sai em /c/1-07
  writeFileSync(`dist/og/c-${k}.png`,previa(n,i));
  writeFileSync(`dist/c/${k}.html`,pagina(`Carta a carta · ${n.nome} ${k.slice(2)}`,t,`${SITE}/c/${k}`,`${SITE}/og/c-${k}.png`));
});
console.log(`dist/: ${NIVEIS.reduce((s,n)=>s+n.p.length,0)} cartas`);
