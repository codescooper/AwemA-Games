import { test, expect } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

test.beforeEach(async ({ page }) => {
  await page.route("**/*", route => {
    const url = route.request().url();
    return /^(http:\/\/(localhost|127\.0\.0\.1)|data:|blob:|file:)/.test(url) ? route.continue() : route.abort();
  });
  await page.addInitScript(() => {
    // Ne pas laisser le bandeau analytics intercepter les boutons du cours.
    try { localStorage.setItem("awema_gate_v1", JSON.stringify({ analytics:"no" })); } catch {}
  });
});

async function lesson(page, id, track = "code") {
  await page.evaluate(({ id, track }) => {
    selectLesson(allLessons.find(l => l.id === id));
    setTrack(track);
  }, { id, track });
}

async function launch(page, source) {
  await page.locator("#editor").fill(source);
  await page.getByRole("button", { name: /Lancer & vérifier|Lancer la démo/ }).click();
  await expect(page.locator("#banner")).not.toContainText("Vérification de la première image");
}

test("brouillons distincts par leçon et piste, vide inclus, repris après reload", async ({ page }) => {
  await page.goto("/games/atelier.html");
  await page.locator("#editor").fill('print("Mon premier brouillon");');
  await page.locator("#tab-vibe").click();
  await page.locator("#editor").fill('print("Autre piste");');
  await page.locator("#tab-code").click();
  await expect(page.locator("#editor")).toHaveValue('print("Mon premier brouillon");');
  await page.getByRole("button", { name: "Suivant →", exact:true }).click();
  await page.locator("#editor").fill("");
  await page.reload();
  await expect(page.locator(".lesson h2")).toContainText("variables");
  await expect(page.locator("#editor")).toHaveValue("");
  await expect(page.locator("#draftState")).toHaveText("Brouillon enregistré sur cet appareil.");
  await page.getByRole("button", { name: "← Précédent", exact:true }).click();
  await expect(page.locator("#editor")).toHaveValue('print("Mon premier brouillon");');
  await page.locator("#tab-vibe").click();
  await expect(page.locator("#editor")).toHaveValue('print("Autre piste");');
  await page.reload();
  await expect(page.locator("#tab-vibe")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#editor")).toHaveValue('print("Autre piste");');
});

test("navigation du sommaire arrête l'ancienne animation et sauvegarde son code", async ({ page }) => {
  await page.goto("/games/atelier.html");
  await lesson(page, "d2");
  await launch(page, 'loop(function(){ document.body.dataset.oldLoop="tick"; });');
  await expect(page.locator("body")).toHaveAttribute("data-old-loop", "tick");
  await page.locator("#toc .lk").first().click();
  await page.evaluate(() => delete document.body.dataset.oldLoop);
  await page.waitForTimeout(120);
  await expect(page.locator("body")).not.toHaveAttribute("data-old-loop", "tick");
  await lesson(page, "d2");
  await expect(page.locator("#editor")).toHaveValue('loop(function(){ document.body.dataset.oldLoop="tick"; });');
});

test("réinitialisation annulable et limitée à la piste courante", async ({ page }) => {
  await page.goto("/games/atelier.html");
  await page.locator("#editor").fill("// coding personnel");
  await page.locator("#tab-vibe").click();
  await page.locator("#editor").fill("// vibe personnel");
  page.once("dialog", d => d.dismiss());
  await page.getByRole("button", { name: /Réinitialiser/ }).click();
  await expect(page.locator("#editor")).toHaveValue("// vibe personnel");
  page.once("dialog", d => d.accept());
  await page.getByRole("button", { name: /Réinitialiser/ }).click();
  const starter = await page.evaluate(() => current.vibecoding.starter);
  await expect(page.locator("#editor")).toHaveValue(starter);
  await page.reload();
  await expect(page.locator("#editor")).toHaveValue(starter);
  await page.locator("#tab-code").click();
  await expect(page.locator("#editor")).toHaveValue("// coding personnel");
});

test("progression ancienne préservée et XP crédités une seule fois", async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("awema_atelier_v1")) localStorage.setItem("awema_atelier_v1", JSON.stringify({ done:["s1"], xp:10, track:"code", tdone:{ s1:{ code:true } } }));
  });
  await page.goto("/games/atelier.html");
  await expect(page.locator("#xp")).toHaveText("10");
  await lesson(page, "s1", "vibe");
  await launch(page, 'print("Bonjour"); print("Awa");');
  await expect(page.locator("#banner")).toContainText("Validé !");
  await expect(page.locator("#xp")).toHaveText("10");
  await lesson(page, "b1");
  await launch(page, "print(36);");
  await expect(page.locator("#xp")).toHaveText("25");
  await page.locator("#tab-vibe").click();
  await launch(page, "print(36);");
  await expect(page.locator("#xp")).toHaveText("25");
  await page.reload();
  await expect(page.locator("#xp")).toHaveText("25");
});

