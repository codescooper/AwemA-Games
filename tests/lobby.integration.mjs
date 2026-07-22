import { spawn } from "node:child_process";
import wsPackage from "../backend/node_modules/ws/index.js";
const { WebSocket } = wsPackage;

const port=8791,server=spawn(process.execPath,["backend/index.js"],{cwd:new URL("..",import.meta.url),env:{...process.env,PORT:String(port),CORS_ORIGINS:"http://127.0.0.1:8780"},stdio:["ignore","pipe","inherit"]});
const stop=()=>{try{server.kill();}catch{}};process.on("exit",stop);
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error("backend timeout")),5000);server.stdout.on("data",b=>{if(String(b).includes("AwemA backend")){clearTimeout(t);ok();}});server.on("exit",c=>no(new Error("backend stopped "+c)));});
const client=()=>new Promise((ok,no)=>{const ws=new WebSocket(`ws://127.0.0.1:${port}/ws/lobby`,{origin:"http://127.0.0.1:8780"}),messages=[];ws.on("message",b=>messages.push(JSON.parse(String(b))));ws.once("open",()=>ok({ws,messages}));ws.once("error",no);});
const send=(c,m)=>c.ws.send(JSON.stringify(m));
const wait=(c,t,ms=8000)=>new Promise((ok,no)=>{const at=Date.now(),i=setInterval(()=>{const j=c.messages.findIndex(x=>x.t===t);if(j>=0){const [m]=c.messages.splice(j,1);clearInterval(i);ok(m);}else if(Date.now()-at>ms){clearInterval(i);no(new Error("message absent "+t));}},25);});
try{
  const a=await client(),b=await client();
  send(a,{t:"create",game:"banco",mode:"score-race",minPlayers:2,maxPlayers:4,autoStart:false,public:false,name:"Awa",uid:"awa"});
  const joinedA=await wait(a,"joined"); if(!joinedA.room.code)throw new Error("code absent");
  send(b,{t:"join",roomCode:joinedA.room.code,name:"Kouame",uid:"kouame"}); await wait(b,"joined");
  send(a,{t:"ready",value:true});send(b,{t:"ready",value:true});
  await new Promise(r=>setTimeout(r,50));send(a,{t:"start_request"});
  const [ca,cb]=await Promise.all([wait(a,"countdown"),wait(b,"countdown")]);if(ca.at!==cb.at)throw new Error("countdown divergent");
  const [sa,sb]=await Promise.all([wait(a,"start"),wait(b,"start")]);if(sa.seed!==sb.seed)throw new Error("seed divergente");
  send(a,{t:"score",score:88,progress:1,done:true,result:"done"});send(b,{t:"score",score:73,progress:1,done:true,result:"done"});
  const final=await wait(a,"finish");if(final.results[0].uid!=="awa")throw new Error("classement incorrect");
  a.ws.close();b.ws.close();console.log("✅ lobby V2: salon privé, prêt, départ hôte, seed et résultat partagé");
}finally{stop();}
