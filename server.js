const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_FILE = path.join(__dirname, 'leads.json');

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Ensure data file exists
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([]), 'utf8');
}

// API to get all leads
app.get('/api/leads', (req, res) => {
  fs.readFile(DATA_FILE, 'utf8', (err, data) => {
    if (err) {
      console.error('Error reading leads file', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    try {
      const leads = JSON.parse(data || '[]');
      res.json(leads);
    } catch (e) {
      console.error('Error parsing leads file', e);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
});

// API to create a new lead
app.post('/api/leads', (req, res) => {
  const { name, email, phone, state, city, course, consent } = req.body;

  if (!name || !email || !phone || !state || !city || !course || consent !== true) {
    return res.status(400).json({ error: 'Please fill all required fields and accept terms.' });
  }

  fs.readFile(DATA_FILE, 'utf8', (err, data) => {
    if (err) {
      console.error('Error reading leads file', err);
      return res.status(500).json({ error: 'Internal server error' });
    }

    let leads = [];
    try {
      leads = JSON.parse(data || '[]');
    } catch (e) {
      console.error('Error parsing leads file', e);
    }

    const newLead = {
      id: Date.now(),
      name,
      email,
      phone,
      state,
      city,
      course,
      consent,
      createdAt: new Date().toISOString()
    };

    leads.push(newLead);

    fs.writeFile(DATA_FILE, JSON.stringify(leads, null, 2), 'utf8', (writeErr) => {
      if (writeErr) {
        console.error('Error writing leads file', writeErr);
        return res.status(500).json({ error: 'Internal server error' });
      }
      res.status(201).json({ message: 'Lead submitted successfully', lead: newLead });
    });
  });
});

// Serve dashboard file from public folder
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
