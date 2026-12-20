const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync,readFileSync}=require('node:fs');
const url=process.env.SLOP_URL||'http://127.0.0.1:9115';
const out=process.env.SLOP_SCREENSHOTS;
const key='slop_factory_tycoon_v1';
if(out)mkdirSync(out,{recursive:true});
const button=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
const save=(page)=>page.evaluate(k=>{dispatchEvent(new Event('beforeunload'));return JSON.parse(localStorage.getItem(k))},key);
(async()=>{
 for(const [engine,w,h] of [[chromium,1280,800],[webkit,320,568],[webkit,844,390]]){
  const browser=await engine.launch();
  try{
   const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:engine===webkit,isMobile:engine===webkit});
   p.setDefaultTimeout(8000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.copiedMeme=text}}}));
   await p.clock.install();
   await p.goto(url);
   await button(p,/BOOT SLOP OS/).click();
   await button(p,'FEED').click();
   await p.getByLabel('Cursed wire').waitFor();
   const nav=p.getByRole('navigation',{name:'Forums sections'});
   await button(nav,'Meme press').click();
   const press=p.getByLabel('Meme press',{exact:true});
   const labels=[['LISTING','Cursed Marketplace Listing'],['APOLOGY','Fake Corporate Apology'],['CLAPBACK','Forum Clapback']];
   for(const [mode,name] of labels){
    await button(press,mode).click();
    const art=press.getByRole('img',{name,exact:true});
    assert(await art.isVisible());
    const bounds=await art.boundingBox();
    assert(bounds && bounds.width>=180 && bounds.height/bounds.width>.6);
   }
   await press.getByLabel('Caption',{exact:true}).selectOption('1');
   assert(await press.getByText('Read the post. It was one sentence.',{exact:true}).count()>=1);
   if(out)await p.screenshot({path:`${out}/press-${engine.name()}-${w}.png`});
   await button(press,'PRINT MEME').click();
   const printed=await save(p);
   assert.equal(printed.memeDesk.published,1);
   assert.equal(printed.memeDesk.archive[0].caption,1);
   assert.equal(printed.memeDesk.archive[0].kind,'deepfried');
   assert(printed.strategy.operations.dirtyAtDock>0 && printed.heat>=8);
   await p.getByText('Meme published · check the factory queue.').waitFor();
   await p.getByText('Read the post. It was one sentence.',{exact:true}).first().waitFor();
   if(out)await p.screenshot({path:`${out}/feed-${engine.name()}-${w}.png`});
   await button(nav,'Folder (1)').click();
   await button(p,'Copy meme caption').click();
   assert.match(await p.evaluate(()=>window.copiedMeme),/Read the post. It was one sentence./);
   const downloadP=p.waitForEvent('download',{timeout:8000});
   await button(p,'Save PNG').click();
   const file=await downloadP;
   assert.equal(file.suggestedFilename(),'slop-forum-clapback.png');
   const data=readFileSync(await file.path());
   assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a');
   assert.equal(data.readUInt32BE(16),1280);
   assert.equal(data.readUInt32BE(20),828);
   assert(data.length>20_000, 'export includes the illustrated composition');
   const color=await p.evaluate(async base64=>{
    const img=new Image();
    await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src='data:image/png;base64,'+base64});
    const c=document.createElement('canvas'); c.width=img.width;c.height=img.height;
    const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
    return [...ctx.getImageData(6,6,1,1).data];
   },data.toString('base64'));
   assert.deepEqual(color,[79,27,66,255],'actual PNG starts with the exact poster artwork');
   await button(p,'Original post').click();
   await p.getByText('Showing the original post.',{exact:true}).waitFor();
   await p.waitForFunction(()=>document.activeElement?.dataset.feedPost && document.activeElement.innerText.includes('@mom_real'));
   await p.clock.runFor(8200);
   const after=await save(p);
   assert(after.strategy.operations.badShipped>=1.9);
   await p.reload();
   await button(p,'FEED').click();
   await button(nav,'Folder (1)').click();
   await p.getByText('Read the post. It was one sentence.',{exact:true}).first().waitFor();
   await button(p,'Original post').click();
   await p.waitForFunction(()=>document.activeElement?.dataset.feedPost && document.activeElement.innerText.includes('@mom_real'));
   assert.equal((await save(p)).memeDesk.published,1);
   assert.deepEqual(errors,[]);
   console.log(engine.name(),w+'x'+h,'meme format rendered, caption selected, actual dirty cargo shipped, copy and archive reload OK');
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1})
