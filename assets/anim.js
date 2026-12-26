/* Author: Tejas — site animation layer */
(function(){
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---- 1. scroll reveal (fade/slide up, staggered per grid) ---- */
  var sel = '.card, .head, .split > div, .band, .glass, .phero h1, .phero p, .info .ln, .form';
  var items = [].slice.call(document.querySelectorAll(sel));
  items.forEach(function(el){
    el.classList.add('reveal');
    var sibs = el.parentNode ? [].slice.call(el.parentNode.children).filter(function(c){return c.classList.contains('reveal');}) : [];
    var i = sibs.indexOf(el);
    if(i>0) el.style.transitionDelay = (i*70)+'ms';
  });
  if(reduce){ items.forEach(function(el){el.classList.add('in');}); }

  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold:.14, rootMargin:'0px 0px -8% 0px'});
  items.forEach(function(el){ io.observe(el); });

  /* ---- 2. count-up numbers ---- */
  function fmt(n, d, sep){
    var s = d>0 ? n.toFixed(d) : String(Math.round(n));
    if(sep){ var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); s=p.join('.'); }
    return s;
  }
  function run(el){
    var end=parseFloat(el.dataset.count), d=+(el.dataset.decimals||0), sep=el.dataset.sep!=null,
        pre=el.dataset.prefix||'', suf=el.dataset.suffix||'', dur=1400, t0=0;
    function step(t){ if(!t0)t0=t; var p=Math.min((t-t0)/dur,1); var e=1-Math.pow(1-p,3);
      el.textContent=pre+fmt(end*e,d,sep)+suf; if(p<1)requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  var nums=[].slice.call(document.querySelectorAll('[data-count]'));
  if(reduce){ nums.forEach(function(el){ el.textContent=(el.dataset.prefix||'')+fmt(parseFloat(el.dataset.count),+(el.dataset.decimals||0),el.dataset.sep!=null)+(el.dataset.suffix||''); }); }
  else{
    var io2=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ run(e.target); io2.unobserve(e.target);} }); },{threshold:.5});
    nums.forEach(function(el){ io2.observe(el); });
  }

  /* ---- 3. rotating keyword in hero ---- */
  var rot=document.querySelector('.rotate');
  if(rot && !reduce){
    var spans=rot.querySelectorAll('span'), idx=0;
    spans[0].classList.add('on');
    setInterval(function(){ spans[idx].classList.remove('on'); idx=(idx+1)%spans.length; spans[idx].classList.add('on'); }, 2200);
  } else if(rot){ rot.querySelector('span').classList.add('on'); }

  /* ---- 4. hero particle constellation ---- */
  var cv=document.querySelector('canvas.hero-net');
  if(cv && !reduce){
    var ctx=cv.getContext('2d'), host=cv.parentNode, W,H,pts,raf;
    function size(){ W=cv.width=host.offsetWidth; H=cv.height=host.offsetHeight;
      var n=Math.min(66, Math.round(W*H/16000)); pts=[];
      for(var i=0;i<n;i++)pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35}); }
    function draw(){
      ctx.clearRect(0,0,W,H);
      for(var i=0;i<pts.length;i++){ var p=pts[i]; p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>W)p.vx*=-1; if(p.y<0||p.y>H)p.vy*=-1;
        for(var j=i+1;j<pts.length;j++){ var q=pts[j], dx=p.x-q.x, dy=p.y-q.y, dd=dx*dx+dy*dy;
          if(dd<15000){ ctx.strokeStyle='rgba(120,180,255,'+(1-dd/15000)*.33+')'; ctx.lineWidth=1;
            ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke(); } }
        ctx.fillStyle='rgba(150,200,255,.75)'; ctx.beginPath(); ctx.arc(p.x,p.y,1.7,0,6.283); ctx.fill(); }
      raf=requestAnimationFrame(draw);
    }
    size(); draw();
    addEventListener('resize', function(){ cancelAnimationFrame(raf); size(); draw(); });
  }
})();

