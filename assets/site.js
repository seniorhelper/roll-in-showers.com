document.addEventListener('DOMContentLoaded',()=>{
const m=document.querySelector('.menu'),n=document.querySelector('#primary-nav');
if(m&&n)m.addEventListener('click',()=>{const o=n.classList.toggle('open');m.setAttribute('aria-expanded',String(o))});
const rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const io=(!rm&&'IntersectionObserver'in window)?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8%'}):null;
document.querySelectorAll('.product-card,.answer-card,.related-grid a').forEach(el=>{el.classList.add('reveal');if(io)io.observe(el);else el.classList.add('visible')});
/* Quote form handling lives in /assets/lead-send.js */
});
