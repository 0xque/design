import {createRequire} from "node:module";
import assert from "node:assert/strict";
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||process.env.HOME+"/Desktop/repro/node_modules/playwright");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||"/usr/bin/chromium",headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
try{
 const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[],outside=[];
 const base=process.env.ORCHARD_TEST_URL||"http://127.0.0.1:18742/orchard/";
 const origin=new URL(base).origin;
 page.on("pageerror",e=>errors.push(e.message));
 page.on("request",r=>{if(!r.url().startsWith(origin+"/")&&!r.url().startsWith("data:")&&!r.url().startsWith("blob:"))outside.push(r.url())});
 const go=async(id)=>{await page.goto(base+"?preview="+id,{waitUntil:"networkidle"});await page.waitForTimeout(120);assert.equal(await page.locator(".oq-tile").count(),1);};
 await go("liquid-new");
 await page.getByRole("button",{name:/New/}).click();await page.waitForTimeout(500);
 assert.equal(await page.getByRole("button",{name:/New/}).getAttribute("aria-expanded"),"true");
 assert.equal(await page.getByRole("menuitem").count(),4);
 await page.getByRole("menuitem",{name:/Database/}).click();await page.getByText("Picked database").waitFor();
 console.log("PASS liquid menu expanded and selected");
 await go("live-island");await page.getByRole("button",{name:"Start a build",exact:true}).click();await page.waitForTimeout(250);await page.getByRole("button",{name:"Advance phase",exact:true}).click();await page.waitForTimeout(300);assert.match(await page.locator("body").innerText(),/Scheduling/);
 await page.getByRole("button",{name:"Succeed",exact:true}).click();await page.waitForTimeout(300);
 console.log("PASS island phase and completion");
 await go("charts");assert.ok(await page.locator("svg").count()>2);
 console.log("Chart controls",await page.getByRole("button").allTextContents());
 await page.getByRole("slider",{name:"Capacity"}).fill("82");assert.match(await page.locator("body").innerText(),/82%/);await page.screenshot({path:"/tmp/orchard-native-charts.png"});
 console.log("PASS native chart and capacity controls");
 await go("details");console.log("Details",await page.locator("body").innerText().then(s=>s.slice(0,600)));
 assert.ok(await page.getByText("Build failed",{exact:true}).count());
 await page.getByRole("button",{name:"Reset",exact:true}).click();
 await page.getByRole("button",{name:"Load",exact:true}).click();await page.waitForTimeout(250);await page.getByRole("button",{name:"Resolve",exact:true}).click();
 console.log("PASS detail controls and DataPane");
 await go("overlays");console.log("Overlay triggers",await page.getByRole("button").allTextContents());
 await page.goto(base,{waitUntil:"networkidle"});await page.waitForTimeout(500);assert.equal(await page.locator(".oq-tile").count(),34);
 assert.equal(await page.locator(".oq-embed").count(),6);
 await page.getByRole("button",{name:"Toggle theme"}).click();assert.equal(await page.locator("html").evaluate(el=>el.classList.contains("dark")),false);
 await page.getByRole("combobox",{name:"Component",exact:true}).selectOption("buttons");assert.equal(await page.locator(".oq-tile").count(),1);
 await page.screenshot({path:"/tmp/orchard-native-buttons-light.png"});
 console.log("PASS 34 groups and theme/selection controls");
 for(const width of [390,320]){
   await page.setViewportSize({width,height:844});
   for(const id of ["buttons","charts","details","liquid-new","live-island"]){
     await go(id);
     const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
     if(overflow)console.log("OVERFLOW",id,width,await page.evaluate(()=>document.documentElement.scrollWidth));
   }
 }
 await page.emulateMedia({reducedMotion:"reduce"});await go("liquid-new");await page.getByRole("button",{name:/New/}).click();await page.waitForTimeout(300);assert.equal(await page.getByRole("menuitem").count(),4);console.log("PASS reduced-motion menu");
 console.log("PAGE_ERRORS",JSON.stringify(errors));console.log("EXTERNAL_REQUESTS",JSON.stringify([...new Set(outside)]));
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
}finally{await browser.close()}
