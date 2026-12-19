import { randomBytes, createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const [major,minor]=process.versions.node.split('.').map(Number);
if(major<22||major===22&&minor<13)throw Error('Instale o Node.js 22.13 ou superior.');
const keyFile='../Acesso-Sfinge.txt';
if(!existsSync(keyFile))writeFileSync(keyFile,randomBytes(21).toString('base64url'),{flag:'wx',mode:0o600});
const key=readFileSync(keyFile,'utf8').trim();
if(!/^[a-zA-Z0-9_-]{28}$/.test(key)) throw Error('Confira a chave no arquivo Acesso-Sfinge.txt.');
const hash=createHash('sha256').update(key).digest('hex');
writeFileSync('lib/access.ts','export const fingerprint = '+JSON.stringify(hash)+';\n');
function run(cmd,args){
 const result=spawnSync(cmd,args,{stdio:'inherit'});
 if(result.error)throw result.error;
 if(result.status!==0)process.exit(result.status??1);
}
function npm(script){
 if(process.platform==='win32')run('cmd.exe',['/d','/c','npm.cmd','run',script]);
 else run('npm',['run',script]);
}
if(!existsSync('node_modules/vinext/dist/cli.js'))npm('install:ci');
npm('build');
const state='.wrangler/state';
const marker=path.join(state,'.sfinge-0000');
if(!existsSync(marker)){
 run(process.execPath,['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js','d1','execute','DB','--local','--config','dist/server/wrangler.json','--persist-to',state,'--file','drizzle/0000_worried_omega_red.sql']);
 writeFileSync(marker,'ok');
}
console.log('Instalação concluída. Sua chave foi salva ao lado do iniciador.');