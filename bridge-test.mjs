// Runs against a NEW temporary local server only. Stop StudioMind first.
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
import {once} from 'node:events'
process.chdir(import.meta.dirname)
const server=spawn(process.execPath,['server.mjs'],{stdio:['ignore','pipe','inherit']})
try{
 let output=''
 for await(const chunk of server.stdout){
  output+=chunk
  if(output.includes('pairing code'))break
 }
 const code=output.trim().split(' ').at(-1)
 assert.match(code,/^[0-9a-f-]{36}$/)
 const origin='https://kayneheffelfinger-cyber.github.io'
 const url='http://127.0.0.1:4317/'
 const call=(route,body={},headers={})=>fetch(url+route,{method:'POST',headers:{'X-StudioMind':'1',...headers},body:JSON.stringify(body)})
 const auth={origin,'X-Pairing-Code':code}
 const options=await fetch(url+'state',{method:'OPTIONS',headers:{origin}})
 assert.equal(options.status,204)
 assert.equal(options.headers.get('access-control-allow-origin'),origin)
 assert.equal((await call('state',{},{origin})).status,400)
 assert.equal((await call('state',{},{...auth,origin:'https://example.com'})).status,400)
 assert.equal((await call('state',{},{origin,'X-Pairing-Code':'invalid'})).status,400)
 for(const path of ['generate','take','ack','share','heartbeat'])assert.equal((await call(path,{},auth)).status,400)
 assert.equal((await call('heartbeat')).status,200)
 const data=await (await call('state',{},auth)).json()
 assert.equal(data.studio,true);assert(!('keys' in data))
 const dom={}
 function element(){return {classList:{toggle(){}},children:[],append(e){this.children.push(e)}}}
 const window={addEventListener(){}}
 window.self=window.top=window
 const ctx=vm.createContext({window,document:{querySelector:s=>dom[s]??=element(),querySelectorAll:()=>[],createElement:element},
 location:new URL(origin),fetch:(path,o)=>fetch(path,{...o,headers:{...o.headers,origin}}),AbortSignal,confirm:()=>true,setInterval(){},clearInterval(){}})
 vm.runInContext(fs.readFileSync('providers.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx)
 dom['#pairCode'].value=code
 await dom['#pair'].onclick()
 assert.equal(dom['#connection'].textContent,'Studio connected')
 const {id}=await (await call('share',{name:'Demo',source:'print(1)'})).json()
 await vm.runInContext('refresh()',ctx)
 dom['#shared'].children.at(-1).onclick()
 dom['#code'].value='print(3)';dom['#code'].oninput()
 await dom['#apply'].onclick()
 assert.equal((await (await call('take',{id})).json()).code,'print(3)')
 assert.equal((await call('ack',{id,ok:true})).status,200)
 dom['#disconnect'].onclick()
 assert.equal(vm.runInContext('pairing',ctx),'')
 console.log('Passed pairing, route restrictions, connection status, website edit, delivery and disconnect')
}finally{
 if(server.exitCode===null){server.kill();await once(server,'exit')}
}
