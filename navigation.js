document.querySelectorAll('.header details').forEach(panel=>{
const toggle=panel.querySelector('summary');
document.addEventListener('click',e=>{if(!panel.contains(e.target)||e.target.closest('a'))panel.open=false});
document.addEventListener('keydown',e=>{if(panel.open&&e.key==='Escape'){panel.open=false;toggle.focus()}},true);
panel.addEventListener('focusout',e=>{if(e.relatedTarget&&!panel.contains(e.relatedTarget))panel.open=false});
window.addEventListener('resize',()=>{if(!panel.offsetWidth)panel.open=false});
});
/* Progressive enhancement. All links and disclosures work without GSAP. */
(() => {
  const root = document.documentElement;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const script = document.createElement('script');
  script.src = new URL('gsap.min.js', document.currentScript.src).href;
  let context, loading = false;
  const enabled = () => root.dataset.motion !== 'off' && !media.matches;
  function sync() {
    if (!enabled()) {
      context?.revert();
      context = null;
      return;
    }
    if (!window.gsap) {
      if (!loading) {
        loading = true;
        script.onload = sync;
        document.head.append(script);
      }
      return;
    }
    if (context) return;
    context = gsap.context(ctx => {
      const cleanup = [];
      const watch = (el, event, fn) => {
        el.addEventListener(event, fn);
        cleanup.push(() => el.removeEventListener(event, fn));
      };
      const mark = document.querySelector('.brand svg path');
      if (mark && scrollY < 24 && performance.now() < 3000) {
        const length = mark.getTotalLength();
        gsap.fromTo(mark, {strokeDasharray:length, strokeDashoffset:length},
          {strokeDashoffset:0, duration:1.05, ease:'power2.out',clearProps:'strokeDasharray,strokeDashoffset'});
      }
      // Only animate below the fold. Keep native text wrapping and heading semantics.
      const reveal = new IntersectionObserver(ctx.add(null, entries => {
        for (const {target,isIntersecting} of entries) {
          if (!isIntersecting) continue;
          reveal.unobserve(target);
          const nodes = target.querySelectorAll('.pricing-title-line');
          gsap.from(nodes.length ? nodes : target, {
            y:12,opacity:.48,duration:.55,stagger:.075,ease:'power2.out',clearProps:'transform,opacity'
          });
        }
      }), {threshold:.18});
      document.querySelectorAll('#formats-title,#first-title,#pricing-title,#booking-contact-title,#booking-faq-title,#gallery-title').forEach(el=>reveal.observe(el));
      document.querySelectorAll('[data-format-details]').forEach(panel => {
        const body = panel.querySelector('.format-detail');
        let tween;
        watch(panel,'toggle',ctx.add(null, () => {
          tween?.revert();
          if (!panel.open) return;
          tween = gsap.fromTo(body,{height:0,overflow:'hidden',opacity:.25},
            {height:'auto',opacity:1,duration:.36,ease:'power2.out',clearProps:'height,overflow,opacity'});
        }));
      });
      const wide = matchMedia('(hover:hover) and (pointer:fine)');
      document.querySelectorAll('.hero-buttons .primary, .pricing-copy .primary').forEach(el=>{
        const move = ctx.add(null, e => {
          if (!wide.matches) return;
          const box = el.getBoundingClientRect();
          gsap.to(el,{x:e.type==='pointerleave'?0:4*((e.clientX-box.left)/box.width-.5),duration:.26,overwrite:true,ease:'power2.out'});
        });
        watch(el,'pointermove',move);
        watch(el,'pointerleave',move);
      });
      return () => { reveal.disconnect(); cleanup.forEach(fn=>fn()); };
    });
  }
  document.addEventListener('editorial-motion',sync);
  media.addEventListener('change',sync);
  sync();
})();
