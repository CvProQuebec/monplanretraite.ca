import {preview} from 'vite';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const base='http://127.0.0.1:5174';
const server=await preview({preview:{port:5174,host:'127.0.0.1',strictPort:true,open:false}});
let browser;
try {
 browser=await chromium.launch({channel:'chrome'});
 for (const lang of ['fr','en']) for(const width of [1366,390,320]) {
  const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width,height:850}});
  let errors=0,blocked=0;
  await ctx.routeWebSocket('**/*',ws=>ws.close());
  await ctx.route('**/*',r=>{
    if(new URL(r.request().url()).origin===base&&r.request().method()==='GET')return r.continue();
    blocked++;return r.abort();
  });
  const p=await ctx.newPage();
  p.setDefaultTimeout(5800);
  p.on('pageerror',()=>errors++);

  for(const route of ['/rrq-quick-compare','/rrq-delay-simulator']){
    await p.goto(base+route);
    await p.waitForTimeout(450);
    await p.evaluate(lang=>{
      const today=new Date();
      const birth=age=>[today.getFullYear()-age,today.getMonth()+1,1].map(x=>String(x).padStart(2,'0')).join('-');
      localStorage.setItem('retirement-language',lang);
      sessionStorage.setItem('retirement-session-data',JSON.stringify({
        personal:{naissance1:birth(70),naissance2:birth(65),prenom2:'Test',statutMatrimonial:'marie'},
        retirement:{rrqMontantActuel1:1420,rrqMontantActuel2:1000}
      }));
    },lang);
    await p.reload();
    await p.getByText(lang==='fr'?/Estimation du RRQ sans indexation/:/QPP estimate without indexation/).first().waitFor();
    const values=async()=> (await p.locator('body').innerText()).replace(/[\s,]/g,'');
    const quick=route.includes('quick');
    await p.waitForFunction(v=>document.body.innerText.replace(/[\s,]/g,'').includes(v),quick?'3176':'2756');
    if(!quick){
      await p.getByRole('slider').first().press('End');
      await p.waitForFunction(()=>document.body.innerText.replace(/[\s,]/g,'').includes('3176'));
    }
    const fits=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2);
    console.log(lang,width,route,{fits,errors,blocked});
    assert.ok(!/NaN|Infinity/.test(await values()) && !errors && !blocked && fits);
  }
  await ctx.close();
 }
} finally {await browser?.close();server.httpServer.close()}
