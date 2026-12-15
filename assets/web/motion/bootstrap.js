const wrapper=document.querySelector('.page-wrapper');
const content=wrapper?.querySelector('.page-container');
const counter=wrapper?.querySelector('.loader-wrapper');
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
let loader;
let motionCleanup;
let startupFinished=false;
let startupTimeout;

function finishLoading(error) {
  if(startupFinished) return;
  startupFinished=true;
  clearTimeout(startupTimeout);
  if(error) console.error('Still motion setup failed',error);
  if(wrapper) wrapper.dataset.loader='done';
  if(content) content.inert=false;
  counter?.remove();
  document.documentElement.classList.remove('loader-active');
  document.body.classList.add('background-fallback');
  window.dispatchEvent(new Event('still:loader-done'));
}

function mountPageAnimations() {
  if(motionPreference.matches||motionCleanup||!window.PropagandeMotion||!content) return;
  motionCleanup=window.PropagandeMotion.mount(content);
}

function updateMotionPreference(event) {
  if(event.matches) {
    motionCleanup?.();
    motionCleanup=null;
    if(wrapper?.dataset.loader!=='done') loader?.skip();
  } else if(wrapper?.dataset.loader==='done') mountPageAnimations();
}

function loadClassicScript(src) {
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    const timeout=setTimeout(()=>{
      script.remove();
      reject(new Error(`Timed out loading ${src}`));
    },8000);
    script.src=src;
    script.onload=()=>{clearTimeout(timeout);resolve();};
    script.onerror=()=>{clearTimeout(timeout);reject(new Error(`Unable to load ${src}`));};
    document.head.append(script);
  });
}

function revealBackground() {
  const canvas=document.querySelector('#background');
  if(!canvas||motionPreference.matches) return Promise.resolve();
  return new Promise(resolve=>{
    const onTransition=event=>{if(event.propertyName==='opacity')finish();};
    const finish=()=>{clearTimeout(timeout);canvas.removeEventListener('transitionend',onTransition);resolve();};
    const timeout=setTimeout(finish,1000);
    canvas.addEventListener('transitionend',onTransition);
  });
}

async function start() {
  if(!wrapper||!content||!counter) throw new Error('Missing page loader elements');
  if(motionPreference.matches) return finishLoading();
  startupTimeout=setTimeout(()=>finishLoading(new Error('Motion setup timed out')),12000);

  const backgroundReady=import('../background/main.js')
    .then(({backgroundReady})=>backgroundReady)
    .catch(error=>{document.body.classList.add('background-fallback');console.error('Still background renderer unavailable',error);});
  const {t:gsap}=await import('../background/vendor/CvDoa17S.js');
  if(startupFinished) return;
  window.gsap=gsap;
  try {
    await loadClassicScript(new URL('./vendor/scroll-trigger.js',import.meta.url).href);
    await loadClassicScript(new URL('./vendor/split-text.js',import.meta.url).href);
    await loadClassicScript(new URL('./animations.js',import.meta.url).href);
  } catch(error) {
    console.error('Still text animations unavailable',error);
  }
  if(startupFinished) return;
  const {mountLoader}=await import('./loader.js');
  if(startupFinished) return;
  window.addEventListener('still:loader-done',()=>{
    startupFinished=true;
    clearTimeout(startupTimeout);
    mountPageAnimations();
  },{once:true});
  if(motionPreference.addEventListener) motionPreference.addEventListener('change',updateMotionPreference);
  else motionPreference.addListener?.(updateMotionPreference);
  loader=mountLoader({wrapper,gpu:backgroundReady,font:document.fonts?.ready??Promise.resolve(),revealBackground});
  clearTimeout(startupTimeout);
  window.addEventListener('pagehide',()=>motionCleanup?.(),{once:true});
}

start().catch(finishLoading);
