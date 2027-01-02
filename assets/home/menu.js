/* Author: Tejas — menus for every page except the home page (page.js has the same code) */
(function(){
var $=function(s){return document.querySelector(s)},B=document.body,hs=[].slice.call(document.querySelectorAll('.has')),wide=matchMedia('(min-width:961px) and (hover:hover)');
function open(h,on){hs.forEach(function(x){var o=x===h&&on;x.classList.toggle('open',o);x.firstElementChild.setAttribute('aria-expanded',o)})}
function menu(on){B.classList.toggle('menu',on);$('#bg').setAttribute('aria-expanded',on);if(!on)open(null)}
hs.forEach(function(h){h.firstElementChild.onclick=function(e){open(h,wide.matches&&e.detail?true:!h.classList.contains('open'))};h.onmouseenter=function(){if(wide.matches)open(h,true)};h.onmouseleave=function(){if(wide.matches)open(null)};h.addEventListener('focusout',function(e){if(wide.matches&&e.relatedTarget&&!h.contains(e.relatedTarget))open(null)})});
$('#bg').onclick=function(){menu(!B.classList.contains('menu'))};
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var o=$('.has.open');if(o)o.firstElementChild.focus();else if(B.classList.contains('menu'))$('#bg').focus();menu(false)});
document.addEventListener('click',function(e){if(!e.target.closest('header'))open(null);else if(e.target.closest('nav a'))menu(false)});
if($('#demoForm')&&'IntersectionObserver' in window)new IntersectionObserver(function(e){$('.wf').classList.toggle('off',e[0].isIntersecting)}).observe($('#demoForm'));
})();
