// Standalone browser adapters for the captured Nuxt runtime.
import {ct as ref,dt as shallowRef,it as onDispose,$ as effectScope} from './vendor/B1_SKZdg.js';
import {t as shared} from './vendor/BH-fG-D7.js';
const callbacks=new Set(); let start=performance.now(), previous=start, frameId=0;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function frame(now){frameId=0;const data={et:(now-start)/1000,dt:Math.min((now-previous)/1000,.1)}; previous=now; for(const item of [...callbacks].sort((a,b)=>a.priority-b.priority)){try{item.fn(data)}catch(error){console.error(error);callbacks.delete(item);window.dispatchEvent(new CustomEvent('backgrounderror',{detail:error}));}} if(!document.hidden&&!reducedMotion.matches)frameId=requestAnimationFrame(frame);}
function startFrames(){if(!frameId&&!document.hidden&&!reducedMotion.matches)frameId=requestAnimationFrame(frame);}
function stopFrames(){if(frameId)cancelAnimationFrame(frameId);frameId=0;}
document.addEventListener('visibilitychange',()=>document.hidden?stopFrames():startFrames());
const updateMotion=()=>reducedMotion.matches?stopFrames():startFrames();
if(reducedMotion.addEventListener)reducedMotion.addEventListener('change',updateMotion);else reducedMotion.addListener?.(updateMotion);
startFrames();
export function a(fn,priority=0,immediate=false){const item={fn,priority};callbacks.add(item);onDispose(()=>callbacks.delete(item));if(immediate)fn({et:0,dt:0});}
export function d(fn,priority=-2,immediate=true){return a(fn,priority,immediate);}
export function f(fn){const value=shallowRef(null);value.value=fn();return value;}
export const r={scope:'scope',instance:'instance',watcher:'watcher'};
export const i=shared;
const mouse=shallowRef({x:-1000,y:-1000});let lastMoved=-Infinity;
function update(event){mouse.value={x:event.clientX,y:event.clientY};lastMoved=performance.now();}
window.addEventListener('mousemove',update,{passive:true});
window.addEventListener('touchmove',event=>{if(event.touches[0]){const t=event.touches[0];window.dispatchEvent(new MouseEvent('mousemove',{clientX:t.clientX,clientY:t.clientY}));}},{passive:true});
export const n=()=>({mouse,hasMovedWithin:ms=>performance.now()-lastMoved<ms});
export const l=()=>ref(matchMedia('(pointer: fine)').matches);
export const u=()=>ref(false);
const scrollListeners=new Set();
const scroll={animatedScroll:window.scrollY,velocity:0,on(type,fn){if(type==='scroll')scrollListeners.add(fn);return ()=>scrollListeners.delete(fn);},off(type,fn){scrollListeners.delete(fn);}};
let oldY=window.scrollY;
callbacks.add({priority:-10,fn(){const y=window.scrollY;const delta=y-oldY;if(delta!==0||scroll.velocity!==0){scroll.animatedScroll=y;scroll.velocity=delta;for(const fn of scrollListeners)fn(scroll);oldY=y;}}});
export const t=()=>scroll;
export const x=(load)=>load();
