{
/* ---------- where the files are, so that pictures load from every address ---------- */
const ROOT=new URL('.',document.currentScript.src).href,VER=new URL(document.currentScript.src).searchParams.get('v');

/* ---------- map geometry: Web Mercator, 1 unit is about 1 km at Dubai ---------- */
const KX=100.8,myd=a=>Math.log(Math.tan(Math.PI/4+a*Math.PI/360))*180/Math.PI,MY0=myd(25.07),ll=(a,b)=>[(b-55.25)*KX,-(myd(a)-MY0)*KX];
C.forEach(c=>{[c.x,c.y]=ll(c.lat,c.lon)});for(const k in DEST){const d=DEST[k];[d.x,d.y]=ll(d.lat,d.lon)}
const TILES=[{"k": "a", "r": [54.05, 26.588801, 56.375, 25.272135], "s": 599.9999999999986, "w": 1395, "h": 790}, {"k": "b", "r": [54.65, 26.249251, 55.8125, 25.590918], "s": 1199.9999999999973, "w": 1395, "h": 790}, {"k": "cd", "r": [54.97, 26.267593, 55.55125, 25.607176], "s": 2399.9999999999945, "w": 1395, "h": 1585}, {"k": "f", "r": [55.02, 26.249279, 55.590625, 25.620945], "s": 4800.0, "w": 2739, "h": 3016}, {"k": "e", "r": [55.44, 26.743828, 56.02125, 26.414661], "s": 2399.9999999999945, "w": 1395, "h": 790}].map(t=>({k:t.k,res:t.s/KX,x0:(t.r[0]-55.25)*KX,y0:-(t.r[1]-MY0)*KX,x1:(t.r[2]-55.25)*KX,y1:-(t.r[3]-MY0)*KX,img:{}}));
const undelta=f=>{const p=[];let x=0,y=0;for(let i=0;i<f.length;i+=2){x+=f[i];y+=f[i+1];p.push(ll(y/1e4,x/1e4))}return p};
const RT={};
const route=(id,k)=>RT[id+k]??=(()=>{const r=GEO.R[id][k],km=r[1],min=Math.max(3,Math.round(4+.75*km));return{p:r[2]?undelta(r[2]):null,km,near:km<1.5,min,peak:Math.round(min*1.45)}})();
const POI=GEO.P.map(p=>{const w=ll(p[2],p[3]);return{k:p[0],n:p[1],x:w[0],y:w[1],lat:p[2],lon:p[3]}});
const kmTo=(c,p)=>Math.hypot((c.lon-p.lon)*100.8,(c.lat-p.lat)*111);
const MC={red:'#d8232f',green:'#178a43',blue:'#1f6fe0',gold:'#b98a12'};
const METRO=GEO.M.L.map(l=>({k:l[0],w:l[1].map(undelta)}));
METRO.push({k:'gold',w:[[[25.2650,55.2890],[25.2548,55.3040],[25.2290,55.2760],[25.1911,55.2603],[25.158,55.300],[25.085,55.232],[25.047,55.190],[25.033,55.186],[25.016,55.200]].map(p=>ll(...p))]});
const MLAB=[['red','Red Line',25.0,55.105],['green','Green Line',25.2775,55.3475],['blue','Blue Line, opens 2029',25.166,55.405],['gold','Gold Line, planned 2032, approximate',25.130,55.275]].map(m=>({k:m[0],n:m[1],p:ll(m[2],m[3])}));
const MST=(()=>{const seen={};return GEO.M.S.filter(s=>{const k=s[0].toLowerCase().replace(/[^a-z0-9]/g,'');return seen[k]?false:seen[k]=1}).map(s=>({n:s[0],p:ll(s[1],s[2])}))})();
const PLACES=[['Palm Jumeirah',25.117,55.118],['Sharjah',25.335,55.42],['Dubai Airport',25.2447,55.3606],['Al Maktoum Airport',24.8842,55.170],['Jebel Ali Port',25.0,55.06],['Mirdif',25.222,55.42],['Palm Jebel Ali',25.005,54.985],['World Islands',25.222,55.165]].map(p=>({n:p[0],p:ll(p[1],p[2])}));

/* ---------- state ---------- */
const cv=$('#map'),ctx=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(max-width:820px)');
const st={kind:'All',dev:'All',sale:'All',q:'',sort:'del',sel:null,hover:null,show:{s:false,h:false,metro:false},drive:new Set,poi:null,sheet:.42};
const cam={x:0,y:0,z:10},home={};let W=0,H=0,DPR=1,TOP=0,cx=0,cy=0,fly=null,dirty=true,P={},th='day',grown=0;
const touch=()=>{dirty=true};
function palette(){const s=getComputedStyle(document.documentElement);for(const k of['bg','ink','soft','sea','land','V','B','M','Vt','Bt','Mt','halo','act','s','h'])P[k]=s.getPropertyValue('--'+k).trim();th=s.colorScheme==='dark'?'night':'day';P.icon=th==='night'?'#101a20':'#fff';touch()}
function tile(t){let i=t.img[th];if(!i){i=t.img[th]=new Image;i.onload=touch;i.src=ROOT+`map_${t.k}_${th}.webp`}return i}

/* ---------- figures ---------- */
const big=c=>(c.mark==='~'?'About ':'')+fmt(c.n)+(c.mark==='+'?'+':'');
const srcLink=k=>`<a href="${SRC[k][1]}" target="_blank" rel="noopener">${SRC[k][0]}</a>`;
const SUM={All:()=>`<b class="num">${COMM.length} communities</b>and ${C.length-COMM.length} single buildings by Emaar`,E:()=>'<b class="num">85,469</b>homes delivered by Emaar in total, to 30 September 2026',D:()=>'<b class="num">50,000+</b>homes handed over by DAMAC in total, to 1 September 2026',
  S:()=>`<b class="num">${COMM.filter(c=>c.dev==='S').length} communities</b>by Sobha`,N:()=>`<b class="num">${COMM.filter(c=>c.dev==='N').length} communities</b>by Nakheel`,X:()=>`<b class="num">${COMM.filter(c=>c.dev==='X').length} communities</b>by Meraas`,A:()=>`<b class="num">${COMM.filter(c=>c.dev==='A').length} communities</b>in Dubai by Aldar`};
function renderDevs(){$('#devs').innerHTML=['All',...Object.keys(DEV)].map(k=>`<button data-d="${k}" aria-pressed="${st.dev===k}">${DEV[k]||'All'}</button>`).join('');$('#sum').innerHTML=SUM[st.dev]()}
function figure(c){
  if(c.b){const w={done:'Completed',now:'Being handed over',built:'Being built',plan:'Planned','':'We found no public completion date.'}[c.st];
    return`<p class="fig">${c.yr?`<b class="num">${c.yr}</b><span>${BST[c.st]}<br>year</span>`:`<span>${w}</span>`}</p><p class="srcl">Source: ${srcLink(c.src)}</p>${c.fact?`<p class="also">${c.fact}</p>${c.fsrc?`<p class="srcl">Source: ${srcLink(c.fsrc)}</p>`:''}`:''}`}
  if(c.dev==='E'){const share=c.del/TOTAL*100;return c.del?`<p class="fig"><b class="num">${fmt(c.del)}</b><span>homes<br>delivered</span></p><p class="also">${share<1?'Less than 1%':'About '+Math.round(share)+'%'} of all homes delivered by Emaar Development.${c.ytd?` ${fmt(c.ytd)} were delivered in 2026, to 30 September.`:''}</p>`:'<p class="fig"><span>No homes delivered yet, as of 30 September 2026.</span></p>'}
  const w={done:'completed',now:'being handed over',plan:'planned'}[c.st];
  return(c.n?`<p class="fig"><b class="num">${big(c)}</b><span>${c.unit}<br>${w}</span></p><p class="srcl">Source: ${srcLink(c.src)}</p>`:'<p class="fig"><span>We found no public figure for the number of homes.</span></p>')+(c.fact?`<p class="also">${c.fact}</p>${c.fsrc!==c.src?`<p class="srcl">Source: ${srcLink(c.fsrc)}</p>`:''}`:'')}

function saleBox(c){const[s,k,t]=SALE[c.id],d=DEV[c.dev];
  return`<div class="sbox ${s}"><p class="sale ${s}">${{y:'On sale from '+d,n:'Not on sale from '+d,u:'Sales status not confirmed'}[s]}</p>${t?`<p class="also">${t}</p>`:''}<p class="srcl">${k?`Source: ${srcLink(k)}. `:''}${s==='y'?'This can change quickly.':s==='n'?'Owners may still resell their homes.':''}</p></div>`}

/* ---------- list ---------- */
const isDest=k=>k in DEST,inDev=c=>st.dev==='All'||c.dev===st.dev,hasR=c=>!!GEO.R[c.id],far=(c,s)=>hasR(c)?route(c.id,s).km:1e6;
function rows(){const q=st.q.trim().toLowerCase(),s=st.sort;
  return C.filter(c=>inDev(c)&&(st.sale==='All'||c.sale===st.sale)&&(st.kind==='All'||c.kind===st.kind&&!c.off)&&(!q||(c.name+' '+DEV[c.dev]+' '+c.kick).toLowerCase().includes(q))).sort((a,b)=>s==='name'?a.name.localeCompare(b.name):isDest(s)?far(a,s)-far(b,s)||a.name.localeCompare(b.name):b.del-a.del||(a.b||0)-(b.b||0)||(b.n||0)-(a.n||0)||a.name.localeCompare(b.name))}
function value(c){if(isDest(st.sort)){if(!hasR(c))return'<span class="v none">No drive time yet</span>';const r=route(c.id,st.sort);return r.near?'<span class="v none">Inside or next to it</span>':`<span class="v num">${r.min} min<small>${r.km.toFixed(r.km<10?1:0)} km</small></span>`}
  if(c.b)return c.yr?`<span class="v num">${c.yr}<small>${c.st==='done'?'completed':'expected'}</small></span>`:`<span class="v none">${{done:'Completed',now:'In handover',built:'Being built','':'No public date'}[c.st]}</span>`;
  if(c.dev==='E')return c.del?`<span class="v num">${fmt(c.del)}<small>homes</small></span>`:'<span class="v none">None delivered yet</span>';
  return c.n?`<span class="v num">${(c.mark==='~'?'~':'')+fmt(c.n)+(c.mark==='+'?'+':'')}<small>${c.unit==='villas and townhouses'?'homes':c.unit}${c.st==='done'?'':c.st==='now'?', in handover':' planned'}</small></span>`:'<span class="v none">No public figure</span>'}
function renderList(){const l=rows();$('#list').innerHTML=l.map((c,i)=>(st.sort==='del'&&c.b&&!l[i-1]?.b?`<li class="sec">Single buildings<small>By Emaar, outside its large communities</small></li>`:'')+`<li data-id="${c.id}"><button data-id="${c.id}" style="--c:var(--${c.kind})"><span class="badge ${c.kind}">${svg(c.kind)}</span><span class="nm">${c.name}<small>${DEV[c.dev]} · ${c.b?c.area:KLONG[c.kind]}</small><small class="sale ${c.sale}">${SL[c.sale]}</small></span>${value(c)}</button></li>`).join('')||'<li class="empty">No community matches. Try another name, or choose All in the filters.</li>';touch()}
function renderKinds(){const n=k=>C.filter(c=>inDev(c)&&(st.sale==='All'||c.sale===st.sale)&&(k==='All'||c.kind===k&&!c.off)).length;
  $('#kinds').innerHTML=['All','V','B','M'].map(k=>`<button data-k="${k}" aria-pressed="${st.kind===k}" aria-label="${k==='All'?'All communities':KIND[k]}, ${n(k)}" style="--c:var(--${k}t)">${k==='All'?'':svg(k)}${KIND[k]||'All'} ${n(k)}</button>`).join('')}

/* ---------- one community ---------- */
// simple drawing for communities with no free photo
function drawing(k){const sun='<circle cx="326" cy="62" r="26" fill="#fff" opacity=".9"/>',
  house=(x,s)=>`<g transform="translate(${x} 190) scale(${s})"><path d="M0 0v-58l46-34 46 34V0z" fill="#fff"/><path d="M46-92 92-58V0H46z" fill="#000" opacity=".1"/><path d="M-8-54 46-94l54 40v-12L46-108-8-66z" fill="#12262e"/><path d="M14 0v-34h20V0zM56-40h22v18H56z" fill="#12262e" opacity=".75"/></g>`,
  tower=(x,w,h)=>`<path d="M${x} 190V${190-h}h${w}v${h}z" fill="#fff"/><path d="M${x+w*.62} 190V${190-h}h${w*.38}v${h}z" fill="#000" opacity=".14"/>`+Array.from({length:Math.floor((h-14)/14)},(_,i)=>`<path d="M${x+7} ${190-h+10+i*14}h${w*.62-13}v6H${x+7}z" fill="#12262e" opacity=".6"/>`).join('');
  return`<svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Drawing, not a photo">${sun}${k==='V'?house(40,.9)+house(150,1.15)+house(285,.85):k==='B'?tower(60,54,96)+tower(130,62,150)+tower(208,50,118)+tower(272,58,78):house(36,1)+tower(160,58,140)+tower(232,50,96)+house(300,.7)}<path d="M0 190h400v35H0z" fill="#12262e" opacity=".85"/></svg>`}
function poiList(c,k,head){if(!GEO.CP[c.id])return'';const l=GEO.CP[c.id][k].map(i=>({i,p:POI[i],d:kmTo(c,POI[i])})).sort((a,b)=>a.d-b.d);
  return`<h3>${head}</h3>`+(l.length?`<ul class="poi" style="margin-top:8px">${l.map(x=>`<li><button data-poi="${x.i}"><span>${x.p.n}</span><b class="num">${x.d<10?x.d.toFixed(1):Math.round(x.d)} km</b></button></li>`).join('')}</ul>`:'<p class="tip">None found on the map data.</p>')}
const order=()=>{const l=rows();return l.some(c=>c.id===st.sel)?l:C};
function renderOne(){const c=byId[st.sel],p=PH[c.id],l=order(),i=l.indexOf(c);
  $('#one').innerHTML=`<div class="nav"><button id="back"><svg width="18" height="18" viewBox="0 0 20 20"><path d="m12.500 3 1.500 1.500L8.500 10l5.500 5.500-1.500 1.500-7-7z"/></svg>${st.dev==='All'?'All':DEV[st.dev]} communities</button><span class="num">${i+1} of ${l.length}</span>
    <button id="prev" aria-label="Previous community"><svg width="20" height="20" viewBox="0 0 20 20"><path d="m10 5 7 7-1.500 1.500L10 8l-5.500 5.500L3 12z"/></svg></button><button id="next" aria-label="Next community"><svg width="20" height="20" viewBox="0 0 20 20"><path d="m10 15-7-7 1.500-1.500L10 12l5.500-5.500L17 8z"/></svg></button></div>
  <div class="hero" style="--c:var(--${c.kind})">${p?`<button id="zoom" class="hero" aria-label="Make the photo bigger"><img src="${ROOT}ph_${c.id}.webp" alt="${p[1]}"></button>`:drawing(c.kind)}</div>
  <p class="cred">${p?`${p[1]}, ${p[3]}. Photo: ${p[2]}, ${p[4]}, <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p[0].replace(/ /g,'_'))}" target="_blank" rel="noopener">Wikimedia Commons</a>`:`Drawing only. No free photo yet. <a href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent((c.name.includes(DEV[c.dev])?'':DEV[c.dev]+' ')+c.name+' Dubai')}" target="_blank" rel="noopener">See photos on the web</a>`}</p>
  <div class="body"><p class="type" style="--c:var(--${c.kind}t)">${svg(c.kind)}${c.b?(c.grp?'Group of buildings':'Single building'):KLONG[c.kind]} by ${DEV[c.dev]}</p><h2 tabindex="-1">${c.name}</h2><p class="kick">${c.kick}</p>
  ${figure(c)}
  ${saleBox(c)}
  ${c.near?`<h3>${c.near[0]}</h3><p class="also">${c.near[1]}</p><p class="srcl">Source: ${srcLink(c.near[2])}</p>`:''}
  ${hasR(c)?`<h3>Drive times</h3><p class="tip">${GEO.R[c.id].bk[2]?'Switch on to see the route on the map.':'Estimates from the road distance.'}</p>
  <ul class="drive">${Object.keys(DEST).map(k=>{const r=route(c.id,k);return r.near?`<li><div><b>${DEST[k].n}</b><span>Inside or next to it</span></div></li>`:!r.p?`<li><div><b>${DEST[k].n}</b><span><b class="num">${r.min} min</b>, up to ${r.peak} in traffic. ${r.km.toFixed(r.km<10?1:0)} km by road</span></div></li>`:`<li><button data-rt="${k}" aria-pressed="${st.drive.has(k)}"><span><b>${DEST[k].n}</b><small>${r.km.toFixed(r.km<10?1:0)} km by road</small></span><span class="t"><b class="num">${r.min} min</b><small>up to ${r.peak} in traffic</small></span><i class="sw"></i></button></li>`}).join('')}</ul>`:''}
  ${poiList(c,'s','Nearest schools')}${poiList(c,'h','Nearest hospitals and clinics')}
  ${SOON[c.id]?`<p class="plan"><b>Planned</b>${SOON[c.id]}</p>`:''}
  <p class="fine">Drive times are estimates from the road distance, not live traffic. Distances to schools and hospitals are straight lines.</p></div>`}
