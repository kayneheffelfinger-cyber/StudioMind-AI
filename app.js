const samples=[
['Sleep.server.lua','☾','Sleep points','Reward players over time',`-- ServerScriptService • Script
-- Demo rewards while sitting in a seat named Bed
local Players = game:GetService("Players")

local function setup(player)
    if player:FindFirstChild("leaderstats") then
        return
    end
    local stats = Instance.new("Folder")
    stats.Name = "leaderstats"
    local points = Instance.new("IntValue")
    points.Name = "Sleep"
    points.Parent = stats
    stats.Parent = player

    while player.Parent do
        task.wait(1)
        local char = player.Character
        local hum = char and char:FindFirstChildOfClass("Humanoid")
        local seat = hum and hum.SeatPart
        if seat and seat.Name == "Bed" then
            points.Value += player:GetAttribute("Multiplier") or 1
        end
    end
end

Players.PlayerAdded:Connect(setup)
for _, player in Players:GetPlayers() do
    task.spawn(setup, player)
end`],
['Rebirth.server.lua','↻','Rebirth system','Reset points for a 2× boost',`-- ServerScriptService • Script
-- Create a Part named RebirthPad in Workspace
-- Requires Sleep points. Session only.
local pad = workspace:WaitForChild("RebirthPad")
local prompt = Instance.new("ProximityPrompt")
prompt.ActionText = "Rebirth for 10,000 Sleep"
prompt.Parent = pad
prompt.Triggered:Connect(function(player)
    local stats = player:FindFirstChild("leaderstats")
    local sleep = stats and stats:FindFirstChild("Sleep")
    if sleep and sleep.Value >= 10000 then
        sleep.Value = 0
        local old = player:GetAttribute("Multiplier") or 1
        player:SetAttribute("Multiplier", old * 2)
    end
end)`],
['DreamIsland.server.lua','◇','Dream island','Build a floating world',`-- ServerScriptService • Script
local function block(pos, size, color)
    local part = Instance.new("Part")
    part.Anchored = true
    part.Size = size
    part.Position = pos
    part.Color = color
    part.Parent = workspace
end

local center = Vector3.new(0, 12, 0)
for i = 0, 5 do
    local width = 48 - i * 7
    block(center - Vector3.new(0, i*4, 0),
        Vector3.new(width, 4, width),
        Color3.fromRGB(160-i*16, 128-i*14, 255-i*18))
end
for i = -2, 2 do
    block(center + Vector3.new(i*8, 7, 16),
        Vector3.new(4, 10, 4),
        Color3.fromRGB(105, 74, 162))
    block(center + Vector3.new(i*8, 14, 16),
        Vector3.new(8, 8, 8),
        Color3.fromRGB(254, 191, 255))
end`],
['SleepHUD.client.lua','▤','Sleep HUD','Display a live points counter',`-- StarterPlayerScripts • LocalScript
-- Requires the Sleep points script
local player = game.Players.LocalPlayer
local points = player:WaitForChild("leaderstats"):WaitForChild("Sleep")
local gui = Instance.new("ScreenGui")
gui.ResetOnSpawn = false
gui.Parent = player:WaitForChild("PlayerGui")
local label = Instance.new("TextLabel")
label.Size = UDim2.fromOffset(200, 52)
label.Position = UDim2.fromScale(0.04, 0.12)
label.BackgroundColor3 = Color3.fromRGB(40, 31, 75)
label.TextColor3 = Color3.new(1, 1, 1)
label.TextSize = 22
label.Parent = gui
Instance.new("UICorner", label)
local function update()
    label.Text = "Sleep: " .. points.Value
end
points.Changed:Connect(update)
update()`]]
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
function save(){
 current.history.unshift([new Date().toLocaleTimeString(),current.draft])
 current.history.length=Math.min(25,current.history.length)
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
for(const folder of ['ServerScriptService','StarterPlayerScripts']){
 const d=document.createElement('details');d.open=true
 const summary=document.createElement('summary');summary.textContent=folder;d.append(summary)
 el('tree').append(d)
 files.filter(f=>f.name.includes('client')===folder.startsWith('Starter')).forEach(f=>f.button=button(d,f.name,()=>openFile(f)))
}
function template(i){
 if(current.id){
 if(!confirm('Replace the shared draft with this template? Check the script type and location before applying.'))return
 save();current.draft=samples[i][4];show('draft')
 }else openFile(files[i])
 say('Opened '+samples[i][2]+'. Check the setup comments in the editor before testing.')
}
samples.forEach(([,icon,title,detail],i)=>{
 const b=button(el('ideas'),'',()=>template(i))
 b.innerHTML='<i>'+icon+'</i>'+title+'<small>'+detail+'</small>'
})
openFile(files[0])
code.oninput=()=>{current.draft=code.value;lines()}
code.onscroll=()=>$('pre').scrollTop=code.scrollTop
for(const id of ['draft','original','versions'])el(id).onclick=()=>show(id)
el('save').onclick=()=>{save();say('Saved a version of '+current.name+' for this tab.')}
el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(code.value);say('Copied to clipboard.')}catch{code.select();say('Press Ctrl+C to copy.')}}
el('setup').onclick=el('connect').onclick=()=>$('dialog').showModal()
el('closeDialog').onclick=()=>$('dialog').close()
el('reset').onclick=()=>{chat.replaceChildren();ask.value='';ask.focus()}
async function post(route,data={}){
 if(location.protocol==='file:')throw Error('Start the local server first. See Setup.')
 const r=await fetch('/'+route,{method:'POST',headers:{'Content-Type':'application/json','X-StudioMind':'1'},body:JSON.stringify(data)})
 const result=await r.json()
 if(!r.ok)throw Error(result.error)
 return result
}
function pricing(){
 const paid=!['Templates','Ollama'].includes(mode.value)
 el('cost').textContent=paid?(mode.value==='Dual'?'2 calls':'1 call'):'Free · offline'
 el('hint').textContent=paid?'Sends the current draft and prompt to '+(mode.value==='Dual'?'OpenAI and Grok':mode.value)+'. API charges may apply.':mode.value==='Ollama'?'Uses your local Ollama server.':'Templates use built-in examples. Choose a model for custom edits.'
}
mode.onchange=pricing
async function refresh(){
 try{
 state=await post('state')
 el('settings').textContent='Configured keys: '+(state.keys.join(', ')||'none')+' · '+state.used+'/'+state.limit+' cloud calls used'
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
 el('connection').textContent=shared?'Studio snapshot':'No snapshot'
 el('connection').className=shared?'live':''
 }catch{el('connection').textContent='Server offline';el('connection').className='';el('note').textContent='Start server · see Setup'}
}
const localServer=location.hostname==='127.0.0.1' && location.port==='4317'
if(localServer){
 refresh();setInterval(refresh,2000)
}else{
 el('connection').textContent='Web demo'
 el('note').textContent='Local edits · saved in this tab only'
 el('connect').textContent='Get Studio plugin'
 el('setup').textContent='Get desktop setup'
 mode.disabled=true
 el('hint').textContent='Web demo · Use the desktop setup for AI and Roblox Studio.'
 el('apply').textContent='Set up Studio'
 el('settings').textContent='API keys belong in your local .env file only.'
 el('download').hidden=false
}
el('apply').onclick=async()=>{
 if(!localServer)return el('setup').click()
 try{
 await refresh()
 if(!shared)return el('setup').click()
 if(current!==shared)return say('Open the latest shared script first. You can paste an example into its draft.')
 if(current.draft===current.source)return say('Edit the draft first.')
 if(confirm('Queue the entire draft for '+current.name+'? Review before clicking Apply in Studio.')){
 const r=await post('queue',{id:current.id,source:current.draft});say(r.status)
 }
 }catch(e){say(e.message)}
}
ask.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('form').requestSubmit()}}
$('form').onsubmit=async e=>{
 e.preventDefault()
 const prompt=ask.value.trim(),file=current,source=file.draft,m=mode.value
 if(!prompt||busy)return
 if(['OpenAI','Grok','Dual'].includes(m)&&!confirm(el('hint').textContent+' Continue with '+file.name+'?'))return
 say(prompt,true);ask.value=''
 if(m==='Templates'){
 const i=[/sleep|points/i,/rebirth/i,/island|world/i,/hud|ui|counter/i].map(r=>r.test(prompt)).lastIndexOf(true)
 return i<0?say('Try sleep points, rebirth, island or HUD. Custom requests require a model.'):template(i)
 }
 busy=true;el('send').disabled=true;el('send').textContent='…'
 try{
 const {code:result}=await post('generate',{name:file.name,source,prompt,mode:m})
 if(file.draft!==source){
 file.history.unshift(['AI result',result]);say('Draft changed. Find the AI result in History for '+file.name)
 }else{
 save();file.draft=result;if(current===file)show('draft')
 say(m+' updated '+file.name+'. Compare Original and Draft before using it.')
 }
 }catch(err){say(err.message);ask.value=prompt}
 finally{busy=false;el('send').disabled=false;el('send').textContent='↑'}
}
