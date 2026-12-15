/* Adapted from the captured DR1I8ST8.js, CuDKrvwE.js, Yh2wbHos.js and DsRuraOQ.js.
   Original tween values retained. Standalone DOM lifecycle replaces Nuxt hooks. */
(function () {
  const {gsap, ScrollTrigger, SplitText} = window;
  const ease = 'expo.out';
  function split(el, options) {
    return SplitText.create(el, {...options, tag:'span', deepSlice:false,
      linesClass:'split-line', wordsClass:'split-word', charsClass:'split-char'});
  }
  // Original project title kerning compensation.
  function kern(chars) {
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx || !chars.length) return;
    const style = getComputedStyle(chars[0]);
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.fontKerning = 'normal';
    const normalize = s => style.textTransform==='uppercase'?s.toUpperCase():style.textTransform==='lowercase'?s.toLowerCase():s;
    const cache = new Map(), measure = s => {if (!cache.has(s)) cache.set(s,ctx.measureText(s).width);return cache.get(s);};
    const set = new Set(chars);
    for(const char of chars){const next=char.nextSibling;if(!set.has(next))continue;
      const a=normalize(char.textContent),b=normalize(next.textContent),delta=measure(a+b)-measure(a)-measure(b);
      if(Math.abs(delta)>.01)char.style.marginRight=`${delta}px`;
    }
  }
  const title = el => split(el,{type:'lines, chars',mask:'lines',autoSplit:true,onSplit(s){
    kern(s.chars);
    return gsap.fromTo(s.chars,{yPercent:100},{yPercent:0,duration:1.2,ease,stagger:.06,scrollTrigger:{trigger:el,start:'top 80%'}});
  }});
  const paragraph = (el,options={}) => {
    const {duration=1.4,linesStagger,wordsStagger=.014,delay=0,direction=-1}=options;
    return split(el,{type:'lines',mask:'lines',autoSplit:true,onSplit(s){
      const tl=gsap.timeline({scrollTrigger:{trigger:el,start:'top 97%'},delay:.2+delay});
      tl.set(el,{autoAlpha:1});
      if(linesStagger)s.lines.forEach((line,i)=>tl.fromTo(line,{yPercent:-100*direction},{yPercent:0,duration,ease,stagger:wordsStagger},linesStagger*i));
      else tl.fromTo(s.lines.flat(),{yPercent:-100*direction},{yPercent:0,duration:1.6,ease,stagger:wordsStagger});
      return tl;
    }});
  };
  function services(el){
    return split(el,{type:'lines, chars',mask:'lines',autoSplit:true,onSplit(s){
      // The original uses separate scroll triggers per line; a GSAP context owns them on re-split.
      const ctx=gsap.context(()=>s.lines.forEach(line=>gsap.fromTo(line.querySelectorAll('.split-char'),{yPercent:100,rotationX:-30},{yPercent:0,rotationX:0,duration:1.2,stagger:{amount:.3,from:'random'},ease,scrollTrigger:{trigger:line,start:'top 80%'}})),el);
      // SplitText expects an animation (not a context); clean up via onRevert below.
      el.__serviceContext=ctx;
    },onRevert(){el.__serviceContext?.revert();}});
  }
  function thumbnails(section,group){
    const items=Array.from(group.querySelectorAll('[data-thumb]'));
    gsap.fromTo(group,{yPercent:200},{yPercent:-200,ease:'none',scrollTrigger:{trigger:section,start:'top bottom',end:'bottom top',scrub:0}});
    return gsap.fromTo(items,{xPercent:(i,t,n)=>Math.sign(i-(n.length-1)/2)*200,yPercent:(i,t,n)=>Math.sign(i-(n.length-1)/2)*-20,opacity:0,scale:.6},{xPercent:0,yPercent:0,scale:1,opacity:1,duration:.8,ease,stagger:(i,t,n)=>{const r=(n.length-1)/2,d=Math.abs(i-r);return n.filter((_,j)=>Math.abs(j-r)<d||Math.abs(j-r)===d&&j<i).length*.045;},scrollTrigger:{trigger:section,start:'top 35%'}});
  }
  function mobileThumbnails(group){
    const tl=gsap.timeline({defaults:{duration:1,ease},scrollTrigger:{trigger:group,start:'top 90%'}});
    tl.fromTo(group,{xPercent:100},{xPercent:0});
    tl.fromTo(Array.from(group.querySelectorAll('[data-thumb]')).slice(1),{xPercent:20},{xPercent:0,stagger:.3},0);
    return tl;
  }
  const cover = (section,el)=>gsap.fromTo(el,{yPercent:-20},{yPercent:20,ease:'none',scrollTrigger:{trigger:section,start:'top bottom',end:'bottom top',scrub:true}});
  function hero(el){
    const tl=gsap.timeline({defaults:{ease,duration:1.2},delay:.2});
    tl.fromTo(el.querySelectorAll('[data-hero-mark]'),{autoAlpha:0,yPercent:30,scale:.6},{autoAlpha:1,yPercent:0,scale:1},0);
    tl.fromTo(el.querySelectorAll('[data-hero-indicator]'),{autoAlpha:0,yPercent:60},{autoAlpha:1,yPercent:0},.5);
    return tl;
  }
  function mount(root=document){
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return ()=>{};
    const splits=[];
    const ctx=gsap.context(()=>{
      root.querySelectorAll('[data-reveal="title"]').forEach(el=>splits.push(title(el)));
      root.querySelectorAll('[data-reveal="paragraph"]').forEach(el=>splits.push(paragraph(el,el.hasAttribute('data-hero-copy')?{duration:1.1,linesStagger:.07}:{})));
      root.querySelectorAll('[data-reveal="services"]').forEach(el=>splits.push(services(el)));
      root.querySelectorAll('[data-hero]').forEach(hero);
      root.querySelectorAll('[data-case]').forEach(section=>{const el=section.querySelector('[data-cover]');if(el)cover(section,el);});
    },root===document?document.body:root);
    const mm=gsap.matchMedia();
    mm.add({desktop:'(min-width: 1024px)',mobile:'(max-width: 1023px)'},({conditions})=>{
      root.querySelectorAll('[data-case]').forEach(section=>{const group=section.querySelector('[data-thumbnails]');if(group)(conditions.desktop?thumbnails(section,group):mobileThumbnails(group));});
    });
    ScrollTrigger.refresh();
    return ()=>{mm.revert();splits.forEach(s=>s.revert());ctx.revert();};
  }
  window.PropagandeMotion={mount,title,paragraph,services,thumbnails,mobileThumbnails,cover,hero};
})();
