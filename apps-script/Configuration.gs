/* =====================================================================
   Configuration.gs  -  Questions et tarifs du formulaire partenaire
   ---------------------------------------------------------------------
   À ajouter comme NOUVEAU fichier dans le projet Apps Script, à côté
   de Code.gs (Fichiers > + > Script > nommer « Configuration »).
   Ce fichier ne modifie rien de l'existant : il ajoute
     - les feuilles « Configuration », « Paramètres » et « Aide » ;
     - le menu « AAMB Formulaire » dans le Google Sheet ;
     - la lecture rapide (avec cache) de la configuration par le site.
   ===================================================================== */

var CFG_SHEET = 'Configuration';
var CFG_PARAMS_SHEET = 'Paramètres';
var CFG_HELP_SHEET = 'Aide';
var CFG_CACHE_KEY = 'config_formulaire_v1';
var CFG_NB_PROPOSITIONS = 25;

var CFG_TYPES = [
  'A - Nouvelle étape (page)', 'B - Titre de bloc', 'C - Texte d\'information', 'D - Sous-titre',
  '1 - Champ libre', '2 - Texte long', '3 - Email', '4 - Téléphone', '5 - Nombre',
  '6 - Menu déroulant', '7 - Choix unique (boutons)', '8 - Cases à cocher',
  '9 - Montant libre (€)', '10 - Quantité payante', '11 - Liste de personnes'
];
var CFG_HEADERS = ['Question / Titre', 'Type de réponse', 'Obligatoire', 'Prix unitaire (€)', 'Quantité max',
  'Texte d\'aide (sous la question)', 'Visible seulement si la question…', '…a pour réponse',
  'Libellé court (récap et bon de commande)', 'Sur le bon de commande', 'Identifiant (ne pas modifier)'];
var CFG_COL = { q: 1, type: 2, req: 3, price: 4, max: 5, info: 6, condId: 7, condVal: 8, short: 9, bc: 10, id: 11, opt: 12 };

var CFG_PARAMS = [
  ['titre', 'Titre affiché en haut du formulaire'],
  ['sousTitre', 'Sous-titre du formulaire'],
  ['nomEvenement', 'Nom de l\'événement (bon de commande)'],
  ['lieuDates', 'Lieu et dates (bon de commande)'],
  ['association', 'Nom de l\'association (pied du bon de commande)'],
  ['emailContact', 'Email de contact affiché'],
  ['repasInclusMercredi', 'Repas inclus par emplacement - mercredi midi'],
  ['repasInclusJeudi', 'Repas inclus par emplacement - jeudi midi'],
  ['galaInclus', 'Soirées de gala incluses par emplacement'],
  ['prixDocsSansStand', 'Documents publicitaires : prix SANS emplacement (€)'],
  ['texteCachet', 'Texte de la case cachet (bon de commande)']
];

/* Questions actuelles du formulaire (copie de config-defaut.js) :
   utilisées UNE SEULE FOIS pour remplir la feuille « Configuration ». */
