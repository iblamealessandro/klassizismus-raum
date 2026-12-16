import type {
  AnalogDigitalItem,
  CameraPreset,
  ExhibitStation,
  MaterialSample,
  ModelCreditItem,
  RoomZoneId,
} from '../types/museum';

export const EXHIBITION_TITLE =
  'Ordnung, Licht und Antike: Ein europäischer Salon des Klassizismus um 1790';

export const EXHIBITION_SUBTITLE =
  'Interaktive 3D-Museumsausstellung für das Kunstprojekt: Architektur, Malerei und Wohnkultur im Vergleich';

export const TRANSPARENCY_NOTICE =
  'Dieser Raum ist eine didaktische Rekonstruktion und kein nachweislich original erhaltenes Zimmer. Alle Exponate sind historisch belegt und mit ihrer tatsächlichen Herkunft sowie ihrem heutigen Aufbewahrungsort beschriftet. Wandfarben, Stuckdecke und Raumhülle wurden für diese Ausstellung nach klassizistischen Vorbildern gestaltet.';

export const WALL_TEXT = {
  title: 'Zurück zur Klarheit: Warum Europa die Antike neu entdeckte',
  paragraphs: [
    'Schau dich in diesem Raum einmal in Ruhe um: Welche geraden Linien, Säulen und symmetrischen Muster fallen dir zuerst ins Auge? In der zweiten Hälfte des 18. Jahrhunderts veränderte sich der Geschmack in ganz Europa. Nach den aufsehenerregenden Ausgrabungen der verschütteten römischen Städte Herculaneum ab 1737 und Pompeji ab 1748 entstand eine große Begeisterung für die griechische und römische Antike.',
    'Viele Künstlerinnen, Künstler, Architekten und Handwerker wandten sich bewusst vom verspielten, asymmetrischen Rokoko ab. Statt üppiger Schnörkel suchten sie nun nach ruhigen Proportionen, klaren Konturen und einer verständlichen Ordnung. Dieser Stil heißt Klassizismus. Er prägte nicht nur berühmte Gemälde und monumentale Bauwerke, sondern veränderte auch den Alltag in Wohnräumen: Stühle bekamen gerade Beine, Leuchter erinnerten an antike Säulen und Keramik übernahm Motive aus alten Mythen.',
    'Gleichzeitig war der Klassizismus eng mit den Ideen der Aufklärung verbunden. Vernunft, Haltung und moralische Überzeugungen rückten in den Mittelpunkt. Entdecke an den drei Wänden dieses Salons, wie Architektur, Malerei und Wohnkultur miteinander zusammenhängen. Welches Objekt im Raum wirkt auf dich am ruhigsten, und welches erzählt die spannendste Geschichte?',
  ],
  cameraPosition: [0, 1.65, -1.6] as [number, number, number],
  cameraTarget: [0, 2.32, -5.0] as [number, number, number],
};

export const ROOM_ZONE_PRESETS: Record<RoomZoneId, CameraPreset> = {
  overview: {
    id: 'overview',
    label: 'Übersicht',
    position: [0, 1.65, 3.2],
    target: [0, 1.75, -4.5],
  },
  wall1: {
    id: 'wall1',
    label: 'Wand 1: Architektur',
    position: [-1.4, 1.65, 0.0],
    target: [-6.0, 1.95, 0.0],
  },
  wall2: {
    id: 'wall2',
    label: 'Wand 2: Malerei & Wandtext',
    position: [0.0, 1.65, -0.25],
    target: [0.0, 2.05, -5.0],
  },
  wall3: {
    id: 'wall3',
    label: 'Wand 3: Wohnkultur',
    position: [1.4, 1.65, 0.0],
    target: [6.0, 1.95, 0.0],
  },
  center: {
    id: 'center',
    label: 'Raummitte: Skulptur',
    position: [0, 1.65, 3.05],
    target: [0, 1.48, 0.55],
  },
  ceiling: {
    id: 'ceiling',
    label: 'Decke: Rekonstruktion',
    position: [0, 1.65, 3.15],
    target: [0, 4.65, -0.5],
  },
};

