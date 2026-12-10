import { DiagnosticSheet, KitTool, RepairCategory, TrackedAsset } from '../types';

export const HERO_IMAGE_URL = '/src/assets/images/hero_atelier_workbench_1796826626190.jpg';

export const REPAIR_CATEGORIES: RepairCategory[] = [
  {
    id: 'ordinateurs',
    label: 'Ordinateurs Fixes & Portables',
    shortLabel: 'Ordinateurs',
    subtitle: 'Surchauffe, ventilateur, poussière, lenteur, RAM, SSD, batterie accessible, clavier & connectique.',
    examples: [
      'Mon PC portable chauffe et fait un bruit d’avion',
      'Ajouter de la RAM ou remplacer un SSD trop lent',
      'Ma batterie portable semble gonflée ou ne charge plus',
    ],
    accentColor: 'text-sky-700 dark:text-sky-300',
    imageUrl: '/src/assets/images/cat_computers_repair_1796826627337.jpg',
  },
  {
    id: 'auto-moto',
    label: 'Auto & Moto',
    shortLabel: 'Auto & Moto',
    subtitle: 'Bruits, voyants, niveaux, filtres, éclairage, batterie 12V, chaîne moto, entretien courant.',
    examples: [
      'La voiture fait un clic au démarrage (batterie 12V ?)',
      'Tendre et graisser la chaîne de ma moto',
      'Contrôler l’huile, le liquide de refroidissement et les ampoules H7',
    ],
    accentColor: 'text-amber-700 dark:text-amber-300',
    imageUrl: '/src/assets/images/cat_auto_moto_care_1796826627509.jpg',
  },
  {
    id: 'maison',
    label: 'Maison & Meubles',
    shortLabel: 'Maison',
    subtitle: 'Charnières, tiroirs, joints, chasse d’eau, serrures, pieds de chaise et petits raccords.',
    examples: [
      'Ma chasse d’eau coule en continu dans la cuvette',
      'Une porte de placard frotte et ferme mal',
    ],
    accentColor: 'text-emerald-700 dark:text-emerald-300',
    imageUrl: '/src/assets/images/cat_home_appliances_1796826628088.jpg',
  },
  {
    id: 'electromenager',
    label: 'Électroménager & Petit matériel',
    shortLabel: 'Électroménager',
    subtitle: 'Lave-linge, cafetière, aspirateur, grille-pain, bouilloire, joints et filtres encrassés.',
    examples: [
      'Le lave-linge ne vidange plus en fin de cycle',
      'Ma machine à café coule très lentement ou fuit dessous',
    ],
    accentColor: 'text-indigo-700 dark:text-indigo-300',
    imageUrl: '/src/assets/images/cat_home_appliances_1796826628088.jpg',
  },
  {
    id: 'vetements',
    label: 'Vêtements, Sacs & Chaussures',
    shortLabel: 'Textile',
    subtitle: 'Fermeture éclair, curseur écarté, bouton, couture, semelle décollée, œillet.',
    examples: [
      'La fermeture éclair de mon manteau s’ouvre derrière le curseur',
      'La semelle de ma chaussure se décolle à l’avant',
    ],
    accentColor: 'text-rose-700 dark:text-rose-300',
  },
  {
    id: 'mobilite',
    label: 'Mobilité douce & Loisirs',
    shortLabel: 'Mobilité',
    subtitle: 'Vélo, trottinette, freins à patins, crevaison, chaîne, jeu dans la potence.',
    examples: [
      'La chaîne de mon vélo saute sur les petits pignons',
      'Crevaison sur roue arrière de vélo ou trottinette',
    ],
    accentColor: 'text-teal-700 dark:text-teal-300',
  },
  {
    id: 'outils',
    label: 'Outils & Extérieur',
    shortLabel: 'Outils',
    subtitle: 'Perceuse, visseuse, tondeuse, tuyau d’arrosage, raccord, entretien de lames.',
    examples: [
      'Mon raccord de tuyau d’arrosage fuit au niveau du robinet',
      'Ma perceuse fait des étincelles ou manque de puissance',
    ],
    accentColor: 'text-orange-700 dark:text-orange-300',
  },
];

