/* Author: Tejas — lead source tracking. A link like ?r=k7m2p carries only a code; the name behind it is kept in the Google Sheet. */
(function(){
  'use strict';
  var URL_='https://script.google.com/macros/s/AKfycbyaeHLuYudSPXVA6M4yWdb81AxLO0i7OxbDITU-N8817cKELl7jbOqbJ9ohOaHvpZ5w2w/exec';
  var KEY='ts-ref', DAYS=90, OK=/^[a-z][a-z0-9]{2,11}$/, mem='';
  function read(){
    try{ var s=JSON.parse(localStorage.getItem(KEY)||'null');
      if(s && OK.test(s.c) && Date.now()-s.t < DAYS*864e5) return s.c; }catch(e){}
    return mem;
  }
  // website:'event' makes an older version of the sheet script ignore these instead of saving an empty lead
  function send(type,code){
    if(!/^https?:$/.test(location.protocol) || /^(localhost|127\.|192\.168\.)/.test(location.hostname)) return;
    try{ fetch(URL_,{method:'POST',mode:'no-cors',keepalive:true,
      body:new URLSearchParams({event:type,code:code,page:location.pathname.split('/').pop()||'index.html',website:'event'})}).catch(function(){}); }catch(e){}
  }

  var c=(new URLSearchParams(location.search).get('r')||'').trim().toLowerCase();
  if(OK.test(c)){
    if(!read()){ mem=c; try{ localStorage.setItem(KEY,JSON.stringify({c:c,t:Date.now()})); }catch(e){} }  // the first link keeps the lead
    var seen=false; try{ seen=sessionStorage.getItem('ts-seen')===c; sessionStorage.setItem('ts-seen',c); }catch(e){}
    if(!seen) send('open',c);
  }
  window.tsRef=read;

  // WhatsApp links get the code at the end of the message; WhatsApp and call taps are counted
  document.addEventListener('click',function(e){
    var a=e.target.closest && e.target.closest('a[href]'), r=read(); if(!a||!r) return;
    var h=a.getAttribute('href');
    if(h.indexOf('https://wa.me/')===0){
      if(h.indexOf('ref%3A')<0){
        var u=h.split('?text='); a.setAttribute('href',u[0]+'?text='+(u[1]||'Hi%20Tejas')+encodeURIComponent(' (ref: '+r+')'));
      }
      send('whatsapp',r);
    } else if(h.indexOf('tel:')===0) send('call',r);
  },true);
})();
