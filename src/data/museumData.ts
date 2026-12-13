import type {
  ActionPlanStep,
  AnalogDigitalItem,
  CameraPreset,
  ExhibitStation,
  MaterialSample,
  RoomZoneId,
} from '../types/museum';

export const EXHIBITION_TITLE =
  'Ordnung, Licht und Antike: Ein europäischer Salon des Klassizismus um 1790';

export const EXHIBITION_SUBTITLE =
  'Interaktive 3D-Museumsausstellung für das Kunstprojekt: Architektur, Malerei und Wohnkultur im Vergleich';

export const TRANSPARENCY_NOTICE =
  'Dieser Raum ist eine didaktische Rekonstruktion und kein nachweislich original erhaltenes Zimmer. Alle Exponate sind historisch belegt und mit ihrer tatsächlichen Herkunft sowie ihrem heutigen Aufbewahrungsort beschriftet. Wandfarben, Stuckdecke und Raumhülle wurden für diese Ausstellung nach klassizistischen Vorbildern gestaltet.';

export const TRANSPARENCY_NOTICE_SIMPLE =
  'Dieser Raum wurde für das Schulprojekt am Computer nachgebaut. Er ist kein echtes altes Zimmer. Alle neun Kunstwerke sind jedoch echte historische Werke aus Museen oder aus Berlin. Die Wandfarbe und die Decke zeigen typische Muster der Zeit um 1790.';

export const WALL_TEXT = {
  title: 'Zurück zur Klarheit: Warum Europa die Antike neu entdeckte',
  standardParagraphs: [
    'Schau dich in diesem Raum einmal in Ruhe um: Welche geraden Linien, Säulen und symmetrischen Muster fallen dir zuerst ins Auge? In der zweiten Hälfte des 18. Jahrhunderts veränderte sich der Geschmack in ganz Europa. Nach den aufsehenerregenden Ausgrabungen der verschütteten römischen Städte Herculaneum ab 1737 und Pompeji ab 1748 entstand eine große Begeisterung für die griechische und römische Antike.',
    'Viele Künstlerinnen, Künstler, Architekten und Handwerker wandten sich bewusst vom verspielten, asymmetrischen Rokoko ab. Statt üppiger Schnörkel suchten sie nun nach ruhigen Proportionen, klaren Konturen und einer verständlichen Ordnung. Dieser Stil heißt Klassizismus. Er prägte nicht nur berühmte Gemälde und monumentale Bauwerke, sondern veränderte auch den Alltag in Wohnräumen: Stühle bekamen gerade Beine, Leuchter erinnerten an antike Säulen und Keramik übernahm Motive aus alten Mythen.',
    'Gleichzeitig war der Klassizismus eng mit den Ideen der Aufklärung verbunden. Vernunft, Haltung und moralische Überzeugungen rückten in den Mittelpunkt. Entdecke an den drei Wänden dieses Salons, wie Architektur, Malerei und Wohnkultur miteinander zusammenhängen. Welches Objekt im Raum wirkt auf dich am ruhigsten, und welches erzählt die spannendste Geschichte?',
  ],
  simpleTitle: 'Einfach erklärt: Warum der Klassizismus die Antike liebte',
  simpleParagraphs: [
    'Schau dich im Raum um: Siehst du die geraden Linien, die Säulen und die ruhigen Farben? Vor über 230 Jahren, um das Jahr 1790, wünschten sich viele Menschen in Europa mehr Klarheit und Ordnung.',
    'Kurz vorher hatten Forscher in Italien die alten römischen Städte Herculaneum und Pompeji ausgegraben. Alle staunten über die antiken Tempel, Statuen und Vasen. Viele Künstlerinnen und Künstler wollten deshalb keine verschnörkelten Verzierungen mehr malen oder bauen.',
    'Der neue Stil heißt Klassizismus. Häuser bekamen klare Säulen. Gemälde zeigten Vorbilder mit Mut und Vernunft. Auch Möbel, Kerzenhalter und Vasen wurden strenger und geordneter gestaltet. Welches Werk in diesem Raum gefällt dir am besten?',
  ],
  cameraPosition: [0, 2.05, -1.65] as [number, number, number],
  cameraTarget: [0, 2.1, -4.9] as [number, number, number],
};

