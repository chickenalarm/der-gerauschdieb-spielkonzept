// Alle Inhalte des Spiels: Geräusche, Wirkungen, Viertel, Geschichte.
// Wer ein neues Viertel bauen will, braucht nur diese Datei.

// alle = Sekunden zwischen zwei Lauten im Rucksack, r = Hörweite in Feldern
const KLAENGE = {
  plaetschern: { name: 'Plätschern', eig: 'fließt',       farbe: '#1ba3e8', alle: 7.5, r: 2.6, wort: 'platsch', zack: 6,  amp: .05 },
  klirren:     { name: 'Klirren',    eig: 'zerbrechlich', farbe: '#ff6fbd', alle: 8,   r: 3.2, wort: 'klirr',   zack: 22, amp: .07 },
  bellen:      { name: 'Bellen',     eig: 'wachsam',      farbe: '#ff9a1f', alle: 7,   r: 6,   wort: 'wuff!',   zack: 12, amp: .09 },
  schnarchen:  { name: 'Schnarchen', eig: 'schläft',      farbe: '#9478ff', alle: 5.5, r: 3.4, wort: 'chrrr',   zack: 4,  amp: .08 },
  schritte:    { name: 'Schritte',   eig: 'kann gehen',   farbe: '#5fbf4a', alle: 4.5, r: 2.6, wort: 'tapp',    zack: 8,  amp: .03 },
  ticken:      { name: 'Ticken',     eig: 'bewegt sich im Takt', farbe: '#ffd02e', alle: 2.3, r: 1.9, wort: 'tick', zack: 0, amp: 0 },
  knistern:    { name: 'Knistern',   eig: 'brennt',       farbe: '#ff5230', alle: 5.5, r: 2.4, wort: 'knister', zack: 30, amp: .05 },
  stille:      { name: 'Stille',     eig: 'vergisst',     farbe: '#f4f2ec', alle: 6,   r: 5,   wort: '. . .',   zack: 0,  amp: 0 },
};