function select(id,{move=true,focus=false,url='push'}={}){const was=st.sel;st.sel=id;st.poi=null;$('#home-view').hidden=!!id;$('#one').hidden=!id;
  if(id){if(!was)st.top=$('#scroll').scrollTop;renderOne();$('#scroll').scrollTop=0;if(focus)$('#one h2').focus({preventScroll:true});if(phone.matches&&st.sheet<.3)sheet(.42)}
  else{$('#scroll').scrollTop=st.top||0;if(focus&&was)$(`#list button[data-id="${was}"]`)?.focus({preventScroll:true})}
  setUrl(url);if(move)id?frame():flyTo(home);drawRoutes();touch()}
const step=(d,url)=>{const l=order(),i=l.findIndex(c=>c.id===st.sel);select(l[(i+d+l.length)%l.length].id,{url})};

/* ---------- web address ---------- */
// The private preview on claude.ai cannot use real paths, so it keeps # addresses.
const PATHS=location.protocol!=='file:'&&!/claude/.test(location.hostname),BASE=new URL(ROOT).pathname;
// how: push (a click), replace (tour, first load) or none (back and forward)
function setUrl(how){const c=byId[st.sel];document.title=titleOf(st.dev,c);if(how==='none')return;
  if(!PATHS)return history.replaceState(null,'',c?'#'+c.id:location.pathname+location.search);
  const to=BASE+pathOf(st.dev,c);if(how==='replace')history.replaceState(null,'',to+location.search);else if(to!==location.pathname||location.hash)history.pushState(null,'',to)}
