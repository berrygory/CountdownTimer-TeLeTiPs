// Shot plan for "IF YOUR TV TALKS TO YOU WHEN YOU'RE ALONE, DON'T TURN IT OFF" — driven by word timings.
export const FPS = 30, DUR = 203.0;

export function buildPlan(T) {
  const lines = T.lines, words = T.words;
  const norm = (s) => s.toLowerCase().replace(/[^a-z']/g, '');
  const L = (prefix) => { const i = lines.findIndex(l => l.text.toLowerCase().startsWith(prefix.toLowerCase())); if (i < 0) throw new Error('line? ' + prefix); return i; };
  const lineStart = (k) => (k === 0 ? 0 : lines[k].start);
  const lineEnd = (k) => (k + 1 < lines.length ? lines[k + 1].start : DUR);
  const W = (k, w, after = -1) => { // time of word w in line k (first occurrence after time `after`)
    const li = lines[k].i, nw = norm(w);
    const hit = words.find(x => x.line === li && norm(x.w) === nw && x.s > after);
    if (!hit) throw new Error(`word "${w}" not in line "${lines[k].text}"`);
    return hit.s;
  };
  const shots = [], tv = [], labels = [], ent = [], cards = [], slams = [], glitches = [], hudMarks = [];
  // B(prefix, [[type, params, splitWord?], ...], events)
  function B(prefix, list, ev = {}) {
    const k = L(prefix), a = lineStart(k), b = lineEnd(k);
    const cuts = [a]; let last = a;
    for (let j = 1; j < list.length; j++) {
      const sw = list[j][2];
      const t = sw ? W(k, sw, last - 0.01) : a + (b - a) * j / list.length;
      cuts.push(t); last = t;
    }
    cuts.push(b);
    list.forEach((s, j) => shots.push({ type: s[0], p: s[1] || {}, a: cuts[j], b: cuts[j + 1] }));
    const at = (w, off = 0) => (w ? W(k, w) : a) + off;
    for (const [w, st, off] of ev.tv || []) tv.push({ t: at(w, off || 0), st });
    for (const [w, text, dur, opts] of ev.label || []) labels.push({ t: at(w), text, dur: dur || 1.1, ...(opts || {}) });
    for (const [w, st, off] of ev.ent || []) ent.push({ t: at(w, off || 0), st });
    for (const [w, dur, amt] of ev.glitch || []) glitches.push({ t: at(w), dur, amt });
    for (const [w, text, opts] of ev.slam || []) slams.push({ t: at(w), text, ...(opts || {}) });
    if (ev.hud) hudMarks.push({ t: a, label: ev.hud });
    if (ev.card) { const c = ev.card; cards.push({ a, b, num: c.num, words: c.words.map(x => ({ t: x.t, red: x.red, at: W(k, x.at) })), punch: c.punch, punchAt: W(k, c.punchAt), pips: c.pips }); }
  }
  const S = (o) => o;

  // ---------------- HOOK ----------------
  B("You're home alone", [['wide', { v: 0 }]], { hud: 'CASE 002 · LIVING ROOM // INTRO', tv: [[null, { mode: 'show' }]] });
  B("It's late", [['ots', {}], ['redcu', { st: { worry: 0.05, gx: 0.1 } }, 'watching'], ['tvcu', {}, 'suddenly']], { tv: [['freezes', { mode: 'freeze' }]] });
  B('The sound stops', [['tvcu', { push: 0.15 }]], { glitch: [['stops', 0.15, 20]] });
  B('Then a voice comes', [['redcu', { st: { worry: 0.6, gx: 0, gy: 0 } }], ['tvxcu', { zoom: 0.25 }, 'from']], { tv: [['voice', { mode: 'static', amt: 0.35, over: 'freeze' }]] });
  B('It says your name', [['tvcu', {}]], { tv: [[null, { mode: 'text', text: 'GEORGE.', dur: 0.7 }]] });
  B('You grab the remote', [['remote', { press: 0 }], ['remote', { press: 0.5, closer: 1 }, 'before'], ['redcu', { st: { worry: 0.7, gy: 0 } }, 'the']]);
  B("\"Don't turn me off", [['tvcu', { push: 0.2 }]], { tv: [[null, { mode: 'text', text: "DON'T TURN ME OFF.", dur: 0.8 }]] });
  B('Then seven rules', [['tvcu', {}], ['ots', {}, 'appear']], { tv: [[null, { mode: 'rules', dur: 4.2 }]] });
  B('And you should probably', [['redcu', { st: { worry: 0.8, mouth: 0.3 } }], ['wide', { v: 1 }, 'if']], { label: [['survive', 'SURVIVE.', 1.0]] });

  // ---------------- RULE 1 ----------------
  B('RULE 1', [['card', { bg: 'ots' }]], { hud: 'CASE 002 · LIVING ROOM // RULE 1 OF 7', card: { num: '01', words: [{ t: 'NEVER', red: true, at: 'never' }], punch: 'TURN OFF THE TV.', punchAt: 'turn', pips: 1 }, tv: [[null, { mode: 'rules', dur: 0.01, hi: 0 }]] });
  B('Exactly what the rule', [['ots', {}], ['remote', { press: 0.3 }, 'not'], ['plug', {}, 'unplugging'], ['switch', {}, 'even']],
    { label: [['with', 'NOT THE REMOTE.', 1.1], ['unplugging', "DON'T UNPLUG IT.", 1.4], ['switching', 'NOT THE POWER.', 1.5]] });
  B('The screen might start', [['tvcu', {}], ['tvcu', { push: 0.2 }, 'showing'], ['tvcu', { push: 0.1 }, 'completely']],
    { tv: [['glitching', { mode: 'rules', dur: 0.01, hi: 0 }], ['static', { mode: 'static', amt: 1 }], ['black', { mode: 'black' }], ['second', { mode: 'static', amt: 1 }, 0.35]], glitch: [['glitching', 0.6, 60]] });
  B('Ignore it', [['redcu', { st: { worry: 0.4, gx: 0, gy: 0 } }]], { label: [[null, 'IGNORE IT.', 0.9]] });
  B('As long as the TV stays on', [['wide', { v: 0 }], ['hall', {}, 'whatever']], { tv: [[null, { mode: 'static', amt: 0.6 }]] });
  B("You don't know what's in your room", [['corner', { v: 0 }]], { label: [['yet', 'YET.', 0.9]] });

  // ---------------- RULE 2 ----------------
  B('RULE 2', [['card', { bg: 'ots' }]], { hud: 'CASE 002 · LIVING ROOM // RULE 2 OF 7', card: { num: '02', words: [{ t: 'NEVER', red: true, at: 'never' }], punch: 'ANSWER ITS QUESTIONS.', punchAt: 'answer', pips: 2 } });
  B('At first, it will ask', [['ots', {}]], { tv: [[null, { mode: 'static', amt: 0.5 }]] });
  B('"Are you alone', [['tvcu', {}]], { tv: [[null, { mode: 'text', text: 'ARE YOU ALONE?', dur: 0.5 }]] });
  B('"Can you hear me', [['tvcu', { push: 0.15 }]], { tv: [[null, { mode: 'text', text: 'CAN YOU HEAR ME?', dur: 0.5 }]] });
  B('"Please help me', [['tvxcu', { zoom: 0.2 }]], { tv: [[null, { mode: 'text', text: 'PLEASE HELP ME', dur: 0.5 }]] });
  B("Don't answer", [['redcu', { st: { worry: 0.85, mouth: 0 } }]], { label: [[null, "DON'T ANSWER.", 0.9]] });
  B('Your brain naturally', [['redcu', { st: { worry: 0.5, mouth: 0.25 } }], ['ots', {}, 'when'], ['tvcu', {}, 'especially'], ['redcu', { st: { worry: 0.3, mouth: 0.15, gx: 0.2 } }, 'completely']],
    { tv: [['when', { mode: 'text', text: 'HELLO?', dur: 0.3 }], ['especially', { mode: 'text', text: "IT'S OKAY. YOU CAN TALK TO ME.", dur: 1.2 }]] });
  B("But this isn't a normal", [['tvcu', { push: 0.2 }]], { tv: [[null, { mode: 'text', text: 'TALK TO ME TALK TO ME TALK TO ME', dur: 0.9, shake: 0.6 }]], glitch: [['normal', 0.4, 40]] });
  B('The more you answer', [['tvcu', {}], ['redcu', { st: { worry: 0.7, gx: -0.3 } }, 'copying']], { tv: [[null, { mode: 'wave', from: 12, to: 87 }]] });
  B('And eventually, it might start talking', [['hall', { rings: 1 }], ['wide', { v: 1, rings: 1 }, 'without']], { tv: [[null, { mode: 'wave', from: 87, to: 100 }]] });

  // ---------------- RULE 3 ----------------
  B('RULE 3', [['card', { bg: 'ots' }]], { hud: 'CASE 002 · LIVING ROOM // RULE 3 OF 7', card: { num: '03', words: [{ t: 'NEVER', red: true, at: 'never' }], punch: 'CHANGE THE CHANNEL.', punchAt: 'change', pips: 3 }, tv: [[null, { mode: 'static', amt: 0.8 }]] });
  B('You might think changing', [['remote', { button: 'ch', press: 0 }], ['remote', { button: 'ch', press: 1, closer: 1 }, 'fix']], { tv: [['fix', { mode: 'static', amt: 1, osd: 'CH 03' }]] });
  B("It won't", [['tvcu', {}]], { label: [[null, "IT WON'T.", 0.8]] });
  B('Every channel shows', [['tvcu', { push: 0.1 }]], { tv: [[null, { mode: 'feed', cam: 'kitchen', osd: 'CH 04', label: 'CAM 4 · ???' }], ['different', { mode: 'static', amt: 1, osd: 'CH 05' }, 0], ['room', { mode: 'feed', cam: 'hall', osd: 'CH 06', label: 'CAM 6 · ???' }]], glitch: [['different', 0.2, 50]] });
  B('One shows your hallway', [['tvcu', {}]], { tv: [[null, { mode: 'feed', cam: 'hall', osd: 'CH 07', label: 'CAM 7 · HALLWAY' }]], glitch: [[null, 0.15, 60]] });
  B('Another shows your kitchen', [['tvcu', { push: 0.15 }]], { tv: [[null, { mode: 'feed', cam: 'kitchen', osd: 'CH 08', label: 'CAM 8 · KITCHEN' }]], glitch: [[null, 0.15, 60]] });
  B('And the next one shows your living room', [['tvcu', {}], ['tvxcu', { zoom: 0.3 }, 'from'], ['redcu', { st: { worry: 0.8, gx: 0, gy: 0, mouth: 0.4 } }, 'couch']], { tv: [[null, { mode: 'feed', cam: 'behind', osd: 'CH 09', label: 'CAM 9 · LIVING ROOM' }]], glitch: [[null, 0.15, 60]] });
  B('And the weird part', [['corner', { v: 1 }], ['corner', { v: 0 }, 'there'], ['ots', {}, 'cameras']], { label: [['cameras', 'NO CAMERAS.', 1.6]] });

  // ---------------- RULE 4 ----------------
  B('RULE 4', [['card', { bg: 'ots' }]], { hud: 'CASE 002 · LIVING ROOM // RULE 4 OF 7', card: { num: '04', words: [{ t: 'NEVER', red: true, at: 'never' }, { t: 'GET', at: 'get' }], punch: 'TOO CLOSE TO THE SCREEN.', punchAt: 'too', pips: 4 }, tv: [[null, { mode: 'static', amt: 0.7 }]] });
  B('At some point, the TV will tell you that it can', [['ots', {}], ['tvcu', {}, 'can\'t']], { tv: [['tell', { mode: 'text', text: "I CAN'T HEAR YOU.", dur: 0.7 }]] });
  B('It might even ask you to come closer', [['tvcu', { push: 0.25 }]], { tv: [['ask', { mode: 'text', text: 'COME CLOSER.', dur: 0.6 }]] });
  B("Don't.", [['redcu', { st: { worry: 0.9 } }]], { label: [[null, "DON'T.", 0.7]] });
  B('The closer you get', [['side', { red: 'stand', z0: -0.6, z1: -1.2 }], ['tvcu', { push: 0.3 }, 'picture']], { tv: [[null, { mode: 'text', text: 'COME CLOSER.', dur: 0.01, shake: 0.4 }], ['picture', { mode: 'static', amt: 0.6, over: 'text' }]], glitch: [['change', 0.5, 50]] });
  B("You'll see yourself", [['tvcu', { red: 'stand', z0: -1.25, z1: -1.3 }], ['side', { red: 'stand', z0: -1.3, z1: -1.35 }, 'front']], { tv: [[null, { mode: 'feed', cam: 'tvpov', label: 'YOU' }]] });
  B('But your reflection', [['side', { red: 'stand', z0: -1.35, z1: -1.35, wave: 1 }], ['tvcu', { red: 'stand', z0: -1.35, z1: -1.35, wave: 1 }, 'same']], { tv: [[null, { mode: 'feed', cam: 'tvpov', label: 'YOU', lag: 0.7 }]] });
  B('And sometimes, it will keep moving', [['tvcu', { red: 'stand', z0: -1.35, z1: -1.35 }], ['redcu', { st: { worry: 1, mouth: 0.45 } }, 'even'], ['tvxcu', { zoom: 0.3, red: 'stand', z0: -1.35, z1: -1.35 }, 'completely']], { tv: [[null, { mode: 'feed', cam: 'tvpov', label: 'YOU', ghostWave: 1 }]] });

  // ---------------- RULE 5 ----------------
  B('RULE 5', [['card', { bg: 'ots' }]], { hud: 'CASE 002 · LIVING ROOM // RULE 5 OF 7', card: { num: '05', words: [{ t: 'NEVER', red: true, at: 'never' }], punch: 'OPEN THE FRONT DOOR.', punchAt: 'open', pips: 5 }, tv: [[null, { mode: 'static', amt: 0.7 }]] });
  B('Especially when the TV tells you', [['tvcu', {}], ['door', {}, 'waiting']], { tv: [[null, { mode: 'text', text: 'SOMEONE IS WAITING OUTSIDE.', dur: 1.2 }]] });
  B('It might show your mother', [['tvcu', {}]], { tv: [[null, { mode: 'porch', who: 'mom' }]], glitch: [[null, 0.15, 50]] });
  B('Your best friend', [['tvcu', { push: 0.1 }]], { tv: [[null, { mode: 'porch', who: 'friend' }]], glitch: [[null, 0.15, 50]] });
  B("Or someone you haven't seen", [['tvcu', {}]], { tv: [[null, { mode: 'porch', who: 'grandpa' }]], glitch: [[null, 0.15, 50]] });
  B('Then knocking will come', [['door', { knock: 1 }], ['doorcu', { knock: 1 }, 'actual']], { label: [['knocking', 'KNOCK KNOCK', 1.4]], tv: [[null, { mode: 'porch', who: 'mom', talk: 0 }]] });
  B('And a familiar voice', [['redcu', { st: { worry: 0.8, gx: 1, gy: 0 } }], ['tvcu', {}, 'call']], { tv: [[null, { mode: 'porch', who: 'mom', talk: 1 }]] });
  B("Don't open it", [['doorcu', { knock: 0 }]], { label: [[null, "DON'T OPEN IT.", 1.1]] });
  B('The TV is showing you what is outside', [['tvcu', {}]], { tv: [[null, { mode: 'porch', who: 'mom', wrong: 0.5 }]] });
  B('And that person', [['tvxcu', { zoom: 0.35 }]], { tv: [[null, { mode: 'porch', who: 'mom', wrong: 1 }]] });

  // ---------------- RULE 6 ----------------
  B('RULE 6', [['card', { bg: 'ots' }]], { hud: 'CASE 002 · LIVING ROOM // RULE 6 OF 7', card: { num: '06', words: [{ t: 'NEVER', red: true, at: 'never' }], punch: 'LOOK BEHIND YOU.', punchAt: 'look', pips: 6 }, tv: [[null, { mode: 'static', amt: 0.7 }]] });
  B('This is probably', [['redcu', { st: { worry: 0.5 } }], ['ots', {}, 'important']]);
  B('At some point, the TV will show your living room', [['tvcu', {}]], { tv: [[null, { mode: 'feed', cam: 'tvpov', label: 'LIVING ROOM' }]], ent: [[null, { step: -1 }]] });
  B('And there will be someone standing', [['tvcu', { push: 0.2 }]], { ent: [['someone', { step: 0 }]] });
  B("At first, it's just a dark shape", [['tvxcu', { zoom: 0.35, fx: 0.25 }]]);
  B('But every time the screen flickers', [['tvcu', {}], ['tvcu', { push: 0.2 }, 'gets']], { glitch: [['flickers', 0.25, 70], ['closer', 0.2, 70]], ent: [['flickers', { step: 1 }, 0.12], ['closer', { step: 2 }, 0.1]] });
  B("Don't turn around", [['redcu', { st: { worry: 1, gx: 0, gy: 0 } }]], { slam: [['turn', "DON'T TURN AROUND", { size: 118 }]] });
  B('Keep watching the screen', [['ots', {}]], { label: [[null, 'KEEP WATCHING.', 1.2]] });
  B('Because whatever that thing is', [['tvcu', {}], ['wide', { v: 1 }, 'only']], { glitch: [['thing', 0.2, 70]], ent: [['thing', { step: 3 }, 0.1]] });
  B('And right now, the TV is the only way', [['ots', {}], ['tvxcu', { zoom: 0.3, fx: 0.1 }, 'way']]);

  // ---------------- RULE 7 ----------------
  B('RULE 7', [['card', { bg: 'ots' }]], { hud: 'CASE 002 · LIVING ROOM // RULE 7 OF 7', card: { num: '07', words: [{ t: 'NEVER', red: true, at: 'never' }, { t: 'BELIEVE', at: 'believe' }, { t: 'THE', at: 'the' }, { t: 'TV...', at: 'tv' }], punch: "WHEN IT SAYS YOU'RE SAFE.", punchAt: 'when', pips: 7 }, tv: [[null, { mode: 'static', amt: 0.7 }]], ent: [[null, { step: -1 }]] });
  B('Eventually, the screen will show an empty', [['tvcu', {}], ['tvcu', { push: 0.2 }, 'empty']], { tv: [[null, { mode: 'feed', cam: 'tvpov', label: 'LIVING ROOM', empty: 1 }]] });
  B('No shadow', [['tvxcu', { zoom: 0.25, fx: 0.25 }]], { label: [[null, 'NO SHADOW.', 0.8]] });
  B('No figure', [['tvxcu', { zoom: 0.25, fx: -0.2 }]], { label: [[null, 'NO FIGURE.', 0.8]] });
  B('Nothing', [['tvcu', {}]], { label: [[null, 'NOTHING.', 0.6]] });
  B('Then the TV will say', [['ots', {}]]);
  B('"You\'re safe now', [['tvcu', { push: 0.2 }]], { tv: [[null, { mode: 'text', text: "YOU'RE SAFE NOW.", dur: 0.6 }]] });
  B('You might finally want to relax', [['redcu', { st: { worry: 0.0, mouth: 0, gx: 0 } }], ['wide', { v: 0 }, 'relax']]);
  B('But trust me', [['redcu', { st: { worry: 0.3 } }]], { label: [["don't", "DON'T.", 0.9]] });
  B('The TV will change again', [['tvcu', {}]], { tv: [[null, { mode: 'static', amt: 1 }]], glitch: [['change', 0.5, 70]] });
  B('This time, it shows you sitting', [['tvcu', {}], ['tvxcu', { zoom: 0.25 }, 'watching']], { tv: [[null, { mode: 'feed', cam: 'behind', label: 'LIVING ROOM' }]] });
  B('The camera angle is from behind', [['ots', {}]]);
  B("And there's something sitting", [['tvcu', {}], ['ots', {}, 'next']], { ent: [['something', { sitter: 'feed', look: 0 }]], glitch: [['something', 0.15, 60]] });
  B('You look at the screen', [['redcu', { st: { worry: 0.9, gx: 0 } }]]);
  B('It looks at you', [['tvxcu', { zoom: 0.35, fx: 0.15 }]], { ent: [[null, { sitter: 'feed', look: 1 }, 0.15]] });
  B('Then a message appears', [['tvcu', {}]], { tv: [[null, { mode: 'feed', cam: 'behind', label: 'LIVING ROOM', caption: '' }]] });
  B('"I can\'t keep it still', [['tvcu', { push: 0.2 }]], { tv: [[null, { mode: 'text', text: "I CAN'T KEEP IT STILL FOR MUCH LONGER.", dur: 1.6 }]] });
  B('Suddenly, you hear your own voice', [['redcu', { st: { worry: 1, gx: 0.9, mouth: 0.4 } }], ['wide', { v: 0 }, 'behind']]);
  B('"Turn it off', [['redcu', { st: { worry: 1, gx: 0.9, mouth: 0.6 } }]], { label: [[null, 'TURN IT OFF.', 0.8]] });
  B('The TV starts flickering', [['tvcu', {}]], { tv: [[null, { mode: 'static', amt: 1, over: 'text' }]], glitch: [[null, 1.3, 90]] });
  B('And for the first time, it sounds scared', [['tvcu', { push: 0.2 }], ['redcu', { st: { worry: 0.8 } }, 'scared']], { tv: [[null, { mode: 'text', text: 'PLEASE.', dur: 0.4, shake: 1 }]] });
  B('"Please. Don\'t turn me off', [['tvxcu', { zoom: 0.25 }]], { tv: [[null, { mode: 'text', text: "PLEASE. DON'T TURN ME OFF.", dur: 0.9, shake: 1 }]] });

  // ---------------- ENDING ----------------
  B('Now you understand', [['redcu', { st: { worry: 0.4 } }]], { hud: 'CASE 002 · LIVING ROOM // ENDING', tv: [[null, { mode: 'static', amt: 0.5 }]] });
  B('The TV was never trying', [['wide', { v: 0 }], ['ots', {}, 'into']]);
  B('It was trying to keep something', [['hall', { eyes: 1 }], ['wide', { v: 1 }, 'noticing']]);
  B('And the only thing keeping it still', [['tvcu', {}]]);
  B('Was you watching the TV', [['redcu', { st: { worry: 0.6, gx: 0 } }]]);
  B('Then the screen goes black', [['tvcu', { push: 0.1 }]], { tv: [['black', { mode: 'off', dur: 0.6 }]] });
  B('And someone sitting right next to you', [['ots', { sitterReal: 1 }], ['wide', { v: 0, sitterReal: 1 }, 'whispers']], { ent: [[null, { sitter: 'real', look: 0 }]] });
  B('"Finally', [['final', {}]], { slam: [[null, 'FINALLY.', { size: 200, quiet: 1 }]] });

  const sortT = (x) => x.sort((p, q) => p.t - q.t);
  return { shots, tv: sortT(tv), labels: sortT(labels), ent: sortT(ent), cards, slams: sortT(slams), glitches: sortT(glitches), hud: sortT(hudMarks) };
}
