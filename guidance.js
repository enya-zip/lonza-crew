const symbols = ['Kreis', 'Dreieck', 'Quadrat'];
const control = (type, key, value) => '[data-action="' + type + '"]' + (key ? '[data-' + key + '="' + value + '"]' : '');
const parts = ['vier Bohrungen, glatte Kanten und keinen Riss', 'einen Riss', 'eine fehlende Bohrung', 'eine beschädigte Kante'];
const num = value => Number.isFinite(value) ? value : 0;
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

export function getGuide(s) {
  const t = s.task || {}, g = s.station;
  const guides = [
    { goal: 'Ordne ' + t.labs + ' Proben richtig zu.', steps: ['Tippe unten auf eine Probe.', 'Tippe oben auf die Ablage mit demselben Symbol.', 'Nach drei Proben folgt die nächste Serie. Ordne alle zu.'], detail: 'Du kannst eine Probe auch direkt auf die passende Ablage ziehen.' },
    { goal: 'Wiederhole die Folge aus ' + (t.sequence || []).length + ' Signalen.', steps: ['Schau zuerst zu, welche Felder aufleuchten.', 'Warte, bis JETZT DU erscheint.', 'Tippe dieselben Felder in derselben Reihenfolge an.'], detail: 'Bei einem Fehler wird dir die ganze Folge nochmals gezeigt.' },
    { goal: 'Setze drei Zahnräder richtig ein.', steps: ['Beobachte den bewegten Zeiger.', 'Tippe auf EINSETZEN, sobald er im hellen Zielbereich steht.', 'Triff dreimal. Der Zielbereich verschiebt sich nach jedem Treffer.'] },
    { goal: 'Sortiere ' + (t.cargo || []).length + ' Lieferungen richtig.', steps: ['Schau auf das Symbol der Kiste.', 'Tippe auf die Ablage mit demselben Symbol.', 'Prüfe bei jeder neuen Kiste die Ablagen: Ihre Symbole wechseln.'], detail: 'Jede Kiste hat eine eigene kurze Zeitvorgabe.' },
    { goal: 'Fülle drei Proben bis zur Markierung.', steps: ['Halte HALTEN ZUM DOSIEREN gedrückt.', 'Beobachte die steigende Flüssigkeit.', 'Lass los, sobald die Füllmenge im markierten Bereich liegt.'], detail: 'Du darfst höchstens 5 Einheiten über oder unter dem SOLL-Wert liegen.' },
    { goal: 'Finde dreimal die passende Zelle.', steps: ['Schau dir das Muster oben an.', 'Vergleiche die Form und die Anzahl Punkte im Inneren.', 'Tippe unten auf die Zelle, die genau gleich aussieht.'] },
    { goal: 'Bestücke die drei leeren Rotorplätze.', steps: ['Schau auf das Gewicht direkt gegenüber einem leeren Platz.', 'Wähle unten genau dieses Gewicht.', 'Tippe auf den leeren Platz. Fülle so alle drei Plätze.'] },
    { goal: 'Verbinde IN mit OUT.', steps: ['Tippe auf ein Rohrstück, um es zu drehen.', 'Lass die Rohrenden ohne Unterbruch aneinander anschliessen.', 'Verbinde den Eingang links oben mit dem Ausgang rechts unten.'], detail: 'Jeder Tipp dreht ein Rohrstück um eine Vierteldrehung.' },
    { goal: 'Bring alle neun Felder zum Leuchten.', steps: ['Tippe auf ein Feld.', 'Es schaltet sich selbst und seine Nachbarn oben, unten, links und rechts um.', 'Plane deine Tipps so, dass am Ende alle neun Felder hell sind.'], detail: 'Helle Felder werden dunkel, dunkle werden hell. Diagonale Nachbarn bleiben gleich.' },
    { goal: 'Sammle drei Sekunden im Druck-Zielbereich.', steps: ['Tippe auf PUMPE +, um den Druck zu erhöhen.', 'Tippe auf VENTIL −, um ihn zu senken.', 'Halte den Wert zwischen 42 und 58, bis der Zeitbalken voll ist.'], detail: 'Die Zeit im Zielbereich wird zusammengezählt. Die Knöpfe reagieren auf einzelne Tipps.' },
    { goal: 'Bestätige drei passende Messungen.', steps: ['Ziehe den Regler zum angezeigten SOLL-Wert.', 'Stelle mit − 0.1 und + 0.1 genau nach.', 'Tippe auf MASS BESTÄTIGEN. Erlaubt sind höchstens 0.3 mm Abweichung.'] },
    { goal: 'Sammle beide Pakete und fahre zum ZIEL.', steps: ['Bewege den Stapler mit den vier Richtungstasten.', 'Fahre über beide Pakete, um sie einzusammeln. Umfahre die Regale.', 'Fahre erst mit beiden Paketen zum Feld ZIEL.'] },
    { goal: 'Prüfe sechs Bauteile richtig.', steps: ['Prüfe: vier Bohrungen, glatte Kanten, kein Riss?', 'Bei einem Fehler tippst du auf AUSSORTIEREN.', 'Ist alles in Ordnung, tippst du auf FREIGEBEN. Prüfe alle sechs Teile.'] },
    { goal: 'Triff sechs Impulse im richtigen Moment.', steps: ['Beobachte die Impulse in den drei Spuren.', 'Warte, bis ein Impuls die helle Linie erreicht.', 'Tippe genau dann auf LINKS, MITTE oder RECHTS unter seiner Spur.'], detail: 'Die Knöpfe gehören jeweils zur Spur direkt darüber.' },
    { goal: 'Erreiche beide SOLL-Werte genau.', steps: ['Mit + und − änderst du die Mengen A, B und C.', 'A gibt X +2, B gibt Y +3. C gibt beiden Werten +1.', 'Stimmen X und Y genau, tippe auf MISCHUNG PRÜFEN.'] },
    { goal: 'Finde alle sechs Proben-Paare.', steps: ['Tippe auf zwei verdeckte Karten.', 'Gleiche Codes bleiben aufgedeckt. Merke dir die anderen Plätze.', 'Finde alle sechs Paare, bis jede Karte offen bleibt.'], detail: 'Verschiedene Karten drehen sich wieder um. Dafür verlierst du keinen Versuch.' },
    { goal: 'Lenke den Laser zum SENSOR.', steps: ['Tippe auf einen Spiegel, um ihn zu drehen.', 'Beobachte den Laserweg und lenke ihn zum SENSOR unten rechts.', 'Leuchtet der Sensor, tippe auf STRAHL PRÜFEN.'] },
    { goal: 'Verstaue sechs Zweier-Pakete.', steps: ['Wähle mit QUER / HOCH die Ausrichtung.', 'Tippe auf das Startfeld. Das zweite Feld liegt rechts oder darunter.', 'Fülle alle freien Felder. Mit RÜCKGÄNGIG entfernst du das letzte Paket.'], detail: 'Jedes Paket braucht zwei benachbarte freie Felder. Dunkle Felder sind gesperrt.' },
    { goal: 'Finde den geheimen dreistelligen Code.', steps: ['Tippe auf eine Ziffer: Sie wechselt zwischen 0, 1, 2 und 3.', 'Tippe auf CODE PRÜFEN und lies die Hinweise darunter.', 'Ändere den Code, bis alle drei Ziffern am richtigen Platz stehen.'], detail: 'PLATZ RICHTIG zählt richtig platzierte Ziffern. ZAHL RICHTIG zählt passende Ziffern am falschen Platz. Zahlen dürfen mehrfach vorkommen.' },
    { goal: 'Ergänze drei Zahlenreihen richtig.', steps: ['Vergleiche die Zahlen von links nach rechts.', 'Finde heraus, wie sich die Zahlen verändern.', 'Tippe auf die Antwort, die in die Lücke passt. Löse alle drei Reihen.'] },
    { goal: 'Benutze alle acht Leitungen genau einmal.', steps: ['Du startest bei Punkt 1. Tippe auf einen direkt verbundenen Punkt.', 'Benutze jede Leitung nur einmal. Helle Leitungen sind schon benutzt.', 'Verbinde so alle acht Leitungen und ende bei Punkt 2.'], detail: 'Du darfst Punkte mehrmals besuchen. LETZTEN SCHRITT ZURÜCK korrigiert deinen Weg.' },
    { goal: 'Fahre mit dem Roboter über das Paket zum ZIEL.', steps: ['VOR fährt ein Feld in Blickrichtung.', 'DREH LINKS und DREH RECHTS drehen um 90°, ohne vorwärtszufahren.', 'Plane höchstens zwölf Befehle. Tippe auf STARTEN und erreiche das ZIEL mit Paket.'], detail: 'LÖSCHEN entfernt den letzten Befehl. Achte nach jeder Drehung auf die neue Blickrichtung.' },
    { goal: 'Lege die orange Welle genau auf die Vorlage.', steps: ['FREQUENZ verändert die Anzahl Wellen. STÄRKE verändert ihre Höhe.', 'PHASE verschiebt die Welle seitlich. Stelle mit + und − ein.', 'Deckt sich Orange mit Türkis, tippe auf ABGLEICH PRÜFEN.'], detail: 'Deine Welle ist gestrichelt. Die durchgezogene Welle ist die Vorlage.' },
    { goal: 'Fange sechs helle Kisten und weiche roten aus.', steps: ['Tippe auf LINKS, MITTE oder RECHTS, um den Fänger zu bewegen.', 'Stelle ihn unter helle LC-Kisten.', 'Bei roten Kisten mit × wählst du eine andere Spur. Fange sechs helle Kisten.'], detail: 'Nach einer verpassten hellen oder gefangenen roten Kiste beginnt die Folge nochmals.' },
    { goal: 'Verbinde alle sechs Stationen im Budget.', steps: ['Die Zahlen auf den Leitungen zeigen ihre Kosten.', 'Tippe auf eine Zahl, um diese Leitung ein- oder auszuschalten.', 'Alle Stationen müssen zusammenhängen. Halte das Budget ein und tippe NETZ PRÜFEN.'], detail: 'Du brauchst einen gemeinsamen Weg zwischen allen Stationen. Zusätzliche Leitungen kosten ebenfalls.' }
  ];
  return guides[g] || { goal: 'Löse die Aufgabe.', steps: ['Schau dir das Spielfeld an.', 'Nutze die beschrifteten Knöpfe.', 'Erreiche das angezeigte Ziel.'] };
}

