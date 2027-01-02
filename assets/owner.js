/* Author: Tejas — owner page. No password, lead or visit data is stored in this file; the sheet script checks the login. */
(function(){
'use strict';
var API='https://script.google.com/macros/s/AKfycbyaeHLuYudSPXVA6M4yWdb81AxLO0i7OxbDITU-N8817cKELl7jbOqbJ9ohOaHvpZ5w2w/exec';
var SITE='https://tejasshri.github.io/tejas-solutions/', KEY='ts-owner', token='', SEP='\u0001', V=[], L=[], sel=null, days=1, failed='';
var $=function(i){return document.getElementById(i)};
// everything from the sheet goes in as plain text, never as HTML
function el(t,x,c){var e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e}
try{ token=localStorage.getItem(KEY)||''; }catch(e){}

  function keep(t){ token=t; try{ t?localStorage.setItem(KEY,t):localStorage.removeItem(KEY); }catch(e){} }
  function show(inside){ $('login').hidden=inside; $('app').hidden=!inside; if(!inside) $('pw').focus(); }
  // website:'owner' makes an older version of the sheet script ignore the request instead of saving an empty lead
  function call(api,more){
    var b=new URLSearchParams(Object.assign({api:api,token:token,website:'owner'},more||{}));
    return fetch(API,{method:'POST',body:b}).then(function(r){ return r.text(); },function(){ throw new Error('Could not reach Google. Check your internet and try again.'); }).then(function(t){
      var j; try{ j=JSON.parse(t); }catch(e){ throw new Error('The sheet script is not updated yet. Paste the new script and publish it as a new version.'); }
      if(j.login && api!=='login'){ wipe(); show(false); }
      if(!j.ok) throw new Error(j.error||'Something went wrong. Please try again.');
      return j;
    });
  }

// ---------- visits ----------
function dur(s){return s<60?s+' sec':Math.floor(s/60)+' min '+(s%60?s%60+' sec':'')}
function clock(t,s){return new Date(t).toLocaleTimeString('en-IN',s?{hour:'numeric',minute:'2-digit',second:'2-digit'}:{hour:'numeric',minute:'2-digit'})}
function when(t){if(!t)return '–';var D=new Date(t);return D.toDateString()===new Date().toDateString()?clock(t):D.toLocaleDateString('en-IN',{day:'numeric',month:'short'})+', '+clock(t)}
function count(a,f){var o=Object.create(null);a.forEach(function(x){var k=f(x);o[k]=(o[k]||0)+1});return Object.keys(o).map(function(k){return[k,o[k]]}).sort(function(a,b){return b[1]-a[1]})}
function rows(id,a){var b=$(id),mx=Math.max.apply(0,a.map(function(x){return x[1]}).concat(1));b.textContent='';a.forEach(function(x){var r=el('div'),w=el('span'),i=el('i');i.style.display='block';i.style.width=x[1]/mx*100+'%';w.append(i);r.append(el('span',x[0]),w,el('span',x[1]));b.append(r)})}
function tr(id,cells,nums){var r=el('tr');cells.forEach(function(c,i){var d=el('td',null,nums.indexOf(i)>=0?'n':'');d.append(c);r.append(d)});$(id).append(r);return r}
function label(v){return v.w.name||'Visitor '+v.w.id.slice(0,4).toUpperCase()}
function one(v,go){sel=v;[].forEach.call($('vb').children,function(r){r.className=r._v===v?'on':''});var o=$('one');o.textContent='';if(!v)return;var h=el('h2',label(v));h.append(el('span',when(v.t)));
 var b=el('button','Back to the list','back');b.onclick=function(){$('vis').scrollIntoView()};
 var i=el('div',null,'hd');[['Visit number',v.no],['Came from',v.src],['Device',v.dev],['Total time',dur(v.len)],['Pages',v.pages],['Demo request',v.sent?'Sent':'No']].forEach(function(x){var s=el('span',x[0]+': ','m');s.append(Object.assign(el('b',x[1]),{className:'ik'}));i.append(s)});
 var u=el('ol',null,'st');v.st.forEach(function(s){var l=el('li'),c=el('span',null,s.k);if(s.k==='o'){c.append(el('b','Opened '+s.pg),el('div','Stayed '+dur(s.s)+', saw '+s.sc+'% of the page','m'))}else c.append(s.k==='s'?el('b',s.x,'ok'):s.k==='f'?'Started the '+s.x.toLowerCase():(s.x.indexOf('WhatsApp')===0||s.x.indexOf('Call')===0?'Tapped ':'Clicked ')+'“'+s.x+'”');l.append(el('span',clock(s.t,1).replace(/ ?[ap]m/i,'')),c);u.append(l)});var e=el('li');e.append(el('span',''),el('span',Date.now()-(v.t+v.len*1000)<3*6e4?'May still be on the website':'Left the website','m'));u.append(e);
 var g=el('h2','All visits by this visitor');g.className='o2';var y=el('div',null,'r');V.filter(function(z){return z.w===v.w}).slice(0,8).forEach(function(z){var q=el('div',null,'q');q.append(el(z===v?'b':'span',when(z.t)),el('span',z.pages+(z.pages>1?' pages, ':' page, ')+dur(z.len)+(z.sent?', demo sent':''),z.sent?'ok':'m'));y.append(q)});
 o.append(h,i,u,g,y,b);if(go&&innerWidth<761)o.scrollIntoView()}
function draw(){var from=new Date();from.setHours(0,0,0,0);from.setDate(from.getDate()-days+1);L=V.filter(function(v){return v.t>=from});
 var st=[].concat.apply([],L.map(function(v){return v.st})),op=st.filter(function(s){return s.k==='o'}),cl=st.filter(function(s){return s.k==='c'}),sent=L.filter(function(v){return v.sent});
 $('k').textContent='';[['Visitors',count(L,function(v){return v.w.id}).length],['New visitors',L.filter(function(v){return v.no===1}).length],['Visits',L.length],['Pages opened',op.length],['Call taps',cl.filter(function(s){return s.a==='call'}).length],['WhatsApp taps',cl.filter(function(s){return s.a==='whatsapp'}).length],['All clicks',cl.length],['Average visit',dur(Math.round(L.reduce(function(a,v){return a+v.len},0)/(L.length||1))).replace(' min','m').replace(' sec','s')],['Demo requests',sent.length]].forEach(function(x){var d=el('div');d.append(el('b',x[1]),x[0]);$('k').append(d)});
 $('vc').textContent=L.length+', newest first';$('vb').textContent='';L.forEach(function(v){var b=el('button',label(v));if(v.sent)b.className='ok';var r=tr('vb',[b,v.src,v.dev,v.pages,dur(v.len).replace(' min','m').replace(' sec','s'),when(v.t),v.last],[3,4]);r._v=v;r.onclick=function(){one(v,1)}});
 var h=new Array(24).fill(0);L.forEach(function(v){h[new Date(v.t).getHours()]++});var mx=Math.max.apply(0,h);$('hr').textContent='';h.forEach(function(n,i){var b=el('i');b.style.height=n/(mx||1)*100+'%';b.title=i+':00 to '+(i+1)+':00, '+n+' visits';$('hr').append(b)});
 rows('src',count(L,function(v){return v.src}));rows('dev',count(L,function(v){return v.dev}));
 var has=function(f){return L.filter(function(v){return v.st.some(f)}).length};rows('fun',[['All visits',L.length],['Opened form',has(function(s){return s.pg==='Demo'||s.pg==='Contact'})],['Started form',has(function(s){return s.k==='f'})],['Sent it',sent.length]]);
 $('pb').textContent='';count(op,function(s){return s.pg}).forEach(function(x){var a=op.filter(function(s){return s.pg===x[0]}),av=function(k){return Math.round(a.reduce(function(m,s){return m+s[k]},0)/a.length)};tr('pb',[el('b',x[0]),x[1],dur(av('s')),av('sc')+'%',L.filter(function(v){return v.last===x[0]}).length],[1,2,3,4])});
 $('cb').textContent='';count(cl,function(s){return s.x+SEP+s.pg}).forEach(function(x){var a=x[0].split(SEP);tr('cb',[el('b',a[0]),a[1],x[1]],[2])});
 $('empty').hidden=!!L.length;$('empty').textContent=failed||(V.length?'No visits in this period.':'No visits yet. They appear here after someone opens the website. Press Refresh to check again.');
 if(L.length)flowmap();else{$('map').textContent='';$('jb').textContent=''}one(L.indexOf(sel)>=0?sel:L[0])}
function tip(e,x){var t=$('tip');t.hidden=!e;if(!e)return;t.textContent=x;var b=e.type==='focus'?e.target.getBoundingClientRect():{left:e.clientX,bottom:e.clientY};t.style.left=Math.max(6,Math.min(b.left+12,innerWidth-t.offsetWidth-8))+'px';t.style.top=Math.min(b.bottom+12,innerHeight-t.offsetHeight-8)+'px'}
function hint(n,x){n.addEventListener('pointermove',function(e){tip(e,x)});n.addEventListener('pointerleave',function(){tip()})}
function sv(t,a,x){var e=document.createElementNS('http://www.w3.org/2000/svg',t);Object.keys(a).forEach(function(k){e.setAttribute(k,a[k])});if(x!=null)e.textContent=x;return e}
function vis(n){return n+(n===1?' visit':' visits')}
function part(n){var p=Math.round(n/L.length*100);return n&&!p?'under 1%':p+'%'}
function path(v){var a=v.st.filter(function(s){return s.k==='o'}).map(function(s){return s.pg}).filter(function(p,i,z){return p!==z[i-1]});return a.slice(0,3).concat(v.sent?'Demo sent':a.length>3?'More pages':'Left')}
var still=false,HINT='Thicker line = more visits. Click a box to follow it.';
function flowmap(){var W=1360,BW=158,BH=42,ROW=56,T=24,nd=Object.create(null),ln=Object.create(null),cols=[],m=$('map');m.textContent='';m.className='';var top={};count(L,function(v){return v.src}).slice(0,7).forEach(function(x){top[x[0]]=1});
 L.forEach(function(v,n){[top[v.src]?v.src:'Other sources'].concat(path(v)).forEach(function(p,i,a){var k=i+'|'+p,o=nd[k]=nd[k]||{k:k,c:i,p:p,v:[]};o.v.push(n);if(i){var q=(i-1)+'|'+a[i-1]+'>'+k,l=ln[q]=ln[q]||{a:nd[(i-1)+'|'+a[i-1]],b:o,v:[]};l.v.push(n)}})});
 Object.keys(nd).forEach(function(k){(cols[nd[k].c]=cols[nd[k].c]||[]).push(nd[k])});
 var end=function(o){return o.p==='Left'?2:o.p==='Demo sent'?1:0},gap=(W-2-BW*cols.length)/Math.max(1,cols.length-1),col=function(o){return['#1366c4','#157a39','#8793a1'][end(o)]},lc=function(o){return['#7fa9d8','#157a39','#b3bcc7'][end(o)]};
 cols.forEach(function(c,i){c.sort(function(a,b){return end(a)-end(b)||b.v.length-a.v.length});c.forEach(function(o,r){o.r=r;o.x=1+i*(BW+gap);o.y=T+r*ROW;o.lane=o.x-gap+18+(gap-44)*(c.length>1?(c.length-1-r)/(c.length-1):.5)})});
 var H=T+ROW*Math.max.apply(0,cols.map(function(c){return c.length}))-8,g=sv('svg',{viewBox:'0 0 '+W+' '+H,role:'group','aria-label':'Map of visitor journeys. The table below has the same numbers.'}),ps=Object.keys(ln).map(function(k){return ln[k]});
 cols.forEach(function(c,i){g.append(sv('text',{x:1+i*(BW+gap),y:12,'class':'h'},i?['First page','Second page','Third page','Then'][i-1]||'Then':'Came from'))});
 // each line leaves its box at its own point, turns in the lane of the box it goes to, and joins the arrow there
 Object.keys(nd).forEach(function(k){var o=nd[k],mine=ps.filter(function(l){return l.a===o}),up=mine.filter(function(l){return l.b.r<o.r}).sort(function(a,b){return b.b.r-a.b.r}),dn=mine.filter(function(l){return l.b.r>o.r}).sort(function(a,b){return a.b.r-b.b.r});
  mine.forEach(function(l){l.q=0});up.forEach(function(l,i){l.q=-(i+1)*Math.min(6,17/up.length)});dn.forEach(function(l,i){l.q=(i+1)*Math.min(6,17/dn.length)})});
 var lines=sv('g',{}),heads=sv('g',{}),dots=sv('g',{}),boxes=sv('g',{});
 ps.sort(function(x,y){return end(y.b)-end(x.b)||x.v.length-y.v.length}).forEach(function(l){var x1=l.a.x+BW,y1=l.a.y+BH/2+l.q,x2=l.b.x-7,y2=l.b.y+BH/2,x=l.b.lane,s=y2>y1?1:-1,r=Math.min(9,Math.abs(y2-y1)/2);
  l.d=l.q?'M'+x1+' '+y1+'H'+(x-r)+'Q'+x+' '+y1+' '+x+' '+(y1+s*r)+'V'+(y2-s*r)+'Q'+x+' '+y2+' '+(x+r)+' '+y2+'H'+x2:'M'+x1+' '+y1+'H'+x2;l.len=x2-x1+Math.abs(y2-y1);
  l.e=sv('path',{d:l.d,stroke:lc(l.b),'stroke-width':wide(l.v.length)});var hit=sv('path',{d:l.d,stroke:'transparent','stroke-width':11});hint(hit,l.a.p+' → '+l.b.p+': '+vis(l.v.length));lines.append(l.e,hit)});
 function wide(n){return 1.3+3.2*n/L.length}
 function flow(l,n){var sec=l.len/75,c=n/L.length>.15?3:n/L.length>.05?2:1;for(var i=0;i<c;i++){var d=sv('circle',{r:3,fill:col(l.b)});d.append(sv('animateMotion',{path:l.d,dur:sec+'s',begin:-(sec*i/c+sec*((l.a.r*.37+l.b.r*.21)%1))+'s',repeatCount:'indefinite'}));dots.append(d)}}
 var on='',btn=$('mv');function paint(){dots.textContent='';ps.forEach(function(l){var n=on?l.v.filter(function(x){return nd[on].v.indexOf(x)>=0}).length:l.v.length;l.e.setAttribute('class',on?(n?'lit':'dim'):n/L.length<.04?'few':'');l.e.setAttribute('stroke-width',wide(n));l.e.setAttribute('stroke',on&&n?col(l.b):lc(l.b));if(n&&(on||n/L.length>=.04))flow(l,n)});
  Object.keys(nd).forEach(function(k){var o=nd[k],n=on?o.v.filter(function(x){return nd[on].v.indexOf(x)>=0}).length:o.v.length;o.g.setAttribute('class','nd'+(on&&!n?' dim':'')+(on===k?' on':''));o.t.textContent=on&&on!==k?n+' of '+vis(o.v.length):vis(o.v.length)+', '+part(o.v.length)});
  $('mh').textContent=on?'Showing only visits through '+nd[on].p+'. Click it again to see all.':HINT}
 Object.keys(nd).forEach(function(k){var o=nd[k],y=o.y+BH/2;o.g=sv('g',{tabindex:0,role:'button','aria-label':o.p+': '+vis(o.v.length)});o.t=sv('text',{x:o.x+13,y:o.y+33,'class':'h'});
  o.g.append(sv('rect',{x:o.x,y:o.y,width:BW,height:BH,rx:6,'class':'bx'}),sv('rect',{x:o.x+5,y:o.y+8,width:3,height:BH-16,rx:1.5,fill:col(o)}),sv('text',{x:o.x+13,y:o.y+17,'class':'t'},o.p.length>19?o.p.slice(0,18)+'…':o.p),o.t);
  if(o.c)heads.append(sv('path',{d:'M'+(o.x-9)+' '+(y-5)+'L'+(o.x-1)+' '+y+'L'+(o.x-9)+' '+(y+5)+'Z','class':'hv'+end(o)}));
  function go(){on=on===k?'':k;paint()}o.g.addEventListener('click',go);o.g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});boxes.append(o.g)});
 g.append(lines,dots,heads,boxes);m.append(g);paint();
 function move(){if(still)g.pauseAnimations();else g.unpauseAnimations();dots.style.display=still?'none':'';btn.textContent=still?'Show movement':'Stop movement'}btn.onclick=function(){still=!still;move()};move();
 $('jb').textContent='';count(L,function(v){return path(v).join(' → ')}).slice(0,8).forEach(function(x){var a=L.filter(function(v){return path(v).join(' → ')===x[0]});tr('jb',[el('b',x[0]),x[1],part(x[1]),dur(Math.round(a.reduce(function(m,v){return m+v.len},0)/a.length)),a.filter(function(v){return v.sent}).length],[1,2,3,4])})}
