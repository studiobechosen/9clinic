(function(){
var d=document,root=d.documentElement,rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var hero=d.querySelector('.hero'),pl=d.getElementById('pl');
function start(){hero&&hero.classList.add('go');var v=d.querySelector('.hero-bg video');if(v&&v.paused){var p=v.play();p&&p.catch&&p.catch(function(){})}}
/* preloader: logo in -> logo lifts, panels split -> hero reveals */
if(pl&&!rm){
  root.classList.add('pre');
  var done=false;
  var run=function(){
    requestAnimationFrame(function(){requestAnimationFrame(function(){pl.classList.add('in')})});
    setTimeout(function(){pl.classList.add('out');setTimeout(start,380)},1900);
    setTimeout(finish,3400);
  };
  var finish=function(){if(done)return;done=true;pl.classList.add('gone');root.classList.remove('pre')};
  if(d.fonts&&d.fonts.ready){Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,900)})]).then(run)}else run();
  setTimeout(function(){pl.classList.add('out');start();finish()},6000);
}else{if(pl)pl.classList.add('gone');start()}

/* reveals */
var els=[].slice.call(d.querySelectorAll('.rv,.imgrv'));
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.06});
els.forEach(function(el){var p=el.parentElement,sib=[].filter.call(p.children,function(c){return c.classList.contains('rv')||c.classList.contains('imgrv')});var i=sib.indexOf(el);if(i>0)el.style.setProperty('--rd',Math.min(i,6)*0.1+'s');io.observe(el)});

/* smooth scroll */
var lenis=null;
function startLenis(){if(rm||!window.Lenis||matchMedia('(pointer:coarse)').matches)return;lenis=new Lenis({duration:1.2,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))}});function raf(t){lenis.raf(t);requestAnimationFrame(raf)}requestAnimationFrame(raf)}
if(window.Lenis)startLenis();else window.addEventListener('load',startLenis);

/* header + mobile bar */
var hd=d.getElementById('hd'),bar=d.querySelector('.mbar');
function onScroll(){var y=window.scrollY;hd.classList.toggle('sm',y>60);if(bar)bar.classList.toggle('on',y>window.innerHeight*.7)}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();

/* menu */
var menu=d.getElementById('menu'),mb=d.getElementById('mb'),mx=d.getElementById('mx');
function setMenu(o){menu.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);menu.setAttribute('aria-hidden',!o);if(lenis){o?lenis.stop():lenis.start()}root.style.overflow=o?'hidden':''}
mb.addEventListener('click',function(){setMenu(true)});
mx.addEventListener('click',function(){setMenu(false)});
menu.querySelector('.menu-bd').addEventListener('click',function(){setMenu(false)});
menu.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
d.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
matchMedia('(min-width:1100px)').addEventListener('change',function(e){if(e.matches)setMenu(false)});

/* journey: sticky image swap */
var ji=[].slice.call(d.querySelectorAll('.jimgs img')),jl=[].slice.call(d.querySelectorAll('.jl-list li'));
if(ji.length&&jl.length){
  var jo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var i=jl.indexOf(e.target);ji.forEach(function(im,k){im.classList.toggle('on',k===i)});jl.forEach(function(l,k){l.classList.toggle('act',k===i)})}})},{rootMargin:'-40% 0px -40% 0px'});
  jl.forEach(function(l){jo.observe(l)});
  ji[0].classList.add('on');jl[0].classList.add('act');
}

/* hero parallax */
var hb=d.querySelector('.hero-bg');
if(hb&&!rm){var tick=false;window.addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){var y=window.scrollY;if(y<window.innerHeight*1.2)hb.style.marginTop=(y*.18)+'px';tick=false})},{passive:true})}

/* animated disclosure */
[].forEach.call(d.querySelectorAll('details.more,.acc details'),function(dt){
 var s=dt.querySelector('summary'),b=dt.querySelector('.ab')||s.nextElementSibling,busy=false;
 s.addEventListener('click',function(e){e.preventDefault();if(busy||rm||!b.animate){dt.open=!dt.open;return}busy=true;
  if(!dt.open){dt.open=true;var h=b.offsetHeight;b.animate([{height:'0px',opacity:0},{height:h+'px',opacity:1}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=function(){busy=false;lenis&&lenis.resize()}}
  else{var h2=b.offsetHeight;b.animate([{height:h2+'px',opacity:1},{height:'0px',opacity:0}],{duration:400,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=function(){dt.open=false;busy=false;lenis&&lenis.resize()}}
 });
});

/* smooth anchor */
[].forEach.call(d.querySelectorAll('a[href^="#"]'),function(a){a.addEventListener('click',function(e){var t=d.querySelector(a.getAttribute('href'));if(t&&lenis){e.preventDefault();lenis.scrollTo(t,{offset:-80})}})});
})();