export function liveCue(s, selected = null) {
  const t = s.task || {}, w = s.work || {}, p = num(s.progress);
  if (s.mode === 'clear') return s.failed ? 'Die Zeit für diesen Auftrag ist abgelaufen.' : 'Geschafft. Du entscheidest, wann es weitergeht.';
  switch (s.station) {
    case 0: return selected === null ? 'Tippe unten auf eine Probe.' : 'Tippe oben auf die Ablage mit ' + symbols[t.order[selected]] + '.';
    case 1: return s.age < t.sequence.length * t.beat + 500 ? 'Nur zuschauen: Merke dir die Reihenfolge der Lichter.' : 'Jetzt du: Tippe Signal ' + (p + 1) + ' von ' + t.sequence.length + '.';
    case 2: return 'Tippe EINSETZEN, wenn der Zeiger im hellen Bereich steht.';
    case 3: return 'Tippe auf die Ablage mit ' + symbols[t.cargo[p]] + '. Schau auf das Symbol.';
    case 4: {
      const target = t.targets[p], fill = num(w.fill);
      if (!w.holding) return 'Halte den Dosierknopf gedrückt. Ziel: ' + target + ' Einheiten.';
      if (fill < target - 5) return 'Weiter gedrückt halten. Bei der Markierung loslassen.';
      return fill <= target + 5 ? 'Jetzt loslassen: Die Füllmenge liegt im Zielbereich.' : 'Zu viel eingefüllt. Lass los und versuche es nochmals.';
    }
    case 5: return 'Vergleiche Form und Punkte. Tippe auf die gleiche Zelle wie oben.';
    case 6: return 'Wähle unten ein Gewicht, dann seinen leeren Platz direkt gegenüber.';
    case 7: return 'Tippe zum Drehen. Baue eine lückenlose Leitung von IN nach OUT.';
    case 8: return 'Ein Tipp schaltet das Feld und seine direkten Nachbarn um.';
    case 9: return w.pressure < 42 ? 'Druck zu niedrig: Tippe auf PUMPE +.' : w.pressure > 58 ? 'Druck zu hoch: Tippe auf VENTIL −.' : 'Im Zielbereich. Regle nach, damit der Wert zwischen 42 und 58 bleibt.';
    case 10: return Math.abs(w.measure - t.measures[p]) <= 3 ? 'Das Mass passt. Tippe auf MASS BESTÄTIGEN.' : 'Stelle den SOLL-Wert ein. + 0.1 und − 0.1 helfen beim Feineinstellen.';
    case 11: return w.collected.length < 2 ? 'Fahre über ' + (2 - w.collected.length === 1 ? 'das letzte Paket' : 'beide Pakete') + '.' : 'Beide Pakete dabei. Fahre zum ZIEL.';
    case 12: return 'Fehler gefunden? AUSSORTIEREN. Vier Bohrungen und keine Schäden? FREIGEBEN.';
    case 13: return 'Tippe den Knopf unter dem Impuls, sobald er die helle Linie erreicht.';
    case 14: return formulaMatches(s) ? 'Beide Werte stimmen. Tippe auf MISCHUNG PRÜFEN.' : 'Ändere A, B und C mit + / −, bis X und Y ihren SOLL-Wert erreichen.';
    case 15: return w.open.length === 2 ? 'Merke dir beide Codes. Die Karten drehen sich gleich wieder um.' : w.open.length === 1 ? 'Tippe auf die zweite Karte mit demselben Code.' : 'Decke zwei Karten auf und suche gleiche Codes.';
    case 16: return w.beam.ok ? 'Der Sensor leuchtet. Tippe auf STRAHL PRÜFEN.' : 'Tippe auf einen Spiegel und verfolge den neuen Laserweg.';
    case 17: return w.vertical ? 'HOCH: Tippe auf das obere von zwei freien Feldern.' : 'QUER: Tippe auf das linke von zwei freien Feldern.';
    case 18: return 'Ziffer antippen, dann CODE PRÜFEN. Nutze die Hinweise darunter.';
    case 19: return 'Welche Zahl passt ins Muster? Tippe auf eine Antwort.';
    case 20: return 'Du bist bei ' + (w.route.at(-1) + 1) + '. Tippe auf einen Nachbarn über eine unbenutzte Leitung.';
    case 21: return w.running ? 'Der Roboter führt dein Programm aus. Beobachte seine Blickrichtung.' : 'Plane VOR und Drehungen. Danach STARTEN tippen.';
    case 22: return same(w.wave, t.wave) ? 'Die Wellen passen. Tippe auf ABGLEICH PRÜFEN.' : 'Gleiche Anzahl, Höhe und seitliche Lage der Wellen an.';
    case 23: return w.item % 3 === 2 ? 'Rote Kiste mit ×: Wechsle auf eine andere Spur.' : 'Helle LC-Kiste: Stelle den Fänger darunter.';
    case 24: return 'Leitungen über ihre Kostenzahl wählen. Budget beachten, dann NETZ PRÜFEN.';
    default: return 'Folge der Anleitung über dem Spielfeld.';
  }
}

