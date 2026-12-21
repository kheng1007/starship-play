// Upper-bound route comparison using observed banked receipts from routes.py.
// Same wallet and enhancement RNG in both cases. Single-route repeats are optimistic.
const R=require('../orbital-lab-v70/rules.js')
const lines=require('fs').readFileSync(__dirname+'/routes.txt','utf8').trim().split('\n').slice(2)
const options=lines.map(line=>line.split(' ')).filter(r=>r[0]==='lance'&&r[1]==='20'&&r[3]==='1'&&r[11]==='EXTRACTED').map(r=>({boss:r[2],gold:+r[8],cores:+r[9],cycle:+r[10]+8}))
console.log('Lv20 VEGA with normal spawns, 8s turnaround. Deterministic route sample + 10k stochastic AEGIS backfills L10/10/6/6 → all L20. Minutes median / P95.')
for(const o of options){
 let seed=123
 const roll=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const trials=Array.from({length:10000},()=>{
  let g=0,c=0,sec=0
  for(const [track,lv] of [10,10,6,6].entries()){
   for(let l=lv;l<20;l++){
    for(let m=0;;m++){
     const q=R.quote(0,track===0,l,m)
     while(g<q.gold||c<q.cores){sec+=o.cycle;g+=o.gold;c+=o.cores}
     g-=q.gold;c-=q.cores;sec+=2.4
     if(roll()*100<q.normal)break
    }
   }
  }
  return sec/60
 }).sort((a,b)=>a-b)
 console.log(o.boss,Math.round(o.gold*60/o.cycle),'gold/min',+(o.cores*60/o.cycle).toFixed(2),'core/min',trials[4999].toFixed(1),'/',trials[9499].toFixed(1))
}
