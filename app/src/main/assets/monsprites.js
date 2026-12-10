'use strict';
// ================= Kreaturen: Daten + Pixel-Sprites (eigene Designs) =================
const ELEM = {
  glut: { name: 'Glut', col: '#f0703a', dark: '#8a2a12', icon: '🔥' },
  flut: { name: 'Flut', col: '#3f9be8', dark: '#1a3f7a', icon: '💧' },
  flora: { name: 'Flora', col: '#5cc45a', dark: '#1f5a24', icon: '🌿' },
  sturm: { name: 'Sturm', col: '#f2d23c', dark: '#7a6210', icon: '⚡' },
  fels: { name: 'Fels', col: '#b08a5a', dark: '#4a3622', icon: '⛰' },
  frost: { name: 'Frost', col: '#8ee6f2', dark: '#2a6a7a', icon: '❄' },
  schatten: { name: 'Schatten', col: '#9a6ad8', dark: '#3a2266', icon: '☾' },
  licht: { name: 'Licht', col: '#ffe9a0', dark: '#9a7a20', icon: '✦' },
};
const STRONG = { glut: ['flora', 'frost'], flut: ['glut', 'fels'], flora: ['flut', 'fels'], sturm: ['flut', 'schatten'], fels: ['glut', 'sturm'], frost: ['flora', 'sturm'], schatten: ['licht', 'frost'], licht: ['schatten', 'glut'] };
function effOf(a, d) { if (!a || a === 'neutral') return 1; if (STRONG[a].includes(d)) return 2; if (STRONG[d] && STRONG[d].includes(a)) return .5; if (a === d) return .75; return 1; }

// Attacken: p = Stärke, acc = Treffer, fx = Zusatzeffekt
const MOVES = {
  rempler: { n: 'Rempler', el: 'neutral', p: 40, acc: 100 },
  kratzer: { n: 'Kratzer', el: 'neutral', p: 45, acc: 100 },
  biss: { n: 'Biss', el: 'neutral', p: 60, acc: 95 },
  kraftstoss: { n: 'Kraftstoß', el: 'neutral', p: 80, acc: 90 },
  wutangriff: { n: 'Wutangriff', el: 'neutral', p: 105, acc: 85 },
  brüllen: { n: 'Brüllen', el: 'neutral', p: 0, acc: 100, fx: 'atkdown' },
  härten: { n: 'Härten', el: 'neutral', p: 0, acc: 100, fx: 'defup' },
  fokus: { n: 'Fokus', el: 'neutral', p: 0, acc: 100, fx: 'atkup' },
  funken: { n: 'Funkenstoß', el: 'glut', p: 40, acc: 100, fx: 'brn', ch: .1 },
  glutbiss: { n: 'Glutbiss', el: 'glut', p: 65, acc: 95, fx: 'brn', ch: .2 },
  flammwirbel: { n: 'Flammenwirbel', el: 'glut', p: 85, acc: 90, fx: 'brn', ch: .3 },
  inferno: { n: 'Inferno', el: 'glut', p: 115, acc: 80, fx: 'brn', ch: .4 },
  spritzer: { n: 'Spritzer', el: 'flut', p: 40, acc: 100 },
  wasserpeitsche: { n: 'Wasserpeitsche', el: 'flut', p: 65, acc: 95 },
  strudel: { n: 'Strudel', el: 'flut', p: 85, acc: 90, fx: 'stn', ch: .2 },
  flutwelle: { n: 'Flutwelle', el: 'flut', p: 115, acc: 80 },
  ranke: { n: 'Rankenhieb', el: 'flora', p: 40, acc: 100 },
  saftraub: { n: 'Saftraub', el: 'flora', p: 55, acc: 100, fx: 'drain' },
  dornensturm: { n: 'Dornensturm', el: 'flora', p: 85, acc: 90, fx: 'psn', ch: .25 },
  blütenzorn: { n: 'Blütenzorn', el: 'flora', p: 115, acc: 80 },
  sporen: { n: 'Schlafsporen', el: 'flora', p: 0, acc: 80, fx: 'slp' },
  zischen: { n: 'Zischfunke', el: 'sturm', p: 40, acc: 100, fx: 'stn', ch: .1 },
  böe: { n: 'Böe', el: 'sturm', p: 65, acc: 95 },
  donnerschlag: { n: 'Donnerschlag', el: 'sturm', p: 90, acc: 85, fx: 'stn', ch: .3 },
  orkan: { n: 'Orkan', el: 'sturm', p: 115, acc: 80 },
  kiesel: { n: 'Kieselwurf', el: 'fels', p: 40, acc: 100 },
  steinhaut: { n: 'Steinhaut', el: 'fels', p: 0, acc: 100, fx: 'defup2' },
  felssturz: { n: 'Felssturz', el: 'fels', p: 80, acc: 90 },
  erdbeben: { n: 'Erdbeben', el: 'fels', p: 110, acc: 85 },
  reif: { n: 'Reifhauch', el: 'frost', p: 40, acc: 100, fx: 'frz', ch: .1 },
  eiszahn: { n: 'Eiszahn', el: 'frost', p: 65, acc: 95, fx: 'frz', ch: .15 },
  frostlanze: { n: 'Frostlanze', el: 'frost', p: 90, acc: 90, fx: 'frz', ch: .2 },
  blizzard: { n: 'Blizzard', el: 'frost', p: 115, acc: 80, fx: 'frz', ch: .3 },
  schattenstoß: { n: 'Schattenstoß', el: 'schatten', p: 45, acc: 100 },
  albtraum: { n: 'Albtraum', el: 'schatten', p: 65, acc: 95, fx: 'psn', ch: .25 },
  seelenraub: { n: 'Seelenraub', el: 'schatten', p: 80, acc: 95, fx: 'drain' },
  finsternis: { n: 'Finsternis', el: 'schatten', p: 115, acc: 80 },
  glimmen: { n: 'Glimmen', el: 'licht', p: 40, acc: 100 },
  heilglanz: { n: 'Heilglanz', el: 'licht', p: 0, acc: 100, fx: 'heal' },
  lichtstrahl: { n: 'Lichtstrahl', el: 'licht', p: 85, acc: 95 },
  sonnenzorn: { n: 'Sonnenzorn', el: 'licht', p: 115, acc: 80, fx: 'stn', ch: .2 },
};

