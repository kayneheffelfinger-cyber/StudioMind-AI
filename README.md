# StudioMind AI

Local Roblox script editor for creating server and client scripts across game genres. GitHub stores the code. Run the website on the same computer as Studio. GitHub Pages alone cannot run the bridge.

## Use your API key on the website

Open [StudioMind AI](https://kayneheffelfinger-cyber.github.io/StudioMind-AI/), select **API keys**, choose a provider, paste your own key and select **Use in this tab**. Select a script or create one, enter a prompt and confirm the request. Check the draft before copying it into Studio.

| Provider | Default model | Local key variable |
| --- | --- | --- |
| [Groq](https://console.groq.com/keys) | llama-3.3-70b-versatile | GROQ_API_KEY |
| [Gemini](https://aistudio.google.com/apikey) | gemini-3.5-flash-lite | GEMINI_API_KEY |
| [OpenRouter](https://openrouter.ai/settings/keys) | openrouter/free | OPENROUTER_API_KEY |

The web app holds keys in memory per tab. Select the provider and **Remove key**, or reload to clear all keys and unsaved work. Removing a key leaves any ongoing request active. Revoke compromised keys at the provider. Only use restricted keys on trusted devices. Browser extensions and scripts on this origin could access keys. Prefer the local .env setup for sensitive credentials.

The public site sends your key directly to the chosen service with the filename, prompt and complete draft. OpenRouter may route your input to different model providers. Check each provider’s data policy, quotas and billing. Templates require no credentials. The public site has no server call cap. For browser restrictions, OpenAI, Grok, Dual, Ollama or the Studio plugin, [download the full project](https://github.com/kayneheffelfinger-cyber/StudioMind-AI/archive/refs/heads/main.zip).

## Connect Roblox Studio

1. On the computer running Studio, extract the [latest ZIP](https://github.com/kayneheffelfinger-cyber/StudioMind-AI/archive/refs/heads/main.zip) and install [Node.js 24](https://nodejs.org/).
2. Close Studio. On Windows run Install-Plugin-Windows.bat, then Start-Windows.bat. On Mac copy StudioMind.lua to the Studio Plugins folder and run `node server.mjs --open` in the extracted folder. Restart Studio. If the toolbar is missing, check the manual instructions below.
3. Use the dashboard at http://127.0.0.1:4317 directly, or choose **Connect Studio** on the public website and paste the private pairing code printed in the terminal. Allow local network access if asked. If your browser blocks this, use the local dashboard.
4. In a test place, stop playtesting and click **Plugins → StudioMind → Connect**. Grant local HTTP access if prompted. The dashboard should say **Studio connected**. Click Connect again to stop the five-second status checks. They send no source. A shared script also counts as recent contact for 16 seconds.
5. Select one script in Explorer and click **Share**. Open the script under **From Studio** in StudioMind, edit the draft, then **Send to Studio**. Check the draft before you click **Apply** in Studio. Share again after applying.

Use the code only on the official StudioMind page. It authorizes access to shared snapshots and queuing edits for this server run. The website cannot apply an edit itself. Disconnect stops polling and clears the code from this tab. Existing drafts and queued edits remain. Close the terminal to revoke all pairings and clear the queue. No API key is required for the connection. Ollama works from the local dashboard.

## Manual setup and example

1. Extract the whole ZIP. Install [Node.js 24 LTS](https://nodejs.org/) if needed. No npm packages required.
2. On Windows double-click Start-Windows.bat. On Mac open Terminal in this directory and run `node server.mjs --open`. Keep the terminal open. If needed visit http://127.0.0.1:4317 in your browser.
3. Click New script for a blank Script or LocalScript, or choose Obby course for an example. You can edit, copy, and save draft versions without credentials. Templates match keywords and are prewritten. History lives in this tab until reload or snapshot replacement.
4. For a first Studio test, open a disposable baseplate. Use Studio's Plugins Folder command to open the local plugins directory. Copy StudioMind.lua there, then restart Studio. If needed, paste the plugin source into a Script in a blank place, right-click it, choose Save as Local Plugin and remove the temporary Script before playtesting. Install only one copy.
5. In edit mode select a blank Script in ServerScriptService. On the Plugins tab click StudioMind's Share button and allow local HTTP and script editing permissions if prompted. Check Output for messages.
6. Select that script under From Studio in the browser, then click Obby course. Review the entire draft. Click Send to Studio and confirm. Back in Studio keep the same script selected and click Apply. Check Output, then Play and look above the baseplate. Share again before another change.

Only one script snapshot and one queued replacement are active at once across all tabs and places. Send queues the exact text at that moment. Share again to discard it. Original files are saved under backups/ before delivery. Restore with Studio Undo or copy the backup contents into your script. Sample scripts are session-only and may need objects listed in their comments. No data persistence or automatic publishing to Roblox.

## Optional AI

Copy config.example to .env in this folder. Fill in one or more of the variables above, OPENAI_API_KEY or XAI_API_KEY, save and restart. Never share that file or commit secrets. A tab key overrides the matching local key until removed. Optional settings GROQ_MODEL, GEMINI_MODEL, OPENROUTER_MODEL, OPENAI_MODEL, XAI_MODEL and OLLAMA_MODEL override model names. Dual sends the request to OpenAI then asks Grok to revise the result. Each request includes the current draft, file name and prompt only. Previous messages are not sent. Read the result before applying it. Calls may cost money. MAX_CALLS defaults to 10 cloud attempts per server launch including failures. This is not a dollar budget. Use provider billing controls too.

For local AI install [Ollama](https://ollama.com), run `ollama pull qwen2.5-coder:7b` and keep Ollama running. Select Ollama in the dropdown. Performance depends on your machine.

Use on a trusted personal computer only. The bridge listens on loopback and checks browser origins. Other local programs can access this service. Do not tunnel it to the internet. Stop with Ctrl+C.

## Developer check

Start a fresh server without real Studio work open, then run `node smoke.mjs` in another terminal in this directory. It replaces the current snapshot with test data and checks the editor against a simulated DOM, local backup, transfer and rejection paths.

For an isolated pairing test, stop the server and run `node bridge-test.mjs`. It starts and stops a temporary server on the same port.
