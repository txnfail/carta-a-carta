// Guarda em ilustracoes/ as imagens de um lote descarregado do Gemini: node gemini/guardar-lote.mjs ~/Downloads/cac-lote-N.json
import {readFileSync, writeFileSync, mkdirSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
mkdirSync('ilustracoes',{recursive:true});
for(const f of process.argv.slice(2))for(const [id,url] of Object.entries(JSON.parse(readFileSync(f,'utf8')))){
  if(!url.startsWith('data:image/webp;base64,'))throw new Error(id+': não é webp');
  const [,n,i]=id.split('-');
  writeFileSync(`ilustracoes/c-${n}-${i.padStart(2,'0')}.webp`,Buffer.from(url.split(',')[1],'base64'));
  console.log(id);
}
// o Gemini às vezes devolve a imagem anterior: avisa as repetidas, para as gerar de novo
const vistos={};
for(const f of readdirSync('ilustracoes').sort()){const h=createHash('sha1').update(readFileSync('ilustracoes/'+f)).digest('hex');
  if(vistos[h])console.log('REPETIDA',f,'=',vistos[h]);else vistos[h]=f}