function month(){['dy','dx','ht'].forEach(function(i){$(i).textContent=''});var now=new Date();var D=[],i,f=function(d){return d.toLocaleDateString('en-IN',{day:'numeric',month:'short'})};for(i=29;i>=0;i--){var d=new Date(now);d.setDate(d.getDate()-i);D.push({d:d,n:V.filter(function(v){return new Date(v.t).toDateString()===d.toDateString()}).length})}
 var mx=Math.max.apply(0,D.map(function(x){return x.n}));$('dm').textContent='last 30 days, busiest day '+vis(mx);D.forEach(function(x){var s=el('span'),b=el('i');b.style.height=x.n/(mx||1)*100+'%';s.append(b);hint(s,f(x.d)+': '+vis(x.n));$('dy').append(s)});[0,10,20,29].forEach(function(i){$('dx').append(el('span',f(D[i].d)))});
 var g={},top=0;V.forEach(function(v){var d=new Date(v.t),k=(d.getDay()+6)%7+'-'+d.getHours();g[k]=(g[k]||0)+1;top=Math.max(top,g[k])});var C=['#e9edf2','#c3daf4','#8bb8e8','#4a8fd8','#1366c4','#0b4a94'],N=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],h=$('ht');
 N.forEach(function(n,d){h.append(el('span',n));for(var i=0;i<24;i++){var q=g[d+'-'+i]||0,c=el('i');c.style.background=C[top?Math.ceil(q/top*5):0];hint(c,n+', '+(i%12||12)+(i<12?' am':' pm')+': '+vis(q));h.append(c)}});h.append(el('span',''));[0,6,12,18].forEach(function(i){var c=el('span',(i%12||12)+(i<12?' am':' pm'));c.style.gridColumn='span 6';h.append(c)})}
