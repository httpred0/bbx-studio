import {mkdir,copyFile,readFile,writeFile,cp,access} from 'node:fs/promises'

const parts=JSON.parse(await readFile('assets/parts.json','utf8'))
const files=new Set()
for(const [key,[,draws]] of Object.entries(parts)){
  if(!draws.length)throw Error('Empty part '+key)
  for(const [mesh,texture] of draws){
    files.add(mesh)
    if(texture)files.add(texture)
  }
}
await Promise.all([...files].map(name=>access('assets/'+name)))
await mkdir('dist/ui',{recursive:true})
for(const file of ['studio.css','studio.js','catalog.js','controls.js','webgl.js','x-tower.png']){
  await copyFile('ui/'+file,'dist/ui/'+file)
}
await cp('ui/bladers','dist/ui/bladers',{recursive:true})
await cp('assets','dist/assets',{recursive:true})
const html=(await readFile('index.html','utf8'))
  .replace(/<style id="localTower">.*?<\/style>/,'')
  .replace(/<script type="application\/json" id="localPortraits">.*?<\/script>/,'')
  .replace(/<img id="model"[^>]*>/,'<canvas id="model" src="webgl" width="960" height="960" aria-label="3D Beyblade"></canvas>')
  .replace('<script src="/ui/studio.js">','<script src="/ui/webgl.js"></script><script src="/ui/studio.js">')
await writeFile('dist/index.html',html)
console.log('Ready:',Object.keys(parts).length,'parts and variants,',files.size,'shared assets')
