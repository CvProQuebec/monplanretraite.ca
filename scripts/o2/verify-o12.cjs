const fs=require('fs'),path=require('path'),assert=require('assert'),{chromium}=require('playwright')
;(async()=>{const b=await chromium.launch({channel:'chrome'});try{
for(let u of process.argv.slice(2)){
const p=await b.newPage({viewport:{width:320,height:800},acceptDownloads:true})
p.setDefaultTimeout(6000)
p.on('pageerror',e=>console.error(e.message))
let local=u==='file',en=u.startsWith('/en')
if(!local)await p.route('**/*',r=>{let v=new URL(r.request().url());if(v.hostname!=='127.0.0.1')return r.abort();let f=path.resolve('dist','.'+v.pathname);return r.fulfill({path:f.startsWith(path.resolve('dist')+path.sep)&&fs.existsSync(f)?f:'dist/index.html'})})
await p.goto(local?require('url').pathToFileURL(path.resolve('../Bibliotheque-O12.html')).href:'http://127.0.0.1:5173'+u)
let cards=p.locator('.libcard'),nav=k=>p.locator('.libnav button').nth(k).click(),find=p.locator('.libhero input')
await cards.first().waitFor();assert.equal(await cards.count(),50)
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320)
await p.setViewportSize({width:1200,height:880})
if(local)await p.screenshot({path:'../home12.png'})
await find.fill(en?'I need to sell my home':'Je dois vendre ma maison')
console.log(u,await cards.first().innerText());assert((await cards.first().innerText()).includes('27'))
await cards.first().click();await p.locator('.libfoot button.main').click()
await p.reload();await cards.first().waitFor();assert.equal(await p.locator('progress').getAttribute('value'),'1')
await p.locator('.libprogress button').click();await p.locator('.o2').waitFor();await p.locator('.libtop button').first().click()
await nav(1);await p.locator('summary').last().click()
for(let j of [0,1])await p.locator('.libcustom input').nth(j).check()
await p.locator('.libcustom button').click();assert.equal(await cards.count(),8)
await p.reload();await cards.first().waitFor();await nav(1);assert.equal(await p.locator('.libcustom input:checked').count(),2);await nav(2)
for(let j=0;j<2;j++){
for(let a of await p.locator('.libcard a').all()){
let name=await a.getAttribute('download'),href=await a.getAttribute('href')
if(local){let [d]=await Promise.all([p.waitForEvent('download'),a.click()]);assert(fs.readFileSync(await d.path()).equals(fs.readFileSync('public/fiches/'+name)))}
else assert(fs.existsSync('dist'+href))
}
await p.locator('.libtop button').last().click()
}
await nav(0)
if(local){
for(let lang=0;lang<2;lang++){
for(let k=0;k<50;k++){
await cards.nth(k).click();assert.equal(await p.locator('.o2card').count(),4)
assert((await p.innerText('.o2top b')).includes(String(k+1).padStart(2,'0')))
await p.locator('.libtop button').first().click()
}
await p.locator('.libtop button').last().click()
}}
console.log('OK',u);await p.close()
}}finally{await b.close()}})()