function formulaMatches(s) {
  const [a, b, c] = s.work.doses;
  return 2 * a + c === s.task.goals[0] && 3 * b + c === s.task.goals[1];
}
function formulaPlan(s) {
  let best = null, distance = Infinity;
  for (let c = 0; c <= 9; c++) {
    const a = (s.task.goals[0] - c) / 2, b = (s.task.goals[1] - c) / 3;
    if (![a, b].every(v => Number.isInteger(v) && v >= 0 && v <= 9)) continue;
    const amounts = [a, b, c], d = amounts.reduce((sum, v, i) => sum + Math.abs(v - s.work.doses[i]), 0);
    if (d < distance) { distance = d; best = amounts; }
  }
  return best;
}
const switchCache = new Map();
function switchStep(bits) {
  const key = bits.join('');
  if (switchCache.has(key)) return switchCache.get(key);
  let best = null, fewest = 10;
  for (let mask = 0; mask < 512; mask++) {
    const trial = [...bits], selected = [];
    for (let k = 0; k < 9; k++) if (mask & (1 << k)) {
      selected.push(k);
      for (let i = 0; i < 9; i++) if (i === k || Math.abs(Math.floor(i / 3) - Math.floor(k / 3)) + Math.abs(i % 3 - k % 3) === 1) trial[i] = 1 - trial[i];
    }
    if (selected.length < fewest && trial.every(Boolean)) { fewest = selected.length; best = selected[0] ?? null; }
  }
  switchCache.set(key, best); return best;
}
function warehouseStep(s) {
  const goals = s.task.pickups.filter(i => !s.work.collected.includes(i));
  if (!goals.length) goals.push(24);
  const queue = [[s.work.pos, []]], visited = new Set([s.work.pos]);
  for (let q = 0; q < queue.length; q++) {
    const [pos, path] = queue[q];
    if (goals.includes(pos)) return path[0] ?? null;
    const r = Math.floor(pos / 5), c = pos % 5;
    for (let dir = 0; dir < 4; dir++) {
      const nr = r + [-1, 0, 1, 0][dir], nc = c + [0, 1, 0, -1][dir], next = nr * 5 + nc;
      if (nr < 0 || nr > 4 || nc < 0 || nc > 4 || s.task.walls.includes(next) || visited.has(next)) continue;
      visited.add(next); queue.push([next, [...path, dir]]);
    }
  }
  return null;
}
function laserReaches(mirrors) {
  let k = 0, dir = 1; const visited = new Set();
  for (let step = 0; step < 80; step++) {
    const key = k * 4 + dir;
    if (k < 0 || k >= 16 || visited.has(key)) return false;
    visited.add(key);
    if (mirrors[k] === 0) dir = [1, 0, 3, 2][dir];
    if (mirrors[k] === 1) dir = [3, 2, 1, 0][dir];
    const r = Math.floor(k / 4) + [-1, 0, 1, 0][dir], c = k % 4 + [0, 1, 0, -1][dir];
    if (r < 0 || r > 3 || c < 0 || c > 3) return r === 4 && c === 3;
    k = r * 4 + c;
  }
  return false;
}
function mirrorStep(s) {
  let best = null, fewest = 6; const slots = s.task.mirrorSlots;
  for (let mask = 0; mask < 2 ** slots.length; mask++) {
    const mirrors = [...s.work.mirrors]; let changes = 0, first = null;
    slots.forEach((slot, i) => { const v = (mask >> i) & 1; if (v !== mirrors[slot]) { changes++; if (first === null) first = slot; } mirrors[slot] = v; });
    if (changes < fewest && laserReaches(mirrors)) { best = first; fewest = changes; }
  }
  return best;
}
function packingStep(s) {
  const filled = new Set([...s.task.holes, ...s.work.packs.flat()]);
  function fill(used) {
    let start = 0; while (start < 16 && used.has(start)) start++;
    if (start === 16) return [];
    for (const vertical of [false, true]) {
      const other = start + (vertical ? 4 : 1);
      if (other >= 16 || (!vertical && start % 4 === 3) || used.has(other)) continue;
      const next = new Set(used); next.add(start); next.add(other);
      const tail = fill(next);
      if (tail !== null) return [{ start, vertical }, ...tail];
    }
    return null;
  }
  return fill(filled);
}
function routeStep(s) {
  const used = new Set(s.work.used), edges = s.task.edges;
  function walk(at, taken) {
    if (taken.size === edges.length) return [];
    for (let i = 0; i < edges.length; i++) {
      if (taken.has(i)) continue;
      const [a, b] = edges[i], next = a === at ? b : b === at ? a : null;
      if (next === null) continue;
      const nextTaken = new Set(taken); nextTaken.add(i);
      const tail = walk(next, nextTaken);
      if (tail !== null) return [next, ...tail];
    }
    return null;
  }
  return walk(s.work.route.at(-1), used);
}
function robotMove(s, robot, command) {
  const next = { ...robot };
  if (command === 1) next.heading = (next.heading + 3) % 4;
  else if (command === 2) next.heading = (next.heading + 1) % 4;
  else {
    const r = Math.floor(next.pos / 4) + [-1, 0, 1, 0][next.heading], c = next.pos % 4 + [0, 1, 0, -1][next.heading];
    if (r < 0 || r > 3 || c < 0 || c > 3 || s.task.walls.includes(r * 4 + c)) return null;
    next.pos = r * 4 + c; if (next.pos === s.task.pickup) next.collected = true;
  }
  return next;
}
function robotProgram(s) {
  let robot = { pos: 12, heading: 0, collected: false };
  for (let i = 0; i < s.work.program.length; i++) {
    robot = robotMove(s, robot, s.work.program[i]);
    if (!robot) return { error: i + 1 };
  }
  return robot;
}
function robotStep(s) {
  const robot = robotProgram(s);
  if (robot.error) return { type: 'programUndo' };
  if (robot.pos === s.task.goal && robot.collected) return { type: 'programRun' };
  const key = r => r.pos + ':' + r.heading + ':' + r.collected;
  const queue = [[robot, []]], visited = new Set([key(robot)]), remaining = 12 - s.work.program.length;
  for (let q = 0; q < queue.length; q++) {
    const [current, path] = queue[q];
    if (current.pos === s.task.goal && current.collected) return { type: 'command', command: path[0] };
    if (path.length >= remaining) continue;
    for (let command = 0; command < 3; command++) {
      const next = robotMove(s, current, command); if (!next || visited.has(key(next))) continue;
      visited.add(key(next)); queue.push([next, [...path, command]]);
    }
  }
  return s.work.program.length ? { type: 'programUndo' } : null;
}
function network(s, links = s.work.links) {
  const groups = [0, 1, 2, 3, 4, 5]; let cost = 0;
  for (const i of links) {
    const [a, b] = s.task.edges[i], from = groups[b], to = groups[a];
    for (let j = 0; j < groups.length; j++) if (groups[j] === from) groups[j] = to;
    cost += s.task.weights[i];
  }
  return { connected: groups.every(v => v === groups[0]), cost };
}
function networkStep(s) {
  let best = null, fewest = 8;
  for (let mask = 0; mask < 2 ** s.task.edges.length; mask++) {
    const links = s.task.edges.flatMap((_, i) => mask & (1 << i) ? [i] : []), result = network(s, links);
    if (!result.connected || result.cost > s.task.budget) continue;
    const changes = s.task.edges.flatMap((_, i) => links.includes(i) !== s.work.links.includes(i) ? [i] : []);
    if (changes.length < fewest) { fewest = changes.length; best = changes[0] ?? null; }
  }
  return best;
}

