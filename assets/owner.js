/* Author: Tejas — owner page. No password or lead data is stored in this file; the sheet script checks the login. */
(function(){
  'use strict';
  var API='https://script.google.com/macros/s/AKfycbyaeHLuYudSPXVA6M4yWdb81AxLO0i7OxbDITU-N8817cKELl7jbOqbJ9ohOaHvpZ5w2w/exec';
  var SITE='https://tejasshri.github.io/tejas-solutions/', KEY='ts-owner', token='';
  var $=function(id){ return document.getElementById(id); };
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
  function wipe(){ keep(''); ['links','leads','tot','madeActs'].forEach(function(i){ $(i).textContent=''; }); $('made').hidden=true; }
  function busy(btn,on,text){ if(on){ btn.dataset.t=btn.textContent; btn.textContent=text; } else btn.textContent=btn.dataset.t; btn.disabled=on; }
  function run(btn,text,msg,job){ $(msg).textContent=''; busy(btn,true,text);
    job().catch(function(e){ $($('app').hidden?'loginMsg':msg).textContent=e.message; }).then(function(){ busy(btn,false); }); }

  // everything from the sheet goes in as plain text, never as HTML
  function el(tag,text,cls){ var x=document.createElement(tag); if(text!=null) x.textContent=text; if(cls) x.className=cls; return x; }
  function td(tr,label,cls,node){ var c=el('td',null,cls); if(label) c.dataset.l=label; c.append(node===''||node==null?'–':node); tr.append(c); return c; }
  function when(ms){ return ms?new Date(ms).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'–'; }
  function none(body,n,text){ var tr=el('tr'), c=el('td',text,'none'); c.colSpan=n; tr.append(c); body.append(tr); }
  function link(code){ return SITE+$('page').value+'?r='+code; }

  function copy(btn,text){
    function done(ok){ btn.textContent=ok?'Copied':'Copy failed'; setTimeout(function(){ btn.textContent='Copy'; },1500); }
    if(navigator.clipboard) navigator.clipboard.writeText(text).then(function(){ done(true); },function(){ done(false); }); else done(false);
  }
  function actions(code){
    var s=el('span',null,'acts'), c=el('button','Copy','btn'), w=el('a','Send on WhatsApp','btn wa'); c.type='button';
    c.addEventListener('click',function(){ copy(c,link(code)); });
    w.target='_blank'; w.rel='noopener'; w.href='#';
    w.addEventListener('click',function(){ w.href='https://wa.me/?text='+encodeURIComponent('Hi, please have a look at our software and book a free demo here:\n'+link(code)); });
    s.append(c,w); return s;
  }
  var made=null;
  function showMade(){ if(!made) return; $('madeWho').textContent='Link for '+made.who; $('madeUrl').textContent=link(made.code); $('madeActs').replaceChildren.apply($('madeActs'),[].slice.call(actions(made.code).childNodes)); $('made').hidden=false; }

  function draw(d){
    var sum=function(k){ return d.links.reduce(function(a,x){ return a+x[k]; },0); };
    $('tot').textContent='';
    [['Link opens',sum('opens')],['WhatsApp taps',sum('whatsapp')],['Call taps',sum('calls')],['Demo requests from links',sum('demos')]].forEach(function(x){ var b=el('div'); b.append(el('b',x[1]),x[0]); $('tot').append(b); });
    var L=$('links'); L.textContent='';
    d.links.sort(function(a,b){ return b.demos-a.demos||(b.whatsapp+b.calls)-(a.whatsapp+a.calls)||b.opens-a.opens; }).forEach(function(x){
      var tr=el('tr'), w=el('span'); w.append(el('b',x.who||'No name'),el('small','Code '+x.code));
      td(tr,'','full',w); td(tr,'Opens','',x.opens); td(tr,'WhatsApp','',x.whatsapp); td(tr,'Calls','',x.calls); td(tr,'Demos','',x.demos);
      td(tr,'Last demo','full',when(x.last)); td(tr,'','full',actions(x.code)); L.append(tr);
    });
    if(!d.links.length) none(L,7,'No links yet. Type a name above to make the first one.');
    var B=$('leads'); B.textContent='';
    d.leads.forEach(function(x){
      var tr=el('tr'), n=el('span'); n.append(el('b',x.name||'No name')); if(x.notes) n.append(el('small',x.notes)); if(x.time) n.append(el('small','Best time: '+x.time));
      td(tr,'','full',n);
      var num=x.phone.replace(/\D/g,''), p=x.phone; if(num.length>=10){ p=el('a',x.phone); p.href='tel:'+(x.phone.indexOf('+')>=0?'+':'')+num; }
      td(tr,'Phone','half',p); td(tr,'Wants to see','half',x.product); td(tr,'Came from','half',x.from); td(tr,'Received','half',when(x.at)); td(tr,'Status','half',x.status); B.append(tr);
    });
    if(!d.leads.length) none(B,6,'No demo requests yet.');
  }
  function load(){ return call('data').then(function(d){ draw(d); show(true); }); }

  $('loginForm').addEventListener('submit',function(e){ e.preventDefault(); run(e.submitter||this.querySelector('button'),'Checking…','loginMsg',function(){
    return call('login',{password:$('pw').value}).then(function(j){ $('pw').value=''; keep(j.token); return load(); }); }); });
  $('addForm').addEventListener('submit',function(e){ e.preventDefault(); run(this.querySelector('button'),'Making…','appMsg',function(){
    return call('add',{who:$('who').value}).then(function(j){ made=j.made; $('who').value=''; showMade(); draw(j); }); }); });
  $('page').addEventListener('change',showMade);
  $('refresh').addEventListener('click',function(){ run(this,'Loading…','appMsg',load); });
  $('logout').addEventListener('click',function(){ call('logout').catch(function(){}); wipe(); made=null; show(false); });

  if(token) load().catch(function(e){ show(false); $('loginMsg').textContent=e.message; }); else show(false);
})();