export const EXHIBIT_STATIONS: ExhibitStation[] = [
  {
    id: 'piranesi-pantheon',
    number: 1,
    zone: 'wall1',
    zoneLabel: 'Wand 1: Architektur',
    shortTitle: 'Pantheon in Rom',
    imageUrl: '/artworks/piranesi-pantheon.jpg',
    fallbackKey: 'piranesi-pantheon',
    hotspotPosition: [-5.84, 3.36, 3.2],
    cameraPosition: [-1.9, 1.65, 3.2],
    cameraTarget: [-5.9, 1.72, 3.2],
    titleAndArtist:
      'Giovanni Battista Piranesi: Ansicht des Pantheons in Rom (Veduta del Pantheon d’Agrippa)',
    dateAndOrigin: 'ca. 1761 (Met-Datensatz: 1720 bis 1778), Rom (Italien)',
    materialAndTechnique: 'Radierung auf Papier',
    currentLocation: 'The Metropolitan Museum of Art, New York (Inv. 57.552)',
    explanation:
      'Folge zuerst den streng geraden Linien der Vorhalle, bis dein Blick auf dem dreieckigen Giebel und der runden Kuppel dahinter ruht. Giovanni Battista Piranesi war Architekt und Druckgrafiker. Bei einer Radierung wird eine Zeichnung mit feinen Nadeln und Säure in eine Kupferplatte geätzt, sodass viele Menschen genaue Abzüge kaufen konnten. Mit dramatischem Licht und Schatten zeigt Piranesi das fast zweitausend Jahre alte Pantheon als gewaltiges Vorbild aus Säulen, Geometrie und Raumweite. Solche Blätter reisten durch ganz Europa und lieferten Baumeistern präzise Vorlagen. Welche geometrischen Grundformen erkennst du auf den ersten Blick in diesem Bauwerk?',
    sourceLabel: 'The Metropolitan Museum of Art, Objektdatensatz 348799',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/348799',
  },
  {
    id: 'brandenburger-tor',
    number: 2,
    zone: 'wall1',
    zoneLabel: 'Wand 1: Architektur',
    shortTitle: 'Brandenburger Tor',
    imageUrl: '/artworks/brandenburger-tor.jpg',
    fallbackKey: 'brandenburger-tor',
    hotspotPosition: [-5.84, 3.34, -3.2],
    cameraPosition: [-1.9, 1.65, -3.2],
    cameraTarget: [-5.8, 1.72, -3.2],
    titleAndArtist:
      'Carl Gotthard Langhans (Quadriga: Johann Gottfried Schadow): Brandenburger Tor',
    dateAndOrigin: '1788 bis 1791 (Quadriga 1793), Berlin (Preußen)',
    materialAndTechnique:
      'Elbsandstein (dorisches Säulentor nach Vorbild der Athener Propyläen)',
    currentLocation: 'Pariser Platz, Berlin (Baudenkmal)',
    explanation:
      'Zähle am 3D-Modell auf dem Marmorsockel und an der historischen Aquatinta von 1796 dahinter die Säulen an der Vorderseite und achte auf die breite Mittelöffnung. Carl Gotthard Langhans gestaltete das Berliner Stadttor bewusst nach den Propyläen, dem antiken Eingangstor zur Athener Akropolis. Er wählte die dorische Säulenordnung: kräftige, kannelierte (mit senkrechten Rillen versehene) Säulen ohne Fußsockel und mit schlichten Kapitellen. Oben krönt Johann Gottfried Schadows Quadriga, ein antiker Streitwagen mit vier Pferden und der Friedensgöttin, das Bauwerk. So wurde ein preußisches Stadttor zum sichtbaren Zeichen für klassizistische Ordnung. Was wirkt an diesem Tor ruhiger oder strenger als an einem reich verzierten Barockschloss?',
    sourceLabel: 'Landesdenkmalamt Berlin, Denkmaldatenbank 09065019',
    sourceUrl: 'https://denkmaldatenbank.berlin.de/daobj.php?obj_dok_nr=09065019',
  },
  {
    id: 'david-sokrates',
    number: 3,
    zone: 'wall2',
    zoneLabel: 'Wand 2: Malerei',
    shortTitle: 'Der Tod des Sokrates',
    imageUrl: '/artworks/david-sokrates.jpg',
    fallbackKey: 'david-sokrates',
    hotspotPosition: [-3.4, 3.44, -4.84],
    cameraPosition: [-3.4, 1.65, -1.7],
    cameraTarget: [-3.4, 2.26, -5.0],
    titleAndArtist: 'Jacques-Louis David: Der Tod des Sokrates (La Mort de Socrate)',
    dateAndOrigin: '1787, Paris (Frankreich)',
    materialAndTechnique: 'Öl auf Leinwand',
    currentLocation: 'The Metropolitan Museum of Art, New York (Inv. 31.45)',
    explanation:
      'Blicke genau auf die erhobene Hand in der hell beleuchteten Bildmitte: Während Freunde vor Trauer wegschauen, greift der griechische Philosoph Sokrates ruhig nach dem Giftbecher. Jacques-Louis David ordnet alle Figuren wie auf einer flachen antiken Reliefbühne parallel zum Bildrand an. Starke Kontraste von Licht und Dunkelheit, messerscharfe Konturen und kühle graue Steinwände lenken nichts von der moralischen Entscheidung ab. Sokrates wurde 399 vor Christus in Athen zum Tod verurteilt, weil er seine Überzeugungen nicht aufgab. Für Menschen der Aufklärung galt seine Standhaftigkeit als höchstes Ideal der Vernunft. Woran erkennst du an der Körperhaltung, wer im Bild die Ruhe bewahrt und wer verzweifelt?',
    sourceLabel: 'The Metropolitan Museum of Art, Objektdatensatz 436105',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/436105',
  },
  {
    id: 'kauffmann-telemach',
    number: 4,
    zone: 'wall2',
    zoneLabel: 'Wand 2: Malerei',
    shortTitle: 'Die Trauer des Telemach',
    imageUrl: '/artworks/kauffmann-telemach.jpg',
    fallbackKey: 'kauffmann-telemach',
    hotspotPosition: [3.4, 3.48, -4.84],
    cameraPosition: [3.4, 1.65, -1.7],
    cameraTarget: [3.4, 2.26, -5.0],
    titleAndArtist:
      'Angelika Kauffmann: Die Trauer des Telemach (The Sorrow of Telemachus)',
    dateAndOrigin: '1783, Rom (Italien; Künstlerin geboren in Chur, Schweiz)',
    materialAndTechnique: 'Öl auf Leinwand',
    currentLocation: 'The Metropolitan Museum of Art, New York (Inv. 25.110.187)',
    explanation:
      'Beobachte die stillen Gesten der Figuren am linken und rechten Bildrand: Eine Nymphe winkt ab, damit die Musik verstummt, weil Telemach sich bewegt die Tränen abwischt. Angelika Kauffmann gehörte zu den berühmtesten Malerinnen Europas und war Gründungsmitglied der Royal Academy in London. In ihrem Gemälde erzählt sie eine Episode nach Homers Odyssee: Auf der Insel der Göttin Kalypso hört der junge Telemach ein Lied über seinen verschollenen Vater Odysseus und wird von Heimweh überwältigt. Kauffmann verbindet antike Gewänder, klare Figurenzeichnung und warme Farbklänge mit feinem psychologischem Mitgefühl. Wodurch zeigt das Bild ohne laute Dramatik, wie tief Telemach fühlt?',
    sourceLabel: 'The Metropolitan Museum of Art, Objektdatensatz 436809',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/436809',
  },
  {
    id: 'jacob-armstuhl',
    number: 5,
    zone: 'wall3',
    zoneLabel: 'Wand 3: Wohnkultur',
    shortTitle: 'Armstuhl (Fauteuil)',
    imageUrl: '/artworks/jacob-armstuhl.jpg',
    fallbackKey: 'jacob-armstuhl',
    hotspotPosition: [5.84, 3.38, -3.2],
    cameraPosition: [1.9, 1.65, -3.2],
    cameraTarget: [5.6, 1.65, -3.2],
    titleAndArtist:
      'Georges Jacob (Vergoldung: Louis-François Chatard): Armstuhl (Fauteuil) aus dem Salon des Jeux in Saint-Cloud',
    dateAndOrigin: '1788, Paris (Frankreich)',
    materialAndTechnique:
      'Geschnitztes und vergoldetes Nussbaumholz (Seidenbezug später erneuert)',
    currentLocation: 'The Metropolitan Museum of Art, New York (Inv. 07.225.107)',
    explanation:
      'Vergleiche das 3D-Möbel auf dem Podest mit dem historischen Foto dahinter und prüfe zuerst die Beine des Stuhls: Sie stehen senkrecht wie kleine antike Säulen und verjüngen sich gleichmäßig nach unten. Im älteren Rokoko waren Stuhlbeine oft geschwungen wie Tierbeine. Der Pariser Tischlermeister Georges Jacob baute diesen Fauteuil (französisch für gepolsterter Armlehnsessel) für das Schloss Saint-Cloud. Die ovale Medaillon-Rückenlehne und feine Perlenstäbe am Holzrahmen nehmen antike Ornamente auf, während der helle Seidenbezug Eleganz verleiht. Wie verändert sich das Sitzgefühl, wenn man sich auf einen so aufrechten, geometrisch gebauten Stuhl setzt?',
    sourceLabel: 'The Metropolitan Museum of Art, Objektdatensatz 189387',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/189387',
  },
  {
    id: 'valadier-kandelaber',
    number: 6,
    zone: 'wall3',
    zoneLabel: 'Wand 3: Wohnkultur',
    shortTitle: 'Fünfflammige Kandelaber',
    imageUrl: '/artworks/valadier-kandelaber.jpg',
    fallbackKey: 'valadier-kandelaber',
    hotspotPosition: [5.84, 3.36, 0.0],
    cameraPosition: [1.9, 1.65, 0.0],
    cameraTarget: [5.6, 1.68, 0.0],
    titleAndArtist:
      'Luigi Valadier: Paar fünfflammige Kandelaber aus dem Palazzo Borghese',
    dateAndOrigin: '1774, Rom (Italien)',
    materialAndTechnique: 'Roter Porphyr und vergoldete Bronze',
    currentLocation: 'The Metropolitan Museum of Art, New York (Inv. 1994.14.1, .2)',
    explanation:
      'Entdecke den Materialwechsel zwischen dem dunkelroten Porphyrsockel und den geschwungenen vergoldeten Kerzenarmen oben. Der römische Goldschmied und Bronzegießer Luigi Valadier verband für diese prächtigen Leuchter zwei besonders kostbare Werkstoffe: Roten Porphyr, ein extrem hartes vulkanisches Gestein, das schon römische Kaiser liebten, und feuervergoldete Bronze. Die schlanke Vasenform und die symmetrisch geschwungenen Arme erinnern an antike Opferleuchter. Probiere auch das Abendlicht über die Schaltfläche oben aus, um zu sehen, wie Kerzenflammen vor 230 Jahren einen Salon erhellten. Hinweis zur 3D-Darstellung: Das 3D-Raummodell auf dem Sockel ist ein klassizistisches Vergleichsmodell aus vergoldeter Bronze, während das Wandbild und diese Objektkarte das römische Originalpaar von 1774 zeigen. Warum nutzten wohlhabende Häuser besonders gern goldene Flächen neben Kerzenlicht?',
    sourceLabel: 'The Metropolitan Museum of Art, Objektdatensatz 208172',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/208172',
  },
  {
    id: 'wedgwood-portland',
    number: 7,
    zone: 'wall3',
    zoneLabel: 'Wand 3: Wohnkultur',
    shortTitle: 'Portland-Vase',
    imageUrl: '/artworks/portland-vase.jpg',
    fallbackKey: 'wedgwood-portland',
    hotspotPosition: [5.84, 3.42, 3.2],
    cameraPosition: [1.9, 1.65, 3.2],
    cameraTarget: [5.6, 1.68, 3.2],
    titleAndArtist: 'Josiah Wedgwood & Sons: Portland-Vase',
    dateAndOrigin: 'ca. 1790 bis 1796, Burslem / Staffordshire (England)',
    materialAndTechnique: 'Blauschwarzes Steinzeug (Jasperware) mit weißen Reliefs',
    currentLocation: 'The Art Institute of Chicago, Inv. 1979.738',
    explanation:
      'Achte auf der Museumsfotografie und am gescannten 3D-Gefäß auf der Konsole auf den scharfen Hell-Dunkel-Kontrast zwischen den weißen Reliefs und dem matten Untergrund. Der englische Keramik-Pionier Josiah Wedgwood forschte jahrelang, bis er ein unglasiertes, samtig mattes Steinzeug namens Jasperware entwickeln konnte. Damit ahmte er eine berühmte antike Kameenglas-Vase aus Rom nach, die heutige Portland-Vase. Die weißen Reliefs wurden einzeln in Formen gepresst und von Hand auf den dunklen Körper aufgelegt. So kamen antike Mythen als bezahlbares Meisterwerk in bürgerliche Salons. Welche der vier Materialproben auf dem Konsoltisch würdest du gern selbst anfassen?',
    sourceLabel: 'The Art Institute of Chicago, Objektdatensatz 58653',
    sourceUrl: 'https://www.artic.edu/artworks/58653/portland-vase',
  },
  {
    id: 'schadow-prinzessinnen',
    number: 8,
    zone: 'center',
    zoneLabel: 'Raummitte: Skulptur',
    shortTitle: 'Prinzessinnengruppe',
    imageUrl: '/artworks/prinzessinnengruppe.jpg',
    fallbackKey: 'schadow-prinzessinnen',
    hotspotPosition: [0, 2.54, 0.55],
    cameraPosition: [0, 1.65, 3.05],
    cameraTarget: [0, 1.48, 0.55],
    titleAndArtist:
      'Johann Gottfried Schadow: Doppelstandbild der Prinzessinnen Luise und Friederike von Preußen (Prinzessinnengruppe)',
    dateAndOrigin: '1795 (Gipsmodell) bis 1797 (Marmor), Berlin',
    materialAndTechnique: 'Carrara-Marmor',
    currentLocation: 'Alte Nationalgalerie, Staatliche Museen zu Berlin',
    explanation:
      'Betrachte die beidseitig beleuchtete Marmorskulptur auf dem dunklen Museumssockel in der Raummitte von allen Seiten und achte besonders auf den fließenden Faltenwurf der Kleider. Johann Gottfried Schadow schuf die Prinzessinnengruppe aus strahlend weißem italienischem Carrara-Marmor. Statt strenger höfischer Prunkkleider tragen die beiden jungen Schwestern leichte, hoch gegürtete Gewänder nach griechischem Vorbild, sodass man die natürlichen Körperhaltungen unter den feinen Falten erahnt. Schadow verbindet antike Idealisierung mit warmer, beinahe alltäglicher Geschwisterlichkeit. Welches Detail zeigt dir, wie eng antike Gewandkunst und persönliche Nähe hier zusammenfinden?',
    sourceLabel: 'Staatliche Museen zu Berlin, Alte Nationalgalerie (Schadow)',
    sourceUrl:
      'https://www.smb.museum/museen-einrichtungen/alte-nationalgalerie/sammeln-forschen/restaurierung/die-prinzessinnengruppe-von-johann-gottfried-schadow/',
  },
  {
    id: 'kassettendecke',
    number: 9,
    zone: 'ceiling',
    zoneLabel: 'Decke: Rekonstruktion',
    shortTitle: 'Kassettendecke (Rekonstruktion)',
    imageUrl: null,
    fallbackKey: 'kassettendecke',
    hotspotPosition: [0, 4.52, -2.85],
    cameraPosition: [0, 1.65, 3.15],
    cameraTarget: [0, 4.65, -0.5],
    isReconstruction: true,
    titleAndArtist:
      'Kassettendecke mit Rosetten, Stuckrahmen und Blattornamenten (Didaktische Rekonstruktion)',
    dateAndOrigin:
      'Didaktische Rekonstruktion für diese Ausstellung nach klassizistischen Vorbildern um 1790',
    materialAndTechnique:
      'Virtuelle Raumhülle mit tiefen 3x3-Stuckkassetten, vergoldeten Rosetten, umlaufendem Zahnfries und Kronleuchter',
    currentLocation:
      'Kein historisches Einzeloriginal: nachgebildete Ausstellungshülle dieses digitalen Salons',
    explanation:
      'Schau nach oben zu den neun tief gegliederten Deckenfeldern mit ihren goldenen Blütenrosetten und vergleiche diese strenge Geometrie mit der Kuppel auf Piranesis Pantheon-Blatt an Wand 1. Kassetten stammen aus der antiken Baukunst: Sie sparen bei Steindecken Gewicht und ordnen große Flächen in ruhige Quadrate. Wichtig für historische Redlichkeit: Während alle acht Exponate an den Wänden und in der Raummitte echte, belegte Kunstwerke sind, ist diese Decke samt salbeiblauer Raumhülle eine didaktische Rekonstruktion nach Vorbildern um 1790 wie etwa Schloss Wörlitz. Woran erkennst du im Museum oder hier im 3D-Raum, was ein originales Kunstwerk ist und was als Umgebung ergänzt wurde?',
    sourceLabel:
      'Historisches Vergleichsbeispiel: Kulturstiftung Dessau-Wörlitz (Schloss Wörlitz)',
    sourceUrl: 'https://www.gartenreich.de/de/besuchen/schloss-woerlitz',
  },
];

