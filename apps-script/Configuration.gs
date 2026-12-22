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
  'A - Nouvelle étape (page)', 'B - Titre de bloc', 'C - Texte d\'information', 'D - Sous-titre', 'E - Colonne (côte à côte)', 'F - Paragraphe (texte à lire)',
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
  ['adresseLieu', 'Adresse du lieu (affichée en haut du formulaire)'],
  ['association', 'Nom de l\'association (pied du bon de commande)'],
  ['emailContact', 'Email de contact affiché'],
  ['emailCopie', 'Email(s) en copie des inscriptions (plusieurs : séparer par des virgules)'],
  ['repasInclusMercredi', 'Repas inclus par emplacement - mercredi midi'],
  ['repasInclusJeudi', 'Repas inclus par emplacement - jeudi midi'],
  ['galaInclus', 'Soirées de gala incluses par emplacement'],
  ['prixDocsSansStand', 'Documents publicitaires : prix SANS emplacement (€)'],
  ['orgsHumanitaires', 'Organisations humanitaires au tarif préférentiel (séparer par des points-virgules)'],
  ['prixStandHumanitaire', 'Tarif préférentiel humanitaire : prix du 1er emplacement (€)'],
  ['remiseAnticipee', 'Remise pour inscription anticipée (€) - 0 = pas de remise'],
  ['dateLimiteRemise', 'Remise accordée pour une inscription AVANT le (date)'],
  ['libelleRemise', 'Libellé de la remise (récap et bon de commande)'],
  ['mentionPaiement', 'Mention de paiement (bon de commande et email)'],
  ['texteCachet', 'Texte de la case cachet (bon de commande)'],
  ['piecesJointes', 'Documents joints à l\'email (fichiers PDF déposés sur GitHub, séparés par des virgules)'],
  ['imageLieu', 'Photo du lieu en haut du formulaire et de l\'email (fichier image déposé sur GitHub, vide = pas de photo)']
];

/* Questions actuelles du formulaire (copie de config-defaut.js) :
   utilisées UNE SEULE FOIS pour remplir la feuille « Configuration ». */
