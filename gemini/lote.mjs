// Imprime o script a colar na página do Gemini para gerar um lote.
// Uso: node gemini/lote.mjs 20      -> as próximas 20 cartas de data/fila-ilustracoes.txt que ainda não têm imagem
//      node gemini/lote.mjs c-1-30 c-2-4   -> estas cartas
import {readFileSync, readdirSync} from 'node:fs';
const T=JSON.parse(readFileSync('data/ilustracoes.json','utf8'));
const tem=new Set(readdirSync('ilustracoes').map(f=>f.replace(/^c-(\d)-0?(\d+)\.webp$/,'c-$1-$2')));
const args=process.argv.slice(2);
const ids=/^\d+$/.test(args[0]??'')
  ?readFileSync('data/fila-ilustracoes.txt','utf8').split('\n').filter(i=>i&&!tem.has(i)).slice(0,+args[0])
  :args;
for(const i of ids)if(!T[i])throw new Error('sem tema em data/ilustracoes.json: '+i);
process.stdout.write(readFileSync('gemini/gerar-lote.js','utf8').replace('FILA',JSON.stringify(ids.map(i=>[i,T[i]]))));