function readUrl(){const h=byId[location.hash.slice(1)];if(h)return{dev:h.dev,c:h};if(!PATHS)return{dev:'All'};
  const p=location.pathname.slice(BASE.length).toLowerCase().replace(/index\.html$/,'').replace(/\/+$/,''),dev=Object.keys(DEV).find(d=>pathOf(d)===p.split('/')[0]);
  return{dev:dev||'All',c:C.find(c=>pathOf(null,c)===p)}}
function setDev(d){st.dev=d;if(st.kind!=='All'&&!C.some(c=>inDev(c)&&c.kind===st.kind))st.kind='All';renderDevs();renderKinds();renderList();layout()}
function openUrl(how){stopTour();const{dev,c}=readUrl();if(!c||how==='replace'||st.dev!=='All'&&st.dev!==c.dev)setDev(dev);
  if(c)select(c.id,{url:how});else{select(null,{url:how});$('#scroll').scrollTop=0}}

/* ---------- camera ---------- */
const proj=(x,y)=>[cx+(x-cam.x)*cam.z,cy+(y-cam.y)*cam.z],inv=(a,b)=>[cam.x+(a-cx)/cam.z,cam.y+(b-cy)/cam.z];
const MAXZ=200,clampZ=z=>Math.max(home.z*.6,Math.min(MAXZ,z));
function fit(pts,pad){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const w=W-pad[1]-pad[3],h=2*(cy-TOP)-pad[0]-pad[2],z=Math.min(w/Math.max(.5,x1-x0),h/Math.max(.5,y1-y0));
  return{z,x:(x0+x1)/2-(pad[3]-pad[1])/2/z,y:(y0+y1)/2-(pad[0]-pad[2])/2/z}}
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*DPR;cv.height=H*DPR;layout();touch()}
function layout(){const m=phone.matches;document.documentElement.style.setProperty('--sheet',Math.round(st.sheet*innerHeight)+'px');cx=W/2;TOP=m?74:0;cy=m?TOP+(H*(1-Math.min(st.sheet,.5))-TOP-34)/2:H/2;
  Object.assign(home,fit(C.filter(c=>c.id!=='marjan'&&!c.b&&(inDev(c)||c.id==='downtown'||c.id==='marina')).map(c=>[c.x,c.y]),m?[34,66,66,34]:[90,Math.min(150,W*.14),80,Math.min(130,W*.12)]))}
