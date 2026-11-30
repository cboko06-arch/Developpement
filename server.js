const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Route de vérification : elle prouve que le backend répond.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Le backend fonctionne' });
});

app.listen(PORT, () => {
  console.log(`Squelette démarré sur http://localhost:${PORT}`);
});