var CFG_DEFAUT = {
 "version": "defaut-v1",
 "params": {
  "titre": "AAMB - JTB 2026 - Besançon",
  "sousTitre": "Formulaire d'Inscription Partenaire/Exposant",
  "nomEvenement": "AAMB - Journées Techniques Biomédicales 2026",
  "lieuDates": "Besançon - 17, 18 et 19 novembre 2026",
  "association": "AAMB - Association des Agents de Maintenance Biomédicale",
  "emailContact": "jtb.partenaire@aamb.asso.fr",
  "repasInclusMercredi": 2,
  "repasInclusJeudi": 2,
  "galaInclus": 1,
  "prixDocsSansStand": 500,
  "texteCachet": "Cachet de l'entreprise (à apposer et signer)"
 },
 "rows": [
  {
   "type": "A",
   "q": "📋 Informations Générales"
  },
  {
   "type": "B",
   "q": "Identité de la Société"
  },
  {
   "type": "1",
   "id": "companyName",
   "q": "Nom de la société",
   "req": true,
   "short": "Société",
   "bc": true
  },
  {
   "type": "8",
   "id": "quality",
   "q": "Qualité",
   "req": true,
   "options": [
    {
     "label": "Autre"
    },
    {
     "label": "Distributeur"
    },
    {
     "label": "Fabricant/Constructeur"
    },
    {
     "label": "Maintenance & Contrôle"
    },
    {
     "label": "Service"
    }
   ]
  },
  {
   "type": "8",
   "id": "sector",
   "q": "Secteurs d'activités",
   "req": true,
   "short": "Secteurs d'activités",
   "options": [
    {
     "label": "Accessoires/Câbles/Consommables/Etiquetage"
    },
    {
     "label": "Appareils de mesures"
    },
    {
     "label": "Batterie"
    },
    {
     "label": "Bras/Table opératoire/Scialytique"
    },
    {
     "label": "Désinfection/Stérilisation"
    },
    {
     "label": "Endoscopie"
    },
    {
     "label": "Exploration fonctionnelle"
    },
    {
     "label": "Humanitaire"
    },
    {
     "label": "Imagerie Médicale"
    },
    {
     "label": "Instrumentation de chirurgie"
    },
    {
     "label": "Laboratoire"
    },
    {
     "label": "Maintenances"
    },
    {
     "label": "Métrologie"
    },
    {
     "label": "Monitorage"
    },
    {
     "label": "Odontologie"
    },
    {
     "label": "Optique/lampes"
    },
    {
     "label": "Perfusion"
    },
    {
     "label": "Réchauffement patient"
    },
    {
     "label": "Ventilation"
    },
    {
     "label": "Autres"
    }
   ]
  },
  {
   "type": "B",
   "q": "Responsable Décisionnel"
  },
  {
   "type": "1",
   "id": "decisionMakerName",
   "q": "NOM et Prénom",
   "req": true,
   "short": "Responsable",
   "bc": true
  },
  {
   "type": "4",
   "id": "decisionMakerPhone",
   "q": "Téléphone",
   "req": true,
   "short": "Tél. responsable"
  },
  {
   "type": "3",
   "id": "decisionMakerEmail",
   "q": "Adresse email",
   "req": true,
   "short": "Email responsable"
  },
  {
   "type": "B",
   "q": "Facturation"
  },
  {
   "type": "2",
   "id": "billingAddress",
   "q": "Adresse postale de facturation",
   "req": true,
   "short": "Adresse de facturation",
   "bc": true
  },
  {
   "type": "B",
   "q": "Référent facturation"
  },
  {
   "type": "1",
   "id": "billingContactName",
   "q": "NOM et Prénom",
   "req": true,
   "short": "Référent facturation",
   "bc": true
  },
  {
   "type": "4",
   "id": "billingContactPhone",
   "q": "Téléphone",
   "req": true,
   "short": "Tél. référent"
  },
  {
   "type": "3",
   "id": "billingContactEmail",
   "q": "Adresse email",
   "req": true,
   "short": "Email référent"
  },
  {
   "type": "B",
   "q": "Personnes représentant votre société durant les journées"
  },
  {
   "type": "11",
   "id": "rep",
   "q": "Représentants",
   "max": 10,
   "short": "Représentants"
  },
  {
   "type": "A",
   "q": "📍 Emplacements et Logistique"
  },
  {
   "type": "B",
   "q": "Emplacements"
  },
  {
   "type": "C",
   "q": "1 emplacement 3x2 m incluant 2 repas mercredi midi et 2 repas jeudi midi ainsi qu'1 soirée de gala.\n2 emplacements 6x2 m incluant 4 repas mercredi midi et 4 repas jeudi midi ainsi que 2 soirées de gala."
  },
  {
   "type": "6",
   "id": "boothSpaces",
   "q": "Nombre d'emplacements contigus",
   "req": true,
   "short": "Emplacements",
   "bc": true,
   "options": [
    {
     "label": "0",
     "price": 0
    },
    {
     "label": "1 emplacement 3x2m",
     "price": 1800
    },
    {
     "label": "2 emplacements 3x2m soit 6x2m",
     "price": 3600
    }
   ]
  },
  {
   "type": "B",
   "q": "Logistique, arrivée/enregistrement, montage/démontage"
  },
  {
   "type": "7",
   "id": "delivery",
   "q": "Envisagez-vous d'effectuer une livraison de matériel en amont du congrès ?",
   "req": true,
   "short": "Livraison en amont",
   "options": [
    {
     "label": "Oui"
    },
    {
     "label": "Non"
    }
   ]
  },
  {
   "type": "6",
   "id": "setupTime",
   "q": "A quelle heure envisagez-vous d'effectuer le montage du stand ?",
   "req": true,
   "short": "Montage du stand",
   "options": [
    {
     "label": "Non concerné"
    },
    {
     "label": "Le mardi 17 novembre 2026 à partir de 15h00"
    },
    {
     "label": "Le mercredi 18 novembre 2026, devant être terminé pour 10h00"
    }
   ]
  },
  {
   "type": "5",
   "id": "badges",
   "q": "Combien de badges ?",
   "req": true,
   "max": 20,
   "short": "Badges"
  },
  {
   "type": "A",
   "q": "💰 Participations Financières"
  },
  {
   "type": "B",
   "q": "Cocktail de Bienvenue"
  },
  {
   "type": "7",
   "id": "cocktailParticipation",
   "q": "Souhaitez-vous être associé au financement du cocktail de bienvenue ?",
   "req": true,
   "short": "Participation cocktail",
   "options": [
    {
     "label": "Oui"
    },
    {
     "label": "Non"
    }
   ]
  },
  {
   "type": "9",
   "id": "cocktailAmount",
   "q": "Quel montant ?",
   "req": true,
   "short": "Cocktail de bienvenue",
   "bc": true,
   "condId": "cocktailParticipation",
   "condVal": "Oui"
  },
  {
   "type": "B",
   "q": "Pauses"
  },
  {
   "type": "7",
   "id": "pauseParticipation",
   "q": "Souhaitez-vous être associé au financement d'une pause ?",
   "req": true,
   "short": "Participation pause",
   "options": [
    {
     "label": "Oui"
    },
    {
     "label": "Non"
    }
   ]
  },
  {
   "type": "9",
   "id": "pauseAmount",
   "q": "Quel montant ?",
   "req": true,
   "short": "Pause",
   "bc": true,
   "condId": "pauseParticipation",
   "condVal": "Oui"
  },
  {
   "type": "B",
   "q": "Soirée Terroir du Mercredi 18 novembre 2026"
  },
  {
   "type": "7",
   "id": "terroirParticipation",
   "q": "Souhaitez-vous être associé au financement de la soirée terroir ?",
   "req": true,
   "short": "Participation soirée terroir",
   "options": [
    {
     "label": "Oui"
    },
    {
     "label": "Non"
    }
   ]
  },
  {
   "type": "9",
   "id": "terroirAmount",
   "q": "Quel montant ?",
   "req": true,
   "short": "Soirée Terroir (financement)",
   "bc": true,
   "condId": "terroirParticipation",
   "condVal": "Oui"
  },
  {
   "type": "B",
   "q": "Soirée de Gala du Jeudi 19 novembre 2026"
  },
  {
   "type": "7",
   "id": "galaParticipation",
   "q": "Souhaitez-vous être associé au financement de la soirée de gala ?",
   "req": true,
   "short": "Participation soirée de gala",
   "options": [
    {
     "label": "Oui"
    },
    {
     "label": "Non"
    }
   ]
  },
  {
   "type": "9",
   "id": "galaAmount",
   "q": "Quel montant ?",
   "req": true,
   "short": "Soirée de Gala (financement)",
   "bc": true,
   "condId": "galaParticipation",
   "condVal": "Oui"
  },
  {
   "type": "B",
   "q": "Frais Étudiants"
  },
  {
   "type": "7",
   "id": "studentFeesParticipation",
   "q": "Souhaitez-vous contribuer au financement des frais étudiants ?",
   "req": true,
   "short": "Participation frais étudiants",
   "options": [
    {
     "label": "Oui"
    },
    {
     "label": "Non"
    }
   ]
  },
  {
   "type": "9",
   "id": "studentFeesAmount",
   "q": "Quel montant ?",
   "req": true,
   "short": "Frais étudiants",
   "bc": true,
   "condId": "studentFeesParticipation",
   "condVal": "Oui"
  },
  {
   "type": "B",
   "q": "Lot pour la Soirée de Gala"
  },
  {
   "type": "7",
   "id": "providePrize",
   "q": "Souhaitez-vous fournir un lot récompensant les stagiaires les plus assidus ?",
   "req": true,
   "short": "Fourniture d'un lot",
   "options": [
    {
     "label": "Oui"
    },
    {
     "label": "Non"
    }
   ]
  },
  {
   "type": "9",
   "id": "prizeValue",
   "q": "Valeur approximative du lot fourni",
   "short": "Lot fourni (valeur)",
   "bc": true,
   "condId": "providePrize",
   "condVal": "Oui"
  },
  {
   "type": "7",
   "id": "prizeParticipation",
   "q": "Souhaitez-vous une participation financière à un lot ?",
   "req": true,
   "short": "Participation à un lot",
   "options": [
    {
     "label": "Oui"
    },
    {
     "label": "Non"
    }
   ]
  },
  {
   "type": "9",
   "id": "prizeParticipationAmount",
   "q": "Quel montant ?",
   "req": true,
   "short": "Participation financière lot",
   "bc": true,
   "condId": "prizeParticipation",
   "condVal": "Oui"
  },
  {
   "type": "A",
   "q": "🍽️ Repas de midi et Soirées Dînatoires"
  },
  {
   "type": "B",
   "q": "Repas de Midi"
  },
  {
   "type": "5",
   "id": "wedIncludedMeals",
   "q": "Repas inclus utilisés - mercredi midi",
   "short": "Repas inclus mercredi midi"
  },
  {
   "type": "5",
   "id": "thuIncludedMeals",
   "q": "Repas inclus utilisés - jeudi midi",
   "short": "Repas inclus jeudi midi"
  },
  {
   "type": "10",
   "id": "lunchWednesday",
   "q": "Repas supplémentaires payants - mercredi midi",
   "price": 36,
   "max": 10,
   "short": "Repas suppl. mercredi midi",
   "bc": true
  },
  {
   "type": "10",
   "id": "lunchThursday",
   "q": "Repas supplémentaires payants - jeudi midi",
   "price": 36,
   "max": 10,
   "short": "Repas suppl. jeudi midi",
   "bc": true
  },
  {
   "type": "B",
   "q": "Soirée du Terroir du mercredi 18 novembre 2026"
  },
  {
   "type": "10",
   "id": "terroirDinner",
   "q": "Nombre de repas souhaité pour la soirée terroir",
   "price": 33,
   "max": 10,
   "short": "Repas soirée Terroir",
   "bc": true
  },
  {
   "type": "B",
   "q": "Soirée de Gala du jeudi 19 novembre 2026"
  },
  {
   "type": "5",
   "id": "galaFreeEntries",
   "q": "Nombre d'entrées gratuites utilisées",
   "short": "Entrées gala incluses",
   "bc": true
  },
  {
   "type": "10",
   "id": "galaExtraEntries",
   "q": "Nombre d'entrées supplémentaires",
   "price": 65,
   "max": 10,
   "short": "Entrées gala suppl.",
   "bc": true
  },
  {
   "type": "B",
   "q": "Régimes Spécifiques"
  },
  {
   "type": "C",
   "q": "Indiquez le nombre de repas spécifiques pour chaque repas/soirée."
  },
  {
   "type": "C",
   "q": "Mercredi 18 novembre 2026 - midi",
   "style": "titre"
  },
  {
   "type": "5",
   "id": "wedNoPork",
   "q": "Sans porc",
   "short": "Sans porc - MER midi",
   "bc": true
  },
  {
   "type": "5",
   "id": "wedNoMeat",
   "q": "Sans viande",
   "short": "Sans viande - MER midi",
   "bc": true
  },
  {
   "type": "5",
   "id": "wedNoGluten",
   "q": "Sans gluten",
   "short": "Sans gluten - MER midi",
   "bc": true
  },
  {
   "type": "C",
   "q": "Jeudi 19 novembre 2026 - midi",
   "style": "titre"
  },
  {
   "type": "5",
   "id": "thuNoPork",
   "q": "Sans porc",
   "short": "Sans porc - JEU midi",
   "bc": true
  },
  {
   "type": "5",
   "id": "thuNoMeat",
   "q": "Sans viande",
   "short": "Sans viande - JEU midi",
   "bc": true
  },
  {
   "type": "5",
   "id": "thuNoGluten",
   "q": "Sans gluten",
   "short": "Sans gluten - JEU midi",
   "bc": true
  },
  {
   "type": "C",
   "q": "Soirée Terroir - mercredi 18 novembre 2026",
   "style": "titre"
  },
  {
   "type": "5",
   "id": "terroirNoPork",
   "q": "Sans porc",
   "short": "Sans porc - soirée terroir",
   "bc": true
  },
  {
   "type": "5",
   "id": "terroirNoMeat",
   "q": "Sans viande",
   "short": "Sans viande - soirée terroir",
   "bc": true
  },
  {
   "type": "5",
   "id": "terroirNoGluten",
   "q": "Sans gluten",
   "short": "Sans gluten - soirée terroir",
   "bc": true
  },
  {
   "type": "C",
   "q": "Soirée de Gala - jeudi 19 novembre 2026",
   "style": "titre"
  },
  {
   "type": "5",
   "id": "galaNoPork",
   "q": "Sans porc",
   "short": "Sans porc - soirée de gala",
   "bc": true
  },
  {
   "type": "5",
   "id": "galaNoMeat",
   "q": "Sans viande",
   "short": "Sans viande - soirée de gala",
   "bc": true
  },
  {
   "type": "5",
   "id": "galaNoGluten",
   "q": "Sans gluten",
   "short": "Sans gluten - soirée de gala",
   "bc": true
  },
  {
   "type": "A",
   "q": "📄 Documents, Fournitures et Services"
  },
  {
   "type": "B",
   "q": "Documents Publicitaires"
  },
  {
   "type": "7",
   "id": "adDocuments",
   "q": "Êtes-vous intéressé par l'insertion de documents publicitaires dans les sacoches ?",
   "req": true,
   "short": "Documents publicitaires",
   "bc": true,
   "options": [
    {
     "label": "Oui",
     "price": 250
    },
    {
     "label": "Non",
     "price": 0
    }
   ]
  },
  {
   "type": "B",
   "q": "Fournitures"
  },
  {
   "type": "7",
   "id": "provideBags",
   "q": "Pouvez-vous nous fournir 200 sacoches ?",
   "req": true,
   "short": "Fourniture 200 sacoches",
   "bc": true,
   "options": [
    {
     "label": "Oui"
    },
    {
     "label": "Non"
    }
   ]
  },
  {
   "type": "7",
   "id": "provideNotepads",
   "q": "Pouvez-vous nous fournir 200 blocs-notes ?",
   "req": true,
   "short": "Fourniture 200 blocs-notes",
   "bc": true,
   "options": [
    {
     "label": "Oui"
    },
    {
     "label": "Non"
    }
   ]
  },
  {
   "type": "7",
   "id": "providePens",
   "q": "Pouvez-vous nous fournir 200 stylos ?",
   "req": true,
   "short": "Fourniture 200 stylos",
   "bc": true,
   "options": [
    {
     "label": "Oui"
    },
    {
     "label": "Non"
    }
   ]
  },
  {
   "type": "B",
   "q": "Contrôle des Connaissances"
  },
  {
   "type": "7",
   "id": "knowledgeQuestions",
   "q": "Pouvez-vous nous fournir 5 questions et réponses servant à la réalisation de questionnaires de contrôle de connaissances ?",
   "req": true,
   "short": "5 questions QCM",
   "options": [
    {
     "label": "Oui"
    },
    {
     "label": "Non"
    }
   ]
  },
  {
   "type": "7",
   "id": "standGame",
   "q": "Réaliserez-vous un jeu sur votre stand ?",
   "req": true,
   "short": "Jeu sur le stand",
   "options": [
    {
     "label": "Oui"
    },
    {
     "label": "Non"
    }
   ]
  },
  {
   "type": "6",
   "id": "prizeDistribution",
   "q": "La remise du lot se fera-t-elle à la pause du jeudi après-midi ou lors de la soirée de gala ?",
   "short": "Remise du lot",
   "condId": "standGame",
   "condVal": "Oui",
   "options": [
    {
     "label": "Pause du jeudi après-midi"
    },
    {
     "label": "Soirée de gala"
    }
   ]
  },
  {
   "type": "B",
   "q": "Atelier"
  },
  {
   "type": "7",
   "id": "workshopInterest",
   "q": "Seriez-vous intéressé pour animer un atelier durant les journées ? (15 personnes max)",
   "req": true,
   "short": "Animation atelier",
   "options": [
    {
     "label": "Oui"
    },
    {
     "label": "Non"
    }
   ]
  },
  {
   "type": "1",
   "id": "workshopTheme",
   "q": "Thème abordé",
   "short": "Thème de l'atelier",
   "condId": "workshopInterest",
   "condVal": "Oui"
  }
 ]
};

