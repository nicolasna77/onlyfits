# TODO with dificulty (1⭐ 5⭐)

cards should open like facebook and then if shared, opened in a new page (with nextjs tech) ⭐
à faire: onclickoutside de la modal

<br>

create content (bucket S3) ⭐⭐⭐
stripe ⭐⭐
cache ⭐⭐⭐
about me ⭐⭐
admin backoffice (report system / delete post) ⭐⭐
smtp ⭐⭐

- create error constants file ⭐

comments should:

- when added, be added in the overflow.
- when liked, compare with top X, if this > X add to the subset
  add also most recent to the subset ? too see

# OnlyFits - Concept Document

1. Concept general
   OnlyFits est une plateforme d'abonnement dediee aux coachs fitness et aux passionnes de sport.
   Les createurs peuvent publier du contenu exclusif (videos, programmes, routines) et interagir avec
   leurs abonnes.
   Les utilisateurs s'abonnent mensuellement a un ou plusieurs coachs pour acceder a leur contenu.

2. Objectif du MVP
   Creer une plateforme web (et potentiellement mobile) simple permettant :

- Creation de comptes (utilisateur ou createur)
- Page profil personnalisee pour chaque createur
- Upload et publication de contenus (videos, images, PDF)
- Systeme d'abonnement mensuel avec paiement en ligne (Stripe)
- Page de decouverte des createurs

3. Fonctionnalites principales

- Inscription / Connexion
- Creation de profil (coach / utilisateur)
- Abonnement a un ou plusieurs createurs (paiement recurrent)
- Dashboard createur (poster du contenu, voir ses abonnes, revenus)
- Dashboard utilisateur (acces au contenu des createurs suivis)
- Page publique de chaque createur avec banniere, bio, videos, etc.

4. Stack technique suggeree

- Frontend : React.js (ou Vue.js)
- Backend : Node.js + Firebase ou Express + base de donnees NoSQL
- Paiement : Stripe (abonnements recurrents)
- Hebergement : Firebase, Vercel ou Render

5. Monetisation

- Le site prend 20% de commission sur chaque abonnement
- Prix d'abonnement au choix du createur (entre 5EUR et 15EUR/mois en general)
- A terme : vente de programmes a l'unite, lives payants, marketplace fitness

6. Objectif pour le developpeur
   Creer un devis pour le developpement du MVP (phase 1), avec estimation de temps et budget.
   Priorite : rapidite, simplicite, et design mobile-first