var CFG_DEFAUT = {
 "version": "defaut-2027",
 "params": {
  "titre": "AAMB - JTB 2027 - Toulouse",
  "sousTitre": "Formulaire d'Inscription Partenaire/Exposant",
  "nomEvenement": "AAMB - 45èmes Journées Techniques Biomédicales",
  "lieuDates": "Toulouse (Labège) - Diagora - 17 et 18 novembre 2027",
  "adresseLieu": "Diagora, Parc des Expositions et des Congrès - 150 rue Pierre-Gilles de Gennes - 31670 Labège",
  "association": "AAMB - Association des Agents de Maintenance Biomédicale",
  "emailContact": "jtb.partenaire@aamb.asso.fr",
  "emailCopie": "jtb.partenaire@aamb.asso.fr",
  "repasInclusMercredi": 2,
  "repasInclusJeudi": 2,
  "galaInclus": 1,
  "prixDocsSansStand": 500,
  "orgsHumanitaires": "La Chaîne de l'Espoir ; Humatem ; Horizons Sahel",
  "prixStandHumanitaire": 300,
  "remiseAnticipee": 200,
  "dateLimiteRemise": "2027-05-01",
  "libelleRemise": "Remise inscription avant le 1er mai 2027",
  "mentionPaiement": "Pour l'ENREGISTREMENT DÉFINITIF de votre inscription, merci d'effectuer un premier versement de 500,00 € TTC dans les 15 jours suivant l'inscription (virement à privilégier).",
  "texteCachet": "Cachet de l'entreprise (à apposer et signer)",
  "piecesJointes": "etiquette_insertions_sacoches_lots.pdf, etiquette_stand.pdf, RIB_AAMB_CM.pdf",
  "imageLieu": "diagora-web.jpg"
 },
 "rows": [
  {
   "type": "A",
   "q": "ℹ️ Informations et contacts"
  },
  {
   "type": "B",
   "q": "45èmes Journées Techniques Biomédicales AAMB"
  },
  {
   "type": "F",
   "q": "**17 ET 18 NOVEMBRE 2027 - TOULOUSE**\nDiagora, Parc des Expositions et des Congrès\n150 rue Pierre-Gilles de Gennes - 31670 LABÈGE\n\nContact sur place : Sandrine SOCKEEL - 05 61 39 93 39 / 06 82 05 36 22\nSite : https://diagora-congres.com/\n\nParking : 1 000 places en libre accès."
  },
  {
   "type": "B",
   "q": "Gestion des dossiers d'inscription partenaires"
  },
  {
   "type": "F",
   "q": "Email : jtb.partenaire@aamb.asso.fr\n\n- Thierry POINSIGNON : +33 (0)6 89 21 85 55\n- Sédric BLIN : +33 (0)6 68 81 04 75"
  },
  {
   "type": "B",
   "q": "Organisation du congrès - équipe locale"
  },
  {
   "type": "F",
   "q": "Alain VALADE, Aliénor PIRAT, Sandrine AUDINOS LOUBIÈRES, Sylvie AUDINOS\nEmail : jtbtls27@gmail.com"
  },
  {
   "type": "B",
   "q": "Renseignements financiers, règlements et facturation"
  },
  {
   "type": "F",
   "q": "Merci de privilégier le règlement par virement bancaire (coordonnées bancaires communiquées avec la facture).\n\nAdresse pour l'envoi des règlements par chèque :\nChristian BENDELE - 211 rue d'Altorf - 67120 DACHSTEIN\nTél. 06 08 96 42 81 - christian.bendele@aamb.asso.fr / cbendele.aamb@aliceadsl.fr"
  },
  {
   "type": "A",
   "q": "📋 Informations Générales"
  },
  {
   "type": "B",
   "q": "Identité de la Société",
   "info": "**ACTIVITÉ** (saisie obligatoire) : quels sont les domaines d'activité de votre société ? Fabricant/Constructeur - Distributeur - Maintenance - Contrôle - Service - Autres. Si autres, merci de préciser.\n\n**SECTEUR** (saisie obligatoire) : quels sont les secteurs médicaux de votre activité ? Si autres, merci de préciser."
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
   "short": "Qualité",
   "options": [
    {
     "label": "Fabricant/Constructeur"
    },
    {
     "label": "Distributeur"
    },
    {
     "label": "Maintenance"
    },
    {
     "label": "Contrôle"
    },
    {
     "label": "Service"
    },
    {
     "label": "Autres"
    }
   ]
  },
  {
   "type": "1",
   "id": "qualityOther",
   "q": "Si autres, merci de préciser",
   "req": true,
   "short": "Qualité (autres)",
   "condId": "quality",
   "condVal": "Autres"
  },
  {
   "type": "8",
   "id": "sector",
   "q": "Secteurs d'activités",
   "req": true,
   "short": "Secteurs d'activités",
   "options": [
    {
     "label": "Endoscopie"
    },
    {
     "label": "Perfusion"
    },
    {
     "label": "Ventilation"
    },
    {
     "label": "Réchauffement patient"
    },
    {
     "label": "Imagerie Médicale"
    },
    {
     "label": "Désinfection/Stérilisation"
    },
    {
     "label": "Exploration Fonctionnelle"
    },
    {
     "label": "Laboratoire"
    },
    {
     "label": "Métrologie"
    },
    {
     "label": "Batterie"
    },
    {
     "label": "Odontologie"
    },
    {
     "label": "Optiques/Lampes"
    },
    {
     "label": "Accessoires/Câbles/Consommables/Étiquetage"
    },
    {
     "label": "Monitorage"
    },
    {
     "label": "Instrumentation de chirurgie"
    },
    {
     "label": "Appareils de mesures"
    },
    {
     "label": "Humanitaire"
    },
    {
     "label": "Maintenance"
    },
    {
     "label": "Bras/Table opératoire/Scialytique"
    },
    {
     "label": "Tous secteurs"
    },
    {
     "label": "Autres"
    }
   ]
  },
  {
   "type": "1",
   "id": "sectorOther",
   "q": "Si autres, merci de préciser",
   "req": true,
   "short": "Secteurs (autres)",
   "condId": "sector",
   "condVal": "Autres"
  },
  {
   "type": "B",
   "q": "Responsable Décisionnel"
  },
  {
   "type": "1",
   "id": "decisionMakerName",
   "q": "NOM Prénom",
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
   "q": "Contact référent pour les journées",
   "info": "Personne à contacter pour l'organisation pratique des journées (arrivée, installation du stand, logistique). Elle peut être la même que le responsable décisionnel.\n\nC'est à l'adresse email de ce contact que seront envoyés l'email de confirmation et les bons de commande. C'est également avec cette personne que nous échangerons pour toute la suite de votre inscription."
  },
  {
   "type": "C",
   "q": "📧 IMPORTANT : l'email de confirmation et les bons de commande seront envoyés à l'adresse email de ce contact. C'est également avec cette personne que nous échangerons."
  },
  {
   "type": "1",
   "id": "dayContactName",
   "q": "NOM Prénom",
   "req": true,
   "short": "Contact journées",
   "bc": true
  },
  {
   "type": "4",
   "id": "dayContactPhone",
   "q": "Téléphone",
   "req": true,
   "short": "Tél. contact journées"
  },
  {
   "type": "3",
   "id": "dayContactEmail",
   "q": "Adresse email",
   "req": true,
   "short": "Email contact journées"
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
   "q": "NOM Prénom",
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
   "q": "Adresse email (comptabilité)",
   "req": true,
   "short": "Email comptabilité",
   "bc": true
  },
  {
   "type": "B",
   "q": "Représentants de votre société présents durant les journées"
  },
  {
   "type": "11",
   "id": "rep",
   "q": "Représentants",
   "max": 30,
   "short": "Représentants"
  },
  {
   "type": "A",
   "q": "📍 Emplacements et Logistique"
  },
  {
   "type": "B",
   "q": "Emplacements",
   "info": "Coût de l'emplacement standard de 3 m de façade x 2 m de profondeur (6 m²) : 1 900 €.\n\nToute inscription reçue avant le 1er mai 2027 bénéficiera d'une remise de 200 € sur la totalité de l'inscription.\n\nVous avez la possibilité de prendre 2 emplacements accolés. Chaque emplacement comporte une table, deux chaises, l'accès WIFI et une alimentation électrique en 230 V 10/16 A.\n\nCe tarif comprend 4 repas de midi (2 repas par jour) et 1 soirée de gala par emplacement. Les repas et soirées sont multipliés par le nombre d'emplacements réservés.\n\nLes emplacements sont attribués en fonction des dates d'enregistrement de votre participation, de la date de règlement de la location et des disponibilités. Votre enregistrement n'est effectif que lorsque les arrhes de réservation ont été reçues par notre trésorier.\n\nDès réception de votre règlement, un n° d'enregistrement vous est communiqué. Le plan de la salle et le positionnement des emplacements ne pourront cependant être présentés qu'au tout début des Journées. Voir le règlement de participation en fin de formulaire."
  },
  {
   "type": "C",
   "q": "Emplacement standard de 3 m de façade x 2 m de profondeur (6 m²), avec une table, deux chaises, l'accès WIFI et une alimentation électrique 230 V 10/16 A.\nChaque emplacement comprend 4 repas de midi (2 le mercredi, 2 le jeudi) et 1 soirée de gala. Vous pouvez prendre 2 emplacements accolés."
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
     "price": 1900
    },
    {
     "label": "2 emplacements 3x2m soit 6x2m",
     "price": 3800
    }
   ]
  },
  {
   "type": "B",
   "q": "Logistique, arrivée/enregistrement, montage/démontage",
   "info": "LIVRAISON COLIS STANDS : précisez si vous avez l'intention d'envoyer des colis ou du matériel. Les colis pourront être réceptionnés le lundi 15 novembre 2027 de 8h00 à 12h00 et de 14h00 à 17h00, et enlevés le vendredi 19 novembre dans la matinée. Ils devront porter l'étiquette d'adressage fournie.\n\nPARKING : 1 000 places en libre accès.\n\nARRIVÉE ET ENREGISTREMENT : dès votre arrivée, enregistrez-vous à « l'accueil partenaires » ; votre emplacement est indiqué sur le plan général qui vous sera remis.\n\nMONTAGE : mardi 16 novembre 2027 de 15h00 à 18h00, ou mercredi 17 novembre 2027 à partir de 8h00 et devant être terminé pour 10h00.\n\nDÉMONTAGE : jeudi 18 novembre 2027 après la pause de mi-journée, à partir de 15h30, et devant être terminé avant 19h00.\n\nBADGES : des badges seront disponibles dès votre inscription à l'accueil permanent. Le port d'un badge nominatif est obligatoire pour accéder aux locaux des Journées. Pour limiter les coûts et le gaspillage, indiquez le nombre exact de badges à fournir et la liste des noms et prénoms des participants, même pour un passage de courte durée. Les visiteurs de courte durée sont limités à 2 personnes."
  },
  {
   "type": "7",
   "id": "delivery",
   "q": "Envisagez-vous d'effectuer une livraison de matériel en amont du congrès ?",
   "req": true,
   "short": "Livraison en amont",
   "info": "Les colis seront réceptionnés le lundi 15 novembre 2027 (8h00-12h00 et 14h00-17h00) et enlevés le vendredi 19 novembre dans la matinée. Ils devront porter l'étiquette d'adressage fournie.",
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
   "q": "À quelle heure envisagez-vous d'effectuer le montage du stand ?",
   "req": true,
   "short": "Montage du stand",
   "info": "Le démontage se fera le jeudi 18 novembre 2027 après la pause de mi-journée, à partir de 15h30, et devra être terminé avant 19h00.",
   "options": [
    {
     "label": "Non concerné"
    },
    {
     "label": "Le mardi 16 novembre 2027 de 15h00 à 18h00"
    },
    {
     "label": "Le mercredi 17 novembre 2027 à partir de 8h00, devant être terminé pour 10h00"
    }
   ]
  },
  {
   "type": "5",
   "id": "badges",
   "q": "Combien de badges ?",
   "req": true,
   "max": 20,
   "short": "Badges",
   "info": "Badges nominatifs obligatoires. Merci d'indiquer le nombre strictement nécessaire (visiteurs de courte durée limités à 2 personnes)."
  },
  {
   "type": "A",
   "q": "💰 Participations Financières"
  },
  {
   "type": "B",
   "q": "Cocktail de Bienvenue (mercredi 17 novembre 2027)",
   "info": "Le mercredi 17 novembre 2027 vers 12h00, un cocktail est offert, à l'issue duquel sera servi le repas de midi.\n\nUne participation financière de votre part à ce cocktail est la bienvenue, aussi modeste soit-elle. La publicité en est assurée sur le programme remis aux visiteurs et congressistes lors de leur enregistrement."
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
   "q": "Pauses",
   "info": "Les emplacements de pause, qui facilitent la communication et les échanges entre congressistes, visiteurs et partenaires, sont répartis dans l'espace d'exposition. Les pauses durent environ trois quarts d'heure.\n\nSi vous participez financièrement à ces pauses, une plaquette avec votre raison sociale sera posée sur les différents emplacements prévus."
  },
  {
   "type": "7",
   "id": "pauseParticipation",
   "q": "Souhaitez-vous être associé au financement d'une des pauses ?",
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
   "q": "Soirée Terroir du mercredi 17 novembre 2027",
   "info": "Nous proposons aux congressistes et aux partenaires de se retrouver pour une soirée conviviale, en toute simplicité, autour de spécialités locales, pour une participation de 33 € par personne.\n\nPour une bonne organisation, il est primordial de connaître précisément le nombre de participants : indiquez le nombre exact de repas souhaités et informez-nous de toute modification au plus tard le vendredi 12 novembre.\n\nVous pouvez aussi participer au financement de tout ou partie de cette soirée."
  },
  {
   "type": "7",
   "id": "terroirParticipation",
   "q": "Souhaitez-vous être associé au financement de la soirée du terroir ?",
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
   "q": "Soirée de Gala du jeudi 18 novembre 2027",
   "info": "La réservation d'un emplacement comprend une soirée de gala (repas et animation). Les soirées incluses sont multipliées par le nombre d'emplacements réservés. Des soirées complémentaires peuvent être attribuées au tarif de 65 €.\n\nLes invitations obtenues gratuitement avec la location d'un ou deux emplacements ne sont pas cessibles : elles sont strictement réservées aux partenaires. Seules les invitations supplémentaires payantes peuvent être cédées ou offertes ; il appartient au partenaire de préciser si elles sont destinées à des invités.\n\nLa soirée de gala permet aux partenaires et congressistes de se rencontrer dans un cadre différent et une ambiance conviviale. Toute participation complémentaire, aussi modeste soit-elle, est la bienvenue (repas, animations ou lieu)."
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
   "q": "Lot pour les stagiaires les plus assidus",
   "info": "Les questionnaires de contrôle des connaissances sont rendus attractifs et ludiques : les congressistes les plus assidus sont récompensés par des lots remis lors de la soirée de gala.\n\nVous pouvez nous aider à les valoriser, soit en fournissant un lot (à nous remettre le mercredi 17 novembre 2027 au plus tard ; indiquez-en le prix approximatif), soit par une participation financière à l'achat de ces lots."
  },
  {
   "type": "7",
   "id": "providePrize",
   "q": "Seriez-vous intéressé par la fourniture d'un lot récompensant les stagiaires les plus assidus ?",
   "req": true,
   "short": "Fourniture d'un lot",
   "info": "Lot à nous remettre le mercredi 17 novembre 2027 au plus tard.",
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
   "q": "Seriez-vous intéressé par une participation financière à un lot ?",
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
   "type": "B",
   "q": "Frais Étudiants",
   "info": "Nous invitons gratuitement des étudiants de diverses écoles et universités, qui poursuivent leurs études dans les métiers de la technologie et de l'ingénierie biomédicale.\n\nVous pouvez participer à leurs frais par une participation financière (non déductible des impôts)."
  },
  {
   "type": "7",
   "id": "studentFeesParticipation",
   "q": "Désirez-vous participer aux frais des étudiants invités ?",
   "req": true,
   "short": "Participation frais étudiants",
   "info": "Participation non déductible des impôts.",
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
   "type": "A",
   "q": "🍽️ Repas de midi et Soirées Dînatoires"
  },
  {
   "type": "B",
   "q": "Repas de Midi",
   "info": "4 repas de midi (2 repas par jour) sont inclus par emplacement de 3 m x 2 m ; ils sont multipliés par le nombre d'emplacements réservés. Vous pouvez prendre des repas supplémentaires au tarif de 36 €.\n\nSur demande préalable, des repas avec régime spécifique sont possibles : le repas spécifique est un repas végétalien (sans viande, poisson, fruits de mer, œufs, produits laitiers, miel, gélatine). Indiquez le nombre concerné par repas.\n\nCes repas étant élaborés par un traiteur, nous devons lui communiquer précisément le nombre de repas pour éviter manques et gaspillage. Indiquez le nombre exact de repas pris chaque jour et informez-nous de toute modification au plus tard le vendredi 19 novembre."
  },
  {
   "type": "C",
   "q": "Le tarif de l'emplacement comprend 2 repas par jour (1 emplacement = 2 repas, 2 emplacements = 4 repas). Nombre exact de repas à communiquer au plus tard le 15 octobre 2027."
  },
  {
   "type": "E",
   "q": "Mercredi 17 novembre 2027 - midi"
  },
  {
   "type": "5",
   "id": "wedIncludedMeals",
   "q": "Repas inclus utilisés",
   "short": "Repas inclus mercredi midi"
  },
  {
   "type": "10",
   "id": "lunchWednesday",
   "q": "Repas supplémentaires payants",
   "price": 36,
   "max": 10,
   "short": "Repas suppl. mercredi midi",
   "bc": true
  },
  {
   "type": "E",
   "q": "Jeudi 18 novembre 2027 - midi"
  },
  {
   "type": "5",
   "id": "thuIncludedMeals",
   "q": "Repas inclus utilisés",
   "short": "Repas inclus jeudi midi"
  },
  {
   "type": "10",
   "id": "lunchThursday",
   "q": "Repas supplémentaires payants",
   "price": 36,
   "max": 10,
   "short": "Repas suppl. jeudi midi",
   "bc": true
  },
  {
   "type": "B",
   "q": "Soirée du Terroir du mercredi 17 novembre 2027",
   "info": "Nous proposons aux congressistes et aux partenaires de se retrouver pour une soirée conviviale, en toute simplicité, autour de spécialités locales, pour une participation de 33 € par personne.\n\nPour une bonne organisation, il est primordial de connaître précisément le nombre de participants : indiquez le nombre exact de repas souhaités et informez-nous de toute modification au plus tard le vendredi 12 novembre.\n\nVous pouvez aussi participer au financement de tout ou partie de cette soirée."
  },
  {
   "type": "10",
   "id": "terroirDinner",
   "q": "Nombre de repas souhaités pour la soirée terroir",
   "price": 33,
   "max": 10,
   "short": "Repas soirée Terroir",
   "bc": true
  },
  {
   "type": "B",
   "q": "Soirée de Gala du jeudi 18 novembre 2027",
   "info": "La réservation d'un emplacement comprend une soirée de gala (repas et animation). Les soirées incluses sont multipliées par le nombre d'emplacements réservés. Des soirées complémentaires peuvent être attribuées au tarif de 65 €.\n\nLes invitations obtenues gratuitement avec la location d'un ou deux emplacements ne sont pas cessibles : elles sont strictement réservées aux partenaires. Seules les invitations supplémentaires payantes peuvent être cédées ou offertes ; il appartient au partenaire de préciser si elles sont destinées à des invités.\n\nLa soirée de gala permet aux partenaires et congressistes de se rencontrer dans un cadre différent et une ambiance conviviale. Toute participation complémentaire, aussi modeste soit-elle, est la bienvenue (repas, animations ou lieu)."
  },
  {
   "type": "5",
   "id": "galaFreeEntries",
   "q": "Nombre d'entrées gratuites utilisées",
   "short": "Entrées gala incluses",
   "bc": true,
   "info": "Une entrée par emplacement. Ces invitations ne sont pas cessibles."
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
   "q": "Régimes Spécifiques",
   "info": "4 repas de midi (2 repas par jour) sont inclus par emplacement de 3 m x 2 m ; ils sont multipliés par le nombre d'emplacements réservés. Vous pouvez prendre des repas supplémentaires au tarif de 36 €.\n\nSur demande préalable, des repas avec régime spécifique sont possibles : le repas spécifique est un repas végétalien (sans viande, poisson, fruits de mer, œufs, produits laitiers, miel, gélatine). Indiquez le nombre concerné par repas.\n\nCes repas étant élaborés par un traiteur, nous devons lui communiquer précisément le nombre de repas pour éviter manques et gaspillage. Indiquez le nombre exact de repas pris chaque jour et informez-nous de toute modification au plus tard le vendredi 19 novembre."
  },
  {
   "type": "C",
   "q": "Le repas spécifique est un repas végétalien (sans viande, poisson, fruits de mer, œufs, produits laitiers, miel, gélatine). Indiquez le nombre de repas végétaliens pour chaque repas."
  },
  {
   "type": "5",
   "id": "wedVegan",
   "q": "Mercredi midi",
   "short": "Végétalien - mercredi midi",
   "bc": true
  },
  {
   "type": "5",
   "id": "thuVegan",
   "q": "Jeudi midi",
   "short": "Végétalien - jeudi midi",
   "bc": true
  },
  {
   "type": "5",
   "id": "terroirVegan",
   "q": "Soirée Terroir",
   "short": "Végétalien - soirée terroir",
   "bc": true
  },
  {
   "type": "5",
   "id": "galaVegan",
   "q": "Soirée de Gala",
   "short": "Végétalien - soirée de gala",
   "bc": true
  },
  {
   "type": "A",
   "q": "📄 Documents, Fournitures et Services"
  },
  {
   "type": "B",
   "q": "Documents Publicitaires",
   "info": "Si vous désirez une insertion de documents dans les sacoches des congressistes (200 sacoches), merci de nous les faire parvenir pour le vendredi 12 novembre 2027 au plus tard, avec l'étiquette d'adressage fournie.\n\nTARIFS : avec stand 250 €, sans stand 500 €."
  },
  {
   "type": "7",
   "id": "adDocuments",
   "q": "Êtes-vous intéressé par l'insertion de documents publicitaires dans les sacoches (200 congressistes) ?",
   "req": true,
   "short": "Documents publicitaires",
   "bc": true,
   "info": "Documents à nous faire parvenir pour le vendredi 12 novembre 2027 au plus tard.",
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
   "q": "Fournitures",
   "info": "Si vous acceptez de nous fournir des sacoches, des stylos et/ou des blocs-notes (quantité : 200), merci de nous les envoyer pour le vendredi 12 novembre 2027 au plus tard, avec l'étiquette d'adressage fournie."
  },
  {
   "type": "C",
   "q": "Fournitures à nous envoyer pour le vendredi 12 novembre 2027 au plus tard."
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
   "q": "Contrôle des Connaissances",
   "info": "Des questionnaires de contrôle des connaissances portant sur votre société, vos produits ou vos services sont proposés aux congressistes via notre application. Ils contribuent à faire connaître votre société et surtout à l'évaluation technologique des congressistes. Ils permettent aussi de répartir les congressistes de façon homogène sur le salon.\n\nNous vous demandons de proposer 4 questions et leurs réponses sous forme de QCM (plusieurs bonnes réponses possibles). Veillez à la cohérence entre questions et réponses : des interprétations ou réponses erronées sont parfois commises.\n\nVos propositions doivent nous parvenir le plus rapidement possible, avant le vendredi 22 octobre 2027, via le lien dédié.\n\nCes questionnaires augmentent significativement les passages sur votre stand : une majorité de congressistes y viendront au moins une fois sur les 2 jours. Les plus assidus sont récompensés par des lots remis lors de la soirée de gala."
  },
  {
   "type": "7",
   "id": "knowledgeQuestions",
   "q": "Pouvez-vous nous fournir 4 questions et réponses servant à la réalisation des questionnaires de contrôle de connaissances ?",
   "req": true,
   "short": "4 questions QCM",
   "info": "Ces questionnaires augmentent le passage des stagiaires sur votre stand. Nous vous fournirons ultérieurement le lien pour saisir les questions (avant le vendredi 22 octobre 2027).",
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
   "q": "La remise du lot se fera-t-elle à la pause du jeudi 18 novembre après-midi ou lors de la soirée de gala ?",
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
   "q": "Atelier",
   "info": "Vous pouvez réaliser un atelier technique lors de ces journées. Les ateliers sont à différencier des conférences : ils se tiennent les mercredi 17 et jeudi 18 novembre 2027, en même temps que les conférences.\n\nUn atelier dure 45 minutes par session, pour un groupe d'environ 10 à 15 participants. Plusieurs sessions sont possibles selon les demandes des congressistes, les salles disponibles et le nombre de partenaires intéressés.\n\nSi les demandes dépassent les sessions possibles, nous privilégierons :\n- les partenaires n'ayant pas eu l'occasion d'en réaliser récemment ;\n- les thèmes les moins souvent abordés, orientés technique biomédicale et/ou pratique médicale.\n\nLes ateliers sont validés par le comité technique de formation de l'AAMB dans le cadre de la certification QUALIOPI. Ils ne sont pas des lieux de promotion ou de présentation commerciale, mais servent exclusivement à compléter la connaissance pratique et technique des congressistes.\n\nL'inscription des congressistes se fait exclusivement via l'AAMB, qui peut refuser un participant si elle estime le groupe complet. Tables, chaises et alimentation électrique sont fournies ; le matériel pédagogique (documentation, ordinateur, projecteur…) est à votre charge.\n\nL'atelier étant une prestation gratuite proposée aux partenaires prenant un stand, il ne pourra donner lieu à aucun remboursement ou dédommagement s'il ne pouvait avoir lieu."
  },
  {
   "type": "7",
   "id": "workshopInterest",
   "q": "Seriez-vous intéressé pour animer un atelier technique durant les journées ? (15 personnes max)",
   "req": true,
   "short": "Animation atelier",
   "info": "Sessions de 45 minutes, les mercredi 17 et jeudi 18 novembre 2027. Les ateliers sont validés par le comité technique de formation de l'AAMB (QUALIOPI) et ne doivent pas être des présentations commerciales.",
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
  },
  {
   "type": "A",
   "q": "📜 Règlement de participation"
  },
  {
   "type": "B",
   "q": "Règlement de participation et règlements financiers"
  },
  {
   "type": "F",
   "q": "**Important** : il est convenu, d'un commun accord entre l'AAMB et la société ci-dessus nommée, le respect des engagements pris lors de l'inscription, et notamment le paiement intégral des sommes dues à l'association dans les délais définis."
  },
  {
   "type": "F",
   "q": "Pour 2027, les tarifs de location d'un emplacement sont fixés comme suit (une inscription validée suppose la réception d'une convention intégralement complétée et d'un acompte de 500 € TTC) :\n- Taille d'un emplacement : 3 m x 2 m\n- Tarif par emplacement : 1 900 €\n- Mobilier : 1 table, 2 chaises\n- Repas de midi et soirées de gala : 4 repas, 1 entrée gala"
  },
  {
   "type": "F",
   "q": "Toute inscription reçue avant le 1er mai 2027 bénéficiera d'une remise de 200 € sur la totalité de la facture. La location comprend également la fourniture de l'alimentation électrique et l'accès au WIFI."
  },
  {
   "type": "F",
   "q": "L'AAMB et l'organisateur des journées ne pourront être tenus pour responsables des problèmes survenant sur le matériel exposé pendant ces journées, l'exposant s'engageant à assurer la surveillance des dispositifs médicaux sur son stand lors de la manifestation. En parallèle, l'organisateur s'engage à la surveillance des locaux d'exposition, dès la fermeture du salon jusqu'à sa réouverture le lendemain matin, tout au long de la manifestation."
  },
  {
   "type": "F",
   "q": "Dès réception de la convention signée, le trésorier adresse une facture à la société partenaire et lui communique le n° d'enregistrement. En l'absence du versement de 500 € par stand dans les 15 jours suivant l'envoi de la convention, le stand est libéré et l'AAMB se réserve la possibilité, sans information préalable, de l'attribuer à un autre partenaire."
  },
  {
   "type": "F",
   "q": "De même, si le solde de la location du ou des stands n'est pas effectué le 30 septembre 2027, la réservation n'est plus garantie et le ou les emplacements pourront être réaffectés à d'autres partenaires. Dans ce cas, les montants engagés seront intégralement conservés par l'association à titre de dédommagement et de frais de gestion, que le ou les emplacements concernés aient ou non été réattribués."
  },
  {
   "type": "F",
   "q": "Compte tenu du nombre d'emplacements et de partenaires, nous vous demandons de renvoyer ce document de réservation le plus rapidement possible. Le nombre de repas doit être connu pour le 15 octobre au plus tard et intégralement réglé à cette même date. Après cette date, la fourniture de repas supplémentaires n'est plus garantie et dépendra des possibilités du traiteur."
  },
  {
   "type": "F",
   "q": "Bien que l'AAMB se réserve le choix du positionnement physique des stands, l'ordre d'inscription des partenaires est pris en compte pour l'attribution des emplacements."
  },
  {
   "type": "F",
   "q": "Pour les réservations, le versement de 500,00 € TTC doit être fait dans les 15 jours suivant l'envoi de la convention, et le solde versé avant le 1er septembre 2027. Toute inscription après le 1er septembre 2027 sera conditionnée d'une part à la disponibilité d'un emplacement, et d'autre part au versement intégral de l'ensemble des prestations demandées (stand, branchement, repas, etc.)."
  },
  {
   "type": "F",
   "q": "En cas d'annulation d'une réservation d'un ou plusieurs emplacements, la société sera redevable à l'AAMB selon les modalités suivantes :\n- annulation avant le 30 juin 2027 : aucune somme n'est due et l'AAMB rembourse le montant déjà engagé, repas réservés inclus ;\n- annulation entre le 1er juillet et le 31 août 2027 : la société reste redevable de 500 € par emplacement ; si un montant supérieur a été réglé, l'AAMB rembourse la différence ainsi que les sommes versées au titre des repas ;\n- annulation entre le 1er et le 30 septembre 2027 : l'intégralité de la réservation est due, et seuls les montants engagés au titre des repas ou de prestations complémentaires sont remboursés ;\n- à compter du 1er octobre 2027 : plus aucun remboursement, que ce soit au titre de la location d'emplacements, des repas ou des prestations complémentaires."
  },
  {
   "type": "F",
   "q": "En cas d'annulation d'une réservation d'emplacement(s), la société est informée que les emplacements concernés sont susceptibles d'être immédiatement et irrémédiablement attribués à un autre partenaire, sans préjudice des montants dont elle reste redevable."
  },
  {
   "type": "F",
   "q": "Une facture intermédiaire peut être obtenue sur demande à réception des arrhes. Toute la facturation est dématérialisée : il est donc nécessaire de disposer d'un contact clairement identifié."
  },
  {
   "type": "F",
   "q": "L'AAMB est une association à but non lucratif, gérée par des techniciens biomédicaux bénévoles. Elle doit faire face aux dépenses d'organisation bien avant le début des Journées Techniques Biomédicales. Merci de participer à la réussite de notre organisation annuelle.\n\nL'association AAMB est reconnue organisme de formation, possède un code APE, est référencée DATADOCK et certifiée QUALIOPI - Actions de formation. Sa trésorerie est établie et contrôlée, selon les règles en vigueur, par un expert-comptable."
  },
  {
   "type": "F",
   "q": "Nous vous remercions pour votre participation et votre implication dans le bon déroulement et la réussite de ces Journées. La qualité du contact avec les techniciens et l'ambiance sérieuse mais néanmoins conviviale vous sont en grande partie dues. Continuons dans cette voie !"
  },
  {
   "type": "B",
   "q": "Acceptation"
  },
  {
   "type": "8",
   "id": "reglementAccepte",
   "q": "Validation du règlement",
   "req": true,
   "short": "Règlement de participation",
   "options": [
    {
     "label": "J'ai pris connaissance du règlement de participation et des règlements financiers, et je l'accepte"
    }
   ]
  },
  {
   "type": "B",
   "q": "Droit à l'image (RGPD)",
   "info": "L'acceptation de ces conditions est une condition de participation : l'AAMB ne prévoit pas d'éviter de photographier ou de filmer certaines personnes, ni de flouter les images. Conformément au RGPD, toute personne conserve la possibilité de demander ultérieurement le retrait d'une image publiée la concernant, en écrivant à jtb.partenaire@aamb.asso.fr."
  },
  {
   "type": "C",
   "q": "Des photographies et des vidéos seront réalisées tout au long des Journées Techniques Biomédicales (stands, conférences, ateliers, repas et soirées). En vous inscrivant, vous acceptez que les personnes de votre société présentes à l'événement soient photographiées et filmées, et que ces images soient utilisées sans contrepartie par l'AAMB pour sa communication : site internet, réseaux sociaux, Journal de l'AAMB, lettres d'information, présentations et supports de promotion des prochaines éditions. L'acceptation de ces conditions est obligatoire pour participer. Il appartient à la société inscrite d'en informer les personnes qu'elle envoie ; toute personne qui refuse ces conditions doit être remplacée."
  },
  {
   "type": "8",
   "id": "droitImage",
   "q": "Autorisation d'utilisation des images",
   "req": true,
   "short": "Droit à l'image",
   "options": [
    {
     "label": "J'accepte, pour moi-même et pour les personnes de ma société présentes à l'événement, d'être photographiés et filmés, et que ces images soient utilisées par l'AAMB dans ses publications et supports de communication. Je m'engage à en informer ces personnes avant l'événement et à ne faire participer que des personnes qui acceptent ces conditions."
    }
   ]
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
    var aide = String(r[CFG_COL.info - 1] || '').trim();
    if (aide) row.info = aide;   // A et B : contenu de la bulle « ? »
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
      params[key] = typeof p[1] === 'number' ? p[1]
        : (p[1] instanceof Date ? Utilities.formatDate(p[1], Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(p[1]));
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
    .addItem('➕ Ajouter les paramètres manquants', 'cfg_completerParametres')
    .addSeparator()
    .addItem('⚙️ Initialiser la configuration (1re fois uniquement)', 'cfg_initialiser')
    .addSeparator()
    .addItem('📋 Resynchroniser le tableau de suivi', 'suivi_resynchroniserTout')
    .addItem('✔️ Valider les participants (sociétés à l\'état 2 et plus)', 'suivi_validerParticipants')
    .addSeparator()
    .addItem('🗄️ Archiver les réponses (nouvelle édition)', 'cfg_archiverReponses')
    .addToUi();
}

/* Nouvelle édition : copie « Feuille 1 » et « Historique » en archive,
   puis vide « Feuille 1 ». Les colonnes se recréent au premier envoi. */
function cfg_archiverReponses() {
  var ui = SpreadsheetApp.getUi();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Feuille 1');
  if (!sh) { ui.alert('Feuille « Feuille 1 » introuvable.'); return; }
  var rep = ui.alert('Archiver les réponses ?', 'Une copie de « Feuille 1 » (et de « Historique ») sera créée, puis « Feuille 1 » sera vidée pour la nouvelle édition. Continuer ?', ui.ButtonSet.YES_NO);
  if (rep !== ui.Button.YES) return;
  var stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd-MM-yyyy HH:mm');
  sh.copyTo(ss).setName('Réponses archivées ' + stamp);
  var h = ss.getSheetByName('Historique');
  if (h) h.setName('Historique archivé ' + stamp);
  sh.clear();
  sh.getRange(1, 1, 1, 2).setValues([['token', 'timestamp']]).setFontWeight('bold');
  ui.alert('✅ Réponses archivées dans « Réponses archivées ' + stamp + ' ». « Feuille 1 » est prête pour la nouvelle édition.');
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
    if (!/^([ABCEF]|1[01]?|[2-9])$/.test(r.type)) pb.push(where + 'type de réponse inconnu.');
    if (!r.q && r.type !== 'C' && r.type !== 'E') pb.push(where + 'la question est vide.');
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
  var remplacerParams = false;
  if (sh && sh.getLastRow() > 1) {
    var rep = ui.alert('La feuille « Configuration » contient déjà des questions.',
      'Voulez-vous la REMPLACER par les questions d\'origine du formulaire ? (une copie de l\'actuelle sera conservée)', ui.ButtonSet.YES_NO);
    if (rep !== ui.Button.YES) return;
    var stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd-MM-yyyy HH:mm');
    sh.copyTo(ss).setName(CFG_SHEET + ' (copie ' + stamp + ')');
    var spOld = ss.getSheetByName(CFG_PARAMS_SHEET);
    if (spOld) { spOld.copyTo(ss).setName(CFG_PARAMS_SHEET + ' (copie ' + stamp + ')'); remplacerParams = true; }
    // les anciennes listes déroulantes sont retirées AVANT d'écrire (sinon un nouveau type serait refusé)
    sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).clearDataValidations();
    sh.clear(); sh.clearConditionalFormatRules();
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
    line[CFG_COL.info - 1] = r.info || '';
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
  cfg_creerParametres_(ss, remplacerParams);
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
  // textes d'aide longs : lignes compactes (texte complet visible en cliquant sur la cellule)
  sh.getRange(2, CFG_COL.info, maxRows - 1, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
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
function cfg_compacterTextes() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG_SHEET);
  sh.getRange(2, CFG_COL.info, sh.getMaxRows() - 1, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sh.autoResizeRows(2, sh.getMaxRows() - 1);
}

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
    rule('=OR(LEFT($B2,2)="C ",LEFT($B2,2)="D ")', '#fff8e1', '#6d5200', false),
    rule('=LEFT($B2,2)="E "', '#eaf5e6', '#2c5520', true)
  ]);
}