function press(id,k,v){[].forEach.call($(id).children,function(b){b.setAttribute('aria-pressed',b.dataset[k]===String(v))})}
function view(v){['a','b','c','d'].forEach(function(i){$(i).hidden=i!==v});tip();press('tabs','v',v)}
$('tabs').onclick=function(e){if(e.target.dataset.v)view(e.target.dataset.v)};$('days').onclick=function(e){if(e.target.dataset.d){days=+e.target.dataset.d;press('days','d',days);draw()}};

// turns the rows from the sheet into visits: pages with their time and scrolling, clicks, form started, demo sent
function build(d,links){
  var who=Object.create(null), codes=Object.create(null); links.forEach(function(x){codes[x.code]=x.who});
  V=d.visits.map(function(r){
    var w=who[r.who]=who[r.who]||{id:r.who,name:d.names[r.who]||''}, v={w:w,id:r.id,no:r.no,t:r.at,dev:r.device||'Not known',src:r.code?'Link: '+(codes[r.code]||r.code):r.from==='Link'?'Link':r.from,st:[],pages:0,sent:false}, open={}, end=r.at;
    r.steps.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]}).forEach(function(s){
      if(s[2]==='page'){var o={t:s[0],k:'o',pg:s[3],s:0,sc:0};open[s[1]]=o;v.st.push(o);v.pages++;v.last=s[3]}
      else if(s[2]==='sent'){v.sent=true;v.st.push({t:s[0],k:'s',pg:'',x:'Sent a demo request'+(s[4]?' for '+s[4]:'')})}
      else if(s[2]==='form')v.st.push({t:s[0],k:'f',pg:s[3],x:s[4]});
      else if(s[2]!=='stay')v.st.push({t:s[0],k:'c',a:s[2],pg:s[3],x:s[2]==='whatsapp'&&!/whatsapp/i.test(s[4])?'WhatsApp: '+s[4]:s[2]==='call'&&!/call/i.test(s[4])?'Call: '+s[4]:s[4]});
      if(s[2]!=='stay')end=Math.max(end,s[0]);
    });
    r.steps.forEach(function(s){var o=s[2]==='stay'&&open[s[1]];if(o){o.s=Math.max(o.s,s[5]);o.sc=Math.max(o.sc,s[6]);end=Math.max(end,o.t+o.s*1000)}});
    v.len=Math.round((end-r.at)/1000);v.last=v.last||'Not known';return v;
  }).sort(function(a,b){return b.t-a.t});
}