/* ---------------------------------------------------------------------
   Lecture par le site : appelée par doGet(e) quand e.parameter.action == 'config'
   --------------------------------------------------------------------- */
function cfg_reponseConfig() {
  var json = cfg_lireConfigurationJSON_();
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function cfg_lireConfigurationJSON_() {
  var cache = CacheService.getScriptCache();
  var cached = cache.get(CFG_CACHE_KEY);
  if (cached) return cached;
  var cfg;
  try { cfg = cfg_lireConfiguration_(); }
  catch (err) { return JSON.stringify({ error: 'Configuration illisible : ' + err.message }); }
  var json = JSON.stringify(cfg);
  if (json.length < 95000) cache.put(CFG_CACHE_KEY, json, 600); // 10 min ; vidé à chaque modification
  return json;
}

function cfg_lireConfiguration_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(CFG_SHEET);
  if (!sh || sh.getLastRow() < 2) return { error: 'Feuille Configuration vide', rows: [] };
  var lastCol = CFG_COL.opt - 1 + CFG_NB_PROPOSITIONS * 2;
  var data = sh.getRange(2, 1, sh.getLastRow() - 1, lastCol).getValues();
  var rows = [], usedIds = {}, newIds = [];
  data.forEach(function (r, i) {
    var q = String(r[CFG_COL.q - 1]).trim();
    var typeLabel = String(r[CFG_COL.type - 1]).trim();
    if (!q && !typeLabel) return;
    var code = typeLabel.split(' - ')[0].trim().toUpperCase();
    var row = { q: q, type: code === 'D' ? 'C' : code };
    if (code === 'D') row.style = 'titre';
    if (/^(1[01]?|[2-9])$/.test(code)) {
      var id = String(r[CFG_COL.id - 1]).trim();
      if (!id) { id = cfg_slug_(q); newIds.push({ line: i + 2, id: id }); }
      var base = id, n = 2; while (usedIds[id]) id = base + n++;
      if (id !== base) newIds.push({ line: i + 2, id: id });
      usedIds[id] = true;
      row.id = id;
      row.req = /^oui$/i.test(String(r[CFG_COL.req - 1]).trim());
      row.price = cfg_nombre_(r[CFG_COL.price - 1]);
      var mx = r[CFG_COL.max - 1]; if (mx !== '' && mx !== null) row.max = Math.round(cfg_nombre_(mx));
      row.info = String(r[CFG_COL.info - 1] || '').trim();
      row.condId = String(r[CFG_COL.condId - 1] || '').trim();
      row.condVal = String(r[CFG_COL.condVal - 1] || '').trim();
      row.short = String(r[CFG_COL.short - 1] || '').trim();
      row.bc = /^oui$/i.test(String(r[CFG_COL.bc - 1]).trim());
      row.options = [];
      for (var k = 0; k < CFG_NB_PROPOSITIONS; k++) {
        var lab = r[CFG_COL.opt - 1 + 2 * k], pr = r[CFG_COL.opt + 2 * k];
        if (lab !== '' && lab !== null) row.options.push({ label: cfg_texteOption_(lab), price: cfg_nombre_(pr) });
      }
    }
    rows.push(row);
  });
  // Identifiants manquants : écrits une fois dans la feuille pour rester stables
  if (newIds.length) {
    newIds.forEach(function (x) { sh.getRange(x.line, CFG_COL.id).setValue(x.id); });
  }
  var params = {};
  var sp = ss.getSheetByName(CFG_PARAMS_SHEET);
  if (sp && sp.getLastRow() > 1) {
    sp.getRange(2, 1, sp.getLastRow() - 1, 3).getValues().forEach(function (p) {
      var key = String(p[2]).trim(); if (!key) return;
      params[key] = typeof p[1] === 'number' ? p[1] : String(p[1]);
    });
  }
  var cfg = { params: params, rows: rows };
  cfg.version = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(cfg))).slice(0, 12);
  return cfg;
}

