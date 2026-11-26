const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const verificarToken = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ mensaje: 'Debes ingresar correo y contraseña' });
  }

  try {
    const [filas] = await pool.query(
      `SELECT u.id_usuario, u.nombre, u.correo, u.contrasena, u._id_rol, r.nombre_rol AS rol
       FROM usuario u
       JOIN rol r ON u._id_rol = r.id_rol
       WHERE u.correo = ?`,
      [email]
    );

    if (filas.length === 0) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }

    const user = filas[0];
    const passwordValida = await bcrypt.compare(password, user.contrasena);

    if (!passwordValida) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }

    const payload = {
      id: user.id_usuario,
      nombre: user.nombre,
      email: user.correo,
      rol: user.rol,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });

    res.json({
      mensaje: 'Inicio de sesión exitoso',
      token,
      usuario: payload,
    });
  } catch (error) {
    console.error('Error en /login:', error);
    res.status(500).json({ mensaje: 'Error interno en el servidor' });
  }
});

// GET /api/auth/perfil
router.get('/perfil', verificarToken, (req, res) => {
  res.json({ usuario: req.usuario });
});

module.exports = router;