/* Ajout ponctuel (déc. 2026) : mention « destinataire de l'email » dans le bloc
   Contact référent (texte d'information inséré sous le titre + bulle « ? »). */
/* Nombre maximum de représentants saisissables dans le formulaire (ligne id « rep ») */
function cfg_maxParticipants(n) {
  n = Number(n) || 30;
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG_SHEET);
  var ids = sh.getRange(2, CFG_COL.id, sh.getLastRow() - 1, 1).getValues();
  var i = ids.findIndex(function (r) { return String(r[0]).trim() === 'rep'; });
  if (i < 0) throw new Error('Ligne « rep » (Représentants) introuvable dans Configuration');
  sh.getRange(i + 2, CFG_COL.max).setValue(n);
  cfg_viderCache();
  Logger.log('Représentants : maximum ' + n + ' (ligne ' + (i + 2) + ')');
}

function cfg_ajoutMentionContact() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(CFG_SHEET);
  var data = sh.getRange(2, 1, sh.getLastRow() - 1, CFG_COL.id).getValues();
  var i = data.findIndex(function (r) { return String(r[0]).trim() === 'Contact référent pour les journées' && /^B/.test(String(r[1])); });
  if (i < 0) throw new Error('Titre « Contact référent pour les journées » introuvable');
  var ligne = i + 2;
  var titre = CFG_DEFAUT.rows.filter(function (r) { return r.type === 'B' && r.q === 'Contact référent pour les journées'; })[0];
  var idx = CFG_DEFAUT.rows.indexOf(titre), mention = CFG_DEFAUT.rows[idx + 1];
  sh.getRange(ligne, CFG_COL.info).setValue(titre.info);
  var suivante = data[i + 1] ? String(data[i + 1][0]) : '';
  if (suivante.indexOf('IMPORTANT') < 0) {
    sh.insertRowsAfter(ligne, 1);
    var typeC = CFG_TYPES.filter(function (t) { return t.indexOf('C - ') === 0; })[0];
    sh.getRange(ligne + 1, 1, 1, 2).setValues([[mention.q, typeC]]);
  }
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
}