export const PRESET_DIAGNOSTICS: DiagnosticSheet[] = [
  {
    id: 'preset-pc-surchauffe',
    title: 'PC portable qui chauffe, souffle fort et ralentit',
    category: 'ordinateurs',
    summary:
      'Dans la grande majorité des cas, l’accumulation de poussière dans le radiateur de refroidissement et une pâte thermique sèche provoquent ce phénomène.',
    createdAt: '2026-12-01T10:00:00.000Z',
    safetyLevel: 'orange',
    safetyTitle: 'Vigilance — Électricité statique & Batterie Lithium-Ion',
    safetyAlert:
      'Éteignez complètement le PC (pas de veille), débranchez le chargeur secteur et touchez un objet métallique relié à la terre avant d’ouvrir. Si la batterie est gonflée, déformée ou dégage une odeur sucrée/chimique, REFERMEZ sans forcer et confiez l’appareil à un atelier (risque d’incendie Lithium-Ion).',
    needsClarification: true,
    clarifyingQuestions: [
      {
        id: 'q1',
        question: 'Le PC s’éteint-il brutalement tout seul ou ralentit-il seulement en jeu / vidéo ?',
        suggestions: ['Ralentit seulement', 'S’éteint brusquement', 'Ventilateur bruyant dès le démarrage'],
      },
      {
        id: 'q2',
        question: 'Quel âge approximatif a votre ordinateur et voyez-vous de la poussière dans les grilles ?',
        suggestions: ['Moins de 2 ans', '2 à 5 ans, grilles poussiéreuses', 'Plus de 5 ans'],
      },
      {
        id: 'q3',
        question: 'Le capot inférieur ou le pavé tactile semble-t-il légèrement bombé ?',
        suggestions: ['Non, tout est plat', 'Oui, léger gonflement (Urgent)'],
      },
    ],
    probableCauses: [
      {
        title: 'Grille de radiateur obstruée par un « tapis » de poussière',
        likelihood: 'Très probable',
        explanation:
          'Avec le temps, les fibres et la poussière forment un feutre épais entre le ventilateur et les ailettes en cuivre, empêchant l’air chaud de sortir.',
      },
      {
        title: 'Pâte thermique asséchée sur le processeur (CPU)',
        likelihood: 'Fréquente',
        explanation:
          'Au bout de 2 à 4 ans, la pâte qui conduit la chaleur vers le caloduc sèche et perd son efficacité, faisant monter la température au moindre effort.',
      },
      {
        title: 'Processus logiciel bloqué ou disque saturé en arrière-plan',
        likelihood: 'Possible',
        explanation:
          'Une mise à jour bloquée ou un programme en boucle sollicite le processeur en continu, même au repos.',
      },
    ],
    toolsNeeded: [
      {
        name: 'Tournevis de précision (Cruciforme PH0 / PH00 ou Torx T5)',
        level: 'base',
        purpose: 'Dévisser proprement les vis du capot inférieur sans abîmer les empreintes.',
        alternativeIfMissing: 'Aucun substitut fiable : n’utilisez surtout pas de couteau ou de tournevis trop gros.',
        doNotImproviseNote: 'Une tête de vis foirée bloque l’ouverture du châssis.',
      },
      {
        name: 'Bombe d’air sec ou poire soufflante + pinceau souple',
        level: 'base',
        purpose: 'Chasser la poussière du ventilateur et des ailettes sans contact agressif.',
        alternativeIfMissing: 'Un pinceau propre à poils souples et secs (jamais d’aspirateur directement sur la carte mère à cause de l’électricité statique).',
        doNotImproviseNote: 'Bloquez toujours les pales du ventilateur avec un doigt avant de souffler pour éviter qu’il ne tourne trop vite et n’abîme son roulement.',
      },
      {
        name: 'Médiator plastique ou carte plastique rigide (type carte fidélité)',
        level: 'courant',
        purpose: 'Déclipser le capot plastique sans rayer ni casser les ergots.',
        alternativeIfMissing: 'Une vieille carte bancaire ou carte de transport rigide.',
        doNotImproviseNote: 'Ne faites jamais levier avec un tournevis métallique sur la carte mère.',
      },
      {
        name: 'Alcool isopropylique (99 %) + pâte thermique non conductrice',
        level: 'avance',
        purpose: 'Nettoyer l’ancienne pâte sèche et en appliquer une neuve si le caloduc doit être démonté.',
        alternativeIfMissing: 'Si vous ne démontez pas le radiateur, un simple dépoussiérage règle déjà 70 % des cas.',
        doNotImproviseNote: 'N’utilisez jamais de pâte dentifrice ni de solvant ménager.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Vérifier côté logiciel avant d’ouvrir',
        instruction:
          'Ouvrez le Gestionnaire des tâches (Windows : Ctrl+Maj+Échap) ou le Moniteur système (Linux / macOS) pour vérifier si un programme occupe plus de 40 % du processeur au repos.',
        vigilance: 'Si le PC chauffe même dans le BIOS ou au repos à 2 % CPU, la cause est bien matérielle.',
      },
      {
        stepNumber: 2,
        title: 'Couper l’alimentation et décharger l’électricité statique',
        instruction:
          'Éteignez complètement le PC, débranchez le chargeur et tous les câbles USB. Posez l’ordinateur sur une surface propre et non textile (pas sur un lit ou un tapis), puis touchez un radiateur ou une partie métallique.',
        vigilance: 'Retirez la batterie amovible si le modèle en possède une, ou débranchez son connecteur interne dès l’ouverture.',
      },
      {
        stepNumber: 3,
        title: 'Retirer le capot inférieur méthodiquement',
        instruction:
          'Dévissez toutes les vis en les posant sur une feuille dessinée selon la forme du PC (certaines vis ont des longueurs différentes). Déclipsez doucement le contour avec un médiator plastique.',
        vigilance: 'Inspectez visuellement la batterie dès l’ouverture : elle doit être parfaitement plate.',
      },
      {
        stepNumber: 4,
        title: 'Dépoussiérer le ventilateur et les ailettes',
        instruction:
          'Maintenez délicatement les pales du ventilateur avec le doigt, brossez les grilles avec un pinceau souple et soufflez par brèves impulsions avec la bombe d’air tenue bien droite.',
        vigilance: 'Ne penchez pas la bombe d’air sec pour éviter de projeter du gaz liquide glacé sur les composants.',
      },
      {
        stepNumber: 5,
        title: 'Refermer et tester la température',
        instruction:
          'Rebranchez la batterie si vous l’aviez déconnectée, reclipsez le capot, remettez les vis sans forcer et démarrez. Vérifiez que l’air sort librement par la grille.',
        vigilance: 'Si la surchauffe persiste au-delà de 90 °C malgré un ventilateur propre, le remplacement de la pâte thermique sera nécessaire.',
      },
    ],
    documentation: {
      title: 'Mémo technique — Refroidissement & Sécurité ESD (PC Portable)',
      summary:
        'Les ordinateurs portables utilisent un caloduc en cuivre relié à un échangeur à ailettes fines. La moindre couche de poussière bloque le flux d’air.',
      checkpoints: [
        'Vérifier la rotation libre du ventilateur à la main (aucun point dur ni grincement).',
        'Contrôler l’état de planéité de la batterie Lithium-Ion.',
        'Vérifier la température en charge modérée (cible : 45–65 °C au repos, 70–85 °C en charge).',
      ],
      precautions: [
        'Protection ESD : travaillez sur table bois/verre, jamais sur moquette ou pull en laine.',
        'Déconnecter impérativement le connecteur batterie sur la carte mère avant toute intervention près des composants.',
        'Ne jamais souffler à la bouche (risque de micro-gouttelettes d’humidité).',
      ],
      nominalValues: [
        'Température CPU repos : 38 °C à 55 °C',
        'Température CPU en charge : 70 °C à 88 °C (ralentissement thermique vers 95–100 °C)',
        'Couple de serrage vis M2/M2.5 châssis : serrage léger à deux doigts sans forcer',
      ],
    },
    partReferences: {
      howToReadLabel:
        'Cherchez l’étiquette sous le châssis (Model / S/N / P/N) ou sur le ventilateur lui-même (ex. DC5V 0.5A, numéro de pièce type L12345-001 ou DFS5K...).',
      examples: [
        {
          label: 'Ventilateur de remplacement',
          code: 'DC 5V 0.5A · 4-Pin PWM',
          meaning: 'Tension, intensité maximale et type de connecteur (3 ou 4 broches) à vérifier à l’identique.',
        },
        {
          label: 'Pâte thermique recommandée',
          code: 'Conductivité ≥ 8 W/m·K (non conductrice)',
          meaning: 'Assure l’absence de court-circuit si une micro-goutte déborde autour de la puce.',
        },
      ],
      compatibleStandards: ['Vis métriques M2 × 3 mm / M2 × 5 mm', 'Pâte thermique silicone/céramique sans métal liquide'],
      keyDimensions: ['Épaisseur des pads thermiques VRM éventuels : souvent 0.5 mm ou 1.0 mm (ne pas écraser sans mesurer)'],
    },
    videoTutorials: [
      {
        title: 'Ouvrir, dépoussiérer un PC portable et bloquer le ventilateur sans risque',
        focus: 'Ouverture au médiator plastique, déconnexion batterie et soufflage sûr',
        duration: '7 min',
        difficulty: 'Débutant',
        searchQuery: 'nettoyer ventilateur pc portable poussiere tutoriel francais',
        keyTakeaway: 'Toujours maintenir les pales avant d’utiliser l’air sec et débrancher la batterie.',
      },
      {
        title: 'Remplacer la pâte thermique sur ordinateur portable pas à pas',
        focus: 'Ordre de dévissage en croix du caloduc et nettoyage à l’alcool isopropylique',
        duration: '11 min',
        difficulty: 'Intermédiaire',
        searchQuery: 'changer pate thermique pc portable etapes francais',
        keyTakeaway: 'Suivre les numéros gravés à côté des vis du dissipateur pour répartir la pression.',
      },
    ],
    diyVsPro: {
      verdict: 'soi-meme',
      verdictLabel: 'Accessible soi-même (Dépoussiérage) · Intermédiaire (Pâte thermique)',
      repairVsReplace:
        'Un nettoyage complet + pâte thermique coûte moins de 15 € et redonne plusieurs années de silence et de performances à un PC portable.',
      costEstimate: '0 € à 18 € (bombe d’air sec + pâte thermique)',
      whenToDelegate:
        'Confiez l’appareil à un atelier informatique si la batterie est gonflée, si le ventilateur grince (roulement HS nécessitant remplacement sur modèle collé), ou si des vis sont bloquées/foirées.',
      recommendedProType: 'Atelier de réparation informatique local ou Repair Café',
    },
  },
  {
    id: 'preset-auto-batterie',
    title: 'Batterie 12V voiture faible ou cosses oxydées',
    category: 'auto-moto',
    summary:
      'Un clic rapide au démarrage, des phares faibles ou un démarreur paresseux proviennent très souvent d’une batterie 12V déchargée ou de cosses oxydées.',
    createdAt: '2026-12-02T09:30:00.000Z',
    safetyLevel: 'orange',
    safetyTitle: 'Attention — Polarité 12V, acide et véhicules hybrides/électriques',
    safetyAlert:
      'Ne touchez jamais simultanément la borne rouge (+) et la carrosserie métallique avec une clé. Retirez bagues et montre métallique. Sur véhicule hybride ou 100 % électrique, ne touchez JAMAIS aux câbles orange haute tension : limitez-vous strictement aux bornes 12V indiquées dans le manuel.',
    needsClarification: true,
    clarifyingQuestions: [
      {
        id: 'a1',
        question: 'Qu’entendez-vous quand vous tournez la clé ou appuyez sur Start ?',
        suggestions: ['Clic-clic rapide', 'Rien du tout, tableau de bord éteint', 'Démarreur lent puis arrêt'],
      },
      {
        id: 'a2',
        question: 'Quel âge a la batterie actuelle et le véhicule possède-t-il le Start & Stop ?',
        suggestions: ['Plus de 4 ans', 'Avec Start & Stop', 'Je ne sais pas'],
      },
    ],
    probableCauses: [
      {
        title: 'Batterie 12V déchargée (oubli de plafonnier, petits trajets, froid)',
        likelihood: 'Très probable',
        explanation:
          'Le froid réduit la capacité chimique de la batterie et les trajets courts ne suffisent pas à la recharger.',
      },
      {
        title: 'Cosses sulfatées (dépôt blanc/bleuté) ou desserrées',
        likelihood: 'Fréquente',
        explanation:
          'L’oxydation forme une barrière isolante qui empêche le fort courant de passer vers le démarreur.',
      },
      {
        title: 'Alternateur fatigué ou batterie en fin de vie (4–6 ans)',
        likelihood: 'Possible',
        explanation:
          'Si la tension moteur tournant reste sous 13,5 V, l’alternateur ne recharge plus correctement la batterie.',
      },
    ],
    toolsNeeded: [
      {
        name: 'Multimètre numérique (mode Voltmètre DC 20V)',
        level: 'base',
        purpose: 'Mesurer la tension réelle au repos et moteur tournant sans deviner.',
        alternativeIfMissing: 'Certains chargeurs intelligents affichent directement la tension en Volts.',
        doNotImproviseNote: 'Ne testez jamais une batterie en faisant une étincelle entre les bornes !',
      },
      {
        name: 'Clé plate ou à pipe de 10 mm + brosse métallique laiton',
        level: 'courant',
        purpose: 'Desserrer et nettoyer les cosses oxydées, puis resserrer fermement.',
        alternativeIfMissing: 'Du papier de verre fin et un peu de bicarbonate dilué pour nettoyer l’oxydation.',
        doNotImproviseNote: 'Respectez impérativement l’ordre : débrancher le MOINS (-) en premier, rebrancher le PLUS (+) en premier.',
      },
      {
        name: 'Gants de protection et lunettes',
        level: 'base',
        purpose: 'Protéger mains et yeux contre les poussières d’oxyde et micro-étincelles.',
        alternativeIfMissing: 'Gants de bricolage propres et secs.',
        doNotImproviseNote: 'Aucune flamme ni cigarette à proximité (dégagement d’hydrogène possible en charge).',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Mesurer la tension au repos (contact coupé)',
        instruction:
          'Réglez le multimètre sur DC 20V. Pointe rouge sur la borne (+), pointe noire sur la borne (-). Lisez la tension affichée.',
        vigilance: '12,6 V = chargée · 12,2 V = à recharger · sous 11,8 V = batterie très déchargée ou fatiguée.',
      },
      {
        stepNumber: 2,
        title: 'Inspecter et nettoyer les cosses si besoin',
        instruction:
          'Vérifiez si les bornes bougent à la main ou présentent une poudre blanche. Coupez le contact, retirez la clé du véhicule, débranchez le câble Négatif (-) en premier, puis le Positif (+). Nettoyez et rebranchez dans l’ordre inverse (+ d’abord, - ensuite).',
        vigilance: 'Certains véhicules récents demandent d’attendre 5 à 10 minutes après coupure du contact avant de débrancher la batterie.',
      },
      {
        stepNumber: 3,
        title: 'Vérifier la charge de l’alternateur (moteur démarré)',
        instruction:
          'Une fois démarrée (ou après recharge), mesurez à nouveau la tension aux bornes moteur tournant au ralenti.',
        vigilance: 'La tension doit monter entre 13,8 V et 14,5 V. Si elle reste à 12,3 V, faites contrôler l’alternateur par un garage.',
      },
    ],
    documentation: {
      title: 'Valeurs de référence — Batterie 12V & Circuit de charge',
      summary: 'Repères universels pour distinguer une simple batterie déchargée d’une panne d’alternateur.',
      checkpoints: [
        'Tension au repos (après 2 h d’arrêt) : 12,5 V à 12,7 V',
        'Tension pendant le démarrage : ne doit pas chuter sous 9,6 V',
        'Tension moteur tournant : 13,8 V à 14,6 V',
      ],
      precautions: [
        'Toujours débrancher la masse (-) en premier pour éviter tout court-circuit avec la clé.',
        'Sur véhicule Start & Stop, ne jamais remplacer une batterie AGM/EFB par une batterie standard.',
      ],
      nominalValues: [
        '12,6 V = 100 % de charge',
        '12,4 V = 75 % de charge',
        '12,2 V = 50 % (recharge recommandée)',
        '< 11,8 V = décharge profonde',
      ],
    },
    partReferences: {
      howToReadLabel:
        'Relevez les 4 informations gravées sur l’étiquette supérieure : Tension (12V), Capacité (ex. 60 Ah), Courant de démarrage à froid (ex. 540 A EN), et Technologie (Standard / EFB / AGM) ainsi que le côté du pôle positif.',
      examples: [
        {
          label: 'Code batterie type',
          code: '12V 60Ah 540A (EN) · L2',
          meaning: 'Bac format L2 (242×175×190 mm), 60 Ampères-heure, 540 A au démarrage à froid.',
        },
        {
          label: 'Start & Stop',
          code: 'EFB ou AGM obligatoire',
          meaning: 'Exigé par les calculateurs modernes de gestion d’énergie.',
        },
      ],
      compatibleStandards: ['Formats bacs européens L1, L2, L3, L4', 'Norme EN pour l’intensité de démarrage'],
      keyDimensions: ['Vérifier impérativement L × l × H en mm et la position de la borne (+) à droite ou à gauche.'],
    },
    videoTutorials: [
      {
        title: 'Tester sa batterie et son alternateur avec un multimètre',
        focus: 'Lecture à l’arrêt, au démarrage et moteur tournant',
        duration: '5 min',
        difficulty: 'Débutant',
        searchQuery: 'tester batterie voiture multimetre alternateur francais',
        keyTakeaway: '12,6 V au repos et ~14,2 V moteur tournant confirment un circuit sain.',
      },
      {
        title: 'Remplacer une batterie 12V en toute sécurité sans perdre la mémoire',
        focus: 'Ordre de débranchement (-) puis (+) et nettoyage des cosses',
        duration: '8 min',
        difficulty: 'Débutant',
        searchQuery: 'changer batterie voiture etapes securite francais',
        keyTakeaway: 'Déconnecter la cosse noire (-) en premier, la reconnecter en dernier.',
      },
    ],
    diyVsPro: {
      verdict: 'soi-meme',
      verdictLabel: 'Entretien accessible soi-même (sauf véhicule nécessitant codage valise)',
      repairVsReplace:
        'Une recharge ou un nettoyage de cosses ne coûte rien ; le remplacement DIY d’une batterie coûte entre 80 € et 160 € contre 150–260 € en atelier.',
      costEstimate: '0 € (nettoyage/charge) à 140 € (batterie neuve)',
      whenToDelegate:
        'Allez en garage si la batterie se décharge en une nuit (fuite de courant), si l’alternateur ne charge plus, si votre véhicule exige un enregistrement électronique BMS à la valise, ou sur système hybride/haute tension.',
      recommendedProType: 'Garagiste indépendant ou centre auto de proximité',
    },
  },
  {
    id: 'preset-moto-chaine',
    title: 'Chaîne moto détendue ou bruyante : contrôle, tension & graissage',
    category: 'auto-moto',
    summary:
      'Une chaîne trop lâche claque sur le bras oscillant, tandis qu’une chaîne trop tendue use prématurément le roulement de sortie de boîte.',
    createdAt: '2026-12-03T14:00:00.000Z',
    safetyLevel: 'orange',
    safetyTitle: 'Sécurité roulement & axe de roue arrière',
    safetyAlert:
      'Ne faites jamais tourner la roue moteur allumé avec une vitesse enclenchée pour nettoyer ou graisser la chaîne (risque grave pour les doigts). Après réglage, vérifiez le parfait alignement de la roue arrière et le serrage au couple de l’écrou d’axe.',
    needsClarification: false,
    clarifyingQuestions: [
      {
        id: 'm1',
        question: 'La chaîne présente-t-elle des « points durs » (maillons qui restent pliés) ou de la rouille ?',
        suggestions: ['Juste sèche / détendue', 'Points durs visibles', 'Dents de couronne pointues'],
      },
    ],
    probableCauses: [
      {
        title: 'Allongement progressif normal et manque de lubrification',
        likelihood: 'Très probable',
        explanation:
          'Tous les 500 à 1 000 km (ou après la pluie), la chaîne se sèche et nécessite nettoyage, contrôle du débattement et graissage.',
      },
      {
        title: 'Kit chaîne en fin de vie (dents en « aileron de requin »)',
        likelihood: 'Possible',
        explanation:
          'Si la tension varie fortement d’un endroit à l’autre de la roue, l’ensemble pignon/chaîne/couronne est usé.',
      },
    ],
    toolsNeeded: [
      {
        name: 'Réglet / mètre ruban + chiffon + brosse chaîne (poils nylon)',
        level: 'base',
        purpose: 'Mesurer la flèche en mm et nettoyer l’ancienne graisse sableuse.',
        alternativeIfMissing: 'Une vieille brosse à dents souple et un carton pour protéger le pneu.',
        doNotImproviseNote: 'N’utilisez pas de brosse métallique sur une chaîne à joints toriques (O-ring / X-ring).',
      },
      {
        name: 'Nettoyant chaîne compatible joints toriques + graisse chaîne moto',
        level: 'base',
        purpose: 'Dissoudre les saletés sans sécher les joints caoutchouc, puis lubrifier.',
        alternativeIfMissing: 'Pétrole désaromatisé sur chiffon pour le nettoyage (jamais d’essence ni de nettoyant frein agressif).',
        doNotImproviseNote: 'Évitez absolument les projections sur le pneu arrière et le disque de frein.',
      },
      {
        name: 'Clé dynamométrique + douille d’axe de roue arrière',
        level: 'courant',
        purpose: 'Desserrer l’axe pour régler les tendeurs et resserrer au couple constructeur exact.',
        alternativeIfMissing: 'Pour le simple nettoyage et graissage, aucun démontage n’est requis.',
        doNotImproviseNote: 'Ne roulez jamais avec un écrou d’axe arrière serré approximativement.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Nettoyer la chaîne moteur coupé',
        instruction:
          'Moto stable sur béquille centrale ou d’atelier, boîte au point mort. Pulvérisez le nettoyant sur le brin inférieur, brossez doucement en tournant la roue à la main en arrière, puis essuyez au chiffon.',
        vigilance: 'Placez un carton derrière la chaîne pour protéger le disque de frein et le pneu.',
      },
      {
        stepNumber: 2,
        title: 'Mesurer la flèche (tension)',
        instruction:
          'Suivez la consigne du manuel (béquille latérale ou centrale selon moto). Au milieu du brin inférieur, mesurez le débattement vertical entre le point bas et le point haut.',
        vigilance: 'La plage usuelle est souvent entre 25 et 35 mm. Vérifiez sur 3 positions de roue pour détecter un point dur.',
      },
      {
        stepNumber: 3,
        title: 'Régler symétriquement si hors tolérance',
        instruction:
          'Si besoin, desserrez l’axe arrière, ajustez les vis de tension des deux côtés du bras oscillant avec exactement le même nombre de repères, puis resserrez l’axe au couple prescrit.',
        vigilance: 'L’alignement gauche/droite doit être identique sous peine d’usure rapide et de tenue de route dégradée.',
      },
      {
        stepNumber: 4,
        title: 'Graisser par l’intérieur',
        instruction:
          'Appliquez un fin film de graisse sur la face intérieure du brin inférieur (côté pignons), laissez pénétrer 15 minutes avant de rouler.',
        vigilance: 'Inutile d’en mettre trop : l’excédent serait projeté sur la jante et le pneu.',
      },
    ],
    documentation: {
      title: 'Repères entretien transmission secondaire moto',
      summary: 'L’entretien régulier double la durée de vie d’un kit chaîne (souvent 20 000 à 35 000 km).',
      checkpoints: [
        'Flèche mesurée au milieu du brin inférieur : vérifier la valeur gravée sur le bras oscillant.',
        'Test de traction à l’arrière de la couronne : la chaîne ne doit pas découvrir plus d’une demi-dent.',
        'Contrôler l’état du patin de bras oscillant en caoutchouc.',
      ],
      precautions: [
        'Moteur strictement éteint pendant toute manipulation.',
        'Nettoyer immédiatement toute trace de graisse sur le disque de frein avec du nettoyant frein.',
      ],
      nominalValues: [
        'Flèche standard routière : 25–35 mm (40–50 mm sur certains trails)',
        'Fréquence graissage : tous les 500–800 km ou après pluie',
      ],
    },
    partReferences: {
      howToReadLabel:
        'Le pas de chaîne est gravé sur les maillons extérieurs (ex. 520, 525, 530) et le nombre de maillons/dents figure dans le manuel d’entretien.',
      examples: [
        {
          label: 'Chaîne X-Ring standard',
          code: '525 VX3 · 112 maillons',
          meaning: '525 = pas et largeur de chaîne ; X-Ring = joints étanches longue durée ; 112 = longueur exacte.',
        },
      ],
      compatibleStandards: ['Pas 428 (125cc), 520, 525, 530 (moyennes et grosses cylindrées)'],
      keyDimensions: ['Couple de serrage axe arrière : consulter l’étiquette ou le manuel atelier (souvent 70 à 110 N·m).'],
    },
    videoTutorials: [
      {
        title: 'Nettoyer, tendre et graisser sa chaîne moto proprement',
        focus: 'Mesure de la flèche, repères d’alignement et protection du frein',
        duration: '9 min',
        difficulty: 'Débutant',
        searchQuery: 'tendre nettoyer graisser chaine moto debutant francais',
        keyTakeaway: 'Mesurer la flèche en plusieurs points de rotation avant tout réglage.',
      },
    ],
    diyVsPro: {
      verdict: 'soi-meme',
      verdictLabel: 'Entretien courant à faire soi-même (nettoyage / graissage)',
      repairVsReplace:
        'Un kit chaîne complet coûte 120–220 € en pièces ; un entretien régulier à 15 € de bombe de graisse évite un remplacement prématuré.',
      costEstimate: '15 € à 25 € (nettoyant + graisse)',
      whenToDelegate:
        'Confiez le remplacement complet d’un kit chaîne riveté à un atelier moto si vous n’avez pas de dérive-chaîne / rive-chaîne ni de clé dynamométrique.',
      recommendedProType: 'Atelier moto / mécanicien deux-roues',
    },
  },
  {
    id: 'preset-pc-ram-ssd',
    title: 'Remplacer ou ajouter de la RAM / un SSD NVMe (PC fixe ou portable)',
    category: 'ordinateurs',
    summary:
      'Passer d’un disque mécanique à un SSD ou doubler la mémoire vive (RAM) est la mise à niveau la plus rentable pour redonner de la fluidité à un ordinateur.',
    createdAt: '2026-12-04T11:15:00.000Z',
    safetyLevel: 'vert',
    safetyTitle: 'Précaution simple — Débranchement secteur & anti-statique (ESD)',
    safetyAlert:
      'Éteignez l’ordinateur, débranchez le câble d’alimentation (et l’interrupteur de l’alimentation sur PC fixe, ou la batterie sur PC portable). Maintenez le bouton Power 5 secondes pour vider les condensateurs et touchez une partie métallique du boîtier avant de manipuler les barrettes.',
    needsClarification: true,
    clarifyingQuestions: [
      {
        id: 'pc1',
        question: 'S’agit-il d’un ordinateur fixe (tour) ou d’un PC portable ?',
        suggestions: ['PC Portable', 'PC Fixe (Tour)'],
      },
      {
        id: 'pc2',
        question: 'Souhaitez-vous accélérer un PC lent au démarrage (SSD) ou mieux gérer plusieurs logiciels ouverts (RAM) ?',
        suggestions: ['Plus fluide au démarrage (SSD)', 'Plus de mémoire (RAM)', 'Les deux'],
      },
    ],
    probableCauses: [
      {
        title: 'Mémoire vive (RAM) saturée à 8 Go ou moins',
        likelihood: 'Très probable',
        explanation:
          'Avec un navigateur moderne et plusieurs onglets, 8 Go saturent vite : le système écrit sur le disque et tout ralentit.',
      },
      {
        title: 'Disque dur mécanique (HDD) ou SSD presque plein (> 90 %)',
        likelihood: 'Fréquente',
        explanation:
          'Un ancien disque dur à plateau est 10 à 30 fois plus lent qu’un SSD NVMe moderne.',
      },
    ],
    toolsNeeded: [
      {
        name: 'Tournevis PH0 / PH1 aimanté',
        level: 'base',
        purpose: 'Ouvrir le panneau latéral / capot et fixer la petite vis du SSD M.2.',
        alternativeIfMissing: 'Un petit tournevis cruciforme standard pour PC fixe.',
        doNotImproviseNote: 'Ne perdez pas la minuscule vis M2×3 mm de maintien du SSD M.2.',
      },
      {
        name: 'Clé USB (≥ 8 Go) pour sauvegarde ou réinstallation système',
        level: 'courant',
        purpose: 'Cloner l’ancien disque ou installer proprement Windows/Linux sur le nouveau SSD.',
        alternativeIfMissing: 'Boîtier externe USB M.2/SATA (~15 €) pour cloner sans stress.',
        doNotImproviseNote: 'Sauvegardez toujours vos documents personnels avant d’ouvrir le PC.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Identifier le format exact avant d’acheter',
        instruction:
          'Vérifiez le type de RAM (SO-DIMM pour portable vs UDIMM pour fixe, DDR4 vs DDR5) et le format du SSD (M.2 2280 NVMe ou 2,5" SATA) via la notice du PC ou un utilitaire système.',
        vigilance: 'Certains ultrabooks ont une partie de la RAM soudée non remplaçable : vérifiez la fiche constructeur avant achat.',
      },
      {
        stepNumber: 2,
        title: 'Couper le courant et se décharger de l’électricité statique',
        instruction:
          'Débranchez secteur et batterie interne (portable). Touchez le châssis métallique (PC fixe) ou un objet métallique relié à la terre.',
        vigilance: 'Saisissez les barrettes et le SSD uniquement par les bords, jamais par les puces ou les connecteurs dorés.',
      },
      {
        stepNumber: 3,
        title: 'Installer la barrette RAM ou le SSD',
        instruction:
          'Pour la RAM : alignez l’encoche centrale, insérez à 30° (portable) puis rabattez jusqu’au clic des clips latéraux (ou appuyez droit sur PC fixe). Pour un SSD M.2 : insérez à 25°, abaissez et vissez sans forcer.',
        vigilance: 'Si l’encoche ne correspond pas, ne forcez jamais : vous avez probablement un format DDR différent.',
      },
    ],
    documentation: {
      title: 'Formats standards RAM & Stockage PC',
      summary: 'Guide de reconnaissance rapide pour éviter toute erreur de compatibilité.',
      checkpoints: [
        'Vérifier le nombre d’emplacements libres (1 ou 2 slots SO-DIMM, 2 ou 4 slots UDIMM).',
        'Contrôler la compatibilité NVMe PCIe vs SATA sur le port M.2.',
      ],
      precautions: [
        'Toujours débrancher la batterie sur PC portable avant de clipser une barrette.',
        'Ne jamais forcer l’insertion : les détrompeurs empêchent les mauvais branchements.',
      ],
      nominalValues: [
        'DDR4 : 2666 à 3200 MT/s (1.2 V)',
        'DDR5 : 4800 à 5600 MT/s (1.1 V)',
        'Format SSD M.2 standard : 2280 (22 mm × 80 mm)',
      ],
    },
    partReferences: {
      howToReadLabel:
        'Sur l’étiquette d’une barrette RAM : ex. « 8GB 1Rx8 PC4-3200AA-SA1 » signifie 8 Go DDR4-3200 au format SO-DIMM portable.',
      examples: [
        {
          label: 'RAM PC Portable DDR4',
          code: 'SO-DIMM DDR4 3200 MHz (PC4-25600)',
          meaning: 'Barrette courte (69,6 mm) pour ordinateur portable.',
        },
        {
          label: 'RAM PC Fixe DDR4/DDR5',
          code: 'UDIMM DDR4 / DDR5 (288 broches)',
          meaning: 'Barrette longue (133,35 mm) pour tour de bureau.',
        },
        {
          label: 'SSD interne moderne',
          code: 'M.2 2280 NVMe PCIe Gen3 / Gen4 (Key M)',
          meaning: 'Format barrette 22×80 mm avec une seule encoche côté droit.',
        },
      ],
      compatibleStandards: ['JEDEC DDR4 / DDR5', 'NVMe M.2 2280', 'SATA III 2.5 pouces (7 mm)'],
      keyDimensions: ['M.2 2280 = 22 mm de large × 80 mm de long (attention aux rares PC portables ultra-compacts en 2242 ou 2230).'],
    },
    videoTutorials: [
      {
        title: 'Ajouter de la RAM et un SSD M.2 dans un PC portable',
        focus: 'Repérer l’encoche, débrancher la batterie et fixer le SSD',
        duration: '8 min',
        difficulty: 'Débutant',
        searchQuery: 'installer ram et ssd nvme pc portable tutoriel francais',
        keyTakeaway: 'Aligner l’encoche et pousser fermement jusqu’au clic des deux loquets.',
      },
    ],
    diyVsPro: {
      verdict: 'soi-meme',
      verdictLabel: 'Très accessible soi-même (si composants non soudés)',
      repairVsReplace:
        'Pour 30 € à 75 €, passer à 16 Go de RAM et un SSD NVMe prolonge de 3 à 5 ans un ordinateur sain.',
      costEstimate: '25 € à 80 € selon la capacité choisie',
      whenToDelegate:
        'Si vous ne souhaitez pas cloner/réinstaller votre système ou si le portable nécessite un démontage complet du clavier/carte mère par l’avant.',
      recommendedProType: 'Atelier informatique ou bénévole Repair Café',
    },
  },
  {
    id: 'preset-electromenager-lavelinge',
    title: 'Lave-linge qui ne vidange plus ou reste bloqué cuve pleine',
    category: 'electromenager',
    summary:
      'Dans 80 % des cas, une pièce de monnaie, un bouton ou un amas de fibres bloque simplement le filtre de pompe accessible en bas de la façade.',
    createdAt: '2026-12-05T08:00:00.000Z',
    safetyLevel: 'orange',
    safetyTitle: 'Sécurité eau & électricité 230 V',
    safetyAlert:
      'Débranchez impérativement la prise secteur 230 V et fermez le robinet d’arrivée d’eau avant toute manipulation. Attention à l’eau chaude si un cycle venait de démarrer : vérifiez la température de la vitre avant de vidanger.',
    needsClarification: true,
    clarifyingQuestions: [
      {
        id: 'll1',
        question: 'Un code erreur (ex. E18, E20, F05, 5E) s’affiche-t-il sur l’écran ?',
        suggestions: ['Oui, un code s’affiche', 'Non, juste bloqué cuve pleine'],
      },
      {
        id: 'll2',
        question: 'Entendez-vous un ronronnement sourd au moment de la vidange ?',
        suggestions: ['Oui, ronronnement sans écoulement', 'Aucun bruit du tout'],
      },
    ],
    probableCauses: [
      {
        title: 'Filtre de vidange obstrué (pièce, lingette, épingle)',
        likelihood: 'Très probable',
        explanation:
          'Le piège à objets situé derrière la petite trappe en bas de la machine bloque la turbine de la pompe.',
      },
      {
        title: 'Tuyau d’évacuation coudé ou siphon mural bouché',
        likelihood: 'Fréquente',
        explanation:
          'Si la machine vient d’être déplacée ou si le siphon de l’évier est engorgé, l’eau refoule.',
      },
      {
        title: 'Pompe de vidange fatiguée ou durite cuve-pompe encombrée',
        likelihood: 'Possible',
        explanation:
          'Une chaussette passée entre le joint de hublot et la cuve peut bloquer la sortie.',
      },
    ],
    toolsNeeded: [
      {
        name: 'Serpillière + plat creux / plateau bas à rebord',
        level: 'base',
        purpose: 'Récupérer les quelques litres d’eau résiduelle sans inonder le sol.',
        alternativeIfMissing: 'Un sac poubelle découpé + serviettes éponges.',
        doNotImproviseNote: 'Ne dévissez pas le bouchon d’un coup sec : laissez couler doucement par le petit tuyau de secours ou en dévissant d’un demi-tour.',
      },
      {
        name: 'Lampe de poche + pince longue',
        level: 'base',
        purpose: 'Éclairer le logement de la pompe et retirer un corps étranger bloquant l’hélice.',
        alternativeIfMissing: 'La lampe du téléphone et des doigts propres une fois la machine débranchée.',
        doNotImproviseNote: 'Prise secteur impérativement débranchée avant d’approcher les doigts de l’hélice.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Couper courant et eau, préparer le sol',
        instruction:
          'Débranchez la prise murale, fermez le robinet, glissez une serpillière et un plat bas devant la petite trappe en bas à droite ou à gauche.',
        vigilance: 'Attendez que l’eau refroidisse si un lavage à 60/90 °C était en cours.',
      },
      {
        stepNumber: 2,
        title: 'Vidanger lentement puis nettoyer le filtre',
        instruction:
          'Utilisez le petit tuyau de vidange de secours si présent. Sinon, dévissez lentement le gros bouchon d’un demi-tour pour contrôler le débit, videz le plat au fur et à mesure, puis retirez et rincez le filtre.',
        vigilance: 'Profitez-en pour vérifier à la lampe que l’hélice au fond tourne librement par petits à-coups magnétiques.',
      },
      {
        stepNumber: 3,
        title: 'Remonter le joint propre et tester un essorage court',
        instruction:
          'Nettoyez le filetage et le joint du bouchon, revissez fermement jusqu’en butée sans forcer de travers, puis lancez un programme « Vidange / Essorage » avec 1 litre d’eau versé dans le tambour.',
        vigilance: 'Surveillez l’absence de goutte sous la trappe pendant les 2 premières minutes.',
      },
    ],
    documentation: {
      title: 'Plaque signalétique & Entretien vidange lave-linge',
      summary: 'Un nettoyage du filtre tous les 3 à 6 mois évite 80 % des pannes de vidange.',
      checkpoints: [
        'Rotation libre de l’hélice de pompe (résistance magnétique normale par quarts de tour).',
        'Siphon mural et crosse de vidange non enfoncés trop bas (< 60 cm du sol risque de siphonnage).',
      ],
      precautions: [
        'Ne jamais incliner un lave-linge sans bloquer le tambour ou vider l’eau restante.',
      ],
      nominalValues: [
        'Hauteur recommandée du tuyau d’évacuation : entre 65 cm et 90 cm du sol',
        'Résistance bobinage pompe vidange saine : environ 150 Ω à 250 Ω',
      ],
    },
    partReferences: {
      howToReadLabel:
        'Ouvrez le hublot : l’étiquette technique est collée sur l’encadrement de porte ou à l’arrière. Notez le code E-Nr (Bosch/Siemens), PNC (Electrolux) ou Code 12NC (Whirlpool).',
      examples: [
        {
          label: 'Pompe de vidange complète',
          code: '220-240V · 30W · Fixation 3 vis / baïonnette',
          meaning: 'Le modèle exact dépend du numéro de produit (PNC / E-Nr) pour correspondre au corps de filtre.',
        },
      ],
      compatibleStandards: ['Pompes magnétiques synchrones 30–34 W'],
      keyDimensions: ['Vérifier l’orientation des cosses électriques et le nombre d’ergots de verrouillage.'],
    },
    videoTutorials: [
      {
        title: 'Nettoyer le filtre de vidange et débloquer l’hélice d’un lave-linge',
        focus: 'Vidange maîtrisée sans inonder et contrôle de la turbine',
        duration: '6 min',
        difficulty: 'Débutant',
        searchQuery: 'nettoyer filtre vidange lave linge machine a laver francais',
        keyTakeaway: 'Toujours vérifier la petite hélice tout au fond du logement du filtre.',
      },
    ],
    diyVsPro: {
      verdict: 'soi-meme',
      verdictLabel: 'Très facile soi-même (nettoyage filtre) · Courant (pompe)',
      repairVsReplace:
        'Un nettoyage est gratuit ; même si la pompe doit être changée, la pièce coûte 20 € à 45 € et prolonge la machine de plusieurs années.',
      costEstimate: '0 € (nettoyage) à 45 € (pompe neuve)',
      whenToDelegate:
        'Faites appel à un dépanneur si de l’eau fuit par l’intérieur de la machine, si l’appareil fait disjoncter le compteur, ou si le module électronique est en cause.',
      recommendedProType: 'Dépanneur électroménager indépendant ou Repair Café',
    },
  },
  {
    id: 'preset-pc-bips-demarrage',
    title: 'PC qui ne démarre pas ou émet des bips au démarrage',
    category: 'ordinateurs',
    summary:
      'Des bips répétés (3 ou 5 bips) sans affichage signalent généralement un faux contact sur la mémoire vive (RAM), une alimentation en sécurité ou une pile CMOS déchargée.',
    createdAt: '2026-12-06T09:00:00.000Z',
    safetyLevel: 'orange',
    safetyTitle: 'Sécurité électrique & Protection anti-statique (ESD)',
    safetyAlert:
      'Débranchez impérativement le câble secteur (et retirez/débranchez la batterie sur PC portable). N’ouvrez JAMAIS le bloc d’alimentation métallique (PSU) d’un PC fixe : ses condensateurs conservent une tension dangereuse même débranchés. Si une batterie de PC portable est gonflée, confiez l’appareil à un atelier.',
    needsClarification: true,
    clarifyingQuestions: [
      {
        id: 'bip1',
        question: 'Combien de bips entendez-vous et sont-ils courts ou longs ?',
        suggestions: ['3 bips courts (souvent RAM)', '5 bips courts (processeur / pile CMOS)', 'Aucun bip, écran noir'],
      },
      {
        id: 'bip2',
        question: 'Les ventilateurs tournent-ils quand vous appuyez sur le bouton Power ?',
        suggestions: ['Oui, ventilateurs actifs mais écran noir', 'Non, rien ne bouge et aucun voyant'],
      },
    ],
    probableCauses: [
      {
        title: 'Barrette de mémoire vive (RAM) légèrement déboîtée ou contacts oxydés',
        likelihood: 'Très probable',
        explanation:
          '3 bips au démarrage indiquent très fréquemment (AMI / Dell / HP) que la carte mère ne détecte pas la RAM à cause d’un micro-déplacement ou de poussière dans le slot.',
      },
      {
        title: 'Charge résiduelle ou pile CMOS (CR2032) faible sur PC fixe',
        likelihood: 'Fréquente',
        explanation:
          'Une coupure de courant ou une pile bouton CR2032 usée (après 4–6 ans) peut bloquer l’initialisation du BIOS (souvent 5 bips).',
      },
      {
        title: 'Chargeur défaillant, bloc d’alimentation (PSU) en sécurité ou panne carte mère',
        likelihood: 'Possible',
        explanation:
          'Si le PC a subi une surtension ou un choc, l’alimentation ou le circuit d’étage d’alimentation coupe le démarrage par protection.',
      },
    ],
    toolsNeeded: [
      {
        name: 'Tournevis cruciforme PH1 / PH0',
        level: 'base',
        purpose: 'Ouvrir le panneau latéral (tour) ou la trappe inférieure (PC portable).',
        alternativeIfMissing: 'Certains boîtiers PC fixes ont des vis moletées dévissables à la main.',
        doNotImproviseNote: 'Ne forcez jamais sur le panneau si une vis reste en place.',
      },
      {
        name: 'Gomme blanche propre ou alcool isopropylique 99 %',
        level: 'courant',
        purpose: 'Nettoyer délicatement les contacts dorés d’une barrette RAM.',
        alternativeIfMissing: 'Retirer puis réinsérer 2 fois la barrette suffit souvent à rafraîchir le contact.',
        doNotImproviseNote: 'Ne soufflez pas avec la bouche et ne touchez jamais les puces noires sans toucher le châssis métallique avant.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Effectuer une purge électrique complète (Hard Reset)',
        instruction:
          'Débranchez le câble secteur, tous les périphériques USB et la batterie si amovible. Maintenez le bouton Power appuyé pendant 20 secondes, rebranchez uniquement le secteur puis tentez un démarrage.',
        vigilance: 'Cette étape sans ouverture résout déjà de nombreux blocages d’alimentation.',
      },
      {
        stepNumber: 2,
        title: 'Noter la séquence exacte des bips ou clignotements LED',
        instruction:
          'Comptez le nombre de bips courts/longs (ou les clignotements de la LED Caps Lock / Power) et relevez la marque du PC ou de la carte mère.',
        vigilance: 'Chez Dell/HP/AMI : 3 bips = erreur mémoire RAM · 5 bips = erreur horloge CMOS ou processeur.',
      },
      {
        stepNumber: 3,
        title: 'Débrancher, nettoyer et réinsérer la RAM (hors tension)',
        instruction:
          'Coupez tout courant, touchez le métal du châssis (ESD), ouvrez les loquets du ou des slots RAM, retirez la barrette par les bords, puis réinsérez-la fermement jusqu’au clic. S’il y a 2 barrettes, testez-les une par une.',
        vigilance: 'Si le PC redémarre avec une seule barrette et bippe avec l’autre, la seconde barrette est défectueuse.',
      },
      {
        stepNumber: 4,
        title: 'Tester un changement de pile CMOS (CR2032 sur PC fixe)',
        instruction:
          'Sur PC fixe uniquement, si vous observez 5 bips ou une perte de date/heure, repérez la pile ronde CR2032 sur la carte mère, remplacez-la par une pile neuve (3 V) puis rallumez.',
        vigilance: 'Vérifiez la polarité (+ vers le haut) avant de clipser la pile neuve.',
      },
    ],
    documentation: {
      title: 'Codes de bips BIOS courants & Précautions ESD',
      summary: 'Avant d’afficher l’image, la carte mère effectue un autotest (POST) et signale l’étape bloquante par des bips.',
      checkpoints: [
        '1 bip court : démarrage normal (POST réussi).',
        '3 bips courts (AMI / Dell / Apple) : mémoire vive RAM non reconnue ou mal enfichée.',
        '5 bips courts : erreur horloge temps réel (pile CMOS) ou processeur.',
        'Bips continus ou 1 long + 2 courts : carte graphique ou alimentation.',
      ],
      precautions: [
        'Toujours débrancher le secteur + batterie interne avant de retirer/remettre une barrette RAM.',
        'Ne jamais ouvrir un bloc d’alimentation (PSU).',
      ],
      nominalValues: [
        'Pile CMOS CR2032 neuve : 3,0 V à 3,3 V (à remplacer sous 2,7 V)',
        'Tension RAM DDR4 : 1,2 V · DDR5 : 1,1 V',
      ],
    },
    partReferences: {
      howToReadLabel:
        'Si une barrette RAM est défaillante, relevez le code sur son autocollant (ex. 8GB DDR4-3200 SO-DIMM ou UDIMM) ainsi que le modèle exact de la carte mère ou du PC.',
      examples: [
        {
          label: 'Pile BIOS carte mère',
          code: 'CR2032 Lithium 3V',
          meaning: 'Pile bouton standard de 20 mm × 3,2 mm présente sur la majorité des PC fixes.',
        },
        {
          label: 'Mémoire vive de remplacement',
          code: 'DDR4 / DDR5 · UDIMM (fixe) ou SO-DIMM (portable)',
          meaning: 'À choisir strictement dans le même standard DDR que la carte mère.',
        },
      ],
      compatibleStandards: ['Pile bouton CR2032', 'RAM JEDEC DDR3 / DDR4 / DDR5'],
      keyDimensions: ['Ne pas confondre SO-DIMM (69,6 mm, PC portable) et UDIMM (133,3 mm, PC fixe).'],
    },
    videoTutorials: [
      {
        title: 'PC qui ne démarre pas et bippe : tester la RAM et faire un Clear CMOS',
        focus: 'Tester les barrettes une par une et remplacer la pile CR2032',
        duration: '8 min',
        difficulty: 'Débutant',
        searchQuery: 'pc ne demarre pas bip 3 fois 5 fois tester ram clear cmos francais',
        keyTakeaway: 'Tester une seule barrette RAM à la fois permet d’isoler immédiatement une barrette ou un slot défectueux.',
      },
    ],
    diyVsPro: {
      verdict: 'soi-meme',
      verdictLabel: 'Contrôle RAM / purge / pile CMOS accessible soi-même · Atelier si carte mère',
      repairVsReplace:
        'Réenficher une barrette RAM est gratuit ; changer une pile CR2032 coûte 3 € et une barrette RAM 20–40 €.',
      costEstimate: '0 € (réenfichage) à 35 € (pile ou RAM)',
      whenToDelegate:
        'Confiez l’ordinateur à un atelier informatique si le PC reste totalement muet sans aucun bip malgré un autre chargeur/câble, si vous voyez une trace de brûlure ou un condensateur gonflé, ou si les 5 bips persistent après changement de pile CMOS.',
      recommendedProType: 'Atelier de réparation informatique',
    },
  },
];

