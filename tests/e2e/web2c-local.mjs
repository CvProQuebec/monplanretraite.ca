import {preview} from 'vite';
import {chromium} from 'playwright';
import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
const base='http://127.0.0.1:5174';
const server=await preview({preview:{port:5174,host:'127.0.0.1',strictPort:true,open:false}});
let browser;
const key='retirement-session-data', secret='FictifTestCle888', marker='DossierTest888';
const fixture={personal:{prenom1:marker,salaire1:73421,soldeREER1:45789}};
const match=s=>[secret,marker,'73421','45789'].some(v=>s.includes(v));
let blocked=0, leaks=0, errors=0, cancel=false;
try{
 browser=await chromium.launch({channel:'chrome'});
 const ctx=await browser.newContext({serviceWorkers:'block'});
 await ctx.routeWebSocket('**/*',ws=>{blocked++;ws.close()});
 await ctx.route('**/*',r=>{
   const q=r.request();
   if(match(q.url()+JSON.stringify(q.headers())+(q.postData()||'')))leaks++;
   if(new URL(q.url()).origin===base && q.method()==='GET')return r.continue();
   blocked++;return r.abort();
 });
 async function open(width){
  const p=await ctx.newPage();
  p.setDefaultTimeout(6500);
  p.on('dialog',d=>cancel?d.dismiss():d.accept());
  p.on('console',m=>{if(match(m.text()))leaks++});
  p.on('pageerror',e=>{errors++;if(match(e.message))leaks++});
  await p.setViewportSize({width,height:850});
  await p.goto(base+'/fr/sauvegarder-charger');
  await p.locator('#import-file').waitFor({state:'attached'});
  console.log(width,'fits',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  return p;
 }
 let p=await open(1366);
 const read=()=>p.evaluate(k=>sessionStorage.getItem(k),key);
 async function load(data,expected,ext='json'){
   const before=await read();
   await p.locator('#import-file').setInputFiles({name:'test.'+ext,mimeType:'application/json',buffer:Buffer.from(data)});
   await p.getByRole('button',{name:/Importer maintenant|Import now/i}).click();
   if(cancel)await p.waitForTimeout(300);
   else await p.getByText(expected,{exact:false}).first().waitFor();
   if(!expected || !/terminée/.test(expected.source))assert.ok(await read()===before);
 }
 const ok=/Importation terminée|Import completed/i, bad=/Impossible d’ouvrir|Cannot open/i;
 await load(JSON.stringify(fixture),ok);
 assert.ok(await read()===JSON.stringify(fixture));
 for(const data of ['{','[]','{}','{"personal":{"salaire1":"abc"}}',JSON.stringify({schema:'future',data:fixture})])await load(data,bad);
 cancel=true;await load('{"personal":{"salaire1":1}}');cancel=false;
 await p.evaluate(k=>{
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(name,value){
     if(name===k)throw new DOMException('Full','QuotaExceededError');
     set.call(this,name,value);
   };
 },key);
 await load('{"personal":{"salaire1":1}}',/Espace insuffisant|Insufficient space/i);
 await p.reload();
 await p.locator('#encryption-key').fill(secret);
 const dl=p.waitForEvent('download');
 await p.getByRole('button',{name:/Exporter mes données|Export My Data/i}).press('Enter');
 const download=await dl;
 assert.ok(download.suggestedFilename().endsWith('.mpru'));
 const stream=await download.createReadStream();
 let raw='';for await(const chunk of stream)raw+=chunk;
 assert.ok(!match(raw));
 await p.close();
 p=await open(390);
 assert.ok(!(await read())||!match(await read()));
 await p.locator('#encryption-key').fill('AutreCleFictive');
 await load(raw,bad,'mpru');
 await p.locator('#encryption-key').fill(secret);
 await load(raw,ok,'mpru');
 assert.ok(await read()===JSON.stringify(fixture));
 await load(raw.slice(0,-12),bad,'mpru');
 console.log('legacy, invalid, cancellation, quota, reload, encrypted round trip, truncation OK');
 const js=(await build({stdin:{contents:"import React from 'react';import {createRoot} from 'react-dom/client';import {useRetirementData} from './src/features/retirement/hooks/useRetirementData'; export function mount(){function Probe(){window.probe=useRetirementData();return null}createRoot(document.body.appendChild(document.createElement('div'))).render(React.createElement(Probe))} export {SecureStorage} from './src/lib/secureStorage'; export {RetirementDataRepository as repo} from './src/features/retirement/services/RetirementDataRepository';",resolveDir:process.cwd()},alias:{'@':resolve('src')},define:{'process.env.NODE_ENV':'"production"'},bundle:true,globalName:'checks',write:false})).outputFiles[0].text;
 await p.addScriptTag({content:js});
 const result=await p.evaluate(({fixture,secret})=>{
  const store=new checks.SecureStorage({key:secret,prefix:'qc_'});

  localStorage.setItem('retirement_data','legacy-copy');
  const recovered=checks.repo.loadInitialData({personal:{},retirement:{}});
  return [Array.isArray(recovered.personal.unifiedIncome1),
    recovered.personal.salaire1===fixture.personal.salaire1,
    localStorage.getItem('retirement_data')==='legacy-copy'];
 },{fixture,secret});
 console.log('migration, repository, legacy preserved',result);
 assert.ok(result.every(Boolean));
 await p.evaluate(()=>checks.mount());
 await p.waitForFunction(()=>window.probe?.userData?.personal?.salaire1===73421);
 await p.evaluate(()=>window.probe.updateUserData('personal',{salaire1:45789}));
 await p.waitForFunction(()=>window.probe.userData.personal.salaire1===45789);
 assert.ok(await p.evaluate(()=>!!window.probe.calculations && !window.probe.error));
 console.log('hook and calculation OK');
 const stored=await p.evaluate(({fixture,secret})=>{
   try{
     const store=new checks.SecureStorage({key:secret,prefix:'qc_'});
     const temp=new checks.SecureStorage({prefix:'tmp_'});
     temp.setItem('case',fixture);
     if(!temp.hasItem('case')||temp.getItem('case').personal.salaire1!==73421||localStorage.getItem('tmp_case'))return false;
     localStorage.setItem('old',JSON.stringify(fixture));
     if(!store.migrateUnsecureData('old')||localStorage.getItem('old')!==JSON.stringify(fixture))return false;
     store.setItem('case',fixture);
     return JSON.stringify(store.getItem('case'))===JSON.stringify(fixture);
   }catch{return false}
 },{fixture,secret});
 console.log('secureStorage',stored);
 await p.reload();
 await p.addScriptTag({content:js});
 assert.ok(await p.evaluate(({secret,fixture})=>{
   const store=new checks.SecureStorage({key:secret,prefix:'qc_'});
   return JSON.stringify(store.getItem('case'))===JSON.stringify(fixture);
 },{secret,fixture}));
 console.log('secureStorage after reload OK');
 const phone=await open(320);
 assert.ok(!await phone.evaluate(k=>sessionStorage.getItem(k),key));
 await phone.close();
 await ctx.close();
 assert.ok(stored);
 assert.equal(errors+leaks,0);
}finally{
 console.log({blocked,leaks,errors});
 await browser?.close();server.httpServer.close();
}
