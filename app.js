const $=s=>document.querySelector(s), el=id=>$('#'+id);
const samples=[
['Coins.server.lua','coins','Coin pickups','Collect coins and track scores',`-- ServerScriptService • Script
-- Add anchored Parts named Coin to Workspace.
-- Scores reset when players leave.
local Players = game:GetService("Players")

local function setup(player)
    local stats = player:FindFirstChild("leaderstats")
    if not stats then
        stats = Instance.new("Folder")
        stats.Name = "leaderstats"
        stats.Parent = player
    end
    if not stats:FindFirstChild("Coins") then
        local coins = Instance.new("IntValue")
        coins.Name = "Coins"
        coins.Parent = stats
    end
end

Players.PlayerAdded:Connect(setup)
for _, player in Players:GetPlayers() do
    setup(player)
end

local function connect(coin)
    if not coin:IsA("BasePart") or coin.Name ~= "Coin" then
        return
    end
    coin.CanCollide = false
    local ready = true
    local alpha = coin.Transparency
    coin.Touched:Connect(function(hit)
        local player = Players:GetPlayerFromCharacter(hit.Parent)
        if not player or not ready then return end
        ready = false
        player.leaderstats.Coins.Value += 1
        coin.Transparency = 1
        task.wait(5)
        coin.Transparency = alpha
        ready = true
    end)
end

for _, item in workspace:GetDescendants() do
    connect(item)
end
workspace.DescendantAdded:Connect(connect)`],
['Checkpoints.server.lua','flag','Checkpoints','Respawn at the last flag',`-- ServerScriptService • Script
-- Add SpawnLocations named Checkpoint.
-- Name the neutral starting SpawnLocation Start.
local Players = game:GetService("Players")

local start = workspace:WaitForChild("Start")
local function setup(player)
    player.RespawnLocation = start
end
Players.PlayerAdded:Connect(setup)
for _, player in Players:GetPlayers() do
    setup(player)
end

for _, spawnPoint in workspace:GetDescendants() do
    if spawnPoint:IsA("SpawnLocation")
        and spawnPoint.Name == "Checkpoint" then
        spawnPoint.Neutral = true
        spawnPoint.Touched:Connect(function(hit)
            local player = Players:GetPlayerFromCharacter(hit.Parent)
            if player then
                player.RespawnLocation = spawnPoint
            end
        end)
    end
end`],
['Obby.server.lua','blocks','Obby course','Build a platform run',`-- ServerScriptService • Script
-- Start on a blank baseplate near the origin.
local course = Instance.new("Folder")
course.Name = "PlatformRun"
course.Parent = workspace

local function platform(index)
    local part = Instance.new("Part")
    part.Name = "Step" .. index
    part.Size = Vector3.new(8, 1, 8)
    part.Anchored = true
    part.Position = Vector3.new(
        3 * math.sin(index),
        index * 1.5,
        -11 * index
    )
    part.Color = Color3.fromHSV(index / 16, 0.7, 1)
    part.Parent = course
end

for step = 1, 12 do
    platform(step)
end`],
['Sprint.client.lua','bolt','Sprint controls','Run with Shift or touch',`-- StarterPlayerScripts • LocalScript
local Players = game:GetService("Players")
local actions = game:GetService("ContextActionService")
local player = Players.LocalPlayer
local originalSpeed

local function sprint(_, state)
    local character = player.Character
    local human = character and character:FindFirstChildOfClass("Humanoid")
    if not human then return end
    if state == Enum.UserInputState.Begin then
        originalSpeed = originalSpeed or human.WalkSpeed
        human.WalkSpeed = originalSpeed * 1.5
    elseif originalSpeed then
        human.WalkSpeed = originalSpeed
        originalSpeed = nil
    end
    return Enum.ContextActionResult.Sink
end

player.CharacterAdded:Connect(function()
    originalSpeed = nil
end)
actions:BindAction("Sprint", sprint, true,
    Enum.KeyCode.LeftShift, Enum.KeyCode.ButtonL3)
actions:SetTitle("Sprint", "Run")`]]
const code=el('code'),mode=el('mode'),ask=el('ask'),chat=el('chat')
let current,view,shared,state,busy=false
function button(container,text,fn){
 const b=document.createElement('button')
 b.textContent=text;b.onclick=fn;container.append(b);return b
}
function say(text,user=false){
 const line=document.createElement(user?'p':'div')
 line.textContent=text;chat.append(line);chat.scrollTop=chat.scrollHeight
}
function lines(){
 let n=code.value.split('\n').length
 $('pre').textContent=Array.from({length:n},(_,i)=>i+1).join('\n')
 el('count').textContent='Luau · '+n+' lines'
}
function save(target=current){
 target.history.unshift([new Date().toLocaleTimeString(),target.draft])
 target.history.length=Math.min(25,target.history.length)
}
function show(v){
 view=v
 for(const id of ['draft','original','versions'])el(id).classList.toggle('active',id===v)
 el('editor').hidden=v==='versions'
 el('log').hidden=v!=='versions'
 code.readOnly=v!=='draft'
 el('apply').disabled=el('save').disabled=v!=='draft'
 el('copy').disabled=v==='versions'
 code.value=v==='original'?current.source:current.draft
 lines()
 if(v==='versions'){
  el('log').textContent=current.history.length?'Restore a draft · this tab only':'No saved versions yet.'
  current.history.forEach(([time,body])=>button(el('log'),time+' · '+body.slice(0,40),()=>{save();current.draft=body;show('draft')}))
 }
}
function openFile(item){
 current=item;el('file').textContent=item.name
 document.querySelectorAll('aside button').forEach(b=>b.classList.toggle('active',b===item.button))
 show('draft')
}
const files=samples.map(([name,,, ,source])=>({name,source,draft:source,history:[]}))
const folders=[]
for(const folder of ['ServerScriptService','StarterPlayerScripts']){
 const d=document.createElement('details');d.open=true
 const summary=document.createElement('summary');summary.textContent=folder;d.append(summary)
 el('tree').append(d);folders.push(d)
 files.filter(f=>f.name.includes('client')===folder.startsWith('Starter')).forEach(f=>f.button=button(d,f.name,()=>openFile(f)))
}
el('newScript').onclick=()=>el('newDialog').showModal()
el('cancelScript').onclick=()=>el('newDialog').close()
el('createForm').onsubmit=e=>{
 e.preventDefault()
 const type=el('scriptType').value
 const stem=el('scriptName').value.trim()
 const name=stem+'.'+type+'.lua'
 if(!/^[a-zA-Z0-9_-]{1,40}$/.test(stem)||files.some(f=>f.name.toLowerCase()===name.toLowerCase())){
  el('nameError').textContent='Use a unique name with letters, numbers, dashes or underscores.'
  return
 }
 const folder=folders[type==='client'?1:0]
 const item={name,source:'',draft:'',history:[]}
 item.button=button(folder,name,()=>openFile(item))
 folder.open=true;files.push(item);openFile(item)
 el('newDialog').close();el('nameError').textContent='';el('scriptName').value=''
 code.focus()
}
function template(i){
 if(current.id){
 if(!confirm('Replace the shared draft with this template? Check the script type and location before applying.'))return
 save();current.draft=samples[i][4];show('draft')
 }else openFile(files[i])
 say('Opened '+samples[i][2]+'. Check the setup comments in the editor before testing.')
}
const icons={
 coins:'M4 7a7 4 0 1 0 14 0a7 4 0 1 0 -14 0 M4 7v5c0 5 14 5 14 0V7 M4 12v5c0 5 14 5 14 0v-5',
 flag:'M5 21V4c5-5 10 5 15 0v10c-5 5-10-5-15 0',
 blocks:'M2 13l10 5 10-5v5l-10 5-10-5z M2 13l5-3 M22 13l-5-3 M7 4l5-2 5 2v7l-5 2-5-2z M7 4l5 2 5-2 M12 6v7',
 bolt:'M14 2L4 14h7l-1 8 10-13h-7z'
}
samples.forEach(([,icon,title,detail],i)=>{
 const b=button(el('ideas'),'',()=>template(i))
 b.innerHTML='<i><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="'+icons[icon]+'"/></svg></i>'+title+'<small>'+detail+'</small>'
})
openFile(files[0])
code.oninput=()=>{current.draft=code.value;lines()}
code.onscroll=()=>$('pre').scrollTop=code.scrollTop
for(const id of ['draft','original','versions'])el(id).onclick=()=>show(id)
el('save').onclick=()=>{save();say('Saved a version of '+current.name+' for this tab.')}
el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(code.value);say('Copied to clipboard.')}catch{code.select();say('Press Ctrl+C to copy.')}}
el('setup').onclick=el('connect').onclick=()=>el('setupDialog').showModal()
el('closeDialog').onclick=()=>el('setupDialog').close()
el('reset').onclick=()=>{chat.replaceChildren();ask.value='';ask.focus()}
let pairing='',pollTimer,refreshId=0
async function post(route,data={}){
 if(location.protocol==='file:')throw Error('Start the local server first. See Setup.')
 const headers={'Content-Type':'application/json','X-StudioMind':'1'}
 if(!localServer){
  if(!pairing||!['state','queue'].includes(route))throw Error('Pair this tab first.')
  headers['X-Pairing-Code']=pairing
 }
 const endpoint=(localServer?'':'http://127.0.0.1:4317')+'/'+route
 const r=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify(data),redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:route==='generate'?undefined:AbortSignal.timeout(10000)})
 const result=await r.json()
 if(!r.ok)throw Error(result.error)
 return result
}
function pricing(){
 ask.placeholder=mode.value==='Templates'?'Try “obby” or “coin pickups”…':'Describe a feature or paste an error…'
 const paid=!['Templates','Ollama'].includes(mode.value)
 el('cost').textContent=paid?(mode.value==='Dual'?'2 calls':'1 call'):'Free · offline'
 el('hint').textContent=paid?'Sends the current draft and prompt to '+(mode.value==='Dual'?'OpenAI and Grok':mode.value)+'. API charges may apply.':mode.value==='Ollama'?'Uses your local Ollama server.':'Templates use built-in examples. Choose a model for custom edits.'
}
mode.onchange=pricing
async function refresh(){
 const request=++refreshId
 try{
 const next=await post('state')
 if(request!==refreshId)return false
 state=next
 if(localServer)el('settings').textContent='Configured keys: '+(state.keys.join(', ')||'none')+' · '+state.used+'/'+state.limit+' cloud calls used'
 el('note').textContent=state.status||'Local server ready'
 if(state.script?.id!==shared?.id){
  shared=state.script
  el('shared').textContent=shared?'':'No script shared yet'
  if(shared){
   shared.draft=shared.source;shared.history=[]
   shared.button=button(el('shared'),shared.name,()=>openFile(shared))
   say('Studio shared '+shared.name+'. Select it in Explorer to edit.')
  }
 }
 el('connection').textContent=state.studio?'Studio connected':shared?'Script snapshot':'Bridge ready'
 el('connection').className=state.studio?'live':''
 if(!localServer)el('pairMessage').textContent=state.studio?'Studio connected. Select a script and click Share.':'Paired with server. Click Connect in Studio to check the plugin.'
 return true
 }catch(err){
  if(request!==refreshId)return false
  el('connection').textContent='Server offline';el('connection').className=''
  el('note').textContent='Start server · see Setup'
  if(!localServer)el('pairMessage').textContent=err.message.includes('rejected')?err.message:'Cannot reach the bridge. Start the latest server, allow local network access, or use the local dashboard.'
  return false
 }
}
const localServer=location.hostname==='127.0.0.1' && location.port==='4317'
const sessionKeys=new Map()
const vendor=el('vendor'),token=el('token')
const hasProvider=p=>Object.hasOwn(providers,p)
function keyStatus(){
 const p=vendor.value
 token.value=''
 el('modelId').textContent=(localServer&&state?.models?.[p])||providers[p].model
 el('getKey').href=providers[p].link
 el('forgetKey').disabled=!sessionKeys.has(p)
 el('keyInfo').textContent=sessionKeys.has(p)?'Key added for this tab. Paste another to replace it.':localServer&&state?.keys.includes(p)?'Using the server key from .env.':'No key added for this provider.'
}
function openKeys(){
 if(!localServer && (location.protocol!=='https:' || (typeof window!=='undefined' && window.top!==window.self))){
  say('Open StudioMind directly over HTTPS or use the local setup to add keys.')
  return
 }
 vendor.value=hasProvider(mode.value)?mode.value:'Groq'
 keyStatus()
 el('keyDialog').showModal()
}
if(typeof window!=='undefined')window.addEventListener('pagehide',()=>{sessionKeys.clear();token.value=''})
el('keys').onclick=openKeys
vendor.onchange=keyStatus
el('keyDialog').onclose=()=>{token.value=''}
el('closeKeys').onclick=()=>el('keyDialog').close()
el('forgetKey').onclick=()=>{sessionKeys.delete(vendor.value);keyStatus();pricing()}
el('useKey').onclick=()=>{
 const p=vendor.value,k=token.value.trim()
 if(!/^[!-~]{12,512}$/.test(k)){
  el('keyInfo').textContent='Paste only the key, without spaces or a Bearer prefix.'
  return
 }
 sessionKeys.set(p,k);token.value=''
 mode.value=p;pricing();el('keyDialog').close()
 say(p+' selected. Send a prompt to try the key.')
}
token.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();el('useKey').click()}}
el('transport').textContent=localServer?'The local server sends requests to your provider. For persistent keys, use .env.':'Your browser sends the key, filename, draft and prompt directly to the selected provider. OpenRouter forwards prompts to a model provider. For sensitive work, use the local setup.'
if(!localServer){
 el('localModes').disabled=true
 el('localModes').hidden=true
}
async function requestCode(m,name,source,prompt){
 const key=sessionKeys.get(m)
 if(localServer)return (await post('generate',{name,source,prompt,mode:m,key})).code
 if(!hasProvider(m)||!key)throw Error('Choose a provider and add a key first.')
 const {base,model}=providers[m]
 return completion(m,key,base,model,JSON.stringify({request:prompt,script:name,source}))
}

