// Makes one page for each developer and project, plus 404.html and sitemap.xml.
// Run it with "node build.js" after every change to index.html, data.js, app.js or app.css.
// It also puts a version code on the page's files and in version.txt, so that browsers do not keep an old copy.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const SITE='https://www.proptechrealty.com/',today=new Date().toISOString().slice(0,10);
const{C,DEV,SALE,SL,COMM,pathOf,titleOf}=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'data.js'),'utf8')+';({C,DEV,SALE,SL,COMM,pathOf,titleOf})');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),FILES=['app.css','data.js','app.js'];
const plain=read('index.html').replace(/(app\.css|data\.js|app\.js)\?v=\w+"/g,'$1"');
const VER=crypto.createHash('sha256').update(plain+FILES.map(read).join('')).digest('hex').slice(0,10);
const home=plain.replace(/(href|src)="(app\.css|data\.js|app\.js)"/g,`$1="$2?v=${VER}"`);
fs.writeFileSync(path.join(__dirname,'index.html'),home);fs.writeFileSync(path.join(__dirname,'version.txt'),VER+'\n');
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const put=(s,re,to)=>{if(!re.test(s))throw Error('Not found in index.html: '+re);return s.replace(re,()=>to)};
const paths=[''];
function page(p,title,text,links){
  if(paths.includes(p))throw Error('Two pages have the same address: '+p);
  paths.push(p);const up='../'.repeat(p.split('/').length);
  let h=put(home,/<title>.*?<\/title>/,`<title>${esc(title)}</title>`);
  h=put(h,/<meta name="description"[^>]*>/,`<meta name="description" content="${esc(text)}">`);
  h=put(h,/<meta name="claude:search"[^>]*>\n/,'');
  h=put(h,/<link rel="canonical"[^>]*>/,`<link rel="canonical" href="${SITE+p}/">`);
  for(const f of FILES)h=put(h,new RegExp(`"${f.replace('.','\\.')}\\?v=`),`"${up+f}?v=`);
  h=put(h,/<ol id="list"><\/ol>/,`<ol id="list"></ol><noscript><p>${esc(text)}</p><ul>${links.map(([u,n])=>`<li><a href="${up+u}">${esc(n)}</a></li>`).join('')}</ul></noscript>`);
  const dir=path.join(__dirname,p);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),h)}
for(const d in DEV){
  const all=C.filter(c=>c.dev===d);fs.rmSync(path.join(__dirname,pathOf(d)),{recursive:true,force:true});
  page(pathOf(d),titleOf(d),`Map of ${COMM.filter(c=>c.dev===d).length} ${DEV[d]} communities in Dubai, with sales status, drive times, schools and hospitals. Independent broker view.`,[['','All developers'],...all.map(c=>[pathOf(d,c)+'/',c.name])]);
  for(const c of all)page(pathOf(d,c),titleOf(d,c),`${c.name}${c.name.includes(DEV[d])?'':' by '+DEV[d]}: ${c.kick}. ${SL[SALE[c.id][0]]} from the developer. See the location, drive times, schools and hospitals.`,[[pathOf(d)+'/',DEV[d]+' communities'],['','All developers']])}
fs.writeFileSync(path.join(__dirname,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(p=>`  <url><loc>${SITE+p+(p?'/':'')}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(__dirname,'404.html'),`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page not found | Proptech Realty</title>
<style>body{font:18px/1.5 "Segoe UI",system-ui,sans-serif;margin:15vh auto;padding:0 24px;max-width:32em;color:#12262e}a{color:#0f697d}</style>
<script>
// an address with capital letters goes to the right page; an unknown project goes to its developer
const P=${JSON.stringify(paths.slice(1))},p=location.pathname.toLowerCase().replace(/^\\/+|\\/+$/g,''),to=P.includes(p)?p:P.find(x=>x===p.split('/')[0]);
if(to)location.replace('/'+to+'/');
</script>
</head>
<body>
<h1>Page not found</h1>
<p>This address does not exist. <a href="/">Open the map of Dubai communities</a>.</p>
</body>
</html>
`);
console.log(paths.length+' pages');
