// Node 20+. Bundle ES modules as local Blob URLs. No CDN or package install.
import {readFileSync,writeFileSync} from 'node:fs'
const files=['three.js','Reflector.js','merge.js','city.js','actors.js','motion.js','audio.js','game.js']
const read=n=>readFileSync(n,'utf8')
const modules=Object.fromEntries(files.map(n=>[n,read(n)]))
modules['audio.js']=modules['audio.js'].replace('./score.mp3','data:audio/mpeg;base64,'+readFileSync('score.mp3').toString('base64'))
const bundle='<script type="module">const modules='+JSON.stringify(modules).replaceAll('<','\\u003c')+
';const urls={};for(const [name,src] of Object.entries(modules)){const code=src.replace(/from\\s*([\\x27"])\\.\\/([\\w.]+)\\1/g,(_,q,path)=>"from "+q+urls[path]+q);urls[name]=URL.createObjectURL(new Blob([code],{type:"text/javascript"}))}import(urls["game.js"]);</script>'
const page=read('index.html').replace('<script type="module" src="./game.js"></script>',()=>bundle)
writeFileSync('HK-Triad.html',page+'\n<!--\n'+read('THREE-LICENSE')+'\n-->')
