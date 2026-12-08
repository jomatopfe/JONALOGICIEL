# Mise en ligne sur Render

1. Copiez votre `index.html` (dépôt GitHub IMC_ISTM) dans le dossier `public/`.
2. Dans `index.html`, avant `</head>`, ajoutez :
   `<link rel="manifest" href="/manifest.webmanifest"><script defer src="/shortcuts.js"></script>`
3. Poussez ce dossier dans un dépôt GitHub (privé de préférence).
4. Render > New > Blueprint > choisissez le dépôt (il lit `render.yaml`) > Apply.
5. Render > service jomatopfe-istm > Environment : la valeur de `ADMIN_KEY` est votre clé d'accès administrateur.
6. Ouvrez l'adresse du service, connectez-vous avec l'identifiant `admin` et cette clé, puis créez vos agents dans la page d'administration : chacun reçoit son identifiant et sa clé.

Le disque persistant (1 Go) conserve la liste des agents ; il exige une formule payante de Render.