function flyTo(t,ms=900){if(still){Object.assign(cam,t);fly=null}else fly={a:{...cam},b:{...cam,...t},t0:performance.now(),ms};touch()}
function frame(){const c=byId[st.sel];if(!c)return;const rs=(hasR(c)?[...st.drive]:[]).map(k=>route(c.id,k)).filter(r=>!r.near&&r.p);const m=phone.matches;
  if(rs.length)flyTo((f=>({...f,z:Math.min(f.z,home.z*3.2)}))(fit(rs.flatMap(r=>r.p),m?[60,70,90,60]:[100,130,90,130])));else flyTo({x:c.x,y:c.y,z:c.b?Math.max(home.z*9,Math.min(cam.z,home.z*14)):Math.max(home.z*2.4,Math.min(cam.z,home.z*4))})}
function drawRoutes(){grown=still?1:0;T=performance.now();touch()}
let T=0;
function zoomAt(x,y,f){fly=null;const a=inv(x,y);cam.z=clampZ(cam.z*f);const b=inv(x,y);cam.x+=a[0]-b[0];cam.y+=a[1]-b[1];touch()}

// is this point on water? read once from the small day map, so names on the sea can be white
let water=()=>false;
{const t=TILES.find(t=>t.k==='b'),i=new Image;i.onload=()=>{try{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height).data;
  water=(a,b)=>{const w=inv(a,b),u=Math.round((w[0]-t.x0)/(t.x1-t.x0)*c.width),v=Math.round((w[1]-t.y0)/(t.y1-t.y0)*c.height);return u>=0&&v>=0&&u<c.width&&v<c.height&&d[(v*c.width+u)*4]<110};touch()}catch{}};i.src=ROOT+'map_b_day.webp'}
