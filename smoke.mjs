import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const url='http://127.0.0.1:4317'
const api=(route,data={},headers={'X-StudioMind':'1'})=>fetch(url+'/'+route,{method:'POST',headers,body:JSON.stringify(data)})
assert.equal((await api('state',{},{})).status,400)
assert.equal((await api('state',{}, {'X-StudioMind':'1',Origin:'https://example.com'})).status,400)
const html=await (await fetch(url)).text()
const js=await (await fetch(url+'/providers.js')).text()+'\n'+await (await fetch(url+'/app.js')).text()
const dom={}
function element(){return {classList:{toggle(){}},children:[],append(e){this.children.push(e)},getContext(){return {fillRect(){}}}}}
const context=vm.createContext({document:{querySelector:s=>dom[s]??=element(),querySelectorAll:()=>[],createElement:element},AbortSignal,location:{protocol:'http:',hostname:'127.0.0.1',port:'4317'},fetch:(path,o)=>fetch(url+path,o),confirm:()=>true,setInterval(){}})
vm.runInContext(js,context)
dom['#ideas'].children[1].onclick()
assert.match(dom['#code'].value,/RespawnLocation/)
dom['#save'].onclick()
dom['#versions'].onclick()
dom['#log'].children[0].onclick()
const {id}=await (await api('share',{name:'test',source:'print(1)'})).json()
await vm.runInContext('refresh()',context)
dom['#shared'].children.at(-1).onclick()
dom['#code'].value='print(2)'
dom['#code'].oninput()
await dom['#apply'].onclick()
assert.equal((await (await api('take',{id})).json()).code,'print(2)')
assert.equal(fs.readFileSync('backups/'+id+'.luau','utf8'),'print(1)')
assert.equal((await api('take',{id})).status,400)
assert.equal((await api('ack',{id,ok:true})).status,200)
assert.equal((await api('queue',{id,source:'test'})).status,400)
console.log('Passed editor, backup, bridge, origin, replay and stale snapshot checks')

const web = {}
let sent, failure=0, finish='stop'
vm.runInNewContext(js,{
 document:{querySelector:s=>web[s]??=element(),querySelectorAll:()=>[],createElement:element},
 confirm:()=>true,AbortSignal,fetch:async(endpoint,options)=>{
  sent={endpoint,options}
  return {ok:!failure,status:failure,json:async()=>({choices:[{finish_reason:finish,message:{content:'print(42)'}}]})}
 },
 location:{hostname:'kayneheffelfinger-cyber.github.io',protocol:'https:'}
})
assert.equal(web['#mode'].disabled,false)
assert.equal(web['#download'].hidden,false)
web['#ideas'].children[2].onclick()
assert.match(web['#code'].value,/Instance.new/)
console.log('Passed static demo checks')

web['#scriptType']={value:'client'}
web['#scriptName']={value:'Inventory'}
web['#newDialog']={close(){}}
web['#code'].focus=()=>{}
web['#scriptName'].value='Inventory'
web['#createForm'].onsubmit({preventDefault(){}})
assert.equal(web['#file'].textContent,'Inventory.client.lua')
assert.equal(web['#code'].value,'')
web['#scriptName'].value='Inventory'
web['#createForm'].onsubmit({preventDefault(){}})
assert.match(web['#nameError'].textContent,/unique/)
console.log('Passed blank script checks')
web['#keyDialog'].showModal=()=>{}
web['#keyDialog'].close=()=>{}
const submit=()=>web['article form'].onsubmit({preventDefault(){}})
for(const [provider,host] of Object.entries({Groq:'api.groq.com',Gemini:'generativelanguage.googleapis.com',OpenRouter:'openrouter.ai'})){
 web['#keys'].onclick()
 web['#vendor'].value=provider
 web['#vendor'].onchange()
 const key='mock-credential-'+provider
 web['#token'].value=key
 web['#useKey'].onclick()
 assert.equal(web['#token'].value,'')
 assert.equal(web['#mode'].value,provider)
 web['#ask'].value='Add a test print'
 await submit()
 assert.equal(new URL(sent.endpoint).hostname,host)
 assert.equal(sent.options.headers.Authorization,'Bearer '+key)
 assert.equal(sent.options.body.includes(key),false)
 assert.equal(web['#code'].value,'print(42)')
 for(const [status,reason] of [[401,'stop'],[429,'stop'],[0,'length']]){
  failure=status;finish=reason
  web['#code'].value='keep this';web['#code'].oninput()
  web['#ask'].value='try'
  await submit()
  assert.equal(web['#code'].value,'keep this')
 }
 failure=0;finish='stop'
 web['#keys'].onclick();web['#forgetKey'].onclick()
 sent=null;await submit();assert.equal(sent,null)
}
console.log('Passed tab key routing, removal and failure checks')
