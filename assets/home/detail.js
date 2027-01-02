/* Author: Tejas — Products picker, demo preparation and the current link in the sticky menu */
(function(){var A=function(s){return [].slice.call(document.querySelectorAll(s))};
A('.pick .fl button').forEach(function(b){b.onclick=function(){A('.pick .fl button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});A('.pk[data-k]').forEach(function(p){p.hidden=p.dataset.k!==b.dataset.k})}});
if(innerWidth<=600)A('.detail details[open]').forEach(function(d){d.open=false}); // shorter page on phones
var pr=document.getElementById('pr'),pp=document.getElementById('pp');
if(pr&&pp&&window.PREP){var a=pp.textContent,s=document.getElementById('ps2'),z=s.textContent,ms=document.getElementById('ms'),q=(new URLSearchParams(location.search).get('s')||'').slice(0,40);
var show=function(){var d=PREP[pr.value];pp.textContent=d?d[0]+'. If you do not have it yet, come anyway.':a;s.textContent=d?'You will see: '+d[1].charAt(0).toLowerCase()+d[1].slice(1)+'.':z};pr.addEventListener('change',show);show();if(q&&!ms.value)ms.value='I am interested in: '+q}
var L=A('.jump a');if(L.length&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;L.forEach(function(l){var on=l.hash==='#'+e.target.id;on?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current');if(on){var w=l.parentNode;w.scrollLeft=l.offsetLeft-w.offsetLeft-30}})})},{rootMargin:'-25% 0px -70% 0px'});A('.detail').forEach(function(x){io.observe(x)})}
})();