/* Ajoute un fichier à la liste « piecesJointes » de la feuille Paramètres (sans doublon) */
function cfg_ajouterPieceJointe_(nom) {
  var sp = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG_PARAMS_SHEET);
  var v = sp.getRange(2, 1, sp.getLastRow() - 1, 3).getValues();
  for (var i = 0; i < v.length; i++) {
    if (String(v[i][2]).trim() !== 'piecesJointes') continue;
    var liste = String(v[i][1]).split(/[,;\n]+/).map(function (x) { return x.trim(); }).filter(String);
    if (liste.indexOf(nom) >= 0) { Logger.log(nom + ' : déjà dans les pièces jointes'); return; }
    liste.push(nom);
    sp.getRange(i + 2, 2).setValue(liste.join(', '));
    CacheService.getScriptCache().remove(CFG_CACHE_KEY);
    Logger.log('Pièces jointes : ' + liste.join(', '));
    return;
  }
  throw new Error('Paramètre « piecesJointes » introuvable dans Paramètres');
}

/* Déc. 2026 : RIB de l'AAMB joint à chaque email de confirmation */
function cfg_ajoutRIB() { cfg_ajouterPieceJointe_('RIB_AAMB_CM.pdf'); }

/* Supprime de la feuille Configuration la ligne d'une question (par son identifiant) */
function cfg_supprimerQuestion_(id) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG_SHEET);
  var ids = sh.getRange(2, CFG_COL.id, sh.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); });
  var i = ids.indexOf(id);
  if (i < 0) { Logger.log('Question « ' + id + ' » déjà absente'); return false; }
  sh.deleteRow(i + 2);
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  Logger.log('Question « ' + id + ' » supprimée (ligne ' + (i + 2) + ')');
  return true;
}

