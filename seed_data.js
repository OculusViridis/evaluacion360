const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
});

async function seed() {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const id_evaluado = 2; // Usuario de Prueba
        const id_periodo = 1; // Active period

        // 1. Create Assignments
        const assignments = [
            { evaluator: 2, relation: 'Autoevaluacion' },
            { evaluator: 1, relation: 'Jefe' },
            { evaluator: 5, relation: 'Par' }
        ];

        // Get all aspects
        const aspectsRes = await client.query('SELECT id_aspecto FROM Aspectos');
        const aspects = aspectsRes.rows;

        for (const assign of assignments) {
            // Check if exists
            const check = await client.query(
                'SELECT id_evaluacion_asignada FROM Evaluaciones_Asignadas WHERE id_periodo=$1 AND id_evaluador=$2 AND id_colaborador=$3',
                [id_periodo, assign.evaluator, id_evaluado]
            );

            let assignmentId;
            if (check.rows.length > 0) {
                assignmentId = check.rows[0].id_evaluacion_asignada;
                console.log(`Assignment exists for ${assign.relation}: ${assignmentId}`);
            } else {
                const insert = await client.query(
                    'INSERT INTO Evaluaciones_Asignadas (id_periodo, id_evaluador, id_colaborador, tipo_relacion, estado) VALUES ($1, $2, $3, $4, $5) RETURNING id_evaluacion_asignada',
                    [id_periodo, assign.evaluator, id_evaluado, assign.relation, 'Finalizado']
                );
                assignmentId = insert.rows[0].id_evaluacion_asignada;
                console.log(`Created assignment for ${assign.relation}: ${assignmentId}`);
            }

            // Insert Results (Random scores 3-5)
            // First delete existing to avoid dupes
            await client.query('DELETE FROM Resultados_Evaluacion WHERE id_evaluacion_asignada = $1', [assignmentId]);

            for (const aspect of aspects) {
                const score = Math.floor(Math.random() * 3) + 3; // 3, 4, or 5
                await client.query(
                    'INSERT INTO Resultados_Evaluacion (id_evaluacion_asignada, id_aspecto, puntaje) VALUES ($1, $2, $3)',
                    [assignmentId, aspect.id_aspecto, score]
                );
            }
            console.log(`Inserted results for ${assign.relation}`);
        }

        await client.query('COMMIT');
        console.log('Seeding complete!');

    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
    } finally {
        client.release();
        pool.end();
    }
}

seed();
