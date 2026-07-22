export const MULTIPLAYER_GAMES = Object.freeze({
  voraces: { modes:["duel","ffa"], min:2, max:8, scoreMax:100000, transport:"voraces", sharedState:true },
  harmattan: { modes:["survival-race"], min:2, max:8, scoreMax:86400, transport:"lobby", sharedState:false },
  petitpoteau: { modes:["duel"], min:2, max:2, scoreMax:100, transport:"lobby", sharedState:true },
  tamtam: { modes:["duel","score-race"], min:2, max:8, scoreMax:600000, transport:"tamtam", sharedState:false },
  banco: { modes:["score-race"], min:2, max:8, scoreMax:100000, transport:"lobby", sharedState:false },
  sables: { modes:["lockstep-rts"], min:2, max:4, scoreMax:1000000, transport:"lobby", sharedState:true },
  lignees: { modes:["async"], min:2, max:6, scoreMax:100000, transport:"lignees", sharedState:true },
  echecs: { modes:["duel"], min:2, max:2, scoreMax:1, transport:"chess", sharedState:true },
  oware: { modes:["duel"], min:2, max:2, scoreMax:48, transport:"chess", sharedState:true },
  awale: { modes:["score-race"], min:2, max:8, scoreMax:2000000, transport:"lobby", sharedState:false }
});

export function gameConfig(game, mode) {
  const cfg = MULTIPLAYER_GAMES[game];
  return cfg && cfg.modes.includes(mode) ? cfg : null;
}