/* ---------- drawing ---------- */
let hits=[];const path={};for(const k in ICON)path[k]=new Path2D(ICON[k]);
const rad=c=>{if(c.b)return Math.min(phone.matches?6.5:9,Math.max(3.5,4.2*cam.z/home.z*.62+1.6));const u=phone.matches?.74:1;return u*Math.min(1.35,Math.max(1,Math.sqrt(cam.z/home.z)*.86))*(c.del?Math.max(12,28*Math.sqrt(c.del/21746)):11)};
function text(s,x,y,col,size,wt=600,al='left'){ctx.font=`${wt} ${size}px Onest,"Segoe UI",sans-serif`;const tw=ctx.measureText(s).width,l=al==='left'?x:al==='right'?x-tw:x-tw/2,sea=[.15,.4,.65,.9].filter(f=>water(l+tw*f,y)).length>=2;if(sea)col='#fff';ctx.textAlign=al;ctx.lineJoin='round';ctx.strokeStyle=sea?P.sea:P.halo;ctx.lineWidth=4.5;ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y)}
function line(p,upto=1){ctx.beginPath();const n=Math.max(1,(p.length-1)*upto),e=Math.floor(n);for(let i=0;i<=e;i++){const q=proj(p[i][0],p[i][1]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}
  if(e<p.length-1){const f=n-e,a=p[e],b=p[e+1],q=proj(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f);ctx.lineTo(q[0],q[1])}}
function tag(s,x,y,bg,fg,size=13,rects){ctx.font=`600 ${size}px Onest,"Segoe UI",sans-serif`;const w=ctx.measureText(s).width+18,h=size+13;x=Math.max(6+w/2,Math.min(W-w/2-6,x));ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,h/2);ctx.fill();ctx.fillStyle=fg;ctx.textAlign='center';ctx.fillText(s,x,y+.5);rects?.push({x:x-w/2,y:y-h/2,w,h})}
const seen=(q,m=20)=>q[0]>-m&&q[0]<W+m&&q[1]>-m&&q[1]<H+m;
function draw(now){requestAnimationFrame(draw);
  if(fly){const u=Math.min(1,(now-fly.t0)/fly.ms),e=1-Math.pow(1-u,3),z=fly.a.z*Math.pow(fly.b.z/fly.a.z,e);for(const k of['x','y'])cam[k]=fly.a[k]+(fly.b[k]-fly.a[k])*e;cam.z=z;if(u>=1)fly=null;dirty=true}
  if(grown<1){grown=Math.min(1,(now-T)/1100);dirty=true}
  if(!dirty)return;dirty=false;
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.textBaseline='middle';const z=cam.z,near=z>=home.z*1.8;
  ctx.fillStyle=P.land;ctx.fillRect(0,0,W,H);ctx.imageSmoothingQuality='high';
  let prev=0;for(const t of TILES){const need=!prev||z*DPR>prev*.75||t.k==='e';if(t.k!=='e'&&t.k!=='f')prev=t.res;if(!need||(t.k==='f'&&z<26))continue;
    const a=proj(t.x0,t.y0),b=proj(t.x1,t.y1);if(b[0]<0||a[0]>W||b[1]<0||a[1]>H)continue;const im=tile(t);if(im.complete&&im.naturalWidth)ctx.drawImage(im,a[0],a[1],b[0]-a[0],b[1]-a[1])}
  $('#title').classList.toggle('off',!!st.sel||z>home.z*1.25||Math.hypot(cam.x-home.x,cam.y-home.y)*z>90);
  const sel=st.sel&&byId[st.sel],match=new Set(rows().map(c=>c.id)),rects=[];
  for(const s of['#layers','#tools',...(phone.matches?['#title','#attr']:$('#title').className?[]:['#title'])]){const r=$(s).getBoundingClientRect(),o=cv.getBoundingClientRect();rects.push({x:r.left-o.left,y:r.top-o.top,w:r.width,h:r.height})}
  // community areas
  for(const c of C){const r=c.r*z;if(r<rad(c)+6||!match.has(c.id)&&c!==sel)continue;const q=proj(c.x,c.y);ctx.globalAlpha=c===sel?.2:.1;ctx.fillStyle=P[c.kind];ctx.beginPath();ctx.arc(q[0],q[1],r,0,7);ctx.fill();ctx.globalAlpha=1}
  // metro
  if(st.show.metro){ctx.lineJoin='round';ctx.lineCap='round';for(const l of METRO)for(const w of l.w){line(w);ctx.setLineDash([]);ctx.strokeStyle=P.halo;ctx.lineWidth=6;ctx.stroke();if(l.k==='blue'||l.k==='gold')ctx.setLineDash([7,7]);ctx.strokeStyle=MC[l.k];ctx.lineWidth=3.2;ctx.stroke();ctx.setLineDash([])}
    if(near)for(const s of MST){const q=proj(...s.p);if(!seen(q))continue;ctx.fillStyle='#fff';ctx.strokeStyle='#12262e';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(q[0],q[1],3.6,0,7);ctx.fill();ctx.stroke()}}
  // routes
  const ends=[];if(sel&&hasR(sel)){ctx.lineJoin='round';ctx.lineCap='round';for(const k of st.drive){const r=route(sel.id,k);if(r.near||!r.p)continue;line(r.p,grown);ctx.strokeStyle=P.halo;ctx.lineWidth=9;ctx.stroke();ctx.strokeStyle=P.ink;ctx.lineWidth=4.5;ctx.stroke();ends.push([k,`${DEST[k].n.replace(/ \(.*/,'')}, ${r.min} min`])}}
  if(!sel&&isDest(st.sort))ends.push([st.sort,DEST[st.sort].n]);
  // schools and hospitals
  const names=[],mine=sel?new Set([...(GEO.CP[sel.id]?.s||[]),...(GEO.CP[sel.id]?.h||[])]):new Set;
  POI.forEach((p,i)=>{if(!st.show[p.k])return;const q=proj(p.x,p.y);if(!seen(q))return;const big=near||st.poi===i,r=st.poi===i?11:big?mine.has(i)?9:7:3.5;ctx.fillStyle=P[p.k];ctx.strokeStyle=P.halo;ctx.lineWidth=big?2:1.2;ctx.beginPath();p.k==='s'?ctx.roundRect(q[0]-r,q[1]-r,r*2,r*2,r*.45):ctx.arc(q[0],q[1],r,0,7);ctx.fill();ctx.stroke();
    if(big){ctx.fillStyle=P.icon;if(p.k==='h'){ctx.fillRect(q[0]-r*.55,q[1]-r*.17,r*1.1,r*.34);ctx.fillRect(q[0]-r*.17,q[1]-r*.55,r*.34,r*1.1)}else{ctx.beginPath();ctx.moveTo(q[0]-r*.7,q[1]-r*.1);ctx.lineTo(q[0],q[1]-r*.55);ctx.lineTo(q[0]+r*.7,q[1]-r*.1);ctx.lineTo(q[0],q[1]+r*.3);ctx.fill();ctx.fillRect(q[0]-r*.38,q[1]+r*.2,r*.76,r*.3)}
      if(mine.has(i)||st.poi===i||z>=home.z*3.4)names.push({n:p.n,q,r,col:P[p.k],pr:st.poi===i?2:+mine.has(i)})}});
  // communities: biggest first, so small ones stay on top
  hits=[];const ord=C.slice().sort((a,b)=>(a.b||0)-(b.b||0)||b.del-a.del);if(sel){ord.splice(ord.indexOf(sel),1);ord.push(sel)}
  for(const c of ord){const q=proj(c.x,c.y),on=c===sel||st.hover===c.id,ok=match.has(c.id)||c===sel;c.q=q;c.R=ok?rad(c)*(on?c.b?1.5:1.15:1):c.b?1.5:4;if(!seen(q,60))continue;
    ctx.globalAlpha=ok?1:.35;ctx.fillStyle=P[c.kind];ctx.beginPath();ctx.arc(q[0],q[1],c.R,0,7);ctx.fill();ctx.strokeStyle=on?P.ink:th==='night'?P.land:'#fff';ctx.lineWidth=on?3:c.b?1.2:2;ctx.stroke();
    if(ok&&c.b){hits.push(c);rects.push({x:q[0]-c.R,y:q[1]-c.R,w:c.R*2,h:c.R*2,c})}else if(ok){const s=Math.min(1.5,c.R/12*.82);ctx.save();ctx.translate(q[0]-12*s,q[1]-11.6*s);ctx.scale(s,s);ctx.fillStyle=c.kind==='M'?'#2b1d00':P.icon;ctx.fill(path[c.kind],'evenodd');ctx.restore();if(c.sale==='y'){const a=c.R*.71;ctx.fillStyle='#2fae5f';ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(q[0]+a,q[1]-a,phone.matches?4:5,0,7);ctx.fill();ctx.stroke()}hits.push(c);rects.push({x:q[0]-c.R,y:q[1]-c.R,w:c.R*2,h:c.R*2,c})}ctx.globalAlpha=1}
  // destination pins
  for(const[k,s]of ends){const d=DEST[k],q=proj(d.x,d.y);if(!seen(q))continue;ctx.fillStyle=P.ink;ctx.strokeStyle=P.halo;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(q[0],q[1],7,0,7);ctx.fill();ctx.stroke();tag(s,q[0],q[1]-24,P.ink,P.bg,13,rects)}
  // labels: try right, left, below, above; drop the second line, then the label, if there is no room
  const free=r=>!rects.some(o=>r.x<o.x+o.w+2&&r.x+r.w+2>o.x&&r.y<o.y+o.h+1&&r.y+r.h+1>o.y)&&r.x>2&&r.x+r.w<W-2,fs=phone.matches?12:14;
  const pri=hits.slice().sort((a,b)=>(b===sel)-(a===sel)||(b.id===st.hover)-(a.id===st.hover)||(a.b||0)-(b.b||0)||b.del-a.del),few=hits.length<13;
  for(const c of pri){if(c.b&&!few&&c!==sel&&c.id!==st.hover&&z<home.z*(st.dev==='All'?3:1.7)){c.box=null;continue}const val=isDest(st.sort)?hasR(c)?(r=>r.near?'':r.min+' min')(route(c.id,st.sort)):'':c.del?(c.mark==='~'?'~':'')+fmt(c.del)+(c.mark==='+'?'+':''):'';ctx.font=`600 ${fs}px Onest,"Segoe UI",sans-serif`;const w1=ctx.measureText(c.name).width;ctx.font=`500 ${fs-1}px Onest,"Segoe UI",sans-serif`;const w2=ctx.measureText(val).width;let done=false;
    for(const two of val?[1,0]:[0]){const h=two?fs*2+5:fs+5,w=two?Math.max(w1,w2):w1;
      for(const[dx,dy,al]of[[c.R+6,-h/2,'left'],[-c.R-6-w,-h/2,'right'],[-w/2,c.R+4,'center'],[-w/2,-c.R-4-h,'center'],[c.R+2,c.R*.4,'left'],[c.R+2,-c.R*.4-h,'left'],[-c.R-2-w,c.R*.4,'right'],[-c.R-2-w,-c.R*.4-h,'right']]){const r={x:c.q[0]+dx,y:c.q[1]+dy,w,h};if(!free(r))continue;
        const ax=al==='left'?r.x:al==='right'?r.x+w:r.x+w/2,y=r.y+(two?fs/2+2:h/2);text(c.name,ax,y,P.ink,fs,600,al);if(two)text(val,ax,y+fs+2,P[c.kind+'t'],fs-1,600,al);rects.push(r);c.box=r;done=true;break}if(done)break}
    if(!done)c.box=null}
  if(st.show.metro)for(const m of MLAB){const q=proj(...m.p);if(!seen(q,60))continue;ctx.font='600 12px Onest,sans-serif';const w=ctx.measureText(m.n).width+18;for(const dy of[0,-26,26,-52,52,-78,78]){const r={x:q[0]-w/2,y:q[1]-12+dy,w,h:25};if(free(r)){tag(m.n,q[0],q[1]+dy,MC[m.k],'#fff',12,rects);break}}}
  if(st.show.metro&&z>=home.z*3)for(const s of MST){const q=proj(...s.p);if(seen(q))names.push({n:s.n,q,r:4,col:P.ink,pr:0})}
  for(const l of names.sort((a,b)=>b.pr-a.pr)){ctx.font='500 12.5px Onest,"Segoe UI",sans-serif';const w=ctx.measureText(l.n).width,h=16;for(const[dx,dy]of[[l.r+4,-8],[-l.r-4-w,-8],[-w/2,l.r+3],[-w/2,-l.r-19]]){const r={x:l.q[0]+dx,y:l.q[1]+dy,w,h};if(l.pr<2&&!free(r))continue;text(l.n,r.x,r.y+8,l.col,12.5,500);rects.push(r);break}}
  if(z<26)for(const p of PLACES){const q=proj(...p.p);ctx.font='500 12px Onest,sans-serif';const w=ctx.measureText(p.n).width,r={x:q[0]-w/2,y:q[1]-8,w,h:16};if(seen(q)&&free(r)&&!ends.some(e=>DEST[e[0]].n.startsWith(p.n)))text(p.n,q[0],q[1],P.soft,12,500,'center')}
}

