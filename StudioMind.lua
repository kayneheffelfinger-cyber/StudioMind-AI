-- Install as a local Studio plugin. Connect starts a status ping only. Share and Apply are manual.
local http = game:GetService("HttpService")
local editor = game:GetService("ScriptEditorService")
local history = game:GetService("ChangeHistoryService")
local toolbar = plugin:CreateToolbar("StudioMind")
local connect = toolbar:CreateButton("Connect", "Toggle the local StudioMind connection check", "", "Connect")
local share = toolbar:CreateButton("Share", "Share selected script with local StudioMind", "", "Share")
local apply = toolbar:CreateButton("Apply", "Apply the queued edit to the same selected script", "", "Apply")
local snapshot, busy
local function post(route, data)
 local r = http:RequestAsync({
  Url = "http://127.0.0.1:4317/" .. route, Method = "POST",
  Headers = {["Content-Type"]="application/json", ["X-StudioMind"]="1"},
  Body = http:JSONEncode(data)
 })
 local result = http:JSONDecode(r.Body)
 assert(r.Success, result.error or "Bridge unavailable")
 return result
end
local running = false
local generation = 0
local function stop()
 generation += 1
 running = false
 connect:SetActive(false)
end
plugin.Unloading:Connect(stop)
connect.Click:Connect(function()
 if running then
  stop()
  print("StudioMind status check stopped")
  return
 end
 if game:GetService("RunService"):IsRunning() then
  warn("StudioMind: stop playtesting first")
  return
 end
 running = true
 local session = generation
 local first = true
 while session == generation do
  local ok, result = pcall(post, "heartbeat", {version=2})
  if session ~= generation then return end
  if not ok or not result.connected then
   stop()
   warn("StudioMind: start the latest local server and allow HTTP access to 127.0.0.1", result)
   return
  end
  if first then
   connect:SetActive(true)
   print("StudioMind connected. Select a script and click Share.")
   first = false
  end
  task.wait(5)
 end
end)
local function bind(button, callback)
 button.Click:Connect(function()
  if busy then return end
  busy = true
  local ok, err = pcall(function()
   assert(not game:GetService("RunService"):IsRunning(), "Stop playtesting first")
   local items = game:GetService("Selection"):Get()
   assert(#items == 1 and items[1]:IsA("LuaSourceContainer"), "Select one script")
   callback(items[1])
  end)
  busy = false
  if not ok then warn("StudioMind: ", err) end
 end)
end
bind(share, function(target)
 local original = editor:GetEditorSource(target)
 local response = post("share", {name=target:GetFullName().." ("..target.ClassName..")",source=original})
 snapshot = {target=target,original=original,id=response.id}
 print("StudioMind shared", target:GetFullName())
end)
bind(apply, function(target)
 local s = snapshot
 assert(s and s.target == target, "Share this script first")
 assert(editor:GetEditorSource(target)==s.original, "Script changed. Share again.")
 local code = post("take", {id=s.id}).code
 local recording = history:TryBeginRecording("StudioMindEdit","StudioMind edit")
 assert(recording, "Cannot start undo recording")
 local changed = false
 local ok, err = pcall(function()
  editor:UpdateSourceAsync(target,function(current)
   changed = current == s.original
   if changed then return code end
   return nil
  end)
 end)
 local success = ok and changed
 history:FinishRecording(recording, success and Enum.FinishRecordingOperation.Commit or Enum.FinishRecordingOperation.Cancel)
 snapshot = nil
 if success then print("StudioMind applied",target:GetFullName()) end
 post("ack",{id=s.id,ok=success})
 assert(success,err or "Source changed during edit")
end)
