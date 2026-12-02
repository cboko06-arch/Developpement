# Developpement

## Gestionnaire de tâches

Application web complète pour gérer une liste de tâches personnelles. Elle permet d’ajouter, consulter, filtrer, modifier, terminer et supprimer des tâches, avec une sauvegarde côté serveur dans un fichier JSON.

Le projet est composé d’un frontend en HTML/CSS/JavaScript et d’un backend Node.js avec Express. L’interface communique avec l’API via `fetch()`.

## Fonctionnalités disponibles

- **Ajouter une tâche** avec un titre obligatoire, une description facultative et une date limite facultative.
- **Afficher toutes les tâches** dans une liste claire.
- **Filtrer les tâches** : Toutes, À faire et Terminées, avec compteurs.
- **Modifier une tâche** : le formulaire est prérempli avec les données existantes.
- **Marquer une tâche comme terminée** et la rouvrir si nécessaire.
- **Supprimer une tâche** après confirmation.
- **Afficher des messages** de confirmation et d’erreur compréhensibles.
- **Valider les données côté client et côté serveur** (titre obligatoire, date au bon format, champs inconnus refusés).
- **Conserver les données** dans `data/tasks.json`, même après un redémarrage du serveur.
- **Interface responsive** adaptée aux ordinateurs et aux téléphones.
- **Affichage sécurisé** : le contenu saisi est affiché comme du texte, jamais interprété comme du HTML.
- **Signalement des échéances dépassées** avec un badge « En retard ».

## Technologies utilisées

| Partie | Technologies |
|---|---|
| Frontend | HTML5, CSS3 (Flexbox, Grid, media queries), JavaScript vanilla (`fetch`, DOM) |
| Backend | Node.js, Express |
| Stockage | Fichier JSON (`data/tasks.json`) |
| Outils | npm, Git, GitHub |

## Structure des dossiers et fichiers

```text
Developpeur_IA/
├─ package.json          → dépendance Express et commande npm start
├─ package-lock.json     → versions exactes des dépendances
├─ server.js             → serveur Express, routes API, validation et persistance
├─ data/
│  └─ tasks.json         → sauvegarde des tâches
├─ public/
│  ├─ index.html         → interface de l’application
│  ├─ styles.css         → mise en forme et responsive
│  └─ app.js             → logique frontend et appels fetch vers l’API
├─ .gitignore            → exclut node_modules/
└─ README.md             → documentation du projet
```

`node_modules/` est créé automatiquement par `npm install` et n’est pas versionné.

## Installation

Prérequis : **Node.js 18 ou plus récent**.

```bash
npm install
```

Sur Windows avec PowerShell, si `npm` est bloqué par la politique d’exécution, utilise :

```bash
npm.cmd install
```

## Lancer l’application

```bash
npm start
```

Ouvre ensuite **http://localhost:3000** dans le navigateur.

Sur ce PC, si `npm.ps1` est bloqué, utilise :

```bash
npm.cmd start
```

Pour arrêter le serveur : **Ctrl + C** dans le terminal.

## Modèle d’une tâche

| Champ | Type | Obligatoire | Exemple |
|---|---|---|---|
| `id` | nombre | oui (généré par le serveur) | `1` |
| `title` | texte | oui | `Réviser le chapitre 3` |
| `description` | texte | non (`""`) | `Focus sur les tableaux` |
| `dueDate` | `AAAA-MM-JJ` ou `null` | non | `2026-12-05` |
| `completed` | booléen | oui (`false` par défaut) | `false` |
| `createdAt` | date ISO | oui (généré par le serveur) | `2026-11-30T14:05:00.000Z` |

## Routes de l’API

| Action | Méthode et route | Corps envoyé | Réponse |
|---|---|---|---|
| Santé du serveur | `GET /api/health` | — | `200` + `{ status: "ok" }` |
| Toutes les tâches | `GET /api/tasks` | — | `200` + tableau |
| Une tâche | `GET /api/tasks/:id` | — | `200` + tâche, `404` si absente |
| Ajouter | `POST /api/tasks` | `{ "title": "...", "description": "...", "dueDate": "..." }` | `201` + tâche créée |
| Modifier | `PUT /api/tasks/:id` | champs à changer, ex. `{ "completed": true }` | `200` + tâche modifiée |
| Terminer / rouvrir | `PATCH /api/tasks/:id/complete` | `{}` ou `{ "completed": false }` | `200` + tâche |
| Supprimer | `DELETE /api/tasks/:id` | — | `204` (sans contenu) |

Erreurs renvoyées :

- `400` + `{ "errors": [...] }` : données invalides (titre vide, date mal formatée, champ inconnu, JSON cassé).
- `404` + `{ "error": "..." }` : identifiant introuvable ou route API inconnue.
- `500` + `{ "error": "..." }` : fichier de sauvegarde illisible.

## Tester les fonctionnalités depuis le navigateur

1. **Démarrer le serveur** avec `npm start` (ou `npm.cmd start`) et ouvrir http://localhost:3000.
2. **Ajouter une tâche** : saisir un titre, éventuellement une description et une date, puis cliquer sur **Ajouter la tâche**. Vérifier le message `Tâche ajoutée ✅`.
3. **Tester le titre obligatoire** : laisser le titre vide et cliquer sur **Ajouter la tâche**. Le message `Le titre est obligatoire.` doit s’afficher.
4. **Tester les caractères spéciaux** : ajouter une tâche dont le titre contient `<script>` ou `&`. Le texte doit s’afficher littéralement, sans être exécuté.
5. **Filtrer** : cliquer sur **Toutes**, **À faire** puis **Terminées**. Seules les tâches correspondantes doivent apparaître, avec les bons compteurs.
6. **Modifier** : cliquer sur **Modifier**, changer le titre ou la description, puis **Enregistrer**. Vérifier le message `Tâche modifiée ✅`.
7. **Terminer** : cliquer sur **Terminer**. La tâche doit être barrée et le bouton devenir **Rouvrir**. Cliquer sur **Rouvrir** pour revenir à l’état initial.
8. **Supprimer** : cliquer sur **Supprimer**, confirmer, puis vérifier le message `Tâche supprimée ✅`.
9. **Vérifier la persistance** : recharger la page avec **Ctrl + F5**, ou arrêter puis relancer le serveur. Les tâches doivent toujours être présentes.
10. **Tester l’API inaccessible** : arrêter le serveur (**Ctrl + C**), puis essayer d’ajouter une tâche depuis la page déjà ouverte. Le message `Impossible de joindre le serveur. Vérifie qu’il est démarré avec npm start.` doit s’afficher.

## Tester l’API avec PowerShell

```powershell
Invoke-RestMethod http://localhost:3000/api/tasks

Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/tasks -ContentType 'application/json' -Body '{"title":"Réviser le chapitre 3","description":"Focus tableaux","dueDate":"2026-12-05"}'

Invoke-RestMethod http://localhost:3000/api/tasks/1

Invoke-RestMethod -Method Put -Uri http://localhost:3000/api/tasks/1 -ContentType 'application/json' -Body '{"title":"Réviser le chapitre 4"}'

Invoke-RestMethod -Method Patch -Uri http://localhost:3000/api/tasks/1/complete -ContentType 'application/json' -Body '{}'

Invoke-WebRequest -Method Delete -Uri http://localhost:3000/api/tasks/1
```

## Données et sauvegarde

Les tâches sont enregistrées dans `data/tasks.json`. Le fichier est lu au démarrage et réécrit après chaque ajout, modification, terminaison ou suppression. Pour repartir d’une liste vide, arrêter le serveur puis remplacer son contenu par :

```json
[]
```