/* Déc. 2026 : le champ « Autres personnes présentes sur le stand » ne sert plus */
function cfg_retirerAutresPersonnes() { cfg_supprimerQuestion_('otherPeople'); }

/* Uniformise « Prénom NOM » → « NOM Prénom » dans les questions et textes d'aide */
function cfg_uniformiserNoms() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG_SHEET);
  var n = 0;
  [CFG_COL.q, CFG_COL.info].forEach(function (c) {
    var rg = sh.getRange(2, c, sh.getLastRow() - 1, 1), v = rg.getValues();
    v.forEach(function (r) { var t = String(r[0]); var u = t.replace(/Pr[ée]nom\s+(et\s+)?NOM/g, 'NOM Prénom').replace(/NOM\s+et\s+Pr[ée]nom/g, 'NOM Prénom'); if (u !== t) { r[0] = u; n++; } });
    rg.setValues(v);
  });
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  Logger.log('NOM Prénom : ' + n + ' texte(s) modifié(s)');
}

/* Remet les textes du bloc « Droit à l'image » (titre, encadré, case) à ceux du code */
function cfg_majDroitImage() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG_SHEET);
  var ids = sh.getRange(2, CFG_COL.id, sh.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); });
  var i = ids.indexOf('droitImage');
  if (i < 0) { cfg_ajoutDroitImage(); return; }
  var ligne = i + 2;
  var j = CFG_DEFAUT.rows.map(function (r) { return r.id; }).indexOf('droitImage');
  var b = CFG_DEFAUT.rows[j - 2], c = CFG_DEFAUT.rows[j - 1], k = CFG_DEFAUT.rows[j];
  sh.getRange(ligne - 2, CFG_COL.info).setValue(b.info || '');
  sh.getRange(ligne - 1, CFG_COL.q).setValue(c.q);
  sh.getRange(ligne, CFG_COL.opt).setValue(k.options[0].label);
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  Logger.log("Droit à l'image : textes mis à jour (lignes " + (ligne - 2) + ' à ' + ligne + ')');
}