// Only the unscored practice may reveal a correct move. This never performs it.
export function trainingTarget(s, selected = null) {
  if (!s.practice || s.mode !== 'active') return null;
  const t = s.task, w = s.work, p = s.progress;
  switch (s.station) {
    case 0: {
      const source = selected === null ? t.order.findIndex((_, i) => !s.done.includes(i)) : selected;
      return source < 0 ? null : selected === null ? '[data-source="' + source + '"]' : '[data-slot="' + t.order[source] + '"]';
    }
    case 1: return s.age >= t.sequence.length * t.beat + 500 ? '[data-pad="' + t.sequence[p] + '"]' : null;
    case 2: { const phase = s.age % t.speed / t.speed, position = phase < .5 ? phase * 2 : 2 - phase * 2; return Math.abs(position - t.target) <= t.window ? '[data-do="fit"]' : null; }
    case 3: return '[data-dock="' + t.docks.indexOf(t.cargo[p]) + '"]';
    case 4: return '[data-pour]';
    case 5: return control('cell', 'cell', t.cells.indexOf(t.find));
    case 6: { const slot = w.weights.findIndex((v, i) => i >= 3 && !v); if (slot < 0) return null; const weight = t.weights[slot - 3]; return w.selected === weight ? control('rotor', 'slot', slot) : control('weight', 'weight', weight); }
    case 7: { const i = w.pipes.findIndex((v, k) => v !== t.solution[k]); return i < 0 ? null : control('pipe', 'cell', i); }
    case 8: { const i = switchStep(w.bits); return i === null ? null : control('switch', 'cell', i); }
    case 9: return w.pressure < 42 ? control('pressure', 'dir', 1) : w.pressure > 54 ? control('pressure', 'dir', -1) : null;
    case 10: { const d = t.measures[p] - w.measure; return Math.abs(d) <= 3 ? control('calibrate') : Math.abs(d) > 10 ? '#measure' : control('nudge', 'dir', Math.sign(d)); }
    case 11: { const dir = warehouseStep(s); return dir === null ? null : control('move', 'dir', dir); }
    case 12: return control('inspect', 'reject', t.parts[p] > 0);
    case 13: return Math.abs(s.age - t.times[p]) <= t.hitWindow ? control('rhythm', 'lane', t.notes[p]) : null;
    case 14: { const target = formulaPlan(s); if (!target) return null; const i = target.findIndex((v, k) => v !== w.doses[k]); return i < 0 ? control('mix') : control('dose', 'reagent', i) + '[data-dir="' + Math.sign(target[i] - w.doses[i]) + '"]'; }
    case 15: { if (w.open.length === 2) return null; const i = w.open.length ? t.cards.findIndex((v, k) => k !== w.open[0] && !w.matched.includes(k) && v === t.cards[w.open[0]]) : t.cards.findIndex((_, k) => !w.matched.includes(k)); return i < 0 ? null : control('pair', 'cell', i); }
    case 16: { if (w.beam.ok) return control('laserCheck'); const i = mirrorStep(s); return i === null ? null : control('mirror', 'cell', i); }
    case 17: { const plan = packingStep(s); if (plan === null) return w.packs.length ? control('packUndo') : null; if (!plan.length) return null; return w.vertical === plan[0].vertical ? control('pack', 'cell', plan[0].start) : control('orient'); }
    case 18: { const i = w.code.findIndex((v, k) => v !== t.code[k]); return i < 0 ? control('codeCheck') : control('dial', 'slot', i); }
    case 19: { const q = t.series[p]; return q ? control('series', 'choice', q.options.indexOf(q.answer)) : null; }
    case 20: { const path = routeStep(s); return path === null ? w.used.length ? control('routeUndo') : null : path.length ? control('route', 'node', path[0]) : null; }
    case 21: { if (w.running) return null; const step = robotStep(s); return !step ? null : step.type === 'command' ? control('command', 'command', step.command) : control(step.type); }
    case 22: { const i = w.wave.findIndex((v, k) => v !== t.wave[k]); return i < 0 ? control('waveCheck') : control('wave', 'knob', i) + '[data-dir="' + Math.sign(t.wave[i] - w.wave[i]) + '"]'; }
    case 23: { const hazard = w.item % 3 === 2, lane = t.lanes[w.item]; if (hazard) return w.lane === lane ? control('catchLane', 'lane', (lane + 1) % 3) : null; return w.lane === lane ? null : control('catchLane', 'lane', lane); }
    case 24: { const n = network(s); if (n.connected && n.cost <= t.budget) return control('networkCheck'); const i = networkStep(s); return i === null ? null : control('link', 'edge', i); }
    default: return null;
  }
}