// Name im Schild + was passiert, wenn man etwas klaut (leer) oder einsetzt
const DINGE = {
  fluss: { name: 'Fluss',
    leer: 'Der Fluss erstarrt mitten in der Welle.',
    plaetschern: 'Der Fluss fließt wieder, als wäre nichts gewesen.',
    klirren: 'Der Fluss ist jetzt dünn wie ein Weinglas. Betreten auf eigene Gefahr.',
    bellen: 'Der Fluss bellt. Die Enten ziehen um.',
    schnarchen: 'Der Fluss schläft tief und fest. Du kannst drüberlaufen.',
    schritte: 'Der Fluss ist davongelaufen. Zurück bleibt ein trockenes Bett.',
    ticken: 'Ebbe. Flut. Ebbe. Flut. Im Sekundentakt.',
    knistern: 'Der Fluss brennt. Das hättest du nicht erwartet, und er auch nicht.' },
  glas: { name: 'Glassteg',
    leer: 'Ohne Klirren kann das Glas nicht zerspringen. Der Steg trägt dich.',
    plaetschern: 'Der Steg ist flüssiges Glas. Schön, aber nicht begehbar.',
    klirren: 'Das Glas ist wieder Glas. Ein Schritt, und es bricht.',
    bellen: 'Der Steg bellt. Er lässt aber jeden drüber.',
    schnarchen: 'Der Steg schnarcht. Tritt leise auf.',
    schritte: 'Der Steg tippelt auf der Stelle. Er hält.',
    ticken: 'Der Steg tickt wie eine dünne Uhr. Er hält.',
    knistern: 'Glas brennt nicht. Der Steg ist jetzt mollig warm.' },
  mauer: { name: 'Mauer',
    leer: 'Die Mauer ist wieder nur eine Mauer.',
    plaetschern: 'Die Mauer zerfließt und versickert zwischen den Steinen.',
    klirren: 'Die Mauer ist jetzt so zerbrechlich wie eine Vase.',
    bellen: 'Die Mauer bellt. Das hört man weit.',
    schnarchen: 'Die Mauer schnarcht im Stehen.',
    schritte: 'Die Mauer will los. Ihr fehlen bloß die Beine.',
    ticken: 'Die Mauer tickt. Das macht nervös, sonst nichts.',
    knistern: 'Stein brennt nicht. Du könntest dir hier aber die Hände wärmen.' },
  tor: { name: 'Tor',
    leer: 'Das Tor hält still.',
    plaetschern: 'Das Tor zerfließt zu einer Pfütze aus Eisen.',
    klirren: 'Das Eisen ist jetzt zerbrechlich wie Porzellan.',
    bellen: 'Ein Wachtor. Es nimmt das sehr wörtlich.',
    schnarchen: 'Das Tor schläft. Es schläft geschlossen.',
    schritte: 'Das Tor scharrt mit den Angeln.',
    ticken: 'Auf. Zu. Auf. Zu. Das Tor geht nach der Uhr.',
    knistern: 'Das Eisen glüht ein bisschen. Offen ist es nicht.' },
  hecke: { name: 'Dornenhecke',
    leer: 'Die Hecke steht wieder stumm da.',
    plaetschern: 'Die Hecke wird gegossen. Sie freut sich und wächst nach.',
    klirren: 'Die Dornen klingeln, aber sie biegen sich nur.',
    bellen: 'Eine Hecke, die bellt. Briefträger machen einen Bogen.',
    schnarchen: 'Die Hecke schnarcht sich durch die Nacht.',
    schritte: 'Die Hecke zerrt an ihren Wurzeln. Vergeblich.',
    ticken: 'Die Hecke wächst jetzt nach Stundenplan.',
    knistern: 'Die Hecke geht in Flammen auf.' },
  statue: { name: 'Standbild',
    leer: 'Das Standbild erinnert sich, dass es aus Stein ist.',
    plaetschern: 'Das Standbild zerfließt. Der Sockel gleich mit.',
    klirren: 'General von Hornstein ist jetzt aus Porzellan.',
    bellen: 'Der General bellt über den ganzen Platz. Das will jede Wache sehen.',
    schnarchen: 'Der General schnarcht. Wie zu Lebzeiten.',
    schritte: 'Der General steigt von seinem Posten und geht zur Seite.',
    ticken: 'Der General salutiert im Sekundentakt.',
    knistern: 'Der General glüht vor Eifer. Er bleibt aber stehen.' },
  hund: { name: 'Wachhund',
    leer: 'Ohne Bellen ist er nur noch ein Hund. Er wedelt.',
    plaetschern: 'Der Hund macht eine sehr lange Pfütze.',
    klirren: 'Der Hund rührt sich nicht mehr. Aus Vorsicht.',
    bellen: 'Der Hund bellt wieder und meint es ernst.',
    schnarchen: 'Der Hund schläft und jagt im Traum Briefträger.',
    schritte: 'Der Hund läuft im Kreis und ist sehr zufrieden.',
    ticken: 'Der Hund wedelt jetzt im Takt.',
    knistern: 'Der Hund ist jetzt ein Ofen. Er findet es herrlich.' },
  wache: { name: 'Wache',
    leer: 'Ohne Schritte kommt die Wache nicht vom Fleck. Sehen kann sie noch.',
    geweckt: 'Ohne Schnarchen kein Schlaf. Die Wache blinzelt. Lauf!',
    plaetschern: 'Die Wache muss ganz dringend und dreht sich zur Wand.',
    klirren: 'Die Wache hat Angst zu zerspringen und bewegt sich nicht mehr.',
    bellen: 'Die Wache bellt. Ihre Kollegen wollen das unbedingt sehen.',
    schnarchen: 'Die Wache sackt zusammen und schläft.',
    schritte: 'Die Wache kann wieder gehen. War das klug?',
    ticken: 'Die Wache dreht sich wie eine Figur auf der Spieluhr.',
    knistern: 'Die Wache brennt vor Diensteifer und sieht noch weiter.' },
  uhr: { name: 'Standuhr',
    leer: 'Die Uhr bleibt stehen, und alles, was an ihr hängt, auch.',
    plaetschern: 'Die Zeit verrinnt. Wörtlich.',
    klirren: 'Die Zeit könnte jeden Moment zerspringen.',
    bellen: 'Die Uhr bellt zur vollen Stunde. Und dazwischen.',
    schnarchen: 'Die Uhr schläft. Es ist jetzt immer kurz vor halb.',
    schritte: 'Die Uhr geht. Aber falsch.',
    ticken: 'Tick, tack. Die Uhr treibt wieder ihre Brücke an.',
    knistern: 'Die Zeit verbrennt. Man merkt es kaum.' },
  getriebe: { name: 'Getriebe',
    leer: 'Das Getriebe hält an. Was es bewegt hat, bleibt, wie es ist.',
    plaetschern: 'Das Getriebe tropft. Mehr nicht.',
    klirren: 'Die Zahnräder sind jetzt aus Glas. Lieber nicht anfassen.',
    bellen: 'Das Getriebe bellt nach Öl.',
    schnarchen: 'Das Getriebe schnarcht. Es ist wohl Feierabend.',
    schritte: 'Das Getriebe läuft. Aber nur auf der Stelle.',
    ticken: 'Die Zahnräder greifen. Die Brücke hebt und senkt sich.',
    knistern: 'Das Getriebe läuft heiß, ohne zu laufen.' },
  feuer: { name: 'Feuerschale',
    leer: 'Ohne Knistern keine Flamme. Es wird dunkel.',
    plaetschern: 'Aus der Feuerschale wird ein sehr kleiner Teich.',
    klirren: 'In der Schale liegen jetzt eiskalte Funken.',
    bellen: 'Die Schale bellt ins Dunkel.',
    schnarchen: 'Die Glut schläft.',
    schritte: 'Die Schale geht aus. Also spazieren.',
    ticken: 'Die Schale tickt. Bitte zurücktreten.',
    knistern: 'Die Flamme schlägt hoch. Das sieht man weit.' },
  brunnen: { name: 'Brunnen',
    leer: 'Der Brunnen verstummt. Jetzt hört man hier jedes Wort.',
    plaetschern: 'Der Brunnen rauscht und übertönt, was in deinem Rucksack lärmt.',
    klirren: 'Der Brunnen spuckt Scherben, sehr hübsche.',
    bellen: 'Der Brunnen bellt. Tauben verlassen den Platz.',
    schnarchen: 'Der Brunnen gluckst im Schlaf.',
    schritte: 'Der Brunnen läuft aus.',
    ticken: 'Der Brunnen tropft auf die Sekunde genau.',
    knistern: 'Feuer im Brunnen. Die Goldfische sind entrüstet.' },
  scheibe: { name: 'Schaufenster',
    leer: 'Ohne Klirren ist die Scheibe unzerbrechlich. Der Glaser wird staunen.',
    plaetschern: 'Die Scheibe läuft an sich selbst herunter.',
    klirren: 'Die Scheibe ist wieder aus Glas. Finger weg.',
    bellen: 'Die Scheibe bellt die Kundschaft an.',
    schnarchen: 'Das Schaufenster schnarcht. Geschlossen.',
    schritte: 'Das Schaufenster möchte einen Bummel machen.',
    ticken: 'Im Schaufenster tickt es. Sonderangebot.',
    knistern: 'Heiße Ware.' },
};

