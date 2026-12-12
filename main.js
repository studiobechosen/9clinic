(function(){
var d=document,root=d.documentElement,rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var hero=d.querySelector('.hero'),pl=d.getElementById('pl');

/* split headings into masked words */
[].forEach.call(d.querySelectorAll('[data-split]'),function(el){
  var n=0;
  (function walk(node){
    [].slice.call(node.childNodes).forEach(function(c){
      if(c.nodeType===3){
        var f=d.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function(t){
          if(!t)return;
          if(/^\s+$/.test(t)){f.appendChild(d.createTextNode(' '));return}
          var w=d.createElement('span');w.className='wd';var i=d.createElement('span');i.textContent=t;i.style.setProperty('--w',n++);w.appendChild(i);f.appendChild(w);
        });
        c.parentNode.replaceChild(f,c);
      }else if(c.nodeType===1){walk(c)}
    });
  })(el);
  el.setAttribute('aria-label',el.textContent.replace(/\s+/g,' ').trim());
  [].forEach.call(el.querySelectorAll('.wd'),function(w){w.setAttribute('aria-hidden','true')});
});

function start(){
  hero&&hero.classList.add('go');
  var h1=hero&&hero.querySelector('[data-split]');if(h1)h1.classList.add('in');
}
/* preloader: logo rises + line fills, then the white screen slides up */
if(pl&&!rm){
  root.classList.add('pre');
  var done=false;
  var finish=function(){if(done)return;done=true;pl.classList.add('gone');root.classList.remove('pre')};
  var run=function(){
    requestAnimationFrame(function(){requestAnimationFrame(function(){pl.classList.add('in')})});
    setTimeout(function(){pl.classList.add('out');setTimeout(start,450)},2100);
    setTimeout(finish,3500);
  };
  if(d.fonts&&d.fonts.ready){Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,800)})]).then(run)}else run();
  setTimeout(function(){pl.classList.add('out');start();finish()},6000);
}else{if(pl)pl.classList.add('gone');start()}

/* reveals: one by one, staggered among siblings */
var els=[].slice.call(d.querySelectorAll('.rv,[data-split]:not(.hero [data-split])'));
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
els.forEach(function(el){
  var p=el.parentElement,sib=[].filter.call(p.children,function(c){return c.classList.contains('rv')});
  var i=sib.indexOf(el);
  if(i>0&&!el.classList.contains('pcard'))el.style.setProperty('--rd',Math.min(i,6)*0.09+'s');
  if(el.hasAttribute('data-split'))el.style.setProperty('--sd','.05s');
  io.observe(el);
});
/* zoom-in images are .zi inside .rv parents; mirror the parent state */
[].forEach.call(d.querySelectorAll('.zi'),function(z){
  if(z.classList.contains('rv'))return;
  var r=z.closest('.rv');if(!r)return;
  new MutationObserver(function(){z.classList.toggle('in',r.classList.contains('in'))}).observe(r,{attributes:true,attributeFilter:['class']});
});

/* smooth scroll */
var lenis=null;
function startLenis(){if(lenis||rm||!window.Lenis||matchMedia('(pointer:coarse)').matches)return;lenis=new Lenis({duration:1.15,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))}});function raf(t){lenis.raf(t);requestAnimationFrame(raf)}requestAnimationFrame(raf)}
if(window.Lenis)startLenis();else window.addEventListener('load',startLenis);

/* header + mobile bar (hidden until past hero, and again at the footer) */
var hd=d.getElementById('hd'),bar=d.querySelector('.mbar'),ft=d.querySelector('.ft');
function onScroll(){
  var y=window.scrollY;hd.classList.toggle('sm',y>60);
  if(bar){
    var show=y>window.innerHeight*.7;
    if(ft){var r=ft.getBoundingClientRect();if(r.top<window.innerHeight-bar.offsetHeight-380&&r.top<window.innerHeight*0.35)show=false}
    bar.classList.toggle('on',show);
  }
}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();

/* menu */
var menu=d.getElementById('menu'),mb=d.getElementById('mb'),mx=d.getElementById('mx');
function setMenu(o){menu.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);menu.setAttribute('aria-hidden',!o);if(lenis){o?lenis.stop():lenis.start()}root.style.overflow=o?'hidden':''}
mb.addEventListener('click',function(){setMenu(true)});
mx.addEventListener('click',function(){setMenu(false)});
menu.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
d.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
matchMedia('(min-width:1100px)').addEventListener('change',function(e){if(e.matches)setMenu(false)});

/* animated disclosure */
[].forEach.call(d.querySelectorAll('details.more,.acc details'),function(dt){
 var s=dt.querySelector('summary'),b=dt.querySelector('.ab')||s.nextElementSibling,busy=false;
 s.addEventListener('click',function(e){e.preventDefault();if(busy||rm||!b.animate){dt.open=!dt.open;return}busy=true;
  if(!dt.open){dt.open=true;var h=b.offsetHeight;b.animate([{height:'0px',opacity:0},{height:h+'px',opacity:1}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=function(){busy=false;lenis&&lenis.resize()}}
  else{var h2=b.offsetHeight;b.animate([{height:h2+'px',opacity:1},{height:'0px',opacity:0}],{duration:400,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=function(){dt.open=false;busy=false;lenis&&lenis.resize()}}
 });
});

/* smooth anchors */
[].forEach.call(d.querySelectorAll('a[href^="#"]'),function(a){a.addEventListener('click',function(e){var t=d.querySelector(a.getAttribute('href'));if(t&&lenis){e.preventDefault();lenis.scrollTo(t,{offset:-80})}})});
})();