// ---------- links and leads ----------
function td(r,l,c,n){var d=el('td',null,c);if(l)d.dataset.l=l;d.append(n===''||n==null?'–':n);r.append(d)}
function none(b,n,x){var r=el('tr'),c=el('td',x,'none');c.colSpan=n;r.append(c);b.append(r)}
function link(code){return SITE+$('page').value+'?r='+code}
function actions(code){var s=el('span',null,'acts'),c=el('button','Copy','b'),w=el('a','Send on WhatsApp','b wa');c.type='button';
  c.onclick=function(){function done(ok){c.textContent=ok?'Copied':'Copy failed';setTimeout(function(){c.textContent='Copy'},1500)}if(navigator.clipboard)navigator.clipboard.writeText(link(code)).then(function(){done(true)},function(){done(false)});else done(false)};
  w.target='_blank';w.rel='noopener';w.href='#';w.addEventListener('click',function(){w.href='https://wa.me/?text='+encodeURIComponent('Hi, please have a look at our software and book a free demo here:\n'+link(code))});s.append(c,w);return s}
var made=null;
function showMade(){if(!made)return;$('madeWho').textContent='Link for '+made.who;$('madeUrl').textContent=link(made.code);$('madeActs').replaceChildren(actions(made.code));$('made').hidden=false}
function people(d){
  var B=$('links');B.textContent='';d.links.sort(function(a,b){return b.demos-a.demos||(b.whatsapp+b.calls)-(a.whatsapp+a.calls)||b.opens-a.opens}).forEach(function(x){var r=el('tr'),w=el('span');w.append(el('b',x.who||'No name'),el('small','Code '+x.code));td(r,'','full',w);td(r,'Opens','n',x.opens);td(r,'WhatsApp','n',x.whatsapp);td(r,'Calls','n',x.calls);td(r,'Demos','n',x.demos);td(r,'Last demo','full',when(x.last));td(r,'','full',actions(x.code));B.append(r)});
  if(!d.links.length)none(B,7,'No links yet. Type a name above to make the first one.');
  B=$('leads');B.textContent='';d.leads.forEach(function(x){var r=el('tr'),n=el('span'),num=x.phone.replace(/\D/g,''),p=x.phone;n.append(el('b',x.name||'No name'));if(x.notes)n.append(el('small',x.notes));if(x.time)n.append(el('small','Best time: '+x.time));
    if(num.length>=10){p=el('a',x.phone);p.href='tel:'+(x.phone.indexOf('+')>=0?'+':'')+num}
    var v=x.visit&&V.filter(function(z){return z.id===x.visit})[0],b='';if(v){b=el('button','See visit','b');b.type='button';b.onclick=function(){var d0=new Date();d0.setHours(0,0,0,0);var age=(d0-v.t)/864e5;days=Math.max(days,age<=0?1:age<=6?7:30);press('days','d',days);sel=v;draw();view('a');one(v,1);var o=$('vis').querySelector('.on');if(o)o.scrollIntoView({block:'nearest'})}}
    td(r,'','full',n);td(r,'Phone','half',p);td(r,'Wants to see','half',x.product);td(r,'Came from','half',x.from);td(r,'Received','half',when(x.at));td(r,'Status','half',x.status);td(r,'','half',b||'');B.append(r)});
  if(!d.leads.length)none(B,7,'No demo requests yet.');
}

