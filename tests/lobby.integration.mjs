import { spawn } from "node:child_process";
import wsPackage from "../backend/node_modules/ws/index.js";
const { WebSocket } = wsPackage;

const port = 8791;
const server = spawn(process.execPath, ["backend/index.js"], {
  cwd: new URL("..", import.meta.url),
  env: { ...process.env, PORT: String(port), CORS_ORIGINS: "http://127.0.0.1:8780" },
  stdio: ["ignore", "pipe", "inherit"]
});
const stop = () => { try { server.kill(); } catch {} };
process.on("exit", stop);

await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error("backend timeout")), 5000);
  server.stdout.on("data", b => { if (String(b).includes("AwemA backend")) { clearTimeout(timer); resolve(); } });
  server.on("exit", code => reject(new Error("backend stopped: " + code)));
});

const connect = (name) => new Promise((resolve, reject) => {
  const ws = new WebSocket(`ws://127.0.0.1:${port}/ws/lobby`, { origin: "http://127.0.0.1:8780" });
  const messages = [];
  ws.on("message", b => messages.push(JSON.parse(String(b))));
  ws.once("open", () => { ws.send(JSON.stringify({ t:"join", game:"sables", min:2, n:name, uid:name })); resolve({ws,messages}); });
  ws.once("error", reject);
});
const waitFor = (client, type, ms=7000) => new Promise((resolve, reject) => {
  const start=Date.now(), timer=setInterval(() => { const found=client.messages.find(m=>m.t===type); if(found){clearInterval(timer);resolve(found);}else if(Date.now()-start>ms){clearInterval(timer);reject(new Error("message absent: "+type));} },25);
});

try {
  const a=await connect("Awa"), b=await connect("Kouame");
  await Promise.all([waitFor(a,"countdown"),waitFor(b,"countdown")]);
  await Promise.all([waitFor(a,"start"),waitFor(b,"start")]);
  a.ws.send(JSON.stringify({t:"score",score:1200,done:true}));
  b.ws.send(JSON.stringify({t:"score",score:900,done:true}));
  const result=await waitFor(a,"finish");
  if(result.scores[0].score!==1200 || result.scores.length!==2) throw new Error("classement incorrect");
  a.ws.close(); b.ws.close();
  console.log("✅ lobby: 2 joueurs, attente, départ synchronisé et classement final");
} finally { stop(); }