export const INITIAL_KIT_TOOLS: KitTool[] = [
  { id: 't1', name: 'Tournevis cruciforme PH1 / PH2 et plat', category: 'Essentiels maison', owned: true },
  { id: 't2', name: 'Jeu de clés Allen (BTR) métriques', category: 'Essentiels maison', owned: true },
  { id: 't3', name: 'Mètre ruban & niveau à bulle', category: 'Essentiels maison', owned: true },
  { id: 't4', name: 'Multimètre numérique (Tension / Continuité)', category: 'Essentiels maison', owned: false },
  { id: 't5', name: 'Pince multiprise & pince coupante', category: 'Essentiels maison', owned: true },
  { id: 't6', name: 'Lampe frontale ou baladeuse LED', category: 'Essentiels maison', owned: true },
  { id: 't7', name: 'Kit tournevis de précision (PH0, PH00, Torx T5/T6)', category: 'Informatique & Précision', owned: true },
  { id: 't8', name: 'Médiators / spatule plastique anti-rayure', category: 'Informatique & Précision', owned: false },
  { id: 't9', name: 'Bombe d’air sec & pinceau souple ESD', category: 'Informatique & Précision', owned: false },
  { id: 't10', name: 'Alcool isopropylique 99 % & pâte thermique', category: 'Informatique & Précision', owned: false },
  { id: 't11', name: 'Clés plates / douilles 8 à 19 mm (dont 10 mm batterie)', category: 'Auto & Moto', owned: true },
  { id: 't12', name: 'Brosse chaîne moto & nettoyant compatible O-Ring', category: 'Auto & Moto', owned: false },
  { id: 't13', name: 'Manomètre pression pneus', category: 'Auto & Moto', owned: true },
  { id: 't14', name: 'Clé dynamométrique', category: 'Auto & Moto', owned: false },
  { id: 't15', name: 'Aiguilles, fil résistant & dé à coudre', category: 'Couture & Textile', owned: true },
  { id: 't16', name: 'Colle néoprène souple spéciale chaussures', category: 'Couture & Textile', owned: false },
];