export const MATERIAL_SAMPLES: MaterialSample[] = [
  {
    id: 'sample-marble',
    title: 'Carrara-Marmor (Poliert & Rohkante)',
    subtitle: 'Werkstoff der Station 8: Prinzessinnengruppe',
    hapticDescription:
      'Kühl, schwer und dicht. Die polierte Oberfläche fühlt sich seidig glatt an, während die gesägte Unterkante feinkörnig wie fester Zucker schimmert.',
    originAndCraft:
      'Abgebaut in den Apuanischen Alpen bei Carrara (Italien). Durch sein feines Kristallgefüge lässt er sanfte Hautübergänge und zarte Gewandfalten zu.',
    relatedStationId: 'schadow-prinzessinnen',
    relatedStationLabel: 'Zu Station 8: Prinzessinnengruppe',
    colorHex: '#F2EFE9',
  },
  {
    id: 'sample-gilded-wood',
    title: 'Vergoldetes Nussbaumholz (Teilprobe)',
    subtitle: 'Werkstoff der Station 5: Armstuhl von Georges Jacob',
    hapticDescription:
      'Links warmes, offenporiges Holz mit feiner Maserung; rechts spiegelglatte Polimentvergoldung auf Kreidegrund, die das Kerzenlicht weich zurückwirft.',
    originAndCraft:
      'Auf das geschnitzte Nussbaumholz werden mehrere Schichten Kreidegrund aufgetragen, bevor hauchdünnes Blattgold aufgelegt und mit Achatstein poliert wird.',
    relatedStationId: 'jacob-armstuhl',
    relatedStationLabel: 'Zu Station 5: Armstuhl',
    colorHex: '#C8A355',
  },
  {
    id: 'sample-stucco',
    title: 'Gegossene Stuck-Rosette',
    subtitle: 'Bauteil der Station 9: Kassettendecke (Rekonstruktion)',
    hapticDescription:
      'Leicht, trocken und fein reliefiert. Die zwölf symmetrischen Blütenblätter lassen sich mit den Fingern eindeutig als wiederholbares Muster ertasten.',
    originAndCraft:
      'Gipsstuck wird flüssig in wiederverwendbare Formen gegossen. So ließen sich um 1790 ganze Salondecken gleichmäßig und präzise ornamentieren.',
    relatedStationId: 'kassettendecke',
    relatedStationLabel: 'Zu Station 9: Kassettendecke',
    colorHex: '#EAE4D8',
  },
  {
    id: 'sample-jasperware',
    title: 'Blauschwarze Jasperware mit weißem Relief',
    subtitle: 'Werkstoff der Station 7: Wedgwood Portland-Vase',
    hapticDescription:
      'Ungewöhnlich matt und samtig ohne Glasur, ähnlich wie fein geschliffener Biskuitporzellan-Stein. Die weißen Figuren liegen spürbar erhaben auf.',
    originAndCraft:
      'Josiah Wedgwood entwickelte diese durchgefärbte Steinzeugmasse aus Schwerspat und Ton in tausenden Brennversuchen um 1774 bis 1796.',
    relatedStationId: 'wedgwood-portland',
    relatedStationLabel: 'Zu Station 7: Portland-Vase',
    colorHex: '#252B36',
  },
];