// Die gestohlene Melodie: acht Stellen, sieben Töne. An der vierten steht nichts.
const MELODIE = [
  { name: 'D', hz: 587.33, y: 3 },
  { name: 'G', hz: 783.99, y: 0 },
  { name: 'H', hz: 987.77, y: -2 },
  null,
  { name: 'A', hz: 880.00, y: -1 },
  { name: 'G', hz: 783.99, y: 0 },
  { name: 'E', hz: 659.25, y: 2 },
  { name: 'D', hz: 587.33, y: 3 },
];
const STELLE = [0, 1, 2, 4, 5, 6, 7]; // Viertel -> Stelle in der Melodie

const LICHT = {
  daemmer: { hg: '#7c4a5a', himmel: '#e9c2c4', boden: '#6a5270', hemi: .72, sonne: '#ffd9b0', kraft: .78 },
  blau:    { hg: '#1d4a5c', himmel: '#a9d0de', boden: '#2e4f66', hemi: .70, sonne: '#f3f0e2', kraft: .66 },
  nacht:   { hg: '#19403f', himmel: '#9fcac2', boden: '#23504f', hemi: .62, sonne: '#eaf3e2', kraft: .62 },
  mond:    { hg: '#3a3a5e', himmel: '#c2c4ea', boden: '#43406b', hemi: .66, sonne: '#f0ecff', kraft: .62 },
  drei:    { hg: '#234a3c', himmel: '#b8d6bd', boden: '#2f5a4a', hemi: .60, sonne: '#fff3cf', kraft: .62 },
  dunkel:  { hg: '#1b1b2e', himmel: '#8a8fc4', boden: '#2a2740', hemi: .30, sonne: '#a9b6f0', kraft: .17 },
  frueh:   { hg: '#9a5b57', himmel: '#f3cdbf', boden: '#735468', hemi: .74, sonne: '#ffdfb8', kraft: .74 },
  stube:   { hg: '#4a3142', himmel: '#dcb9b4', boden: '#5a4356', hemi: .62, sonne: '#ffd7a6', kraft: .72 },
  morgen:  { hg: '#f0a987', himmel: '#ffe9d6', boden: '#a5788a', hemi: .82, sonne: '#ffe6bd', kraft: .82 },
};