/* ---------- input ---------- */
const hitAt=(x,y)=>{let b=null,bd=1e9;for(const c of hits){const d=Math.hypot(x-c.q[0],y-c.q[1])-c.R;if(d<(phone.matches?12:4)&&d<bd){b=c.id;bd=d}}if(!b)for(const c of hits){const r=c.box;if(r&&x>=r.x-3&&x<=r.x+r.w+3&&y>=r.y-3&&y<=r.y+r.h+3)return c.id}return b};
const hover=id=>{if(st.hover===id)return;st.hover=id;document.querySelectorAll('#list li').forEach(l=>l.classList.toggle('hov',l.dataset.id===id));touch()};
const pts=new Map;let moved=0,pinch=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.offsetX,e.offsetY]);if(pts.size===1)moved=0;stopTour();if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);moved=99}});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p){const id=hitAt(e.offsetX,e.offsetY);hover(id);cv.classList.toggle('hit',!!id);return}
  const dx=e.offsetX-p[0],dy=e.offsetY-p[1];moved+=Math.abs(dx)+Math.abs(dy);pts.set(e.pointerId,[e.offsetX,e.offsetY]);
  if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoomAt((a[0]+b[0])/2,(a[1]+b[1])/2,d/pinch);pinch=d;return}
  if(moved>5){fly=null;cv.classList.add('drag');const A=TILES[0];cam.x=Math.max(A.x0,Math.min(A.x1,cam.x-dx/cam.z));cam.y=Math.max(A.y0,Math.min(A.y1,cam.y-dy/cam.z));touch()}});