export const ANALOG_DIGITAL_ITEMS: AnalogDigitalItem[] = [
  {
    id: 'cards-3d-walk',
    analogTitle: 'Gedruckte Objektkarten im Saal',
    analogDetail:
      'An jeder Wand liegen gedruckte Handkarten in großer, kontrastreicher Schrift mit der einheitlichen 6-Punkte-Struktur für den Rundgang ohne Bildschirm.',
    digitalTitle: 'Freier 3D-Rundgang & Detail-Zoom im Salon',
    digitalDetail:
      'Mit Mausblick, WASD-Gehen, Klick auf das Parkett und sanftem Mausrad-Zoom lassen sich Raumachsen, Lichteinfall und Details frei aus Augenhöhe erkunden.',
  },
  {
    id: 'tactile-3d',
    analogTitle: 'Tast- und Materialstation an Wand 3',
    analogDetail:
      'Auf dem Konsoltisch liegen reale Proben von Carrara-Marmor, blattvergoldetem Nussbaumholz, Stuckgips und matter Jasperware zum Anfassen.',
    digitalTitle: 'Klickbare 3D-Proben & Haptik-Karten',
    digitalDetail:
      'Im 3D-Salon lassen sich alle vier Proben direkt anklicken und öffnen detaillierte Erklärungen zu Materialgefühl und Herstellungstechnik.',
  },
  {
    id: 'qr-archive',
    analogTitle: 'QR-Code-Tafel neben der Materialstation',
    analogDetail:
      'Besuchende vor Ort scannen den QR-Code am Konsoltisch und gelangen direkt zu den hochauflösenden Objektdaten der internationalen Museen.',
    digitalTitle: 'Direktlinks zu Met Museum, Art Institute of Chicago & SMB Berlin',
    digitalDetail:
      'Jede der neun Objektkarten verweist unter Punkt 6 direkt auf die offiziellen Sammlungsdatenbanken in New York, Chicago und Berlin.',
  },
  {
    id: 'models-beamer',
    analogTitle: 'Architekturmodell & Samt-Sitzbank vor Ort',
    analogDetail:
      'Das Tastmodell des Brandenburger Tors macht dorische Säulen greifbar; die zentrale Sitzbank ermöglicht entspanntes Betrachten im Raum.',
    digitalTitle: 'Raumgrundriss & Große Tafel-Schrift für Beamer',
    digitalDetail:
      'Der interaktive Raumgrundriss führt per Klick direkt zu jeder Station; mit „Große Schrift & Kontrast“ und „Marker“ eignet sich die Ansicht ideal für Schultafel und Beamer.',
  },
];

