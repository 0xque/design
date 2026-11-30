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
  await page.evaluate(()=>{window.__themeSamples=[];window.__sampleRunning=true});
  const handle=await el.elementHandle();
  // Keep the actual transition object without disturbing live rendering. A busy
  // CI compositor can skip every RAF inside the short overshoot interval.
  await page.evaluate(e=>{
   window.__themeTransition=null;
   const capture=event=>{
    if(event.target!==e||event.propertyName!=="--q-theme-phase")return;
    e.removeEventListener("transitionrun",capture);
    window.__themeTransition=e.getAnimations().find(value=>value.transitionProperty==="--q-theme-phase");
   };
   e.addEventListener("transitionrun",capture);
  },handle);
  await page.evaluate(e=>{const start=performance.now();function read(now){const c=getComputedStyle(e),disc=getComputedStyle(e.querySelector(".q-theme-disc")),cut=getComputedStyle(e.querySelector(".q-theme-cut"));window.__themeSamples.push({t:now-start,phase:Number(c.getPropertyValue("--q-theme-phase")),radius:parseFloat(disc.r),cutX:parseFloat(cut.cx),scale:Math.hypot(new DOMMatrix(getComputedStyle(e.querySelector(".q-theme-body")).transform).a,new DOMMatrix(getComputedStyle(e.querySelector(".q-theme-body")).transform).b),reveal:document.documentElement.classList.contains("gallery-theme-reveal")});if(window.__sampleRunning&&now-start<1200)requestAnimationFrame(read)}requestAnimationFrame(read)},handle);
  await click();
  await page.waitForFunction(()=>!document.documentElement.classList.contains("gallery-theme-reveal"));
  await page.waitForTimeout(650);
  const live=await page.evaluate(()=>{window.__sampleRunning=false;return window.__themeSamples});
  assert.ok(live.some(s=>s.phase>.1&&s.phase<.9&&s.reveal),"no intermediate geometry during reveal");
  // Seek the completed, observed transition only after the live reveal check.
  // This inspects real computed SVG geometry without pausing the user animation.
  const curve=await page.evaluate(e=>{
   const animation=window.__themeTransition,samples=[];
   if(!animation)return samples;
   const duration=Number(animation.effect.getTiming().duration);
   animation.pause();
   for(let step=0;step<=40;step++){
    animation.currentTime=duration*step/40;
    const body=new DOMMatrix(getComputedStyle(e.querySelector(".q-theme-body")).transform);
    samples.push({phase:Number(getComputedStyle(e).getPropertyValue("--q-theme-phase")),scale:Math.hypot(body.a,body.b)});
   }
   animation.finish();
   return samples;
  },handle);
  assert.equal(curve.length,41,"no active CSS transition to inspect");
  assert.ok(curve.some(s=>s.phase<-.01||s.phase>1.01),"no overshoot in the actual CSS transition");
  assert.ok(curve.some(s=>s.scale>1.03),"no physical rebound in the rendered SVG geometry");
  return curve;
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
