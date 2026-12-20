const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const url=process.env.SLOP_URL||'http://127.0.0.1:9158';
const key='slop_factory_tycoon_v1';
async function test(engine,width,height){
 const mobile=width<900,b=await engine.launch();
 try{
  const p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  p.setDefaultTimeout(6500);
  await p.addInitScript(k=>localStorage.setItem(k,JSON.stringify({version:1,needsClassPick:false,seed:'START-APP-NAMES',era:7,maxEraReached:7,dir:98,mutinyResolved:true,eventCooldown:900,lastSavedAt:Date.now()})),key);
  await p.goto(url);
  const start=p.getByRole('button',{name:'SLOP',exact:true});
  await start.click();
  const menu=p.getByRole('navigation',{name:'Slop OS Start'});
  for(const name of ['Post & browse','Run the factory','Progress & extras','Desktop controls']){
   await menu.getByRole('heading',{name,exact:true}).waitFor();
  }
  const target=menu.getByRole('button',{name:/Posting desk NOTEPAD_POST.TXT/});
  assert(await target.isVisible());
  const cash=menu.getByRole('button',{name:/Cash chart MRR_PAINT.BMP/});
  await cash.scrollIntoViewIfNeeded();
  if(mobile){assert((await cash.boundingBox()).height>=44);await cash.tap();}else await cash.click();
  await p.locator('main .win-titlebar').getByText('MRR_PAINT.BMP',{exact:true}).waitFor();
  await start.click();
  const settings=menu.getByRole('button',{name:'Settings & Save',exact:true});
  await settings.scrollIntoViewIfNeeded();
  await settings.click();
  await p.getByRole('dialog',{name:'Settings and save'}).waitFor();
  console.log(engine.name(),width+'x'+height,'grouped app names, old filenames and Settings navigation passed');
 }finally{await b.close();}
}
(async()=>{await test(chromium,1280,800);await test(webkit,320,568);await test(webkit,844,390)})().catch(e=>{console.error(e);process.exitCode=1});
