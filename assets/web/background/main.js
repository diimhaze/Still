import {$ as effectScope,q as watch} from './vendor/B1_SKZdg.js';
import {mountBackground,backgroundState,grainDefaults,heroDefaults} from './vendor/CR8Qz-fc.js';
import {t as palettes} from './vendor/CUufEOvh.js';
import {settings} from './settings.js';
Object.assign(grainDefaults,settings.grain);
Object.assign(heroDefaults,settings.hero);
palettes.themeblue=settings.palette;
globalThis.backgroundSettings=settings;
const status=document.querySelector('#background-status');
const canvas=document.querySelector('#background');
const scope=effectScope();
let resolveBackgroundReady;
export const backgroundReady=new Promise(resolve=>{resolveBackgroundReady=resolve;});
function showError(error){console.error('Still background renderer unavailable',error);document.body.classList.add('background-fallback');if(status){status.hidden=false;status.textContent='The animated background could not load.';}resolveBackgroundReady();}
window.addEventListener('backgrounderror',event=>showError(event.detail));
try{scope.run(()=>{if(!canvas)throw new Error('Background canvas not found');mountBackground(canvas,{preset:'home'});const state=backgroundState();watch(state.ready,ready=>{if(ready){if(status)status.hidden=true;resolveBackgroundReady();}},{immediate:true});});}catch(error){showError(error);}
window.addEventListener('pagehide',()=>scope.stop(),{once:true});
