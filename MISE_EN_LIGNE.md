# Mise en ligne v1.0 - Formulaire partenaire AAMB

Ordre conseillé : Google d'abord, GitHub ensuite.

## 1. Google Apps Script
1. Google Sheet des réponses > Extensions > Apps Script.
2. Sauvegarde : copiez l'ancien Code.gs dans un fichier texte sur votre ordinateur.
3. Remplacez tout le contenu de Code.gs par apps-script/Code.gs.
4. Fichiers > + > Script, nommez-le « Configuration », collez apps-script/Configuration.gs.
5. Enregistrez (icône disquette).
6. Déployer > Gérer les déploiements > crayon (Modifier) > Version : « Nouvelle version » > Déployer.
   IMPORTANT : ne PAS faire « Nouveau déploiement », sinon l'adresse du script change.
7. Revenez au Google Sheet, rechargez la page (F5). Le menu « AAMB Formulaire » apparaît.
8. AAMB Formulaire > Initialiser la configuration (1re fois uniquement). Acceptez les autorisations.
   Les feuilles Configuration, Paramètres et Aide sont créées.

## 2. GitHub (site)
Dans le dépôt Inscription_partenaires > Ajouter un fichier > Télécharger des fichiers,
déposez : index.html, app.js, pdf.js, config-defaut.js, jspdf.umd.min.js, sw.js.
(logo-aamb.png et manifest.json ne changent pas.) Validez.
Le site est à jour 1 à 2 minutes plus tard.

## 3. Test
Remplissez le formulaire avec votre adresse, vérifiez l'email et le PDF, puis cliquez
« Modifier mon formulaire », changez une valeur : vous devez recevoir 2 PDF.

## Revenir en arrière
- Site : déposez les fichiers de sauvegarde_v0.93 (index.html, sw.js) et supprimez
  app.js, pdf.js, config-defaut.js, jspdf.umd.min.js. Ou dans GitHub, historique > version 4f04484.
- Script : recollez l'ancien Code.gs, supprimez Configuration.gs, redéployez (étape 1.6).
  Les feuilles ajoutées peuvent rester, elles ne gênent pas.
