/* Author: Tejas */
(function(){
var $=function(s){return document.querySelector(s)},A=function(s,r){return [].slice.call((r||document).querySelectorAll(s))},B=document.body;
// slides: 7 seconds each; stop while someone reads, and stay stopped after they choose one
var H=$('.hero'),sl=A('.sl'),dt=A('.dots button'),k=0,tm,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,play=!calm,over=false;
function show(n){k=(n+sl.length)%sl.length;sl.forEach(function(s,i){s.classList.toggle('on',i===k);s.inert=i!==k});dt.forEach(function(d,i){i===k?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current')});run()}
function run(){clearTimeout(tm);var go=play&&!over&&!document.hidden;H.classList.toggle('play',play);H.classList.remove('play');if(play){void H.offsetWidth;H.classList.add('play')}if(go)tm=setTimeout(function(){show(k+1)},7000);$('#ps').setAttribute('aria-label',play?'Pause slides':'Play slides')}
dt.forEach(function(d,i){d.onclick=function(){play=false;show(i)}});$('#ps').onclick=function(){play=!play;run()};
A('.slides').forEach(function(s){s.onmouseenter=function(){over=true;clearTimeout(tm)};s.onmouseleave=function(){over=false;run()};s.addEventListener('focusin',function(){over=true;clearTimeout(tm)});s.addEventListener('focusout',function(){over=false;run()})});
document.addEventListener('visibilitychange',run);var x0=null;H.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});H.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>60){play=false;show(k+(d<0?1:-1))}});run();
// menus: hover on a laptop, tap or keyboard everywhere
var wide=matchMedia('(min-width:961px) and (hover:hover)'),hs=A('.has');
function open(h,on){hs.forEach(function(x){var o=x===h&&on;x.classList.toggle('open',o);x.firstElementChild.setAttribute('aria-expanded',o)})}
function menu(on){B.classList.toggle('menu',on);$('#bg').setAttribute('aria-expanded',on);if(!on)open(null)}
hs.forEach(function(h){h.firstElementChild.onclick=function(e){open(h,wide.matches&&e.detail?true:!h.classList.contains('open'))};h.onmouseenter=function(){if(wide.matches)open(h,true)};h.onmouseleave=function(){if(wide.matches)open(null)};h.addEventListener('focusout',function(e){if(wide.matches&&e.relatedTarget&&!h.contains(e.relatedTarget))open(null)})});
$('#bg').onclick=function(){menu(!B.classList.contains('menu'))};document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var o=$('.has.open');if(o)o.firstElementChild.focus();else if(B.classList.contains('menu'))$('#bg').focus();menu(false)});
document.addEventListener('click',function(e){if(!e.target.closest('header'))open(null);var a=e.target.closest('a');if(!a)return;if(a.closest('nav'))menu(false);if('p' in a.dataset){if(a.dataset.p)$('#pr').value=a.dataset.p;if(!$('#ok').hidden)edit();setTimeout(function(){$('#n').focus({preventScroll:true})},calm?0:700)}});
// tabs
var tb=A('[role=tab]');function tab(i,f){tb.forEach(function(t,j){var o=i===j;t.setAttribute('aria-selected',o);t.tabIndex=o?0:-1;$('#v'+j).hidden=!o});if(f)tb[i].focus();var s=tb[i].parentNode;s.scrollTo({left:tb[i].offsetLeft-s.offsetLeft-40,behavior:calm?'auto':'smooth'})}
tb.forEach(function(t,i){t.onclick=function(){tab(i)};t.onkeydown=function(e){var d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();tab((i+d+tb.length)%tb.length,true)}}});
// product filter
A('.fl button').forEach(function(b){b.onclick=function(){A('.fl button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});A('.pc').forEach(function(c){c.hidden=b.dataset.f!=='all'&&c.dataset.k.split(' ').indexOf(b.dataset.f)<0})}});
// demo form: same Google Sheet as the live website. Tests on this PC are not saved.
var URL_='https://script.google.com/macros/s/AKfycbyaeHLuYudSPXVA6M4yWdb81AxLO0i7OxbDITU-N8817cKELl7jbOqbJ9ohOaHvpZ5w2w/exec',live=/^https?:$/.test(location.protocol)&&!/^(localhost|127\.|192\.168\.)/.test(location.hostname),sent='';
var v=function(i){return $('#'+i).value.trim()},ph=$('#ph');function chk(){var n=ph.value.replace(/\D/g,'').length;ph.setCustomValidity(n>=10&&n<=15?'':'Please enter a phone number with at least 10 digits.')}ph.oninput=chk;chk();
function edit(){$('#ok').hidden=true;$('#df').hidden=false}$('#ed').onclick=function(){edit();$('#n').focus()};
$('#df').onsubmit=function(e){e.preventDefault();var c=window.tsRef?tsRef():'',d=new URLSearchParams({name:v('n'),phone:v('ph'),product:v('pr'),time:v('tm'),notes:v('ms'),via:'Home page',code:c,website:v('website')}),one=d.toString();d.append('visit',window.tsVisit?tsVisit():'');
if(live&&one!==sent)try{fetch(URL_,{method:'POST',mode:'no-cors',keepalive:true,body:d}).catch(function(){})}catch(x){}sent=one;
var u='https://wa.me/917895441429?text='+encodeURIComponent("Hi Tejas, I'd like a free demo.\nName: "+v('n')+'\nPhone: '+v('ph')+'\nWant to see: '+v('pr')+'\nBest time: '+v('tm')+(v('ms')?'\nNotes: '+v('ms'):'')+(c?'\n(ref: '+c+')':''));
$('#again').href=u;this.hidden=true;$('#ok').hidden=false;$('#ok h3').focus();window.open(u,'_blank','noopener')};
// the WhatsApp button hides where the page already offers it
if('IntersectionObserver' in window){var near=[],io=new IntersectionObserver(function(es){es.forEach(function(e){near=near.filter(function(x){return x!==e.target});if(e.isIntersecting)near.push(e.target)});$('.wf').classList.toggle('off',!!near.length)});[H,$('.nums'),$('#demo')].forEach(function(x){io.observe(x)})};
})();
