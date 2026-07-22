const text = (v, max) => typeof v === "string" ? v.trim().slice(0, max) : "";
const integer = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi ? v : null;
const bool = v => typeof v === "boolean" ? v : null;

export function validateLobbyMessage(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const t = text(raw.t, 24);
  if (["create","matchmake"].includes(t)) {
    const minPlayers=integer(raw.minPlayers,2,8), maxPlayers=integer(raw.maxPlayers,2,8);
    if (!minPlayers || !maxPlayers || minPlayers>maxPlayers) return null;
    return { t, game:text(raw.game,24), mode:text(raw.mode,24), minPlayers, maxPlayers,
      autoStart:bool(raw.autoStart) ?? false, public: t==="matchmake" ? true : (bool(raw.public) ?? false),
      name:text(raw.name,18), uid:text(raw.uid,40) };
  }
  if (t==="join") return { t, roomCode:text(raw.roomCode,8).toUpperCase(), name:text(raw.name,18), uid:text(raw.uid,40) };
  if (t==="ready") return typeof raw.value==="boolean" ? {t,value:raw.value} : null;
  if (["start_request","leave"].includes(t)) return {t};
  if (t==="score") {
    if (!Number.isFinite(raw.score)) return null;
    return {t,score:raw.score,progress:Number.isFinite(raw.progress)?raw.progress:0,done:!!raw.done,result:text(raw.result,40)};
  }
  if (t==="game_event") {
    const seq=integer(raw.seq,0,1e9),tick=integer(raw.tick,0,1e9);
    if (seq===null||tick===null||!raw.event||typeof raw.event!=="object"||Array.isArray(raw.event)) return null;
    const encoded=JSON.stringify(raw.event); if(encoded.length>2048) return null;
    return {t,seq,tick,event:raw.event};
  }
  if (t==="state_hash") { const tick=integer(raw.tick,0,1e9),hash=text(raw.hash,64); return tick===null||!hash?null:{t,tick,hash}; }
  if (t==="snapshot") { const tick=integer(raw.tick,0,1e9), state=raw.state; if(tick===null||!state||JSON.stringify(state).length>16384)return null; return {t,tick,state}; }
  return null;
}