/* ===== pro interaction layer (progress bar, header, tilt, magnetic, connector) ===== */
(function(){
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* 1. scroll progress + 11. shrinking header */
  var bar=document.createElement('div'); bar.className='progress'; document.body.appendChild(bar);
  var top=document.createElement('button'); top.className='totop'; top.setAttribute('aria-label','Back to top');
  top.innerHTML='<svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg>'; document.body.appendChild(top);
  top.addEventListener('click',function(){ scrollTo({top:0,behavior:'smooth'}); });
  var head=document.querySelector('header');
  function onScroll(){
    var h=document.documentElement, max=h.scrollHeight-h.clientHeight;
    bar.style.width=(max>0?(h.scrollTop/max*100):0)+'%';
    if(head) head.classList.toggle('scrolled', h.scrollTop>12);
    top.classList.toggle('show', h.scrollTop>400);
  }
  addEventListener('scroll',onScroll,{passive:true}); onScroll();

  /* 4. process connector draw */
  var steps=document.querySelector('.steps');
  if(steps){ new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); } }); },{threshold:.3}).observe(steps); }

  /* navbar moving highlight */
  var nv=document.getElementById('nav');
  if(nv){
    var hl=nv.querySelector('.hl'), nlinks=[].slice.call(nv.querySelectorAll('a'));
    var act=nv.querySelector('a.on')||nlinks[0];
    function place(el){ if(!el||!hl) return; var nb=nv.getBoundingClientRect(), r=el.getBoundingClientRect();
      if(r.width){ hl.style.left=(r.left-nb.left)+'px'; hl.style.width=r.width+'px'; hl.style.top=(r.top-nb.top)+'px'; hl.style.height=r.height+'px'; hl.style.opacity='.92'; } }
    function rst(){ place(act); }
    nlinks.forEach(function(a){ a.addEventListener('mouseenter',function(){ place(a); }); });
    nv.addEventListener('mouseleave',rst);
    setTimeout(rst,90); addEventListener('resize',rst); addEventListener('load',function(){ setTimeout(rst,60); });
  }

  /* mobile menu toggle */
  var bg=document.getElementById('burger');
  if(bg && head){
    bg.addEventListener('click',function(){ var o=head.classList.toggle('menu-open'); bg.setAttribute('aria-expanded',o); });
    [].slice.call(document.querySelectorAll('#nav a')).forEach(function(a){
      a.addEventListener('click',function(){ head.classList.remove('menu-open'); bg.setAttribute('aria-expanded','false'); });
    });
  }

  /* sticky call bar */
  if(!sessionStorage.getItem('cb-x')){
    var cb=document.createElement('div'); cb.className='callbar';
    cb.innerHTML='<span class="cb-ic"><svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.4 2.1L8 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z"/></svg></span>'+
      '<span class="cb-msg"><b>See it working before you decide.</b><em>Free live demo — no payment, no commitment.</em></span>'+
      '<span class="cb-act">'+
        '<a class="cb-call" href="tel:+917895441429"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.4 2.1L8 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z"/></svg>Call for demo</a>'+
        '<a class="cb-wa" href="https://wa.me/917895441429?text=Hi%20Tejas%2C%20I%27d%20like%20a%20free%20demo"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20zm4.4-6c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.6-1.2.1-.2 0-.3 0-.5l-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c2 .9 2 .6 2.4.5a2.5 2.5 0 0 0 1.6-1.1 2 2 0 0 0 .1-1.1c0-.1-.2-.2-.4-.3z"/></svg>WhatsApp</a>'+
        '<button class="cb-x" aria-label="Dismiss">&times;</button>'+
      '</span>';
    document.body.appendChild(cb);
    /* phones and tablets only (CSS hides it on PC). Shows after the banner is scrolled past,
       and hides while a demo button, the form or the footer is already on screen. */
    var busy=[].slice.call(document.querySelectorAll('.hero,.phero,.band,#demo,footer')), closed=false;
    function cbShow(){
      if(closed) return;
      var h=innerHeight, hide=busy.some(function(e){ var r=e.getBoundingClientRect(); return r.top<h-60 && r.bottom>70; });
      cb.classList.toggle('in',!hide); document.body.classList.toggle('cb-on',!hide);
    }
    addEventListener('scroll',cbShow,{passive:true}); addEventListener('resize',cbShow); cbShow();
    cb.querySelector('.cb-x').addEventListener('click',function(){
      closed=true; cb.classList.remove('in'); document.body.classList.remove('cb-on'); sessionStorage.setItem('cb-x','1');
      setTimeout(function(){ cb.remove(); },450);
    });
  }

  /* preview tabs */
  document.querySelectorAll('.preview').forEach(function(p){
    var btns=[].slice.call(p.querySelectorAll('.tabs button')), scr=[].slice.call(p.querySelectorAll('.screen'));
    btns.forEach(function(b,i){ b.addEventListener('click',function(){
      btns.forEach(function(x){x.classList.remove('on');}); scr.forEach(function(x){x.classList.remove('on');});
      b.classList.add('on'); if(scr[i])scr[i].classList.add('on'); }); });
  });

  if(reduce || !fine) return;

  /* 7. 3D tilt + glare */
  document.querySelectorAll('.card').forEach(function(c){
    var g=document.createElement('span'); g.className='glare'; c.appendChild(g);
    c.addEventListener('mousemove',function(e){
      var r=c.getBoundingClientRect(), px=(e.clientX-r.left)/r.width, py=(e.clientY-r.top)/r.height;
      c.style.transform='perspective(820px) rotateX('+((py-.5)*-7)+'deg) rotateY('+((px-.5)*9)+'deg) translateY(-5px)';
      c.style.setProperty('--mx',(px*100)+'%'); c.style.setProperty('--my',(py*100)+'%');
    });
    c.addEventListener('mouseleave',function(){ c.style.transform=''; });
  });

  /* 9. magnetic buttons */
  document.querySelectorAll('.btn.main').forEach(function(b){
    b.addEventListener('mousemove',function(e){
      var r=b.getBoundingClientRect();
      b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.25)+'px,'+((e.clientY-r.top-r.height/2)*.4)+'px)';
    });
    b.addEventListener('mouseleave',function(){ b.style.transform=''; });
  });
})();

