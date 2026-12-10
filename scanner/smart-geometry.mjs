// Smart Personal OMR V3: fixed millimetre geometry, independent of legacy scanner.
export const VERSION=1;
export const templates=Object.freeze(Object.fromEntries([4,5].flatMap(options=>[false,true].map(hybrid=>{
 const id='PK-'+(hybrid?'HYBRID':'PG')+'-40-'+(options===4?'D':'E')+'-V1';
 return [id,{id,options,hybrid,width:210,height:hybrid?297:148.5,capacity:40,markers:[[8,63],[197,63],[197,132],[8,132]],markerSize:5,qr:{x:171,y:27,size:28},bubbles:Array.from({length:40},(_,i)=>Array.from({length:options},(_,c)=>({x:25+Math.floor(i/10)*45+c*5.8,y:77.5+i%10*5.7,r:1.95}))),essay:hybrid?{x1:10,x2:200,firstY:167,pitch:6.5,lines:19}:null}];
}))));
export function activeBubbles(id,n){const t=templates[id];if(!t||!Number.isInteger(n)||n<1||n>40)throw new Error('Template atau jumlah soal tidak valid');return t.bubbles.slice(0,n);}
export function grade(id,key,answers){const t=templates[id];activeBubbles(id,key.length);if(!key.every(k=>typeof k==='string'&&k.length===1&&'ABCDE'.slice(0,t.options).includes(k)))throw new Error('Kunci tidak valid');if(answers.length<key.length)throw new Error('Jawaban belum lengkap');let correct=0,wrong=0,blank=0;for(let i=0;i<key.length;i++){const a=answers[i];if(a===null||a==='')blank++;else if(a===key[i])correct++;else if(typeof a==='string'&&a.length===1&&'ABCDE'.slice(0,t.options).includes(a))wrong++;else throw new Error('Verifikasi jawaban '+(i+1));}return {correct,wrong,blank,score:100*correct/key.length};}