// # Haus  . Straße  ~ Fluss  : Graben  x Kisten  t Baum  S Start  T Ton  Buchstaben = dinge
const VIERTEL = [
  { name: 'Flussviertel', licht: 'daemmer', saat: 11,
    brief: ['Man sagt, du kannst Dingen ihr Geräusch nehmen. Gut. Dann bist du der einzige Mensch, der uns helfen kann.',
      'Seit einem Jahr hat die Stadt keine Musik mehr. Jemand hat sie gestohlen: sieben Töne, jeder in einem anderen Viertel versteckt. Der erste liegt hinter der alten Mühle.',
      'Sei leise. Aber das bist du ja immer.'],
    fund: 'Der Ton ist warm. Er riecht nach Lindenblütentee. Du wusstest nicht, dass Töne riechen können.',
    karte: `
#######~~###########
##....x~~##...##..##
#......~~M.....#...#
#......~~...t..#...#
#.S....~~......G.T.#
#......~~......#...#
#..t...~~......#...#
##....x~~x...x.#..##
#######~~###########`,
    dinge: { M: { art: 'muehle', quelle: 'fluss' }, G: { art: 'tor', quelle: 'fluss' } },
    hinweise: [
      { x: 2, z: 4, r: 9, text: 'Lauf mit WASD, den Pfeiltasten oder per Klick. Deine Schritte sind lautlos. Das waren sie schon immer.' },
      { x: 6, z: 4, r: 2.2, text: 'Der Fluss versperrt dir den Weg. Klau ihm sein Plätschern mit {E}.' },
      { x: 10, z: 4, r: 1.6, hat: 'plaetschern', text: 'Ohne Wasser steht das Mühlrad, und das Tor bleibt zu. Dreh dich um und gib dem Fluss sein Plätschern mit {1} zurück.' },
    ],
    tipps: ['Stell dich ans Ufer und klau dem Fluss sein Plätschern. Dann erstarrt er.',
      'Das Mühlrad hebt das Tor. Es dreht sich nur, solange der Fluss fließt.',
      'Lauf hinüber und setz dem Fluss von der anderen Seite sein Plätschern wieder ein.'] },

  { name: 'Glasergasse', licht: 'blau', saat: 23,
    brief: ['Du hast den ersten Ton gefunden. Ich habe ihn bis hier oben gehört.',
      'Ich habe mich umgehört. Niemand hat den Dieb gesehen, und gehört hat ihn auch keiner. Keine Schritte, kein Atem. Als wäre er selbst gar nicht da gewesen.',
      'Der zweite Ton ist in der Glasergasse eingemauert. Vorsicht, dort geht eine Wache.'],
    fund: 'Auf dem Ton ist ein Daumenabdruck. Deiner passt genau darauf. Daumen sehen sich eben ähnlich.',
    karte: `
######:::#############
#.....:::........#####
#.....:::..xx....#...#
#.t...:::..xx....#...#
#.....:::........#...#
#.S...ggg........W.T.#
#.....:::........#...#
#.....:::..xx....#...#
#.t...:::..xx....#...#
#.....:::........#####
######:::#############`,
    dinge: { g: { art: 'glas', grund: ':', klang: 'klirren' }, W: { art: 'mauer' } },
    wachen: [{ route: [[14, 9], [10, 9], [10, 1], [14, 1]] }],
    hinweise: [
      { x: 5, z: 5, r: 2, text: 'Der Steg ist aus Glas und so dünn, dass er schon beim Hinsehen klirrt.' },
      { x: 9, z: 5, r: 1.4, hat: 'klirren', text: 'Was in deinem Rucksack steckt, macht ab und zu Lärm. Der Ring am Boden zeigt, wie weit man ihn hört. Halte {Shift}, um den Rucksack zuzuhalten.' },
      { x: 16, z: 5, r: 1.6, text: 'Eine Mauer, massiv und stumm. Was wäre, wenn sie klirren könnte?' },
    ],
    tipps: ['Nimm dem Glassteg das Klirren, bevor du ihn betrittst.',
      'Warte hinter den Kisten, bis die Wache auf der anderen Seite ist.',
      'Setz das Klirren in die Mauer ein und zerschlag sie. Das ist laut, also beeil dich danach.'] },

  { name: 'Hundegasse', licht: 'nacht', saat: 37,
    brief: ['Ich habe die alte Nachtwache gefragt, was sie in jener Nacht gehört hat. „Nichts“, sagt sie. „Nicht einmal der Hund hat gebellt.“',
      'Entweder kannte der Hund den Dieb. Oder der Dieb hat ihm das Bellen genommen. Du weißt ja, wie so etwas geht.',
      'Der dritte Ton liegt hinter dem Wachtor. Zwei stehen davor und gehen nie weg. Es sei denn, irgendwo bellt etwas, das nicht bellen sollte.'],
    fund: 'Der Hund hat dir zum Abschied die Hand geleckt. Das macht er sonst nur bei Leuten, die er kennt.',
    karte: `
########################
#######....s...#########
#.....#........#.......#
#.S...#........#.......#
#........t.............#
#....................T.#
#.....#...B....#.......#
#...###........#.......#
#...#...x......#########
#...#.......x..#########
#...######..############
#........d..############
########################`,
    dinge: { s: { art: 'statue' }, B: { art: 'brunnen', klang: 'plaetschern' }, d: { art: 'hund', klang: 'bellen', blick: 'W' } },
    wachen: [
      { route: [[8, 3], [13, 3], [13, 8], [8, 7]] },
      { posten: [17, 4], blicke: ['W'] },
      { posten: [17, 5], blicke: ['W'] }],
    hinweise: [
      { x: 2, z: 8, r: 2, text: 'Da hinten liegt ein Wachhund. Kommst du ihm nah, bellt er nach einem Moment los. Sei schneller.' },
      { x: 9, z: 7, r: 2.2, hat: 'bellen', text: 'Neben dem rauschenden Brunnen hört dich niemand. Auch nicht, wenn dein Rucksack bellt.' },
    ],
    tipps: ['Der Hund liegt unten links in der Gasse. Lauf hin und klau ihm das Bellen, bevor er loslegt.',
      'Ganz oben am Platz steht ein Standbild. Was, wenn es bellt?',
      'Setz das Bellen in das Standbild und versteck dich im Westen. Wenn alle Wachen es anstarren, lauf unten am Platz vorbei nach Osten.'] },

  { name: 'Alte Kaserne', licht: 'mond', saat: 41,
    brief: ['Weißt du, was seltsam ist? In der Nacht, in der die Musik verschwand, war Stadtfest. Drei Tage lang Trompeten unter jedem Fenster.',
      'Alle haben getanzt. Fast alle. In unserem Haus lag jemand mit Fieber und konnte nicht schlafen.',
      'Der vierte Ton ist in der Kaserne. General von Hornstein steht vor der Tür. Er ist aus Stein, aber er hat Beine.'],
    fund: 'Eine der Wachen hat im Halbschlaf gemurmelt: „Ach, du schon wieder.“ Sie muss dich verwechselt haben.',
    karte: `
##########################
#....####....#.....#######
#.S..#.......#.....#.....#
#....#..#....#..x..#.....#
#....####....#.....#.....#
#..................Z..T..#
#....#..t....####..#.....#
#....#.......#.....#.....#
#....#....x..#.....#.....#
#..................#######
##########################`,
    dinge: { Z: { art: 'statue', nach: [21, 3], blick: 'W' } },
    wachen: [
      { posten: [6, 3], blicke: ['O'], schlaeft: true, route: [[11, 2], [11, 7], [7, 7], [10, 6]] },
      { posten: [17, 5], blicke: ['W'] }],
    hinweise: [
      { x: 9, z: 2, r: 1.8, text: 'Die Wache im Häuschen schnarcht. Nimmst du ihr das Schnarchen, ist sie wach. Du hast dann etwa zwei Sekunden.' },
      { x: 17, z: 8, r: 2, hat: 'schnarchen', text: 'Von hinten sieht dich die Wache nicht. Setz ihr das Schnarchen ein. Du bekommst dafür, was sie gerade hat.' },
      { x: 18, z: 5, r: 1.5, hat: 'schritte', text: 'Wer Schritte hat, kann gehen. Das gilt auch für Generäle.' },
    ],
    tipps: ['Im Häuschen schläft eine Wache. Ihr Schnarchen kann auch jemand anderen einschläfern.',
      'Schleich unten herum in die Gasse und von Süden an die zweite Wache heran. Setz ihr das Schnarchen ein.',
      'Beim Tauschen bekommst du ihre Schritte. Setz sie in das Standbild ein, dann geht es aus dem Weg.'] },

  { name: 'Uhrenviertel', licht: 'drei', saat: 53,
    brief: ['Die große Uhr blieb damals um zehn nach drei stehen. Um Viertel nach drei war die Stadt still. Ich weiß das so genau, weil ich wach lag.',
      'Danach lief sie einfach weiter. Der Dieb hat ihr das Ticken zurückgegeben. Er hat fast alles zurückgegeben. Ist dir das auch aufgefallen?',
      'Der fünfte Ton liegt hinter zwei Zugbrücken. Sie gehen nach der Uhr.'],
    fund: 'Zehn nach drei. Einen Moment lang ist dir, als hättest du genau hier schon einmal gestanden, mit klopfendem Herzen und vollem Rucksack.',
    karte: `
#######:::#######:::######
#..C...:::.......:::..#..#
#......:::.......:::..#..#
#.t....:::..xx...:::..#..#
#......:::..xx...:::..#..#
#.S....AAA.......BBB..R.T#
#......:::..xx...:::..#..#
#......:::..xx...:::..#..#
#.t....:::......w:::..#..#
#......:::.......:::..#..#
#######:::#######:::######`,
    dinge: { C: { art: 'uhr', klang: 'ticken', treibt: 'A' }, A: { art: 'bruecke', grund: ':', id: 'A' }, B: { art: 'bruecke', grund: ':', id: 'B', oben: true },
      w: { art: 'getriebe', treibt: 'B' }, R: { art: 'tor' } },
    wachen: [{ route: [[10, 1], [15, 1], [15, 9], [10, 9]] }],
    hinweise: [
      { x: 5, z: 5, r: 2.4, text: 'Die Brücke geht im Takt der Uhr auf und zu. Klaust du der Uhr das Ticken, bleibt alles genau so stehen, wie es gerade ist.' },
      { x: 15, z: 7, r: 2, hat: 'ticken', text: 'Dieses Getriebe bewegt die zweite Brücke. Ihm fehlt nur der Takt.' },
      { x: 21, z: 5, r: 1.4, hat: 'ticken', text: 'Auch ein Tor kann nach der Uhr gehen.' },
    ],
    tipps: ['Klau der Uhr das Ticken in dem Moment, in dem die Brücke unten ist.',
      'Setz das Ticken in das Getriebe auf der Insel. Nimm es wieder heraus, wenn die zweite Brücke unten ist.',
      'Das Tor am Ende geht auch nach der Uhr. Setz das Ticken ein und schlüpf durch.'] },

  { name: 'Laternenviertel', licht: 'dunkel', saat: 67, dunkel: true,
    brief: ['Heute habe ich etwas gefunden, das er benutzt haben muss. Einen Haken an der Wand, und darunter drei helle Flecken. Da hing ein Rucksack mit drei Fächern. Meine Mutter hat solche genäht. Es gibt nur zwei davon.',
      'Der sechste Ton liegt hinter einer Hecke im Laternenviertel. Im Licht sieht dich dort jeder, im Dunkeln fast niemand.',
      'Pass auf dich auf. Ich meine das so.'],
    fund: 'Du hast den Weg im Dunkeln gefunden, ohne nachzudenken. Deine Füße kannten ihn schon.',
    karte: `
############################
#.......#........#.........#
#.S.....#........#...x.....#
#.......#...F....#.....f...#
#..........................#
#.......#........#.........#
#...e...#..x..x..#..x...x..#
#.......#........#.........#
##########################H#
#####################...T..#
############################`,
    dinge: { F: { art: 'feuer', klang: 'knistern' }, f: { art: 'feuer', klang: 'knistern' }, e: { art: 'feuer' }, H: { art: 'hecke' } },
    wachen: [
      { posten: [15, 3], blicke: ['W', 'S'], dauer: 3.4 },
      { route: [[19, 2], [25, 2], [25, 5], [19, 5]] }],
    hinweise: [
      { x: 7, z: 4, r: 2, text: 'Im Feuerschein sehen dich die Wachen von Weitem. Im Dunkeln erst, wenn du fast vor ihnen stehst.' },
      { x: 10, z: 4, r: 2.5, hat: 'knistern', text: 'Das Knistern leuchtet durch den Stoff. Solange du es trägst, stehst du selbst im Licht.' },
      { x: 25, z: 6, r: 2, text: 'Dornen, so dicht wie ein Fell. Trocken sehen sie auch aus.' },
    ],
    tipps: ['Warte, bis die Wache nach unten schaut. Dann klau der ersten Schale ihr Knistern und lauf zurück nach Westen.',
      'Setz das Knistern in die kalte Schale im ersten Hof. Die Wache geht nachsehen, und du schleichst im Dunkeln an ihr vorbei.',
      'Mit dem Knistern der letzten Schale brennt die Hecke unten rechts.'] },

  { name: 'Opernplatz', licht: 'frueh', saat: 71,
    brief: ['Nur noch ein Ton. Er liegt auf der Bühne der Oper, hinter einer Hecke, einer Mauer und dem unvermeidlichen General.',
      'Du hast drei Fächer. Überleg dir gut, was du mitnimmst. Es wird laut werden.',
      'Und danach komm bitte nach Hause. Gerbergasse 3, ganz oben. Der Schlüssel liegt, wo er immer liegt.'],
    fund: 'Sieben Töne. Du summst die Melodie, noch bevor du sie zusammengesetzt hast. Woher kennst du sie?',
    karte: `
###############~~#################
#.....#........~~.......##########
#.S...#..v.....~~..x....#####....#
#.....#........~~.......#####....#
#..............~~.......H.W.Z..T.#
#.....#........~~.......#####....#
#.....#..x..x..~~..x....#####....#
####..#........~~.......##########
####...........~~....b..##########
####....f......~~.......##########
###############~~#################`,
    dinge: { v: { art: 'scheibe', klang: 'klirren' }, f: { art: 'feuer', klang: 'knistern' }, b: { art: 'brunnen', klang: 'plaetschern' },
      H: { art: 'hecke' }, W: { art: 'mauer' }, Z: { art: 'statue', nach: [30, 3], blick: 'W' } },
    wachen: [
      { route: [[13, 4], [13, 8], [8, 7], [8, 4]] },
      { route: [[18, 4], [22, 4], [22, 7], [18, 7]] },
      { posten: [22, 1], blicke: ['W', 'S'], dauer: 3.6 }],
    hinweise: [
      { x: 4, z: 4, r: 2.5, text: 'Drüben warten Hecke, Mauer und Standbild. Du hast drei Fächer. Schau dich hier um, was du brauchen kannst.' },
      { x: 19, z: 8, r: 2.5, text: 'Der Brunnen übertönt deinen Rucksack.' },
    ],
    tipps: ['Die Hecke braucht Feuer. Für Mauer und Standbild gibt es mehrere Lösungen.',
      'Das Plätschern steckt sowieso in deinem Rucksack, wenn du über den Fluss gehst. In einer Mauer wirkt es auch.',
      'Nimm Plätschern, Knistern und Klirren mit. Hecke verbrennen, Mauer zerfließen lassen, Standbild zerschlagen.'] },

  { name: 'Gerbergasse 3', licht: 'stube', saat: 83, innen: true,
    brief: ['Der Schlüssel lag unter dem dritten Blumentopf. Du hast nicht gesucht, du hast einfach hingegriffen.',
      'Eine Dachkammer. Auf dem Tisch steht eine Spieluhr mit leerer Walze: acht Stellen für die Musik der Stadt.'],
    briefOhne: true,
    karte: `
#############
#...........#
#.bb...p....#
#...........#
#.....o.....#
#...........#
#h..........#
#.....S.....#
#############`,
    dinge: { b: { art: 'bett' }, p: { art: 'spiegel' }, o: { art: 'spieluhr' }, h: { art: 'haken' } },
    hinweise: [],
    tipps: ['Setz deine sieben Töne in die Spieluhr.', 'Zwischen den Tönen fehlt etwas, das kein Ton ist. Wer in diesem Zimmer ist immer vollkommen still?', 'Schau in den Spiegel und nimm dir deine Stille. Dann setz sie in die Spieluhr.'] },
];