/* ===== v3: 3D intro (12 second loop) =====
   Runs even with reduced motion on, by request; the pause button stops it. */
(function(){
  var el=document.getElementById('intro3d'); if(!el) return;
  var stage=el.querySelector('.i3-stage'), fit=el.querySelector('.i3-fit'), btn=el.querySelector('.i3-btn');
  /* [start ms, scene, laptop screen] */
  var T=[[0,1,1],[2600,2,1],[3450,2,2],[4300,2,3],[5150,2,4],[6000,3,4],[8100,4,4]], LEN=12000;
  var t=0, last=performance.now(), seen=true, paused=false;
  function show(){ for(var i=T.length-1;i>0&&T[i][0]>t;i--){} el.dataset.s=T[i][1]; el.dataset.app=T[i][2]; }
  setInterval(function(){
    var n=performance.now(), d=n-last; last=n;
    if(paused||!seen||document.hidden) return;
    t=(t+Math.min(d,400))%LEN; show();
  },100);
  btn.addEventListener('click',function(){
    paused=!paused; el.classList.toggle('paused',paused);
    btn.setAttribute('aria-label',paused?'Play intro':'Pause intro');
  });
  if('IntersectionObserver' in window) new IntersectionObserver(function(e){ seen=e[e.length-1].isIntersecting; }).observe(stage);
  function size(){ fit.style.setProperty('--k',Math.min(1,stage.clientWidth/620).toFixed(3)); }
  size(); addEventListener('resize',size);
  stage.addEventListener('pointermove',function(e){
    var b=stage.getBoundingClientRect();
    fit.style.setProperty('--my',(((e.clientX-b.left)/b.width-.5)*16).toFixed(1)+'deg');
    fit.style.setProperty('--mx',((.5-(e.clientY-b.top)/b.height)*10).toFixed(1)+'deg');
  });
  stage.addEventListener('pointerleave',function(){ fit.style.setProperty('--my','0deg'); fit.style.setProperty('--mx','0deg'); });
})();
