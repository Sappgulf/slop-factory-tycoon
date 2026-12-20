const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const host=process.env.SLOP_URL||'http://127.0.0.1:9152';
const out=process.env.SLOP_SCREENSHOTS;
if(out)mkdirSync(out,{recursive:true});
const key='slop_factory_tycoon_v1';
const moods=['smug','sweating','panic','cool','crying','glitch','money','sleepy'];
(async()=>{
 for(const [browserType,width,height] of [[chromium,1280,800],[webkit,1280,800],[webkit,320,568],[webkit,844,390]]){
  const b=await browserType.launch();
  try{
   const mobile=width<900;
   const errors=[];
   for(const mood of mobile?['smug','panic']:moods){
    const p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
    p.setDefaultTimeout(6500);
    p.on('pageerror',error=>errors.push(error.message));
    await p.addInitScript(({key,mood})=>localStorage.setItem(key,JSON.stringify({version:1,needsClassPick:false,seed:'SLOPPY-ART',sloppyMood:mood,sloppyTimer:600,
      sloppyLine:'Sloppy screenshot test. Still on the clock.',eventCooldown:500,lastSavedAt:Date.now()})),{key,mood});
    await p.goto(host);
    const button=p.getByRole('button',{name:'Ask Sloppy for advice'});
    const art=button.locator('svg[data-sloppy-mood]');
    assert.equal(await art.getAttribute('data-sloppy-mood'),mood);
    assert.equal(await art.getAttribute("data-sloppy-style"),"pixel-gremlin");
    if(!mobile)assert.equal(await art.locator("[data-part=paperclip]").count(),1);
    assert.equal(await art.locator('[data-part="ears"]').count(),1);
    const rect=await button.boundingBox();
    assert(rect&&rect.x>=0&&rect.y>=0&&rect.x+rect.width<=width+1&&rect.y+rect.height<=height+1);
    if(!mobile)assert.equal(await art.evaluate(el=>getComputedStyle(el).animationName),'none','reduced motion disables the alert movement');
    if(out)await button.screenshot({path:`${out}/${browserType.name()}-${width}-${mood}.png`});
    if(mood==='smug'){
      if(mobile)await button.tap();else {await button.focus();await p.keyboard.press('Enter');}
      await p.waitForFunction(()=>!document.body.innerText.includes('Sloppy screenshot test.'));
    }
    await p.close();
   }
   assert.deepEqual(errors,[]);
   console.log(browserType.name(),width+'x'+height,'Sloppy expressions, in-bounds controls, reduced motion and advice passed');
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
