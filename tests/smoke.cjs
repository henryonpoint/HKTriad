// npm install --no-save playwright && npx playwright install chromium
// From the project root run node tests/smoke.cjs
const {chromium}=require('playwright')
const fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 let complete=false,errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',msg=>{console.log(msg.text());if(msg.text()==='TESTS COMPLETE')complete=true})
 await page.route('http://localhost/**',route=>{
 const path=new URL(route.request().url()).pathname.slice(1)||'index.html'
 if(path!=='game.js')return route.fulfill({path})
 const body=fs.readFileSync(path,'utf8').split('requestAnimationFrame(loop)')[0]+'}\n'+fs.readFileSync('tests/mission.txt','utf8')
 return route.fulfill({contentType:'text/javascript',body})
 })
 await page.goto('http://localhost/')
 for(let i=0;i<100&&!complete&&!errors.length;i++)await page.waitForTimeout(100)
 if(!complete||errors.length)throw Error(errors.join('\n')||'Incomplete mission checks')
 }finally{await browser.close()}
})()