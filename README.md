# Developpement

## Gestionnaire de tâches — étape 2 : squelette

Petite application web (HTML/CSS/JavaScript + Node.js/Express) pour apprendre les bases d’une API REST. Pour l’instant, seules la structure et une route de vérification sont en place : la gestion des tâches arrive à l’étape suivante.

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

Puis ouvrir http://localhost:3000 dans le navigateur.

### Vérification rapide

- La page affiche `Frontend : OK ✅` et `Backend : Le backend fonctionne ✅`.
- La route de santé répond aussi directement : http://localhost:3000/api/health

### Structure

| Fichier | Rôle |
|---|---|
| `package.json` | Déclare le projet, la dépendance Express et la commande `npm start`. |
| `server.js` | Démarre le serveur, sert `public/` et répond à `/api/health`. |
| `public/index.html` | La page affichée dans le navigateur. |
| `public/styles.css` | Le style simple de la page. |
| `public/app.js` | Vérifie le frontend et appelle `/api/health` avec `fetch`. |
| `data/tasks.json` | Fichier de sauvegarde vide (`[]`), utilisé plus tard pour les tâches. |
| `.gitignore` | Empêche d’envoyer `node_modules/` sur GitHub. |

### Étape suivante

Développement du backend : routes `GET`, `POST`, `PUT`, `DELETE` et lecture/écriture de `data/tasks.json`.