/* Ajout ponctuel (déc. 2026) : bloc « Droit à l'image (RGPD) » avec case obligatoire,
   inséré juste après la case « reglementAccepte ». Sans effet s'il existe déjà. */
function cfg_ajoutDroitImage() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(CFG_SHEET);
  var ids = sh.getRange(2, CFG_COL.id, sh.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); });
  if (ids.indexOf('droitImage') >= 0) { Logger.log("Droit à l'image : déjà présent"); return; }
  var apres = ids.indexOf('reglementAccepte');
  if (apres < 0) throw new Error('Ligne reglementAccepte introuvable');
  var ligneApres = apres + 2;
  var i0 = CFG_DEFAUT.rows.map(function (r) { return r.id; }).indexOf('droitImage');
  var nouvelles = CFG_DEFAUT.rows.slice(i0 - 2, i0 + 1);           // titre B, texte C, case à cocher
  var nbCols = CFG_COL.opt - 1 + CFG_NB_PROPOSITIONS * 2;
  var typeLabel = {}; CFG_TYPES.forEach(function (t) { typeLabel[t.split(' - ')[0]] = t; });
  var values = nouvelles.map(function (r) {
    var line = new Array(nbCols).fill('');
    line[CFG_COL.q - 1] = r.q; line[CFG_COL.type - 1] = typeLabel[r.type] || r.type; line[CFG_COL.info - 1] = r.info || '';
    if (r.id) { line[CFG_COL.req - 1] = r.req ? 'Oui' : 'Non'; line[CFG_COL.short - 1] = r.short || ''; line[CFG_COL.bc - 1] = r.bc ? 'Oui' : 'Non'; line[CFG_COL.id - 1] = r.id; }
    (r.options || []).forEach(function (o, k) { line[CFG_COL.opt - 1 + k * 2] = o.label; if (o.price) line[CFG_COL.opt + k * 2] = o.price; });
    return line;
  });
  sh.insertRowsAfter(ligneApres, values.length);
  sh.getRange(ligneApres + 1, 1, values.length, nbCols).setValues(values);
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  Logger.log("Droit à l'image : " + values.length + ' lignes ajoutées après la ligne ' + ligneApres);
}

