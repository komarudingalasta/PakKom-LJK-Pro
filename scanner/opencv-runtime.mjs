let pending;
export function loadOpenCV({url=new URL('../vendor/opencv.js',import.meta.url).href,timeout=30000}={}){
 if(pending)return pending;
 pending=new Promise((resolve,reject)=>{let timer,script,done=false;const finish=(err,cv)=>{if(done)return;done=true;clearTimeout(timer);if(err){script?.remove();reject(err)}else resolve(cv)};const ready=async()=>{try{const cv=await globalThis.cv;if(cv?.Mat&&cv?.findContours&&cv?.warpPerspective)finish(null,cv);else if(!done)setTimeout(ready,100)}catch(e){finish(e)}};timer=setTimeout(()=>finish(new Error('OpenCV initialization timeout')),timeout);if(globalThis.cv){ready();return}script=document.createElement('script');script.src=url;script.onload=ready;script.onerror=()=>finish(new Error('Local OpenCV asset unavailable'));document.head.append(script)}).catch(e=>{pending=null;throw e});return pending;
}
