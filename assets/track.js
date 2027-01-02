/* Author: Tejas — lead source and visit tracking.
   A link like ?r=k7m2p carries only a code; the name behind it is kept in the Google Sheet.
   Visits: pages, time, scrolling and clicks on buttons and links. What someone types is never recorded. */
(function(){
  'use strict';
  var URL_='https://script.google.com/macros/s/AKfycbyaeHLuYudSPXVA6M4yWdb81AxLO0i7OxbDITU-N8817cKELl7jbOqbJ9ohOaHvpZ5w2w/exec';
  var KEY='ts-ref', DAYS=90, OK=/^[a-z][a-z0-9]{2,11}$/, mem='', IDLE=30*60000;
  function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function set(k,v){ try{ v==null?localStorage.removeItem(k):localStorage.setItem(k,v); return true; }catch(e){ return false; } }
  function off(){ return get('ts-off')==='1'; }                       // chosen on the privacy page
  var here=/^https?:$/.test(location.protocol) && !/^(localhost|127\.|192\.168\.)/.test(location.hostname);
  var robot=navigator.webdriver || /(^|[^u])bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit/i.test(navigator.userAgent);
  function count(){ return here && !robot && !off() && get('ts-own')!=='1'; }   // ts-own: the owner logged in on this browser

  function read(){
    if(off()) return '';
    try{ var s=JSON.parse(get(KEY)||'null'); if(s && OK.test(s.c) && Date.now()-s.t < DAYS*864e5) return s.c; }catch(e){}
    return mem;
  }
  // website:'event' makes an older version of the sheet script ignore these instead of saving an empty lead
  function post(o){
    o.website='event'; var b=new URLSearchParams(o);
    try{ if(navigator.sendBeacon && navigator.sendBeacon(URL_,b)) return; }catch(e){}
    try{ fetch(URL_,{method:'POST',mode:'no-cors',keepalive:true,body:b}).catch(function(){}); }catch(e){}
  }
  function send(type,code){ if(count()) post({event:type,code:code,page:location.pathname.split('/').pop()||'index.html'}); }

  var qs=new URLSearchParams(location.search), c=(qs.get('r')||'').trim().toLowerCase();
  if(!OK.test(c)) c='';
  if(c && !off()){
    if(!read()){ mem=c; set(KEY,JSON.stringify({c:c,t:Date.now()})); }  // the first link keeps the lead
    var seen=false; try{ seen=sessionStorage.getItem('ts-seen')===c; sessionStorage.setItem('ts-seen',c); }catch(e){}
    if(!seen) send('open',c);
  }
  window.tsRef=read;

  // ---------- visits ----------
  var NAMES={'':'Home','index.html':'Home','products.html':'Products','services.html':'Services','about.html':'About','contact.html':'Contact','privacy.html':'Privacy','demo/':'Demo','new/':'New home','one-working-day/':'One working day'};
  var base=document.currentScript?new URL('../',document.currentScript.src).pathname:'/';
  var rel=location.pathname.indexOf(base)===0?location.pathname.slice(base.length):location.pathname, key=rel.replace(/\/index\.html$/,'/');
  var PAGE=NAMES[key]||key.slice(0,60);
  var q=[], view=0, secs=0, deep=0, told='', acted=Date.now(), clicks=0, typed={};

  function id(){ var a='abcdefghjkmnpqrstuvwxyz23456789',s='',r=new Uint8Array(12); crypto.getRandomValues(r); r.forEach(function(x){ s+=a[x%31]; }); return s; }
  function load(){ try{ var v=JSON.parse(get('ts-v')||'null'); return v&&v.id?v:null; }catch(e){ return null; } }
  function from(){
    if(c) return 'Link';
    var h='',u=navigator.userAgent; try{ h=new URL(document.referrer).hostname.replace(/^www\./,''); }catch(e){}
    if(h===location.hostname) h='';
    var m=[[/instagram/,'Instagram'],[/facebook|fb\.com/,'Facebook'],[/whatsapp|wa\.me/,'WhatsApp'],[/google/,'Google'],[/bing\./,'Bing'],[/linkedin|lnkd/,'LinkedIn'],[/youtu/,'YouTube'],[/^(t\.co|x\.com|twitter)/,'X']];
    for(var i=0;i<m.length;i++) if(m[i][0].test(h)) return m[i][1];
    if(/Instagram/.test(u)) return 'Instagram'; if(/FBAN|FBAV/.test(u)||qs.get('fbclid')) return 'Facebook';
    return h||'Direct';
  }
  function device(){ var u=navigator.userAgent; return /iPad|Tablet/.test(u)||(/Android/.test(u)&&!/Mobile/.test(u))?'Tablet':/Mobi|iPhone|Android/.test(u)?'Phone':'Computer'; }

  // the current visit; a new one starts after 30 minutes without activity
  function visit(){
    var v=load()||{id:id(),n:0,last:0}, now=Date.now();
    if(!v.s || now-v.last>IDLE){ flush(); v.n++; v.s=id(); v.q=0; v.f=from(); v.c=c; v.fresh=1; }
    v.last=now; return v;
  }
  function add(what,detail){
    if(!count()) return;
    var v=visit(), first=v.fresh||what==='page'; delete v.fresh;
    if(first){ stay(); view=++v.q; secs=0; deep=0; told=''; clicks=0; typed={}; look(); q.push([view,Date.now(),'page',PAGE,'',0,0,v.s]); }
    if(what!=='page') q.push([++v.q,Date.now(),what,PAGE,detail||'',0,0,v.s]);
    if(!set('ts-v',JSON.stringify(v))) q=[];                          // storage is blocked: we could not recognise the visitor, so nothing is counted
    clearTimeout(add.t); add.t=setTimeout(flush,1500);
  }
  function look(){ var h=document.documentElement; deep=Math.max(deep,Math.min(100,Math.round((h.scrollTop+innerHeight)/Math.max(1,h.scrollHeight)*100))); }
  // time and scrolling of the open page; sent again with a higher value when it grows
  function stay(){ var k=secs+'/'+deep, v=load(); if(!view||!v||k===told) return; told=k; q.push([view,Date.now(),'stay',PAGE,'',secs,deep,v.s]); }
  function flush(){
    clearTimeout(add.t); var v=load(); if(!v||!count()){ q=[]; return; }
    stay(); var now=Date.now(), mine=q.splice(0,60).filter(function(x){ return x[7]===v.s; });
    if(mine.length) post({hit:JSON.stringify({v:v.id,s:v.s,n:v.n,f:v.f,c:v.c,d:device(),st:mine.map(function(x){ return [x[0],now-x[1],x[2],x[3],x[4],x[5],x[6]]; })})});
  }
  // the visit this browser is in, sent along with a demo request
  window.tsVisit=function(){ var v=count()&&load(); return v&&v.s?v.id+'.'+v.s:''; };
  window.tsPrivacy={ off:off, set:function(no){ if(no){ q=[]; view=0; set('ts-v',null); set(KEY,null); mem=''; set('ts-off','1'); } else { set('ts-off',null); add('page'); } return off()===no; } };

  function active(){ acted=Date.now(); }
  ['pointerdown','pointermove','keydown','touchstart'].forEach(function(n){ addEventListener(n,active,{passive:true}); });
  addEventListener('scroll',function(){ active(); look(); },{passive:true});
  setInterval(function(){                                             // counts only while the page is seen and used
    if(document.visibilityState!=='visible' || Date.now()-acted>60000 || !view) return;
    secs++; if(secs%15===0){ var v=load(); if(v){ v.last=Date.now(); set('ts-v',JSON.stringify(v)); } }
  },1000);
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='hidden') return flush();
    active(); var v=load(); if(v && Date.now()-v.last>IDLE) add('page');
  });
  addEventListener('pagehide',flush);
  addEventListener('pageshow',function(e){ if(e.persisted) add('page'); });
  add('page');

  document.addEventListener('input',function(e){                      // only "started", never the text
    var f=e.target.closest && e.target.closest('form'), n=f&&{demoForm:'Demo form',df:'Demo form',cf:'Custom software form'}[f.id];
    if(n && !typed[n]){ typed[n]=1; add('form',n); }
  });
  function label(a){ var i=a.querySelector('img[alt]'); return (a.getAttribute('aria-label')||a.innerText||a.textContent.trim()||(i&&i.alt)||a.title||'Button without text').replace(/\s+/g,' ').trim().slice(0,60); }

  function spot(a){ var s=a.closest('section[id]'); return a.closest('.bar')?'top bar':a.closest('footer')?'bottom of page':a.matches('.wf')?'round button':s?s.id:'page'; }

  // WhatsApp links get the code at the end of the message; every button and link press is counted
  document.addEventListener('click',function(e){
    var a=e.target.closest && e.target.closest('a[href],button,summary,[role=button]'), r=read(); if(!a) return;
    var h=a.getAttribute('href')||'', kind=h.indexOf('https://wa.me/')===0?'whatsapp':h.indexOf('tel:')===0?'call':'click';
    if(kind!=='click'){ add(kind,label(a)+' · '+spot(a)); flush(); }   // sent at once: the dial pad or WhatsApp is about to open
    else if(++clicks<=60) add(kind,label(a));
    if(!r) return;
    if(kind==='whatsapp'){
      if(h.indexOf('ref%3A')<0){
        var u=h.split('?text='); a.setAttribute('href',u[0]+'?text='+(u[1]||'Hi%20Tejas')+encodeURIComponent(' (ref: '+r+')'));
      }
      send('whatsapp',r);
    } else if(kind==='call') send('call',r);
  },true);
})();
