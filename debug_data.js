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
        const id_colaborador = 2; // Assuming user 2 based on context
        // Get active period first
        const periodRes = await pool.query("SELECT id_periodo FROM Periodos_Evaluacion WHERE estado = 'Activo' LIMIT 1");
        const id_periodo = periodRes.rows[0]?.id_periodo;

        if (!id_periodo) {
            console.log('No active period found');
            return;
        }

        console.log(`Checking data for User ${id_colaborador} in Period ${id_periodo}`);

        const query = `
            SELECT
                eva.tipo_relacion,
                COUNT(r.id_resultado) as count_results
            FROM
                Resultados_Evaluacion AS r
            JOIN
                Evaluaciones_Asignadas AS eva ON r.id_evaluacion_asignada = eva.id_evaluacion_asignada
            WHERE
                eva.id_colaborador = $1 AND eva.id_periodo = $2
            GROUP BY
                eva.tipo_relacion
        `;

        const res = await pool.query(query, [id_colaborador, id_periodo]);
        console.log('Results count by relationship:', res.rows);

    } catch (err) {
        console.error(err);
    } finally {
        pool.end();
    }
}

debug();
