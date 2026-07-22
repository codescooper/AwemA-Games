/* AwemA Multiplayer V2 — client classique, volontaire et fail-safe. */
(function(root){
  "use strict";
  var adapter=root.AWEMA_MULTIPLAYER_ADAPTER;
  if(!adapter||!adapter.gameId||!Array.isArray(adapter.modes))return;
  var A=root.AWEMA=root.AWEMA||{}, listeners={}, ws=null, room=null, you=null, connecting=false, reconnectTimer=null, reconnectUntil=0, lastConnect=null;
  var backend=A.BACKEND_URL||"https://awema-games-production.up.railway.app";
  function uid(){try{var u=localStorage.getItem("awema_uid");if(!u){u="u"+Math.random().toString(36).slice(2,10)+Date.now().toString(36);localStorage.setItem("awema_uid",u);}return u;}catch(e){return"u0";}}
  function name(){try{return(localStorage.getItem("awema_player")||"Joueur").slice(0,18);}catch(e){return"Joueur";}}
  function emit(type,data){(listeners[type]||[]).slice().forEach(function(fn){try{fn(data);}catch(e){}});try{root.dispatchEvent(new CustomEvent("awema:multiplayer:"+type,{detail:data}));}catch(e){}}
  function on(type,fn){(listeners[type]=listeners[type]||[]).push(fn);return function(){listeners[type]=listeners[type].filter(function(x){return x!==fn;});};}
  function send(m){try{if(ws&&ws.readyState===1){ws.send(JSON.stringify(m));return true;}}catch(e){}return false;}
  function socketUrl(){return backend.replace("https://","wss://").replace("http://","ws://")+"/ws/lobby";}
  function connect(first){
    if(location.protocol==="file:"){notify("Le multijoueur nécessite le serveur HTTP. Le mode solo reste disponible.",true);return Promise.reject(new Error("file protocol"));}
    if(connecting||ws&&ws.readyState<=1)return Promise.resolve();connecting=true;lastConnect=first;
    return new Promise(function(resolve,reject){try{ws=new WebSocket(socketUrl());}catch(e){connecting=false;offline();reject(e);return;}
      ws.onopen=function(){connecting=false;reconnectUntil=0;send(first);resolve();};
      ws.onmessage=function(ev){var m;try{m=JSON.parse(ev.data);}catch(e){return;}message(m);};
      ws.onerror=function(){try{ws.close();}catch(e){}};
      ws.onclose=function(){var active=room&&room.state!=="finished";ws=null;connecting=false;if(active&&reconnectUntil>Date.now()){notify("Reconnexion au salon…");reconnectTimer=setTimeout(function(){connect({t:"join",roomCode:room.code,name:name(),uid:uid()});},1000);}else{if(active)offline();emit("close",{});}};
    });
  }
  function action(m){m.name=name();m.uid=uid();reconnectUntil=Date.now()+20000;return connect(m);}
  function create(opts){opts=opts||{};var min=+opts.minPlayers||adapter.minPlayers||2,max=+opts.maxPlayers||adapter.maxPlayers||8;return action({t:"create",game:adapter.gameId,mode:opts.mode||adapter.modes[0],minPlayers:min,maxPlayers:max,autoStart:!!opts.autoStart,public:!!opts.public});}
  function matchmake(opts){opts=opts||{};return action({t:"matchmake",game:adapter.gameId,mode:opts.mode||adapter.modes[0],minPlayers:+opts.minPlayers||adapter.minPlayers||2,maxPlayers:+opts.maxPlayers||adapter.maxPlayers||8,autoStart:true,public:true});}
  function join(code){code=String(code||"").trim().toUpperCase();if(!code)return Promise.reject(new Error("code requis"));return action({t:"join",roomCode:code});}
  function message(m){
    if(m.t==="joined"){room=m.room;you=m.you;reconnectUntil=Date.now()+20000;render();emit("joined",m);}
    else if(m.t==="room"){room=m.room;render();emit("room",room);}
    else if(m.t==="player_joined"){emit("playerJoined",m.player);if(adapter.onPlayerJoined)adapter.onPlayerJoined(m.player);}
    else if(m.t==="player_left"){emit("playerLeft",m.uid);if(adapter.onPlayerLeft)adapter.onPlayerLeft(m.uid);}
    else if(m.t==="host_changed"){if(room)room.hostUid=m.hostUid;render();emit("hostChanged",m.hostUid);}
    else if(m.t==="countdown"){countdown(m);emit("countdown",m);}
    else if(m.t==="countdown_cancelled"){stopCountdown();notify("Compte à rebours annulé : un joueur manque ou n’est plus prêt.");emit("countdownCancelled",m);}
    else if(m.t==="start"){stopCountdown();if(room)room.state="playing";closePanel();var me=(m.players||[]).filter(function(p){return p.uid===you;})[0]||{};var context={roomId:room&&room.id,roomCode:room&&room.code,mode:room&&room.mode,seed:m.seed,startAt:m.at,serverNow:m.serverNow,you:you,players:m.players||[],team:me.team,role:me.role,gameConfig:m.gameConfig};try{adapter.start(context);}catch(e){notify("Le jeu n’a pas pu démarrer en multijoueur.",true);leave();return;}emit("start",context);}
    else if(m.t==="game_event"){if(adapter.onRemoteEvent)adapter.onRemoteEvent(m);emit("gameEvent",m);}
    else if(m.t==="scores"){results(m.results);emit("scores",m.results);}
    else if(m.t==="finish"){results(m.results,true);if(adapter.stop)adapter.stop("finished");emit("finish",m.results);}
    else if(m.t==="error"){notify(m.message||"Erreur multijoueur",true);emit("error",m);}
  }
  function ready(v){return send({t:"ready",value:!!v});}
  function start(){return send({t:"start_request"});}
  function sendGameEvent(event,tick,seq){return send({t:"game_event",event:event,tick:Math.max(0,tick|0),seq:Math.max(0,seq|0)});}
  function reportScore(data){data=data||{};return send({t:"score",score:+data.score,progress:+data.progress||0,done:false,result:data.result||""});}
  function finish(data){data=data||{};return send({t:"score",score:+data.score,progress:1,done:true,result:data.result||""});}
  function leave(){if(reconnectTimer)clearTimeout(reconnectTimer);reconnectUntil=0;send({t:"leave"});try{if(ws){ws.onclose=null;ws.close();}}catch(e){}ws=null;room=null;you=null;stopCountdown();render();emit("leave",{});}
  function state(){return{room:room,you:you,connected:!!(ws&&ws.readyState===1)};}
  A.multiplayer={create:create,join:join,matchmake:matchmake,ready:ready,start:start,sendGameEvent:sendGameEvent,reportScore:reportScore,finish:finish,leave:leave,on:on,state:state};

  var panel,notice,countTimer;
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function addUi(){
    var style=document.createElement("style");style.textContent="#aw2-open{position:fixed;left:10px;top:10px;z-index:9800;border:0;border-radius:999px;padding:9px 13px;background:#4f36b5;color:#fff;font:700 13px system-ui;box-shadow:0 4px 15px #0005}#aw2-panel{position:fixed;inset:0;z-index:12000;display:none;place-items:center;padding:12px;background:#080910d9;color:#f8f6ff;font:15px system-ui}#aw2-panel.on{display:grid}#aw2-card{width:min(520px,100%);max-height:92vh;overflow:auto;background:#17142a;border:1px solid #7565d2;border-radius:18px;padding:20px}#aw2-card h2{margin:0 0 8px}#aw2-card .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#aw2-card button,#aw2-card input,#aw2-card select{font:inherit;border-radius:8px;border:1px solid #7772;padding:9px}#aw2-card button{background:#e8702a;color:#fff;font-weight:700}#aw2-card button.alt{background:#35304d}#aw2-card button:disabled{opacity:.45}#aw2-players{margin:12px 0;line-height:1.8}#aw2-notice{min-height:22px;color:#ffd76a}#aw2-count{font-size:44px;text-align:center;color:#ffd76a}#aw2-results{margin-top:10px}#aw2-card label{display:grid;gap:4px;flex:1;min-width:120px;font-size:12px}#aw2-close{float:right}";document.head.appendChild(style);
    var open=document.createElement("button");open.id="aw2-open";open.textContent="👥 Multijoueur";open.onclick=openPanel;document.body.appendChild(open);
    panel=document.createElement("div");panel.id="aw2-panel";panel.innerHTML='<div id="aw2-card"><button class="alt" id="aw2-close" aria-label="Fermer">×</button><h2>AwemA Multiplayer</h2><div id="aw2-notice">Le jeu solo reste toujours disponible.</div><div id="aw2-count"></div><div id="aw2-setup"><div class="row"><label>Mode<select id="aw2-mode"></select></label><label>Minimum<input id="aw2-min" type="number"></label><label>Maximum<input id="aw2-max" type="number"></label></div><label style="display:block;margin-top:10px"><input id="aw2-auto" type="checkbox"> Démarrage automatique quand tous sont prêts</label><div class="row"><button id="aw2-quick">Match rapide</button><button id="aw2-create">Créer un salon</button></div><div class="row"><input id="aw2-code" maxlength="8" placeholder="Code du salon" style="flex:1"><button id="aw2-join">Rejoindre</button></div></div><div id="aw2-room" hidden><div id="aw2-meta"></div><div id="aw2-players"></div><div class="row"><button id="aw2-copy" class="alt">Copier l’invitation</button><button id="aw2-ready">Je suis prêt</button><button id="aw2-start">Lancer</button><button id="aw2-leave" class="alt">Quitter</button></div><div id="aw2-results"></div></div></div>';document.body.appendChild(panel);notice=panel.querySelector("#aw2-notice");
    var mode=panel.querySelector("#aw2-mode");adapter.modes.forEach(function(x){var o=document.createElement("option");o.value=x;o.textContent=x;mode.appendChild(o);});panel.querySelector("#aw2-min").value=adapter.minPlayers||2;panel.querySelector("#aw2-min").min=adapter.minPlayers||2;panel.querySelector("#aw2-max").value=adapter.maxPlayers||8;panel.querySelector("#aw2-max").max=adapter.maxPlayers||8;
    panel.querySelector("#aw2-close").onclick=closePanel;panel.querySelector("#aw2-create").onclick=function(){create(options());};panel.querySelector("#aw2-quick").onclick=function(){matchmake(options());};panel.querySelector("#aw2-join").onclick=function(){join(panel.querySelector("#aw2-code").value);};panel.querySelector("#aw2-ready").onclick=function(){var me=currentPlayer();ready(!(me&&me.ready));};panel.querySelector("#aw2-start").onclick=start;panel.querySelector("#aw2-leave").onclick=leave;panel.querySelector("#aw2-copy").onclick=copyInvite;
    var q=new URLSearchParams(location.search),code=q.get("room");if(q.get("multi")==="1"&&code){panel.querySelector("#aw2-code").value=code.toUpperCase();openPanel();notify("Invitation reçue. Vérifie le code puis appuie sur Rejoindre.");}
  }
  function options(){var min=+panel.querySelector("#aw2-min").value,max=+panel.querySelector("#aw2-max").value;return{mode:panel.querySelector("#aw2-mode").value,minPlayers:min,maxPlayers:max,autoStart:panel.querySelector("#aw2-auto").checked};}
  function openPanel(){panel.classList.add("on");render();}function closePanel(){panel.classList.remove("on");}
  function notify(s,bad){if(notice){notice.textContent=s||"";notice.style.color=bad?"#ff9b9b":"#ffd76a";}}
  function offline(){notify("Serveur indisponible. Salon fermé ; le mode solo reste jouable.",true);try{if(adapter.stop)adapter.stop("network");}catch(e){}room=null;render();}
  function currentPlayer(){return room&&room.players.filter(function(p){return p.uid===you;})[0];}
  function render(){if(!panel)return;var setup=panel.querySelector("#aw2-setup"),box=panel.querySelector("#aw2-room");setup.hidden=!!room;box.hidden=!room;if(!room)return;var host=room.players.filter(function(p){return p.uid===room.hostUid;})[0];panel.querySelector("#aw2-meta").innerHTML='<b>Salon '+esc(room.code)+'</b> · '+esc(room.mode)+'<br>Hôte : '+esc(host?host.name:"—")+' · '+room.players.filter(function(p){return p.connected;}).length+'/'+room.maxPlayers;panel.querySelector("#aw2-players").innerHTML=room.players.map(function(p){return'<div>'+(p.ready?'✅':'○')+' '+esc(p.name)+(p.uid===room.hostUid?' 👑':'')+(!p.connected?' — reconnexion…':'')+'</div>';}).join("");var me=currentPlayer();panel.querySelector("#aw2-ready").textContent=me&&me.ready?"Je ne suis plus prêt":"Je suis prêt";panel.querySelector("#aw2-start").hidden=room.hostUid!==you||room.autoStart;}
  function countdown(m){stopCountdown();var el=panel.querySelector("#aw2-count"),target=Date.now()+Math.max(0,m.at-(m.serverNow||Date.now()));countTimer=setInterval(function(){var n=Math.max(0,Math.ceil((target-Date.now())/1000));el.textContent=n||"GO !";if(!n)stopCountdown();},100);}
  function stopCountdown(){if(countTimer)clearInterval(countTimer);countTimer=null;if(panel){var e=panel.querySelector("#aw2-count");if(e)e.textContent="";}}
  function copyInvite(){if(!room)return;var u=new URL(location.href);u.searchParams.set("multi","1");u.searchParams.set("room",room.code);var s=u.toString();if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(function(){notify("Lien d’invitation copié.");},function(){prompt("Copie ce lien :",s);});else prompt("Copie ce lien :",s);}
  function results(list,done){if(!panel)return;panel.querySelector("#aw2-results").innerHTML=(done?"<b>Classement final</b>":"<b>Résultats en direct</b>")+(list||[]).map(function(x,i){return"<div>"+(i+1)+". "+esc(x.name)+" — "+esc(x.score)+(x.forfeit?" (forfait)":"")+"</div>";}).join("");if(done)openPanel();}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",addUi);else addUi();
})(typeof window!=="undefined"?window:this);