if(localServer){
 refresh();setInterval(refresh,2000)
}else{
 el('connection').textContent='Web workspace'
 el('note').textContent='Local edits · saved in this tab only'
 el('connect').textContent='Connect Studio'
 el('localGuide').hidden=true
 const field=el('pairCode')
 el('setupDialog').onclose=()=>{field.value=''}
 function detach(){
  clearInterval(pollTimer);refreshId++
  pairing='';field.value='';shared=null;state=null
  el('shared').textContent='No script shared yet'
  el('pair').hidden=false;field.hidden=false;el('disconnect').hidden=true
  el('connection').textContent='Web workspace';el('connection').className=''
  el('pairMessage').textContent='Disconnected. Restart the server to invalidate the code. Already queued edits stay queued.'
  el('apply').textContent='Set up Studio'
  el('note').textContent='Local edits · saved in this tab only'
 }
 el('disconnect').onclick=detach
 el('pair').onclick=async()=>{
  if(location.hostname!=='kayneheffelfinger-cyber.github.io'||location.protocol!=='https:'||window.top!==window.self){
   el('pairMessage').textContent='Open the official StudioMind website directly to pair.'
   return
  }
  const value=field.value.trim()
  field.value=''
  if(!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)){
   el('pairMessage').textContent='Use the pairing code from the terminal, not an API key.'
   return
  }
  pairing=value;el('pair').disabled=true
  el('pairMessage').textContent='Connecting to the server on this computer…'
  const ready=await refresh()
  el('pair').disabled=false
  if(!ready){pairing='';return}
  el('pair').hidden=true;field.hidden=true;el('disconnect').hidden=false
  el('apply').textContent='Send to Studio'
  pollTimer=setInterval(refresh,2500)
 }
 if(typeof window!=='undefined')window.addEventListener('pagehide',detach)
 el('setup').textContent='Studio setup'
 mode.disabled=false
 el('hint').textContent='Select API keys for Groq, Gemini or OpenRouter. Templates work offline.'
 el('apply').textContent='Set up Studio'
 el('settings').textContent='Use API keys in the header for browser access.'
 el('download').hidden=false
}
el('apply').onclick=async()=>{
 if(!localServer&&!pairing)return el('setup').click()
 try{
 if(!await refresh())return say('Check the Studio connection and try again.')
 if(!shared)return el('setup').click()
 if(current!==shared)return say('Open the latest shared script first. You can paste an example into its draft.')
 if(current.draft===current.source)return say('Edit the draft first.')
 if(confirm('Queue the entire draft for '+current.name+'? Review before clicking Apply in Studio.')){
 const r=await post('queue',{id:current.id,source:current.draft});say(r.status)
 }
 }catch(e){say(e.message)}
}
ask.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('article form').requestSubmit()}}
$('article form').onsubmit=async e=>{
 e.preventDefault()
 const prompt=ask.value.trim(),file=current,source=file.draft,m=mode.value
 if(!prompt||busy)return
 if([...sessionKeys.values()].some(k=>prompt.includes(k)||source.includes(k)||file.name.includes(k))){
  say('Remove the API key from the prompt, filename or draft before sending.')
  return
 }
 if(hasProvider(m)&&!sessionKeys.has(m)&&!(localServer&&state?.keys.includes(m)))return openKeys()
 if(!['Templates','Ollama'].includes(m)&&!confirm('Send the prompt, filename and entire current draft of '+file.name+' to '+(m==='Dual'?'OpenAI and Grok':m==='OpenRouter'?'OpenRouter and its chosen model provider':m)+'? API charges may apply.'))return
 say(prompt,true);ask.value=''
 if(m==='Templates'){
 const i=[/coin|score|leaderstat/i,/checkpoint|respawn|flag/i,/obby|course|platform/i,/sprint|run faster|speed/i].map(r=>r.test(prompt)).lastIndexOf(true)
 return i<0?say('Try coins, checkpoints, obby or sprint. Custom requests require a model.'):template(i)
 }
 busy=true;el('send').disabled=true;el('send').textContent='…'
 try{
 const result=await requestCode(m,file.name,source,prompt)
 if(file.draft!==source){
 file.history.unshift(['AI result',result]);say('Draft changed. Find the AI result in History for '+file.name)
 }else{
 save(file);file.draft=result;if(current===file)show('draft')
 say(m+' updated '+file.name+'. Compare Original and Draft before using it.')
 }
 }catch(err){say(err.message);ask.value=prompt}
 finally{busy=false;el('send').disabled=false;el('send').textContent='↑'}
}
