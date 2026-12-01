import assert from 'node:assert/strict';
import * as L from '../src/logic.js';
export const start=(station=0,practice=true,seed=42)=>L.applyAction(L.setup(['p']),'p',{type:'start',practice,single:true,station,seed});
export function tick(s,ms){while(ms>0&&s.mode==='active'){const dt=Math.min(100,ms);s=L.applyAction(s,'p',{type:'tick',dt});ms-=dt;}return s;}
export function act(s,a){const move={...a,mission:s.mission};assert(L.validateAction(s,'p',move).ok,JSON.stringify(move));return L.applyAction(s,'p',move);}
const rot=m=>((m<<1)&15)|(m>>3);
export function pathTo(s,goal){
 const q=[[s.work.pos,[]]],seen=new Set();
 while(q.length){const [k,path]=q.shift();if(k===goal)return path;if(seen.has(k))continue;seen.add(k);
 const r=Math.floor(k/5),c=k%5;
 for(const [d,n,ok]of[[0,k-5,r>0],[1,k+1,c<4],[2,k+5,r<4],[3,k-1,c>0]])if(ok&&!s.task.walls.includes(n))q.push([n,[...path,d]]);
 }throw Error('Unreachable warehouse goal');
}
export function solve(s){
 const g=s.station;
 if(g===0)while(s.mode==='active'){const source=s.done.includes(0)?s.done.includes(1)?2:1:0;s=act(s,{type:'match',source,slot:s.task.order[source]});}
 if(g===1){s=tick(s,s.task.sequence.length*s.task.beat+501);for(const pad of s.task.sequence)s=act(s,{type:'signal',pad});}
 if(g===2)for(let i=0;i<3;i++){const at=Math.ceil((s.age+300)/s.task.speed)*s.task.speed+s.task.speed*s.task.target/2;s=tick(s,at-s.age);s=act(s,{type:'fit'});}
 if(g===3)while(s.mode==='active')s=act(s,{type:'sort',dock:s.task.docks.indexOf(s.task.cargo[s.progress])});
 if(g===4)for(let i=0;i<3;i++){s=act(s,{type:'pour',hold:true});s=tick(s,s.task.targets[s.progress]/.04);s=act(s,{type:'pour',hold:false});}
 if(g===5)for(let i=0;i<3;i++)s=act(s,{type:'cell',cell:s.task.cells.indexOf(s.task.find)});
 if(g===6)for(let slot=3;slot<6;slot++){s=act(s,{type:'weight',weight:s.task.weights[slot-3]});s=act(s,{type:'rotor',slot});}
 if(g===7)for(let cell=0;cell<9&&s.mode==='active';cell++){let guard=0;while(s.work.pipes[cell]!==s.task.solution[cell]&&s.mode==='active'){assert(guard++<4);s=act(s,{type:'pipe',cell});}}
 if(g===8)for(const cell of s.task.scramble){if(s.mode==='active')s=act(s,{type:'switch',cell});}
 if(g===9){let guard=0;while(s.mode==='active'){assert(guard++<180);s=tick(s,100);if(s.mode==='active'&&s.work.pressure>54)s=act(s,{type:'pressure',dir:-1});}}
 if(g===10)for(let i=0;i<3;i++){s=act(s,{type:'measure',value:s.task.measures[s.progress]});s=act(s,{type:'calibrate'});}
 if(g===11)for(const goal of [...s.task.pickups,24])for(const dir of pathTo(s,goal))s=act(s,{type:'move',dir});
 if(g===12)while(s.mode==='active')s=act(s,{type:'inspect',reject:s.task.parts[s.progress]>0});
 if(g===13)for(let i=0;i<6;i++){s=tick(s,s.task.times[i]-s.age);s=act(s,{type:'rhythm',lane:s.task.notes[i]});}
 if(g===14){for(let i=0;i<3;i++)for(let j=0;j<s.task.recipe[i];j++)s=act(s,{type:'dose',reagent:i,dir:1});s=act(s,{type:'mix'});}
 return s;
}
for(let seed=0;seed<20;seed++)for(let g=0;g<15;g++){
 const initial=start(g,false,seed),copy=JSON.stringify(initial),s=solve(initial);
 assert.equal(s.mode,'clear','game '+g+' seed '+seed);assert.equal(s.failed,false);assert.equal(s.lives,3);assert.equal(s.score,120);assert.equal(s.stats[g],1);assert.equal(JSON.stringify(initial),copy);assert(s.elapsed<s.task.limit);
 assert.equal(L.applyAction(s,'p',{type:'next'}).mode,'over');
}
let s=start(0,false);
for(let i=0;i<3;i++)s=act(s,{type:'match',source:0,slot:(s.task.order[0]+1)%3});
assert.equal(s.mode,'over');assert.equal(s.lives,0);assert.equal(s.remaining,81000);
s=tick(start(0,false),9500);assert.equal(s.event,'timeout');assert.equal(s.lives,2);
s=act(start(4),{type:'pour',hold:true});s=tick(s,500);s=L.applyAction(s,'p',{type:'pause'});
assert.equal(s.work.holding,false);assert.equal(L.validateAction(s,'p',{type:'tick',dt:100}).ok,false);
s=L.applyAction(s,'p',{type:'resume'});assert.equal(s.mode,'active');
s=tick(start(13,false),2200);assert.equal(s.progress,0);assert.equal(s.lives,2);assert(s.age<500);
s=start(11);const at=s.work.pos;s=act(s,{type:'move',dir:0});assert.equal(s.work.pos,at);assert.equal(s.event,'blocked');
for(let i=0;i<15;i++){s=start(i);assert.equal(L.validateAction(s,'x',{type:'tick',dt:1}).ok,false);assert.equal(L.validateAction(s,'p',{type:'tick',dt:Infinity}).ok,false);assert.equal(L.validateAction(s,'p',{type:'signal',pad:999,mission:0}).ok,false);}
s=start(0);assert.equal(L.validateAction(s,'p',null).ok,false);
assert.equal(L.validateAction(L.setup(['p']),'p',{type:'start',practice:false,station:25}).ok,false);
s=L.applyAction(L.setup(['p']),'p',{type:'start',practice:false,single:false,station:0,seed:935});
assert.equal(new Set(s.deck).size,25);assert.equal(s.stats.length,25);
const seen=[];for(let i=0;i<25;i++){seen.push(s.station);s=L.applyAction({...s,mode:'clear'},'p',{type:'next'});}
assert.equal(new Set(seen).size,25);
s=start(14);assert.equal(L.validateAction(s,'p',{type:'dose',reagent:0,dir:-1,mission:0}).ok,false);
console.log('PASS: 300 complete normal-mode games across 20 seeds; all 15 solvable within deadlines; immutability, three strikes, pressure, rhythm reset, pause/release, bounds, warehouse reachability and 25-game shuffle.');