// Arten. b = [Leben, Angriff, Abwehr, Tempo], r = Fangrate (255 leicht … 3 legendär), bio = Gebiete (0 Grünland,1 Wald,2 Wüste,3 Sumpf,4 Ruinen,5 Aschehort,9 Wasserrand)
// tod: 'day' | 'night' | undefined
const SPECIES = [
  // Glut-Linie
  { id: 'zuendel', n: 'Zündel', el: 'glut', a: 'quad', f: ['ears', 'flametail'], pal: ['#e8742e', '#ffd9a8', '#ffcf3a', '#c23a1a'], k: .8, b: [39, 52, 43, 65], r: 180, bio: [0, 2], evo: ['flammwiesel', 16], ls: [['kratzer', 1], ['funken', 1], ['brüllen', 4], ['glutbiss', 9], ['biss', 13], ['flammwirbel', 20], ['inferno', 36]], d: 'Ein flinker Wicht, dessen Schweifspitze wie ein Docht glüht. Er wärmt sich gern an Lagerfeuern.' },
  { id: 'flammwiesel', n: 'Flammwiesel', el: 'glut', a: 'quad', f: ['ears', 'flametail', 'stripes', 'long'], pal: ['#e0602a', '#ffd9a8', '#ffcf3a', '#a82a14'], k: 1.05, b: [58, 64, 58, 80], r: 90, evo: ['brandmarder', 34], d: 'Schlängelt sich so schnell durch das Gras, dass hinter ihm ein Funkenschweif zurückbleibt.' },
  { id: 'brandmarder', n: 'Brandmarder', el: 'glut', a: 'quad', f: ['ears', 'flametail', 'stripes', 'long', 'mane', 'flamemane'], pal: ['#c8461e', '#ffe0b0', '#ffd23a', '#7a1e10'], k: 1.35, b: [78, 94, 72, 100], r: 45, d: 'Seine Mähne lodert, wenn er wütend ist. Alte Geschichten sagen, er habe einen Waldbrand gelöscht, indem er ihn auffraß.' },
  // Flut-Linie
  { id: 'troepfel', n: 'Tröpfel', el: 'flut', a: 'blob', f: ['drop', 'fins'], pal: ['#4aa8ee', '#c8ecff', '#2a6fc8', '#9ae0ff'], k: .8, b: [44, 48, 65, 43], r: 180, bio: [3, 9], evo: ['wellmolch', 16], ls: [['rempler', 1], ['spritzer', 1], ['härten', 4], ['wasserpeitsche', 9], ['biss', 13], ['strudel', 20], ['flutwelle', 36]], d: 'Ein glucksender Wassertropfen mit Gesicht. Wenn es regnet, tanzt er vor Freude.' },
  { id: 'wellmolch', n: 'Wellmolch', el: 'flut', a: 'serp', f: ['fins', 'gills', 'legs'], pal: ['#3a8ee0', '#bfe8ff', '#1e5aa8', '#9ae0ff'], k: 1.05, b: [59, 63, 80, 58], r: 90, evo: ['tiefenwyrm', 34], d: 'Gleitet halb schwimmend, halb kriechend durch Bäche. Seine Kiemen leuchten im Mondschein.' },
  { id: 'tiefenwyrm', n: 'Tiefenwyrm', el: 'flut', a: 'serp', f: ['fins', 'gills', 'crest', 'horns', 'legs'], pal: ['#2a6fc8', '#bfe8ff', '#14407a', '#7ad8ff'], k: 1.4, b: [79, 83, 100, 78], r: 45, d: 'Ein mächtiger Wasserwurm, der Strudel erzeugen kann, die ganze Boote verschlucken.' },
  // Flora-Linie
  { id: 'knospling', n: 'Knospling', el: 'flora', a: 'quad', f: ['longears', 'leaf', 'small'], pal: ['#7fcf5a', '#f0ffd8', '#e85a8a', '#3a8a2a'], k: .8, b: [45, 49, 49, 45], r: 180, bio: [0, 1], evo: ['dornhase', 16], ls: [['rempler', 1], ['ranke', 1], ['sporen', 5], ['saftraub', 9], ['kratzer', 12], ['dornensturm', 20], ['blütenzorn', 36]], d: 'Auf seinem Kopf wächst eine Knospe. Scheint die Sonne, öffnet sie sich ein kleines Stück.' },
  { id: 'dornhase', n: 'Dornhase', el: 'flora', a: 'quad', f: ['longears', 'leaf', 'spikes', 'bushy'], pal: ['#5cb44a', '#f0ffd8', '#e85a8a', '#2a6a20'], k: 1.05, b: [60, 62, 63, 70], r: 90, evo: ['blütenhirsch', 32], d: 'Auf seinem Rücken wachsen Dornen. Wer ihn jagt, bleibt bald im Gestrüpp hängen.' },
  { id: 'blütenhirsch', n: 'Blütenhirsch', el: 'flora', a: 'quad', f: ['ears', 'antlers', 'flowers', 'long', 'bushy'], pal: ['#4a9a3c', '#f0ffd8', '#ff7aa8', '#2a5a1e'], k: 1.4, b: [80, 82, 83, 90], r: 45, d: 'Wo er schreitet, sprießen Blumen. Die Waldleute nennen ihn den stillen König.' },
  // Sturm-Linie
  { id: 'pfeifling', n: 'Pfeifling', el: 'sturm', a: 'bird', f: ['crest'], pal: ['#f2d23c', '#fff6c8', '#e8902a', '#7a6210'], k: .9, b: [40, 45, 40, 70], r: 200, bio: [0, 2], tod: 'day', evo: ['sturmfalke', 18], ls: [['kratzer', 1], ['zischen', 1], ['fokus', 6], ['böe', 10], ['biss', 15], ['donnerschlag', 24], ['orkan', 38]], d: 'Ein Piepmatz, der beim Fliegen kleine Funken versprüht. Er pfeift immer kurz vor einem Gewitter.' },
  { id: 'sturmfalke', n: 'Sturmfalke', el: 'sturm', a: 'bird', f: ['crest', 'bigwing', 'tailfan'], pal: ['#e8c02a', '#fff6c8', '#4a5a9a', '#6a520a'], k: 1.05, b: [63, 70, 55, 95], r: 90, evo: ['donnerschwinge', 36], d: 'Er stürzt sich wie ein Blitz auf seine Beute. Man hört den Donner erst, wenn er schon wieder weg ist.' },
  { id: 'donnerschwinge', n: 'Donnerschwinge', el: 'sturm', a: 'bird', f: ['crest', 'bigwing', 'tailfan', 'bolts'], pal: ['#d8a81a', '#fff6c8', '#2a3a7a', '#5a420a'], k: 1.45, b: [83, 95, 75, 115], r: 40, d: 'Wenn diese Schwinge die Flügel schlägt, zucken Blitze über den Himmel.' },
  // Fels-Linie
  { id: 'kieselkrabbler', n: 'Kieselkrabbler', el: 'fels', a: 'crab', f: [], pal: ['#a8906a', '#e0d0b0', '#7a6248', '#5a4a3a'], k: .8, b: [40, 60, 80, 25], r: 190, bio: [4, 2], evo: ['felspanzer', 20], ls: [['rempler', 1], ['kiesel', 1], ['härten', 5], ['steinhaut', 11], ['kraftstoss', 16], ['felssturz', 22], ['erdbeben', 38]], d: 'Sieht aus wie ein Haufen Kiesel, bis er plötzlich losläuft.' },
  { id: 'felspanzer', n: 'Felspanzer', el: 'fels', a: 'golem', f: ['rocks'], pal: ['#9a8466', '#d0c0a0', '#6a5640', '#ffb84a'], k: 1.05, b: [60, 80, 110, 35], r: 90, evo: ['bergkoloss', 38], d: 'Sein Panzer ist härter als Schmiedestahl. Borin würde viel dafür geben.' },
  { id: 'bergkoloss', n: 'Bergkoloss', el: 'fels', a: 'golem', f: ['rocks', 'crystals', 'big'], pal: ['#857158', '#c8b898', '#5a4834', '#ffb84a'], k: 1.45, b: [85, 110, 130, 40], r: 40, d: 'Manche Hügel der Insel sind in Wahrheit schlafende Bergkolosse.' },
  // Frost-Linie
  { id: 'reifling', n: 'Reifling', el: 'frost', a: 'quad', f: ['ears', 'fluffy', 'small'], pal: ['#d8f2ff', '#ffffff', '#7ad0f0', '#6aa0c0'], k: .8, b: [45, 50, 50, 55], r: 170, bio: [1], evo: ['firnluchs', 20], ls: [['kratzer', 1], ['reif', 1], ['brüllen', 5], ['eiszahn', 10], ['biss', 15], ['frostlanze', 24], ['blizzard', 38]], d: 'Ein Kätzchen mit Fell wie frischer Schnee. Wo es schläft, bildet sich Raureif.' },
  { id: 'firnluchs', n: 'Firnluchs', el: 'frost', a: 'quad', f: ['ears', 'tufts', 'fluffy', 'long', 'stripes'], pal: ['#c8e8f8', '#ffffff', '#5ab8e0', '#4a7aa0'], k: 1.1, b: [65, 75, 62, 85], r: 80, evo: ['gletscherlöwe', 38], d: 'Lautlos pirscht er durch verschneite Tannen. Nur sein kalter Atem verrät ihn.' },
  { id: 'gletscherlöwe', n: 'Gletscherlöwe', el: 'frost', a: 'quad', f: ['ears', 'mane', 'icemane', 'long', 'fluffy'], pal: ['#b8dcf0', '#ffffff', '#8ae8ff', '#3a6a90'], k: 1.45, b: [90, 100, 80, 95], r: 35, d: 'Seine Mähne besteht aus Eiszapfen, die im Licht funkeln wie Diamanten.' },
  // Schatten-Linie
  { id: 'schummer', n: 'Schummer', el: 'schatten', a: 'bird', f: ['owl'], pal: ['#6a4a9a', '#c8b0e8', '#ffd23a', '#2a1a4a'], k: .85, b: [50, 45, 45, 55], r: 160, bio: [0, 1, 4], tod: 'night', evo: ['dämmerkauz', 20], ls: [['kratzer', 1], ['schattenstoß', 1], ['fokus', 5], ['albtraum', 10], ['biss', 14], ['seelenraub', 22], ['finsternis', 38]], d: 'Eine kleine Eule, die nur nachts erwacht. Ihre Augen sehen sogar durch Nebel.' },
  { id: 'dämmerkauz', n: 'Dämmerkauz', el: 'schatten', a: 'bird', f: ['owl', 'bigwing', 'tufts'], pal: ['#553a88', '#c8b0e8', '#ffd23a', '#1e1238'], k: 1.05, b: [70, 65, 60, 72], r: 80, evo: ['nachtschwinge', 38], d: 'Ihr Ruf lässt Wanderern einen Schauer über den Rücken laufen.' },
  { id: 'nachtschwinge', n: 'Nachtschwinge', el: 'schatten', a: 'bird', f: ['owl', 'bigwing', 'tufts', 'stars'], pal: ['#3e2a6e', '#b8a0e0', '#ffe066', '#140a28'], k: 1.45, b: [90, 90, 80, 95], r: 35, d: 'In ihren Federn spiegelt sich der Sternenhimmel. Sie fliegt nur in mondlosen Nächten.' },
  // Licht-Linie
  { id: 'glimmwurm', n: 'Glimmwurm', el: 'licht', a: 'serp', f: ['glowtail', 'antenna', 'small'], pal: ['#e8d880', '#fff8d8', '#ffe94a', '#8a7a2a'], k: .75, b: [40, 40, 45, 50], r: 200, bio: [0, 1, 3], tod: 'night', evo: ['leuchtfalter', 14], ls: [['rempler', 1], ['glimmen', 1], ['härten', 5], ['heilglanz', 10], ['zischen', 12], ['lichtstrahl', 20], ['sonnenzorn', 36]], d: 'Von ihm hat Glimmerholm seinen Namen. Nachts leuchten tausende von ihnen im Gras.' },
  { id: 'leuchtfalter', n: 'Leuchtfalter', el: 'licht', a: 'bug', f: ['antenna'], pal: ['#f0e8b0', '#fffbe8', '#ffd84a', '#8a7a2a'], k: 1.0, b: [60, 50, 50, 80], r: 100, evo: ['sonnenmotte', 32], d: 'Seine Flügel streuen goldenen Staub, der kleine Wunden heilt.' },
  { id: 'sonnenmotte', n: 'Sonnenmotte', el: 'licht', a: 'bug', f: ['antenna', 'bigwing', 'halo'], pal: ['#ffe6a0', '#ffffff', '#ffb83a', '#9a6a1a'], k: 1.4, b: [80, 75, 70, 105], r: 40, d: 'Man sagt, ein einziger Flügelschlag von ihr vertreibt jede Dunkelheit.' },
  // Zweistufige Linien
  { id: 'moospilz', n: 'Moospilz', el: 'flora', a: 'mush', f: ['dots'], pal: ['#c8a878', '#f8ecd0', '#5aa84a', '#3a6a2a'], k: .85, b: [60, 45, 60, 30], r: 170, bio: [3, 1], evo: ['pilzwächter', 24], ls: [['rempler', 1], ['sporen', 1], ['saftraub', 7], ['härten', 11], ['dornensturm', 20], ['blütenzorn', 34]], d: 'Ein Pilz, der gemütlich durch den Sumpf watschelt. Riecht nach Waldboden.' },
  { id: 'pilzwächter', n: 'Pilzwächter', el: 'flora', a: 'mush', f: ['dots', 'arms', 'big'], pal: ['#a88a5a', '#f8ecd0', '#4a983a', '#2a5a1a'], k: 1.35, b: [100, 70, 90, 35], r: 60, d: 'Er bewacht ganze Pilzwälder und schläft dabei bis zu hundert Jahre am Stück.' },
  { id: 'rieselwurm', n: 'Rieselwurm', el: 'fels', a: 'serp', f: ['segments'], pal: ['#d8b878', '#f8e8c0', '#a8804a', '#6a4a2a'], k: .9, b: [50, 60, 55, 50], r: 170, bio: [2], evo: ['dünenschlinger', 28], ls: [['biss', 1], ['kiesel', 1], ['härten', 6], ['felssturz', 14], ['kraftstoss', 20], ['erdbeben', 32]], d: 'Taucht wie ein Fisch durch den Sand. Nur eine kleine Welle verrät, wo er ist.' },
  { id: 'dünenschlinger', n: 'Dünenschlinger', el: 'fels', a: 'serp', f: ['segments', 'horns', 'spikes'], pal: ['#c8a060', '#f8e8c0', '#8a6030', '#5a3a1a'], k: 1.45, b: [85, 100, 90, 70], r: 50, d: 'Riesig und hungrig. Karawanen umgehen die Dünen, unter denen er schläft.' },
  { id: 'aschenlurch', n: 'Aschenlurch', el: 'glut', a: 'serp', f: ['legs', 'spots'], pal: ['#4a3a3a', '#ff9a4a', '#ff5a1a', '#2a1a1a'], k: .9, b: [55, 60, 60, 45], r: 150, bio: [5], evo: ['magmasalamander', 30], ls: [['biss', 1], ['funken', 1], ['härten', 8], ['glutbiss', 14], ['flammwirbel', 24], ['inferno', 34]], d: 'Lebt in heißer Asche und frisst Glutkohlen zum Frühstück.' },
  { id: 'magmasalamander', n: 'Magmasalamander', el: 'glut', a: 'serp', f: ['legs', 'spots', 'crest', 'spikes'], pal: ['#3a2a2a', '#ffb04a', '#ff4a0a', '#1a0a0a'], k: 1.4, b: [85, 105, 85, 70], r: 50, d: 'Durch seine Adern fließt flüssiges Gestein. Er badet in Lava wie andere in einem Teich.' },
  { id: 'irrlicht', n: 'Irrlicht', el: 'licht', a: 'wisp', f: [], pal: ['#a8f0ff', '#ffffff', '#5ad8ff', '#2a7a9a'], k: .85, b: [45, 60, 40, 75], r: 120, bio: [3, 4], tod: 'night', evo: ['seelenlaterne', 30], ls: [['glimmen', 1], ['schattenstoß', 4], ['heilglanz', 10], ['lichtstrahl', 18], ['albtraum', 22], ['sonnenzorn', 34]], d: 'Lockt Wanderer vom Weg ab. Meistens nur aus Spaß.' },
  { id: 'seelenlaterne', n: 'Seelenlaterne', el: 'licht', a: 'wisp', f: ['lantern'], pal: ['#8ae0ff', '#ffffff', '#3ac8ff', '#1a5a7a'], k: 1.35, b: [70, 95, 65, 100], r: 45, d: 'Trägt die Lichter verlorener Seelen und führt sie sicher nach Hause.' },
  { id: 'gruftmaus', n: 'Gruftmaus', el: 'schatten', a: 'quad', f: ['roundears', 'thintail', 'small'], pal: ['#6a6a7a', '#c8c0d0', '#9a5ad8', '#3a3a4a'], k: .7, b: [40, 55, 40, 75], r: 200, bio: [4], evo: ['knochenratte', 22], ls: [['kratzer', 1], ['schattenstoß', 1], ['biss', 6], ['albtraum', 12], ['seelenraub', 20], ['finsternis', 34]], d: 'Huscht zwischen Grabsteinen umher und sammelt glänzende Knöpfe.' },
  { id: 'knochenratte', n: 'Knochenratte', el: 'schatten', a: 'quad', f: ['roundears', 'thintail', 'bones', 'long'], pal: ['#4a4a5a', '#e8e0d0', '#b07aff', '#2a2a3a'], k: 1.15, b: [65, 90, 65, 95], r: 60, d: 'Trägt einen Schädel als Helm. Woher sie den hat, will niemand wissen.' },
  { id: 'windwusel', n: 'Windwusel', el: 'sturm', a: 'blob', f: ['swirl', 'ears'], pal: ['#f0e0a0', '#ffffff', '#c8b0ff', '#8a7a4a'], k: .8, b: [45, 50, 45, 80], r: 170, bio: [2, 0], tod: 'day', evo: ['wirbelgeist', 26], ls: [['rempler', 1], ['böe', 1], ['fokus', 7], ['zischen', 10], ['donnerschlag', 20], ['orkan', 34]], d: 'Ein kleiner Wirbelwind mit Augen. Klaut gern Hüte.' },
  { id: 'wirbelgeist', n: 'Wirbelgeist', el: 'sturm', a: 'wisp', f: ['swirl', 'bolts'], pal: ['#e8d080', '#ffffff', '#a890ff', '#6a5a2a'], k: 1.35, b: [75, 90, 70, 110], r: 50, d: 'Eine tanzende Windhose, in deren Innerem Blitze zucken.' },
  { id: 'perlkrebs', n: 'Perlkrebs', el: 'flut', a: 'crab', f: ['pearl'], pal: ['#e87a6a', '#ffe0d0', '#f8f0ff', '#9a3a2a'], k: .8, b: [45, 55, 75, 40], r: 170, bio: [9, 3], evo: ['panzerkrabbe', 26], ls: [['kratzer', 1], ['spritzer', 1], ['härten', 6], ['wasserpeitsche', 12], ['kraftstoss', 18], ['flutwelle', 32]], d: 'Hütet eine Perle, die er nie hergibt. Nicht einmal für Gold.' },
  { id: 'panzerkrabbe', n: 'Panzerkrabbe', el: 'flut', a: 'crab', f: ['pearl', 'spikes', 'big'], pal: ['#c85a4a', '#ffe0d0', '#f8f0ff', '#7a2a1a'], k: 1.35, b: [80, 95, 115, 45], r: 50, d: 'Mit ihren Scheren knackt sie Felsen wie Nüsse.' },
  { id: 'frostbeere', n: 'Frostbeere', el: 'frost', a: 'blob', f: ['leaf', 'sparkle'], pal: ['#8ab8f0', '#e8f4ff', '#4a8a4a', '#4a6aa0'], k: .75, b: [50, 40, 55, 50], r: 190, bio: [1, 0], evo: ['eiswichtel', 22], ls: [['rempler', 1], ['reif', 1], ['heilglanz', 8], ['eiszahn', 12], ['frostlanze', 22], ['blizzard', 34]], d: 'Eine gefrorene Beere, die im Winter lebendig wurde. Schmeckt angeblich nach Minze.' },
  { id: 'eiswichtel', n: 'Eiswichtel', el: 'frost', a: 'golem', f: ['hat', 'icicles'], pal: ['#a8d8f8', '#e8f8ff', '#e85a5a', '#4a7aa0'], k: 1.1, b: [75, 85, 75, 85], r: 60, d: 'Baut nachts heimlich Schneemänner vor fremden Haustüren.' },
  // Geister (nur nachts, Nacht-Jagd)
  { id: 'spukling', n: 'Spukling', el: 'schatten', a: 'wisp', f: ['swirl', 'dots'], pal: ['#c8c0f0', '#ffffff', '#6a4ab8', '#4a3a7a'], k: .8, b: [45, 55, 40, 70], r: 150, bio: [0, 1, 4], tod: 'night', ghost: 1, evo: ['nachtmahr', 28], ls: [['schattenstoß', 1], ['fokus', 3], ['albtraum', 9], ['seelenraub', 20], ['finsternis', 34]], d: 'Ein kleiner Geist, der Wanderer erschreckt und sich dann kichernd versteckt.' },
  { id: 'nachtmahr', n: 'Nachtmahr', el: 'schatten', a: 'wisp', f: ['swirl', 'horns', 'stars'], pal: ['#8a7ad8', '#f0e8ff', '#ff4a8a', '#2a1a5a'], k: 1.3, b: [70, 95, 65, 105], r: 40, ghost: 1, d: 'Reitet auf schlechten Träumen. Wer ihn sieht, schläft eine Woche nicht.' },
  { id: 'laternix', n: 'Laternix', el: 'licht', a: 'wisp', f: ['lantern', 'sparkle'], pal: ['#a8e8d0', '#ffffff', '#ffd86a', '#3a7a6a'], k: .8, b: [50, 50, 50, 65], r: 130, bio: [3, 4], tod: 'night', ghost: 1, evo: ['totenlicht', 32], ls: [['glimmen', 1], ['schattenstoß', 5], ['heilglanz', 10], ['lichtstrahl', 20], ['sonnenzorn', 36]], d: 'Trägt eine Laterne, die nie ausgeht. Niemand weiß, wem sie früher gehört hat.' },
  { id: 'totenlicht', n: 'Totenlicht', el: 'licht', a: 'wisp', f: ['lantern', 'halo', 'sparkle'], pal: ['#e8fff0', '#ffffff', '#7affc8', '#2a6a5a'], k: 1.3, b: [80, 85, 80, 100], r: 35, ghost: 1, d: 'Führt verlorene Seelen heim. Sein Licht wärmt nicht, aber es tröstet.' },
  { id: 'schemen', n: 'Schemen', el: 'schatten', a: 'serp', f: ['wings', 'stars'], pal: ['#3a3a5a', '#a8a8d8', '#d0f0ff', '#101020'], k: 1.25, b: [75, 100, 70, 95], r: 25, bio: [1, 4, 5], tod: 'night', ghost: 1, ls: [['schattenstoß', 1], ['biss', 1], ['albtraum', 12], ['seelenraub', 24], ['finsternis', 38]], d: 'Ein Schatten ohne Besitzer. Er gleitet lautlos über die Gräber.' },
  // Sternenkrone (Endgame-Insel)
  { id: 'kristallhirsch', n: 'Kristallhirsch', el: 'licht', a: 'quad', f: ['antlers', 'crystals', 'long'], pal: ['#e8f0ff', '#ffffff', '#8ad8ff', '#5a6a9a'], k: 1.45, b: [85, 95, 85, 105], r: 60, bio: [20], ls: [['rempler', 1], ['glimmen', 1], ['lichtstrahl', 1], ['kraftstoss', 30], ['sonnenzorn', 40]], d: 'Lebt nur auf der Sternenkrone. Sein Geweih wächst aus reinem Sternkristall.' },
  { id: 'aschewyrm', n: 'Aschewyrm', el: 'glut', a: 'serp', f: ['horns', 'lavacore', 'spikes'], pal: ['#4a2a2a', '#ff9a5a', '#ff4a1a', '#1a0a0a'], k: 1.5, b: [90, 115, 85, 80], r: 55, bio: [21], ls: [['glutbiss', 1], ['biss', 1], ['flammwirbel', 1], ['inferno', 38], ['erdbeben', 44]], d: 'Gräbt sich durch glühende Asche wie andere durch Sand.' },
  { id: 'nebelrochen', n: 'Nebelrochen', el: 'flut', a: 'bird', f: ['bigwing', 'dots'], pal: ['#6a9ab8', '#e0f0ff', '#a8e8ff', '#2a4a6a'], k: 1.35, b: [80, 85, 80, 110], r: 70, bio: [20, 22], ls: [['wasserpeitsche', 1], ['böe', 1], ['strudel', 1], ['flutwelle', 36], ['orkan', 44]], d: 'Schwebt im Nebel über den Klippen, als wäre die Luft ein Meer.' },
  { id: 'runengolem', n: 'Runengolem', el: 'fels', a: 'golem', f: ['bolts', 'crystals', 'big'], pal: ['#7a7a8a', '#c8c8d8', '#5affd8', '#2a2a3a'], k: 1.55, b: [100, 105, 125, 50], r: 50, bio: [22], ls: [['kiesel', 1], ['steinhaut', 1], ['felssturz', 1], ['erdbeben', 38], ['lichtstrahl', 44]], d: 'Uralte Wächter der Insel. Ihre Runen leuchten auf, wenn Fremde kommen.' },
  { id: 'sturmgreif', n: 'Sturmgreif', el: 'sturm', a: 'bird', f: ['crest', 'bigwing', 'tailfan'], pal: ['#d8b870', '#fff0c8', '#4ad8ff', '#6a4a1a'], k: 1.5, b: [85, 115, 80, 115], r: 45, bio: [20, 21], ls: [['böe', 1], ['kratzer', 1], ['donnerschlag', 1], ['orkan', 40], ['wutangriff', 46]], d: 'Kreist über den Gipfeln und stürzt sich mit Donnergetöse herab.' },
  { id: 'astralon', n: 'Astralon', el: 'licht', a: 'quad', f: ['wings', 'halo', 'stars', 'long', 'mane', 'legend'], pal: ['#2a2a6a', '#e8e8ff', '#ffd86a', '#0a0a2a'], k: 1.8, b: [110, 125, 105, 120], r: 3, leg: { where: 'Sternenkrone', hint: 'Erscheint nachts auf dem Gipfel der Sternenkrone, wenn du den Raid des Sternenwächters geschafft hast.' }, d: 'Ein Wesen aus Sternenstaub. Es heißt, es habe die Sternenkrone aus dem Meer gehoben.' },
  // Legendäre
  { id: 'solgarion', n: 'Solgarion', el: 'licht', a: 'quad', f: ['ears', 'mane', 'flamemane', 'halo', 'long', 'wings', 'legend'], pal: ['#ffe8a0', '#ffffff', '#ffb02a', '#a8781a'], k: 1.7, b: [100, 120, 100, 110], r: 3, leg: { where: 'Sternenturm', hint: 'Erscheint am Tag vor dem Sternenturm, sobald du drei Arena-Abzeichen hast.' }, d: 'Der Sonnenlöwe. Es heißt, er habe Glimmerholm das erste Licht gebracht.' },
  { id: 'umbraxis', n: 'Umbraxis', el: 'schatten', a: 'serp', f: ['wings', 'horns', 'crest', 'legs', 'legend', 'stars'], pal: ['#2e1e4e', '#9a7ad8', '#e05aff', '#100820'], k: 1.7, b: [105, 115, 95, 110], r: 3, leg: { where: 'Westruinen', hint: 'Wartet nachts in den Westruinen auf jemanden, der zehn Arten gefangen hat.' }, d: 'Der Schattenwyrm. Er verschlingt das Licht der Sterne und gibt es nur in Träumen zurück.' },
  { id: 'pyrrhok', n: 'Pyrrhok', el: 'glut', a: 'golem', f: ['rocks', 'crystals', 'big', 'lavacore', 'legend'], pal: ['#3a2a2a', '#ff9a4a', '#ff4a0a', '#ffd23a'], k: 1.7, b: [115, 120, 115, 80], r: 3, leg: { where: 'Aschehort', hint: 'Schläft im Aschehort. Er erwacht nur für Bändiger, die den Aschedrachen bezwungen haben.' }, d: 'Der Vulkantitan. Wenn er gähnt, bebt die ganze Insel.' },
  { id: 'tempestra', n: 'Tempestra', el: 'sturm', a: 'bird', f: ['crest', 'bigwing', 'tailfan', 'bolts', 'legend', 'halo'], pal: ['#4ad8ff', '#e8ffff', '#ffe94a', '#1a5a8a'], k: 1.7, b: [95, 120, 90, 130], r: 3, leg: { where: 'Sturmfeld', hint: 'Zeigt sich auf dem Sturmfeld, wenn der Sturmtitan gerade besiegt wurde.' }, d: 'Die Gewitterkönigin. Wo sie fliegt, tanzt der Regen nach oben.' },
  // Neue Linien (1.0.16)
  { id: 'schneepelz', n: 'Schneepelz', el: 'frost', a: 'quad', f: ['roundears', 'fluffy', 'small'], pal: ['#e8f4ff', '#ffffff', '#8ecbe8', '#6a8aa8'], k: .8, b: [50, 50, 55, 40], r: 170, bio: [1, 4], tod: 'night', evo: ['gletscherbär', 30], ls: [['kratzer', 1], ['reif', 1], ['härten', 5], ['eiszahn', 12], ['frostlanze', 26], ['blizzard', 38]], d: 'Rollt sich bei Kälte zu einer Schneekugel zusammen und schläft tagelang.' },
  { id: 'gletscherbär', n: 'Gletscherbär', el: 'frost', a: 'quad', f: ['roundears', 'fluffy', 'icemane', 'icicles', 'big'], pal: ['#d8ecff', '#ffffff', '#6ab8e8', '#4a6a8a'], k: 1.5, b: [95, 92, 88, 55], r: 45, d: 'Ein Hieb seiner Pranke lässt Bäche gefrieren.' },
  { id: 'summsel', n: 'Summsel', el: 'sturm', a: 'bug', f: ['antenna', 'wings', 'stripes', 'small'], pal: ['#f2d23c', '#fff8c8', '#3a3a3a', '#8a7210'], k: .7, b: [40, 50, 40, 75], r: 190, bio: [0, 1], tod: 'day', evo: ['blitzkäfer', 22], ls: [['rempler', 1], ['zischen', 1], ['fokus', 6], ['böe', 14], ['donnerschlag', 28], ['orkan', 40]], d: 'Summt so schnell, dass seine Flügel kleine Funken schlagen.' },
  { id: 'blitzkäfer', n: 'Blitzkäfer', el: 'sturm', a: 'bug', f: ['antenna', 'wings', 'stripes', 'bolts', 'horns'], pal: ['#ffe03a', '#ffffff', '#2a2a40', '#7a6210'], k: 1.15, b: [65, 88, 62, 105], r: 70, d: 'Fliegt bei Gewitter in die Wolken und lädt sich dort auf.' },
  { id: 'kieselkrebs', n: 'Kieselkrebs', el: 'fels', a: 'crab', f: ['rocks', 'small'], pal: ['#b08a5a', '#f0e0c0', '#7a5a3a', '#4a3622'], k: .8, b: [45, 55, 75, 35], r: 180, bio: [9, 2], evo: ['felspanzer', 26], ls: [['kratzer', 1], ['kiesel', 1], ['steinhaut', 6], ['biss', 12], ['felssturz', 22], ['erdbeben', 36]], d: 'Trägt einen Kieselstein als Haus und tauscht ihn, wenn er wächst.' },
  { id: 'felspanzer', n: 'Felspanzer', el: 'fels', a: 'crab', f: ['rocks', 'crystals', 'spikes', 'big'], pal: ['#8a6a4a', '#f0e0c0', '#c8a0ff', '#3a2a1a'], k: 1.4, b: [80, 90, 120, 40], r: 45, d: 'Sein Panzer ist so hart, dass Schmiede ihn als Amboss nutzen wollten.' },
  { id: 'dämmerpilz', n: 'Dämmerpilz', el: 'schatten', a: 'mush', f: ['spots', 'small', 'glowtail'], pal: ['#6a4a9a', '#e8d8ff', '#c8a0ff', '#3a2266'], k: .75, b: [55, 45, 55, 35], r: 170, bio: [3, 1], tod: 'night', evo: ['nachtschwamm', 24], ls: [['rempler', 1], ['sporen', 1], ['schattenstoß', 5], ['albtraum', 14], ['seelenraub', 26], ['finsternis', 38]], d: 'Leuchtet schwach, damit sich Wanderer im Moor verirren.' },
  { id: 'nachtschwamm', n: 'Nachtschwamm', el: 'schatten', a: 'mush', f: ['spots', 'big', 'glowtail', 'sparkle'], pal: ['#4a2a7a', '#e8d8ff', '#ff7aff', '#20103a'], k: 1.3, b: [90, 75, 85, 50], r: 50, d: 'Seine Sporen schicken jeden, der sie einatmet, in einen Albtraum.' },
  { id: 'tauchling', n: 'Tauchling', el: 'flut', a: 'bird', f: ['crest', 'small'], pal: ['#3f9be8', '#ffffff', '#f0a030', '#1a3f7a'], k: .75, b: [45, 50, 45, 65], r: 180, bio: [9, 3], evo: ['sturmalbatros', 25], ls: [['kratzer', 1], ['spritzer', 1], ['fokus', 6], ['wasserpeitsche', 13], ['strudel', 24], ['flutwelle', 38]], d: 'Taucht nach Fischen und kommt oft mit leerem Schnabel, aber nassem Kopf zurück.' },
  { id: 'sturmalbatros', n: 'Sturmalbatros', el: 'flut', a: 'bird', f: ['crest', 'bigwing', 'tailfan'], pal: ['#2a6fc8', '#ffffff', '#ffd23a', '#14407a'], k: 1.35, b: [75, 85, 70, 100], r: 50, d: 'Kann tagelang über dem Meer segeln, ohne einmal zu landen.' },
  { id: 'glutwurm', n: 'Glutwurm', el: 'glut', a: 'serp', f: ['segments', 'small', 'lavacore'], pal: ['#c23a1a', '#ffd9a8', '#ffcf3a', '#5a1a0a'], k: .8, b: [45, 58, 50, 50], r: 160, bio: [2, 5], evo: ['magmadrache', 34], ls: [['biss', 1], ['funken', 1], ['brüllen', 6], ['glutbiss', 14], ['flammwirbel', 26], ['inferno', 40]], d: 'Gräbt sich durch heißen Sand und hinterlässt glasige Spuren.' },
  { id: 'magmadrache', n: 'Magmadrache', el: 'glut', a: 'serp', f: ['wings', 'horns', 'crest', 'legs', 'lavacore'], pal: ['#a82a14', '#ffe0b0', '#ffd23a', '#3a0a04'], k: 1.55, b: [90, 110, 85, 85], r: 30, d: 'Schläft in Vulkanen. Wer ihn weckt, sollte schnell laufen können.' },
];
const SP = {}; SPECIES.forEach((s, i) => { s.no = i + 1; SP[s.id] = s; });
// Basis-Lernsets an Entwicklungen weitergeben
SPECIES.forEach(s => { if (s.evo) { const t = SP[s.evo[0]]; t.pre = s.id; } });
function rootOf(id) { let s = SP[id]; while (s.pre) s = SP[s.pre]; return s; }
function learnset(id) {
  const r = rootOf(id); if (r.ls) return r.ls;
  return [['rempler', 1], ['kratzer', 1], ['biss', 8], ['fokus', 12], ['kraftstoss', 20], ['wutangriff', 34]];
}
SP.astralon.ls = [['lichtstrahl', 1], ['finsternis', 1], ['sonnenzorn', 1], ['orkan', 1]];
SP.solgarion.ls = [['lichtstrahl', 1], ['heilglanz', 1], ['flammwirbel', 1], ['sonnenzorn', 1]];
SP.umbraxis.ls = [['seelenraub', 1], ['finsternis', 1], ['albtraum', 1], ['flutwelle', 1]];
SP.pyrrhok.ls = [['inferno', 1], ['erdbeben', 1], ['steinhaut', 1], ['glutbiss', 1]];
SP.tempestra.ls = [['orkan', 1], ['donnerschlag', 1], ['blizzard', 1], ['fokus', 1]];

