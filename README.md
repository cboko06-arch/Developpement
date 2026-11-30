# Developpement

## Gestionnaire de tâches

Petite application web (HTML/CSS/JavaScript + Node.js/Express) pour apprendre les bases d’une API REST.

État actuel : **backend terminé** (CRUD + validation + sauvegarde JSON). Le frontend est encore celui du squelette, il sera développé à l’étape suivante.

### Prérequis

- Node.js 18 ou plus récent (`node -v` pour vérifier).

### Installation

```bash
npm install
```

Sur Windows avec PowerShell, si `npm` est bloqué par la politique d’exécution, utilise :

```bash
npm.cmd install
```

### Démarrage

```bash
npm start
```

Puis ouvrir http://localhost:3000 dans le navigateur. La route de santé est disponible sur http://localhost:3000/api/health.

### Modèle d’une tâche

| Champ | Type | Obligatoire | Exemple |
|---|---|---|---|
| `id` | nombre | oui (généré serveur) | `1` |
| `title` | texte | oui | `Réviser le chapitre 3` |
| `description` | texte | non (`""`) | `Focus sur les tableaux` |
| `dueDate` | `AAAA-MM-JJ` ou `null` | non | `2026-12-05` |
| `completed` | booléen | oui (`false` par défaut) | `false` |
| `createdAt` | date ISO | oui (généré serveur) | `2026-11-30T14:05:00.000Z` |

### Routes de l’API

| Action | Méthode et route | Corps envoyé | Réponse |
|---|---|---|---|
| Santé | `GET /api/health` | — | `200` + `{ status: "ok" }` |
| Toutes les tâches | `GET /api/tasks` | — | `200` + tableau |
| Une tâche | `GET /api/tasks/:id` | — | `200` + tâche, `404` si absente |
| Ajouter | `POST /api/tasks` | `{ "title": "...", "description": "...", "dueDate": "..." }` | `201` + tâche créée |
| Modifier | `PUT /api/tasks/:id` | champs à changer, ex. `{ "completed": true }` | `200` + tâche modifiée |
| Terminer / rouvrir | `PATCH /api/tasks/:id/complete` | `{}` ou `{ "completed": false }` | `200` + tâche |
| Supprimer | `DELETE /api/tasks/:id` | — | `204` (sans contenu) |

Messages d’erreur :

- `400` + `{ "errors": [...] }` pour les données invalides (titre vide, type incorrect, date mal formatée, champ inconnu, JSON cassé).
- `404` + `{ "error": "..." }` pour un id introuvable ou une route API inconnue.
- `500` + `{ "error": "..." }` si le fichier de sauvegarde est illisible.

### Structure des fichiers

| Fichier | Rôle |
|---|---|
| `package.json` | Dépendance Express et commande `npm start`. |
| `package-lock.json` | Versions exactes des dépendances (généré par npm). |
| `server.js` | Serveur : routes API, validation, lecture/écriture de `tasks.json`, fichiers statiques. |
| `public/index.html` | Page du squelette (inchangée pour l’instant). |
| `public/styles.css` | Style du squelette (inchangé). |
| `public/app.js` | Vérifie le front et appelle `/api/health` (inchangé). |
| `data/tasks.json` | Sauvegarde des tâches ; se remplit quand tu utilises l’API. |
| `.gitignore` | Exclut `node_modules/`. |

### Tester l’API (PowerShell)

```powershell
Invoke-RestMethod http://localhost:3000/api/tasks
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/tasks -ContentType 'application/json' -Body '{"title":"Réviser le chapitre 3","description":"Focus tableaux","dueDate":"2026-12-05"}'
Invoke-RestMethod http://localhost:3000/api/tasks/1
Invoke-RestMethod -Method Put -Uri http://localhost:3000/api/tasks/1 -ContentType 'application/json' -Body '{"title":"Réviser le chapitre 4"}'
Invoke-RestMethod -Method Patch -Uri http://localhost:3000/api/tasks/1/complete -ContentType 'application/json' -Body '{}'
Invoke-WebRequest -Method Delete -Uri http://localhost:3000/api/tasks/1
```

### Étape suivante

Développement du frontend : formulaire, liste, filtres, boutons et appels `fetch` vers ces routes.
