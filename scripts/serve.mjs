import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,resolve,sep} from 'node:path'
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.txt':'text/plain','.xml':'application/xml','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg'}
const root=resolve('dist')
createServer(async(req,res)=>{
  try {
    let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    if(pathname.endsWith('/')) pathname+='index.html'
    const file=resolve(root,'.'+pathname)
    if(!file.startsWith(root+sep)) throw Error()
    const bytes=await readFile(file)
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'})
    res.end(bytes)
  } catch {res.writeHead(404);res.end('Not found')}
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'))
