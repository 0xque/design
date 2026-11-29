import assert from "node:assert/strict";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||"playwright");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
try{
 const base=process.env.TEST_URL||"http://127.0.0.1:18759/";
 const context=await browser.newContext({viewport:{width:1440,height:1000},permissions:["clipboard-read","clipboard-write"]});
 const page=await context.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 const tile=page.locator("#file-disclosure"),detail=tile.locator(".q-file-disclosure"),summary=detail.locator("summary");
 const open=()=>tile.getByRole("button",{name:"Expanded",exact:true}).click();
 const close=()=>tile.getByRole("button",{name:"Collapsed",exact:true}).click();
 const settled=async n=>{await page.waitForFunction(n=>Number(document.querySelector("#file-disclosure .q-file-disclosure").dataset.progress)===n,n);};
 await page.goto(base,{waitUntil:"networkidle"});
 await tile.scrollIntoViewIfNeeded();
 await page.waitForFunction(()=>!document.querySelector("#file-disclosure astro-island[ssr]"));
 assert.equal(await detail.getAttribute("data-theme"),"dark");
 assert.equal(await detail.evaluate(e=>e.open),false);
 assert.equal(await tile.locator(".repro-file-stage").evaluate(e=>getComputedStyle(e).backgroundColor),"rgb(17, 17, 20)");
 await tile.screenshot({path:"/tmp/dark-file-closed.png"});
 await summary.press("Enter");await settled(1);
 assert.equal(await summary.getAttribute("aria-expanded"),"true");
 assert.equal(await summary.evaluate(e=>getComputedStyle(e).outlineColor),"rgb(244, 244, 245)");
 assert.equal(await tile.getByRole("button",{name:"Expanded",exact:true}).getAttribute("aria-pressed"),"true");
 assert.equal(await detail.locator(".q-file-entry").count(),3);
 assert.equal(await detail.locator(".q-file-diff>div").count(),2);
 assert.ok(await detail.locator(".q-file-body").evaluate(e=>e.clientHeight>100));
 await tile.screenshot({path:"/tmp/dark-file-open.png"});
 await detail.getByRole("button",{name:"Copy",exact:true}).click();
 await detail.getByRole("button",{name:"Copied",exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),"trace compare checkout.trace before.json after.json");
 await tile.screenshot({path:"/tmp/dark-file-copy.png"});
 await detail.getByRole("button",{name:"Copy",exact:true}).waitFor();
 await close();await settled(0);
 assert.equal(await detail.evaluate(e=>e.open),false);
 // Reverse the target while geometry is moving, without resetting progress.
 const reversal=await tile.evaluate(async el=>{
  const d=el.querySelector(".q-file-disclosure"),p=()=>Number(d.dataset.progress);
  const choose=name=>[...el.querySelectorAll(".repro-file-controls button")].find(b=>b.textContent===name).click();
  choose("Expanded");for(let i=0;i<60&&p()<.25;i++)await new Promise(requestAnimationFrame);
  const before=p();choose("Collapsed");const immediate=p();await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
  return {before,immediate,next:p()};
 });
 assert.ok(reversal.before>.05&&reversal.before<.9,JSON.stringify(reversal));assert.equal(reversal.immediate,reversal.before);assert.ok(Math.abs(reversal.next-reversal.before)<.35);
 await settled(0);await open();await settled(1);assert.equal(await detail.evaluate(e=>e.open),true);
 // The ruler is now a standalone specimen, with no mock disclosure or document.
 assert.equal(await page.locator("#reading-ruler .q-file-disclosure").count(),0);
 for(const width of [390,320]){
  await page.setViewportSize({width,height:844});
  await page.reload({waitUntil:"networkidle"});await tile.scrollIntoViewIfNeeded();await open();await settled(1);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.ok(await detail.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await tile.screenshot({path:"/tmp/dark-file-"+width+".png"});
 }
 await page.emulateMedia({reducedMotion:"reduce"});await page.reload({waitUntil:"networkidle"});await tile.scrollIntoViewIfNeeded();await open();await settled(1);await close();await settled(0);
 assert.deepEqual(errors,[]);
 console.log("PASS dark file disclosure: keyboard, controlled state, real clipboard, reset feedback, interrupted springs, mobile and reduced motion");
}finally{await browser.close()}
