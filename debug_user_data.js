const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
});

async function debug() {
    try {
        // Find the user "Usuario de Prueba" to be sure of the ID
        const userRes = await pool.query("SELECT id_usuario FROM Usuarios WHERE nombre_completo = 'Usuario de Prueba'");
        const id_colaborador = userRes.rows[0]?.id_usuario;

        if (!id_colaborador) {
            console.log('User "Usuario de Prueba" not found');
            return;
        }
        console.log(`User ID: ${id_colaborador}`);

        // Get active period
        const periodRes = await pool.query("SELECT id_periodo FROM Periodos_Evaluacion WHERE estado = 'Activo' LIMIT 1");
        const id_periodo = periodRes.rows[0]?.id_periodo;
        console.log(`Period ID: ${id_periodo}`);

        // Check assignments and their status
        const query = `
            SELECT
                eva.id_evaluacion_asignada,
                eva.tipo_relacion,
                eva.estado,
                COUNT(r.id_resultado) as result_count
            FROM
                Evaluaciones_Asignadas AS eva
            LEFT JOIN
                Resultados_Evaluacion AS r ON eva.id_evaluacion_asignada = r.id_evaluacion_asignada
            WHERE
                eva.id_colaborador = $1 AND eva.id_periodo = $2
            GROUP BY
                eva.id_evaluacion_asignada, eva.tipo_relacion, eva.estado
        `;

        const res = await pool.query(query, [id_colaborador, id_periodo]);
        console.log('Assignments:', res.rows);

    } catch (err) {
        console.error(err);
    } finally {
        pool.end();
    }
}

debug();
