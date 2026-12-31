import {preview} from 'vite';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const base='http://127.0.0.1:5174';
const server=await preview({preview:{port:5174,host:'127.0.0.1',strictPort:true,open:false}});
let browser;
try {
 browser=await chromium.launch({channel:'chrome'});
 for(const route of ["/mes-revenus","/my-income"]) for (const width of [1366,390,320]) {
  const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width,height:840}});
  let errors=0,blocked=0;
  await ctx.routeWebSocket('**/*',ws=>ws.close());
  await ctx.route('**/*',r=>{
    if(new URL(r.request().url()).origin===base&&r.request().method()==='GET')return r.continue();
    blocked++;return r.abort();
  });
  const p=await ctx.newPage();
  p.setDefaultTimeout(6500);
  p.on('pageerror',()=>errors++);
  await p.goto(base+route);
  await p.waitForTimeout(900);
  await p.evaluate(()=>sessionStorage.setItem('retirement-session-data', JSON.stringify({personal:{
    prenom1:'Test', unifiedIncome1:[{type:'salaire',id:'test3b',isActive:true,description:'Fictif',
    salaryFrequency:'bimonthly',salaryStartDate:'2026-01-01',salaryNetAmount:1500}],unifiedIncome2:[]}})));
  await p.reload();
  await p.waitForTimeout(950);
  console.log(route,width,errors,blocked);
  await p.getByText(/Sommaire en attente|Summary pending/).first().waitFor();
  await p.getByRole('button',{name:/^Modifier$|^Edit$/}).first().click();
  const field=p.getByLabel(/Fréquence de paie|Pay frequency/i,{exact:true}).first();
  await field.waitFor();
  assert.equal(await field.inputValue(),'');
  assert.ok((await field.innerText()).includes(route==='/my-income'?'Every 15 days':'Tous les 15 jours'));
  for(const value of ['every15days','biweekly','semimonthly']){
    await field.selectOption(value);
    await p.waitForFunction(v=>{
      const e=JSON.parse(sessionStorage.getItem('retirement-session-data')).personal.unifiedIncome1[0];
      return e.salaryFrequency===v && e.legacySalaryFrequency==='bimonthly';
    },value);
  }
  assert.equal(await p.getByText(/Sommaire en attente|Summary pending/).count(),0);
  const fits=await field.evaluate(el=>el.getBoundingClientRect().right<=innerWidth+1&&parseFloat(getComputedStyle(el).fontSize)>=16);
  console.log(width,{fits,errors,blocked});
  if(!fits) console.log(await field.evaluate(el=>{
    const trace=[];for(let a=el;a;a=a.parentElement)trace.push([a.className.slice(0,22),a.offsetWidth]);
    return trace;
  }));
  assert.ok(fits && !errors && !blocked);
  assert.ok(await p.evaluate(()=>!Object.values(localStorage).some(value=>value.includes('test3b'))));
  await p.reload();
  await p.getByText(/Deux fois par mois|Twice a month/).first().waitFor();
  assert.ok(await p.evaluate(()=>JSON.parse(sessionStorage.getItem('retirement-session-data')).personal.unifiedIncome1[0].legacySalaryFrequency==='bimonthly'));
  await ctx.close();
 }
}finally{await browser?.close();server.httpServer.close()}
