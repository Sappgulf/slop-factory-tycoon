import { MEMES, type PostedMeme } from '../game/memes';

function wrap(ctx:CanvasRenderingContext2D,text:string,width:number,max:number) {
  const lines:string[]=[]; let line='';
  for (const word of text.replace(/\s+/g,' ').split(' ')) {
    const next=line?line+' '+word:word;
    if(line&&ctx.measureText(next).width>width){lines.push(line);line=word;}
    else line=next;
  }
  if(line)lines.push(line);
  if(lines.length>max) lines.splice(max,Infinity);
  return lines.map((s,i)=>{
    if(i===max-1 || ctx.measureText(s).width>width){
      while(s&&ctx.measureText(s+'…').width>width)s=s.slice(0,-1);
      if(s.length<lines[i].length || (i===max-1&&s!==text&&lines.join(' ')!==text)) return s+'…';
    }
    return s;
  });
}

export async function saveMemePNG(svg:SVGSVGElement,m:PostedMeme) {
  const copy=svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute('xmlns','http://www.w3.org/2000/svg');
  copy.setAttribute('width','960');
  copy.setAttribute('height','336');
  const artUrl=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'}));
  try{
    const img=new Image();
    await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=reject;img.src=artUrl;});
    const canvas=document.createElement('canvas');
    canvas.width=960;canvas.height=589;
    const ctx=canvas.getContext('2d');
    if(!ctx)throw new Error('Canvas unavailable');
    const def=MEMES[m.kind];
    ctx.fillStyle='#f9f1d1';ctx.fillRect(0,0,960,589);
    ctx.fillStyle=def.ink;ctx.fillRect(0,0,960,54);ctx.fillRect(0,547,960,42);
    ctx.fillStyle='#fff3c6';ctx.font='bold 21px monospace';ctx.fillText('SLOP FORUMS / '+def.badge,26,35);
    ctx.drawImage(img,0,54,960,336);
    ctx.fillStyle='#251f26';ctx.font='bold 32px monospace';ctx.fillText(def.captions[m.caption],26,437);
    ctx.font='22px monospace';wrap(ctx,'“'+m.quote+'”',908,3).forEach((line,i)=>ctx.fillText(line,26,470+i*26));
    ctx.fillStyle='#fff3c6';ctx.font='17px monospace';ctx.fillText('CROP FROM '+m.handle.toUpperCase(),26,575,650);
    ctx.textAlign='right';ctx.fillText(m.trend?'★ ON TREND':def.label,930,575);
    const file=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG unavailable')),'image/png'));
    const url=URL.createObjectURL(file);
    const link=document.createElement('a');
    link.href=url;link.download='slop-'+m.kind+'.png';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  }finally{URL.revokeObjectURL(artUrl);}
}
