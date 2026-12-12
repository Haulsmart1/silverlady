import {readFile,readdir,stat} from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
const root=path.resolve('src');
async function walk(dir){const items=await readdir(dir,{withFileTypes:true});return (await Promise.all(items.map(x=>x.isDirectory()?walk(path.join(dir,x.name)):path.join(dir,x.name)))).flat();}
const files=await walk(root);let links=0;
for(const f of files.filter(f=>f.endsWith('.html'))){
 if(f.includes('googlee'))continue;
 const s=await readFile(f,'utf8');assert(!/STATUS TO CONFIRM|RELATIONSHIP TO CONFIRM|awaiting confirmation/i.test(s),f);
 assert.equal((s.match(/<h1[ >]/g)||[]).length,1,f);
 if(!f.includes('googlee')){assert(s.includes('name="viewport"'),f);assert(s.includes('name="description"'),f);}
 for(const [,url] of s.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(!url.startsWith('/'))continue;
  const [p,fragment]=url.split('#');let target=path.join(root,p);if(p.endsWith('/'))target=path.join(target,'index.html');assert((await stat(target)).isFile(),url);links++;
  if(fragment){const html=await readFile(target,'utf8');assert(html.includes(`id="${fragment}"`),url);}
 }
 for(const [,json] of s.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g))JSON.parse(json);
}
const group=await readFile('src/our-group/index.html','utf8');
for(const id of ['transport','freight','wizard-labs','research','development'])assert(group.includes(`id="${id}"`));
assert.equal((group.match(/class="portfolio-card"/g)||[]).length,13);
assert(!group.includes('Fast Freight Solutions'));
const sitemap=await readFile('src/sitemap.xml','utf8');assert(sitemap.includes('https://www.silverladyholdings.com/our-group/'));
console.log(`PASS: ${files.length} source files; ${links} internal page/asset links; metadata, JSON-LD, sections and product descriptions.`);

assert(!/in development|being prepared commercially|development-stage/i.test(group));
assert.equal((group.match(/class="card-logo(?: card-logo--wide)?"/g)||[]).length,13);
for(const name of ['adr-carriers','midnight-express','haulsmart','tms-wizard-wordmark','debbie-accounts','social-media-rig','check-my-electric','check-my-gas','check-my-water','sniffer-shopping-ai','people-united','crypto-ninja']){
 assert(group.includes(`/assets/card-logos/${name}.webp`),name);
}
assert.match(group,/<h3>Sniffer Shopping AI<\/h3>/);
assert.match(group,/Coming soon<\/span><\/div><h3>People United<\/h3>/);
assert.match(group, /id="check-my" aria-labelledby="check-my-title"/);
for(const [key, label, url] of [
 ['electric','Electric','https://www.watt.supply/'],
 ['gas','Gas','https://www.gascheck.app/'],
 ['water','Water','https://www.watercheck.app/'],
]){
 const card=group.split(`data-utility="${key}"`)[1].split('</article>')[0];
 assert(card.includes(`<h4>Check My ${label}</h4>`), key);
 assert(card.includes(`href="${url}"`), key);
 assert(card.includes(`aria-label="Open meter diary — Check My ${label} (opens in a new tab)"`),key);
}
