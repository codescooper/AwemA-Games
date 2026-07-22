import { test, expect } from "@playwright/test";
import { spawn } from "node:child_process";

let backend;
test.describe.configure({mode:"serial"});
test.beforeAll(async()=>{
  backend=spawn(process.execPath,["backend/index.js"],{cwd:process.cwd(),env:{...process.env,PORT:"8792",CORS_ORIGINS:"http://127.0.0.1:8780"},stdio:["ignore","pipe","inherit"]});
  await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error("backend timeout")),5000);backend.stdout.on("data",b=>{if(String(b).includes("AwemA backend")){clearTimeout(t);ok();}});});
});
test.afterAll(()=>{try{backend.kill();}catch{}});

test("Banco : deux navigateurs rejoignent, sont prêts, démarrent et partagent un résultat",async({browser})=>{
  const a=await browser.newContext(),b=await browser.newContext();
  const pa=await a.newPage(),pb=await b.newPage();
  for(const p of [pa,pb])await p.addInitScript(()=>{window.AWEMA={BACKEND_URL:"http://127.0.0.1:8792"};});
  await pa.goto("/games/banco.html");await pb.goto("/games/banco.html");
  await pa.click("#aw2-open");await pa.click("#aw2-create");
  await expect(pa.locator("#aw2-meta")).toContainText("Salon");
  const code=(await pa.locator("#aw2-meta").textContent()).match(/Salon ([A-Z2-9]{5})/)[1];
  await pb.click("#aw2-open");await pb.fill("#aw2-code",code);await pb.click("#aw2-join");
  await expect(pb.locator("#aw2-players div")).toHaveCount(2);
  await pa.click("#aw2-ready");await pb.click("#aw2-ready");await pa.click("#aw2-start");
  await expect(pa.locator("#aw2-panel")).not.toHaveClass(/on/,{timeout:8000});
  await expect(pb.locator("#aw2-panel")).not.toHaveClass(/on/,{timeout:8000});
  await expect(pa.locator("#menu")).toHaveClass(/hide/);await expect(pb.locator("#menu")).toHaveClass(/hide/);
  await pa.evaluate(()=>win());await pb.evaluate(()=>lose());
  await expect(pa.locator("#aw2-results")).toContainText("Classement final",{timeout:4000});
  await a.close();await b.close();
});

test("aucune connexion WebSocket avant une action volontaire",async({page})=>{
  let sockets=0;page.on("websocket",()=>sockets++);
  await page.goto("/games/banco.html");await page.waitForTimeout(500);
  expect(sockets).toBe(0);await expect(page.locator("#playBtn")).toBeVisible();
});
