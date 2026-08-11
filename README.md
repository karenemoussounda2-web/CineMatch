# CinéMatch (Catalogue de Films type TMDB)  

Le concept : Concevoir un catalogue de films en utilisant une API publique.  

API Recommandée : TMDB API (Nécessite de créer un compte gratuit pour obtenir une clé API).  

**Fonctionnalités attendues :**  


**Niveau 1** : Les Fondamentaux (Requis)  

● Connexion à l'API : Récupérer les films les plus populaires du moment (endpoint
"Trending" ou "Popular").  

● Affichage (DOM) : Afficher une grille responsive (CSS Grid) de cartes de films
comprenant l'affiche (poster), le titre, la date de sortie et la note moyenne.  

● Gestion des états : Loader pendant le chargement, message d'erreur si la requête
échoue.  

**Niveau 2** : L'Interactivité (Recherche & Navigation)  

● Recherche de films : Une barre de recherche qui interroge l'endpoint "Search" de l'API.
L'affichage doit se mettre à jour avec les résultats.    
● Code couleur des notes : Changer dynamiquement la couleur de la note (ex: vert si >
7, orange si entre 5 et 7, rouge si < 5) via la manipulation des classes CSS en
JavaScript.    

**Niveau 3** : Le Bonus (UX avancée)  

● Modale de détails : Au clic sur une carte, ouvrir une modale (fenêtre superposée)
affichant le synopsis complet (overview) et les genres, sans recharger la page.  

● Favoris (localStorage) : Un bouton "Cœur" pour sauvegarder ses films préférés. Ces
films s'affichent dans une section dédiée qui survit au rafraîchissement de la page.  
