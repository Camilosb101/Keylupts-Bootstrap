const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const pagosRoutes = require('./routes/pagosRoutes');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, mensaje: 'API de KeyluPets conectada a MySQL' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error conectando a MySQL' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/pagos', pagosRoutes);

app.listen(PORT, () => {
  console.log(`Servidor de KeyluPets corriendo en http://localhost:${PORT}`);
});