const up=e=>{if(e.type==='pointerup'&&pts.size===1&&moved<=5){const id=hitAt(e.offsetX,e.offsetY);if(id&&id!==st.sel)select(id)}pts.delete(e.pointerId);pinch=0;cv.classList.remove('drag')};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>hover(null));
cv.addEventListener('wheel',e=>{e.preventDefault();stopTour();zoomAt(e.offsetX,e.offsetY,Math.exp(-e.deltaY*.0015))},{passive:false});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('#lb').hidden)$('#lb').hidden=true;else if(st.sel){stopTour();select(null,{focus:true})}});
$('#devs').onclick=e=>{const b=e.target.closest('button');if(!b)return;stopTour();setDev(b.dataset.d);setUrl('push');flyTo(home);$('#scroll').scrollTop=0;$(`#devs [data-d=${st.dev}]`).focus({preventScroll:true})};
$('#kinds').onclick=e=>{const b=e.target.closest('button');if(!b)return;st.kind=b.dataset.k;renderKinds();renderList();$(`#kinds [data-k=${st.kind}]`).focus({preventScroll:true})};
$('#q').oninput=e=>{st.q=e.target.value;renderList()};
$('#sale').onchange=e=>{st.sale=e.target.value;stopTour();if(st.kind!=='All'&&!rows().length)st.kind='All';renderKinds();renderList();$('#scroll').scrollTop=0};
$('#sort').onchange=e=>{st.sort=e.target.value;renderList();$('#scroll').scrollTop=0};
$('#list').onclick=e=>{const b=e.target.closest('button');if(b){stopTour();select(b.dataset.id,{focus:true})}};
$('#list').onmouseover=e=>hover(e.target.closest('li')?.dataset.id||null);$('#list').onmouseleave=()=>hover(null);
$('#layers').onchange=e=>{st.show[e.target.dataset.o]=e.target.checked;if(!e.target.checked)st.poi=null;touch()};
$('#one').onclick=e=>{const b=e.target.closest('button');if(!b)return;stopTour();
  if(b.id==='back')select(null,{focus:true});else if(b.id==='prev'||b.id==='next'){step(b.id==='next'?1:-1);$('#'+b.id).focus({preventScroll:true})}
  else if(b.id==='zoom'){$('#lb img').src=b.firstElementChild.src;$('#lb img').alt=b.firstElementChild.alt;$('#lb').hidden=false;$('#lb').focus()}
  else if(b.dataset.rt){const k=b.dataset.rt;st.drive.has(k)?st.drive.delete(k):st.drive.add(k);b.setAttribute('aria-pressed',st.drive.has(k));drawRoutes();frame()}
  else if(b.dataset.poi){const i=+b.dataset.poi,p=POI[i],c=byId[st.sel];st.poi=i;st.show[p.k]=true;$('#o-'+p.k).checked=true;const f=fit([[c.x,c.y],[p.x,p.y]],phone.matches?[60,80,90,80]:[140,200,140,200]);flyTo({...f,z:Math.min(f.z,home.z*4.5)})}};
