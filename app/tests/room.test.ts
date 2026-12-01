/**
 * Room behaviour, exercised through real WebSockets in workerd.
 *
 * These tests are the safety net for the whole games migration: every existing
 * game speaks the wire protocol asserted here, so a regression in this file is a
 * regression in every migrated game. They deliberately drive the PUBLIC surface
 * (connect, send frames, read frames) rather than poking at internals.
 */

import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

/** Open a socket to a room and collect frames as they arrive. */
async function open(room = "main") {
  const res = await SELF.fetch(`https://game.test/ws/${room}`, {
    headers: { Upgrade: "websocket" },
  });
  expect(res.status).toBe(101);
  const ws = res.webSocket;
  if (!ws) throw new Error("no webSocket on the upgrade response");
  ws.accept();

  const frames: unknown[] = [];
  ws.addEventListener("message", (event: MessageEvent) => {
    const data = typeof event.data === "string" ? event.data : "";
    // Keepalive auto-responses are not protocol traffic.
    if (data === "__pong") return;
    try {
      frames.push(JSON.parse(data));
    } catch {
      frames.push(data);
    }
  });

  /** Wait for the next frame matching `pred` (frames can arrive out of step). */
  const next = async (pred: (f: any) => boolean, label: string) => {
    for (let i = 0; i < 100; i++) {
      const hit = frames.find(pred);
      if (hit) return hit as any;
      await scheduler.wait(10);
    }
    throw new Error(`timed out waiting for ${label}; got ${JSON.stringify(frames)}`);
  };

  return {
    ws,
    frames,
    next,
    send: (msg: unknown) => ws.send(JSON.stringify(msg)),
    state: () => next((f) => f?.type === "state", "a state frame"),
    error: () => next((f) => f?.type === "error", "an error frame"),
  };
}

/**
 * A fresh room name per call. Durable Object state persists across tests in the
 * pool, so reusing a literal name would inherit the previous test's seats and
 * make the suite order-dependent.
 */
let seq = 0;
function uniq(label: string): string {
  seq += 1;
  return `${label}-${seq}-${crypto.randomUUID().slice(0, 6)}`;
}

describe("routing", () => {
  it("rejects a non-upgrade request to /ws instead of waking a room", async () => {
    const res = await SELF.fetch("https://game.test/ws");
    expect(res.status).toBe(426);
  });

  it("rejects a room name that isn't a short safe label", async () => {
    const res = await SELF.fetch("https://game.test/ws/../../etc/passwd", {
      headers: { Upgrade: "websocket" },
    });
    // Either the URL normalises away or the guard rejects it — never a 101.
    expect(res.status).not.toBe(101);
  });

  it("404s a non-asset, non-ws path for a non-HTML request", async () => {
    const res = await SELF.fetch("https://game.test/api/nope");
    expect(res.status).toBe(404);
  });
});


describe("LONZA CREW single-player room",()=>{
 it("seats one player, validates actions, and persists their game",async()=>{
  const name=uniq("crew");const a=await open(name);
  a.send({type:"join",playerId:"alice"});
  const joined=await a.state();expect(joined.meta.game).toBe("LONZA CREW");expect(joined.view.mode).toBe("ready");a.frames.length=0;
  a.send({type:"action",action:{type:"start",practice:false,single:true,station:0}});
  const started=await a.state();expect(started.view.mode).toBe("active");a.frames.length=0;
  a.send({type:"action",action:{type:"match",source:0,slot:started.view.task.order[0],mission:0}});
  const hit=await a.state();expect(hit.view.hits).toBe(1);
  a.ws.close();
  const again=await open(name);again.send({type:"join",playerId:"alice"});expect((await again.state()).view.hits).toBe(1);again.frames.length=0;
  again.send({type:"reset"});expect((await again.state()).view.hits).toBe(0);again.ws.close();
 });
 it("prevents spectators from modifying a run",async()=>{
  const name=uniq("spectator");const a=await open(name);a.send({type:"join",playerId:"alice"});await a.state();
  const b=await open(name);b.send({type:"join",playerId:"bob"});expect((await b.state()).seats).toEqual(["alice"]);b.frames.length=0;
  b.send({type:"action",action:{type:"start",practice:false,single:true,station:0}});expect((await b.error()).error).toBe("spectators cannot act");a.ws.close();b.ws.close();
 });
 it("rejects invalid actions and isolates rooms",async()=>{
  const a=await open(uniq("a"));const b=await open(uniq("b"));a.send({type:"join",playerId:"a"});b.send({type:"join",playerId:"b"});
  expect((await a.state()).seats).toEqual(["a"]);expect((await b.state()).seats).toEqual(["b"]);a.frames.length=0;
  a.send({type:"action",action:{type:"match",source:99,slot:0,mission:0}});await a.error();a.ws.close();b.ws.close();
 });
});
