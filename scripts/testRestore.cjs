const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const origin=(process.env.SLOP_URL||'http://127.0.0.1:9138').replace(/\/$/,'');
const key='slop_factory_tycoon_v1';
(async()=>{
  for(const engine of [chromium,webkit]){
    const mobile=engine===webkit;
    const browser=await engine.launch();
    try {
      const page=await browser.newPage({viewport:mobile?{width:320,height:568}:{width:1280,height:800},hasTouch:mobile,isMobile:mobile});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(origin+'/#factory-shift');
      await page.getByRole('button',{name:/BOOT SLOP OS/}).waitFor();
      assert.equal(await page.getByRole('button',{name:/Play Factory Shift/}).count(),0);
      await page.getByRole('button',{name:/BOOT SLOP OS/}).click();
      await page.getByRole('button',{name:/GENERATE SLOP/}).first().click();
      await page.getByText('Posted · 1 copy sent to intake',{exact:true}).waitFor();
      const show=p=>p.evaluate(key=>{dispatchEvent(new Event('beforeunload'));return JSON.parse(localStorage.getItem(key))},key);
      let saved=await show(page);
      assert.equal(saved.clicks,1);
      saved.strategy.queue=[12,12,12,12];
      saved.heat=60;
      await page.addInitScript(({key,saved})=>{
        if(!sessionStorage.getItem('loadedTestBacklog')){
          localStorage.setItem(key,JSON.stringify(saved));sessionStorage.setItem('loadedTestBacklog','1');
        }
      },{key,saved});
      await page.reload();
      await page.getByRole('button',{name:/GENERATE SLOP/}).first().click();
      await page.getByText(/Posted · (intake full|only part fit)/).waitFor();
      await page.getByRole('button',{name:/Open Factory Cam/}).click();
      await page.getByRole('navigation',{name:'Factory desk'}).waitFor();
      await page.getByRole('button',{name:'FEED',exact:true}).click();
      await page.getByRole('button',{name:'Meme press',exact:true}).waitFor();
      await page.reload();
      assert.equal((await show(page)).clicks,2);
      assert.deepEqual(errors,[]);
      console.log(engine.name(),'original boot from old bookmark; posting, real backlog, Cam shortcut, Feed and existing save pass');
    }finally{await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