$('#lb').onclick=()=>{$('#lb').hidden=true;$('#zoom')?.focus()};
$('#zin').onclick=()=>flyTo({z:clampZ(cam.z*1.6)},350);$('#zout').onclick=()=>flyTo({z:clampZ(cam.z/1.6)},350);
$('#home').onclick=()=>{stopTour();if(st.sel)select(null);else flyTo(home)};
$('#theme').onclick=()=>{document.documentElement.dataset.theme=th==='night'?'light':'dark'};
new MutationObserver(palette).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',palette);

/* ---------- tour ---------- */
let timer=null;function stopTour(){if(!timer)return;clearInterval(timer);timer=null;$('#tour').textContent='Play tour'}
$('#tour').onclick=()=>{if(timer)return stopTour();const l=rows();if(!l.length)return;$('#tour').textContent='Stop tour';select(st.sel||l[0].id);timer=setInterval(()=>step(1,'replace'),5000)};

/* ---------- phone sheet: drag the handle, or tap it ---------- */
function sheet(v,ease=true){$('#panel').classList.toggle('ease',ease);st.sheet=v;const b={...home};layout();if(ease&&!st.sel&&Math.abs(cam.z-b.z)<.01)flyTo(home,280);touch()}
{const g=$('#grab');let d=null;g.addEventListener('pointerdown',e=>{g.setPointerCapture(e.pointerId);d={y:e.clientY,s:st.sheet,m:0}});
 g.addEventListener('pointermove',e=>{if(!d)return;const v=d.s-(e.clientY-d.y)/innerHeight;d.m=Math.max(d.m,Math.abs(e.clientY-d.y));if(d.m>4)sheet(Math.max(.12,Math.min(.92,v)),false)});
 g.addEventListener('pointerup',()=>{if(!d)return;const s=[.14,.42,.9];if(d.m>4)sheet(s.reduce((a,b)=>Math.abs(b-st.sheet)<Math.abs(a-st.sheet)?b:a));d=null});g.addEventListener('pointercancel',()=>d=null);
 let drag=0;g.addEventListener('pointerdown',e=>drag=e.clientY);g.onclick=e=>{if(e.detail&&Math.abs(e.clientY-drag)>4)return;sheet(st.sheet>.7?.42:st.sheet>.3?.9:.42)}}

/* ---------- start ---------- */
addEventListener('resize',()=>{const at=!st.sel&&Math.abs(cam.z-home.z)<.01;resize();if(at)Object.assign(cam,home);else if(st.sel)frame()});
addEventListener('popstate',()=>openUrl(byId[location.hash.slice(1)]?'replace':'none'));
document.querySelectorAll('#layers input').forEach(i=>i.checked=false);$('#q').value='';$('#sort').value='del';$('#sale').value='All';
palette();resize();renderDevs();renderKinds();renderList();Object.assign(cam,home);
openUrl('replace');if(!st.sel){fly=null;Object.assign(cam,home)}
document.fonts?.ready.then(touch);requestAnimationFrame(draw);

/* ---------- newer version ---------- */
// version.txt is made by build.js. A visitor who has not touched the page gets the new version at once.
// A visitor who is using the map keeps their place and gets a button instead.
if(PATHS&&VER){
 let used=false,last=0;for(const e of['pointerdown','keydown','wheel'])addEventListener(e,()=>used=true,{capture:true,passive:true});
 const store=v=>{try{if(v)sessionStorage.setItem('tried',v);return sessionStorage.getItem('tried')||''}catch{return null}};
 const check=async()=>{if(document.hidden||Date.now()-last<6e4)return;last=Date.now();
  try{const r=await fetch(ROOT+'version.txt',{cache:'no-store'}),v=r.ok?(await r.text()).trim():'';
   if(!/^[0-9a-f]{10}$/.test(v)||v===VER){$('#fresh').hidden=true;return}
   // one try in 5 minutes for each version, so that a slow server cannot cause a reload loop
   const[t,at]=(store()||'').split(' ');if(t===v&&Date.now()-at<3e5)return;
   if(!used&&store(v+' '+Date.now()))location.reload();else $('#fresh').hidden=false}catch{}};
 $('#fresh').onclick=()=>location.reload();
 check();document.addEventListener('visibilitychange',check);addEventListener('pageshow',check);setInterval(check,6e5)}
}