export function errorCue(s, action = {}) {
  const t = s.task || {}, w = s.work || {}, p = num(s.progress), g = s.station;
  if (action.type === 'tick') {
    if (g === 13 && s.age + num(action.dt) > t.times[p] + t.hitWindow) return 'Impuls verpasst. Die Folge beginnt nochmals. Tippe an der hellen Linie.';
    if (g === 23) return w.item % 3 === 2 ? 'Rote Kiste gefangen. Wechsle davor auf eine andere Spur. Die Folge beginnt neu.' : 'Helle Kiste verpasst. Stelle den Fänger darunter. Die Folge beginnt neu.';
    if (g === 21 && w.running) { const r = robotProgram(s); return r.error ? 'Befehl ' + r.error + ' fährt gegen ein Hindernis oder an den Rand. Prüfe die Blickrichtung.' : !r.collected ? 'Das Programm hat das Paket nicht eingesammelt. Plane den Weg über das Paket.' : 'Das Programm endet noch nicht am ZIEL. Ergänze oder ändere die letzten Befehle.'; }
    if (g === 9 && (w.pressure <= 10 || w.pressure >= 85)) return w.pressure > 50 ? 'Der Druck war zu hoch. Nutze VENTIL − früher.' : 'Der Druck war zu niedrig. Nutze PUMPE +.';
    if (!s.practice && g === 3 && s.parcelAge + num(action.dt) >= t.parcelLimit) return 'Für diese Kiste war die Zeit um. Tippe schneller auf ihr passendes Symbol.';
    return 'Die Zeit für diesen Auftrag ist abgelaufen. Übe ihn bei Bedarf ohne Zeitlimit.';
  }
  switch (g) {
    case 0: return 'Die Symbole passen nicht zusammen. Wähle oben dasselbe Symbol wie auf deiner Probe.';
    case 1: return 'Das war nicht das nächste Signal. Schau dir die ganze Folge nochmals an.';
    case 2: return 'Der Zeiger war ausserhalb des Zielbereichs. Tippe erst, wenn er darin steht.';
    case 3: return 'Diese Ablage hat ein anderes Symbol. Nach jeder Kiste wechseln die Plätze.';
    case 4: return w.fill < t.targets[p] - 5 ? 'Noch zu wenig. Halte den Knopf beim nächsten Versuch etwas länger.' : 'Zu viel eingefüllt. Lass beim nächsten Versuch früher los.';
    case 5: return 'Form oder Punktzahl stimmen nicht. Vergleiche beides mit dem Muster oben.';
    case 6: return Number.isInteger(action.slot) && action.slot >= 3 ? 'Gegenüber liegen ' + t.weights[action.slot - 3] + ' g. Wähle genau dieses Gewicht.' : 'Gegenüber müssen gleich schwere Gewichte liegen.';
    case 7: return 'Die Rohrenden müssen ohne Lücke aneinander anschliessen. Folge der Leitung von IN aus.';
    case 8: return 'Ein Tipp schaltet auch die direkten Nachbarn um. ZURÜCKSETZEN stellt den Anfang wieder her.';
    case 9: return w.pressure > 50 ? 'Der Druck war zu hoch. Nutze VENTIL − früher.' : 'Der Druck war zu niedrig. Nutze PUMPE +.';
    case 10: return 'Die Abweichung ist grösser als 0.3 mm. Stelle mit + 0.1 und − 0.1 genauer ein.';
    case 11: { const dir = action.dir, r = Math.floor(w.pos / 5) + [-1, 0, 1, 0][dir], c = w.pos % 5 + [0, 1, 0, -1][dir]; return r < 0 || r > 4 || c < 0 || c > 4 ? 'Hier endet das Lager. Wähle eine andere Richtung.' : 'Hier steht ein Regal. Fahre darum herum.'; }
    case 12: return t.parts[p] === 0 ? 'Dieses Teil ist in Ordnung: vier Bohrungen, glatte Kanten, kein Riss. FREIGEBEN.' : 'Dieses Teil hat ' + parts[t.parts[p]] + '. Tippe auf AUSSORTIEREN.';
    case 13: return action.lane !== t.notes[p] ? 'Falsche Spur. Tippe den Knopf direkt unter dem nächsten Impuls.' : s.age < t.times[p] ? 'Zu früh. Warte, bis der Impuls die helle Linie erreicht.' : 'Zu spät. Tippe, sobald der Impuls die helle Linie erreicht.';
    case 14: { const [a, b, c] = w.doses, x = 2 * a + c, y = 3 * b + c; return x !== t.goals[0] ? 'X ist noch zu ' + (x < t.goals[0] ? 'niedrig' : 'hoch') + '. A verändert X um 2, C um 1.' : 'Y ist noch zu ' + (y < t.goals[1] ? 'niedrig' : 'hoch') + '. B verändert Y um 3, C um 1.'; }
    case 15: return 'Diese Codes sind verschieden. Merke dir ihre Plätze und suche weiter.';
    case 16: return 'Der Laser erreicht den Sensor noch nicht. Folge dem Strahl bis zum falschen Abzweig.';
    case 17: return 'Das Paket braucht zwei freie Felder ' + (w.vertical ? 'untereinander' : 'nebeneinander') + '. Drehe es oder wähle einen anderen Startplatz.';
    case 18: return 'Nutze die beiden Hinweise unter dem Code, um die Ziffern und ihre Plätze zu prüfen.';
    case 19: return 'Diese Zahl passt nicht zum Muster. Vergleiche die Abstände oder prüfe, ob die Zahlen verdoppelt werden.';
    case 20: { const at = w.route.at(-1), edge = t.edges.findIndex(([a, b]) => a === at && b === action.node || b === at && a === action.node); return edge < 0 ? 'Diese Punkte sind nicht direkt verbunden. Wähle einen verbundenen Nachbarn.' : 'Diese Leitung hast du schon benutzt. Wähle eine andere oder gehe einen Schritt zurück.'; }
    case 21: return 'Prüfe die Blickrichtung: VOR bewegt den Roboter, DREH LINKS und DREH RECHTS drehen ihn nur.';
    case 22: return w.wave[0] !== t.wave[0] ? 'Die Anzahl Wellen stimmt noch nicht. Ändere FREQUENZ.' : w.wave[1] !== t.wave[1] ? 'Die Höhe stimmt noch nicht. Ändere STÄRKE.' : 'Die Wellen sind seitlich versetzt. Ändere PHASE.';
    case 23: return 'Helle Kisten auffangen, roten Kisten mit × ausweichen.';
    case 24: { const result = network(s); return !result.connected ? 'Noch sind nicht alle sechs Stationen verbunden. Schliesse die Lücken im Netz.' : 'Das Netz ist zu teuer. Entferne überflüssige Leitungen oder wähle günstigere Verbindungen.'; }
    default: return 'Versuche es nochmals. Mit ANLEITUNG kannst du die Schritte in Ruhe nachlesen.';
  }
}

