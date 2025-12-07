const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
});

async function switchType() {
    const client = await pool.connect();
    try {
        // Switch Assignment 7 from Par to Subalterno
        await client.query("UPDATE Evaluaciones_Asignadas SET tipo_relacion='Subalterno' WHERE id_evaluacion_asignada=7");
        console.log('Switched Assignment 7 to Subalterno.');

    } catch (err) {
        console.error(err);
    } finally {
        client.release();
        pool.end();
    }
}

switchType();
