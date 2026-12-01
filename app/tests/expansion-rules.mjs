import assert from 'node:assert/strict';
import * as L from '../src/logic.js';
import {start,tick,act} from './crew-rules.mjs';
export function routeSolution(edges,from=0,used=[]){if(used.length===edges.length)return [];for(let i=0;i<edges.length;i++){if(used.includes(i))continue;const [a,b]=edges[i];if(a!==from&&b!==from)continue;const next=a===from?b:a,tail=routeSolution(edges,next,[...used,i]);if(tail)return [next,...tail];}return null;}
export function networkSolution(t){
 for(let mask=0;mask<128;mask++){const ids=Array.from({length:7},(_,i)=>i).filter(i=>mask&(1<<i));const seen=new Set([0]);for(let j=0;j<6;j++)for(const i of ids){const [a,b]=t.edges[i];if(seen.has(a))seen.add(b);if(seen.has(b))seen.add(a);}if(seen.size===6&&ids.reduce((sum,i)=>sum+t.weights[i],0)<=t.budget)return ids;}throw Error('No network solution');
}
export function solveNew(s){
 const g=s.station;
 if(g===15)for(let v=0;v<6;v++){const pair=s.task.cards.map((c,i)=>c===v?i:-1).filter(i=>i>=0);for(const cell of pair)s=act(s,{type:'pair',cell});}
 if(g===16){for(const [cell,target]of [[2,1],[10,0],[8,1],[4,0],[7,1]])if(s.work.mirrors[cell]!==target)s=act(s,{type:'mirror',cell});assert.equal(s.work.beam.ok,true);s=act(s,{type:'laserCheck'});}
 if(g===17)for(const cell of [1,4,6,8,10,13])s=act(s,{type:'pack',cell});
 if(g===18){for(let slot=0;slot<3;slot++)for(let j=0;j<s.task.code[slot];j++)s=act(s,{type:'dial',slot});s=act(s,{type:'codeCheck'});}
 if(g===19)for(let i=0;i<3;i++){const q=s.task.series[s.progress];s=act(s,{type:'series',choice:q.options.indexOf(q.answer)});}
 if(g===20)for(const node of routeSolution(s.task.edges))s=act(s,{type:'route',node});
 if(g===21){for(const command of [0,0,0,2,0,0,0])s=act(s,{type:'command',command});s=act(s,{type:'programRun'});s=tick(s,3500);}
 if(g===22){for(let knob=0;knob<3;knob++)while(s.work.wave[knob]!==s.task.wave[knob])s=act(s,{type:'wave',knob,dir:Math.sign(s.task.wave[knob]-s.work.wave[knob])});s=act(s,{type:'waveCheck'});}
 if(g===23)for(let i=0;i<8;i++){s=act(s,{type:'catchLane',lane:i%3===2?(s.task.lanes[i]+1)%3:s.task.lanes[i]});s=tick(s,(i+1)*s.task.dropBeat-s.age+1);}
 if(g===24){for(const edge of networkSolution(s.task))s=act(s,{type:'link',edge});s=act(s,{type:'networkCheck'});}
 return s;
}
for(let seed=0;seed<50;seed++)for(let game=15;game<25;game++){
 const s=start(game,false,seed*1987341),before=JSON.stringify(s),done=solveNew(s);
 assert.equal(done.mode,'clear','game '+game);assert.equal(done.failed,false);assert.equal(done.stats[game],1);assert.equal(done.lives,3);assert.equal(done.score,120);assert.equal(JSON.stringify(s),before);assert(done.elapsed<done.task.limit);assert.equal(L.applyAction(done,'p',{type:'next'}).mode,'over');
}
let s=start(15);s=act(s,{type:'pair',cell:0});const mismatch=s.task.cards.findIndex(v=>v!==s.task.cards[0]);s=act(s,{type:'pair',cell:mismatch});assert.equal(L.validateAction(s,'p',{type:'pair',cell:3,mission:0}).ok,false);s=tick(s,800);assert.deepEqual(s.work.open,[]);assert.equal(s.progress,0);
s=start(17);s=act(s,{type:'pack',cell:0});assert.equal(s.event,'blocked');assert.equal(s.work.packs.length,0);s=act(s,{type:'pack',cell:1});s=act(s,{type:'packUndo'});assert.equal(s.work.packs.length,0);
s=start(20);s=act(s,{type:'route',node:1});s=act(s,{type:'route',node:0});assert.equal(s.event,'blocked');s=act(s,{type:'routeUndo'});assert.equal(s.work.used.length,0);
s=start(21,false);for(const command of [2,0,0,0,0])s=act(s,{type:'command',command});s=act(s,{type:'programRun'});assert.equal(L.validateAction(s,'p',{type:'command',command:0,mission:0}).ok,false);s=tick(s,2600);assert.equal(s.lives,2);assert.equal(s.work.pos,12);assert.equal(s.work.running,false);
s=start(23,false);s=act(s,{type:'catchLane',lane:(s.task.lanes[0]+1)%3});s=tick(s,s.task.dropBeat+1);assert.equal(s.lives,2);assert.equal(s.progress,0);assert.equal(s.work.item,0);
s=start(24,false);s=act(s,{type:'networkCheck'});assert.equal(s.lives,2);assert.equal(s.mode,'active');
for(let g=15;g<25;g++){s=start(g);const bad=[{type:'pair',cell:-1},{type:'mirror',cell:1},{type:'command',command:5},{type:'wave',knob:9,dir:1},{type:'link',edge:9}];for(const a of bad)assert.equal(L.validateAction(s,'p',{...a,mission:0}).ok,false);s=L.applyAction(s,'p',{type:'pause'});assert.equal(L.validateAction(s,'p',{type:'tick',dt:10}).ok,false);}
console.log('PASS: 500 new normal-mode completions across 50 seeds, deadlines, immutability, mirrors, memory cooldown, packing undo, code, Euler routes, robot execution/collision, waveform bounds, conveyor hazards, positive network budgets and pause.');
