import { preview } from 'vite';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const server=await preview({preview:{port:5173,host:'127.0.0.1',strictPort:true,open:false}});
const base='http://127.0.0.1:5173';
const external=new Set();
let browser;
try {
  browser=await chromium.launch({channel:'chrome',headless:true});
  for (const width of [1366,390,320]) {
    const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});
    await ctx.route('**/*',r=>{
      const u=new URL(r.request().url());
      if(u.origin===base && r.request().method()==='GET')return r.continue();
      external.add(u.origin);
      return r.abort();
    });
    const p=await ctx.newPage();
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message.slice(0,100)));
    async function inspect(url,expected){
      await p.locator("main").first().waitFor();
      await p.waitForFunction(()=>document.querySelector('main')?.innerText.match(/\S.{15}/));
      await p.waitForTimeout(420);
      const text=await p.locator('body').innerText();
      const guest=!/Développeur Local|Local Developer|Déconnexion|Sign Out|Log Out/i.test(text);
      const fits=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2);
      const match=expected.test(text);
      console.log(width,url,guest,match,fits,match?'':text.slice(0,125));
      if (!guest || !match || await p.locator("header").first().evaluate(el=>el.scrollWidth>innerWidth+2)) process.exitCode=1;
      const restricted=p.locator('[aria-labelledby="access-title"]');
      if(await restricted.count()) {
        const visible=await restricted.locator('h1,p,a').evaluateAll(nodes=>nodes.every(node=>{
          const rect=node.getBoundingClientRect();
          return rect.left>=0 && rect.right<=innerWidth && parseFloat(getComputedStyle(node).fontSize)>=16;
        }));
        assert(visible && fits,'Access message must fit');
      }
    }
    for (const [url,expected] of [
      ['/',/retraite/i],['/en',/retirement/i],
      ['/outils',/Voir les forfaits/i],['/tools',/View plans/i],
      ['/mon-dossier',/dossier/i],['/my-dossier',/dossier|file/i],
      ['/fr/retraite',/retraite/i],['/en/retirement',/retirement/i],
      ['/mes-revenus',/revenus/i],['/budget',/budget|forfait/i],
      ['/rrq-delay-simulator',/RRQ|QPP/i],['/rrq-quick-compare',/RRQ|QPP/i],
      ['/analyse-oas-gis',/Forfait requis/i],['/oas-gis-analysis',/Plan required/i],
      ['/optimisation-ferr',/nécessite le forfait Professionnel/i],['/ferr-optimization',/requires the Professional plan/i],
      ['/optimisation-fiscale-multi-sources',/nécessite le forfait Expert/i],
      ['/multi-source-tax-optimization',/requires the Expert plan/i],
    ]){
      await p.goto(base+url,{waitUntil:'domcontentloaded'});
      await inspect(url,expected);
      if(url==='/tools'||url==='/outils'){
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Tool cards must fit');
        assert(await p.locator('a[href="/rrq-quick-compare"]').count()>0);
        assert.equal(await p.locator('.lucide-key').count(),0);
        console.log('RRQ links',await p.locator('a[href="/rrq-quick-compare"]').count());
        assert.equal(await p.locator('article a[href*="ferr-optimization"],article a[href*="optimisation-ferr"]').count(),0);
      }
      if(url==='/ferr-optimization'){
        await p.reload();await inspect('reload',expected);
        const link=p.getByRole('link',{name:'View tools',exact:true});
        if(await link.count()){
          await link.focus();await p.keyboard.press('Enter');await p.waitForURL(base+'/tools',{timeout:4000});
          await p.goBack();await inspect('back',expected);
        }else process.exitCode=1;
      }
    }
    console.log('errors',errors.slice(0,4));
    if(errors.length)process.exitCode=1;
    await ctx.close();
  }
  console.log('Blocked origins',Array.from(external));
}finally{
  await browser?.close();
  server.httpServer.close();
}