export const ROOM_ZONE_PRESETS: Record<RoomZoneId, CameraPreset> = {
  overview: {
    id: 'overview',
    label: 'Übersicht',
    position: [0, 1.75, 3.6],
    target: [0, 1.85, -4.5],
  },
  wall1: {
    id: 'wall1',
    label: 'Wand 1: Architektur',
    position: [0.35, 1.85, 0.0],
    target: [-5.75, 1.85, 0.0],
  },
  wall2: {
    id: 'wall2',
    label: 'Wand 2: Malerei & Wandtext',
    position: [0, 1.9, 1.55],
    target: [0, 2.05, -4.9],
  },
  wall3: {
    id: 'wall3',
    label: 'Wand 3: Wohnkultur',
    position: [-0.35, 1.85, 0.0],
    target: [5.75, 1.85, 0.0],
  },
  center: {
    id: 'center',
    label: 'Raummitte: Skulptur',
    position: [2.35, 1.75, 2.15],
    target: [0, 1.45, -0.65],
  },
  ceiling: {
    id: 'ceiling',
    label: 'Decke: Rekonstruktion',
    position: [0, 1.3, 2.85],
    target: [0, 4.45, -0.95],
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
    hotspotPosition: [-5.84, 2.95, -2.2],
    cameraPosition: [-2.65, 2.05, -2.2],
    cameraTarget: [-5.9, 2.1, -2.2],
    titleAndArtist:
      'Giovanni Battista Piranesi: Ansicht des Pantheons in Rom (Veduta del Pantheon d’Agrippa)',
    dateAndOrigin: 'ca. 1761, Rom (Italien)',
    materialAndTechnique: 'Radierung auf Papier',
    currentLocation: 'The Metropolitan Museum of Art, New York (Inv. 57.552)',
    explanation:
      'Folge zuerst den streng geraden Linien der Vorhalle, bis dein Blick auf dem dreieckigen Giebel und der runden Kuppel dahinter ruht. Giovanni Battista Piranesi war Architekt und Druckgrafiker. Bei einer Radierung wird eine Zeichnung mit feinen Nadeln und Säure in eine Kupferplatte geätzt, sodass viele Menschen genaue Abzüge kaufen konnten. Mit dramatischem Licht und Schatten zeigt Piranesi das fast zweitausend Jahre alte Pantheon als gewaltiges Vorbild aus Säulen, Geometrie und Raumweite. Solche Blätter reisten durch ganz Europa und lieferten Baumeistern präzise Vorlagen. Welche geometrischen Grundformen erkennst du auf den ersten Blick in diesem Bauwerk?',
    simpleExplanation:
      'Schau zuerst auf die vielen geraden Säulen vorn und die runde Kuppel hinten. Der Künstler Piranesi hat das berühmte alte Bauwerk in Rom genau gezeichnet und auf Kupfer gedruckt. Damals reisten solche Druckbilder durch ganz Europa. Architekten schauten sich daran ab, wie man mit Dreiecken, Kreisen und Säulen baut. Welche geometrischen Formen fallen dir im Bild sofort auf?',
    sourceLabel: 'The Metropolitan Museum of Art, Objektdatensatz 348799',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/348799',
  },
  {
    id: 'brandenburger-tor',
    number: 2,
    zone: 'wall1',
    zoneLabel: 'Wand 1: Architektur',
    shortTitle: 'Brandenburger Tor',
    imageUrl: null,
    fallbackKey: 'brandenburger-tor',
    hotspotPosition: [-5.1, 1.82, 1.8],
    cameraPosition: [-2.25, 1.75, 1.8],
    cameraTarget: [-5.4, 1.55, 1.8],
    titleAndArtist:
      'Carl Gotthard Langhans (Quadriga: Johann Gottfried Schadow): Brandenburger Tor',
    dateAndOrigin: '1788 bis 1791 (Quadriga 1793), Berlin (Preußen)',
    materialAndTechnique:
      'Elbsandstein (dorisches Säulentor nach Vorbild der Athener Propyläen)',
    currentLocation: 'Pariser Platz, Berlin (Baudenkmal)',
    explanation:
      'Zähle am 3D-Modell und auf der Schautafel die Säulen an der Vorderseite und achte auf die breite Mittelöffnung. Carl Gotthard Langhans gestaltete das Berliner Stadttor bewusst nach den Propyläen, dem antiken Eingangstor zur Athener Akropolis. Er wählte die dorische Säulenordnung: kräftige, kannelierte (also mit senkrechten Rillen versehene) Säulen ohne Fußsockel und mit schlichten Kapitellen. Oben krönt Johann Gottfried Schadows Quadriga, ein antiker Streitwagen mit vier Pferden und der Friedensgöttin, das Bauwerk. So wurde ein preußisches Stadttor zum sichtbaren Zeichen für klassizistische Ordnung. Was wirkt an diesem Tor ruhiger oder strenger als an einem reich verzierten Barockschloss?',
    simpleExplanation:
      'Sieh dir das weiße 3D-Modell und die Zeichnung dahinter genau an. Das Brandenburger Tor in Berlin hat sechs große Säulen vorn und sechs hinten. Oben steht ein Wagen mit vier Pferden, die Quadriga. Der Baumeister Langhans nahm sich alte Tempel in Griechenland zum Vorbild. Deshalb gibt es kaum Schnörkel, sondern klare Säulen und rechte Winkel. Wie wirkt das Tor auf dich im Vergleich zu einem verspielten Schloss?',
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
    hotspotPosition: [-3.1, 3.05, -4.84],
    cameraPosition: [-3.1, 2.02, -1.55],
    cameraTarget: [-3.1, 2.15, -4.9],
    titleAndArtist: 'Jacques-Louis David: Der Tod des Sokrates (La Mort de Socrate)',
    dateAndOrigin: '1787, Paris (Frankreich)',
    materialAndTechnique: 'Öl auf Leinwand',
    currentLocation: 'The Metropolitan Museum of Art, New York (Inv. 31.45)',
    explanation:
      'Blicke genau auf die erhobene Hand in der hell beleuchteten Bildmitte: Während Freunde vor Trauer wegschauen, greift der griechische Philosoph Sokrates ruhig nach dem Giftbecher. Jacques-Louis David ordnet alle Figuren wie auf einer flachen antiken Reliefbühne parallel zum Bildrand an. Starke Kontraste von Licht und Dunkelheit, messerscharfe Konturen und kühle graue Steinwände lenken nichts von der moralischen Entscheidung ab. Sokrates wurde 399 vor Christus in Athen zum Tod verurteilt, weil er seine Überzeugungen nicht aufgab. Für Menschen der Aufklärung galt seine Standhaftigkeit als höchstes Ideal der Vernunft. Woran erkennst du an der Körperhaltung, wer im Bild die Ruhe bewahrt und wer verzweifelt?',
    simpleExplanation:
      'Schau auf den Mann in der Mitte mit dem weißen Gewand: Er zeigt mit einem Finger nach oben und greift ruhig nach einem Becher. Das ist der alte griechische Denker Sokrates. Er musste sterben, weil er zu seiner eigenen Meinung stand. Seine Freunde sind traurig, aber er bleibt stark. Der Maler David ordnete die Menschen klar nebeneinander wie auf einer Theaterbühne. Welche Person im Bild wirkt auf dich am mutigsten?',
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
    hotspotPosition: [3.1, 3.05, -4.84],
    cameraPosition: [3.1, 2.02, -1.55],
    cameraTarget: [3.1, 2.15, -4.9],
    titleAndArtist:
      'Angelika Kauffmann: Die Trauer des Telemach (The Sorrow of Telemachus)',
    dateAndOrigin: '1783, Rom (Italien; Künstlerin geboren in Chur, Schweiz)',
    materialAndTechnique: 'Öl auf Leinwand',
    currentLocation: 'The Metropolitan Museum of Art, New York (Inv. 25.110.187)',
    explanation:
      'Beobachte die stillen Gesten der Figuren am linken und rechten Bildrand: Eine Nymphe winkt ab, damit die Musik verstummt, weil Telemach sich bewegt die Tränen abwischt. Angelika Kauffmann gehörte zu den berühmtesten Malerinnen Europas und war Gründungsmitglied der Royal Academy in London. In ihrem Gemälde erzählt sie eine Episode nach Homers Odyssee: Auf der Insel der Göttin Kalypso hört der junge Telemach ein Lied über seinen verschollenen Vater Odysseus und wird von Heimweh überwältigt. Kauffmann verbindet antike Gewänder, klare Figurenzeichnung und warme Farbklänge mit feinem psychologischem Mitgefühl. Wodurch zeigt das Bild ohne laute Dramatik, wie tief Telemach fühlt?',
    simpleExplanation:
      'Sieh dir die junge Frau links mit dem blauen Tuch und den jungen Mann in der Mitte an: Er wischt sich heimlich eine Träne ab. Die Malerin Angelika Kauffmann war europaweit berühmt. Sie zeigt eine alte griechische Geschichte: Der junge Telemach sucht seinen Vater und bekommt beim Zuhören Heimweh. Statt wilder Bewegung setzt das Bild auf ruhige Gesten und weiche Farben. Was verraten dir die Hände und Blicke der Personen?',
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
    hotspotPosition: [5.0, 1.55, -2.6],
    cameraPosition: [2.25, 1.65, -2.6],
    cameraTarget: [5.3, 1.35, -2.6],
    titleAndArtist:
      'Georges Jacob (Vergoldung: Louis-François Chatard): Armstuhl (Fauteuil) aus dem Salon des Jeux in Saint-Cloud',
    dateAndOrigin: '1788, Paris (Frankreich)',
    materialAndTechnique:
      'Geschnitztes und vergoldetes Nussbaumholz (Seidenbezug später erneuert)',
    currentLocation: 'The Metropolitan Museum of Art, New York (Inv. 07.225.107)',
    explanation:
      'Vergleiche das 3D-Möbel auf dem Podest mit dem historischen Foto dahinter und prüfe zuerst die Beine des Stuhls: Sie stehen senkrecht wie kleine antike Säulen und verjüngen sich gleichmäßig nach unten. Im älteren Rokoko waren Stuhlbeine oft geschwungen wie Tierbeine. Der Pariser Tischlermeister Georges Jacob baute diesen Fauteuil (französisch für gepolsterter Armlehnsessel) für das Schloss Saint-Cloud. Die ovale Medaillon-Rückenlehne und feine Perlenstäbe am Holzrahmen nehmen antike Ornamente auf, während der helle Seidenbezug Eleganz verleiht. Wie verändert sich das Sitzgefühl, wenn man sich auf einen so aufrechten, geometrisch gebauten Stuhl setzt?',
    simpleExplanation:
      'Schau auf die Beine des goldenen Sessels vor der Wand: Sie sind kerzengerade wie kleine Säulen. Früher waren Stuhlbeine oft krumm und verschnörkelt. Der Meister Georges Jacob baute diesen Armstuhl 1788 in Paris für ein Schloss. Das Holz wurde geschnitzt und mit echtem Gold verziert. Die runde Rückenlehne erinnert an ein antikes Medaillon. Findest du diesen Stuhl eher feierlich oder gemütlich?',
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
    hotspotPosition: [5.84, 2.9, 0.0],
    cameraPosition: [2.05, 1.78, 0.0],
    cameraTarget: [5.5, 1.65, 0.0],
    titleAndArtist:
      'Luigi Valadier: Paar fünfflammige Kandelaber aus dem Palazzo Borghese',
    dateAndOrigin: 'ca. 1774 bis 1785, Rom (Italien)',
    materialAndTechnique: 'Roter Porphyr und vergoldete Bronze',
    currentLocation: 'The Metropolitan Museum of Art, New York (Inv. 1994.18)',
    explanation:
      'Entdecke den Materialwechsel zwischen dem dunkelroten Sockel und den fünf hell glänzenden Kerzenarmen oben. Der römische Goldschmied und Bronzegießer Luigi Valadier verband für diese prächtigen Leuchter zwei besonders kostbare Werkstoffe: Roten Porphyr, ein extrem hartes vulkanisches Gestein, das schon römische Kaiser liebten, und feuervergoldete Bronze. Die schlanke Vasenform und die symmetrisch geschwungenen Arme erinnern an antike Opferleuchter. Probiere auch das Abendlicht über die Schaltfläche oben aus, um zu sehen, wie Kerzenflammen vor 230 Jahren einen Salon erhellten. Warum nutzten wohlhabende Häuser besonders gern goldene Flächen neben Kerzenlicht?',
    simpleExplanation:
      'Sieh dir die beiden großen Kerzenhalter links und rechts vor der Tafel an. Unten bestehen sie aus seltenem dunkelrotem Stein, dem Porphyr. Oben glänzen fünf Arme aus vergoldeter Bronze. Der Künstler Luigi Valadier baute sie in Rom für einen Palast. Schalte oben einmal auf Abendlicht um: Dann flackern die Kerzen besonders warm. Warum reflektiert Gold das Kerzenlicht so gut?',
    sourceLabel: 'The Metropolitan Museum of Art, Objektdatensatz 208172',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/208172',
  },
  {
    id: 'wedgwood-portland',
    number: 7,
    zone: 'wall3',
    zoneLabel: 'Wand 3: Wohnkultur',
    shortTitle: 'Portland-Vase',
    imageUrl: null,
    fallbackKey: 'wedgwood-portland',
    hotspotPosition: [5.1, 1.55, 2.6],
    cameraPosition: [2.35, 1.68, 2.6],
    cameraTarget: [5.3, 1.4, 2.6],
    titleAndArtist: 'Josiah Wedgwood & Sons: Portland-Vase (Erstausgabe)',
    dateAndOrigin: 'ca. 1790, Etruria / Stoke-on-Trent (England)',
    materialAndTechnique: 'Blauschwarzes Steinzeug (Jasperware) mit weißen Reliefs',
    currentLocation: 'Victoria and Albert Museum, London (Inv. 2418-1901)',
    explanation:
      'Achte auf der Schautafel und am blauschwarzen Gefäß auf dem Konsoltisch auf den scharfen Hell-Dunkel-Kontrast zwischen den weißen Figuren und dem matten Untergrund. Der englische Keramik-Pionier Josiah Wedgwood forschte jahrelang, bis er ein unglasiertes, samtig mattes Steinzeug namens Jasperware entwickeln konnte. Damit ahmte er eine berühmte antike Glasvase aus Rom nach, die heutige Portland-Vase. Die weißen Reliefs wurden einzeln in Formen gepresst und von Hand auf den dunklen Körper aufgelegt. So kamen antike Mythen als bezahlbares Meisterwerk in bürgerliche Salons. Welche der vier Materialproben auf dem Tisch vor der Tafel würdest du gern selbst anfassen?',
    simpleExplanation:
      'Schau auf die dunkle Vase mit den hellen weißen Figuren auf der Tafel und auf dem Tisch davor. Der Erfinder Josiah Wedgwood stellte diese besondere Keramik in England her. Sie heißt Jasperware und fühlt sich glatt und matt an wie feiner Stein. Vorbild war eine sehr alte römische Glasvase. Auf dem Tisch davor liegen vier Proben zum Entdecken. Welches Material sieht für dich am edelsten aus?',
    sourceLabel: 'Victoria and Albert Museum, London, Objekt O8066',
    sourceUrl: 'https://collections.vam.ac.uk/item/O8066',
  },
  {
    id: 'schadow-prinzessinnen',
    number: 8,
    zone: 'center',
    zoneLabel: 'Raummitte: Skulptur',
    shortTitle: 'Prinzessinnengruppe',
    imageUrl: null,
    fallbackKey: 'schadow-prinzessinnen',
    hotspotPosition: [0, 2.55, -0.8],
    cameraPosition: [1.85, 1.78, 1.05],
    cameraTarget: [0, 1.65, -0.8],
    titleAndArtist:
      'Johann Gottfried Schadow: Doppelstandbild der Prinzessinnen Luise und Friederike von Preußen (Prinzessinnengruppe)',
    dateAndOrigin: '1795 (Gipsmodell) bis 1797 (Marmor), Berlin',
    materialAndTechnique: 'Carrara-Marmor',
    currentLocation: 'Alte Nationalgalerie, Staatliche Museen zu Berlin',
    explanation:
      'Umrunde das weiße Doppelstandbild in der Raummitte am besten von mehreren Seiten und beobachte, wie sich die beiden Schwestern einander zuneigen. Johann Gottfried Schadow schuf dieses lebensgroße Werk aus strahlend weißem italienischem Carrara-Marmor. Statt strenger höfischer Prunkkleider tragen die jungen Prinzessinnen leichte, hoch gegürtete Gewänder nach griechischem Vorbild, sodass man die natürlichen Körperhaltungen unter den feinen Falten erahnt. Schadow verbindet antike Idealisierung mit warmer, beinahe alltäglicher Geschwisterlichkeit. Drehe die Kamera um den Sockel herum: Aus welchem Blickwinkel wirkt die Verbindung zwischen beiden Figuren am lebendigsten?',
    simpleExplanation:
      'Drehe die Ansicht einmal um die weiße Skulptur in der Raummitte herum. Sie zeigt zwei junge Schwestern, die preußischen Prinzessinnen Luise und Friederike. Der Bildhauer Johann Gottfried Schadow schlug sie aus weißem Marmor. Sie tragen lockere Gewänder wie in der griechischen Antike und legen vertraut den Arm umeinander. Das wirkte um 1795 sehr modern und menschlich. Aus welcher Richtung gefällt dir die Skulptur am besten?',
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
    hotspotPosition: [0, 3.88, -1.65],
    cameraPosition: [0, 1.35, 2.45],
    cameraTarget: [0, 4.5, -1.2],
    isReconstruction: true,
    titleAndArtist:
      'Kassettendecke mit Rosetten, Stuckrahmen und Blattornamenten (Didaktische Rekonstruktion)',
    dateAndOrigin:
      'Didaktische Rekonstruktion für diese Ausstellung nach klassizistischen Vorbildern um 1790',
    materialAndTechnique:
      'Virtuelle Raumhülle mit vertieften 3x3-Stuckkassetten, vergoldeten Rosetten und umlaufendem Kranzgesims',
    currentLocation:
      'Kein historisches Einzeloriginal: nachgebildete Ausstellungshülle dieses digitalen Salons',
    explanation:
      'Schau nach oben zu den neun gleichmäßigen Deckenfeldern mit ihren goldenen Blütenrosetten und vergleiche diese strenge Geometrie mit der Kuppel auf Piranesis Pantheon-Blatt an Wand 1. Kassetten stammen aus der antiken Baukunst: Sie sparen bei Steindecken Gewicht und gliedern große Flächen in ruhige Quadrate. Wichtig für historische Redlichkeit: Während alle acht Exponate an den Wänden und in der Raummitte echte, belegte Kunstwerke sind, ist diese Decke samt salbeiblauer Raumhülle eine didaktische Rekonstruktion nach Vorbildern um 1790 wie etwa Schloss Wörlitz. Woran erkennst du im Museum oder hier im 3D-Raum, was ein originales Kunstwerk ist und was als Umgebung ergänzt wurde?',
    simpleExplanation:
      'Schau nach oben an die weiße Decke mit den neun Feldern und goldenen Blüten. Solche Felder heißen Kassetten. Sie teilen die Decke ordentlich ein, genau wie beim alten Pantheon in Rom. Wichtig zu wissen: Diese Decke und die blauen Wände sind kein echtes altes Zimmer. Sie wurden für unsere Ausstellung nachgebaut, damit man sich die Zeit um 1790 besser vorstellen kann. Warum ist es wichtig, dass ein Museum ehrlich erklärt, was nachgebaut wurde?',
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
      'Josiah Wedgwood entwickelte diese durchgefärbte Steinzeugmasse aus Schwerspat und Ton in tausenden Brennversuchen um 1774 bis 1790.',
    relatedStationId: 'wedgwood-portland',
    relatedStationLabel: 'Zu Station 7: Portland-Vase',
    colorHex: '#252B36',
  },
];

