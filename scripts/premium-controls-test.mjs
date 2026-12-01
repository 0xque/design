import assert from "node:assert/strict";
import {chromium} from "playwright";
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
try{
 const base=process.env.TEST_URL||"http://127.0.0.1:18774/",page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 const wait=ms=>page.waitForTimeout(ms);
 const ready=async id=>{const el=page.locator("#"+id);await el.scrollIntoViewIfNeeded();await page.waitForFunction(id=>!document.querySelector("#"+id+" astro-island[ssr]"),id);await wait(160);return el};
 await page.goto(base,{waitUntil:"networkidle"});
 const password=await ready("password-requirements"),field=password.locator('input'),root=password.locator(".pc-password"),count=password.locator(".pc-password-count");
 const geom=await root.boundingBox();assert.equal(await count.innerText(),"0 of 4 met");assert.equal(await field.getAttribute("type"),"password");
 await field.fill("Sample");assert.equal(await count.innerText(),"1 of 4 met");await field.fill("ExampleStudy7!");await wait(300);assert.equal(await count.innerText(),"4 of 4 met");assert.equal(await root.getAttribute("data-complete"),"true");assert.equal(await password.locator('[data-met=true]').count(),4);
 await password.getByRole("button",{name:"Show password"}).click();assert.equal(await field.getAttribute("type"),"text");assert.equal(await field.inputValue(),"ExampleStudy7!");await password.getByRole("button",{name:"Hide password"}).click();assert.equal(await field.getAttribute("type"),"password");
 await page.mouse.move(3,3);await password.screenshot({path:"/tmp/premium-password-dark.png"});const after=await root.boundingBox();assert.equal(after.height,geom.height);
 await field.fill("short");assert.equal(await root.getAttribute("data-complete"),"false");assert.equal(await count.innerText(),"0 of 4 met");await field.fill("");console.log("PASS password requirements, masking, real updates and stable layout");
 const menu=await ready("intent-aware-submenu"),host=menu.locator(".pc-intent-menu"),move=menu.getByRole("menuitem",{name:"Move to"}),duplicate=menu.getByRole("menuitem",{name:/Duplicate/}),share=menu.getByRole("menuitem",{name:"Share"}),archive=menu.getByRole("menuitem",{name:"Archive"});
 const active=()=>host.getAttribute("data-active");
 await move.hover();await wait(450);assert.equal(await active(),"move");
 // Cross the neighbouring row along a diagonal into the child panel.
 const m=await move.boundingBox(),d=await duplicate.boundingBox(),a=await archive.boundingBox();
 await page.mouse.move(m.x+m.width*.22,m.y+m.height*.8);
 await page.mouse.move(m.x+m.width*.84,d.y+3,{steps:6});
 assert.equal(await active(),"move");assert.equal(await host.getAttribute("data-pending"),"duplicate");
 await page.mouse.move(a.x+a.width*.25,a.y+a.height/2,{steps:3});await wait(330);assert.equal(await active(),"move");assert.equal(await host.getAttribute("data-pending"),"");
 await menu.screenshot({path:"/tmp/premium-menu-dark.png"});await archive.click();assert.equal(await active(),"");assert.ok((await menu.getByRole("status").innerText()).includes("Archive"));
 await share.hover();await wait(350);assert.equal(await active(),"share");await share.press("ArrowRight");assert.ok(await menu.getByRole("menuitem",{name:"Copy link"}).evaluate(e=>e===document.activeElement));await page.keyboard.press("ArrowDown");assert.ok(await menu.getByRole("menuitem",{name:"Export file"}).evaluate(e=>e===document.activeElement));await page.keyboard.press("Escape");assert.equal(await active(),"");assert.ok(await share.evaluate(e=>e===document.activeElement));
 await move.hover();await wait(350);const m2=await move.boundingBox(),d2=await duplicate.boundingBox();await page.mouse.move(m2.x+m2.width*.22,m2.y+m2.height*.8);await page.mouse.move(m2.x+m2.width*.84,d2.y+3,{steps:6});await wait(330);assert.equal(await active(),"","intent delay should expire");console.log("PASS diagonal intent protection, eventual switching, actions, keyboard and focus restoration");
 const linkTile=await ready("inline-link-preview"),link=linkTile.getByRole("link",{name:"View Transition API"}),card=page.locator("[data-inline-preview]");
 await link.hover();await card.waitFor({state:"visible"});await wait(220);
 const boundary=await linkTile.locator(".pc-gallery-stage").boundingBox(),box=await card.boundingBox();assert.ok(box.x>=boundary.x&&box.x+box.width<=boundary.x+boundary.width&&box.y>=boundary.y&&box.y+box.height<=boundary.y+boundary.height,JSON.stringify({boundary,box}));
 assert.equal(await link.getAttribute("href"),"https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API");assert.equal(await link.getAttribute("target"),"_blank");assert.ok((await card.innerText()).includes("View Transition API"));
 // The preview is portaled; screenshot the specimen's actual page bounds.
 await page.screenshot({path:"/tmp/premium-link-dark.png",clip:{x:Math.round(boundary.x),y:Math.round(boundary.y),width:Math.floor(boundary.width),height:Math.floor(boundary.height)}});
 await card.hover();await wait(250);assert.ok(await card.isVisible());await page.keyboard.press("Escape");await card.waitFor({state:"detached"});await link.focus();await card.waitFor({state:"visible"});await page.keyboard.press("Escape");await card.waitFor({state:"detached"});console.log("PASS anchor preview, bounded positioning, hover retention, Escape and keyboard");
 await page.emulateMedia({reducedMotion:"reduce"});await page.getByRole("button",{name:"Light mode",exact:true}).click();assert.equal(await page.locator("html").getAttribute("data-gallery-theme"),"light");
 await password.scrollIntoViewIfNeeded();await field.fill("ExampleStudy7!");await password.screenshot({path:"/tmp/premium-password-light.png"});
 await menu.scrollIntoViewIfNeeded();await move.hover();await wait(50);await menu.screenshot({path:"/tmp/premium-menu-light.png"});
 for(const width of [390,320]){
  await page.setViewportSize({width,height:844});await page.goto(base,{waitUntil:"networkidle"});const pw=await ready("password-requirements"),mn=await ready("intent-aware-submenu"),ln=await ready("inline-link-preview");
  for(const tile of [pw,mn,ln])assert.ok(await tile.evaluate(e=>e.scrollWidth<=e.clientWidth+2));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await mn.scrollIntoViewIfNeeded();assert.equal(await host.getAttribute("data-compact"),"true");await mn.getByRole("menuitem",{name:"Move to"}).click();await mn.getByRole("button",{name:"Move to",exact:true}).waitFor();assert.ok(await mn.getByRole("menuitem",{name:"Archive"}).isVisible());await mn.getByRole("button",{name:"Move to",exact:true}).click();assert.equal(await host.getAttribute("data-active"),"");
  await ln.scrollIntoViewIfNeeded();await link.focus();await card.waitFor({state:"visible"});const b=await card.boundingBox();assert.ok(b.x>=0&&b.x+b.width<=width&&b.y>=0&&b.y+b.height<=844);await page.keyboard.press("Escape");await card.waitFor({state:"detached"});
  if(width===320){await pw.scrollIntoViewIfNeeded();await pw.screenshot({path:"/tmp/premium-password-320.png"});await mn.scrollIntoViewIfNeeded();await mn.screenshot({path:"/tmp/premium-menu-320.png"})}
 }
 assert.deepEqual(errors,[]);console.log("PASS light/dark, reduced motion, 390/320px layouts and no browser errors");
 const touch=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:"reduce"});await touch.goto(base,{waitUntil:"networkidle"});const mt=touch.locator("#intent-aware-submenu");await mt.scrollIntoViewIfNeeded();await touch.waitForFunction(()=>!document.querySelector("#intent-aware-submenu astro-island[ssr]"));await mt.getByRole("menuitem",{name:"Move to"}).tap();await mt.getByRole("menuitem",{name:"Archive"}).tap();assert.ok((await mt.getByRole("status").innerText()).includes("Archive"));await touch.close();console.log("PASS touch submenu selection");
}finally{await browser.close()}