// ---------- login and loading ----------
function mine(){try{localStorage.setItem('ts-own','1');localStorage.removeItem('ts-v')}catch(e){}}   // track.js skips this browser
function wipe(){keep('');V=[];L=[];sel=null;made=null;failed='';['links','leads','k','vb','one','map','jb','pb','cb','src','fun','dev','hr','dy','dx','ht','madeActs','madeWho','madeUrl','upd'].forEach(function(i){$(i).textContent=''});$('made').hidden=true;tip()}
function run(btn,text,msg,job){$(msg).textContent='';var t=btn.textContent;btn.disabled=true;btn.textContent=text;job().catch(function(e){$($('app').hidden?'loginMsg':msg).textContent=e.message}).then(function(){btn.disabled=false;btn.textContent=t})}
function load(){
  var mineTok=token, vis=call('visits').then(function(v){failed='';return v},function(e){failed=/Unknown request/.test(e.message)?'The Sheet script does not record visits yet. Paste the new script, run setup, and publish it as a new version.':'Visits could not be loaded. '+e.message;return {visits:[],names:{}}});
  return Promise.all([call('data'),vis]).then(function(a){if(token!==mineTok)return;var keepId=sel&&sel.id;build(a[1],a[0].links);sel=V.filter(function(v){return v.id===keepId})[0]||null;month();draw();people(a[0]);mine();show(true);
    $('upd').textContent='Updated '+clock(Date.now())+'.'+(a[1].cut?' There are too many visits to show all 30 days; the oldest are left out.':'')});
}
$('loginForm').addEventListener('submit',function(e){e.preventDefault();run(this.querySelector('button'),'Checking…','loginMsg',function(){return call('login',{password:$('pw').value}).then(function(j){$('pw').value='';keep(j.token);return load()})})});
$('addForm').addEventListener('submit',function(e){e.preventDefault();run(this.querySelector('button'),'Making…','appMsg',function(){return call('add',{who:$('who').value}).then(function(j){made=j.made;$('who').value='';showMade();people(j)})})});
$('page').addEventListener('change',showMade);
$('refresh').onclick=function(){run(this,'Loading…','appMsg',load)};
$('logout').onclick=function(){call('logout').catch(function(){});wipe();show(false)};
view('a');press('days','d',1);
if(token)load().catch(function(e){show(false);$('loginMsg').textContent=e.message});else show(false);
})();
