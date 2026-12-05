// Testes de ponta a ponta sobre dist/ (corre `npm run build` antes). Uso: npm test
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync, existsSync} from 'node:fs';
import assert from 'node:assert/strict';

const TIPOS={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',png:'image/png'};
// como o GitHub Pages: /c/1-07 serve c/1-07.html
const srv=createServer((req,res)=>{
  let f='dist'+new URL(req.url,'http://x').pathname;
  if(f.endsWith('/'))f+='index.html';
  if(!existsSync(f)&&existsSync(f+'.html'))f+='.html';
  if(!existsSync(f)){res.writeHead(404).end();return}
  res.writeHead(200,{'content-type':TIPOS[f.split('.').pop()]}).end(readFileSync(f));
}).listen(0);
const BASE='http://localhost:'+srv.address().port;
const NIVEIS=JSON.parse(readFileSync('data/perguntas.json','utf8'));
const guardado=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);

// 1. Meta tags OG e imagens geradas
for(const [k,n,i] of [['1-07',0,6],['2-18',1,17],['3-40',2,39]]){
  const h=readFileSync(`dist/c/${k}.html`,'utf8');
  const og=p=>h.match(new RegExp(`<meta property="og:${p}" content="([^"]*)"`))?.[1];
  assert.equal(og('description'),NIVEIS[n].p[i].replace(/&/g,'&amp;'));
  assert.equal(og('title'),`Carta a carta · ${NIVEIS[n].nome} ${k.slice(2)}`);
  assert.equal(og('url'),`https://7let.com/c/${k}`);
  assert.equal(og('image'),`https://7let.com/og/c-${k}.png`);
  for(const [f,w,a] of [[`og/c-${k}.png`,1200,630],[`cartas/c-${k}.png`,1000,1400]]){
    const b=readFileSync('dist/'+f); // IHDR: largura e altura
    assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[w,a],f);
    assert(b.length<300_000,f+' pesa demais para a pré-visualização do WhatsApp');
  }
}
assert(!readFileSync('dist/app.js','utf8').includes('claude.ai'),'URL do artefacto');

const browser=await chromium.launch();
for(const [nome,viewport] of [['telemóvel',{width:390,height:844}],['computador',{width:1280,height:800}]]){
  const ctx=await browser.newContext({viewport});
  await ctx.route('https://wa.me/**',r=>r.fulfill({body:'ok'}));
  const p=await ctx.newPage();
  const erros=[];p.on('pageerror',e=>erros.push(e));
  const txt=id=>p.locator('#'+id).textContent();

  // tirar
  await p.goto(BASE+'/');
  assert.equal(await p.locator('#niveis [aria-pressed=true]').textContent(),'Misturar');
  assert(await p.locator('#enviar').isHidden());
  await p.click('#tirar');
  await p.waitForSelector('#carta.virada');
  const primeira=await txt('texto');assert(primeira);
  assert.equal(await txt('enviar'),'Enviar');
  assert(await p.locator('#enviar.principal').isVisible());

  // todas as perguntas cabem no postal
  await p.waitForTimeout(700);await p.evaluate(()=>document.fonts.ready);
  const fora=await p.evaluate(ps=>ps.filter(t=>{
    texto.textContent=t;
    return corpo.scrollHeight>corpo.clientHeight||texto.scrollWidth>texto.clientWidth;
  }),NIVEIS.flatMap(n=>n.p));
  assert.deepEqual(fora,[],'não cabem no postal');
  await p.evaluate(t=>{texto.textContent=t},primeira);

  // passar
  await p.click('#passar');
  await p.waitForFunction(t=>texto.textContent!==t&&carta.classList.contains('virada'),primeira);
  assert.deepEqual(await guardado(p,'cac-usadas')??[],[]);

  // enviar (fallback wa.me)
  await p.fill('#nome','Zé');
  const enviada=await txt('texto');
  const [wa]=await Promise.all([p.waitForEvent('popup'),p.click('#enviar')]);
  const msg=new URL(wa.url()).searchParams.get('text');
  assert(msg.includes(`«${enviada}»`)&&msg.includes('(Zé)'),msg);
  const id=msg.match(/https:\/\/7let\.com\/c\/(\d)-(\d\d)$/);assert(id,msg);
  await p.waitForFunction(()=>aviso.textContent==='Carta enviada');
  assert.deepEqual(await guardado(p,'cac-usadas'),[`c-${id[1]}-${+id[2]}`]);
  assert.equal(await txt('historico'),'Enviada'+enviada);
  assert(await p.locator('#enviar').isHidden());

  // enviar com a Web Share API (simulada)
  await p.evaluate(()=>{navigator.canShare=d=>d.files?.[0]?.type==='image/png';navigator.share=async d=>{window.partilha=d}});
  await p.click('#tirar');
  await p.waitForFunction(()=>aviso.textContent==='A tua carta para enviar');
  await p.waitForTimeout(300); // a imagem chega em segundo plano
  await p.click('#enviar');
  await p.waitForFunction(()=>aviso.textContent==='Carta enviada');
  const part=await p.evaluate(()=>({nome:partilha.files[0].name,tam:partilha.files[0].size,text:partilha.text}));
  assert.match(part.nome,/^carta-\d-\d\d\.png$/);assert(part.tam>10_000);
  assert.match(part.text,/https:\/\/7let\.com\/c\/\d-\d\d$/);

  // abrir uma carta recebida (página própria e link antigo)
  await p.goto(BASE+'/c/3-40');
  await p.waitForSelector('#postmark.on');
  assert.equal(await txt('texto'),NIVEIS[2].p[39]);
  assert.equal(await txt('aviso'),'Recebeste uma pergunta');
  assert((await guardado(p,'cac-usadas')).includes('c-3-40'));
  assert((await txt('historico')).startsWith('Recebida'+NIVEIS[2].p[39]));
  await p.goto(BASE+'/#c-1-7');
  await p.waitForSelector('#postmark.on');
  assert.equal(await txt('texto'),NIVEIS[0].p[6]);
  await p.click('#tirar'); // depois de receber, tira-se outra para devolver
  await p.waitForFunction(()=>aviso.textContent==='A tua carta para enviar');

  // perguntas próprias
  await p.fill('#nova','Qual é a tua pergunta de teste?');
  await p.selectOption('#novaNivel','3');
  await p.click('#juntar');
  assert.match(await txt('minhas'),/pergunta de teste\? \(Reflexões\)/);
  await p.reload();
  assert.match(await txt('minhas'),/pergunta de teste/);
  assert.equal(await p.inputValue('#nome'),'Zé');
  assert.match(await txt('restam'),/ DE 121 CARTAS$/);

  // recomeçar
  await p.click('#recomecar');await p.click('#recomecar');
  assert.deepEqual(await guardado(p,'cac-usadas'),[]);
  assert.equal(await txt('historico'),'Ainda não trocaram nenhuma carta.');
  assert.equal(await txt('restam'),'121 DE 121 CARTAS');

  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'scroll horizontal');
  assert.deepEqual(erros,[]);
  await p.goto(BASE+'/c/2-18');await p.waitForSelector('#postmark.on');await p.waitForTimeout(900);
  await p.screenshot({path:`dist/teste-${viewport.width}.png`});
  await ctx.close();
  console.log('ok',nome);
}
await browser.close();srv.close();