function cfg_nombre_(v) {
  if (typeof v === 'number') return v;
  var s = String(v === null || v === undefined ? '' : v).replace(/[\s €]/g, '').replace(',', '.');
  var n = parseFloat(s); return isFinite(n) ? n : 0;
}
function cfg_texteOption_(v) {
  // une date ou un nombre saisi dans une proposition reste lisible
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'dd/MM/yyyy');
  return String(v).trim();
}
function cfg_slug_(s) {
  var t = String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, ' ').trim().split(' ').slice(0, 5);
  return t.map(function (w, i) { return i ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase(); }).join('') || 'question';
}

/* ---------------------------------------------------------------------
   Menu dans le Google Sheet
   --------------------------------------------------------------------- */
function cfg_ajouterMenu() {
  SpreadsheetApp.getUi().createMenu('AAMB Formulaire')
    .addItem('✅ Vérifier la configuration', 'cfg_verifier')
    .addItem('🔄 Publier les modifications maintenant', 'cfg_viderCache')
    .addSeparator()
    .addItem('⚙️ Initialiser la configuration (1re fois uniquement)', 'cfg_initialiser')
    .addToUi();
}

function cfg_viderCache() {
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  SpreadsheetApp.getActiveSpreadsheet().toast('Les modifications sont en ligne : le formulaire les affichera au prochain chargement.', 'AAMB Formulaire', 5);
}

