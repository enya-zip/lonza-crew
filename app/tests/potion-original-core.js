(function (root) {
  var CAP = 4;
  var PALETTE = ['#e84393', '#00cec9', '#fdcb6e', '#00b894', '#0984e3', '#e17055', '#a29bfe', '#d63031'];
  function levelConfig(n) {
    var colors = Math.min(3 + Math.floor((n - 1) / 3), 8);
    return { colors: colors, tubes: colors + 2, cap: CAP };
  }
  function genLevel(n, rng) {
    var cfg = levelConfig(n), cap = cfg.cap;
    rng = rng || Math.random;
    var units = [];
    for (var c = 0; c < cfg.colors; c++) for (var i = 0; i < cap; i++) units.push(c);
    var state, ok = false;
    while (!ok) {
      for (var k = units.length - 1; k > 0; k--) {
        var j = Math.floor(rng() * (k + 1));
        var tmp = units[k]; units[k] = units[j]; units[j] = tmp;
      }
      state = [];
      for (var t = 0; t < cfg.colors; t++) state.push(units.slice(t * cap, t * cap + cap));
      ok = !state.some(function (tube) { return tube.every(function (u) { return u === tube[0]; }); });
    }
    for (var e = cfg.colors; e < cfg.tubes; e++) state.push([]);
    return state;
  }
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
  var api = { CAP: CAP, PALETTE: PALETTE, levelConfig: levelConfig, genLevel: genLevel, canPour: canPour, pour: pour, isSolved: isSolved, tubeSolved: tubeSolved, hasMoves: hasMoves };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PotionSort = api;
})(typeof window !== 'undefined' ? window : globalThis);

