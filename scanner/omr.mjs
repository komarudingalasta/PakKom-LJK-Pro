const letters = [...'ABCD'];

export function readOMR(lum, centers, active, sensitivity) {
    function features(x,y) {
        let bg=[], core=[];
        for(let a=-13;a<=13;a++) for(let b=-13;b<=13;b++) {
            let r=a*a+b*b;
            if(r>=121&&r<=169) bg.push(lum(x+a,y+b));
            if(r<=49) core.push(lum(x+a,y+b));
        }
        bg.sort((a,b)=>a-b); let base=Math.max(1,bg[Math.floor(bg.length*.8)]);
        let d=core.map(v=>Math.max(0,1-v/base)).sort((a,b)=>a-b);
        // Off-axis texture: printed letters usually leave smooth white sectors.
        let sectors=Array(8).fill(0), counts=Array(8).fill(0), rough=0, samples=0;
        for(let a=-7;a<=7;a++)for(let b=-7;b<=7;b++)if(a*a+b*b<=49&&a*a+b*b>=9){
          let k=Math.floor((Math.atan2(b,a)+Math.PI)*4/Math.PI)%8;
          let v=lum(x+a,y+b)/base; sectors[k]+=Math.max(0,1-v);counts[k]++;
          if((a+1)*(a+1)+b*b<=49){rough+=Math.abs(v-lum(x+a+1,y+b)/base);samples++;}
        }
        let spread=sectors.map((v,k)=>v/Math.max(1,counts[k])).sort((a,b)=>a-b)[2];
        return {spread,rough:rough/Math.max(1,samples),mean:d.reduce((a,b)=>a+b,0)/d.length, coverage:d.filter(v=>v>.16).length/d.length, tail:d[Math.floor(d.length*.7)]};
    }
    const all=centers.map(row=>row.map(([x,y])=>features(x,y)));
    const ref=letters.map((_,j)=>{let f=all.map(r=>r[j]).sort((a,b)=>a.mean-b.mean);return f[Math.floor(f.length*.2)];});
    return all.slice(0,active).map(row=>{
        let scores=row.map((f,j)=>Math.max(0,f.mean-ref[j].mean)*.55+Math.max(0,f.coverage-ref[j].coverage)*.30+Math.max(0,f.tail-ref[j].tail)*.15);
        // Extra evidence is used for suggestions, never to force a weak answer.
        let evidence=row.map((f,j)=>scores[j]+.20*Math.max(0,f.spread-ref[j].spread)+.10*Math.max(0,f.rough-ref[j].rough));
        let order=scores.map((v,i)=>({v,i})).sort((a,b)=>b.v-a.v), top=order[0], second=order[1];
        let cut=Math.max(.075,sensitivity/100*.38), gap=top.v-second.v;
        let strong=top.v>=cut && gap>=.045;
        let double=second.v>=cut && second.v>=top.v*.65;
        let rescue=top.v>=Math.max(.045,cut*.62)&&gap>=.055&&row[top.i].coverage-ref[top.i].coverage>=.12;
        let value=double?'?':(strong||rescue)?letters[top.i]:'';
        let reason=double?'Jawaban ganda':!value?'Kosong / arsiran meragukan':(!strong||second.v>=cut*.75&&gap<.09)?'Arsiran meragukan':'';
        let ranked=evidence.map((v,i)=>({v,i})).sort((a,b)=>b.v-a.v);
        let suggestion=ranked[0].v>=.045&&ranked[0].v-ranked[1].v>=.025?letters[ranked[0].i]:'';
        const status=double?'multiple':!value?(top.v<.045?'blank':'uncertain'):reason?'uncertain':'single';
        const confidence=status==='blank'?Math.max(0,1-top.v/.045):
          Math.max(0,Math.min(1,Math.min(top.v/cut, double?second.v/cut:gap/.09)));
        return {value,scores,reason,suggestion,verified:!reason,status,confidence};
    });
}