export const INITIAL_TRACKED_ASSETS: TrackedAsset[] = [
  {
    id: 'asset-pc-1',
    name: 'PC Portable Bureau & Voyages',
    category: 'ordinateurs',
    brandModel: 'Lenovo ThinkPad T14 Gen 2',
    referenceCode: 'RAM SO-DIMM DDR4-3200 · SSD M.2 2280 NVMe 512 Go',
    notes: '16 Go RAM (8 soudés + 1 slot libre utilisé). Batterie interne vérifiée plate.',
    entries: [
      {
        id: 'e-pc-1',
        date: '2026-09-18',
        title: 'Dépoussiérage ventilateur & changement pâte thermique',
        action: 'Ouverture capot (vis PH0), nettoyage grille cuivre à l’air sec, pose pâte Arctic MX-4.',
        partReferencesUsed: 'Pâte thermique non conductrice 8.5 W/m·K',
        cost: '9 €',
        status: 'Résolu',
      },
    ],
  },
  {
    id: 'asset-auto-1',
    name: 'Citadine familiale',
    category: 'auto-moto',
    brandModel: 'Peugeot 208 1.2 PureTech',
    referenceCode: 'Batterie 12V 60Ah 640A EFB (L2) · Ampoules H7 55W',
    notes: 'Pression pneus : 2,3 bar AV / 2,1 bar AR. Huile 0W30 norme PSA B71 2312.',
    entries: [
      {
        id: 'e-auto-1',
        date: '2026-10-12',
        title: 'Remplacement ampoule feu de croisement droit',
        action: 'Changement par l’arrière du bloc optique sans toucher le verre de l’ampoule neuve.',
        partReferencesUsed: 'Osram H7 12V 55W PX26d',
        cost: '14 €',
        status: 'Résolu',
      },
      {
        id: 'e-auto-2',
        date: '2026-11-24',
        title: 'Contrôle tension batterie 12V avant hiver',
        action: 'Mesure multimètre : 12,55 V à l’arrêt, 14,3 V moteur tournant. Nettoyage borne (-).',
        partReferencesUsed: 'Aucune pièce remplacée',
        cost: '0 €',
        status: 'Résolu',
      },
    ],
  },
  {
    id: 'asset-moto-1',
    name: 'Roadster week-end',
    category: 'auto-moto',
    brandModel: 'Yamaha MT-07',
    referenceCode: 'Kit chaîne pas 525 (112 maillons) · Flèche 51–56 mm selon manuel',
    notes: 'Vérifier la tension tous les 1 000 km et graisser après sortie humide.',
    entries: [
      {
        id: 'e-moto-1',
        date: '2026-11-05',
        title: 'Nettoyage & graissage kit chaîne',
        action: 'Nettoyant compatible X-Ring + brosse nylon + graisse blanche sèche.',
        partReferencesUsed: 'Graisse chaîne X-Ring',
        cost: '16 €',
        status: 'Résolu',
      },
    ],
  },
];
