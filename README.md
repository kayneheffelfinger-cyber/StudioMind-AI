# StudioMind AI

Local Roblox script editor for creating server and client scripts across game genres. GitHub stores the code. Run the website on the same computer as Studio. GitHub Pages alone cannot run the bridge.

## Browser demo

The gh-pages branch contains a static demo for GitHub Pages. Try coin pickups, checkpoints, an obby course and sprint controls, edit Luau, save versions in this tab and copy code. No API keys or Studio access are used on the public page. For AI or plugin access, [download the full project](https://github.com/kayneheffelfinger-cyber/StudioMind-AI/archive/refs/heads/main.zip) and follow the instructions below.

## First run

1. Extract the whole ZIP. Install [Node.js 24 LTS](https://nodejs.org/) if needed. No npm packages required.
2. On Windows double-click Start-Windows.bat. On Mac open Terminal in this directory and run `node server.mjs --open`. Keep the terminal open. If needed visit http://127.0.0.1:4317 in your browser.
3. Click New script for a blank Script or LocalScript, or choose Obby course for an example. You can edit, copy, and save draft versions without credentials. Templates match keywords and are prewritten. History lives in this tab until reload or snapshot replacement.
4. For a first Studio test, open a disposable baseplate. Use Studio's Plugins Folder command to open the local plugins directory. Copy StudioMind.lua there, then restart Studio. If needed, paste the plugin source into a Script in a blank place, right-click it, choose Save as Local Plugin and remove the temporary Script before playtesting. Install only one copy.
5. In edit mode select a blank Script in ServerScriptService. On the Plugins tab click StudioMind's Share button and allow local HTTP and script editing permissions if prompted. Check Output for messages.
6. Select that script under From Studio in the browser, then click Obby course. Review the entire draft. Click Send to Studio and confirm. Back in Studio keep the same script selected and click Apply. Check Output, then Play and look above the baseplate. Share again before another change.

Only one script snapshot and one queued replacement are active at once across all tabs and places. Send queues the exact text at that moment. Share again to discard it. Original files are saved under backups/ before delivery. Restore with Studio Undo or copy the backup contents into your script. Sample scripts are session-only and may need objects listed in their comments. No data persistence or automatic publishing to Roblox.

## Optional AI

Copy config.example to .env in this folder. Fill in OPENAI_API_KEY and/or XAI_API_KEY, save and restart. Never share that file or commit secrets. Optional settings OPENAI_MODEL, XAI_MODEL and OLLAMA_MODEL override model names. Dual sends the request to OpenAI then asks Grok to revise the result. Each request includes the current draft, file name and prompt only. Previous messages are not sent. Read the result before applying it. Calls may cost money. MAX_CALLS defaults to 10 cloud attempts per server launch including failures. This is not a dollar budget. Use provider billing controls too.

For local AI install [Ollama](https://ollama.com), run `ollama pull qwen2.5-coder:7b` and keep Ollama running. Select Ollama in the dropdown. Performance depends on your machine.

Use on a trusted personal computer only. The bridge listens on loopback and checks browser origins. Other local programs can access this service. Do not tunnel it to the internet. Stop with Ctrl+C.

## Developer check

Start a fresh server without real Studio work open, then run `node smoke.mjs` in another terminal in this directory. It replaces the current snapshot with test data and checks the editor against a simulated DOM, local backup, transfer and rejection paths.
