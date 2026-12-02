// Adapted from official Potion Sort remix. Original canPour/pour/solved rules retained below.
export const meta={game:'Lonza · Lab Flow',minPlayers:1,maxPlayers:1};
const CAP=4;
  function canPour(state, from, to, cap) {
    if (from === to) return false;
    var a = state[from], b = state[to];
    if (!a.length || b.length >= cap) return false;
    if (!b.length) return true;
    return a[a.length - 1] === b[b.length - 1];
  }
  function pour(state, from, to, cap) {
    var s = state.map(function (t) { return t.slice(); });
    var a = s[from], b = s[to], color = a[a.length - 1], moved = 0;
    while (a.length && a[a.length - 1] === color && b.length < cap) { b.push(a.pop()); moved++; }
    return { state: s, moved: moved };
  }
  function tubeSolved(t, cap) { return t.length === cap && t.every(function (u) { return u === t[0]; }); }
  function isSolved(state, cap) {
    return state.every(function (t) { return !t.length || tubeSolved(t, cap); });
  }
  function hasMoves(state, cap) {
    for (var i = 0; i < state.length; i++) {
      if (tubeSolved(state[i], cap)) continue;
      for (var j = 0; j < state.length; j++) if (canPour(state, i, j, cap)) return true;
    }
    return false;
  }

const LEVELS=[[[1, 1, 2, 0], [1, 1, 2, 2], [2, 0, 0, 0], [], []], [[1, 1, 0, 1], [2, 2, 0, 0], [2, 2, 0, 1], [], []], [[2, 0, 1, 1], [2, 1, 2, 0], [1, 0, 0, 2], [], []], [[3, 0, 0, 1], [2, 1, 3, 3], [1, 2, 1, 2], [0, 3, 2, 0], [], []], [[0, 3, 3, 0], [1, 3, 2, 3], [2, 1, 0, 1], [1, 2, 0, 2], [], []], [[0, 2, 0, 1], [1, 2, 1, 3], [0, 3, 1, 3], [3, 2, 2, 0], [], []], [[3, 2, 3, 4], [1, 1, 0, 3], [4, 0, 4, 0], [2, 1, 3, 4], [0, 2, 1, 2], [], []], [[3, 1, 0, 4], [2, 1, 0, 0], [3, 3, 2, 4], [0, 4, 1, 2], [1, 2, 3, 4], [], []], [[3, 2, 0, 0], [4, 1, 4, 0], [1, 2, 2, 2], [1, 3, 3, 4], [3, 4, 1, 0], [], []], [[5, 1, 1, 2], [4, 4, 1, 0], [2, 5, 0, 2], [4, 2, 3, 0], [3, 5, 5, 3], [0, 1, 4, 3], [], []], [[0, 3, 2, 2], [4, 4, 0, 3], [4, 4, 5, 1], [5, 3, 2, 1], [1, 5, 3, 0], [2, 0, 1, 5], [], []], [[2, 5, 0, 1], [1, 1, 0, 3], [3, 5, 3, 4], [2, 1, 2, 4], [4, 0, 0, 3], [5, 5, 4, 2], [], []], [[3, 4, 6, 1], [4, 0, 4, 6], [3, 4, 2, 1], [2, 0, 1, 2], [3, 6, 5, 5], [0, 6, 3, 0], [1, 5, 2, 5], [], []], [[4, 2, 1, 5], [0, 3, 2, 6], [6, 3, 4, 0], [0, 2, 5, 1], [5, 6, 6, 1], [2, 4, 0, 3], [3, 4, 5, 1], [], []], [[5, 1, 6, 0], [1, 2, 6, 1], [0, 2, 4, 2], [1, 6, 0, 0], [4, 5, 3, 3], [4, 4, 6, 5], [5, 3, 2, 3], [], []], [[1, 1, 4, 1], [4, 4, 2, 2], [3, 6, 0, 5], [0, 0, 5, 0], [2, 6, 2, 3], [5, 6, 3, 5], [7, 4, 6, 7], [1, 3, 7, 7], [], []], [[6, 5, 1, 1], [2, 2, 0, 0], [4, 0, 7, 5], [6, 5, 0, 3], [4, 3, 4, 1], [5, 6, 7, 1], [7, 3, 7, 6], [4, 2, 3, 2], [], []], [[6, 0, 7, 1], [3, 1, 2, 3], [0, 4, 2, 7], [6, 2, 1, 4], [4, 0, 5, 4], [6, 7, 5, 3], [0, 3, 5, 2], [6, 1, 7, 5], [], []]];
export function setup(players){return{version:3,owner:players[0],phase:'home',level:1,tubes:[],history:[],moves:0,undos:0,score:0,seq:0}}
export function validateAction(s,p,a){const no=error=>({ok:false,error});if(!s||!a||typeof a!=='object'||p!==s.owner)return no('Ungültiger Spielzug.');if(a.type==='start')return s.phase==='home'&&Number.isInteger(a.level)&&a.level>=1&&a.level<=LEVELS.length?{ok:true}:no('Ungültiges Level.');if(s.phase!=='active')return no('Das Level läuft nicht.');if(a.type==='undo')return s.history.length>0&&s.undos<5?{ok:true}:no('Kein Schritt zum Rückgängigmachen.');if(a.type==='pour')return Number.isInteger(a.from)&&Number.isInteger(a.to)&&a.from>=0&&a.to>=0&&a.from<s.tubes.length&&a.to<s.tubes.length&&canPour(s.tubes,a.from,a.to,CAP)?{ok:true}:no('Nur gleiche Proben oder ein leeres Glas passen.');return no('Ungültiger Spielzug.')}
export function applyAction(s,p,a){if(!validateAction(s,p,a).ok)return s;if(a.type==='start')return{...s,phase:'active',level:a.level,tubes:LEVELS[a.level-1].map(t=>t.slice()),seq:s.seq+1};if(a.type==='undo')return{...s,tubes:s.history.at(-1).map(t=>t.slice()),history:s.history.slice(0,-1),undos:s.undos+1,seq:s.seq+1};const tubes=pour(s.tubes,a.from,a.to,CAP).state,moves=s.moves+1,done=isSolved(tubes,CAP);return{...s,tubes,history:[...s.history.slice(-4),s.tubes.map(t=>t.slice())],moves,seq:s.seq+1,phase:done?'final':'active',score:done?Math.max(100,1000+s.level*100-moves*15-s.undos*20):0}}
export function isGameOver(s){return{over:s?.phase==='final',...(s?.phase==='final'?{winner:s.owner}: {})}}
export function viewFor(s){return JSON.parse(JSON.stringify(s))}