export function progressLabel(s) {
  const t = s.task || {}, w = s.work || {}, p = num(s.progress);
  switch (s.station) {
    case 0: return p + ' / ' + t.labs + ' Proben';
    case 1: return p + ' / ' + t.sequence.length + ' Signale';
    case 2: return p + ' / 3 Zahnräder';
    case 3: return p + ' / ' + t.cargo.length + ' Lieferungen';
    case 4: return p + ' / 3 Proben';
    case 5: return p + ' / 3 Zellen';
    case 6: return w.weights.slice(3).filter(Boolean).length + ' / 3 Plätze bestückt';
    case 7: return s.mode === 'clear' && !s.failed ? 'IN mit OUT verbunden' : 'IN mit OUT verbinden';
    case 8: return w.bits.filter(Boolean).length + ' / 9 Felder an';
    case 9: return Math.min(3, num(w.stable) / 1000).toFixed(1) + ' / 3.0 s im Ziel';
    case 10: return p + ' / 3 Messungen';
    case 11: return w.collected.length + ' / 2 Pakete dabei';
    case 12: return p + ' / 6 Bauteile';
    case 13: return p + ' / 6 Impulse';
    case 14: return 'X: ' + (2 * w.doses[0] + w.doses[2]) + ' / ' + t.goals[0] + ' · Y: ' + (3 * w.doses[1] + w.doses[2]) + ' / ' + t.goals[1];
    case 15: return p + ' / 6 Paare';
    case 16: return w.beam.ok ? 'Sensor erreicht' : 'Sensor noch nicht erreicht';
    case 17: return w.packs.length + ' / 6 Pakete verstaut';
    case 18: return w.tries + ' geprüfte Codes';
    case 19: return p + ' / 3 Reihen';
    case 20: return w.used.length + ' / 8 Leitungen';
    case 21: return w.running ? 'Befehl ' + Math.min(w.pc + 1, w.program.length) + ' / ' + w.program.length : w.program.length + ' / 12 Befehle geplant';
    case 22: return same(w.wave, t.wave) ? 'Wellen deckungsgleich' : 'Abgleich noch offen';
    case 23: return p + ' / 6 helle Kisten';
    case 24: return 'Kabelkosten ' + network(s).cost + ' / ' + t.budget;
    default: return '';
  }
}
