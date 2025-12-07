const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
});

async function listUsers() {
    try {
        const res = await pool.query('SELECT id_usuario, nombre_completo, rol FROM Usuarios');
        console.log('Users:', res.rows);
    } catch (err) {
        console.error(err);
    } finally {
        pool.end();
    }
}

listUsers();
