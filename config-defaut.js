/* =====================================================================
   CONFIGURATION PAR DÉFAUT DU FORMULAIRE
   ---------------------------------------------------------------------
   Cette configuration est une copie de secours. En temps normal, le
   formulaire lit ses questions et ses tarifs dans le Google Sheet
   (feuilles « Configuration » et « Paramètres »).
   Elle est utilisée :
     - si le Google Sheet ne répond pas (réseau bloqué, panne) ;
     - par le Apps Script, une seule fois, pour remplir la feuille
       « Configuration » (menu AAMB > Initialiser la configuration).
   Les membres de l'association n'ont PAS besoin de modifier ce fichier :
   toutes les modifications se font dans le Google Sheet.
   ===================================================================== */
window.CONFIG_DEFAUT = {
  version: 'defaut-2027',
  params: {
    titre: 'AAMB - JTB 2027 - Toulouse',
    sousTitre: "Formulaire d'Inscription Partenaire/Exposant",
    nomEvenement: 'AAMB - 45èmes Journées Techniques Biomédicales',
    lieuDates: 'Toulouse (Labège) - Diagora - 17 et 18 novembre 2027',
    adresseLieu: 'Diagora, Parc des Expositions et des Congrès - 150 rue Pierre-Gilles de Gennes - 31670 Labège',
    association: 'AAMB - Association des Agents de Maintenance Biomédicale',
    emailContact: 'jtb.partenaire@aamb.asso.fr',
    emailCopie: 'jtb.partenaire@aamb.asso.fr',
    repasInclusMercredi: 2,
    repasInclusJeudi: 2,
    galaInclus: 1,
    prixDocsSansStand: 500,
    orgsHumanitaires: "La Chaîne de l'Espoir ; Humatem ; Horizons Sahel",
    prixStandHumanitaire: 300,
    remiseAnticipee: 200,
    dateLimiteRemise: '2027-05-01',
    libelleRemise: 'Remise inscription avant le 1er mai 2027',
    mentionPaiement: "Pour l'ENREGISTREMENT DÉFINITIF de votre inscription, merci d'effectuer un premier versement de 500,00 € TTC dans les 15 jours suivant l'inscription (virement à privilégier).",
    texteCachet: "Cachet de l'entreprise (à apposer et signer)",
    piecesJointes: 'etiquette_insertions_sacoches_lots.pdf, etiquette_stand.pdf',
    imageLieu: 'diagora-web.jpg'
  },
  rows: [
    { type: 'A', q: 'ℹ️ Informations et contacts' },
    { type: 'B', q: '45èmes Journées Techniques Biomédicales AAMB' },
    { type: 'F', q: "**17 ET 18 NOVEMBRE 2027 - TOULOUSE**\nDiagora, Parc des Expositions et des Congrès\n150 rue Pierre-Gilles de Gennes - 31670 LABÈGE\n\nContact sur place : Sandrine SOCKEEL - 05 61 39 93 39 / 06 82 05 36 22\nSite : https://diagora-congres.com/\n\nParking : 1 000 places en libre accès." },
    { type: 'B', q: 'Gestion des dossiers d\'inscription partenaires' },
    { type: 'F', q: "Email : jtb.partenaire@aamb.asso.fr\n\n- Thierry POINSIGNON : +33 (0)6 89 21 85 55\n- Sédric BLIN : +33 (0)6 68 81 04 75" },
    { type: 'B', q: 'Organisation du congrès - équipe locale' },
    { type: 'F', q: "Alain VALADE, Aliénor PIRAT, Sandrine AUDINOS LOUBIÈRES, Sylvie AUDINOS\nEmail : jtbtls27@gmail.com" },
    { type: 'B', q: 'Renseignements financiers, règlements et facturation' },
    { type: 'F', q: "Merci de privilégier le règlement par virement bancaire (coordonnées bancaires communiquées avec la facture).\n\nAdresse pour l'envoi des règlements par chèque :\nChristian BENDELE - 211 rue d'Altorf - 67120 DACHSTEIN\nTél. 06 08 96 42 81 - christian.bendele@aamb.asso.fr / cbendele.aamb@aliceadsl.fr" },

    { type: 'A', q: '📋 Informations Générales' },
    { type: 'B', q: 'Identité de la Société', info: "**ACTIVITÉ** (saisie obligatoire) : quels sont les domaines d'activité de votre société ? Fabricant/Constructeur - Distributeur - Maintenance - Contrôle - Service - Autres. Si autres, merci de préciser.\n\n**SECTEUR** (saisie obligatoire) : quels sont les secteurs médicaux de votre activité ? Si autres, merci de préciser." },
    { type: '1', id: 'companyName', q: 'Nom de la société', req: true, short: 'Société', bc: true },
    { type: '8', id: 'quality', q: 'Qualité', req: true, short: 'Qualité', options: [
      { label: 'Fabricant/Constructeur' }, { label: 'Distributeur' }, { label: 'Maintenance' },
      { label: 'Contrôle' }, { label: 'Service' }, { label: 'Autres' } ] },
    { type: '1', id: 'qualityOther', q: 'Si autres, merci de préciser', req: true, short: 'Qualité (autres)', condId: 'quality', condVal: 'Autres' },
    { type: '8', id: 'sector', q: "Secteurs d'activités", req: true, short: "Secteurs d'activités", options: [
      { label: 'Endoscopie' }, { label: 'Perfusion' }, { label: 'Ventilation' }, { label: 'Réchauffement patient' },
      { label: 'Imagerie Médicale' }, { label: 'Désinfection/Stérilisation' }, { label: 'Exploration Fonctionnelle' },
      { label: 'Laboratoire' }, { label: 'Métrologie' }, { label: 'Batterie' }, { label: 'Odontologie' },
      { label: 'Optiques/Lampes' }, { label: 'Accessoires/Câbles/Consommables/Étiquetage' }, { label: 'Monitorage' },
      { label: 'Instrumentation de chirurgie' }, { label: 'Appareils de mesures' }, { label: 'Humanitaire' },
      { label: 'Maintenance' }, { label: 'Bras/Table opératoire/Scialytique' }, { label: 'Tous secteurs' },
      { label: 'Autres' } ] },
    { type: '1', id: 'sectorOther', q: 'Si autres, merci de préciser', req: true, short: 'Secteurs (autres)', condId: 'sector', condVal: 'Autres' },

    { type: 'B', q: 'Responsable Décisionnel' },
    { type: '1', id: 'decisionMakerName', q: 'NOM Prénom', req: true, short: 'Responsable', bc: true },
    { type: '4', id: 'decisionMakerPhone', q: 'Téléphone', req: true, short: 'Tél. responsable' },
    { type: '3', id: 'decisionMakerEmail', q: 'Adresse email', req: true, short: 'Email responsable' },

    { type: 'B', q: 'Contact référent pour les journées', info: "Personne à contacter pour l'organisation pratique des journées (arrivée, installation du stand, logistique). Elle peut être la même que le responsable décisionnel.\n\nC'est à l'adresse email de ce contact que seront envoyés l'email de confirmation et les bons de commande. C'est également avec cette personne que nous échangerons pour toute la suite de votre inscription." },
    { type: 'C', q: "📧 IMPORTANT : l'email de confirmation et les bons de commande seront envoyés à l'adresse email de ce contact. C'est également avec cette personne que nous échangerons." },
    { type: '1', id: 'dayContactName', q: 'NOM Prénom', req: true, short: 'Contact journées', bc: true },
    { type: '4', id: 'dayContactPhone', q: 'Téléphone', req: true, short: 'Tél. contact journées' },
    { type: '3', id: 'dayContactEmail', q: 'Adresse email', req: true, short: 'Email contact journées' },

    { type: 'B', q: 'Facturation' },
    { type: '2', id: 'billingAddress', q: 'Adresse postale de facturation', req: true, short: 'Adresse de facturation', bc: true },
    { type: 'B', q: 'Référent facturation' },
    { type: '1', id: 'billingContactName', q: 'NOM Prénom', req: true, short: 'Référent facturation', bc: true },
    { type: '4', id: 'billingContactPhone', q: 'Téléphone', req: true, short: 'Tél. référent' },
    { type: '3', id: 'billingContactEmail', q: 'Adresse email (comptabilité)', req: true, short: 'Email comptabilité', bc: true },

    { type: 'B', q: 'Représentants de votre société présents durant les journées' },
    { type: '11', id: 'rep', q: 'Représentants', max: 30, short: 'Représentants' },
    { type: '2', id: 'otherPeople', q: 'Autres personnes présentes sur le stand', short: 'Autres personnes sur le stand', info: 'NOM Prénom, une personne par ligne.' },

    { type: 'A', q: '📍 Emplacements et Logistique' },
    { type: 'B', q: 'Emplacements', info: "Coût de l'emplacement standard de 3 m de façade x 2 m de profondeur (6 m²) : 1 900 €.\n\nToute inscription reçue avant le 1er mai 2027 bénéficiera d'une remise de 200 € sur la totalité de l'inscription.\n\nVous avez la possibilité de prendre 2 emplacements accolés. Chaque emplacement comporte une table, deux chaises, l'accès WIFI et une alimentation électrique en 230 V 10/16 A.\n\nCe tarif comprend 4 repas de midi (2 repas par jour) et 1 soirée de gala par emplacement. Les repas et soirées sont multipliés par le nombre d'emplacements réservés.\n\nLes emplacements sont attribués en fonction des dates d'enregistrement de votre participation, de la date de règlement de la location et des disponibilités. Votre enregistrement n'est effectif que lorsque les arrhes de réservation ont été reçues par notre trésorier.\n\nDès réception de votre règlement, un n° d'enregistrement vous est communiqué. Le plan de la salle et le positionnement des emplacements ne pourront cependant être présentés qu'au tout début des Journées. Voir le règlement de participation en fin de formulaire." },
    { type: 'C', q: "Emplacement standard de 3 m de façade x 2 m de profondeur (6 m²), avec une table, deux chaises, l'accès WIFI et une alimentation électrique 230 V 10/16 A.\nChaque emplacement comprend 4 repas de midi (2 le mercredi, 2 le jeudi) et 1 soirée de gala. Vous pouvez prendre 2 emplacements accolés." },
    { type: '6', id: 'boothSpaces', q: "Nombre d'emplacements contigus", req: true, short: 'Emplacements', bc: true, options: [
      { label: '0', price: 0 }, { label: '1 emplacement 3x2m', price: 1900 },
      { label: '2 emplacements 3x2m soit 6x2m', price: 3800 } ] },

    { type: 'B', q: 'Logistique, arrivée/enregistrement, montage/démontage', info: "LIVRAISON COLIS STANDS : précisez si vous avez l'intention d'envoyer des colis ou du matériel. Les colis pourront être réceptionnés le lundi 15 novembre 2027 de 8h00 à 12h00 et de 14h00 à 17h00, et enlevés le vendredi 19 novembre dans la matinée. Ils devront porter l'étiquette d'adressage fournie.\n\nPARKING : 1 000 places en libre accès.\n\nARRIVÉE ET ENREGISTREMENT : dès votre arrivée, enregistrez-vous à « l'accueil partenaires » ; votre emplacement est indiqué sur le plan général qui vous sera remis.\n\nMONTAGE : mardi 16 novembre 2027 de 15h00 à 18h00, ou mercredi 17 novembre 2027 à partir de 8h00 et devant être terminé pour 10h00.\n\nDÉMONTAGE : jeudi 18 novembre 2027 après la pause de mi-journée, à partir de 15h30, et devant être terminé avant 19h00.\n\nBADGES : des badges seront disponibles dès votre inscription à l'accueil permanent. Le port d'un badge nominatif est obligatoire pour accéder aux locaux des Journées. Pour limiter les coûts et le gaspillage, indiquez le nombre exact de badges à fournir et la liste des noms et prénoms des participants, même pour un passage de courte durée. Les visiteurs de courte durée sont limités à 2 personnes." },
    { type: '7', id: 'delivery', q: "Envisagez-vous d'effectuer une livraison de matériel en amont du congrès ?", req: true, short: 'Livraison en amont', info: "Les colis seront réceptionnés le lundi 15 novembre 2027 (8h00-12h00 et 14h00-17h00) et enlevés le vendredi 19 novembre dans la matinée. Ils devront porter l'étiquette d'adressage fournie.", options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '6', id: 'setupTime', q: "À quelle heure envisagez-vous d'effectuer le montage du stand ?", req: true, short: 'Montage du stand', info: 'Le démontage se fera le jeudi 18 novembre 2027 après la pause de mi-journée, à partir de 15h30, et devra être terminé avant 19h00.', options: [
      { label: 'Non concerné' }, { label: 'Le mardi 16 novembre 2027 de 15h00 à 18h00' },
      { label: 'Le mercredi 17 novembre 2027 à partir de 8h00, devant être terminé pour 10h00' } ] },
    { type: '5', id: 'badges', q: 'Combien de badges ?', req: true, max: 20, short: 'Badges', info: 'Badges nominatifs obligatoires. Merci d\'indiquer le nombre strictement nécessaire (visiteurs de courte durée limités à 2 personnes).' },

    { type: 'A', q: '💰 Participations Financières' },
    { type: 'B', q: 'Cocktail de Bienvenue (mercredi 17 novembre 2027)', info: "Le mercredi 17 novembre 2027 vers 12h00, un cocktail est offert, à l'issue duquel sera servi le repas de midi.\n\nUne participation financière de votre part à ce cocktail est la bienvenue, aussi modeste soit-elle. La publicité en est assurée sur le programme remis aux visiteurs et congressistes lors de leur enregistrement." },
    { type: '7', id: 'cocktailParticipation', q: 'Souhaitez-vous être associé au financement du cocktail de bienvenue ?', req: true, short: 'Participation cocktail', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'cocktailAmount', q: 'Quel montant ?', req: true, short: 'Cocktail de bienvenue', bc: true, condId: 'cocktailParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Pauses', info: "Les emplacements de pause, qui facilitent la communication et les échanges entre congressistes, visiteurs et partenaires, sont répartis dans l'espace d'exposition. Les pauses durent environ trois quarts d'heure.\n\nSi vous participez financièrement à ces pauses, une plaquette avec votre raison sociale sera posée sur les différents emplacements prévus." },
    { type: '7', id: 'pauseParticipation', q: "Souhaitez-vous être associé au financement d'une des pauses ?", req: true, short: 'Participation pause', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'pauseAmount', q: 'Quel montant ?', req: true, short: 'Pause', bc: true, condId: 'pauseParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Soirée Terroir du mercredi 17 novembre 2027', info: 'Nous proposons aux congressistes et aux partenaires de se retrouver pour une soirée conviviale, en toute simplicité, autour de spécialités locales, pour une participation de 33 € par personne.\n\nPour une bonne organisation, il est primordial de connaître précisément le nombre de participants : indiquez le nombre exact de repas souhaités et informez-nous de toute modification au plus tard le vendredi 12 novembre.\n\nVous pouvez aussi participer au financement de tout ou partie de cette soirée.' },
    { type: '7', id: 'terroirParticipation', q: 'Souhaitez-vous être associé au financement de la soirée du terroir ?', req: true, short: 'Participation soirée terroir', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'terroirAmount', q: 'Quel montant ?', req: true, short: 'Soirée Terroir (financement)', bc: true, condId: 'terroirParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Soirée de Gala du jeudi 18 novembre 2027', info: "La réservation d'un emplacement comprend une soirée de gala (repas et animation). Les soirées incluses sont multipliées par le nombre d'emplacements réservés. Des soirées complémentaires peuvent être attribuées au tarif de 65 €.\n\nLes invitations obtenues gratuitement avec la location d'un ou deux emplacements ne sont pas cessibles : elles sont strictement réservées aux partenaires. Seules les invitations supplémentaires payantes peuvent être cédées ou offertes ; il appartient au partenaire de préciser si elles sont destinées à des invités.\n\nLa soirée de gala permet aux partenaires et congressistes de se rencontrer dans un cadre différent et une ambiance conviviale. Toute participation complémentaire, aussi modeste soit-elle, est la bienvenue (repas, animations ou lieu)." },
    { type: '7', id: 'galaParticipation', q: 'Souhaitez-vous être associé au financement de la soirée de gala ?', req: true, short: 'Participation soirée de gala', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'galaAmount', q: 'Quel montant ?', req: true, short: 'Soirée de Gala (financement)', bc: true, condId: 'galaParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Lot pour les stagiaires les plus assidus', info: "Les questionnaires de contrôle des connaissances sont rendus attractifs et ludiques : les congressistes les plus assidus sont récompensés par des lots remis lors de la soirée de gala.\n\nVous pouvez nous aider à les valoriser, soit en fournissant un lot (à nous remettre le mercredi 17 novembre 2027 au plus tard ; indiquez-en le prix approximatif), soit par une participation financière à l'achat de ces lots." },
    { type: '7', id: 'providePrize', q: 'Seriez-vous intéressé par la fourniture d\'un lot récompensant les stagiaires les plus assidus ?', req: true, short: 'Fourniture d\'un lot', info: 'Lot à nous remettre le mercredi 17 novembre 2027 au plus tard.', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'prizeValue', q: 'Valeur approximative du lot fourni', short: 'Lot fourni (valeur)', bc: true, condId: 'providePrize', condVal: 'Oui' },
    { type: '7', id: 'prizeParticipation', q: 'Seriez-vous intéressé par une participation financière à un lot ?', req: true, short: 'Participation à un lot', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'prizeParticipationAmount', q: 'Quel montant ?', req: true, short: 'Participation financière lot', bc: true, condId: 'prizeParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Frais Étudiants', info: "Nous invitons gratuitement des étudiants de diverses écoles et universités, qui poursuivent leurs études dans les métiers de la technologie et de l'ingénierie biomédicale.\n\nVous pouvez participer à leurs frais par une participation financière (non déductible des impôts)." },
    { type: '7', id: 'studentFeesParticipation', q: 'Désirez-vous participer aux frais des étudiants invités ?', req: true, short: 'Participation frais étudiants', info: 'Participation non déductible des impôts.', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'studentFeesAmount', q: 'Quel montant ?', req: true, short: 'Frais étudiants', bc: true, condId: 'studentFeesParticipation', condVal: 'Oui' },

    { type: 'A', q: '🍽️ Repas de midi et Soirées Dînatoires' },
    { type: 'B', q: 'Repas de Midi', info: "4 repas de midi (2 repas par jour) sont inclus par emplacement de 3 m x 2 m ; ils sont multipliés par le nombre d'emplacements réservés. Vous pouvez prendre des repas supplémentaires au tarif de 36 €.\n\nSur demande préalable, des repas avec régime spécifique sont possibles : le repas spécifique est un repas végétalien (sans viande, poisson, fruits de mer, œufs, produits laitiers, miel, gélatine). Indiquez le nombre concerné par repas.\n\nCes repas étant élaborés par un traiteur, nous devons lui communiquer précisément le nombre de repas pour éviter manques et gaspillage. Indiquez le nombre exact de repas pris chaque jour et informez-nous de toute modification au plus tard le vendredi 19 novembre." },
    { type: 'C', q: "Le tarif de l'emplacement comprend 2 repas par jour (1 emplacement = 2 repas, 2 emplacements = 4 repas). Nombre exact de repas à communiquer au plus tard le 15 octobre 2027." },
    { type: 'E', q: 'Mercredi 17 novembre 2027 - midi' },
    { type: '5', id: 'wedIncludedMeals', q: 'Repas inclus utilisés', short: 'Repas inclus mercredi midi' },
    { type: '10', id: 'lunchWednesday', q: 'Repas supplémentaires payants', price: 36, max: 10, short: 'Repas suppl. mercredi midi', bc: true },
    { type: 'E', q: 'Jeudi 18 novembre 2027 - midi' },
    { type: '5', id: 'thuIncludedMeals', q: 'Repas inclus utilisés', short: 'Repas inclus jeudi midi' },
    { type: '10', id: 'lunchThursday', q: 'Repas supplémentaires payants', price: 36, max: 10, short: 'Repas suppl. jeudi midi', bc: true },

    { type: 'B', q: 'Soirée du Terroir du mercredi 17 novembre 2027', info: 'Nous proposons aux congressistes et aux partenaires de se retrouver pour une soirée conviviale, en toute simplicité, autour de spécialités locales, pour une participation de 33 € par personne.\n\nPour une bonne organisation, il est primordial de connaître précisément le nombre de participants : indiquez le nombre exact de repas souhaités et informez-nous de toute modification au plus tard le vendredi 12 novembre.\n\nVous pouvez aussi participer au financement de tout ou partie de cette soirée.' },
    { type: '10', id: 'terroirDinner', q: 'Nombre de repas souhaités pour la soirée terroir', price: 33, max: 10, short: 'Repas soirée Terroir', bc: true },

    { type: 'B', q: 'Soirée de Gala du jeudi 18 novembre 2027', info: "La réservation d'un emplacement comprend une soirée de gala (repas et animation). Les soirées incluses sont multipliées par le nombre d'emplacements réservés. Des soirées complémentaires peuvent être attribuées au tarif de 65 €.\n\nLes invitations obtenues gratuitement avec la location d'un ou deux emplacements ne sont pas cessibles : elles sont strictement réservées aux partenaires. Seules les invitations supplémentaires payantes peuvent être cédées ou offertes ; il appartient au partenaire de préciser si elles sont destinées à des invités.\n\nLa soirée de gala permet aux partenaires et congressistes de se rencontrer dans un cadre différent et une ambiance conviviale. Toute participation complémentaire, aussi modeste soit-elle, est la bienvenue (repas, animations ou lieu)." },
    { type: '5', id: 'galaFreeEntries', q: "Nombre d'entrées gratuites utilisées", short: 'Entrées gala incluses', bc: true, info: 'Une entrée par emplacement. Ces invitations ne sont pas cessibles.' },
    { type: '10', id: 'galaExtraEntries', q: "Nombre d'entrées supplémentaires", price: 65, max: 10, short: 'Entrées gala suppl.', bc: true },

    { type: 'B', q: 'Régimes Spécifiques', info: "4 repas de midi (2 repas par jour) sont inclus par emplacement de 3 m x 2 m ; ils sont multipliés par le nombre d'emplacements réservés. Vous pouvez prendre des repas supplémentaires au tarif de 36 €.\n\nSur demande préalable, des repas avec régime spécifique sont possibles : le repas spécifique est un repas végétalien (sans viande, poisson, fruits de mer, œufs, produits laitiers, miel, gélatine). Indiquez le nombre concerné par repas.\n\nCes repas étant élaborés par un traiteur, nous devons lui communiquer précisément le nombre de repas pour éviter manques et gaspillage. Indiquez le nombre exact de repas pris chaque jour et informez-nous de toute modification au plus tard le vendredi 19 novembre." },
    { type: 'C', q: 'Le repas spécifique est un repas végétalien (sans viande, poisson, fruits de mer, œufs, produits laitiers, miel, gélatine). Indiquez le nombre de repas végétaliens pour chaque repas.' },
    { type: '5', id: 'wedVegan', q: 'Mercredi midi', short: 'Végétalien - mercredi midi', bc: true },
    { type: '5', id: 'thuVegan', q: 'Jeudi midi', short: 'Végétalien - jeudi midi', bc: true },
    { type: '5', id: 'terroirVegan', q: 'Soirée Terroir', short: 'Végétalien - soirée terroir', bc: true },
    { type: '5', id: 'galaVegan', q: 'Soirée de Gala', short: 'Végétalien - soirée de gala', bc: true },

    { type: 'A', q: '📄 Documents, Fournitures et Services' },
    { type: 'B', q: 'Documents Publicitaires', info: "Si vous désirez une insertion de documents dans les sacoches des congressistes (200 sacoches), merci de nous les faire parvenir pour le vendredi 12 novembre 2027 au plus tard, avec l'étiquette d'adressage fournie.\n\nTARIFS : avec stand 250 €, sans stand 500 €." },
    { type: '7', id: 'adDocuments', q: "Êtes-vous intéressé par l'insertion de documents publicitaires dans les sacoches (200 congressistes) ?", req: true, short: 'Documents publicitaires', bc: true, info: 'Documents à nous faire parvenir pour le vendredi 12 novembre 2027 au plus tard.', options: [ { label: 'Oui', price: 250 }, { label: 'Non', price: 0 } ] },

    { type: 'B', q: 'Fournitures', info: "Si vous acceptez de nous fournir des sacoches, des stylos et/ou des blocs-notes (quantité : 200), merci de nous les envoyer pour le vendredi 12 novembre 2027 au plus tard, avec l'étiquette d'adressage fournie." },
    { type: 'C', q: 'Fournitures à nous envoyer pour le vendredi 12 novembre 2027 au plus tard.' },
    { type: '7', id: 'provideBags', q: 'Pouvez-vous nous fournir 200 sacoches ?', req: true, short: 'Fourniture 200 sacoches', bc: true, options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '7', id: 'provideNotepads', q: 'Pouvez-vous nous fournir 200 blocs-notes ?', req: true, short: 'Fourniture 200 blocs-notes', bc: true, options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '7', id: 'providePens', q: 'Pouvez-vous nous fournir 200 stylos ?', req: true, short: 'Fourniture 200 stylos', bc: true, options: [ { label: 'Oui' }, { label: 'Non' } ] },

    { type: 'B', q: 'Contrôle des Connaissances', info: "Des questionnaires de contrôle des connaissances portant sur votre société, vos produits ou vos services sont proposés aux congressistes via notre application. Ils contribuent à faire connaître votre société et surtout à l'évaluation technologique des congressistes. Ils permettent aussi de répartir les congressistes de façon homogène sur le salon.\n\nNous vous demandons de proposer 4 questions et leurs réponses sous forme de QCM (plusieurs bonnes réponses possibles). Veillez à la cohérence entre questions et réponses : des interprétations ou réponses erronées sont parfois commises.\n\nVos propositions doivent nous parvenir le plus rapidement possible, avant le vendredi 22 octobre 2027, via le lien dédié.\n\nCes questionnaires augmentent significativement les passages sur votre stand : une majorité de congressistes y viendront au moins une fois sur les 2 jours. Les plus assidus sont récompensés par des lots remis lors de la soirée de gala." },
    { type: '7', id: 'knowledgeQuestions', q: 'Pouvez-vous nous fournir 4 questions et réponses servant à la réalisation des questionnaires de contrôle de connaissances ?', req: true, short: '4 questions QCM', info: 'Ces questionnaires augmentent le passage des stagiaires sur votre stand. Nous vous fournirons ultérieurement le lien pour saisir les questions (avant le vendredi 22 octobre 2027).', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '7', id: 'standGame', q: 'Réaliserez-vous un jeu sur votre stand ?', req: true, short: 'Jeu sur le stand', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '6', id: 'prizeDistribution', q: 'La remise du lot se fera-t-elle à la pause du jeudi 18 novembre après-midi ou lors de la soirée de gala ?', short: 'Remise du lot', condId: 'standGame', condVal: 'Oui', options: [
      { label: 'Pause du jeudi après-midi' }, { label: 'Soirée de gala' } ] },

    { type: 'B', q: 'Atelier', info: "Vous pouvez réaliser un atelier technique lors de ces journées. Les ateliers sont à différencier des conférences : ils se tiennent les mercredi 17 et jeudi 18 novembre 2027, en même temps que les conférences.\n\nUn atelier dure 45 minutes par session, pour un groupe d'environ 10 à 15 participants. Plusieurs sessions sont possibles selon les demandes des congressistes, les salles disponibles et le nombre de partenaires intéressés.\n\nSi les demandes dépassent les sessions possibles, nous privilégierons :\n- les partenaires n'ayant pas eu l'occasion d'en réaliser récemment ;\n- les thèmes les moins souvent abordés, orientés technique biomédicale et/ou pratique médicale.\n\nLes ateliers sont validés par le comité technique de formation de l'AAMB dans le cadre de la certification QUALIOPI. Ils ne sont pas des lieux de promotion ou de présentation commerciale, mais servent exclusivement à compléter la connaissance pratique et technique des congressistes.\n\nL'inscription des congressistes se fait exclusivement via l'AAMB, qui peut refuser un participant si elle estime le groupe complet. Tables, chaises et alimentation électrique sont fournies ; le matériel pédagogique (documentation, ordinateur, projecteur…) est à votre charge.\n\nL'atelier étant une prestation gratuite proposée aux partenaires prenant un stand, il ne pourra donner lieu à aucun remboursement ou dédommagement s'il ne pouvait avoir lieu." },
    { type: '7', id: 'workshopInterest', q: 'Seriez-vous intéressé pour animer un atelier technique durant les journées ? (15 personnes max)', req: true, short: 'Animation atelier', info: 'Sessions de 45 minutes, les mercredi 17 et jeudi 18 novembre 2027. Les ateliers sont validés par le comité technique de formation de l\'AAMB (QUALIOPI) et ne doivent pas être des présentations commerciales.', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '1', id: 'workshopTheme', q: 'Thème abordé', short: "Thème de l'atelier", condId: 'workshopInterest', condVal: 'Oui' },

    { type: 'A', q: '📜 Règlement de participation' },
    { type: 'B', q: 'Règlement de participation et règlements financiers' },
    { type: 'F', q: "**Important** : il est convenu, d'un commun accord entre l'AAMB et la société ci-dessus nommée, le respect des engagements pris lors de l'inscription, et notamment le paiement intégral des sommes dues à l'association dans les délais définis." },
    { type: 'F', q: "Pour 2027, les tarifs de location d'un emplacement sont fixés comme suit (une inscription validée suppose la réception d'une convention intégralement complétée et d'un acompte de 500 € TTC) :\n- Taille d'un emplacement : 3 m x 2 m\n- Tarif par emplacement : 1 900 €\n- Mobilier : 1 table, 2 chaises\n- Repas de midi et soirées de gala : 4 repas, 1 entrée gala" },
    { type: 'F', q: "Toute inscription reçue avant le 1er mai 2027 bénéficiera d'une remise de 200 € sur la totalité de la facture. La location comprend également la fourniture de l'alimentation électrique et l'accès au WIFI." },
    { type: 'F', q: "L'AAMB et l'organisateur des journées ne pourront être tenus pour responsables des problèmes survenant sur le matériel exposé pendant ces journées, l'exposant s'engageant à assurer la surveillance des dispositifs médicaux sur son stand lors de la manifestation. En parallèle, l'organisateur s'engage à la surveillance des locaux d'exposition, dès la fermeture du salon jusqu'à sa réouverture le lendemain matin, tout au long de la manifestation." },
    { type: 'F', q: "Dès réception de la convention signée, le trésorier adresse une facture à la société partenaire et lui communique le n° d'enregistrement. En l'absence du versement de 500 € par stand dans les 15 jours suivant l'envoi de la convention, le stand est libéré et l'AAMB se réserve la possibilité, sans information préalable, de l'attribuer à un autre partenaire." },
    { type: 'F', q: "De même, si le solde de la location du ou des stands n'est pas effectué le 30 septembre 2027, la réservation n'est plus garantie et le ou les emplacements pourront être réaffectés à d'autres partenaires. Dans ce cas, les montants engagés seront intégralement conservés par l'association à titre de dédommagement et de frais de gestion, que le ou les emplacements concernés aient ou non été réattribués." },
    { type: 'F', q: "Compte tenu du nombre d'emplacements et de partenaires, nous vous demandons de renvoyer ce document de réservation le plus rapidement possible. Le nombre de repas doit être connu pour le 15 octobre au plus tard et intégralement réglé à cette même date. Après cette date, la fourniture de repas supplémentaires n'est plus garantie et dépendra des possibilités du traiteur." },
    { type: 'F', q: "Bien que l'AAMB se réserve le choix du positionnement physique des stands, l'ordre d'inscription des partenaires est pris en compte pour l'attribution des emplacements." },
    { type: 'F', q: "Pour les réservations, le versement de 500,00 € TTC doit être fait dans les 15 jours suivant l'envoi de la convention, et le solde versé avant le 1er septembre 2027. Toute inscription après le 1er septembre 2027 sera conditionnée d'une part à la disponibilité d'un emplacement, et d'autre part au versement intégral de l'ensemble des prestations demandées (stand, branchement, repas, etc.)." },
    { type: 'F', q: "En cas d'annulation d'une réservation d'un ou plusieurs emplacements, la société sera redevable à l'AAMB selon les modalités suivantes :\n- annulation avant le 30 juin 2027 : aucune somme n'est due et l'AAMB rembourse le montant déjà engagé, repas réservés inclus ;\n- annulation entre le 1er juillet et le 31 août 2027 : la société reste redevable de 500 € par emplacement ; si un montant supérieur a été réglé, l'AAMB rembourse la différence ainsi que les sommes versées au titre des repas ;\n- annulation entre le 1er et le 30 septembre 2027 : l'intégralité de la réservation est due, et seuls les montants engagés au titre des repas ou de prestations complémentaires sont remboursés ;\n- à compter du 1er octobre 2027 : plus aucun remboursement, que ce soit au titre de la location d'emplacements, des repas ou des prestations complémentaires." },
    { type: 'F', q: "En cas d'annulation d'une réservation d'emplacement(s), la société est informée que les emplacements concernés sont susceptibles d'être immédiatement et irrémédiablement attribués à un autre partenaire, sans préjudice des montants dont elle reste redevable." },
    { type: 'F', q: "Une facture intermédiaire peut être obtenue sur demande à réception des arrhes. Toute la facturation est dématérialisée : il est donc nécessaire de disposer d'un contact clairement identifié." },
    { type: 'F', q: "L'AAMB est une association à but non lucratif, gérée par des techniciens biomédicaux bénévoles. Elle doit faire face aux dépenses d'organisation bien avant le début des Journées Techniques Biomédicales. Merci de participer à la réussite de notre organisation annuelle.\n\nL'association AAMB est reconnue organisme de formation, possède un code APE, est référencée DATADOCK et certifiée QUALIOPI - Actions de formation. Sa trésorerie est établie et contrôlée, selon les règles en vigueur, par un expert-comptable." },
    { type: 'F', q: "Nous vous remercions pour votre participation et votre implication dans le bon déroulement et la réussite de ces Journées. La qualité du contact avec les techniciens et l'ambiance sérieuse mais néanmoins conviviale vous sont en grande partie dues. Continuons dans cette voie !" },
    { type: 'B', q: 'Acceptation' },
    { type: '8', id: 'reglementAccepte', q: 'Validation du règlement', req: true, short: 'Règlement de participation', options: [ { label: "J'ai pris connaissance du règlement de participation et des règlements financiers, et je l'accepte" } ] },
    { type: 'B', q: "Droit à l'image (RGPD)", info: "L'acceptation de ces conditions est une condition de participation : l'AAMB ne prévoit pas d'éviter de photographier ou de filmer certaines personnes, ni de flouter les images. Conformément au RGPD, toute personne conserve la possibilité de demander ultérieurement le retrait d'une image publiée la concernant, en écrivant à jtb.partenaire@aamb.asso.fr." },
    { type: 'C', q: "Des photographies et des vidéos seront réalisées tout au long des Journées Techniques Biomédicales (stands, conférences, ateliers, repas et soirées). En vous inscrivant, vous acceptez que les personnes de votre société présentes à l'événement soient photographiées et filmées, et que ces images soient utilisées sans contrepartie par l'AAMB pour sa communication : site internet, réseaux sociaux, Journal de l'AAMB, lettres d'information, présentations et supports de promotion des prochaines éditions. L'acceptation de ces conditions est obligatoire pour participer. Il appartient à la société inscrite d'en informer les personnes qu'elle envoie ; toute personne qui refuse ces conditions doit être remplacée." },
    { type: '8', id: 'droitImage', q: "Autorisation d'utilisation des images", req: true, short: "Droit à l'image", options: [ { label: "J'accepte, pour moi-même et pour les personnes de ma société présentes à l'événement, d'être photographiés et filmés, et que ces images soient utilisées par l'AAMB dans ses publications et supports de communication. Je m'engage à en informer ces personnes avant l'événement et à ne faire participer que des personnes qui acceptent ces conditions." } ] }
  ]
};
