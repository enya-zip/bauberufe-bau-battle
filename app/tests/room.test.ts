import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";
async function open(room: string) {
 const res=await SELF.fetch("https://game.test/ws/"+room,{headers:{Upgrade:"websocket"}});
 expect(res.status).toBe(101);const ws=res.webSocket;if(!ws)throw Error("No socket");ws.accept();
 const frames:any[]=[];ws.addEventListener("message",(e:MessageEvent)=>{if(typeof e.data==="string"&&e.data!=="__pong")frames.push(JSON.parse(e.data));});
 const next=async(pred:(m:any)=>boolean)=>{for(let i=0;i<150;i++){const v=frames.find(pred);if(v)return v;await scheduler.wait(10)}throw Error("No expected frame: "+JSON.stringify(frames))};
 return {ws,frames,next,send:(m:unknown)=>ws.send(JSON.stringify(m))};
}
const room=()=>crypto.randomUUID();
describe("Bau-Battle protocol",()=>{
 it("starts a solo room and applies a challenge selection",async()=>{
  const a=await open(room());a.send({type:"join",playerId:"a"});
  const first=await a.next(m=>m.type==="state");expect(first.status).toBe("playing");expect(first.view.phase).toBe("home");
  a.send({type:"action",action:{type:"select",mode:"single",game:1,seq:0,now:-99}});
  const ready=await a.next(m=>m.view?.phase==="ready");expect(ready.view.game).toBe(1);expect(ready.serverNow).toBeGreaterThan(0);a.ws.close();
 });
 it("rejects spectators and stale commands",async()=>{
  const r=room(),a=await open(r),b=await open(r);a.send({type:"join",playerId:"a"});await a.next(m=>m.type==="state");
  b.send({type:"join",playerId:"b"});const observer=await b.next(m=>m.type==="state");expect(observer.seats).toEqual(["a"]);expect(observer.view.yourTurn).toBe(false);
  b.send({type:"action",action:{type:"select",mode:"battle",seq:0}});expect((await b.next(m=>m.type==="error")).error).toBe("spectators cannot act");
  a.send({type:"action",action:{type:"select",mode:"battle",seq:99}});expect((await a.next(m=>m.type==="error")).error).toBe("Bitte kurz warten.");a.ws.close();b.ws.close();
 });
 it("overrides client time and preserves a paused game on reconnect",async()=>{
  const r=room(),a=await open(r);a.send({type:"join",playerId:"a"});await a.next(m=>m.type==="state");
  a.send({type:"action",action:{type:"select",mode:"battle",seq:0}});await a.next(m=>m.view?.phase==="ready");
  a.send({type:"action",action:{type:"begin",seq:1,now:1}});const active=await a.next(m=>m.view?.phase==="active");expect(active.view.startedAt).toBeGreaterThan(1);
  a.send({type:"action",action:{type:"pause",seq:2}});const paused=await a.next(m=>m.view?.phase==="paused");expect(paused.view.remaining).toBeGreaterThan(0);a.ws.close();
  const b=await open(r);b.send({type:"join",playerId:"a"});const restored=await b.next(m=>m.type==="state");expect(restored.view.phase).toBe("paused");expect(restored.view.remaining).toBe(paused.view.remaining);b.ws.close();
 });
 it("isolates solo rooms",async()=>{const a=await open(room()),b=await open(room());a.send({type:"join",playerId:"a"});b.send({type:"join",playerId:"b"});expect((await a.next(m=>m.type==="state")).seats).toEqual(["a"]);expect((await b.next(m=>m.type==="state")).seats).toEqual(["b"]);a.ws.close();b.ws.close();});
 it("rejects non-upgrade traffic",async()=>{expect((await SELF.fetch("https://game.test/ws/test")).status).toBe(426)});
});
