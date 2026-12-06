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
    repasInclusMercredi: 2,
    repasInclusJeudi: 2,
    galaInclus: 1,
    prixDocsSansStand: 500,
    remiseAnticipee: 200,
    dateLimiteRemise: '2027-05-01',
    libelleRemise: 'Remise inscription avant le 1er mai 2027',
    mentionPaiement: "Pour l'enregistrement de votre inscription, merci d'effectuer un premier versement de 500,00 € TTC dans les 15 jours suivant l'inscription (virement à privilégier).",
    texteCachet: "Cachet de l'entreprise (à apposer et signer)"
  },
  rows: [
    { type: 'A', q: '📋 Informations Générales' },
    { type: 'B', q: 'Identité de la Société' },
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
    { type: '1', id: 'decisionMakerName', q: 'Prénom NOM', req: true, short: 'Responsable', bc: true },
    { type: '4', id: 'decisionMakerPhone', q: 'Téléphone', req: true, short: 'Tél. responsable' },
    { type: '3', id: 'decisionMakerEmail', q: 'Adresse email', req: true, short: 'Email responsable' },

    { type: 'B', q: 'Facturation' },
    { type: '2', id: 'billingAddress', q: 'Adresse postale de facturation', req: true, short: 'Adresse de facturation', bc: true },
    { type: 'B', q: 'Référent facturation' },
    { type: '1', id: 'billingContactName', q: 'Prénom NOM', req: true, short: 'Référent facturation', bc: true },
    { type: '4', id: 'billingContactPhone', q: 'Téléphone', req: true, short: 'Tél. référent' },
    { type: '3', id: 'billingContactEmail', q: 'Adresse email (comptabilité)', req: true, short: 'Email comptabilité', bc: true },

    { type: 'B', q: 'Représentants de votre société présents durant les journées' },
    { type: '11', id: 'rep', q: 'Représentants', max: 10, short: 'Représentants' },
    { type: '2', id: 'otherPeople', q: 'Autres personnes présentes sur le stand', short: 'Autres personnes sur le stand', info: 'Prénom NOM, une personne par ligne.' },

    { type: 'A', q: '📍 Emplacements et Logistique' },
    { type: 'B', q: 'Emplacements' },
    { type: 'C', q: "Emplacement standard de 3 m de façade x 2 m de profondeur (6 m²), avec une table, deux chaises, l'accès WIFI et une alimentation électrique 230 V 10/16 A.\nChaque emplacement comprend 4 repas de midi (2 le mercredi, 2 le jeudi) et 1 soirée de gala. Vous pouvez prendre 2 emplacements accolés." },
    { type: '6', id: 'boothSpaces', q: "Nombre d'emplacements contigus", req: true, short: 'Emplacements', bc: true, options: [
      { label: '0', price: 0 }, { label: '1 emplacement 3x2m', price: 1900 },
      { label: '2 emplacements 3x2m soit 6x2m', price: 3800 } ] },

    { type: 'B', q: 'Logistique, arrivée/enregistrement, montage/démontage' },
    { type: '7', id: 'delivery', q: "Envisagez-vous d'effectuer une livraison de matériel en amont du congrès ?", req: true, short: 'Livraison en amont', info: "Les colis seront réceptionnés le lundi 15 novembre 2027 (8h00-12h00 et 14h00-17h00) et enlevés le vendredi 19 novembre dans la matinée. Ils devront porter l'étiquette d'adressage fournie.", options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '6', id: 'setupTime', q: "À quelle heure envisagez-vous d'effectuer le montage du stand ?", req: true, short: 'Montage du stand', info: 'Le démontage se fera le jeudi 18 novembre 2027 après la pause de mi-journée, à partir de 15h30, et devra être terminé avant 19h00.', options: [
      { label: 'Non concerné' }, { label: 'Le mardi 16 novembre 2027 de 15h00 à 18h00' },
      { label: 'Le mercredi 17 novembre 2027 à partir de 8h00, devant être terminé pour 10h00' } ] },
    { type: '5', id: 'badges', q: 'Combien de badges ?', req: true, max: 20, short: 'Badges', info: 'Badges nominatifs obligatoires. Merci d\'indiquer le nombre strictement nécessaire (visiteurs de courte durée limités à 2 personnes).' },

    { type: 'A', q: '💰 Participations Financières' },
    { type: 'B', q: 'Cocktail de Bienvenue (mercredi 17 novembre 2027)' },
    { type: '7', id: 'cocktailParticipation', q: 'Souhaitez-vous être associé au financement du cocktail de bienvenue ?', req: true, short: 'Participation cocktail', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'cocktailAmount', q: 'Quel montant ?', req: true, short: 'Cocktail de bienvenue', bc: true, condId: 'cocktailParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Pauses' },
    { type: '7', id: 'pauseParticipation', q: "Souhaitez-vous être associé au financement d'une des pauses ?", req: true, short: 'Participation pause', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'pauseAmount', q: 'Quel montant ?', req: true, short: 'Pause', bc: true, condId: 'pauseParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Soirée Terroir du mercredi 17 novembre 2027' },
    { type: '7', id: 'terroirParticipation', q: 'Souhaitez-vous être associé au financement de la soirée du terroir ?', req: true, short: 'Participation soirée terroir', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'terroirAmount', q: 'Quel montant ?', req: true, short: 'Soirée Terroir (financement)', bc: true, condId: 'terroirParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Soirée de Gala du jeudi 18 novembre 2027' },
    { type: '7', id: 'galaParticipation', q: 'Souhaitez-vous être associé au financement de la soirée de gala ?', req: true, short: 'Participation soirée de gala', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'galaAmount', q: 'Quel montant ?', req: true, short: 'Soirée de Gala (financement)', bc: true, condId: 'galaParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Lot pour les stagiaires les plus assidus' },
    { type: '7', id: 'providePrize', q: 'Seriez-vous intéressé par la fourniture d\'un lot récompensant les stagiaires les plus assidus ?', req: true, short: 'Fourniture d\'un lot', info: 'Lot à nous remettre le mercredi 17 novembre 2027 au plus tard.', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'prizeValue', q: 'Valeur approximative du lot fourni', short: 'Lot fourni (valeur)', bc: true, condId: 'providePrize', condVal: 'Oui' },
    { type: '7', id: 'prizeParticipation', q: 'Seriez-vous intéressé par une participation financière à un lot ?', req: true, short: 'Participation à un lot', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'prizeParticipationAmount', q: 'Quel montant ?', req: true, short: 'Participation financière lot', bc: true, condId: 'prizeParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Frais Étudiants' },
    { type: '7', id: 'studentFeesParticipation', q: 'Désirez-vous participer aux frais des étudiants invités ?', req: true, short: 'Participation frais étudiants', info: 'Participation non déductible des impôts.', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'studentFeesAmount', q: 'Quel montant ?', req: true, short: 'Frais étudiants', bc: true, condId: 'studentFeesParticipation', condVal: 'Oui' },

    { type: 'A', q: '🍽️ Repas de midi et Soirées Dînatoires' },
    { type: 'B', q: 'Repas de Midi' },
    { type: 'C', q: "Le tarif de l'emplacement comprend 2 repas par jour (1 emplacement = 2 repas, 2 emplacements = 4 repas). Nombre exact de repas à communiquer au plus tard le 15 octobre 2027." },
    { type: 'E', q: 'Mercredi 17 novembre 2027 - midi' },
    { type: '5', id: 'wedIncludedMeals', q: 'Repas inclus utilisés', short: 'Repas inclus mercredi midi' },
    { type: '10', id: 'lunchWednesday', q: 'Repas supplémentaires payants', price: 36, max: 10, short: 'Repas suppl. mercredi midi', bc: true },
    { type: 'E', q: 'Jeudi 18 novembre 2027 - midi' },
    { type: '5', id: 'thuIncludedMeals', q: 'Repas inclus utilisés', short: 'Repas inclus jeudi midi' },
    { type: '10', id: 'lunchThursday', q: 'Repas supplémentaires payants', price: 36, max: 10, short: 'Repas suppl. jeudi midi', bc: true },

    { type: 'B', q: 'Soirée du Terroir du mercredi 17 novembre 2027' },
    { type: '10', id: 'terroirDinner', q: 'Nombre de repas souhaités pour la soirée terroir', price: 33, max: 10, short: 'Repas soirée Terroir', bc: true },

    { type: 'B', q: 'Soirée de Gala du jeudi 18 novembre 2027' },
    { type: '5', id: 'galaFreeEntries', q: "Nombre d'entrées gratuites utilisées", short: 'Entrées gala incluses', bc: true, info: 'Une entrée par emplacement. Ces invitations ne sont pas cessibles.' },
    { type: '10', id: 'galaExtraEntries', q: "Nombre d'entrées supplémentaires", price: 65, max: 10, short: 'Entrées gala suppl.', bc: true },

    { type: 'B', q: 'Régimes Spécifiques' },
    { type: 'C', q: 'Le repas spécifique est un repas végétalien (sans viande, poisson, fruits de mer, œufs, produits laitiers, miel, gélatine). Indiquez le nombre de repas végétaliens pour chaque repas.' },
    { type: '5', id: 'wedVegan', q: 'Mercredi midi', short: 'Végétalien - mercredi midi', bc: true },
    { type: '5', id: 'thuVegan', q: 'Jeudi midi', short: 'Végétalien - jeudi midi', bc: true },
    { type: '5', id: 'terroirVegan', q: 'Soirée Terroir', short: 'Végétalien - soirée terroir', bc: true },
    { type: '5', id: 'galaVegan', q: 'Soirée de Gala', short: 'Végétalien - soirée de gala', bc: true },

    { type: 'A', q: '📄 Documents, Fournitures et Services' },
    { type: 'B', q: 'Documents Publicitaires' },
    { type: '7', id: 'adDocuments', q: "Êtes-vous intéressé par l'insertion de documents publicitaires dans les sacoches (200 congressistes) ?", req: true, short: 'Documents publicitaires', bc: true, info: 'Documents à nous faire parvenir pour le vendredi 12 novembre 2027 au plus tard.', options: [ { label: 'Oui', price: 250 }, { label: 'Non', price: 0 } ] },

    { type: 'B', q: 'Fournitures' },
    { type: 'C', q: 'Fournitures à nous envoyer pour le vendredi 12 novembre 2027 au plus tard.' },
    { type: '7', id: 'provideBags', q: 'Pouvez-vous nous fournir 200 sacoches ?', req: true, short: 'Fourniture 200 sacoches', bc: true, options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '7', id: 'provideNotepads', q: 'Pouvez-vous nous fournir 200 blocs-notes ?', req: true, short: 'Fourniture 200 blocs-notes', bc: true, options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '7', id: 'providePens', q: 'Pouvez-vous nous fournir 200 stylos ?', req: true, short: 'Fourniture 200 stylos', bc: true, options: [ { label: 'Oui' }, { label: 'Non' } ] },

    { type: 'B', q: 'Contrôle des Connaissances' },
    { type: '7', id: 'knowledgeQuestions', q: 'Pouvez-vous nous fournir 4 questions et réponses servant à la réalisation des questionnaires de contrôle de connaissances ?', req: true, short: '4 questions QCM', info: 'Ces questionnaires augmentent le passage des stagiaires sur votre stand. Nous vous fournirons ultérieurement le lien pour saisir les questions (avant le vendredi 22 octobre 2027).', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '7', id: 'standGame', q: 'Réaliserez-vous un jeu sur votre stand ?', req: true, short: 'Jeu sur le stand', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '6', id: 'prizeDistribution', q: 'La remise du lot se fera-t-elle à la pause du jeudi 18 novembre après-midi ou lors de la soirée de gala ?', short: 'Remise du lot', condId: 'standGame', condVal: 'Oui', options: [
      { label: 'Pause du jeudi après-midi' }, { label: 'Soirée de gala' } ] },

    { type: 'B', q: 'Atelier' },
    { type: '7', id: 'workshopInterest', q: 'Seriez-vous intéressé pour animer un atelier technique durant les journées ? (15 personnes max)', req: true, short: 'Animation atelier', info: 'Sessions de 45 minutes, les mercredi 17 et jeudi 18 novembre 2027. Les ateliers sont validés par le comité technique de formation de l\'AAMB (QUALIOPI) et ne doivent pas être des présentations commerciales.', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '1', id: 'workshopTheme', q: 'Thème abordé', short: "Thème de l'atelier", condId: 'workshopInterest', condVal: 'Oui' }
  ]
};