/* Déclencheur installé par cfg_initialiser : toute modification des
   feuilles Configuration / Paramètres est publiée immédiatement. */
function cfg_surModification(e) {
  try {
    var name = e && e.range ? e.range.getSheet().getName() : '';
    if (name === CFG_SHEET || name === CFG_PARAMS_SHEET) CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  } catch (err) { /* ignore */ }
}

function cfg_verifier() {
  var ui = SpreadsheetApp.getUi();
  var cfg; try { cfg = cfg_lireConfiguration_(); } catch (err) { ui.alert('Erreur de lecture : ' + err.message); return; }
  var pb = [], ids = {};
  if (!cfg.rows.length) pb.push('La feuille Configuration est vide : utilisez « Initialiser la configuration ».');
  cfg.rows.forEach(function (r) { if (r.id) ids[r.id] = r; });
  if (cfg.rows.length && cfg.rows[0].type !== 'A') pb.push('La première ligne devrait être de type « A - Nouvelle étape (page) ».');
  cfg.rows.forEach(function (r, i) {
    var where = 'Ligne ' + (i + 2) + ' (« ' + (r.q || '').slice(0, 40) + ' ») : ';
    if (!/^([ABC]|1[01]?|[2-9])$/.test(r.type)) pb.push(where + 'type de réponse inconnu.');
    if (!r.q && r.type !== 'C') pb.push(where + 'la question est vide.');
    if (/^[678]$/.test(r.type) && (!r.options || !r.options.length)) pb.push(where + 'aucune proposition de réponse (colonnes L et suivantes).');
    if (r.type === '10' && !r.price) pb.push(where + 'quantité payante sans prix unitaire (colonne D).');
    if (r.condId && !ids[r.condId]) pb.push(where + 'la condition renvoie à un identifiant inexistant : ' + r.condId);
    if (r.condId && ids[r.condId] && ids[r.condId].options && ids[r.condId].options.length &&
      !ids[r.condId].options.some(function (o) { return o.label.toLowerCase() === String(r.condVal).toLowerCase(); }))
      pb.push(where + 'la réponse attendue « ' + r.condVal + ' » ne fait pas partie des propositions de ' + r.condId + '.');
  });
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  ui.alert(pb.length ? 'Points à corriger :\n\n• ' + pb.join('\n• ') : '✅ Configuration correcte. Elle est en ligne.');
}

