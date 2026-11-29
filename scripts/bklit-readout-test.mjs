import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 const base=process.env.TEST_URL||"http://127.0.0.1:18764/";
 const wait=ms=>page.waitForTimeout(ms);
 await page.goto(base,{waitUntil:"networkidle"});
 const area=page.locator(".gallery-tile").filter({has:page.getByRole("heading",{name:"Area chart",exact:true})});
 await area.scrollIntoViewIfNeeded();
 await area.locator("g[style*=crosshair] > rect").first().waitFor({timeout:8000});
 await area.locator("g[style*=crosshair] > rect").first().hover({position:{x:120,y:70}});
 const native=area.locator("[data-bklit-tooltip-panel]");
 await native.waitFor();await wait(450);
 const styleOf=el=>el.evaluate(e=>{const h=e.querySelector("[data-bklit-tooltip-header]"),r=e.querySelector("[data-bklit-tooltip-value]"),dot=e.querySelector("[data-bklit-tooltip-marker]"),b=getComputedStyle(e),hs=getComputedStyle(h),rs=getComputedStyle(r);return {background:b.backgroundColor,border:b.borderTopColor,borderWidth:b.borderTopWidth,radius:b.borderTopLeftRadius,headerSize:hs.fontSize,headerWeight:hs.fontWeight,headerPadding:hs.padding,valueSize:rs.fontSize,valueWeight:rs.fontWeight,marker:dot.getBoundingClientRect().width}});
 const reference=await styleOf(native);
 await area.screenshot({path:"/tmp/bklit-native-tooltip.png"});
 await page.mouse.move(2,2);
 const comparison=page.locator("#temporal-comparison"),plot=comparison.locator(".sig-comparison-plot>svg");
 await comparison.scrollIntoViewIfNeeded();await page.waitForFunction(()=>!document.querySelector("#temporal-comparison astro-island[ssr]"));
 await plot.focus();await plot.press("Home");for(let i=0;i<6;i++)await plot.press("ArrowRight");
 const tip=comparison.getByRole("tooltip");await tip.waitFor();await wait(700);
 assert.equal(await tip.locator("[data-bklit-tooltip-header]").innerText(),"Nov 29");
 assert.equal(await tip.locator('[data-bklit-tooltip-row="before"] [data-bklit-tooltip-value]').innerText(),"59");
 assert.equal(await tip.locator('[data-bklit-tooltip-row="after"] [data-bklit-tooltip-value]').innerText(),"71");
 assert.equal(await tip.locator("[data-delta]").innerText(),"+12");
 const actual=await styleOf(tip.locator("[data-bklit-tooltip-panel]"));
 console.log("Original Bklit style",reference,"Shared cursor style",actual);
 for(const key of ["background","border","borderWidth","headerWeight","valueWeight"])assert.equal(actual[key],reference[key],key);
 assert.equal(actual.headerSize,"12px");assert.equal(actual.valueSize,"12px");assert.equal(actual.radius,"12px");assert.equal(actual.headerPadding,"6px 9px");assert.ok(Math.abs(actual.marker-6)<.25);
 const compact=await tip.boundingBox();
 assert.ok(compact.width>=115&&compact.width<=132&&compact.height<=108,JSON.stringify(compact));
 await comparison.screenshot({path:"/tmp/bklit-shared-cursor.png"});
 const bounded=async()=>{const b=await tip.boundingBox(),h=await comparison.locator(".sig-comparison-plot").boundingBox();assert.ok(b.height<=108&&b.width<=132,JSON.stringify({b,h}));assert.ok(b.x>=h.x-1&&b.y>=h.y-1&&b.x+b.width<=h.x+h.width+1&&b.y+b.height<=h.y+h.height+1,JSON.stringify({b,h}));};
 for(const width of [1440,390,320]){
  await page.setViewportSize({width,height:844});await comparison.scrollIntoViewIfNeeded();await plot.focus();
  for(const key of ["Home","End"]){await plot.press(key);await wait(800);await bounded()}
  await plot.press("Home");for(let i=0;i<6;i++)await plot.press("ArrowRight");await wait(800);await bounded();
  if(width===320)await comparison.screenshot({path:"/tmp/bklit-shared-cursor-mobile.png"});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 }
 await plot.press("Escape");await tip.waitFor({state:"detached"});assert.deepEqual(errors,[]);
 console.log("PASS native panel styling at compact density, actual Nov 29 values, all chart edges, 320/390px, keyboard and no page errors");
}finally{await browser.close()}