test("quota ou stockage bloqué : cours utilisable et brouillon conservé en mémoire", async ({ page }) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === "awema_atelier_drafts_v1") throw new DOMException("Quota", "QuotaExceededError");
      return original.call(this, key, value);
    };
  });
  await page.goto("/games/atelier.html");
  await launch(page, 'print("A"); print("B");');
  await expect(page.locator("#draftState")).toContainText("cet onglet uniquement");
  await expect(page.locator("#banner")).toContainText("Validé !");
  await lesson(page, "b1");
  await lesson(page, "s1");
  await expect(page.locator("#editor")).toHaveValue('print("A"); print("B");');
});

test("stockage totalement inaccessible ou brouillons corrompus : démarrage sans exception", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(() => {
    Storage.prototype.getItem = function() { throw new DOMException("Blocked", "SecurityError"); };
    Storage.prototype.setItem = function() { throw new DOMException("Blocked", "SecurityError"); };
  });
  await page.goto("/games/atelier.html");
  await expect(page.locator("#editor")).toBeVisible();
  await expect(page.locator("#draftState")).toContainText("Sauvegarde indisponible");
  expect(errors).toEqual([]);
});

test("brouillons corrompus : repli vers le starter sans effacer les XP", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("awema_atelier_drafts_v1", "{incomplet");
    localStorage.setItem("awema_atelier_v1", JSON.stringify({ done:["s1"], xp:10, track:"code" }));
  });
  await page.goto("/games/atelier.html");
  await expect(page.locator("#xp")).toHaveText("10");
  expect(await page.locator("#editor").inputValue()).toContain("let sacs");
});

test("feedback précis : chaque valeur manquante et chaque critère réussi sont distingués", async ({ page }) => {
  await page.goto("/games/atelier.html");
  await lesson(page, "b3", "vibe");
  await launch(page, "for (let i=1; i<5; i++) print(i);");
  await expect(page.locator("#feedback .pass")).toHaveCount(4);
  await expect(page.locator("#feedback .fail")).toHaveCount(1);
  await expect(page.locator("#banner")).toContainText("La valeur 5 manque");
  await expect(page.locator("#xp")).toHaveText("0");
  await lesson(page, "i4");
  await launch(page, 'print("borne(-5) = -5"); print("borne(50) = 50"); print("borne(150) = 150");');
  await expect(page.locator("#feedback .pass")).toHaveCount(1);
  await expect(page.locator("#feedback .fail")).toHaveCount(2);
  await expect(page.locator("#feedback")).toContainText("limite basse");
  await expect(page.locator("#feedback")).toContainText("limite haute");
});

test("première image attendue et erreurs JavaScript affichées, clic compris", async ({ page }) => {
  await page.goto("/games/atelier.html");
  await lesson(page, "d2", "vibe");
  await launch(page, 'let x=0; loop(function(dt){ x+=120*dt; });');
  await expect(page.locator("#banner")).toContainText("pas été effacée");
  await expect(page.locator("#feedback .pass")).toHaveCount(2);
  await launch(page, 'let x=0; loop(function(dt){ clear(); x+=120*dt; });');
  await expect(page.locator("#banner")).toContainText("Validé !");
  await launch(page, 'loop(function(){ throw new Error("Image interrompue"); });');
  await expect(page.locator("#banner")).toContainText("Image interrompue");
  await launch(page, 'let = ;');
  await expect(page.locator("#banner")).toContainText("Erreur JavaScript");
  await expect(page.locator("#feedback li")).toHaveCount(0);
  await lesson(page, "d3");
  await launch(page, 'onClick(function(){ throw new Error("Clic interrompu"); });');
  await page.locator("#cv").click();
  await expect(page.locator("#banner")).toContainText("Clic interrompu");
  await expect(page.locator("#console")).toContainText("Clic interrompu");
});

