// Dades dels 13 músculs i grups musculars basades en el PDF de @paidagogia_
// amb les correccions de contingut (p. ex. tríceps, dors vs trapezi, abdominals, concordança plural/singular).

const MUSCLE_TYPES = [
  {
    id: 'esqueletics',
    icon: '🏃',
    title: 'Esquelètics',
    badge: 'Voluntaris',
    description:
      "Permeten moure'ns voluntàriament, com caminar, saltar o aixecar una motxilla. Estan connectats als ossos mitjançant els tendons.",
    examples: ['Bíceps', 'Quàdriceps', 'Bessó', 'Pectoral'],
    color: '#EF4444'
  },
  {
    id: 'cardiacs',
    icon: '❤️',
    title: 'Cardíacs',
    badge: 'Involuntari',
    description:
      'Formen el cor i fan que bategui per bombejar la sang. Treballen tot el temps, dia i nit, sense parar i sense que ho haguem de pensar.',
    examples: ['Cor'],
    color: '#E11D48'
  },
  {
    id: 'llisos',
    icon: '🌀',
    title: 'Llisos',
    badge: 'Involuntaris',
    description:
      "Es troben en òrgans interns com l'estómac o els intestins. Ajuden a moure els aliments i altres líquids dins del cos automàticament.",
    examples: ['Estómac', 'Intestins'],
    color: '#F59E0B'
  }
];

