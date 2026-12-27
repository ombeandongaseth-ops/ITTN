# Dans cette ville
Local : `npm install && npm start` puis http://localhost:3000 (sans base, les comptes disparaissent au redémarrage).

## Mise en ligne
1. Envoie ce dossier sur un dépôt GitHub.
2. Crée une base PostgreSQL (Neon ou Render) et copie son URL.
3. Render > New > Web Service > ton dépôt. Build : `npm install`. Start : `npm start`.
4. Variables : `DATABASE_URL`, `JWT_SECRET` (long texte aléatoire), `NODE_ENV=production`.
