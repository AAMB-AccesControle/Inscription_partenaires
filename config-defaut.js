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
  version: 'defaut-v1',
  params: {
    titre: 'AAMB - JTB 2026 - Besançon',
    sousTitre: "Formulaire d'Inscription Partenaire/Exposant",
    nomEvenement: 'AAMB - Journées Techniques Biomédicales 2026',
    lieuDates: 'Besançon - 17, 18 et 19 novembre 2026',
    association: 'AAMB - Association des Agents de Maintenance Biomédicale',
    emailContact: 'jtb.partenaire@aamb.asso.fr',
    repasInclusMercredi: 2,
    repasInclusJeudi: 2,
    galaInclus: 1,
    prixDocsSansStand: 500,
    texteCachet: "Cachet de l'entreprise (à apposer et signer)"
  },
  rows: [
    { type: 'A', q: '📋 Informations Générales' },
    { type: 'B', q: 'Identité de la Société' },
    { type: '1', id: 'companyName', q: 'Nom de la société', req: true, short: 'Société', bc: true },
    { type: '8', id: 'quality', q: 'Qualité', req: true, options: [
      { label: 'Autre' }, { label: 'Distributeur' }, { label: 'Fabricant/Constructeur' },
      { label: 'Maintenance & Contrôle' }, { label: 'Service' } ] },
    { type: '8', id: 'sector', q: "Secteurs d'activités", req: true, short: "Secteurs d'activités", options: [
      { label: 'Accessoires/Câbles/Consommables/Etiquetage' }, { label: 'Appareils de mesures' },
      { label: 'Batterie' }, { label: 'Bras/Table opératoire/Scialytique' },
      { label: 'Désinfection/Stérilisation' }, { label: 'Endoscopie' },
      { label: 'Exploration fonctionnelle' }, { label: 'Humanitaire' },
      { label: 'Imagerie Médicale' }, { label: 'Instrumentation de chirurgie' },
      { label: 'Laboratoire' }, { label: 'Maintenances' }, { label: 'Métrologie' },
      { label: 'Monitorage' }, { label: 'Odontologie' }, { label: 'Optique/lampes' },
      { label: 'Perfusion' }, { label: 'Réchauffement patient' }, { label: 'Ventilation' },
      { label: 'Autres' } ] },

    { type: 'B', q: 'Responsable Décisionnel' },
    { type: '1', id: 'decisionMakerName', q: 'NOM et Prénom', req: true, short: 'Responsable', bc: true },
    { type: '4', id: 'decisionMakerPhone', q: 'Téléphone', req: true, short: 'Tél. responsable' },
    { type: '3', id: 'decisionMakerEmail', q: 'Adresse email', req: true, short: 'Email responsable' },

    { type: 'B', q: 'Facturation' },
    { type: '2', id: 'billingAddress', q: 'Adresse postale de facturation', req: true, short: 'Adresse de facturation', bc: true },
    { type: 'B', q: 'Référent facturation' },
    { type: '1', id: 'billingContactName', q: 'NOM et Prénom', req: true, short: 'Référent facturation', bc: true },
    { type: '4', id: 'billingContactPhone', q: 'Téléphone', req: true, short: 'Tél. référent' },
    { type: '3', id: 'billingContactEmail', q: 'Adresse email', req: true, short: 'Email référent' },

    { type: 'B', q: 'Personnes représentant votre société durant les journées' },
    { type: '11', id: 'rep', q: 'Représentants', max: 10, short: 'Représentants' },

    { type: 'A', q: '📍 Emplacements et Logistique' },
    { type: 'B', q: 'Emplacements' },
    { type: 'C', q: "1 emplacement 3x2 m incluant 2 repas mercredi midi et 2 repas jeudi midi ainsi qu'1 soirée de gala.\n2 emplacements 6x2 m incluant 4 repas mercredi midi et 4 repas jeudi midi ainsi que 2 soirées de gala." },
    { type: '6', id: 'boothSpaces', q: "Nombre d'emplacements contigus", req: true, short: 'Emplacements', bc: true, options: [
      { label: '0', price: 0 }, { label: '1 emplacement 3x2m', price: 1800 },
      { label: '2 emplacements 3x2m soit 6x2m', price: 3600 } ] },

    { type: 'B', q: 'Logistique, arrivée/enregistrement, montage/démontage' },
    { type: '7', id: 'delivery', q: "Envisagez-vous d'effectuer une livraison de matériel en amont du congrès ?", req: true, short: 'Livraison en amont', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '6', id: 'setupTime', q: 'A quelle heure envisagez-vous d\'effectuer le montage du stand ?', req: true, short: 'Montage du stand', options: [
      { label: 'Non concerné' }, { label: 'Le mardi 17 novembre 2026 à partir de 15h00' },
      { label: 'Le mercredi 18 novembre 2026, devant être terminé pour 10h00' } ] },
    { type: '5', id: 'badges', q: 'Combien de badges ?', req: true, max: 20, short: 'Badges' },

    { type: 'A', q: '💰 Participations Financières' },
    { type: 'B', q: 'Cocktail de Bienvenue' },
    { type: '7', id: 'cocktailParticipation', q: 'Souhaitez-vous être associé au financement du cocktail de bienvenue ?', req: true, short: 'Participation cocktail', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'cocktailAmount', q: 'Quel montant ?', req: true, short: 'Cocktail de bienvenue', bc: true, condId: 'cocktailParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Pauses' },
    { type: '7', id: 'pauseParticipation', q: "Souhaitez-vous être associé au financement d'une pause ?", req: true, short: 'Participation pause', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'pauseAmount', q: 'Quel montant ?', req: true, short: 'Pause', bc: true, condId: 'pauseParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Soirée Terroir du Mercredi 18 novembre 2026' },
    { type: '7', id: 'terroirParticipation', q: 'Souhaitez-vous être associé au financement de la soirée terroir ?', req: true, short: 'Participation soirée terroir', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'terroirAmount', q: 'Quel montant ?', req: true, short: 'Soirée Terroir (financement)', bc: true, condId: 'terroirParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Soirée de Gala du Jeudi 19 novembre 2026' },
    { type: '7', id: 'galaParticipation', q: 'Souhaitez-vous être associé au financement de la soirée de gala ?', req: true, short: 'Participation soirée de gala', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'galaAmount', q: 'Quel montant ?', req: true, short: 'Soirée de Gala (financement)', bc: true, condId: 'galaParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Frais Étudiants' },
    { type: '7', id: 'studentFeesParticipation', q: 'Souhaitez-vous contribuer au financement des frais étudiants ?', req: true, short: 'Participation frais étudiants', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'studentFeesAmount', q: 'Quel montant ?', req: true, short: 'Frais étudiants', bc: true, condId: 'studentFeesParticipation', condVal: 'Oui' },

    { type: 'B', q: 'Lot pour la Soirée de Gala' },
    { type: '7', id: 'providePrize', q: 'Souhaitez-vous fournir un lot récompensant les stagiaires les plus assidus ?', req: true, short: 'Fourniture d\'un lot', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'prizeValue', q: 'Valeur approximative du lot fourni', short: 'Lot fourni (valeur)', bc: true, condId: 'providePrize', condVal: 'Oui' },
    { type: '7', id: 'prizeParticipation', q: 'Souhaitez-vous une participation financière à un lot ?', req: true, short: 'Participation à un lot', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '9', id: 'prizeParticipationAmount', q: 'Quel montant ?', req: true, short: 'Participation financière lot', bc: true, condId: 'prizeParticipation', condVal: 'Oui' },

    { type: 'A', q: '🍽️ Repas de midi et Soirées Dînatoires' },
    { type: 'B', q: 'Repas de Midi' },
    { type: '5', id: 'wedIncludedMeals', q: 'Repas inclus utilisés - mercredi midi', short: 'Repas inclus mercredi midi' },
    { type: '5', id: 'thuIncludedMeals', q: 'Repas inclus utilisés - jeudi midi', short: 'Repas inclus jeudi midi' },
    { type: '10', id: 'lunchWednesday', q: 'Repas supplémentaires payants - mercredi midi', price: 36, max: 10, short: 'Repas suppl. mercredi midi', bc: true },
    { type: '10', id: 'lunchThursday', q: 'Repas supplémentaires payants - jeudi midi', price: 36, max: 10, short: 'Repas suppl. jeudi midi', bc: true },

    { type: 'B', q: 'Soirée du Terroir du mercredi 18 novembre 2026' },
    { type: '10', id: 'terroirDinner', q: 'Nombre de repas souhaité pour la soirée terroir', price: 33, max: 10, short: 'Repas soirée Terroir', bc: true },

    { type: 'B', q: 'Soirée de Gala du jeudi 19 novembre 2026' },
    { type: '5', id: 'galaFreeEntries', q: "Nombre d'entrées gratuites utilisées", short: 'Entrées gala incluses', bc: true },
    { type: '10', id: 'galaExtraEntries', q: "Nombre d'entrées supplémentaires", price: 65, max: 10, short: 'Entrées gala suppl.', bc: true },

    { type: 'B', q: 'Régimes Spécifiques' },
    { type: 'C', q: 'Indiquez le nombre de repas spécifiques pour chaque repas/soirée.' },
    { type: 'C', q: 'Mercredi 18 novembre 2026 - midi', style: 'titre' },
    { type: '5', id: 'wedNoPork', q: 'Sans porc', short: 'Sans porc - MER midi', bc: true },
    { type: '5', id: 'wedNoMeat', q: 'Sans viande', short: 'Sans viande - MER midi', bc: true },
    { type: '5', id: 'wedNoGluten', q: 'Sans gluten', short: 'Sans gluten - MER midi', bc: true },
    { type: 'C', q: 'Jeudi 19 novembre 2026 - midi', style: 'titre' },
    { type: '5', id: 'thuNoPork', q: 'Sans porc', short: 'Sans porc - JEU midi', bc: true },
    { type: '5', id: 'thuNoMeat', q: 'Sans viande', short: 'Sans viande - JEU midi', bc: true },
    { type: '5', id: 'thuNoGluten', q: 'Sans gluten', short: 'Sans gluten - JEU midi', bc: true },
    { type: 'C', q: 'Soirée Terroir - mercredi 18 novembre 2026', style: 'titre' },
    { type: '5', id: 'terroirNoPork', q: 'Sans porc', short: 'Sans porc - soirée terroir', bc: true },
    { type: '5', id: 'terroirNoMeat', q: 'Sans viande', short: 'Sans viande - soirée terroir', bc: true },
    { type: '5', id: 'terroirNoGluten', q: 'Sans gluten', short: 'Sans gluten - soirée terroir', bc: true },
    { type: 'C', q: 'Soirée de Gala - jeudi 19 novembre 2026', style: 'titre' },
    { type: '5', id: 'galaNoPork', q: 'Sans porc', short: 'Sans porc - soirée de gala', bc: true },
    { type: '5', id: 'galaNoMeat', q: 'Sans viande', short: 'Sans viande - soirée de gala', bc: true },
    { type: '5', id: 'galaNoGluten', q: 'Sans gluten', short: 'Sans gluten - soirée de gala', bc: true },

    { type: 'A', q: '📄 Documents, Fournitures et Services' },
    { type: 'B', q: 'Documents Publicitaires' },
    { type: '7', id: 'adDocuments', q: "Êtes-vous intéressé par l'insertion de documents publicitaires dans les sacoches ?", req: true, short: 'Documents publicitaires', bc: true, options: [ { label: 'Oui', price: 250 }, { label: 'Non', price: 0 } ] },

    { type: 'B', q: 'Fournitures' },
    { type: '7', id: 'provideBags', q: 'Pouvez-vous nous fournir 200 sacoches ?', req: true, short: 'Fourniture 200 sacoches', bc: true, options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '7', id: 'provideNotepads', q: 'Pouvez-vous nous fournir 200 blocs-notes ?', req: true, short: 'Fourniture 200 blocs-notes', bc: true, options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '7', id: 'providePens', q: 'Pouvez-vous nous fournir 200 stylos ?', req: true, short: 'Fourniture 200 stylos', bc: true, options: [ { label: 'Oui' }, { label: 'Non' } ] },

    { type: 'B', q: 'Contrôle des Connaissances' },
    { type: '7', id: 'knowledgeQuestions', q: 'Pouvez-vous nous fournir 5 questions et réponses servant à la réalisation de questionnaires de contrôle de connaissances ?', req: true, short: '5 questions QCM', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '7', id: 'standGame', q: 'Réaliserez-vous un jeu sur votre stand ?', req: true, short: 'Jeu sur le stand', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '6', id: 'prizeDistribution', q: 'La remise du lot se fera-t-elle à la pause du jeudi après-midi ou lors de la soirée de gala ?', short: 'Remise du lot', condId: 'standGame', condVal: 'Oui', options: [
      { label: 'Pause du jeudi après-midi' }, { label: 'Soirée de gala' } ] },

    { type: 'B', q: 'Atelier' },
    { type: '7', id: 'workshopInterest', q: 'Seriez-vous intéressé pour animer un atelier durant les journées ? (15 personnes max)', req: true, short: 'Animation atelier', options: [ { label: 'Oui' }, { label: 'Non' } ] },
    { type: '1', id: 'workshopTheme', q: 'Thème abordé', short: "Thème de l'atelier", condId: 'workshopInterest', condVal: 'Oui' }
  ]
};