// Szenen am Ende
const RUECKBLICK = [
  'Jetzt weißt du es wieder.',
  'Stadtfest, drei Nächte lang. Trompeten unter jedem Fenster. Und deine Schwester Lene mit vierzig Fieber, die nicht schlafen konnte.',
  'Also bist du losgegangen. Zuerst die Trompeten. Dann die Geigen, die Orgel, das Pfeifen der Bäckerin. Ton für Ton, bis nichts mehr übrig war.',
  'Lene schlief. Am Morgen war das Fieber weg. Die Musik auch.',
  'Du hast es nicht ausgehalten, der Mensch zu sein, der das getan hat. Also hast du dir die Stille selbst eingesetzt. Wer Stille in sich trägt, vergisst.',
  'Du hast den ersten Dieb gesucht. Du warst es.',
];
const SCHLUSS = [
  'Es hat nie ein Ton gefehlt. Es war die Pause.',
  'In der Tür steht Lene. Jeder Brief war von ihr. Sie wusste es von Anfang an.',
  '„Du hast mir eine ruhige Nacht geschenkt“, sagt sie. „Das war lieb. Ein ganzes Jahr war etwas viel.“',
  'Unten pfeift die Bäckerin. Eine Wache summt mit, einen halben Ton daneben.',
  'Und du hörst deine eigenen Schritte auf der Treppe, als ihr zusammen hinuntergeht.',
];
