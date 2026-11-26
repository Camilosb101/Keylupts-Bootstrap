require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('./src/config/db');

async function encriptarUsuarios() {
  const usuarios = [
    { correo: 'admin@keylupets.com', clavePlana: 'Admin123!' },
    { correo: 'cliente@gmail.com', clavePlana: 'Cliente123!' },
    { correo: 'empleado@keylupets.com', clavePlana: 'Ventas123!' },
  ];

  try {
    for (const u of usuarios) {
      const hash = await bcrypt.hash(u.clavePlana, 10);
      await pool.query(
        'UPDATE usuario SET contrasena = ? WHERE correo = ?',
        [hash, u.correo]
      );
      console.log(`Contraseña encriptada para: ${u.correo}`);
    }
    console.log('Seed completado correctamente.');
    process.exit(0);
  } catch (error) {
    console.error('Error ejecutando seed:', error);
    process.exit(1);
  }
}

encriptarUsuarios();