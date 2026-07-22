import test from "node:test";
import assert from "node:assert/strict";
import { RoomManager } from "../backend/multiplayer/room-manager.js";
import { validateLobbyMessage } from "../backend/multiplayer/protocol.js";

function harness(){let now=1000,id=0;const out=new Map(),timers=new Map();const rm=new RoomManager({now:()=>now,seed:()=>12345,emit:(cid,m)=>{if(!out.has(cid))out.set(cid,[]);out.get(cid).push(m);},setTimer:(fn,ms)=>{const x=++id;timers.set(x,{fn,at:now+ms});return x;},clearTimer:x=>timers.delete(x)});return {rm,out,advance(ms){now+=ms;for(const [k,t] of [...timers])if(t.at<=now){timers.delete(k);t.fn();}},last(cid,t){return [...(out.get(cid)||[])].reverse().find(x=>!t||x.t===t);}};}
const create=(h,cid="c1",uid="u1",extra={})=>h.rm.create(cid,{game:"banco",mode:"score-race",minPlayers:2,maxPlayers:8,autoStart:false,public:false,name:uid,uid,...extra});
const join=(h,r,cid,uid)=>h.rm.join(cid,{roomCode:r.code,name:uid,uid});

test("salon privé avec code court",()=>{const h=harness(),r=create(h);assert.equal(r.public,false);assert.match(r.code,/^[A-Z2-9]{5}$/);});
test("salon public",()=>{const h=harness(),r=create(h,"c1","u1",{public:true});assert.equal(r.public,true);});
test("rejoindre par code",()=>{const h=harness(),r=create(h);join(h,r,"c2","u2");assert.equal(r.players.size,2);});
test("matchmaking rejoint le salon compatible",()=>{const h=harness(),r=h.rm.matchmake("c1",{game:"banco",mode:"score-race",minPlayers:2,maxPlayers:8,autoStart:false,public:true,name:"u1",uid:"u1"});const r2=h.rm.matchmake("c2",{game:"banco",mode:"score-race",minPlayers:2,maxPlayers:8,autoStart:false,public:true,name:"u2",uid:"u2"});assert.equal(r.id,r2.id);});
test("minimum deux joueurs",()=>{const h=harness(),r=create(h);h.rm.ready("c1",true);assert.equal(h.rm.startRequest("c1"),false);assert.equal(r.state,"waiting");});
test("maximum huit joueurs",()=>{const h=harness(),r=create(h);for(let i=2;i<=8;i++)join(h,r,"c"+i,"u"+i);assert.equal(join(h,r,"c9","u9"),false);assert.equal(h.last("c9","error").code,"ROOM_FULL");});
test("prêt et pas prêt",()=>{const h=harness(),r=create(h);h.rm.ready("c1",true);assert.equal(r.players.get("u1").ready,true);h.rm.ready("c1",false);assert.equal(r.players.get("u1").ready,false);});
test("lancement manuel par l’hôte",()=>{const h=harness(),r=create(h);join(h,r,"c2","u2");h.rm.ready("c1",true);h.rm.ready("c2",true);assert.equal(h.rm.startRequest("c1"),true);h.advance(3500);assert.equal(r.state,"playing");assert.equal(h.last("c2","start").seed,12345);});
test("un non-hôte ne lance pas",()=>{const h=harness(),r=create(h);join(h,r,"c2","u2");h.rm.ready("c1",true);h.rm.ready("c2",true);assert.equal(h.rm.startRequest("c2"),false);assert.equal(h.last("c2","error").code,"HOST_ONLY");});
test("lancement automatique quand tous sont prêts",()=>{const h=harness(),r=create(h,"c1","u1",{autoStart:true});join(h,r,"c2","u2");h.rm.ready("c1",true);h.rm.ready("c2",true);assert.equal(r.state,"countdown");h.advance(3500);assert.equal(r.state,"playing");});
test("annulation du compte à rebours après départ",()=>{const h=harness(),r=create(h,"c1","u1",{autoStart:true});join(h,r,"c2","u2");h.rm.ready("c1",true);h.rm.ready("c2",true);h.rm.leaveCid("c2");assert.equal(r.state,"waiting");assert.equal(h.last("c1","countdown_cancelled").reason,"player_left");});
test("migration de l’hôte",()=>{const h=harness(),r=create(h);join(h,r,"c2","u2");h.rm.leaveCid("c1");assert.equal(r.hostUid,"u2");assert.equal(h.last("c2","host_changed").hostUid,"u2");});
test("reconnexion pendant la grâce",()=>{const h=harness(),r=create(h);h.rm.disconnect("c1");h.advance(10000);h.rm.join("new",{roomCode:r.code,name:"u1",uid:"u1"});assert.equal(r.players.get("u1").connected,true);assert.equal(h.last("new","joined").reconnected,true);});
test("expiration de reconnexion",()=>{const h=harness(),r=create(h);h.rm.disconnect("c1");h.advance(20001);assert.equal(r.players.size,0);});
test("doublon actif refusé",()=>{const h=harness(),r=create(h);assert.equal(h.rm.join("c2",{roomCode:r.code,name:"u1",uid:"u1"}),false);assert.equal(h.last("c2","error").code,"DUPLICATE_UID");});
test("jeu inconnu refusé",()=>{const h=harness();assert.equal(h.rm.create("c1",{game:"x",mode:"x",minPlayers:2,maxPlayers:2,name:"x",uid:"x"}),false);});
test("salon vide nettoyé",()=>{const h=harness(),r=create(h);h.rm.leaveCid("c1");assert.equal(h.rm.rooms.has(r.id),false);});
test("salon terminé nettoyé",()=>{const h=harness(),r=create(h);join(h,r,"c2","u2");h.rm.ready("c1",true);h.rm.ready("c2",true);h.rm.startRequest("c1");h.advance(3500);h.rm.score("c1",{score:10,progress:1,done:true});h.rm.score("c2",{score:9,progress:1,done:true});assert.equal(r.state,"finished");h.advance(60000);assert.equal(h.rm.rooms.has(r.id),false);});
test("classement déterministe et borné",()=>{const h=harness(),r=create(h);join(h,r,"c2","u2");h.rm.ready("c1",true);h.rm.ready("c2",true);h.rm.startRequest("c1");h.advance(3500);h.rm.score("c2",{score:9999999,progress:1,done:true});h.rm.score("c1",{score:5,progress:1,done:true});const x=h.last("c1","finish").results;assert.equal(x[0].uid,"u2");assert.equal(x[0].score,100000);});
test("messages invalides ou trop volumineux refusés",()=>{assert.equal(validateLobbyMessage({t:"ready",value:"oui"}),null);assert.equal(validateLobbyMessage({t:"game_event",seq:1,tick:1,event:{x:"z".repeat(3000)}}),null);assert.equal(validateLobbyMessage({t:"create",game:"banco",mode:"score-race",minPlayers:8,maxPlayers:2}),null);});