export const MODEL_CREDITS: ModelCreditItem[] = [
  {
    title: 'Brandenburg Gate (3D-Scan)',
    author: 'Res1n (Sketchfab)',
    license: 'CC BY 4.0',
    source: 'https://sketchfab.com/3d-models/brandenburg-gate-9-mb-012f2cb87cfa47029808063da072ad5c',
  },
  {
    title: 'Copy of the Portland Vase (Iziko Museum 3D-Scan)',
    author: 'ancient.studies.stellenbosch (Sketchfab)',
    license: 'CC BY 4.0',
    source: 'https://sketchfab.com/3d-models/copy-of-the-portland-vase-667c25404a074d6389da9a6207098d7f',
  },
  {
    title: '1946.81 Candelabrum, vergoldete Bronze (Vergleichsmodell Station 6)',
    author: 'The Cleveland Museum of Art, clevelandart (Sketchfab)',
    license: 'CC0 1.0 Public Domain',
    source: 'https://sketchfab.com/3d-models/194681-candelabrum-c6cbf2bb14d840a9b7d444a54f5307a2',
  },
  {
    title: 'Georges Jacob Fauteuil & Johann Gottfried Schadow Prinzessinnengruppe (3D-Exponate)',
    author: 'Museumssalon Klassizismus (nach Met Museum Inv. 07.225.107 & Alte Nationalgalerie Berlin)',
    license: 'Projekteigene 3D-Modelle',
    source: 'https://www.metmuseum.org/art/collection/search/189387',
  },
  {
    title: 'Architektur-Modelle, PBR-Texturen & HDRI (Chandelier_03, ClassicConsole_01, marble_bust_01, herringbone_parquet, marble_01, plastered_wall_02, vestibule)',
    author: 'Poly Haven',
    license: 'CC0 Public Domain',
    source: 'https://polyhaven.com',
  },
];
