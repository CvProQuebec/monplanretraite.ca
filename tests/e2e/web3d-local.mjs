import {build} from 'esbuild';
import fs from 'node:fs';
const bundle=await build({stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
import React from 'react';
import {createRoot} from 'react-dom/client';
import {LanguageProvider} from './src/features/retirement/hooks/useLanguage';
import {OASGISAnalysisComponent} from './src/features/retirement/components/OASGISAnalysis';
createRoot(document.querySelector('main')).render(<LanguageProvider><OASGISAnalysisComponent/></LanguageProvider>);`},
  alias:{'@':process.cwd()+'/src'},bundle:true,write:false,define:{'process.env.NODE_ENV':'"production"'}});
const css=fs.readFileSync('dist/assets/'+fs.readdirSync('dist/assets').find(f=>/^index-.*[.]css$/.test(f)),'utf8');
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
  p.on('pageerror',e=>{errors++;console.log(e.message)});

  const route=lang==='fr'?'/analyse-oas-gis':'/oas-gis-analysis';
  await p.addInitScript(l=>localStorage.setItem('retirement-language',l),lang);
  await p.goto(base+route);
  await p.getByText(/Forfait requis|Plan required|Required plan|Subscription required/i).first().waitFor();
  await p.route(base+'/test-component',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><main></main>'}));
  await p.goto(base+'/test-component');
  await p.addStyleTag({content:css});
  await p.addScriptTag({content:bundle.outputFiles[0].text});
  const card=p.getByTestId('benefits');
  const fill=(name,value)=>card.locator('[name='+name+']').fill(String(value));
  await fill('period','2026-10');
  for(const [key,value] of Object.entries({age:75,months:1,years:40,net:100000}))await fill(key,value);
  await card.locator('select').selectOption('single');
  await fill('income',0);
  await fill('work',0);
  const button=card.locator('button[type=submit]');
  await button.press('Enter');
  const status=card.getByRole('status');
  const txt=(await status.innerText()).replace(/[ .,\s]/g,'');
  console.log(lang,width,txt);
  for(const value of ['83875','8183','75692','113890',lang==='fr'?'SV':'OAS'])assert.ok(txt.includes(value));
  assert.ok(await card.locator('label,input,button,select,p').evaluateAll(els=>els.every(el=>parseFloat(getComputedStyle(el).fontSize)>=16)));
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await fill('period','2027-01');
  await button.press('Enter');
  assert.match(await status.innerText(),/non couverte|unavailable/);
  assert.equal(errors+blocked,0);
  await ctx.close();
 }
} finally {await browser?.close();server.httpServer.close()}