export const ACTION_PLAN_STEPS: ActionPlanStep[] = [
  {
    stepNumber: 1,
    title: 'Zielgruppe & Lernziel festlegen',
    summary:
      'Schülerinnen und Schüler sowie interessierte Gäste verstehen den Stilwandel vom Rokoko zum Klassizismus.',
    details:
      'Lernziel ist es, die Verbindung aus antiken Vorbildern, Geometrie, Aufklärung und Alltagsdesign an konkreten Objekten selbst zu entdecken. Alle Texte arbeiten deshalb mit direkten Seh-Einladungen und offenen Reflexionsfragen.',
  },
  {
    stepNumber: 2,
    title: 'Raum auswählen & vermessen',
    summary:
      'Festlegung des Ausstellungsraums auf 12,0 m Breite, 10,0 m Tiefe und 4,8 m Höhe mit klaren Verkehrswegen.',
    details:
      'Der Grundriss plant eine zentrale Doppeltür (1,90 m Breite) an der Südwand als barrierefreien Zugang und Fluchtweg sowie mindestens 1,50 m breite Bewegungsflächen und Wendekreise rund um Sitzbank und Skulptur.',
  },
  {
    stepNumber: 3,
    title: 'Objekte recherchieren & belegen',
    summary:
      'Auswahl von 8 historisch belegten Werken aus Museumssammlungen plus 1 transparent markierter Raumrekonstruktion.',
    details:
      'Jedes Exponat stammt aus verifizierten Beständen (Metropolitan Museum of Art New York, Victoria and Albert Museum London, Alte Nationalgalerie Berlin, Denkmaldatenbank Berlin) mit Inventarnummer und Herkunftsbeleg.',
  },
  {
    stepNumber: 4,
    title: 'Raumplan & Wandgestaltung entwerfen',
    summary:
      'Thematische Dreiteilung: Wand 1 Architektur, Wand 2 Malerei & Wandtext, Wand 3 Wohnkultur.',
    details:
      'Die salbeiblauen Wandfelder (#566873) lassen weiße Marmorskulpturen, vergoldete Rahmen und Grafikblätter kontrastreich hervortreten. Zwei umschaltbare Lichtstimmungen (Tageslicht und Abendlicher Kerzensalon) machen Lichtwirkung erlebbar.',
  },
  {
    stepNumber: 5,
    title: 'Texte schreiben & testen',
    summary:
      'Konsequente 6-Punkte-Objektkarten in Standardfassung und Einfacher Sprache ohne Fachjargon-Hürden.',
    details:
      'Alle Wandtexte und Objektkarten folgen derselben klaren Struktur, erklären Fachbegriffe direkt im Satz und bieten einen Audio-Guide auf Deutsch sowie einen Modus für hohen Kontrast und große Schrift.',
  },
  {
    stepNumber: 6,
    title: 'Materialien & Technik vorbereiten',
    summary:
      'Kombination aus lokalen CC0-Museumsbildern, prozeduralen 3D-Modellen und einer Tast- und Materialstation.',
    details:
      'Für den Einsatz auf Schul-Laptop und Beamer bleibt die Szene schlank (DPR maximal 1,75, lokale Bilddateien mit prozeduralem Canvas-Fallback) und bietet Tastatursteuerung sowie einen automatischen Geführten Rundgang.',
  },
  {
    stepNumber: 7,
    title: 'Aufbauen, prüfen & dokumentieren',
    summary:
      'Prüfung aller Raumkoordinaten, Ausleuchtung, Barrierefreiheit und Transparenz zwischen Original und Rekonstruktion.',
    details:
      'Vor der Freigabe werden alle 9 Stationen im 3D-Raum auf Schattenwurf, Wandabstände, Lesbarkeit, Barrierefreiheit und fehlerfreie Konsole geprüft.',
  },
];

