import assert from "node:assert/strict";
import * as game from "../src/logic.js";
let checks=0;
function ok(v){assert.ok(v);checks++}
function eq(a,b){assert.deepEqual(a,b);checks++}
function step(s,a,now=1000,p="a"){const action={...a,now,seq:s.seq};ok(game.validateAction(s,p,action).ok);const before=JSON.stringify(s);const next=game.applyAction(s,p,action);eq(JSON.stringify(s),before);eq(game.applyAction(s,p,action),next);return next}
let s=game.setup(["a"]);eq(s.phase,"home");eq(game.meta.maxPlayers,1);
ok(!game.validateAction(s,"b",{type:"select",mode:"battle",now:1,seq:s.seq}).ok);
ok(!game.validateAction(s,"a",{type:"select",mode:"single",game:99,now:1,seq:s.seq}).ok);
s=step(s,{type:"select",mode:"battle"});s=step(s,{type:"begin"});
ok(!game.validateAction(s,"a",{type:"place",x:NaN,now:1001,seq:s.seq}).ok);
ok(!game.validateAction(s,"a",{type:"place",x:.5,now:1001,seq:s.seq-1}).ok);
ok(!game.validateAction(s,"a",{type:"timeout",now:1001,seq:s.seq}).ok);
for(const x of [.23,.5,.77,.36,.64,.23,.5,.77,.36,.64])s=step(s,{type:"place",x},2000);
eq(s.phase,"summary");eq(s.score,1000);eq(s.results.length,1);
s=step(s,{type:"next"},3000);eq(s.game,1);s=step(s,{type:"begin"},3000);
for(const cell of [0,2,4,6])s=step(s,{type:"pave",cell,rotation:0},4000);
for(const cell of [8,9,10,11])s=step(s,{type:"pave",cell,rotation:1},4000);
eq(s.phase,"summary");eq(s.score,1000);
s=step(s,{type:"next"},5000);s=step(s,{type:"begin"},5000);
ok(!game.validateAction(s,"a",{type:"trace",points:[[2,-1]],now:5001,seq:s.seq}).ok);
let pts=[];for(let i=0;i<=10;i++)pts.push([.23,.82-i*.057]);for(let i=1;i<=10;i++)pts.push([.23+i*.054,.25]);for(let i=1;i<=10;i++)pts.push([.77,.25+i*.057]);
s=step(s,{type:"trace",points:pts},6000);eq(s.phase,"summary");eq(s.score,1000);
s=step(s,{type:"next"},7000);eq(game.isGameOver(s),{over:true,winner:"a",score:3000});
let p=step(game.setup(["a"]),{type:"select",mode:"single",game:0});p=step(p,{type:"begin"},1000);p=step(p,{type:"pause"},9000);eq(p.remaining,22000);eq(p.phase,"paused");
ok(!game.validateAction(p,"a",{type:"place",x:.23,now:9500,seq:p.seq}).ok);
p=step(p,{type:"resume"},100000);eq(p.remaining,22000);ok(!game.validateAction(p,"a",{type:"timeout",now:121999,seq:p.seq}).ok);p=step(p,{type:"timeout"},122000);eq(p.phase,"summary");eq(p.score,0);p=step(p,{type:"next"},123000);eq(p.phase,"final");
let q=step(game.setup(["a"]),{type:"select",mode:"single",game:1});q=step(q,{type:"begin"});q=step(q,{type:"pave",cell:0,rotation:0},1500);q=step(q,{type:"pave",cell:0,rotation:0},1600);eq(q.progress,1);eq(q.score,110);
ok(!game.viewFor(q,"b").yourTurn);
console.log(checks+" checks passed: complete 3,000-point battle, input validation, immutable deterministic rules, pause/resume, timeout, duplicate tiles and spectator.");