/* ---------------------------------------------------------------------
   Initialisation (à lancer une seule fois, depuis le menu)
   --------------------------------------------------------------------- */
function cfg_initialiser() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ui = SpreadsheetApp.getUi();
  var sh = ss.getSheetByName(CFG_SHEET);
  if (sh && sh.getLastRow() > 1) {
    var rep = ui.alert('La feuille « Configuration » contient déjà des questions.',
      'Voulez-vous la REMPLACER par les questions d\'origine du formulaire ? (une copie de l\'actuelle sera conservée)', ui.ButtonSet.YES_NO);
    if (rep !== ui.Button.YES) return;
    sh.copyTo(ss).setName(CFG_SHEET + ' (copie ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd-MM-yyyy HH:mm') + ')');
    sh.clear(); sh.clearConditionalFormatRules(); sh.getDataRange().clearDataValidations();
  }
  if (!sh) sh = ss.insertSheet(CFG_SHEET, 0);

  var nbCols = CFG_COL.opt - 1 + CFG_NB_PROPOSITIONS * 2;
  if (sh.getMaxColumns() < nbCols) sh.insertColumnsAfter(sh.getMaxColumns(), nbCols - sh.getMaxColumns());
  var headers = CFG_HEADERS.slice();
  for (var k = 1; k <= CFG_NB_PROPOSITIONS; k++) headers.push('Proposition ' + k, 'Prix ' + k + ' (€)');
  sh.getRange(1, 1, 1, nbCols).setValues([headers]);

  var typeLabel = {}; CFG_TYPES.forEach(function (t) { typeLabel[t.split(' - ')[0]] = t; });
  var values = CFG_DEFAUT.rows.map(function (r) {
    var line = new Array(nbCols).fill('');
    var code = r.type === 'C' && r.style === 'titre' ? 'D' : r.type;
    line[CFG_COL.q - 1] = r.q;
    line[CFG_COL.type - 1] = typeLabel[code] || code;
    if (r.id) {
      line[CFG_COL.req - 1] = r.req ? 'Oui' : 'Non';
      line[CFG_COL.price - 1] = r.price || '';
      line[CFG_COL.max - 1] = r.max || '';
      line[CFG_COL.info - 1] = r.info || '';
      line[CFG_COL.condId - 1] = r.condId || '';
      line[CFG_COL.condVal - 1] = r.condVal || '';
      line[CFG_COL.short - 1] = r.short || '';
      line[CFG_COL.bc - 1] = r.bc ? 'Oui' : 'Non';
      line[CFG_COL.id - 1] = r.id;
      (r.options || []).forEach(function (o, i) {
        line[CFG_COL.opt - 1 + 2 * i] = o.label;
        line[CFG_COL.opt + 2 * i] = o.price ? o.price : '';
      });
    }
    return line;
  });
  // Les propositions « 0 », « 1 »… restent du texte
  sh.getRange(2, CFG_COL.opt, 500, nbCols - CFG_COL.opt + 1).setNumberFormat('@');
  for (var c = 0; c < CFG_NB_PROPOSITIONS; c++) sh.getRange(2, CFG_COL.opt + 1 + 2 * c, 500, 1).setNumberFormat('#,##0.00 €');
  sh.getRange(2, 1, values.length, nbCols).setValues(values);
  cfg_miseEnForme_(sh, nbCols);
  cfg_creerParametres_(ss);
  cfg_creerAide_(ss);

  // Publication automatique à chaque modification
  var existe = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'cfg_surModification'; });
  if (!existe) ScriptApp.newTrigger('cfg_surModification').forSpreadsheet(ss).onEdit().create();
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  ss.setActiveSheet(sh);
  ui.alert('✅ Configuration créée à partir des questions actuelles du formulaire.\n\nToute modification dans les feuilles « Configuration » et « Paramètres » sera prise en compte par le formulaire en ligne. La feuille « Aide » explique chaque colonne.');
}