export const ANALOG_DIGITAL_ITEMS: AnalogDigitalItem[] = [
  {
    id: 'cards-audio',
    analogTitle: 'Gedruckte Objektkarten im Saal',
    analogDetail:
      'An jeder Wand liegen laminiert gedruckte Handkarten in großer Schrift mit der 6-Punkte-Struktur für den Rundgang ohne Bildschirm.',
    digitalTitle: 'Audio-Guide & Einfache Sprache im 3D-Raum',
    digitalDetail:
      'Per Klick auf das Lautsprecher-Symbol liest die Web-Speech-Stimme den Text auf Deutsch vor; ein Schalter wechselt sofort zur Einfachen Sprache.',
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
    digitalTitle: 'Direktlinks zu Met Museum, V&A und SMB Berlin',
    digitalDetail:
      'Jede der neun Objektkarten verweist unter Punkt 6 direkt auf die offiziellen Sammlungsdatenbanken in New York, London und Berlin.',
  },
  {
    id: 'models-beamer',
    analogTitle: 'Architekturmodell & Sitzbank vor Ort',
    analogDetail:
      'Das Tastmodell des Brandenburger Tors macht dorische Säulen greifbar; die zentrale Sitzbank ermöglicht entspanntes Betrachten.',
    digitalTitle: 'Geführter Rundgang für den Schul-Beamer',
    digitalDetail:
      'Mit dem Geführten Rundgang fährt die Kamera automatisch alle neun Stationen nacheinander ab, steuerbar per Maus, Tastatur oder Klick im Grundriss.',
  },
];
