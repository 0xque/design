import assert from "node:assert/strict";
import {mkdir, writeFile, readFile} from "node:fs/promises";
import {chromium} from "playwright";
const evidence=process.env.EVIDENCE_DIR||".omo/evidence/selected-craft-studies";
await mkdir(evidence,{recursive:true});
const results=[],browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const base=process.env.TEST_URL||"http://127.0.0.1:18826/";
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce"}),errors=[];
 page.on("pageerror",error=>errors.push(error.message));
 await page.goto(base,{waitUntil:"networkidle"});
 const ids=["brightness","wheel-input","exclusion-tabs","copy-paste","hold-enter-to-confirm","command-menu"];
 const ready=async id=>{const tile=page.locator("#"+id);await tile.scrollIntoViewIfNeeded();await page.waitForFunction(id=>!document.querySelector("#"+id+" astro-island[ssr]"),id);return tile;};
 assert.equal(await page.locator(".gallery-tile").count(),79);
 for(const id of ids){assert.equal(await page.locator("#"+id).count(),1);assert.equal(await page.locator("#"+id+" .gallery-caption a").getAttribute("href"),"/library/SelectedCraftStudies.tsx");}
 for(const file of ["SelectedCraftStudies.tsx","selected-craft-studies.css","index.ts"]){const response=await page.request.get(base+"library/"+file);assert.equal(response.status(),200);assert.equal(await response.text(),await readFile("src/library/"+file,"utf8"));}
 results.push("PASS 79 specimens, six unique cards and matching source downloads");
 const bright=await ready("brightness"),slider=bright.getByRole("slider");
 await slider.focus();await slider.press("End");assert.equal(await slider.getAttribute("aria-valuenow"),"100");assert.equal(await bright.locator(".sc-light-preview").evaluate(el=>getComputedStyle(el).filter),"brightness(1)");
 await slider.press("Home");assert.equal(await bright.locator(".sc-light-preview").evaluate(el=>getComputedStyle(el).filter),"brightness(0)");
 await slider.press("ArrowRight");await slider.press("Shift+ArrowRight");assert.equal(await slider.getAttribute("aria-valuenow"),"1.1");
 await slider.press("End");const box=await slider.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2-40,box.y+box.height/2,{steps:10});await page.mouse.up();assert.equal(await slider.getAttribute("aria-valuenow"),"90");
 results.push("PASS brightness actual preview filter, fine keyboard steps, limits and pointer drag");
 const wheel=await ready("wheel-input"),month=wheel.getByRole("listbox",{name:"Month"}),day=wheel.getByRole("listbox",{name:"Day"}),year=wheel.getByRole("listbox",{name:"Year"});
 await day.press("End");await month.press("Home");await day.press("End");await month.press("ArrowDown");assert.equal(await day.getByRole("option",{selected:true}).innerText(),"29");
 await year.press("ArrowDown");assert.equal(await day.getByRole("option",{selected:true}).innerText(),"28");assert.equal(await wheel.locator("output").innerText(),"February 28, 2025");
 await month.evaluate(el=>{el.scrollTop=6*36;});await page.waitForFunction(()=>document.querySelector('#wheel-input output')?.textContent==='July 28, 2025');
 await month.getByRole("option",{name:"August",exact:true}).click();assert.equal(await wheel.locator("output").innerText(),"August 28, 2025");
 results.push("PASS wheel keyboard, native scroll, pointer selection and leap-year day clamping");
 const tabs=await ready("exclusion-tabs");await tabs.getByRole("tab",{name:"All Posts"}).focus();await page.keyboard.press("ArrowRight");assert.equal(await tabs.getByRole("tab",{selected:true}).innerText(),"Engineering");assert.equal(await tabs.getByRole("tabpanel").innerText(),"Engineering posts");await page.keyboard.press("End");assert.equal(await tabs.getByRole("tab",{selected:true}).innerText(),"Changelog");await tabs.getByRole("tab",{name:"Press"}).click();assert.equal(await tabs.getByRole("tabpanel").innerText(),"Press posts");
 results.push("PASS tabs keyboard, pointer, focus and linked panel content");
 const copy=await ready("copy-paste"),paste=copy.getByRole("button",{name:"Paste",exact:true});assert.equal(await paste.isDisabled(),true);await copy.getByRole("button",{name:"Rose",exact:true}).click();await copy.getByRole("button",{name:"Copy",exact:true}).click();await paste.click();assert.equal(await copy.locator('.sc-paste-canvas i[aria-label="Rose"]').count(),1);
 const native=await copy.locator(".sc-root").evaluate(el=>{const data=new DataTransfer();el.dispatchEvent(new ClipboardEvent("copy",{bubbles:true,cancelable:true,clipboardData:data}));const name=data.getData("text/plain");data.setData("text/plain","Mint");el.dispatchEvent(new ClipboardEvent("paste",{bubbles:true,cancelable:true,clipboardData:data}));return name;});assert.equal(native,"Rose");assert.equal(await copy.locator('.sc-paste-canvas i[aria-label="Mint"]').count(),1);
 for(let i=0;i<7;i++)await paste.click();assert.equal(await copy.locator(".sc-paste-canvas i").count(),6);
 results.push("PASS local clipboard buttons, native clipboard events and bounded swatch canvas");
 const hold=await ready("hold-enter-to-confirm"),holdButton=hold.locator(".sc-hold-button");await holdButton.focus();await page.keyboard.down("Enter");await page.waitForTimeout(180);await page.keyboard.up("Enter");await page.waitForTimeout(900);assert.equal(await hold.locator(".sc-gallery-stage").getAttribute("data-confirmations"),"0");
 await page.keyboard.down("Enter");await page.waitForTimeout(950);await page.keyboard.up("Enter");assert.equal(await hold.locator(".sc-gallery-stage").getAttribute("data-confirmations"),"1");assert.equal(await holdButton.getAttribute("data-phase"),"confirmed");await holdButton.click();assert.equal(await holdButton.getAttribute("data-phase"),"idle");
 const hb=await holdButton.boundingBox();await page.mouse.move(hb.x+hb.width/2,hb.y+hb.height/2);await page.mouse.down();await page.waitForTimeout(950);await page.mouse.up();assert.equal(await holdButton.getAttribute("data-phase"),"confirmed");assert.equal(await hold.locator(".sc-gallery-stage").getAttribute("data-confirmations"),"2");await holdButton.click();await holdButton.focus();await page.keyboard.down(" ");await page.waitForTimeout(100);await holdButton.evaluate(el=>el.blur());await page.keyboard.up(" ");await page.waitForTimeout(900);assert.equal(await hold.locator(".sc-gallery-stage").getAttribute("data-confirmations"),"2");
 results.push("PASS hold early release, sustained Enter/pointer, one callback, reset and blur cancellation");
 const command=await ready("command-menu"),trigger=command.getByRole("button",{name:/Open command menu/});await trigger.click();const dialog=page.getByRole("dialog",{name:"Command menu"}),search=dialog.getByRole("combobox");
 const assertCentered=async()=>{const bounds=await dialog.evaluate(el=>{const b=el.getBoundingClientRect();return{x:b.x,y:b.y,width:b.width,height:b.height,vw:innerWidth,vh:innerHeight}});assert.ok(Math.abs(bounds.x+bounds.width/2-bounds.vw/2)<=1,JSON.stringify(bounds));assert.ok(Math.abs(bounds.y+bounds.height/2-bounds.vh/2)<=1,JSON.stringify(bounds));assert.ok(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=bounds.vw+1&&bounds.y+bounds.height<=bounds.vh+1,JSON.stringify(bounds));};
 await assertCentered();assert.equal(await search.evaluate(el=>el===document.activeElement),true);await search.fill("settings");assert.equal(await dialog.getByRole("option").count(),1);await search.press("Enter");assert.equal(await command.locator(".sc-gallery-stage").getAttribute("data-command"),"settings");assert.equal(await trigger.evaluate(el=>el===document.activeElement),true);
 await trigger.press("Control+k");await search.fill("missing command");assert.equal(await dialog.getByRole("option").count(),0);assert.equal(await dialog.getByText("No matching commands.").isVisible(),true);await search.press("Escape");assert.equal(await dialog.count(),0);await trigger.click();await search.press("ArrowDown");await search.press("Enter");assert.equal(await command.locator(".sc-gallery-stage").getAttribute("data-command"),"find");
 results.push("PASS command modal focus, filter, empty result, keyboard execution, Escape and focus restore");
 const colors={};
 for(const theme of ["dark","light"]){await page.evaluate(theme=>{document.documentElement.dataset.galleryTheme=theme;document.documentElement.classList.toggle("dark",theme==="dark");window.dispatchEvent(new Event("gallery-theme-change"));},theme);colors[theme]=await slider.evaluate(el=>getComputedStyle(el).color);
  for(const width of [1440,390,320]){await page.setViewportSize({width,height:900});for(const id of ids){const tile=await ready(id);assert.equal(await tile.evaluate(el=>el.scrollWidth<=el.clientWidth+2),true,`${theme} ${width} ${id}`);await tile.screenshot({path:`${evidence}/${id}-${theme}-${width}.png`});}assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}
  await trigger.click();await assertCentered();await dialog.screenshot({path:`${evidence}/command-open-${theme}-320.png`});await search.press("Escape");
 }
 await trigger.click();
 for(const [width,height] of [[390,844],[320,360],[1440,900]]){await page.setViewportSize({width,height});await assertCentered()}
 await search.fill("settings");await assertCentered();await search.fill("missing command");await assertCentered();
 await page.mouse.click(4,4);assert.equal(await dialog.count(),0);
 results.push("PASS command menu centered after viewport resize, filtering and backdrop dismissal");
 assert.notEqual(colors.dark,colors.light);assert.deepEqual(errors,[]);results.push("PASS six studies at 1440/390/320 in both themes, reduced motion, modal sizing and no page errors");
 await writeFile(`${evidence}/results.json`,JSON.stringify({base,results,colors,errors},null,2));console.log(results.join("\n"));
}finally{await browser.close()}
