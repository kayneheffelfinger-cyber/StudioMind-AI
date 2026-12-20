import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {fileURLToPath} from 'node:url'
const source=fileURLToPath(new URL('./StudioMind.lua',import.meta.url))
const root=process.platform==='win32'&&process.env.LOCALAPPDATA
 ?path.join(process.env.LOCALAPPDATA,'Roblox')
 :process.platform==='darwin'?path.join(os.homedir(),'Documents','Roblox'):null
if(!root||!fs.existsSync(root)){
 console.error('Cannot locate Roblox on this computer. Open the Plugins Folder in Studio and copy StudioMind.lua there.')
 process.exit(1)
}
const folder=path.join(root,'Plugins')
const target=path.join(folder,'StudioMind.lua')
fs.mkdirSync(folder,{recursive:true})
if(fs.existsSync(target)){
 if(fs.readFileSync(target).equals(fs.readFileSync(source))){
  console.log('Already installed. Restart Studio to load the plugin.');process.exit(0)
 }
 const backup=path.join(os.homedir(),'StudioMind-backups')
 fs.mkdirSync(backup,{recursive:true})
 const file=path.join(backup,'StudioMind-'+Date.now()+'.lua')
 fs.copyFileSync(target,file,fs.constants.COPYFILE_EXCL)
 console.log('Saved previous plugin to',file)
}
fs.copyFileSync(source,target)
console.log('Installed',target,'\nRestart Studio and run the local server.')
