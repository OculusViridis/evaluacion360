const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
});

async function addSubalterno() {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Create user
        const userRes = await client.query(
            "INSERT INTO Usuarios (nombre_completo, email, password, rol, puesto, departamento, fecha_contratacion) VALUES ('Subalterno Test', 'sub@test.com', '123', 'Colaborador', 'Dev', 'IT', NOW()) RETURNING id_usuario"
        );
        const id_evaluador = userRes.rows[0].id_usuario;
        console.log(`Created user: ${id_evaluador}`);

        const id_colaborador = 2;
        const id_periodo = 1;

        // Create assignment
        const insert = await client.query(
            'INSERT INTO Evaluaciones_Asignadas (id_periodo, id_evaluador, id_colaborador, tipo_relacion, estado) VALUES ($1, $2, $3, $4, $5) RETURNING id_evaluacion_asignada',
            [id_periodo, id_evaluador, id_colaborador, 'Subalterno', 'Finalizado']
        );
        const assignmentId = insert.rows[0].id_evaluacion_asignada;
        console.log(`Created Subalterno assignment: ${assignmentId}`);

        // Add results
        const aspectsRes = await client.query('SELECT id_aspecto FROM Aspectos');
        for (const aspect of aspectsRes.rows) {
            const score = Math.floor(Math.random() * 3) + 3;
            await client.query(
                'INSERT INTO Resultados_Evaluacion (id_evaluacion_asignada, id_aspecto, puntaje) VALUES ($1, $2, $3)',
                [assignmentId, aspect.id_aspecto, score]
            );
        }

        await client.query('COMMIT');
        console.log('Added results for Subalterno.');

    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
    } finally {
        client.release();
        pool.end();
    }
}

addSubalterno();