// ---------- Pixel-Sprite-Generator ----------
const MS = (() => {
  const N = 64, OX = 32, OY = 58;
  function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function shade(rgb, f) { return f >= 0 ? rgb.map(c => Math.round(c + (255 - c) * f)) : rgb.map(c => Math.round(c * (1 + f))); }
  function build(sp, shiny) {
    const m = new Uint8Array(N * N);
    const set = (x, y, v) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < N && y < N) m[y * N + x] = v; };
    const E = (cx, cy, rx, ry, v) => { for (let y = Math.floor(OY + cy - ry - 1); y <= OY + cy + ry + 1; y++) for (let x = Math.floor(OX + cx - rx - 1); x <= OX + cx + rx + 1; x++) { const dx = (x + .5 - OX - cx) / rx, dy = (y + .5 - OY - cy) / ry; if (dx * dx + dy * dy <= 1) set(x, y, v); } };
    const R = (x, y, w, h, v) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(OX + x + i, OY + y + j, v); };
    const P = (pts, v) => {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
        const px = x + .5, py = y + .5; let ins = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins; }
        if (ins) set(OX + x, OY + y, v);
      }
    };
    const L = (x1, y1, x2, y2, w, v) => { const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 2) + 1; for (let i = 0; i <= n; i++) { const t = i / n; E(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, w / 2, w / 2, v); } };
    const f = new Set(sp.f), k = sp.k;
    // Materialien: 1 Körper, 2 Bauch, 3 Akzent, 4 Augenweiß, 5 Pupille, 6 dunkel, 7 Leuchten, 8 Körper dunkel (hinten)
    const eye = (x, y, big, angry) => {
      const s = big ? 2 : 1;
      R(x - 1, y - 1, 2 + (big ? 1 : 0), 2 + s, 4); R(x, y - (big ? 0 : 0), 1 + (big ? 1 : 0), 1 + s, 5); set(OX + x - 1, OY + y - 1, 4);
      if (angry) R(x - 2, y - 2, 4, 1, 6);
    };
    let headX = 0, headY = 0;
    if (sp.a === 'quad') {
      const lg = f.has('long') ? 1.25 : 1, bw = 7 * k * lg, bh = 4.6 * k, by = -(4 * k + bh), sm = f.has('small');
      const legH = 4 * k;
      // Hinterbeine
      R(Math.round(-bw * .55) - 1, Math.round(by + bh * .3), Math.max(2, Math.round(2 * k)), Math.round(legH + bh * .7), 8);
      R(Math.round(bw * .45) - 1, Math.round(by + bh * .3), Math.max(2, Math.round(2 * k)), Math.round(legH + bh * .7), 8);
      // Schwanz
      if (f.has('flametail')) { P([[-bw * .8, by], [-bw - 5 * k, by - 6 * k], [-bw - 2 * k, by - 9 * k], [-bw - 6 * k, by - 12 * k], [-bw - .5 * k, by - 8 * k], [-bw * .7, by - 2 * k]], 1); E(-bw - 4 * k, by - 10 * k, 2.6 * k, 3.4 * k, 7); E(-bw - 4 * k, by - 9.5 * k, 1.3 * k, 2 * k, 2); }
      else if (f.has('bushy')) E(-bw - 1.5 * k, by - 2.5 * k, 3 * k, 3.6 * k, 2);
      else if (f.has('thintail')) L(-bw * .9, by + 1, -bw - 7 * k, by - 4 * k, 1, 3);
      else if (f.has('leaf')) { P([[-bw * .8, by], [-bw - 6 * k, by - 5 * k], [-bw - 2 * k, by - 1.5 * k]], 3); }
      else E(-bw - 1 * k, by - 1.5 * k, 2.2 * k, 1.6 * k, 1);
      if (f.has('wings')) { P([[-bw * .2, by - bh * .6], [-bw * 1.3, by - bh * 3.2], [-bw * .3, by - bh * 2.2], [bw * .3, by - bh * .8]], 3); P([[-bw * .1, by - bh * .7], [-bw * .9, by - bh * 2.6], [-bw * .1, by - bh * 1.8]], 7); }
      // Körper
      E(0, by, bw, bh, 1);
      if (f.has('fluffy')) for (let i = -2; i <= 2; i++) E(i * bw * .35, by - bh * .75, 1.6 * k, 1.6 * k, 1);
      E(bw * .15, by + bh * .35, bw * .7, bh * .55, 2);
      if (f.has('stripes')) for (let i = -1; i <= 1; i++) P([[i * bw * .4 - 1, by - bh], [i * bw * .4 + 1.5, by - bh], [i * bw * .4 + .5, by - bh * .2]], 3);
      if (f.has('spikes')) for (let i = -2; i <= 1; i++) P([[i * bw * .3 - 1.5 * k, by - bh * .8], [i * bw * .3 - .5 * k, by - bh - 3 * k], [i * bw * .3 + 1.5 * k, by - bh * .85]], 3);
      if (f.has('flowers')) for (const [ax, ay] of [[-.5, -.8], [.1, -.95], [-.2, -.5]]) { E(ax * bw, by + ay * bh, 1.6, 1.6, 3); set(OX + ax * bw, OY + by + ay * bh, 7); }
      if (f.has('bones')) for (let i = -1; i <= 1; i++) R(Math.round(i * bw * .35), Math.round(by - bh * .6), 1, Math.round(bh * .9), 2);
      // Vorderbeine
      R(Math.round(-bw * .35), Math.round(by + bh * .4), Math.max(2, Math.round(2 * k)), Math.round(legH + bh * .6), 1);
      R(Math.round(bw * .6) - 1, Math.round(by + bh * .4), Math.max(2, Math.round(2 * k)), Math.round(legH + bh * .6), 1);
      R(Math.round(-bw * .35), -1, Math.max(2, Math.round(2 * k)), 1, 6); R(Math.round(bw * .6) - 1, -1, Math.max(2, Math.round(2 * k)), 1, 6);
      // Kopf
      const hr = (sm ? 4.6 : 4) * k, hx = bw * .85, hy = by - bh * .8 - hr * .45;
      if (f.has('mane')) { E(hx - hr * .5, hy + hr * .3, hr * 1.35, hr * 1.4, f.has('icemane') ? 7 : 3); if (f.has('flamemane')) for (let i = 0; i < 5; i++) { const a = -2.6 + i * .5; P([[hx - hr * .5 + Math.cos(a) * hr, hy + Math.sin(a) * hr], [hx - hr * .5 + Math.cos(a) * hr * 2.1, hy + Math.sin(a) * hr * 2.1], [hx - hr * .5 + Math.cos(a + .3) * hr, hy + Math.sin(a + .3) * hr]], 7); } if (f.has('icemane')) for (let i = 0; i < 5; i++) { const a = -2.8 + i * .55; P([[hx - hr * .5 + Math.cos(a) * hr, hy + Math.sin(a) * hr], [hx - hr * .5 + Math.cos(a + .15) * hr * 2, hy + Math.sin(a + .15) * hr * 2], [hx - hr * .5 + Math.cos(a + .3) * hr, hy + Math.sin(a + .3) * hr]], 3); } }
      if (f.has('ears')) { P([[hx - hr * .7, hy - hr * .5], [hx - hr * .5, hy - hr * 1.9], [hx + hr * .1, hy - hr * .8]], 1); P([[hx + hr * .1, hy - hr * .7], [hx + hr * .5, hy - hr * 1.9], [hx + hr * .8, hy - hr * .4]], 1); P([[hx - hr * .5, hy - hr * .8], [hx - hr * .45, hy - hr * 1.5], [hx - hr * .1, hy - hr * .9]], 3); if (f.has('tufts')) { set(OX + hx - hr * .5, OY + hy - hr * 2.1, 6); set(OX + hx + hr * .5, OY + hy - hr * 2.1, 6); } }
      if (f.has('longears')) { E(hx - hr * .5, hy - hr * 1.6, hr * .35, hr * 1.2, 1); E(hx + hr * .3, hy - hr * 1.7, hr * .35, hr * 1.2, 1); E(hx + hr * .3, hy - hr * 1.6, hr * .15, hr * .8, 3); }
      if (f.has('roundears')) { E(hx - hr * .6, hy - hr * .9, hr * .6, hr * .6, 1); E(hx + hr * .4, hy - hr * 1, hr * .6, hr * .6, 1); E(hx + hr * .4, hy - hr * 1, hr * .3, hr * .3, 3); }
      E(hx, hy, hr, hr * .92, 1);
      E(hx + hr * .85, hy + hr * .3, hr * .6, hr * .45, 2); set(OX + hx + hr * 1.4, OY + hy + hr * .1, 6);
      if (f.has('leaf')) { P([[hx - hr * .2, hy - hr * .9], [hx - hr * .9, hy - hr * 2.3], [hx + hr * .2, hy - hr * 1.6]], 3); E(hx - hr * .3, hy - hr * 1.3, 1, 1, 7); }
      if (f.has('antlers')) { L(hx - hr * .3, hy - hr * .7, hx - hr * 1.2, hy - hr * 2.6, 1.4, 3); L(hx - hr * .8, hy - hr * 1.8, hx - hr * 1.8, hy - hr * 2.2, 1.2, 3); L(hx + hr * .2, hy - hr * .8, hx + hr * .6, hy - hr * 2.8, 1.4, 3); L(hx + hr * .4, hy - hr * 1.9, hx + hr * 1.3, hy - hr * 2.3, 1.2, 3); E(hx + hr * .6, hy - hr * 2.8, 1.2, 1.2, 7); }
      if (f.has('bones')) { E(hx, hy - hr * .35, hr * 1.05, hr * .65, 2); R(Math.round(hx - hr * .2), Math.round(hy - hr * .5), 1, 2, 6); }
      if (f.has('halo')) { E(hx - hr * .2, hy - hr * 1.9, hr * 1.1, hr * .35, 7); E(hx - hr * .2, hy - hr * 1.9, hr * .75, hr * .15, 0); }
      eye(Math.round(hx + hr * .35), Math.round(hy - hr * .15), k < 1, k > 1.3);
      headX = hx; headY = hy;
    } else if (sp.a === 'bird') {
      const bw = 5 * k, bh = 6 * k, by = -(3 * k + bh), owl = f.has('owl');
      L(-1, by + bh * .8, -1, 0, 1, 3); L(2, by + bh * .8, 2, 0, 1, 3); R(-2, -1, 3, 1, 3); R(1, -1, 3, 1, 3);
      if (f.has('tailfan')) P([[-bw * .6, by + bh * .3], [-bw - 6 * k, by + bh * .2 - 4 * k], [-bw - 6.5 * k, by + bh * .5], [-bw - 5 * k, by + bh + 2 * k]], 3);
      else P([[-bw * .6, by + bh * .2], [-bw - 3 * k, by + bh * .7], [-bw * .5, by + bh * .8]], 1);
      if (f.has('bigwing')) P([[-bw * .4, by - bh * .3], [-bw * 1.6, by - bh * 2.2], [-bw * 2, by - bh * 1.2], [-bw * 1.4, by + bh * .3], [bw * .2, by + bh * .1]], 8);
      E(0, by, bw, bh, 1); E(bw * .25, by + bh * .3, bw * .65, bh * .6, 2);
      if (owl) for (let i = 0; i < 3; i++) R(Math.round(bw * .1 + i * 1.3), Math.round(by + bh * .1 + i * 1.6), 1, 1, 8);
      // Flügel
      P([[-bw * .5, by - bh * .3], [bw * .4, by - bh * .2], [bw * .2, by + bh * .6], [-bw * 1.3, by + bh * .9]], 3);
      if (f.has('stars')) for (const [ax, ay] of [[-.6, .1], [-.1, .2], [-.8, .6], [.1, -.1]]) set(OX + ax * bw, OY + by + ay * bh, 7);
      if (f.has('bolts')) { L(-bw * 1.6, by - bh * 1.2, -bw * 1.2, by - bh * .7, 1, 7); L(-bw * 1.2, by - bh * .7, -bw * 1.5, by - bh * .4, 1, 7); L(-bw * 1.5, by - bh * .4, -bw * 1, by, 1, 7); }
      const hr = (owl ? 4.6 : 3.6) * k, hx = owl ? bw * .25 : bw * .6, hy = by - bh * .75 - (owl ? 0 : hr * .3);
      if (f.has('crest')) { P([[hx - hr * .8, hy - hr * .6], [hx - hr * 2.2, hy - hr * 1.8], [hx - hr * .3, hy - hr * .95]], 3); P([[hx - hr * .5, hy - hr * .8], [hx - hr * 1.2, hy - hr * 2.2], [hx, hy - hr * .95]], 3); }
      if (f.has('tufts') || owl) { P([[hx - hr * .8, hy - hr * .5], [hx - hr * .9, hy - hr * 1.5], [hx - hr * .3, hy - hr * .8]], 1); P([[hx + hr * .3, hy - hr * .8], [hx + hr * .8, hy - hr * 1.5], [hx + hr * .8, hy - hr * .5]], 1); }
      E(hx, hy, hr, hr * .9, 1);
      if (owl) { E(hx - hr * .35, hy, hr * .45, hr * .45, 2); E(hx + hr * .45, hy, hr * .45, hr * .45, 2); P([[hx + hr * .05, hy + hr * .2], [hx + hr * .25, hy + hr * .8], [hx + hr * .45, hy + hr * .2]], 3); R(Math.round(hx - hr * .5), Math.round(hy - hr * .2), 2, 2, 7); R(Math.round(hx + hr * .35), Math.round(hy - hr * .2), 2, 2, 7); set(OX + hx - hr * .5 + 1, OY + hy - hr * .2 + 1, 5); set(OX + hx + hr * .35 + 1, OY + hy - hr * .2 + 1, 5); }
      else { P([[hx + hr * .8, hy - hr * .2], [hx + hr * 2, hy + hr * .15], [hx + hr * .8, hy + hr * .45]], 3); eye(Math.round(hx + hr * .3), Math.round(hy - hr * .2), k < 1, k > 1.3); }
      if (f.has('halo')) { E(hx, hy - hr * 1.8, hr * 1.1, hr * .3, 7); E(hx, hy - hr * 1.8, hr * .75, hr * .12, 0); }
      headX = hx; headY = hy;
    } else if (sp.a === 'blob') {
      const r = 7 * k, by = -r * .85;
      if (f.has('drop')) P([[-r * .45, by - r * .6], [0, by - r * 1.8], [r * .45, by - r * .6]], 1);
      if (f.has('swirl')) { L(-r * .2, by - r * .8, -r * .8, by - r * 1.6, 1.4, 3); L(-r * .8, by - r * 1.6, -r * .1, by - r * 2, 1.4, 3); }
      if (f.has('ears')) { P([[-r * .7, by - r * .4], [-r * .9, by - r * 1.4], [-r * .2, by - r * .8]], 1); P([[r * .2, by - r * .8], [r * .9, by - r * 1.4], [r * .7, by - r * .4]], 1); }
      E(0, by, r, r * .85, 1); R(Math.round(-r * .9), Math.round(by + r * .3), Math.round(r * 1.8), Math.round(r * .55), 1);
      E(r * .1, by + r * .35, r * .6, r * .4, 2);
      if (f.has('fins')) { P([[-r, by], [-r - 3 * k, by - 2 * k], [-r - 2 * k, by + 2 * k]], 3); P([[r * .9, by + r * .1], [r + 3 * k, by - 2 * k], [r + 2 * k, by + 2 * k]], 3); }
      if (f.has('leaf')) { L(0, by - r * .8, r * .1, by - r * 1.2, 1, 6); P([[r * .1, by - r * 1.15], [r * .9, by - r * 1.6], [r * .5, by - r * 1.05]], 3); }
      if (f.has('sparkle')) { set(OX - r * .5, OY + by - r * .3, 7); set(OX + r * .3, OY + by + r * .1, 7); set(OX - r * .2, OY + by + r * .4, 7); }
      if (f.has('swirl')) { E(-r * .4, by, r * .25, r * .12, 3); E(r * .3, by + r * .25, r * .3, r * .12, 3); }
      eye(Math.round(-r * .25), Math.round(by - r * .15), true, false); eye(Math.round(r * .4), Math.round(by - r * .15), true, false);
      R(Math.round(r * .02), Math.round(by + r * .25), 2, 1, 6);
      headX = 0; headY = by;
    } else if (sp.a === 'serp') {
      const segs = f.has('segments') ? 6 : 7, r0 = 3.2 * k, len = 16 * k;
      const pts = []; for (let i = 0; i < segs; i++) { const t = i / (segs - 1); pts.push([-len * .55 + t * len, -r0 - 1 - Math.sin(t * 3.4 + .4) * 2.2 * k - t * 3 * k, r0 * (.55 + t * .45)]); }
      if (f.has('wings')) { const [wx, wy] = pts[3]; P([[wx - 2, wy - 2], [wx - 12 * k, wy - 14 * k], [wx - 2 * k, wy - 9 * k], [wx + 4 * k, wy - 3]], 3); P([[wx - 1, wy - 3], [wx - 8 * k, wy - 12 * k], [wx - 1 * k, wy - 8 * k]], 7); }
      if (f.has('legs')) for (const i of [1, 4]) { const [lx, ly] = pts[i]; R(Math.round(lx - 1), Math.round(ly), 2, Math.round(-ly), 8); R(Math.round(lx + 1), -1, 2, 1, 6); }
      if (f.has('glowtail')) E(pts[0][0] - 1, pts[0][1], r0 * .9, r0 * .9, 7);
      for (let i = 0; i < segs; i++) { const [x, y, r] = pts[i]; E(x, y, r, r, 1); E(x + r * .15, y + r * .35, r * .65, r * .45, 2); if (f.has('segments') && i % 2) E(x, y - r * .3, r * .7, r * .3, 3); if (f.has('spots') && i % 2) E(x - r * .2, y - r * .3, r * .35, r * .3, 7); if (f.has('spikes') && i > 0 && i < segs - 1) P([[x - r * .4, y - r * .8], [x, y - r - 2.5 * k], [x + r * .4, y - r * .8]], 3); }
      if (f.has('fins')) { const [fx, fy, fr] = pts[2]; P([[fx - fr, fy - fr * .7], [fx - fr * .2, fy - fr * 2.3], [fx + fr * 1.4, fy - fr * .7]], 3); }
      const [hx0, hy0, hr0] = pts[segs - 1], hr = hr0 * 1.25, hx = hx0 + hr * .4, hy = hy0 - hr * .3;
      if (f.has('crest')) for (let i = 0; i < 3; i++) P([[hx - hr * (.9 - i * .4), hy - hr * .6], [hx - hr * (1.4 - i * .4), hy - hr * 1.9], [hx - hr * (.5 - i * .4), hy - hr * .8]], 3);
      if (f.has('horns')) { L(hx - hr * .2, hy - hr * .7, hx - hr * 1.2, hy - hr * 1.9, 1.3, 2); L(hx + hr * .3, hy - hr * .8, hx + hr * .1, hy - hr * 2, 1.3, 2); }
      if (f.has('antenna')) { L(hx, hy - hr * .7, hx - hr * .4, hy - hr * 1.9, 1, 6); L(hx + hr * .4, hy - hr * .7, hx + hr * .7, hy - hr * 1.9, 1, 6); set(OX + hx - hr * .4, OY + hy - hr * 2, 7); set(OX + hx + hr * .7, OY + hy - hr * 2, 7); }
      E(hx, hy, hr * 1.1, hr * .9, 1); E(hx + hr * .7, hy + hr * .25, hr * .6, hr * .4, 2);
      if (f.has('gills')) for (let i = 0; i < 3; i++) { P([[hx - hr * .9, hy - hr * .3 + i * 1.3], [hx - hr * 1.9, hy - hr * .9 + i * 1.6], [hx - hr * .8, hy + i * 1.3]], 7); }
      eye(Math.round(hx + hr * .3), Math.round(hy - hr * .25), k < 1, k > 1.3);
      headX = hx; headY = hy;
    } else if (sp.a === 'bug') {
      const r = 3 * k, by = -10 * k;
      const ww = f.has('bigwing') ? 1.35 : 1;
      P([[0, by], [-10 * k * ww, by - 10 * k * ww], [-12 * k * ww, by - 2 * k], [-3 * k, by + 2 * k]], 7);
      P([[0, by + 1], [-8 * k * ww, by + 7 * k * ww], [-3 * k, by + 4 * k]], 7);
      P([[-1, by], [-7 * k * ww, by - 7 * k * ww], [-8 * k * ww, by - 2 * k]], 3);
      E(-r * 1.2, by + r * .4, r * 1.4, r * .8, 1); E(0, by, r * .9, r * .9, 1); E(r * 1.2, by - r * .4, r * 1.05, r, 1);
      E(r * 1.3, by - r * .2, r * .6, r * .5, 2);
      L(r * 1.2, by - r, r * .4, by - r * 3, 1, 6); L(r * 1.6, by - r, r * 2.4, by - r * 3, 1, 6); E(r * .4, by - r * 3, 1, 1, 7); E(r * 2.4, by - r * 3, 1, 1, 7);
      L(-r * .3, by + r * .7, -r * .6, by + r * 2.5, 1, 6); L(r * .4, by + r * .6, r * .6, by + r * 2.4, 1, 6);
      if (f.has('halo')) { E(r * 1.2, by - r * 2.2, r * 1.2, r * .35, 7); E(r * 1.2, by - r * 2.2, r * .8, r * .12, 0); }
      eye(Math.round(r * 1.5), Math.round(by - r * .5), true, false);
      headX = r * 1.2; headY = by - r * .4;
    } else if (sp.a === 'golem') {
      const w = 6 * k * (f.has('big') ? 1.1 : 1), h = 7 * k, by = -h - 3 * k;
      R(Math.round(-w * .6), Math.round(by + h * .7), Math.round(w * .45), Math.round(h * .3 + 3 * k), 8); R(Math.round(w * .2), Math.round(by + h * .7), Math.round(w * .45), Math.round(h * .3 + 3 * k), 8);
      R(Math.round(-w), Math.round(by - h * .6), Math.round(w * 2), Math.round(h * 1.4), 1); E(0, by - h * .6, w, 2 * k, 1);
      R(Math.round(-w * .6), Math.round(by), Math.round(w * 1.3), Math.round(h * .6), 2);
      if (f.has('lavacore')) { E(0, by + h * .1, w * .45, h * .35, 7); }
      if (f.has('rocks')) { E(-w * .9, by - h * .7, 2.2 * k, 1.8 * k, 3); E(w * .4, by - h * .9, 1.8 * k, 1.5 * k, 3); }
      if (f.has('crystals')) for (let i = 0; i < 3; i++) P([[-w * .6 + i * w * .5, by - h * .8], [-w * .5 + i * w * .5 + .5, by - h * .8 - 4 * k - i * k], [-w * .3 + i * w * .5, by - h * .8]], 7);
      if (f.has('icicles')) for (let i = 0; i < 4; i++) P([[-w + i * w * .55, by + h * .8], [-w * .8 + i * w * .55, by + h * .8 + 2 * k], [-w * .6 + i * w * .55, by + h * .8]], 3);
      // Arme
      R(Math.round(-w - 2.5 * k), Math.round(by - h * .3), Math.round(2.5 * k), Math.round(h * .9), 1); R(Math.round(w), Math.round(by - h * .3), Math.round(2.5 * k), Math.round(h * .9), 1);
      R(Math.round(-w - 2.5 * k), Math.round(by + h * .55), Math.round(2.5 * k), Math.round(1.5 * k), 3); R(Math.round(w), Math.round(by + h * .55), Math.round(2.5 * k), Math.round(1.5 * k), 3);
      const hy = by - h * .55;
      if (f.has('hat')) { P([[-w * .9, hy - 1], [w * .2, hy - 7 * k], [w * .9, hy - 1]], 3); E(w * .2, hy - 7 * k, 1.3 * k, 1.3 * k, 4); }
      if (f.has('lavacore')) { R(Math.round(-w * .2), Math.round(hy - 1), Math.round(2 * k), Math.round(1.6 * k), 7); R(Math.round(w * .45), Math.round(hy - 1), Math.round(2 * k), Math.round(1.6 * k), 7); } else { eye(Math.round(-w * .15), Math.round(hy + 1), true, k > 1.3); eye(Math.round(w * .5), Math.round(hy + 1), true, k > 1.3); }
      headX = 0; headY = hy;
    } else if (sp.a === 'crab') {
      const w = 7 * k, h = 4 * k, by = -h - 3 * k;
      for (let i = 0; i < 3; i++) { L(-w * .5 + i * w * .4, by + h * .3, -w * .8 + i * w * .45, 0, 1, 8); }
      E(-w - 2 * k, by - h * .5, 3 * k, 2.6 * k, 1); P([[-w - 4.5 * k, by - h * .6], [-w - 2 * k, by - h * 1.8], [-w - 1 * k, by - h * .8]], 3);
      E(0, by, w, h, 1); E(0, by + h * .4, w * .7, h * .45, 2);
      if (f.has('spikes')) for (let i = -2; i <= 2; i++) P([[i * w * .35 - 1.2, by - h * .8], [i * w * .35, by - h - 2.5 * k], [i * w * .35 + 1.2, by - h * .8]], 3);
      if (f.has('pearl')) { E(w * .1, by - h * .2, 1.8 * k, 1.8 * k, 3); set(OX + w * .1 - 1, OY + by - h * .2 - 1, 7); }
      E(w + 2 * k, by - h * .5, 3.2 * k, 2.8 * k, 1); P([[w + 4.5 * k, by - h * .7], [w + 3 * k, by - h * 2], [w + 1 * k, by - h * .8]], 3);
      L(-w * .25, by - h * .7, -w * .3, by - h * 1.6, 1, 1); L(w * .25, by - h * .7, w * .3, by - h * 1.6, 1, 1);
      eye(Math.round(-w * .3), Math.round(by - h * 1.8), false, false); eye(Math.round(w * .3), Math.round(by - h * 1.8), false, false);
      headX = 0; headY = by - h;
    } else if (sp.a === 'wisp') {
      const r = 5.5 * k, by = -r - 6 * k;
      P([[-r * .8, by + r * .3], [-r * .2, by + r * 2.4], [r * .1, by + r * .9], [r * .5, by + r * 2], [r * .8, by + r * .3]], 1);
      E(0, by, r, r, 1); E(0, by - r * .1, r * .6, r * .6, 7); E(0, by + r * .3, r * .7, r * .35, 2);
      if (f.has('swirl')) { E(0, by + r * .85, r * 1.1, r * .25, 3); E(r * .1, by + r * 1.5, r * .8, r * .2, 3); }
      if (f.has('bolts')) { L(r * .9, by - r, r * 1.5, by - r * .3, 1, 7); L(r * 1.5, by - r * .3, r * 1.1, by + r * .2, 1, 7); }
      if (f.has('lantern')) { R(Math.round(r * 1.1), Math.round(by - r * .2), Math.round(3 * k), Math.round(4 * k), 3); R(Math.round(r * 1.1 + 1), Math.round(by - r * .2 + 1), Math.round(3 * k - 2), Math.round(4 * k - 2), 7); L(r * 1.1 + 1.5 * k, by - r * .2, r * .6, by - r * .6, 1, 6); }
      eye(Math.round(-r * .3), Math.round(by - r * .1), true, k > 1.3); eye(Math.round(r * .35), Math.round(by - r * .1), true, k > 1.3);
      headX = 0; headY = by;
    } else if (sp.a === 'mush') {
      const r = 6 * k, sh = 6 * k;
      R(Math.round(-2 * k), -1, Math.round(2 * k), 1, 6); R(Math.round(1 * k), -1, Math.round(2 * k), 1, 6);
      if (f.has('arms')) { L(-r * .6, -sh * .7, -r * 1.1, -sh * .2, 1.8, 1); L(r * .6, -sh * .7, r * 1.1, -sh * .2, 1.8, 1); }
      E(0, -sh * .6, r * .6, sh * .65, 1); E(.5, -sh * .45, r * .4, sh * .4, 2);
      E(0, -sh - r * .2, r * 1.2, r * .75, 3); R(Math.round(-r * 1.2), Math.round(-sh - r * .2), Math.round(r * 2.4), Math.round(r * .3), 3);
      if (f.has('dots')) for (const [ax, ay] of [[-.6, -.3], [.1, -.55], [.6, -.2], [-.15, -.1]]) E(ax * r, -sh - r * .2 + ay * r, 1.2 * k, 1 * k, 2);
      eye(Math.round(-r * .2), Math.round(-sh * .55), true, false); eye(Math.round(r * .3), Math.round(-sh * .55), true, false);
      headX = 0; headY = -sh * .6;
    }
    if (f.has('legend')) { /* Aura via Leuchtpunkte */ for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; set(OX + headX + Math.cos(a) * 14, OY + headY - 4 + Math.sin(a) * 6, 7); } }
    // ---- Rendern mit Schattierung + farbigem Umriss ----
    let pal = sp.pal;
    if (shiny) pal = shinyPal(pal);
    const body = hexRgb(pal[0]), belly = hexRgb(pal[1]), acc = hexRgb(pal[2]), dk = hexRgb(pal[3] || '#202020');
    const cols = [null, body, belly, acc, [255, 255, 255], [24, 18, 30], shade(dk, -.25), shade(hexRgb(sp.pal[4] || ELEM[sp.el].col), .35), shade(body, -.28)];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (m[y * N + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(N - 1, x1 + 1); y1 = Math.min(N - 1, y1 + 1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const img = g.createImageData(w, h);
    const at = (x, y) => (x < 0 || y < 0 || x >= N || y >= N) ? 0 : m[y * N + x];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const v = m[y * N + x], o = ((y - y0) * w + (x - x0)) * 4;
      let rgb = null;
      if (v) {
        rgb = cols[v];
        if (v === 7) { const gl = hexRgb(ELEM[sp.el].col); rgb = shiny ? shade(hexRgb(pal[2]), .4) : shade(gl, .45); }
        if (v !== 4 && v !== 5 && v !== 7) {
          const up = at(x, y - 1), dn = at(x, y + 1), lf = at(x - 1, y);
          if (!up || (up !== v && up !== 2 && v !== 2 && up === 0)) rgb = shade(rgb, .22);
          else if (!dn) rgb = shade(rgb, -.22);
          else if (!lf) rgb = shade(rgb, -.08);
          // grobes Dithering für Volumen
          const relY = (y - y0) / h; if (relY > .62 && ((x + y) & 1) && v !== 2) rgb = shade(rgb, -.08);
        }
      } else {
        // Umriss: Nachbar gefüllt?
        let nb = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = at(x + dx, y + dy); if (q) { nb = q; break; } }
        if (nb) { const base = nb === 7 ? shade(hexRgb(ELEM[sp.el].col), -.35) : nb === 4 || nb === 5 ? [24, 18, 30] : shade(cols[nb === 2 ? 1 : nb], -.62); rgb = base; }
      }
      if (rgb) { img.data[o] = rgb[0]; img.data[o + 1] = rgb[1]; img.data[o + 2] = rgb[2]; img.data[o + 3] = 255; }
    }
    g.putImageData(img, 0, 0);
    return { c, ax: OX - x0, ay: OY - y0, hx: OX + headX - x0, hy: OY + headY - y0 };
  }
  function shinyPal(p) {
    // Schimmernd: Farbton drehen
    return p.map((h, i) => { if (i === 1) return h; const [r, g, b] = hexRgb(h); const ang = 2.2; const cs = Math.cos(ang), sn = Math.sin(ang); const k3 = 1 / 3, sq = Math.sqrt(k3);
      const mat = [[cs + (1 - cs) * k3, k3 * (1 - cs) - sq * sn, k3 * (1 - cs) + sq * sn], [k3 * (1 - cs) + sq * sn, cs + k3 * (1 - cs), k3 * (1 - cs) - sq * sn], [k3 * (1 - cs) - sq * sn, k3 * (1 - cs) + sq * sn, cs + k3 * (1 - cs)]];
      const o = mat.map(rw => clamp(Math.round(rw[0] * r + rw[1] * g + rw[2] * b), 0, 255)); return '#' + o.map(v => v.toString(16).padStart(2, '0')).join(''); });
  }
  const cache = new Map();
  function get(id, shiny) { const key = id + (shiny ? '*' : ''); let s = cache.get(key); if (!s) { s = build(SP[id], shiny); cache.set(key, s); } return s; }
  const sil = new Map();
  function silhouette(id) { let s = sil.get(id); if (!s) { const b = get(id); const c = document.createElement('canvas'); c.width = b.c.width; c.height = b.c.height; const g = c.getContext('2d'); g.drawImage(b.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1a1420'; g.fillRect(0, 0, c.width, c.height); s = { ...b, c }; sil.set(id, s); } return s; }
  return { get, silhouette };
})();