/* Ajout ponctuel (déc. 2026) : bloc « Contact référent pour les journées »
   inséré juste après la ligne decisionMakerEmail, sans toucher au reste. */
function cfg_ajoutContactJournees() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(CFG_SHEET);
  var ids = sh.getRange(2, CFG_COL.id, sh.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); });
  if (ids.indexOf('dayContactName') >= 0) { try { ss.toast('Le bloc Contact référent existe déjà.', 'AAMB Formulaire', 5); } catch (e) {} return; }
  var apres = ids.indexOf('decisionMakerEmail');
  if (apres < 0) throw new Error('Ligne decisionMakerEmail introuvable');
  var ligneApres = apres + 2;
  var nouvelles = CFG_DEFAUT.rows.filter(function (r) { return r.id === 'dayContactName' || r.id === 'dayContactPhone' || r.id === 'dayContactEmail' || (r.type === 'B' && r.q === 'Contact référent pour les journées'); });
  var nbCols = CFG_COL.opt - 1 + CFG_NB_PROPOSITIONS * 2;
  var typeLabel = {}; CFG_TYPES.forEach(function (t) { typeLabel[t.split(' - ')[0]] = t; });
  var values = nouvelles.map(function (r) {
    var line = new Array(nbCols).fill('');
    line[CFG_COL.q - 1] = r.q; line[CFG_COL.type - 1] = typeLabel[r.type] || r.type; line[CFG_COL.info - 1] = r.info || '';
    if (r.id) { line[CFG_COL.req - 1] = r.req ? 'Oui' : 'Non'; line[CFG_COL.short - 1] = r.short || ''; line[CFG_COL.bc - 1] = r.bc ? 'Oui' : 'Non'; line[CFG_COL.id - 1] = r.id; }
    return line;
  });
  sh.insertRowsAfter(ligneApres, values.length);
  sh.getRange(ligneApres + 1, 1, values.length, nbCols).setValues(values);
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  try { ss.toast(values.length + ' lignes ajoutées après la ligne ' + ligneApres + '.', 'AAMB Formulaire', 5); } catch (e) {}
}

