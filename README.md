# PassFort

Petit generateur de mot de passe compatible iOS/Safari.

## Lancer sur ordinateur

Ouvre `index.html` dans un navigateur moderne. L'app fonctionne sans serveur pour tester localement.

## Utiliser sur iPhone

1. Lance le partage HTTPS avec `npm run start:https`.
2. Ouvre l'adresse `https://ADRESSE-IP-DU-PC:8443/` dans Safari sur l'iPhone.
3. Appuie sur le bouton de partage.
4. Choisis `Sur l'ecran d'accueil`.

L'adresse locale creee pour ce PC est `https://192.168.1.36:8443/`.

Le certificat est auto-signe, donc Safari peut afficher un avertissement. Pour eviter cet avertissement, installe et approuve `certs/passfort.cer` sur l'iPhone, ou utilise un vrai hebergement HTTPS public.

Pour une installation propre en mode app, Safari iOS doit passer par une adresse `https://` valide ou un environnement local explicitement approuve. Le generateur reste utilisable dans Safari meme sans installation.

## Partage HTTPS local

Le projet contient un serveur local sans dependance externe :

```bash
npm run start:https
```

Fichiers ajoutes :

- `server-https.js` : serveur HTTPS du dossier courant.
- `certs/passfort.pfx` : certificat utilise par le serveur.
- `certs/passfort.cer` : certificat public a installer sur l'iPhone si besoin.

## Fonctionnalites

- Generation locale avec `crypto.getRandomValues` quand disponible.
- Choix de la longueur entre 8 et 64 caracteres.
- Minuscules, majuscules, chiffres, symboles.
- Option pour eviter les caracteres ambigus.
- Copie dans le presse-papiers avec solution de secours pour iOS.
- Cache hors ligne via service worker quand le contexte navigateur le permet.