test("navigation pendant une validation différée : aucun XP pour la nouvelle leçon", async ({ page }) => {
  await page.goto("/games/atelier.html");
  await page.evaluate(() => {
    selectLesson(allLessons.find(l=>l.id === "d2"));
    runPlay();
    selectLesson(allLessons.find(l=>l.id === "b1"));
  });
  await page.waitForTimeout(100);
  await expect(page.locator("#xp")).toHaveText("0");
  await expect(page.locator("#feedback li")).toHaveCount(0);
});

test("toutes les solutions passent et chaque starter incomplet donne un diagnostic", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/games/atelier.html");
  const results = await page.evaluate(async () => {
    const results = [];
    for (const l of allLessons) for (const track of ["coding", "vibecoding"]) {
      const v = l[track];
      for (const variant of ["starter", "solution"]) {
        if (!v[variant]) continue;
        const cv = document.createElement("canvas"); cv.width=320; cv.height=200;
        const playground = makePlayground(cv, document.createElement("div"));
        playground.run(v[variant]);
        if (playground.api.calls.has("loop")) await new Promise(requestAnimationFrame);
        let ok=false, error=playground.api.error;
        try { ok = !error && v.check(playground.api); } catch(e) { error=e.message; }
        results.push({ id:l.id, track, variant, ok, error, criteria:playground.api.criteria });
        playground.stop();
      }
    }
    return results;
  });
  const solutions = results.filter(r=>r.variant === "solution");
  expect(solutions.length).toBe(32); // Six pistes de démonstration n'ont pas de solution séparée.
  for (const result of solutions) expect(result.ok, JSON.stringify(result)).toBe(true);
  const incomplete = results.filter(r=>r.variant === "starter" && !r.ok && !r.error);
  expect(incomplete.length).toBeGreaterThan(20);
  for (const result of incomplete) expect(result.criteria.some(r=>!r.ok), JSON.stringify(result)).toBe(true);
  // Ces starters ont volontairement besoin d'une correction, pas d'un simple lancement.
  for (const id of ["b1","b2","b3","b4","d1","d2","j1","j1b","j2","j3","j4","j5","i1","i2","i4","p1"]) {
    const result = results.find(r=>r.id===id && r.track === "vibecoding" && r.variant === "starter");
    expect(result.ok, JSON.stringify(result)).toBe(false);
  }
});

test("double-clic file : sauvegarde disponible sans serveur", async ({ page }) => {
  await page.goto(pathToFileURL(resolve("engine/games/atelier.html")).href);
  await page.locator("#editor").fill("// travail en local");
  await page.locator("#editor").press("Tab");
  await page.reload();
  await expect(page.locator("#editor")).toHaveValue("// travail en local  ");
});

test("navigation clavier entre pistes et solution enregistrée", async ({ page }) => {
  await page.goto("/games/atelier.html");
  await page.locator("#editor").fill("// brouillon coding");
  await page.locator("#tab-code").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#tab-vibe")).toBeFocused();
  await page.locator("#editor").fill("// brouillon vibe");
  await page.locator("#tab-vibe").focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#editor")).toHaveValue("// brouillon coding");
  await page.getByRole("button", { name: /Solution/ }).click();
  const solution = await page.evaluate(() => current.coding.solution);
  await page.reload();
  await expect(page.locator("#editor")).toHaveValue(solution);
  await page.locator("#tab-vibe").click();
  await expect(page.locator("#editor")).toHaveValue("// brouillon vibe");
});

for (const viewport of [{width:1440,height:1000}, {width:768,height:1024}, {width:390,height:844}, {width:320,height:800}]) {
  test(`feedback lisible et sauvegarde au clavier ${viewport.width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport);
    await page.goto("/games/atelier.html");
    await lesson(page, "b3", "vibe");
    await launch(page, "for (let i=1; i<5; i++) print(i);");
    await page.locator("#banner").scrollIntoViewIfNeeded();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
    expect((await page.locator("#editor").boundingBox()).width).toBeGreaterThanOrEqual(Math.min(300, viewport.width-40));
    await expect(page.locator("#banner")).toBeInViewport();
    await page.evaluate(() => window.scrollTo(0,0));
    await page.screenshot({ path:testInfo.outputPath(`atelier-feedback-${viewport.width}.png`), fullPage:true });
  });
}