function cfg_miseEnForme_(sh, nbCols) {
  var maxRows = Math.max(sh.getMaxRows(), 300);
  if (sh.getMaxRows() < maxRows) sh.insertRowsAfter(sh.getMaxRows(), maxRows - sh.getMaxRows());
  sh.setFrozenRows(1); sh.setFrozenColumns(2);
  sh.getRange(1, 1, 1, nbCols).setBackground('#0a4c6a').setFontColor('#ffffff').setFontWeight('bold').setWrap(true).setVerticalAlignment('middle');
  sh.getRange(1, CFG_COL.opt, 1, nbCols - CFG_COL.opt + 1).setBackground('#2e5b70');
  sh.getRange(1, CFG_COL.id).setBackground('#7f8c8d');
  sh.setRowHeight(1, 46);
  sh.setColumnWidth(1, 380); sh.setColumnWidth(2, 190); sh.setColumnWidths(3, 3, 95);
  sh.setColumnWidth(6, 220); sh.setColumnWidth(7, 170); sh.setColumnWidth(8, 110); sh.setColumnWidth(9, 200);
  sh.setColumnWidth(10, 105); sh.setColumnWidth(11, 170);
  for (var k = 0; k < CFG_NB_PROPOSITIONS; k++) { sh.setColumnWidth(CFG_COL.opt + 2 * k, 210); sh.setColumnWidth(CFG_COL.opt + 1 + 2 * k, 85); }
  var body = sh.getRange(2, 1, maxRows - 1, nbCols);
  body.setVerticalAlignment('middle').setWrap(true);
  sh.getRange(2, CFG_COL.price, maxRows - 1, 1).setNumberFormat('#,##0.00 €');
  sh.getRange(2, CFG_COL.max, maxRows - 1, 1).setNumberFormat('0');
  sh.getRange(2, CFG_COL.id, maxRows - 1, 1).setFontColor('#7f8c8d').setFontFamily('Consolas');

  var v = SpreadsheetApp.newDataValidation();
  sh.getRange(2, CFG_COL.type, maxRows - 1, 1).setDataValidation(v.requireValueInList(CFG_TYPES, true).setAllowInvalid(false).build());
  var ouiNon = SpreadsheetApp.newDataValidation().requireValueInList(['Oui', 'Non'], true).build();
  sh.getRange(2, CFG_COL.req, maxRows - 1, 1).setDataValidation(ouiNon);
  sh.getRange(2, CFG_COL.bc, maxRows - 1, 1).setDataValidation(ouiNon);
  var nombre = SpreadsheetApp.newDataValidation().requireNumberGreaterThanOrEqualTo(0).setAllowInvalid(false).setHelpText('Indiquez un nombre (ex. 36 ou 36,50)').build();
  sh.getRange(2, CFG_COL.price, maxRows - 1, 1).setDataValidation(nombre);
  sh.getRange(2, CFG_COL.max, maxRows - 1, 1).setDataValidation(nombre);
  for (var c = 0; c < CFG_NB_PROPOSITIONS; c++) sh.getRange(2, CFG_COL.opt + 1 + 2 * c, maxRows - 1, 1).setDataValidation(nombre);
  var idRange = sh.getRange(2, CFG_COL.id, maxRows - 1, 1);
  sh.getRange(2, CFG_COL.condId, maxRows - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInRange(idRange, true).setAllowInvalid(true).build());

  cfg_appliquerCouleurs(sh);

  var notes = {
    1: 'Le texte de la question tel qu\'il s\'affiche. Pour les lignes A, B, C, D : le titre ou le texte.',
    2: 'Choisissez dans la liste. Changer le type change l\'affichage dans le formulaire.',
    4: 'Pour « 10 - Quantité payante » : prix d\'une unité. Saisir un nombre (36 ou 36,50).',
    5: 'Nombre maximum proposé (menus 0, 1, 2…). Vide = saisie libre.',
    7: 'Facultatif. Identifiant de la question qui conditionne l\'affichage (ex. cocktailParticipation).',
    8: 'Réponse qui fait apparaître la question (ex. Oui).',
    9: 'Texte utilisé dans le récapitulatif et le bon de commande. Vide = la question complète.',
    10: 'Oui = la ligne apparaît sur le bon de commande PDF (si elle a une réponse).',
    11: 'Rempli automatiquement. NE PAS MODIFIER : il relie la question à sa colonne dans la feuille des réponses.'
  };
  Object.keys(notes).forEach(function (c) { sh.getRange(1, +c).setNote(notes[c]); });
  sh.getRange(1, CFG_COL.opt).setNote('Une proposition par colonne. Le prix associé (colonne suivante) est ajouté au total si cette réponse est choisie. Laisser vide si gratuit.');
  try {
    var prot = sh.getRange(2, CFG_COL.id, maxRows - 1, 1).protect().setDescription('Identifiants techniques');
    prot.setWarningOnly(true);
  } catch (err) { /* ignore */ }
}

/* Couleurs des lignes selon le type (étape, bloc, information).
   Le séparateur des formules dépend de la langue du Google Sheet. */
function cfg_appliquerCouleurs(sh) {
  sh = sh || SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG_SHEET);
  var loc = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetLocale() || 'en';
  var sep = /^(en|ja|zh|ko|he|th|hi|ms|fil)/.test(loc) ? ',' : ';';
  var range = sh.getRange(2, 1, Math.max(sh.getMaxRows() - 1, 1), sh.getMaxColumns());
  var rule = function (formula, bg, fc, bold) {
    var b = SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(formula.replace(/,/g, sep)).setBackground(bg).setRanges([range]);
    if (fc) b.setFontColor(fc);
    if (bold) b.setBold(true);
    return b.build();
  };
  sh.setConditionalFormatRules([
    rule('=LEFT($B2,2)="A "', '#0a4c6a', '#ffffff', true),
    rule('=LEFT($B2,2)="B "', '#d6e6ee', '#0a4c6a', true),
    rule('=OR(LEFT($B2,2)="C ",LEFT($B2,2)="D ")', '#fff8e1', '#6d5200', false)
  ]);
}

function cfg_creerParametres_(ss) {
  var sp = ss.getSheetByName(CFG_PARAMS_SHEET);
  if (!sp) sp = ss.insertSheet(CFG_PARAMS_SHEET, 1);
  var existants = {};
  if (sp.getLastRow() > 1) sp.getRange(2, 1, sp.getLastRow() - 1, 3).getValues().forEach(function (r) { if (r[2]) existants[r[2]] = r[1]; });
  sp.clear();
  sp.getRange(1, 1, 1, 3).setValues([['Paramètre', 'Valeur', 'Clé (ne pas modifier)']])
    .setBackground('#0a4c6a').setFontColor('#ffffff').setFontWeight('bold');
  var rows = CFG_PARAMS.map(function (p) { return [p[1], existants[p[0]] !== undefined ? existants[p[0]] : CFG_DEFAUT.params[p[0]], p[0]]; });
  sp.getRange(2, 1, rows.length, 3).setValues(rows);
  sp.setColumnWidth(1, 380); sp.setColumnWidth(2, 420); sp.setColumnWidth(3, 170);
  sp.getRange(2, 3, rows.length, 1).setFontColor('#7f8c8d').setFontFamily('Consolas');
  sp.getRange(2, 2, rows.length, 1).setWrap(true);
  sp.setFrozenRows(1);
}

