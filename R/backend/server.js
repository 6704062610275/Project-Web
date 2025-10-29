const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors'); 

const { BisectionMethod } = require('./CalculationService.js');

const app = express();

app.use(cors({
  origin: 'http://localhost:5173' 
}));
app.use(express.json()); 

const db = new sqlite3.Database('./bisection.db', (err) => {
  if (err) {
    console.error(err.message);
  }
  console.log('Connected to the bisection SQLite database.');
});

db.run(`CREATE TABLE IF NOT EXISTS history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  equation TEXT NOT NULL,
  root TEXT NOT NULL,
  iterations INTEGER
)`);

app.post('/api/calculate/bisection', (req, res) => {
  const { equation, a, b, tolerance } = req.body;
  
  try {
    const method = new BisectionMethod(equation, a, b, tolerance);
    const result = method.solve(); 
    
    res.json(result); 

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/history', (req, res) => {
  const sql = "SELECT * FROM history ORDER BY id DESC";
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(400).json({ "error": err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/history', (req, res) => {
  const { equation, root, iterations } = req.body; 
  
  const sql = `INSERT INTO history (equation, root, iterations) VALUES (?, ?, ?)`;
  db.run(sql, [equation, root, iterations], function(err) {
    if (err) {
      res.status(400).json({ "error": err.message });
      return;
    }
    res.json({
      id: this.lastID,
      equation,
      root,
      iterations
    });
  });
});

app.delete('/api/history/:id', (req, res) => {
  const id = req.params.id;
  const sql = 'DELETE FROM history WHERE id = ?';
  db.run(sql, id, function(err) {
    if (err) {
      res.status(400).json({ "error": err.message });
      return;
    }
    res.json({ "message": "deleted", "changes": this.changes });
  });
});

const PORT = 3001; 
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});