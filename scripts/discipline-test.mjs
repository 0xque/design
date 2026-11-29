import assert from "node:assert/strict";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||"playwright");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 const base=process.env.TEST_URL||"http://127.0.0.1:18750/";
 await page.goto(base,{waitUntil:"networkidle"});
 const github=page.getByRole("link",{name:"GitHub",exact:true});
 assert.equal(await github.getAttribute("href"),"https://github.com/0xque/design");
 const githubColors=await github.evaluate(el=>{const s=getComputedStyle(el);return [s.color,s.backgroundColor,s.borderColor]});
 assert.deepEqual(githubColors,["rgb(228, 228, 231)","rgb(36, 36, 39)","rgb(102, 102, 109)"]);
 assert.equal(await page.getByRole("link",{name:"Download library source",exact:true}).getAttribute("href"),"/library/source.tar.gz");
 await page.waitForFunction(()=>document.documentElement.classList.contains("lenis"));
 await page.mouse.move(8,150);await page.mouse.wheel(0,380);
 const steps=await page.evaluate(async()=>{const frames=[];for(let i=0;i<18;i++){await new Promise(requestAnimationFrame);frames.push(scrollY)}return frames});
 assert.ok(new Set(steps.filter(y=>y>10&&y<370)).size>2,JSON.stringify(steps));
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.waitForFunction(()=>!document.documentElement.classList.contains("lenis"));
 await page.getByRole("link",{name:"Skip to components",exact:true}).focus();
 await page.keyboard.press("Enter");await page.waitForURL("**/#overview");
 await page.emulateMedia({reducedMotion:"no-preference"});
 await page.waitForFunction(()=>document.documentElement.classList.contains("lenis"));
 const ids=["motion","input","spatial-ui","typography","data","materials"];
 assert.deepEqual(await page.locator(".gallery-discipline").evaluateAll(els=>els.map(el=>el.id)),ids);
 assert.deepEqual(await page.locator(".discipline-nav a").evaluateAll(els=>els.map(el=>el.hash)),ids.map(id=>"#"+id));
 assert.equal(await page.locator(".gallery-tile").count(),59);
 assert.equal(await page.locator("a[href=\"/examples/parallax/\"],a[href=\"/orchard/\"],#foil-wordmark,.q-foil").count(),0);
 for(const id of ids){
   await page.locator('.discipline-nav a[href="#'+id+'"]').click();
   await page.waitForTimeout(1100);
   assert.equal(await page.locator('.discipline-nav a[href="#'+id+'"]').getAttribute("aria-current"),"location",id);
   const tileCount=await page.locator("#"+id+" .gallery-tile").count();
   assert.ok(tileCount>=1);
   if(id==="materials")assert.equal(tileCount,4);
   assert.equal(await page.locator("#"+id+" .discipline-count").textContent(),String(tileCount).padStart(2,"0"));
 }
 await page.locator('.discipline-nav a[href="#motion"]').click();await page.waitForTimeout(1100);
 await page.screenshot({path:"/tmp/physics-categories-desktop.png"});
 for(const width of [390,320]){
  await page.setViewportSize({width,height:844});await page.reload({waitUntil:"networkidle"});await page.locator('.discipline-nav a[href="#materials"]').click();await page.waitForTimeout(1100);
  assert.equal(await page.locator('.discipline-nav a[href="#materials"]').getAttribute("aria-current"),"location");
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width+"px horizontal overflow");
 }
 assert.deepEqual(errors,[]);
 console.log("PASS all six categories, 59 specimens, sticky navigation, counts and mobile layout");
}finally{await browser.close()}