const MUSCLES = [
  {
    id: 'facials',
    name: 'Músculs facials',
    plural: true,
    category: 'Cap i coll',
    view: 'front',
    pair: null,
    location: 'A la cara.',
    functionText:
      "Ens permeten moure la cara per expressar emocions com somriure, arrufar el nas o aixecar les celles. Per exemple, l'orbicular dels ulls ajuda a tancar les parpelles.",
    tip: 'Cada vegada que somrius, actives desenes de petits músculs de la cara!',
    icon: '😊',
    emojiLabel: 'Expressions'
  },
  {
    id: 'esternocleidomastoidal',
    name: 'Esternoclidomastoïdal',
    plural: false,
    category: 'Cap i coll',
    view: 'front',
    pair: null,
    location: "A la base i els laterals del coll, des del pit fins a darrere de l'orella.",
    functionText:
      'Ens ajuda a girar el cap de costat a costat i a inclinar-lo cap endavant i cap enrere.',
    tip: 'Si gires el cap cap a un costat, pots notar-lo fàcilment posant la mà al coll.',
    icon: '↩️',
    emojiLabel: 'Coll'
  },
  {
    id: 'pectoral',
    name: 'Pectoral',
    plural: false,
    category: 'Tronc',
    view: 'front',
    pair: 'dors',
    location: 'A la part frontal de la caixa toràcica, al pit.',
    functionText:
      'Ajuda a moure els braços endavant, a tancar-los cap al centre i a empènyer objectes. Quan obrim i tanquem els braços, els pectorals treballen.',
    tip: 'Quan fas flexions o empenys una porta pesada, els pectorals fan molta força.',
    icon: '💪',
    emojiLabel: 'Pit'
  },
  {
    id: 'diafragma',
    name: 'Diafragma',
    plural: false,
    category: 'Tronc',
    view: 'front',
    isInternal: true,
    pair: null,
    location: "A sota dels pulmons, separant el pit (tòrax) de l'abdomen.",
    functionText:
      "És el múscul principal de la respiració. Quan inspirem (agafem aire), es contreu i baixa, creant espai perquè els pulmons s'omplin. Quan exhalem, puja i ajuda a expulsar l'aire fora dels pulmons.",
    tip: 'Prova el simulador de respiració de dalt per veure com puja i baixa!',
    icon: '🫁',
    emojiLabel: 'Respiració'
  },
  {
    id: 'abdominals',
    name: 'Abdominals',
    plural: true,
    category: 'Tronc',
    view: 'front',
    pair: 'dors',
    location: "A la part central de l'abdomen (panxa).",
    functionText:
      "Són molt importants per mantenir-nos drets, protegir els òrgans interns i flexionar el tronc cap endavant. També ajuden a estabilitzar el cos i a expulsar l'aire quan respirem amb força (o tossim).",
    tip: 'Quan rius molt o tosses fort, notes com es tensen els abdominals.',
    icon: '🧘',
    emojiLabel: 'Panxa'
  },
  {
    id: 'biceps',
    name: 'Bíceps',
    plural: false,
    category: 'Braços',
    view: 'front',
    pair: 'triceps',
    location: "A la part anterior (del davant) i superior del braç, entre l'espatlla i el colze.",
    functionText:
      'Ens ajuda a doblegar el braç pel colze i a aixecar objectes. Quan agafes una motxilla o una pilota, el bíceps es contreu (es fa més curt i dur) per aixecar-la.',
    tip: 'Forma una parella antagonista amb el tríceps: quan un es contreu, l’altre es relaxa!',
    icon: '💪',
    emojiLabel: 'Braç davant'
  },
  {
    id: 'quadriceps',
    name: 'Quàdriceps',
    plural: false,
    category: 'Cames',
    view: 'front',
    pair: 'isquiotibials',
    location: 'A la part frontal de la cuixa.',
    functionText:
      "Ens ajuda a estirar el genoll, caminar, córrer i saltar. Quan t'aixeques després de seure en una cadira, el quàdriceps fa força per aixecar el teu cos.",
    tip: 'Es diu «quàdriceps» perquè està format per quatre parts musculars.',
    icon: '🦵',
    emojiLabel: 'Cuixa davant'
  },
  {
    id: 'trapezi',
    name: 'Trapezi',
    plural: false,
    category: 'Cap i coll',
    view: 'back',
    pair: null,
    location: "A la part superior de l'esquena, entre el coll i les espatlles.",
    functionText:
      'Ens ajuda a aixecar i moure les espatlles, a mantenir la postura i a inclinar el cap cap enrere o cap als costats.',
    tip: 'Rep aquest nom perquè la seva forma recorda un trapezi geomètric.',
    icon: '🎒',
    emojiLabel: 'Part alta esquena'
  },
  {
    id: 'dors',
    name: 'Músculs del dors',
    plural: true,
    category: 'Tronc',
    view: 'back',
    pair: 'pectoral',
    location: "A la part mitjana i lateral de l'esquena, sota el trapezi (inclou el dorsal ample).",
    functionText:
      'Ens ajuden a mantenir la postura dreta, a portar els braços cap enrere o cap avall i a tirar objectes cap a nosaltres, com quan remem o ens enfilem.',
    tip: 'Treballen intensament quan nades, remes o estires una corda.',
    icon: '🏊',
    emojiLabel: 'Esquena'
  },
  {
    id: 'triceps',
    name: 'Tríceps',
    plural: false,
    category: 'Braços',
    view: 'back',
    pair: 'biceps',
    location: "A la part posterior (del darrere) i superior del braç, entre l'espatlla i el colze.",
    functionText:
      "Ens ajuda a estirar (estendre) el braç i a empènyer objectes. Mentre el bíceps doblega el braç, el tríceps fa el moviment contrari i l'allarga.",
    tip: 'Correcció important respecte al PDF original: el tríceps estira el braç, no el doblega!',
    icon: '🤾',
    emojiLabel: 'Braç darrere'
  },
  {
    id: 'glutis',
    name: 'Glutis',
    plural: true,
    category: 'Cames',
    view: 'back',
    pair: null,
    location: 'A la zona de les natges (maluc posterior).',
    functionText:
      "Ens ajuden a caminar, córrer, saltar, pujar escales i aixecar-nos de la cadira. També són essencials per mantenir l'equilibri quan estem drets.",
    tip: 'El gluti major és el múscul més gran i potent de tot el cos humà!',
    icon: '🪜',
    emojiLabel: 'Natges'
  },
  {
    id: 'isquiotibials',
    name: 'Isquiotibials',
    plural: true,
    category: 'Cames',
    view: 'back',
    pair: 'quadriceps',
    location: 'A la part posterior de la cuixa (darrere del quàdriceps).',
    functionText:
      'Ens ajuden a doblegar el genoll i a portar la cama cap enrere. Són clau per córrer, saltar i caminar de manera eficient.',
    tip: 'Fan parella amb el quàdriceps: mentre els isquiotibials dobleguen el genoll, el quàdriceps l’estira.',
    icon: '🏃',
    emojiLabel: 'Cuixa darrere'
  },
  {
    id: 'besso',
    name: 'Bessó',
    plural: false,
    category: 'Cames',
    view: 'back',
    pair: null,
    location: 'A la part posterior de la cama, entre el genoll i el turmell.',
    functionText:
      'Ens ajuda a caminar, córrer i saltar. Permet aixecar el taló i posar-nos de puntetes per impulsar el cos.',
    tip: 'A sota del bessó hi ha el tendó d’Aquil·les, el tendó més fort del nostre cos!',
    icon: '🦶',
    emojiLabel: 'Cama darrere'
  }
];

