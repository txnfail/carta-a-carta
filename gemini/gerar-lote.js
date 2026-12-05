// Corre na página do Gemini: gera uma imagem por tema, em sequência, e guarda-as reduzidas em window.__cac
window.__cac={fila:FILA,feitos:{},erro:null,fim:false};
(async()=>{
  const ESTILO="Generate an image. Illustration in the style of a 1970s school science textbook: flat screen-printed inks on cream paper (#F2EBDD), bold dark ink outlines (#1F1B16), only these colours: ochre #C9922E, teal #2F6B6A, brick red #B5402E. Subtle halftone dot texture, no gradients, no shadows, no text, letters or numbers anywhere. Wide 16:9 format. Composition: the subject sits in the left two-thirds of the frame; the right third is plain empty cream paper. Subject: ";
  const esperar=ms=>new Promise(r=>setTimeout(r,ms));
  const grandes=()=>[...document.querySelectorAll('img')].filter(i=>i.naturalWidth>500);
  try{
  for(const [id,tema] of __cac.fila){
    const vistas=new Set(grandes().map(i=>i.src));
    const nova=()=>grandes().find(i=>!vistas.has(i.src)&&i.complete);
    while(!document.querySelector('.ql-editor'))await esperar(500);
    const ed=document.querySelector('.ql-editor');ed.focus();
    document.execCommand('insertText',false,ESTILO+tema);
    await esperar(400);
    let w=0;while(!document.querySelector('button[aria-label="Send message"]')&&w<120){await esperar(1000);w++}// a resposta anterior pode ainda estar a acabar
    document.querySelector('button[aria-label="Send message"]').click();
    let t=0;while(!nova()&&t<150){await esperar(1000);t++}
    if(!nova()){__cac.erro=id+': sem imagem. '+(document.querySelector('model-response:last-of-type')?.innerText||'').slice(-300);break}
    await esperar(2500);
    const i=nova()||grandes().at(-1);
    const c=document.createElement('canvas');c.width=1200;c.height=Math.round(1200*i.naturalHeight/i.naturalWidth);
    c.getContext('2d').drawImage(i,0,0,c.width,c.height);
    __cac.feitos[id]=c.toDataURL('image/webp',.86);
    await esperar(2000);
  }}catch(e){__cac.erro='excepção: '+e.message}
  __cac.fim=true;
})();
'a correr: '+__cac.fila.length
