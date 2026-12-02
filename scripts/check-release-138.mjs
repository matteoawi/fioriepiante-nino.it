import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const {chromium,devices}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.env.NINO_CHECK_URL||'http://127.0.0.1:4187/';
const output=process.env.NINO_CHECK_OUTPUT||'output/release-138';
mkdirSync(output,{recursive:true});
const report={url,checkedAt:new Date().toISOString(),layouts:[]},browser=await chromium.launch();
try{
  // Hold a real page image open. TikTok must start while window.load is still
  // pending, not merely before the visitor scrolls to the section.
  const context=await browser.newContext(),page=await context.newPage();
  let releaseImage,heldImage=false,started;
  const imageGate=new Promise(resolve=>releaseImage=resolve);
  await page.route('**/*',async route=>{
    const request=route.request();
    if(!heldImage&&request.resourceType()==='image'&&request.url().startsWith(new URL(url).origin)){
      heldImage=true;await imageGate;
    }
    if(request.url()==='https://www.tiktok.com/embed.js'){
      started=await page.evaluate(()=>({state:document.readyState,scroll:scrollY,time:performance.now()}));
      return route.fulfill({contentType:'application/javascript',body:'window.ninoFixtureTikTokStarted=true;'});
    }
    return route.continue();
  });
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.ninoFixtureTikTokStarted===true,{},{timeout:2000});
  assert.ok(heldImage);assert.equal(started.state,'interactive');assert.equal(started.scroll,0);
  report.earlyLoad=started;releaseImage();await context.close();
  for(const [width,height]of [[1440,1000],[768,1024],[390,844],[320,568]]){
    const c=await browser.newContext({...width<750?devices['Pixel 5']:{},viewport:{width,height}}),p=await c.newPage();
    await p.goto(url,{waitUntil:'domcontentloaded'});
    assert.equal(await p.locator('meta[name="site-version"]').getAttribute('content'),'1.3.8');
    assert.equal(await p.locator('footer a[href="#top"]').count(),0);
    assert.equal(await p.locator('#scrollTopBtn').count(),1);
    await p.locator('#sedi').scrollIntoViewIfNeeded();
    await p.waitForFunction(()=>[...document.querySelectorAll('.locMedia img')].every(i=>i.complete&&i.naturalWidth>0));
    await p.locator('.locMedia img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const locations=await p.locator('.loc').evaluateAll(cards=>cards.map(card=>{
      const img=card.querySelector('img'),rect=card.getBoundingClientRect();return{href:card.href,title:card.querySelector('h3').innerText,
        source:img.currentSrc,width:img.naturalWidth,height:img.naturalHeight,ratio:img.getBoundingClientRect().width/img.getBoundingClientRect().height,
        inside:rect.left>=0&&rect.right<=innerWidth+1};
    }));
    assert.equal(locations.length,3);assert.equal(new Set(locations.map(x=>x.source)).size,3);
    assert.ok(locations.every(x=>x.inside&&x.href.startsWith('https://maps.app.goo.gl/')&&Math.abs(x.ratio-1.5)<.02));
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await p.locator('#sedi').screenshot({path:`${output}/${width}-locations.png`,scale:'css'});
    await p.locator('footer').screenshot({path:`${output}/${width}-footer.png`,scale:'css'});
    report.layouts.push({width,height,locations});await c.close();
  }
  writeFileSync(`${output}/report.json`,JSON.stringify(report,null,2));
  console.log(JSON.stringify({earlyLoad:report.earlyLoad,widths:report.layouts.map(x=>x.width)}));
}finally{await browser.close()}
