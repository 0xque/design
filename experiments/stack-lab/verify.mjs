import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import { chromium } from 'playwright'
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']})
const url=process.env.PREVIEW_URL || 'http://127.0.0.1:4196'
const errors=[]
mkdirSync('review',{recursive:true})
try {
  const page=await browser.newPage({viewport:{width:1440,height:890}})
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto(url)
  const frames=[page.frameLocator('iframe').nth(0),page.frameLocator('iframe').nth(1)]
  const show = f=>f.getByRole('button',{name:'Open command menu'})
  const search = f=>f.getByRole('combobox',{name:'Search commands'})
  const checkOpen=async f=>{await f.getByRole('dialog',{name:'Command menu'}).waitFor();assert(await search(f).isVisible())}
  const checkClose=async f=>{await f.getByRole('dialog',{name:'Command menu'}).waitFor({state:'hidden'});assert(await show(f).evaluate(el=>document.activeElement===el))}
  await show(frames[0]).waitFor()
  await show(frames[1]).waitFor()
  await page.evaluate(()=>document.fonts.ready)
  await page.screenshot({path:'review/querencia-comparison-idle.png',fullPage:true})
  await page.getByRole('button',{name:'Open both'}).click()
  for (let i=0;i<2;i++){
    const f=frames[i];await checkOpen(f);assert.equal(await f.getByRole('option').count(),5)
    
  }
  await page.waitForTimeout(240)
  await page.screenshot({path:'review/querencia-comparison.png',fullPage:true})
  for(const f of frames) {await search(f).press('Escape');await f.getByRole('dialog',{name:'Command menu'}).waitFor({state:'hidden'})}
  for (let i=0;i<2;i++){
    const f=frames[i];const editor=search(f)
    await show(f).click(); await checkOpen(f); await editor.evaluate(el=>new Promise(resolve=>requestAnimationFrame(()=>resolve(null)))); assert(await editor.evaluate(el=>document.activeElement===el))
    await editor.fill('not a command'); assert(await f.getByText('No matching commands.').isVisible())
    await editor.fill('open');assert.equal(await f.getByRole('option').count(),2)
    await editor.press('ArrowDown');await editor.press('Enter');await checkClose(f)
    assert.match(await f.getByRole('status').innerText(),/Ran: Open settings/)
    await show(f).press('Control+k');await checkOpen(f); assert.equal(await editor.inputValue(),'')
    await editor.press('Escape');await checkClose(f)
    await show(f).click();await checkOpen(f)
    await f.getByRole('option',{name:'Find an experiment'}).click();await checkClose(f)
    assert.match(await f.getByRole('status').innerText(),/Ran: Find an experiment/)
    await show(f).click();await checkOpen(f)
    const bounds=await page.locator('iframe').nth(i).boundingBox();if(!bounds)throw Error('frame bounds missing')
    await page.mouse.click(bounds.x+4,bounds.y+4);await checkClose(f)
    console.log(`${i===0?'baseline':'experiment'}: 5 commands, autofocus, filter/empty, arrows and enter, Escape and Ctrl+K, focus return, click selection and backdrop passed`)
  }
  await page.getByRole('button',{name:'Toggle color theme'}).click()
  for(const f of frames){await show(f).waitFor();assert.equal(await show(f).evaluate(el=>el.ownerDocument.documentElement.getAttribute('data-gallery-theme')),'light')}
  await page.getByRole('button',{name:'Open both'}).click()
  await checkOpen(frames[0]);await checkOpen(frames[1]);await page.waitForTimeout(220)
  await page.screenshot({path:'review/querencia-comparison-light.png',fullPage:true})
  const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
  mobile.on('pageerror',err=>errors.push(err.message))
  await mobile.goto(url+'/experiment.html')
  const trigger=mobile.getByRole('button',{name:'Open command menu'})
  await trigger.tap()
  const dlg=mobile.getByRole('dialog',{name:'Command menu'})
  await dlg.waitFor()
  const counts=await mobile.evaluate(()=>{
    const screen=document.querySelector('.experimental-surface')
    return {engine:window.gsap.version, animated:screen?.style.transform, active:window.gsap.getTweensOf(screen).length, page:document.documentElement.scrollWidth}
  })
  assert.deepEqual(counts,{engine:'3.13.0',animated:'',active:0,page:390})
  await mobile.getByRole('option',{name:'Open dashboard'}).tap()
  await dlg.waitFor({state:'hidden'})
  await trigger.tap()
  await mobile.screenshot({path:'review/querencia-mobile.png'})
  console.log('touch + 390 px width + reduced-motion verified; zero active GSAP tweens')
  assert.deepEqual(errors,[])
} finally {await browser.close()}