function cfg_creerAide_(ss) {
  var sa = ss.getSheetByName(CFG_HELP_SHEET);
  if (!sa) sa = ss.insertSheet(CFG_HELP_SHEET, 2);
  sa.clear();
  var t = [
    ['MODE D\'EMPLOI - Modifier le formulaire sans toucher au code', ''],
    ['', ''],
    ['Principe', 'Chaque ligne de la feuille « Configuration » est un élément du formulaire, dans l\'ordre d\'affichage. Pour déplacer une question : couper la ligne entière et l\'insérer ailleurs. Les modifications sont en ligne immédiatement (au plus tard 10 minutes ; menu AAMB Formulaire > Publier pour forcer).'],
    ['Après chaque modification', 'Menu AAMB Formulaire > Vérifier la configuration : signale les oublis (proposition manquante, prix absent…).'],
    ['', ''],
    ['TYPES DE LIGNES', ''],
    ['A - Nouvelle étape (page)', 'Commence une nouvelle page du formulaire. Le texte devient le titre de la page et de l\'étape.'],
    ['B - Titre de bloc', 'Commence un encadré dans la page, avec ce titre.'],
    ['C - Texte d\'information', 'Affiche un encadré jaune d\'information (pas de réponse).'],
    ['D - Sous-titre', 'Affiche un petit titre en gras (pas de réponse).'],
    ['1 - Champ libre', 'Texte court (nom, ville…).'],
    ['2 - Texte long', 'Texte sur plusieurs lignes (adresse…).'],
    ['3 - Email / 4 - Téléphone', 'Comme un champ libre, avec contrôle du format pour l\'email.'],
    ['5 - Nombre', 'Un nombre non facturé. Si « Quantité max » est rempli : menu 0, 1, 2… jusqu\'au maximum.'],
    ['6 - Menu déroulant', 'Liste de choix (une seule réponse). Propositions en colonnes L, N, P… ; prix éventuel juste à droite de chaque proposition.'],
    ['7 - Choix unique (boutons)', 'Comme le menu déroulant, mais avec des boutons (idéal pour Oui / Non).'],
    ['8 - Cases à cocher', 'Plusieurs réponses possibles. Chaque case cochée ajoute son prix éventuel.'],
    ['9 - Montant libre (€)', 'La personne saisit un montant, ajouté au total (participations financières).'],
    ['10 - Quantité payante', 'Menu 0 à « Quantité max » ; montant = quantité × « Prix unitaire ».'],
    ['11 - Liste de personnes', 'Bloc « NOM / Téléphone / Email » répétable. « Quantité max » = nombre de personnes maximum.'],
    ['', ''],
    ['COLONNES', ''],
    ['Obligatoire', 'Oui = impossible de passer à l\'étape suivante sans répondre.'],
    ['Prix', 'Toujours un nombre (36 ou 36,50), sans écrire « € ». Le format euro s\'affiche tout seul. Les prix servent au total affiché, au récapitulatif et aux bons de commande.'],
    ['Visible seulement si…', 'Permet d\'afficher une question seulement selon une réponse précédente. Ex. : « Quel montant ? » visible si cocktailParticipation a pour réponse Oui.'],
    ['Libellé court', 'Texte court utilisé dans le récapitulatif et le bon de commande.'],
    ['Sur le bon de commande', 'Oui = la ligne figure sur le PDF quand elle a une réponse. Les lignes de la 1re étape marquées Oui forment l\'encadré client.'],
    ['Identifiant', 'Créé automatiquement pour une nouvelle question. Ne jamais le modifier : il relie la question à sa colonne dans la feuille des réponses.'],
    ['', ''],
    ['RÈGLES PARTICULIÈRES', '(gérées par le code, à ne pas renommer)'],
    ['boothSpaces', 'Nombre d\'emplacements = premier nombre écrit dans la proposition choisie (« 2 emplacements… » = 2). Il détermine les repas et soirées inclus (feuille Paramètres).'],
    ['wedIncludedMeals / thuIncludedMeals / galaFreeEntries', 'Maximum = nombre d\'emplacements × valeur de la feuille Paramètres.'],
    ['adDocuments', 'Sans emplacement, le prix de la réponse payante est remplacé par « Documents publicitaires : prix SANS emplacement » (Paramètres).'],
    ['', ''],
    ['Attention', 'Supprimer une question ne supprime pas sa colonne dans la feuille des réponses (les anciennes réponses sont conservées). Une nouvelle question crée automatiquement sa colonne au premier envoi.']
  ];
  sa.getRange(1, 1, t.length, 2).setValues(t).setWrap(true).setVerticalAlignment('top');
  sa.setColumnWidth(1, 300); sa.setColumnWidth(2, 720);
  sa.getRange(1, 1).setFontSize(14).setFontWeight('bold').setFontColor('#0a4c6a');
  [6, 22, 30].forEach(function (r) { sa.getRange(r, 1, 1, 2).setBackground('#0a4c6a').setFontColor('#ffffff').setFontWeight('bold'); });
  sa.getRange(3, 1, t.length - 2, 1).setFontWeight('bold');
}
