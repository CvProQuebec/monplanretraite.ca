import {build} from 'esbuild';
import fs from 'node:fs';
const bundle=await build({stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
import React from 'react';
import {createRoot} from 'react-dom/client';
import {MemoryRouter} from 'react-router-dom';
import Compare from './src/components/ui/RenteViaFERRComparateurModule';
import Sequence from './src/components/ui/WithdrawalSequenceModule';
import {FERROptimizationModule} from './src/components/ui/FERROptimizationModule';
import Multi from './src/components/ui/MultiSourceTaxOptimizationModule';
createRoot(document.querySelector('main')).render(<MemoryRouter>{location.hash==='#compare'?<Compare/>:location.hash==='#sequence'?<Sequence/>:location.hash==='#ferr'?
  <FERROptimizationModule userPlan="professional" onUpgrade={()=>{}}/>:<Multi/>}</MemoryRouter>);`},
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
 for(const width of [1366,390,320]) {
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

  if(width===1366){
    for(const route of ['/optimisation-ferr','/ferr-optimization','/optimisation-fiscale-multi-sources','/multi-source-tax-optimization']){
      await p.goto(base+route);
      await p.waitForTimeout(500);
      const body=await p.locator('body').innerText();
      assert.match(body,route.includes('ferr')?/Professionnel|Professional/:/Expert/);
      assert.equal(await p.locator('#ferrValue,#userAge').count(),0);
    }
  }
  await p.route(base+'/test-component',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><main></main>'}));
  await p.goto(base+'/test-component');
  await p.addStyleTag({content:css});
  await p.addScriptTag({content:bundle.outputFiles[0].text});
  const card=p.getByTestId('rrif');
  const fill=(id,value)=>p.locator('#'+id).fill(String(value));
  await fill('ferrValue',100000);
  const check=async value=>{
    const actual=(await card.locator('output').innerText()).replace(/[^0-9]/g,'');
    assert.ok(actual.length>0); assert.equal(Number(actual),value*100);
  };
  for(const [age,value] of [[70,5000],[71,5280],[72,5400],[90,11920],[95,20000],[101,20000],[80,6820]]){
    await fill('currentAge',age);
    await check(value);
  }
  const boxes=card.getByRole('checkbox');
  await boxes.first().press('Space');
  await check(0);
  await boxes.first().press('Space');
  await boxes.last().press('Space');
  await fill('electedAge',65);
  await check(4000);
  await boxes.last().press('Space');
  await check(6820);
  const fits=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2);
  console.log(width,{fits,errors,blocked});
  await p.getByRole('button',{name:/Analyser/}).press('Enter');
  const summary=(await p.getByRole('tabpanel').innerText()).replace(/\s/g,'');
  for(const v of ['17820,00','2808,47','15011,53'])assert.ok(summary.includes(v),summary.slice(-220));
  await p.getByRole('tab').nth(2).click();
  const actual=(await p.getByRole('tabpanel').innerText()).replace(/\s/g,'');
  assert.ok(actual.includes('6820'),actual.slice(0,400));
  const mount=async hash=>{
    await p.goto(base+'/test-component#'+hash);
    await p.reload();
    await p.addStyleTag({content:css});
    await p.addScriptTag({content:bundle.outputFiles[0].text});
  };
  await mount('sequence');
  for(const [key,v] of Object.entries({celi:20000,nonRegistered:0,reer:0,ferr:100000,
      annualNeeds:10000,currentAge:80,expectedReturn:0})) await fill(key,v);
  await p.getByRole('button',{name:/Calculer la/}).press('Enter');
  await p.getByRole('tab').nth(2).click();
  const row=await p.locator('tbody tr').first().locator('td').allInnerTexts();
  assert.deepEqual(row.map(v=>v.replace(/[^0-9]/g,'')).slice(1,7),['80','16820','0','0','93180','10000']);
  await mount('ferr');
  await fill('userAge',80);
  await p.locator('input[value="300000"]').fill('100000');
  const compute=p.getByRole('button',{name:/Voir le résultat/});
  await compute.press('Enter');
  const minimum=async()=> (await p.locator('tbody tr').first().innerText()).replace(/\s/g,'');
  assert.ok((await minimum()).includes('6820'));
  await p.locator('input[value="2024"]').fill(String(new Date().getFullYear()));
  await compute.press('Enter');
  const first=await p.locator('tbody tr').first().locator('td').nth(2).innerText();
  assert.equal(first.replace(/[^0-9]/g,''),'000');
  await mount('compare');
  await fill('capital-disponible',100000);
  await fill('age-actuel',80);
  assert.ok((await p.locator('body').innerText()).replace(/\s/g,'').includes('6820'));
  assert.equal(errors+blocked,0);
  assert.ok(fits);
  await ctx.close();
 }
} finally {await browser?.close();server.httpServer.close()}
