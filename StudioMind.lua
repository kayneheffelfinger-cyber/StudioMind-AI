-- Install as a local Studio plugin. No automatic edits or polling.
local http = game:GetService("HttpService")
local editor = game:GetService("ScriptEditorService")
local history = game:GetService("ChangeHistoryService")
local toolbar = plugin:CreateToolbar("StudioMind")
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
