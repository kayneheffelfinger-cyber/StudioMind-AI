import registry from './providers.js'
const {providers,completion}=registry
import http from 'node:http'
import fs from 'node:fs'
import {randomUUID} from 'node:crypto'
import {execFile} from 'node:child_process'
process.chdir(import.meta.dirname)
if(fs.existsSync('.env')) process.loadEnvFile('.env')
const env=process.env, host='127.0.0.1:4317', url='http://'+host
const webOrigin='https://kayneheffelfinger-cyber.github.io'
const pairingCode=randomUUID()
let lastStudio=0
let script=null, pending=null, status='', used=0
const limit=Number(env.MAX_CALLS??10)
const models={
 OpenAI:[env.OPENAI_API_KEY,'https://api.openai.com/v1',env.OPENAI_MODEL||'gpt-4.1-mini'],
 Grok:[env.XAI_API_KEY,'https://api.x.ai/v1',env.XAI_MODEL||'grok-4.7'],
 Ollama:['local','http://127.0.0.1:11434/v1',env.OLLAMA_MODEL||'qwen2.5-coder:7b']
}
for(const [p,{base,model}] of Object.entries(providers)){
 const prefix=p.toUpperCase()
 models[p]=[env[prefix+'_API_KEY'],base,env[prefix+'_MODEL']||model]
}
function check(ok,msg='Invalid request'){if(!ok) throw Error(msg)}
async function generate(mode,prompt,override){
 const [configured,base,model]=models[mode]
 if(override!==undefined)check(Object.hasOwn(providers,mode)&&typeof override==='string'&&/^[!-~]{12,512}$/.test(override))
 const key=override??configured
 check(key,'Add the '+mode+' key in .env and restart. See Setup.')
 if(mode!=='Ollama'){
  check(used<limit,'Session call limit reached.')
  used++
 }
 return completion(mode,key,base,model,prompt)

}
http.createServer(async(req,res)=>{
 const reply=x=>res.end(JSON.stringify(x))
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Frame-Options','DENY')
 try{
 const path=req.url.split('?')[0]
 check(req.headers.host===host)
 const web=req.headers.origin===webOrigin
 if(web){
  check(['/state','/queue'].includes(path),'Not available to the website')
  res.setHeader('Access-Control-Allow-Origin',webOrigin)
  res.setHeader('Vary','Origin')
  if(req.method==='OPTIONS'){
   res.setHeader('Access-Control-Allow-Methods','POST')
   res.setHeader('Access-Control-Allow-Headers','Content-Type, X-StudioMind, X-Pairing-Code')
   res.setHeader('Access-Control-Allow-Private-Network','true')
   res.writeHead(204);return res.end()
  }
  check(req.headers['x-pairing-code']===pairingCode,'Pairing code rejected. Copy the current code from the server window.')
 }else check(!req.headers.origin||req.headers.origin===url)
 if(req.method==='GET'&&['/','/StudioMind.lua','/app.js','/providers.js'].includes(path)){
 res.setHeader('Content-Type',path==='/'?'text/html; charset=utf-8':path.endsWith('.js')?'text/javascript':'text/plain')
 return res.end(fs.readFileSync(path==='/'?'index.html':path.slice(1)))
 }
 res.setHeader('Content-Type','application/json')
 check(req.method==='POST'&&req.headers['x-studiomind']==='1')
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;check(body.length<500000,'Too large')}
 const {id,source,name,mode,prompt,ok,key}=JSON.parse(body)
 if(path==='/heartbeat'){
  lastStudio=Date.now()
  return reply({connected:true})
 }
 const studio=Date.now()-lastStudio<16000
 if(path==='/state'&&web)return reply({script,status,studio})
 if(path==='/state')return reply({script,status,studio,used,limit,models:Object.fromEntries(Object.keys(providers).map(p=>[p,models[p][2]])),keys:['OpenAI','Grok',...Object.keys(providers)].filter(m=>models[m][0])})
 if(path==='/share'){
 check(typeof source==='string'&&source.length<=60000&&typeof name==='string')
 lastStudio=Date.now()
 script={id:randomUUID(),source,name}
 pending=null;status='Snapshot shared'
 return reply({id:script.id})
 }
 if(path==='/generate'){
 check(['OpenAI','Grok','Dual','Ollama',...Object.keys(providers)].includes(mode)&&typeof source==='string'&&source.length<=60000&&typeof prompt==='string'&&prompt.length<=4000)
 const input=JSON.stringify({request:prompt,script:name,source})
 if(mode==='Dual')check(models.Grok[0]&&models.OpenAI[0]&&used+2<=limit,'Dual requires both keys and two remaining calls.')
 let code=await generate(mode==='Dual'?'OpenAI':mode,input,key)
 if(mode==='Dual')code=await generate('Grok','Review and correct this draft against the original request. Return full source. '+JSON.stringify({input,code}))
 return reply({code})
 }
 check(script&&script.id===id,'Share the script again from Studio.')
 if(path==='/queue'){
 check(typeof source==='string'&&source.trim()&&source.length<=60000)
 pending=source;status='Queued · click Apply in Studio'
 return reply({status})
 }
 if(path==='/take'){
 check(pending,'No queued change')
 fs.mkdirSync('backups',{recursive:true})
 fs.writeFileSync('backups/'+id+'.luau',script.source)
 const code=pending;pending=null;status='Waiting for Studio confirmation'
 return reply({code})
 }
 if(path==='/ack'){
 status=ok?'Applied · share again to refresh':'Rejected · share again'
 script=null;pending=null
 return reply({status})
 }
 throw Error('Unknown route')
 }catch(e){res.statusCode=400;reply({error:e.message})}
}).listen(4317,'127.0.0.1',()=>{
 console.log('StudioMind AI  '+url+'  •  Keep this window open')
 console.log('Optional website pairing code (private, changes on restart):',pairingCode)
 if(process.argv.includes('--open'))execFile(process.platform==='win32'?'explorer.exe':'open',[url],()=>{})
})
