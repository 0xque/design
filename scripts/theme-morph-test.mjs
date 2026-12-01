import assert from "node:assert/strict";
import {chromium} from "playwright";
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
try{
 const page=await browser.newPage({viewport:{width:1440,height:960}}),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.goto(process.env.TEST_URL||"http://127.0.0.1:18772/",{waitUntil:"networkidle"});
 const link=page.getByRole("link",{name:"GitHub",exact:true}),button=page.getByRole("button",{name:"Light mode",exact:true}),icon=button.locator(".q-theme-morph");
 assert.equal(await link.getAttribute("href"),"https://github.com/0xque/design");
 assert.equal(await link.innerText(),"");assert.ok(await link.locator("path").evaluate(e=>e.getAttribute("d").length>100));
 const measure=el=>el.evaluate(e=>({phase:Number(getComputedStyle(e).getPropertyValue("--q-theme-phase")),radius:parseFloat(getComputedStyle(e.querySelector(".q-theme-disc")).r),cutX:parseFloat(getComputedStyle(e.querySelector(".q-theme-cut")).cx),rays:Number(getComputedStyle(e.querySelector(".q-theme-rays")).opacity)}));
 await page.waitForFunction(()=>document.querySelector(".gallery-theme-toggle")?.hidden===false);
 const initial=await measure(icon);assert.equal(initial.phase,1);assert.equal(initial.rays,0);assert.ok(initial.radius>8);
 await page.locator(".gallery-header").screenshot({path:"/tmp/theme-morph-header-dark.png"});
 const sample=async(el,click)=>{
  await el.evaluate(e=>{
   window.__themeSamples=null;
   const samples=[],body=e.querySelector(".q-theme-body");
   let frame;
   const isPhase=event=>event.target===e&&event.propertyName==="--q-theme-phase";
   function read(){
    const phase=Number(getComputedStyle(e).getPropertyValue("--q-theme-phase"));
    const transform=new DOMMatrix(getComputedStyle(body).transform);
    samples.push({phase,scale:Math.hypot(transform.a,transform.b),reveal:document.documentElement.classList.contains("gallery-theme-reveal")});
    frame=requestAnimationFrame(read);
   }
   function start(event){
    if(!isPhase(event))return;
    e.removeEventListener("transitionrun",start);
    frame=requestAnimationFrame(read);
   }
   function finish(event){
    if(!isPhase(event))return;
    e.removeEventListener("transitionend",finish);
    cancelAnimationFrame(frame);
    window.__themeSamples=samples;
   }
   e.addEventListener("transitionrun",start);
   e.addEventListener("transitionend",finish);
  });
  await click();
  await page.waitForFunction(()=>window.__themeSamples&&!document.documentElement.classList.contains("gallery-theme-reveal"),undefined,{timeout:5000});
  const samples=await page.evaluate(()=>window.__themeSamples);
  assert.ok(samples.some(s=>s.phase>.1&&s.phase<.9&&s.reveal),"no intermediate geometry during reveal");
  assert.ok(samples.some(s=>s.phase<-.01||s.phase>1.01),"expected theme phase to overshoot");
  assert.ok(samples.some(s=>s.scale>1.03),"no physical rebound");
  return samples;
 };
 const lightSamples=await sample(icon,()=>button.click());
 const light=await measure(icon);assert.equal(light.phase,0);assert.ok(light.rays>.99);assert.ok(Math.abs(light.radius-5.3)<.02);assert.ok(Math.abs(light.cutX-25)<.02);
 console.log("Header dark to light:",initial,light,"phase range",Math.min(...lightSamples.map(s=>s.phase)),Math.max(...lightSamples.map(s=>s.phase)));
 await page.locator(".gallery-header").screenshot({path:"/tmp/theme-morph-header-light.png"});
 const dock=page.locator("#proximity-dock");await dock.scrollIntoViewIfNeeded();await page.waitForFunction(()=>!document.querySelector("#proximity-dock astro-island[ssr]"));
 const dockButton=dock.getByRole("button",{name:"Toggle theme"}),dockIcon=dockButton.locator(".q-theme-morph");assert.equal((await measure(dockIcon)).phase,0);
 const ids=await page.locator(".q-theme-morph mask").evaluateAll(es=>es.map(e=>e.id));assert.equal(new Set(ids).size,ids.length,"duplicate SVG mask IDs");
 await dockButton.hover();await page.waitForTimeout(300);
 const darkSamples=await sample(dockIcon,()=>dockButton.click());assert.equal((await measure(dockIcon)).phase,1);assert.equal((await measure(icon)).phase,1);
 console.log("Dock light to dark: phase range",Math.min(...darkSamples.map(s=>s.phase)),Math.max(...darkSamples.map(s=>s.phase)));
 await dock.screenshot({path:"/tmp/theme-morph-dock-dark.png"});
 await page.emulateMedia({reducedMotion:"reduce"});await dockButton.press("Enter");assert.equal((await measure(dockIcon)).phase,0);assert.equal((await measure(icon)).phase,0);assert.equal(await page.locator("html").getAttribute("data-gallery-theme"),"light");
 await page.reload({waitUntil:"networkidle"});assert.equal((await measure(icon)).phase,0);assert.equal(await button.getAttribute("aria-pressed"),"true");
 await page.setViewportSize({width:320,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await button.press("Space");assert.equal((await measure(icon)).phase,1);
 assert.deepEqual(errors,[]);console.log("PASS GitHub icon, both continuous morphs, real geometry overshoot, reduced motion, keyboard, persistence and mobile");
}finally{await browser.close()}