const QUIZ_QUESTIONS = [
  {
    question: 'Com s’anomenen els teixits que uneixen els músculs esquelètics als ossos?',
    options: ['Tendons', 'Articulacions', 'Diafragmes', 'Òrgans'],
    correct: 0,
    explanation: 'Els tendons són teixits molt resistents que connecten els músculs als ossos perquè els puguin moure.'
  },
  {
    question: 'Quin tipus de múscul treballa sense parar per fer bategar el cor?',
    options: ['Esquelètic', 'Llis', 'Cardíac', 'Tendinós'],
    correct: 2,
    explanation: 'El múscul cardíac forma el cor i treballa involuntàriament dia i nit.'
  },
  {
    question: 'On es troben principalment els músculs llisos?',
    options: [
      'Als braços i a les cames',
      "A òrgans interns com l'estómac o els intestins",
      'Només a la cara',
      'Al coll i a les espatlles'
    ],
    correct: 1,
    explanation: "Els músculs llisos mouen automàticament els aliments i líquids dins d'òrgans com l'estómac o els intestins."
  },
  {
    question: 'Quan dobleguem el braç per aixecar una motxilla, què passa amb el bíceps i el tríceps?',
    options: [
      'El bíceps es contreu i el tríceps es relaxa',
      'El tríceps es contreu i el bíceps es relaxa',
      'Tots dos es relaxen alhora',
      'Cap dels dos participa'
    ],
    correct: 0,
    explanation: 'Els músculs treballen en parelles: el bíceps es contreu per doblegar el braç i el tríceps es relaxa.'
  },
  {
    question: 'Quina és la funció principal del tríceps?',
    options: [
      'Doblegar el braç',
      'Estirar (estendre) el braç',
      'Doblegar el genoll',
      'Girar el cap'
    ],
    correct: 1,
    explanation: 'El tríceps, situat al darrere del braç, fa el moviment contrari al bíceps: estira el braç.'
  },
  {
    question: 'Quin múscul hi ha a la part frontal de la cuixa i ens ajuda a aixecar-nos de la cadira?',
    options: ['Bessó', 'Isquiotibials', 'Quàdriceps', 'Pectoral'],
    correct: 2,
    explanation: 'El quàdriceps és a la part frontal de la cuixa i fa força per estendre el genoll.'
  },
  {
    question: 'Quin múscul separa el pit de l’abdomen i és essencial per respirar?',
    options: ['Esternoclidomastoïdal', 'Diafragma', 'Trapezi', 'Abdominals'],
    correct: 1,
    explanation: "El diafragma baixa quan inspirem (deixant entrar aire) i puja quan exhalem."
  },
  {
    question: 'Què permet fer el múscul bessó?',
    options: [
      'Somriure i aixecar les celles',
      'Empènyer objectes amb els braços',
      'Posar-nos de puntetes, caminar i saltar',
      'Girar el cap de costat a costat'
    ],
    correct: 2,
    explanation: 'El bessó (part posterior de la cama) impulsa el peu per caminar, córrer i saltar.'
  },
  {
    question: 'Quin múscul ens ajuda a girar el cap i inclinar-lo endavant o enrere?',
    options: ['Esternoclidomastoïdal', 'Gluti', 'Pectoral', 'Bíceps'],
    correct: 0,
    explanation: "L'esternoclidomastoïdal va des del pit fins a darrere de l'orella i mou el cap."
  },
  {
    question: 'Quin grup muscular es troba a la part posterior de la cuixa i ajuda a doblegar el genoll?',
    options: ['Quàdriceps', 'Isquiotibials', 'Abdominals', 'Músculs facials'],
    correct: 1,
    explanation: 'Els isquiotibials són darrere del quàdriceps i permeten doblegar el genoll.'
  }
];
