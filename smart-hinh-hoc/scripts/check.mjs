import { readdir, readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
async function walk(dir) { let out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=resolve(dir,e.name);if(e.isDirectory())out.push(...await walk(p));else out.push(p);}return out; }
const files = await walk('src');
for (const file of files.filter(p=>p.endsWith('.js'))) {
  const r=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
  if(r.status)throw new Error(r.stderr);
  const code=await readFile(file,'utf8');
  for(const m of code.matchAll(/(?:from\s+|import\s*)['"](\.[^'"]+)['"]/g))await readFile(resolve(dirname(file),m[1]));
}
console.log(`Đã kiểm tra cú pháp và import: ${files.length} tệp nguồn.`);
