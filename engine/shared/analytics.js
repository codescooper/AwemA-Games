/* AwemA — analytics produit (PostHog) + consentement (RGPD/ePrivacy) + âge minimum.
   FAIL-SAFE : n'altère JAMAIS le jeu (toute erreur avalée, window.track() existe toujours).
   - RIEN tant que la clé projet n'est pas configurée, ni en file://, ni en mode démo (?demo=1) ;
   - la mesure d'audience est DÉSACTIVÉE par défaut : PostHog ne démarre QUE si l'utilisateur
     a explicitement accepté (bandeau à la 1re visite). Refus ⇒ aucun identifiant de suivi.
   - âge minimum 13 ans affiché à l'entrée (accord parental conseillé avant 15 ans).
   Région : EU. Profils standard. Pas d'enregistrement de session (replay désactivé). */
(function () {
  var KEY = "phc_CMtwC9Tk89U4dCrcft7H3MrHHhmvYgF5WYAMHaskChYB";   // clé projet PostHog (publique, région EU)
  var HOST = "https://eu.i.posthog.com";
  var GATE_KEY = "awema_gate_v1";
  window.track = function () {};              // no-op par défaut (remplacé si l'analytics démarre)
  window.trackId = function () {};

  function gateRead() { try { return JSON.parse(localStorage.getItem(GATE_KEY) || "null"); } catch (e) { return null; } }
  function gateWrite(o) { try { localStorage.setItem(GATE_KEY, JSON.stringify(o)); } catch (e) {} }

  // Conditions pour même ENVISAGER la mesure d'audience (sinon : jamais de PostHog, jamais de bandeau).
  var eligible = true;
  try {
    if (typeof KEY !== "string" || KEY.indexOf("phc_") !== 0) eligible = false;   // clé non configurée
    if (location.protocol === "file:") eligible = false;                          // hors-ligne local
    if (/[?&]demo=1/.test(location.search)) eligible = false;                     // démos du mode attractif
  } catch (e) { eligible = false; }

  function startPostHog() {
    try {
      if (window.__awemaPH) return; window.__awemaPH = 1;
      !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
      posthog.init(KEY, { api_host: HOST, defaults: "2026-01-30", disable_session_recording: true, autocapture: true, capture_pageview: true, capture_pageleave: true, advanced_disable_decide: true });
      var page = (location.pathname.split("/").pop() || "index.html").replace(".html", "") || "index";
      try { posthog.register({ app: "awema", page: page }); } catch (e) {}
      window.track = function (name, props) { try { if (window.posthog && posthog.capture) posthog.capture(name, props || {}); } catch (e) {} };
      window.trackId = function (id, props) { try { if (window.posthog && id && posthog.identify) posthog.identify(String(id), props || {}); } catch (e) {} };
    } catch (e) { /* l'analytics ne doit jamais casser la page */ }
  }

  // ---- Bandeau de consentement (bas d'écran, non bloquant, styles inline autonomes) ----
  function removeBanner() { var b = document.getElementById("awema-consent"); if (b && b.parentNode) b.parentNode.removeChild(b); }
  function showBanner() {
    if (!eligible) return;
    if (document.getElementById("awema-consent")) return;
    var mount = function () {
      if (document.getElementById("awema-consent")) return;
      var bar = document.createElement("div");
      bar.id = "awema-consent";
      bar.setAttribute("role", "dialog");
      bar.setAttribute("aria-label", "Confidentialité et âge");
      bar.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#12161fF2;color:#e9edf2;" +
        "border-top:1px solid #ffffff22;box-shadow:0 -6px 24px #0008;backdrop-filter:blur(8px);" +
        "font:14px system-ui,-apple-system,sans-serif;padding:.7rem .9rem;display:flex;gap:.7rem;align-items:center;flex-wrap:wrap;justify-content:center";
      var txt = document.createElement("div");
      txt.style.cssText = "flex:1 1 320px;min-width:240px;line-height:1.45";
      txt.innerHTML = "🎮 <b>AwemA Gaming</b> — réservé aux <b>13 ans et plus</b> (accord parental conseillé avant 15 ans). " +
        "On peut mesurer l'audience de façon anonyme (PostHog, UE) pour améliorer les jeux — <b>désactivé tant que tu n'acceptes pas</b>. " +
        "<a href=\"" + relLegal() + "\" style=\"color:#9fd0ff\">Confidentialité</a>.";
      var btns = document.createElement("div");
      btns.style.cssText = "display:flex;gap:.5rem;flex-wrap:wrap";
      var acc = document.createElement("button");
      acc.textContent = "J'ai 13+ · Accepter la mesure";
      acc.style.cssText = "font:inherit;font-weight:700;cursor:pointer;border:0;border-radius:.5rem;padding:.5rem .8rem;background:#f0c64a;color:#0c0805";
      var ref = document.createElement("button");
      ref.textContent = "Refuser";
      ref.style.cssText = "font:inherit;cursor:pointer;border:1px solid #ffffff2e;border-radius:.5rem;padding:.5rem .8rem;background:#ffffff14;color:#fff";
      acc.addEventListener("click", function () { gateWrite({ v: 1, age: true, analytics: "yes", t: nowSafe() }); removeBanner(); startPostHog(); });
      ref.addEventListener("click", function () { gateWrite({ v: 1, age: true, analytics: "no", t: nowSafe() }); removeBanner(); });
      btns.appendChild(acc); btns.appendChild(ref);
      bar.appendChild(txt); bar.appendChild(btns);
      document.body.appendChild(bar);
    };
    if (document.body) mount();
    else document.addEventListener("DOMContentLoaded", mount);
  }
  function nowSafe() { try { return Date.now(); } catch (e) { return 0; } }
  // chemin relatif vers legal.html (à la racine de engine/), que la page soit dans engine/ ou engine/games/
  function relLegal() { return /\/games\//.test(location.pathname) ? "../legal.html" : "legal.html"; }

  // Point d'entrée pour la page légale (« revoir mon choix »)
  window.AWEMA_GATE = { show: showBanner, start: startPostHog };

  // Les pages de jeu partagent le même bouton de salon. Le module n'ouvre
  // aucune connexion avant un clic et s'auto-désactive sur les hubs/outils.
  try {
    if (/\/games\/.+\.html$/.test(location.pathname) && !new URLSearchParams(location.search).has("demo")) {
      var multi = document.createElement("script");
      multi.src = "../shared/multiplayer.js";
      multi.defer = true;
      document.head.appendChild(multi);
    }
  } catch (e) {}

  // ---- Décision au chargement ----
  if (!eligible) return;
  var g = gateRead();
  if (g && g.analytics === "yes") startPostHog();      // consentement déjà donné
  else if (!g) showBanner();                            // 1re visite : demander (analytics OFF en attendant)
  // g.analytics === "no" : rien (refus respecté, aucun bandeau)
})();