/* Ajoute à la feuille Paramètres les lignes nouvelles, sans toucher aux valeurs existantes */
function cfg_completerParametres() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sp = ss.getSheetByName(CFG_PARAMS_SHEET);
  if (!sp) { cfg_creerParametres_(ss, false); return; }
  var cles = sp.getLastRow() > 1 ? sp.getRange(2, 3, sp.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); }) : [];
  var ajout = CFG_PARAMS.filter(function (p) { return cles.indexOf(p[0]) < 0; })
    .map(function (p) { return [p[1], CFG_DEFAUT.params[p[0]] !== undefined ? CFG_DEFAUT.params[p[0]] : '', p[0]]; });
  if (ajout.length) {
    var start = sp.getLastRow() + 1;
    sp.getRange(start, 2, ajout.length, 1).setNumberFormat('@');
    sp.getRange(start, 1, ajout.length, 3).setValues(ajout);
    sp.getRange(start, 3, ajout.length, 1).setFontColor('#7f8c8d').setFontFamily('Consolas');
  }
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  try { ss.toast(ajout.length ? ajout.length + ' paramètre(s) ajouté(s) : ' + ajout.map(function (a) { return a[0]; }).join(', ') : 'Aucun paramètre manquant.', 'AAMB Formulaire', 6); } catch (e) { /* exécution depuis l\'éditeur */ }
}

function cfg_creerParametres_(ss, remplacer) {
  var sp = ss.getSheetByName(CFG_PARAMS_SHEET);
  if (!sp) sp = ss.insertSheet(CFG_PARAMS_SHEET, 1);
  var existants = {};
  if (!remplacer && sp.getLastRow() > 1) sp.getRange(2, 1, sp.getLastRow() - 1, 3).getValues().forEach(function (r) { if (r[2]) existants[r[2]] = r[1]; });
  sp.clear();
  sp.getRange(1, 1, 1, 3).setValues([['Paramètre', 'Valeur', 'Clé (ne pas modifier)']])
    .setBackground('#0a4c6a').setFontColor('#ffffff').setFontWeight('bold');
  var rows = CFG_PARAMS.map(function (p) { return [p[1], existants[p[0]] !== undefined ? existants[p[0]] : CFG_DEFAUT.params[p[0]], p[0]]; });
  sp.getRange(2, 2, rows.length, 1).setNumberFormat('@');   // la date limite reste lisible (2027-05-01)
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
    ['F - Paragraphe (texte à lire)', 'Texte simple à lire (règlement, informations). Une ligne vide = nouveau paragraphe ; une ligne commençant par « - » = liste à puces ; « MOT : » en début de ligne s\'affiche en gras. Une étape (A) ne contenant que des paragraphes forme une page de lecture.'],
    ['E - Colonne (côte à côte)', 'Commence une colonne dans le bloc : les questions qui suivent s\'affichent dans cette colonne, à côté de la colonne précédente (ex. mercredi à gauche, jeudi à droite). Le texte devient le titre de la colonne. Le bloc suivant (B) termine les colonnes.'],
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
    ['Bulle « ? »', 'Sur une ligne A (étape) ou B (bloc), le texte de la colonne « Texte d\'aide » s\'affiche dans une bulle quand on clique sur le « ? » à droite du titre. Mêmes règles de mise en forme que les paragraphes.'],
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
    ['Tarif humanitaire', 'Feuille Paramètres : si le nom de la société contient l\'une des organisations listées (majuscules, accents et apostrophes ignorés), le 1er emplacement est facturé au tarif préférentiel, les suivants au tarif normal, sans remise anticipée. Vider la liste pour supprimer ce tarif.'],
    ['Remise anticipée', 'Feuille Paramètres : si la date de PREMIÈRE inscription est antérieure à la date limite, la remise est déduite du total (jamais plus que le total). Mettre 0 pour la supprimer.'],
    ['', ''],
    ['Nouvelle édition', 'Menu AAMB Formulaire > Archiver les réponses : copie les réponses dans une feuille d\'archive et vide « Feuille 1 ».'],
    ['Attention', 'Supprimer une question ne supprime pas sa colonne dans la feuille des réponses (les anciennes réponses sont conservées). Une nouvelle question crée automatiquement sa colonne au premier envoi.']
  ];
  sa.getRange(1, 1, t.length, 2).setValues(t).setWrap(true).setVerticalAlignment('top');
  sa.setColumnWidth(1, 300); sa.setColumnWidth(2, 720);
  sa.getRange(1, 1).setFontSize(14).setFontWeight('bold').setFontColor('#0a4c6a');
  t.map(function (l, i) { return /^[A-ZÈÉ ]{6,}$/.test(l[0]) ? i + 1 : 0; }).filter(Boolean).forEach(function (r) { sa.getRange(r, 1, 1, 2).setBackground('#0a4c6a').setFontColor('#ffffff').setFontWeight('bold'); });
  sa.getRange(3, 1, t.length - 2, 1).setFontWeight('bold');
}
