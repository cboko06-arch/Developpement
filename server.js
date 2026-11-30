const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'tasks.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

/* ------------------------------------------------------------------
   1. Persistance : lecture et écriture du fichier data/tasks.json
   L’accès est synchrone : simple et sûr pour un petit projet.
------------------------------------------------------------------ */

function readTasks() {
  const content = fs.readFileSync(DATA_FILE, 'utf8');
  const tasks = JSON.parse(content);

  if (!Array.isArray(tasks)) {
    throw new Error('Le fichier tasks.json doit contenir un tableau de tâches.');
  }

  return tasks;
}

function saveTasks(tasks) {
  fs.writeFileSync(DATA_FILE, `${JSON.stringify(tasks, null, 2)}\n`, 'utf8');
}

function nextId(tasks) {
  return tasks.reduce((max, task) => Math.max(max, task.id), 0) + 1;
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

/* ------------------------------------------------------------------
   2. Validation des données reçues
   Chaque fonction renvoie une valeur propre + une liste de messages.
------------------------------------------------------------------ */

function asObject(body, errors) {
  if (body === undefined || body === null) return {};

  if (typeof body !== 'object' || Array.isArray(body)) {
    errors.push('Le corps de la requête doit être un objet JSON.');
    return {};
  }

  return body;
}

function checkUnknownFields(body, allowed, errors) {
  Object.keys(body).forEach((field) => {
    if (!allowed.includes(field)) {
      errors.push(`Champ inconnu : "${field}".`);
    }
  });
}

function cleanText(value, fieldName, required, errors) {
  if (value === undefined || value === null) {
    if (required) errors.push(`Le champ "${fieldName}" est obligatoire.`);
    return '';
  }

  if (typeof value !== 'string') {
    errors.push(`Le champ "${fieldName}" doit être du texte.`);
    return '';
  }

  const trimmed = value.trim();
  if (required && trimmed.length === 0) {
    errors.push(`Le champ "${fieldName}" ne peut pas être vide.`);
  }

  return trimmed;
}

function cleanDueDate(value, errors) {
  if (value === undefined || value === null || value === '') return null;

  if (typeof value !== 'string') {
    errors.push('La date limite doit être une chaîne de caractères ou null.');
    return null;
  }

  const format = /^\d{4}-\d{2}-\d{2}$/;
  if (!format.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`))) {
    errors.push('La date limite doit être au format AAAA-MM-JJ (ex. 2026-12-05).');
    return null;
  }

  return value;
}

function cleanCompleted(value, errors) {
  if (typeof value !== 'boolean') {
    errors.push('Le champ "completed" doit être true ou false.');
    return false;
  }

  return value;
}

function validateCreate(rawBody) {
  const errors = [];
  const body = asObject(rawBody, errors);
  checkUnknownFields(body, ['title', 'description', 'dueDate'], errors);

  return {
    title: cleanText(body.title, 'title', true, errors),
    description: cleanText(body.description, 'description', false, errors),
    dueDate: cleanDueDate(body.dueDate, errors),
    errors,
  };
}

function validateUpdate(rawBody) {
  const errors = [];
  const body = asObject(rawBody, errors);
  checkUnknownFields(body, ['title', 'description', 'dueDate', 'completed'], errors);

  const updates = {};

  if (hasOwn(body, 'title')) updates.title = cleanText(body.title, 'title', true, errors);
  if (hasOwn(body, 'description')) {
    updates.description = cleanText(body.description, 'description', false, errors);
  }
  if (hasOwn(body, 'dueDate')) updates.dueDate = cleanDueDate(body.dueDate, errors);
  if (hasOwn(body, 'completed')) updates.completed = cleanCompleted(body.completed, errors);

  if (Object.keys(updates).length === 0) {
    errors.push('Aucun champ à modifier n’a été fourni.');
  }

  return { updates, errors };
}

function parseId(raw, res) {
  if (!/^\d+$/.test(raw) || Number(raw) < 1) {
    res.status(400).json({ error: 'Identifiant invalide : un nombre entier positif est attendu.' });
    return null;
  }

  return Number(raw);
}

function sendStorageError(res, action) {
  console.error(`Impossible de ${action} les tâches.`);
  res.status(500).json({ error: `Impossible de ${action} les tâches pour le moment.` });
}

/* ------------------------------------------------------------------
   3. Routes de l’API
------------------------------------------------------------------ */

// Route de vérification du squelette (conservée).
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Le backend fonctionne' });
});

// LISTER toutes les tâches.
app.get('/api/tasks', (req, res) => {
  try {
    res.json(readTasks());
  } catch (error) {
    sendStorageError(res, 'lire');
  }
});

// LIRE une tâche par son id.
app.get('/api/tasks/:id', (req, res) => {
  const id = parseId(req.params.id, res);
  if (id === null) return;

  try {
    const task = readTasks().find((item) => item.id === id);
    if (!task) {
      return res.status(404).json({ error: `Tâche ${id} introuvable.` });
    }
    res.json(task);
  } catch (error) {
    sendStorageError(res, 'lire');
  }
});

// AJOUTER une tâche.
app.post('/api/tasks', (req, res) => {
  const { title, description, dueDate, errors } = validateCreate(req.body);

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const tasks = readTasks();
    const task = {
      id: nextId(tasks),
      title,
      description,
      dueDate,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    tasks.push(task);
    saveTasks(tasks);
    res.status(201).json(task);
  } catch (error) {
    sendStorageError(res, 'enregistrer');
  }
});

// MODIFIER une tâche (partiellement ou totalement).
app.put('/api/tasks/:id', (req, res) => {
  const id = parseId(req.params.id, res);
  if (id === null) return;

  const { updates, errors } = validateUpdate(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const tasks = readTasks();
    const index = tasks.findIndex((item) => item.id === id);

    if (index === -1) {
      return res.status(404).json({ error: `Tâche ${id} introuvable.` });
    }

    tasks[index] = { ...tasks[index], ...updates };
    saveTasks(tasks);
    res.json(tasks[index]);
  } catch (error) {
    sendStorageError(res, 'enregistrer');
  }
});

// RACCOURCI : marquer une tâche comme terminée (ou la rouvrir).
// Équivalent à PUT /api/tasks/:id avec { "completed": true }.
app.patch('/api/tasks/:id/complete', (req, res) => {
  const id = parseId(req.params.id, res);
  if (id === null) return;

  const errors = [];
  const body = asObject(req.body, errors);
  let completed = true;

  if (hasOwn(body, 'completed')) {
    completed = cleanCompleted(body.completed, errors);
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const tasks = readTasks();
    const index = tasks.findIndex((item) => item.id === id);

    if (index === -1) {
      return res.status(404).json({ error: `Tâche ${id} introuvable.` });
    }

    tasks[index].completed = completed;
    saveTasks(tasks);
    res.json(tasks[index]);
  } catch (error) {
    sendStorageError(res, 'enregistrer');
  }
});

// SUPPRIMER une tâche.
app.delete('/api/tasks/:id', (req, res) => {
  const id = parseId(req.params.id, res);
  if (id === null) return;

  try {
    const tasks = readTasks();
    const index = tasks.findIndex((item) => item.id === id);

    if (index === -1) {
      return res.status(404).json({ error: `Tâche ${id} introuvable.` });
    }

    tasks.splice(index, 1);
    saveTasks(tasks);
    res.status(204).end();
  } catch (error) {
    sendStorageError(res, 'enregistrer');
  }
});

// Route API inconnue : réponse JSON claire.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Route API introuvable.' });
});

// Corps JSON mal formé : réponse 400 au lieu d’une erreur brute.
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && hasOwn(error, 'body')) {
    return res.status(400).json({ error: 'JSON invalide dans le corps de la requête.' });
  }

  console.error(error);
  res.status(500).json({ error: 'Erreur interne du serveur.' });
});

app.listen(PORT, () => {
  console.log(`API démarrée sur http://localhost:${PORT}`);
});
