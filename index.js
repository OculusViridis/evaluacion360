const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();
const bcrypt = require('bcryptjs');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// 2. Configuración del Pool de Conexión a PostgreSQL
// El Pool maneja múltiples conexiones de forma eficiente
const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
});


// 3. Ruta de Prueba (Endpoint)
// Vamos a crear una ruta GET para probar que todo funciona
app.get('/ping', async (req, res) => {
    try {
        // Saca un cliente del pool, ejecuta una consulta y lo libera
        const result = await pool.query('SELECT NOW()'); // Consulta la hora actual de la DB
        res.json({
            message: '¡Pong! Conexión a la base de datos exitosa.',
            hora_del_servidor_db: result.rows[0].now,
        });
    } catch (err) {
        console.error('Error al hacer ping a la base de datos', err);
        res.status(500).send('Error al conectar con la base de datos');
    }
});

// -----------------------------------------------------
// API ENDPOINTS (RUTAS)
// -----------------------------------------------------

// --- POST /api/usuarios (Crear un nuevo usuario) ---
// Esta ruta recibe los datos de un nuevo usuario desde el frontend.
app.post('/api/usuarios', async (req, res) => {

    // 1. Obtenemos los datos del "cuerpo" (body) de la petición
    // (Datos que enviaría un formulario de administrador)
    const {
        nombre_completo,
        email,
        password, // La contraseña en texto plano
        departamento,
        sede_trabajo,
        rol,
        id_jefe_inmediato
    } = req.body;

    // 2. Encriptamos la contraseña (¡NUNCA guardes texto plano!)
    // "Salt" es un valor aleatorio para hacer el hash más seguro. 10 es un buen balance.
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Ejecutamos la consulta SQL para insertar en la base de datos
    try {
        const query = `
            INSERT INTO Usuarios (
                nombre_completo, email, password, departamento, 
                sede_trabajo, rol, id_jefe_inmediato
            ) VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING id_usuario, email, rol;
        `;

        const values = [
            nombre_completo,
            email,
            hashedPassword, // Guardamos la contraseña encriptada
            departamento,
            sede_trabajo,
            rol,
            id_jefe_inmediato // Puede ser null si es un CEO/Admin
        ];

        // Usamos el pool para ejecutar la consulta
        const result = await pool.query(query, values);

        // 4. Devolvemos una respuesta exitosa
        res.status(201).json({ // 201 = "Creado"
            message: 'Usuario creado exitosamente',
            usuario: result.rows[0] // Devuelve el ID y email del usuario creado
        });

    } catch (err) {
        // Manejo de errores (ej: email duplicado)
        console.error('Error al crear el usuario:', err);
        res.status(500).json({ error: 'Error interno del servidor', details: err.message });
    }
});

// --- POST /api/login (Autenticar un usuario) ---
// (ACTUALIZADO para verificar el estado 'Activo')
app.post('/api/login', async (req, res) => {

    const { email, password } = req.body;

    try {
        // 2. Buscamos al usuario por su email
        //    ¡Ahora también traemos la columna 'estado'!
        const query = 'SELECT * FROM Usuarios WHERE email = $1';
        const result = await pool.query(query, [email]);

        // 3. Verificamos si el usuario existe
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        const usuario = result.rows[0];

        // --- ¡NUEVA COMPROBACIÓN! ---
        // 4. Verificamos si el usuario está 'Activo'
        if (usuario.estado !== 'Activo') {
            // El usuario existe, pero está Inactivo.
            return res.status(403).json({ error: 'Esta cuenta de usuario ha sido desactivada.' }); // 403 = Prohibido
        }
        // ------------------------------

        // 5. Comparamos la contraseña (esto es lo que antes era el paso 4)
        const passwordCoincide = await bcrypt.compare(password, usuario.password);

        if (!passwordCoincide) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        // 6. ¡Éxito! El usuario está autenticado y activo.
        res.status(200).json({
            message: 'Inicio de sesión exitoso',
            usuario: {
                id_usuario: usuario.id_usuario,
                email: usuario.email,
                nombre_completo: usuario.nombre_completo,
                rol: usuario.rol
                // No enviamos el 'estado' aquí, no es necesario para el cliente
            }
        });

    } catch (err) {
        console.error('Error en el login:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- GET /api/competencias (Obtener todas las competencias) ---
// Esta ruta devuelve una lista de todas las competencias
// y sus pesos (ej: Respeto, 20.00).
app.get('/api/competencias', async (req, res) => {

    // 1. Escribimos la consulta SQL
    const query = 'SELECT * FROM Competencias ORDER BY id_competencia;';

    try {
        // 2. Ejecutamos la consulta en el pool
        const result = await pool.query(query);

        // 3. Devolvemos los resultados
        // result.rows es un array con todos los registros encontrados
        res.status(200).json(result.rows);

    } catch (err) {
        console.error('Error al obtener las competencias:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- GET /api/aspectos (Obtener todos los aspectos/preguntas) ---
// (MODIFICADO para incluir el nombre de la competencia)
app.get('/api/aspectos', async (req, res) => {

    // 1. Escribimos la consulta con un JOIN
    const query = `
        SELECT
            a.id_aspecto,
            a.descripcion_aspecto,
            a.id_competencia,
            c.nombre_competencia
        FROM
            Aspectos AS a
        JOIN
            Competencias AS c ON a.id_competencia = c.id_competencia
        ORDER BY
            a.id_competencia, a.id_aspecto;
    `;

    try {
        // 2. Ejecutamos la consulta en el pool
        const result = await pool.query(query);

        // 3. Devolvemos los resultados
        res.status(200).json(result.rows);

    } catch (err) {
        console.error('Error al obtener los aspectos:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- GET /api/aspectos/por-competencia/:id ---
// Esta ruta usa un "parámetro de ruta" (:id) para obtener
// solo los aspectos que pertenecen a UNA competencia específica.
app.get('/api/aspectos/por-competencia/:id', async (req, res) => {

    // 1. Obtenemos el ID de la competencia desde los parámetros de la URL
    // req.params.id (el "id" coincide con el ":id" de la ruta)
    const competenciaId = req.params.id;

    // 2. Escribimos la consulta SQL, usando un placeholder ($1)
    // Esto es vital para prevenir inyecciones SQL.
    const query = `
        SELECT * FROM Aspectos 
        WHERE id_competencia = $1 
        ORDER BY id_aspecto;
    `;

    try {
        // 3. Ejecutamos la consulta, pasando el ID como un array
        const result = await pool.query(query, [competenciaId]);

        // 4. Devolvemos los resultados
        // Si no se encuentra nada, result.rows será un array vacío [],
        // lo cual es una respuesta válida (no es un error).
        res.status(200).json(result.rows);

    } catch (err) {
        console.error(`Error al obtener aspectos para la competencia ${competenciaId}:`, err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- POST /api/resultados (Guardar las respuestas de una evaluación) ---
// (ACTUALIZADO para verificar la fecha de cierre y el estado del período)
app.post('/api/resultados', async (req, res) => {

    const { id_evaluacion_asignada, respuestas } = req.body;

    if (!id_evaluacion_asignada || !respuestas || respuestas.length === 0) {
        return res.status(400).json({ error: 'Datos incompletos. Se requiere id_evaluacion_asignada y un array de respuestas.' });
    }

    // --- ¡NUEVA VERIFICACIÓN DE PERÍODO! ---
    // Antes de la transacción, verificamos que la evaluación sea válida.
    // Esta consulta SÓLO devolverá una fila si la asignación existe,
    // su período está 'Activo' Y la fecha actual no ha pasado la fecha de cierre.
    const checkPeriodoQuery = `
        SELECT eva.id_evaluacion_asignada
        FROM Evaluaciones_Asignadas AS eva
        JOIN Periodos_Evaluacion AS p ON eva.id_periodo = p.id_periodo
        WHERE eva.id_evaluacion_asignada = $1
          AND p.estado = 'Activo'
          AND CURRENT_DATE <= p.fecha_culminacion; 
    `;

    try {
        const checkResult = await pool.query(checkPeriodoQuery, [id_evaluacion_asignada]);

        if (checkResult.rows.length === 0) {
            // Si no hay filas, significa que el período está cerrado, ha expirado,
            // o la tarea de evaluación simplemente no existe.
            return res.status(403).json({ error: 'El período de evaluación está cerrado o ha expirado. No se pueden guardar las respuestas.' }); // 403 = Prohibido
        }

    } catch (checkErr) {
        console.error('Error al verificar el período:', checkErr);
        return res.status(500).json({ error: 'Error al verificar el estado del período.' });
    }
    // --- FIN DE LA VERIFICACIÓN ---


    // 2. Obtenemos un "cliente" del pool. Lo necesitamos para la transacción.
    // (El resto de la función sigue igual que antes)
    const client = await pool.connect();

    try {
        // 3. ¡Iniciamos la TRANSACCIÓN!
        await client.query('BEGIN');

        // 4. Preparamos la consulta que se repetirá
        const insertQuery = `
            INSERT INTO Resultados_Evaluacion (id_evaluacion_asignada, id_aspecto, puntaje)
            VALUES ($1, $2, $3);
        `;

        // 5. Recorremos el array de respuestas y ejecutamos la consulta por cada una
        for (const respuesta of respuestas) {
            const values = [
                id_evaluacion_asignada,
                respuesta.id_aspecto,
                respuesta.puntaje
            ];
            await client.query(insertQuery, values);
        }

        // 6. Si todo salió bien, actualizamos la tarea principal a "Finalizado"
        const updateQuery = `
            UPDATE Evaluaciones_Asignadas
            SET estado = 'Finalizado'
            WHERE id_evaluacion_asignada = $1;
        `;
        await client.query(updateQuery, [id_evaluacion_asignada]);

        // 7. ¡Confirmamos la TRANSACCIÓN!
        await client.query('COMMIT');

        res.status(201).json({ message: 'Evaluación guardada exitosamente' });

    } catch (err) {
        // 8. Si algo falló, ¡deshacemos todo!
        await client.query('ROLLBACK');
        console.error('Error al guardar la evaluación (ROLLBACK):', err);
        res.status(500).json({ error: 'Error interno del servidor. No se guardaron los datos.' });

    } finally {
        // 9. Pase lo que pase, liberamos el cliente de vuelta al pool.
        client.release();
    }
});

// 4. Iniciar el Servidor
// --- GET /api/resultados/:id (Obtener respuestas de una evaluación) ---
app.get('/api/resultados/:id', async (req, res) => {
    const { id } = req.params;

    const query = `
        SELECT r.id_aspecto, r.puntaje, a.id_competencia, c.peso
        FROM Resultados_Evaluacion r
        JOIN Aspectos a ON r.id_aspecto = a.id_aspecto
        JOIN Competencias c ON a.id_competencia = c.id_competencia
        WHERE r.id_evaluacion_asignada = $1;
    `;

    try {
        const result = await pool.query(query, [id]);

        if (result.rows.length === 0) {
            // Si no hay respuestas, devolvemos null o 404
            return res.status(200).json(null);
        }

        // Calcular el resultado final (misma lógica que el reporte)
        const respuestas = result.rows;
        const competencias = {};

        // Agrupar por competencia
        respuestas.forEach(r => {
            if (!competencias[r.id_competencia]) {
                competencias[r.id_competencia] = {
                    peso: parseFloat(r.peso),
                    puntajes: []
                };
            }
            competencias[r.id_competencia].puntajes.push(parseFloat(r.puntaje));
        });

        let resultado_global = 0;

        for (const compId in competencias) {
            const comp = competencias[compId];
            const promedio = comp.puntajes.reduce((a, b) => a + b, 0) / comp.puntajes.length;
            const resultado_100 = (promedio / 5.0) * 100;
            const ponderado = resultado_100 * (comp.peso / 100.0);
            resultado_global += ponderado;
        }

        res.status(200).json({
            respuestas: respuestas,
            resultado_final: parseFloat(resultado_global.toFixed(2))
        });

    } catch (err) {
        console.error('Error al obtener resultados:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- GET /api/evaluaciones-asignadas/mis-tareas/:id_evaluador ---
// (ACTUALIZADO para incluir el estado del período)
app.get('/api/evaluaciones-asignadas/mis-tareas/:id_evaluador', async (req, res) => {

    const { id_evaluador } = req.params;

    // 2. Escribimos la consulta SQL.
    // ¡NUEVO JOIN! Unimos con Periodos_Evaluacion para saber si está Activo o Cerrado.
    const query = `
        SELECT 
            eva.id_evaluacion_asignada,
            eva.id_periodo,
            eva.tipo_relacion,
            eva.estado AS tarea_estado, -- Renombramos para claridad
            colab.nombre_completo AS nombre_colaborador_a_evaluar,
            p.estado AS periodo_estado -- ¡LA LÍNEA MÁS IMPORTANTE!
        FROM 
            Evaluaciones_Asignadas AS eva
        JOIN 
            Usuarios AS colab ON eva.id_colaborador = colab.id_usuario
        JOIN
            Periodos_Evaluacion AS p ON eva.id_periodo = p.id_periodo -- ¡NUEVO JOIN!
        WHERE 
            eva.id_evaluador = $1
        ORDER BY 
            eva.estado, eva.id_evaluacion_asignada;
    `;

    try {
        const result = await pool.query(query, [id_evaluador]);
        res.status(200).json(result.rows);

    } catch (err) {
        console.error(`Error al obtener tareas para el evaluador ${id_evaluador}:`, err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- GET /api/reporte/:id_colaborador/:id_periodo ---
// Esta es la ruta principal del JEFE.
// Genera el reporte final de un colaborador para un período específico.
app.get('/api/reporte/:id_colaborador/:id_periodo', async (req, res) => {

    const { id_colaborador, id_periodo } = req.params;

    // ----- Consultas SQL -----
    // Vamos a ejecutar 2 consultas en paralelo.

    // Consulta 1: Obtiene el puntaje promedio de CADA aspecto (pregunta).
    // Esta es la base para la tabla detallada del reporte.
    const queryAspectos = `
        SELECT
            c.id_competencia,
            c.nombre_competencia,
            c.peso,
            a.id_aspecto,
            a.descripcion_aspecto,
            AVG(r.puntaje) AS puntaje_promedio_aspecto
        FROM
            Resultados_Evaluacion AS r
        JOIN
            Evaluaciones_Asignadas AS eva ON r.id_evaluacion_asignada = eva.id_evaluacion_asignada
        JOIN
            Aspectos AS a ON r.id_aspecto = a.id_aspecto
        JOIN
            Competencias AS c ON a.id_competencia = c.id_competencia
        WHERE
            eva.id_colaborador = $1 AND eva.id_periodo = $2
        GROUP BY
            c.id_competencia, a.id_aspecto
        ORDER BY
            c.id_competencia, a.id_aspecto;
    `;

    // Consulta 2: Obtiene el promedio por Competencia Y por Tipo de Relación.
    // Esta es la base para los gráficos de radar (Jefe, Par, Auto, etc.)
    const queryRadar = `
        SELECT
            eva.tipo_relacion,
            c.id_competencia,
            c.nombre_competencia,
            AVG(r.puntaje) AS puntaje_promedio_competencia_relacion
        FROM
            Resultados_Evaluacion AS r
        JOIN
            Evaluaciones_Asignadas AS eva ON r.id_evaluacion_asignada = eva.id_evaluacion_asignada
        JOIN
            Aspectos AS a ON r.id_aspecto = a.id_aspecto
        JOIN
            Competencias AS c ON a.id_competencia = c.id_competencia
        WHERE
            eva.id_colaborador = $1 AND eva.id_periodo = $2
        GROUP BY
            eva.tipo_relacion, c.id_competencia
        ORDER BY
            eva.tipo_relacion, c.id_competencia;
    `;

    // ----- Ejecución y Procesamiento -----
    try {
        // Ejecutamos ambas consultas en paralelo para más eficiencia
        const [resultAspectos, resultRadar] = await Promise.all([
            pool.query(queryAspectos, [id_colaborador, id_periodo]),
            pool.query(queryRadar, [id_colaborador, id_periodo])
        ]);

        const aspectos_flat = resultAspectos.rows; // Lista de aspectos y su promedio
        const radar_flat = resultRadar.rows;     // Lista para el radar

        if (aspectos_flat.length === 0) {
            return res.status(404).json({ error: 'No se encontraron resultados para este usuario en este período.' });
        }

        // ----- Procesamiento de Datos (Lógica de Negocio en Node.js) -----

        // 1. Procesar los datos del Radar (agrupar por tipo_relacion)
        const graficos_radar = {};
        for (const fila of radar_flat) {
            const { tipo_relacion, nombre_competencia, puntaje_promedio_competencia_relacion } = fila;
            if (!graficos_radar[tipo_relacion]) {
                graficos_radar[tipo_relacion] = [];
            }
            graficos_radar[tipo_relacion].push({
                competencia: nombre_competencia,
                puntaje_promedio: parseFloat(puntaje_promedio_competencia_relacion)
            });
        }

        // 2. Procesar la tabla de resultados (agrupar por competencia)
        let resultado_global_total = 0;
        const resultados_por_competencia = {};

        for (const fila of aspectos_flat) {
            const { id_competencia, nombre_competencia, peso, id_aspecto, descripcion_aspecto, puntaje_promedio_aspecto } = fila;

            // Si es la primera vez que vemos esta competencia, la inicializamos
            if (!resultados_por_competencia[id_competencia]) {
                resultados_por_competencia[id_competencia] = {
                    id_competencia: id_competencia,
                    nombre_competencia: nombre_competencia,
                    peso: parseFloat(peso),
                    aspectos_evaluados: [],
                    _puntajes_internos: [] // Array temporal para calcular el promedio
                };
            }

            // Añadimos el aspecto y su puntaje
            resultados_por_competencia[id_competencia].aspectos_evaluados.push({
                id_aspecto: id_aspecto,
                descripcion: descripcion_aspecto,
                puntaje_promedio: parseFloat(puntaje_promedio_aspecto)
            });
            // Guardamos el puntaje para el promedio
            resultados_por_competencia[id_competencia]._puntajes_internos.push(parseFloat(puntaje_promedio_aspecto));
        }

        // 3. Calcular los promedios finales y el total
        const reporte_final_competencias = [];
        for (const id_competencia in resultados_por_competencia) {
            const comp = resultados_por_competencia[id_competencia];

            // Calcular el promedio de la competencia (sum / total de aspectos)
            const suma_puntajes = comp._puntajes_internos.reduce((a, b) => a + b, 0);
            const promedio_competencia_5 = suma_puntajes / comp._puntajes_internos.length;

            // Normalizar a 100 (Resultado por Competencia de tu imagen)
            const resultado_por_competencia_100 = (promedio_competencia_5 / 5.0) * 100;

            // Aplicar Ponderación (Resultado Ponderado de tu imagen)
            const resultado_ponderado = (resultado_por_competencia_100 * (comp.peso / 100.0));

            resultado_global_total += resultado_ponderado; // Sumar al total

            reporte_final_competencias.push({
                id_competencia: comp.id_competencia,
                nombre_competencia: comp.nombre_competencia,
                peso: comp.peso,
                aspectos_evaluados: comp.aspectos_evaluados,
                resultado_por_competencia: parseFloat(resultado_por_competencia_100.toFixed(2)),
                resultado_ponderado: parseFloat(resultado_ponderado.toFixed(2))
            });
        }

        // 4. Construir el JSON de respuesta final
        const reporte_final = {
            resultado_global: parseFloat(resultado_global_total.toFixed(2)),
            resultados_por_competencia: reporte_final_competencias,
            graficos_radar: graficos_radar
        };

        res.status(200).json(reporte_final);

    } catch (err) {
        console.error(`Error al generar el reporte para el colaborador ${id_colaborador}:`, err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- POST /api/planes-accion (Guardar o Actualizar un Plan de Acción) ---
// Esta ruta guarda el plan de acción de un jefe para un colaborador.
// Usa un patrón "DELETE" y "INSERT" dentro de una transacción
// para manejar tanto la creación como la actualización.
app.post('/api/planes-accion', async (req, res) => {

    // 1. Esperamos un objeto con el colaborador, el período,
    //    y un array de los items del plan.
    // {
    //   "id_colaborador": 1,
    //   "id_periodo": 1,
    //   "plan_items": [
    //     { "id_aspecto": 2, "accion": "...", "tipo_accion": "...", ... },
    //     { "id_aspecto": 5, "accion": "...", "tipo_accion": "...", ... }
    //   ]
    // }
    const { id_colaborador, id_periodo, plan_items } = req.body;

    if (!id_colaborador || !id_periodo || !plan_items) {
        return res.status(400).json({ error: 'Datos incompletos. Se requiere id_colaborador, id_periodo y plan_items.' });
    }

    // 2. Obtenemos un cliente del pool para la transacción
    const client = await pool.connect();

    try {
        // 3. ¡Iniciamos la TRANSACCIÓN!
        await client.query('BEGIN');

        // 4. (Paso "DELETE") Borramos cualquier plan de acción ANTIGUO
        //    para este usuario en este período, para evitar duplicados.
        const deleteQuery = `
            DELETE FROM Planes_Accion
            WHERE id_colaborador = $1 AND id_periodo = $2;
        `;
        await client.query(deleteQuery, [id_colaborador, id_periodo]);

        // 5. (Paso "INSERT") Preparamos la consulta para insertar
        const insertQuery = `
            INSERT INTO Planes_Accion (
                id_colaborador, id_periodo, id_aspecto, 
                accion, tipo_accion, estado, 
                temporalidad, revision, observaciones
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9);
        `;

        // 6. Recorremos el array de items y los insertamos uno por uno
        for (const item of plan_items) {
            const values = [
                id_colaborador,
                id_periodo,
                item.id_aspecto,
                item.accion,
                item.tipo_accion,
                item.estado,
                item.temporalidad,
                item.revision,
                item.observaciones
            ];
            await client.query(insertQuery, values);
        }

        // 7. ¡Confirmamos la TRANSACCIÓN!
        await client.query('COMMIT');

        res.status(201).json({ message: 'Plan de acción guardado exitosamente' });

    } catch (err) {
        // 8. Si algo falló, ¡deshacemos todo!
        await client.query('ROLLBACK');
        console.error('Error al guardar el plan de acción (ROLLBACK):', err);
        res.status(500).json({ error: 'Error interno del servidor. No se guardó el plan.' });

    } finally {
        // 9. Pase lo que pase, liberamos el cliente.
        client.release();
    }
});

// --- GET /api/usuarios/mi-equipo/:id_jefe ---
// Esta ruta obtiene la lista de subalternos directos de un jefe.
// Es la que usará el jefe para ver a quién puede generarle reportes.
app.get('/api/usuarios/mi-equipo/:id_jefe', async (req, res) => {

    // 1. Obtenemos el ID del Jefe (el usuario logueado)
    const { id_jefe } = req.params;

    // 2. Buscamos en la tabla Usuarios a todos los que
    //    tengan a este usuario como su 'id_jefe_inmediato'
    const query = `
        SELECT
            id_usuario,
            nombre_completo,
            email,
            departamento,
            sede_trabajo
        FROM
            Usuarios
        WHERE
            id_jefe_inmediato = $1
        ORDER BY
            nombre_completo;
    `;

    try {
        // 3. Ejecutamos la consulta
        const result = await pool.query(query, [id_jefe]);

        // 4. Devolvemos la lista del equipo
        res.status(200).json(result.rows);

    } catch (err) {
        console.error(`Error al obtener el equipo del jefe ${id_jefe}:`, err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- GET /api/planes-accion/:id_colaborador/:id_periodo ---
// Esta ruta obtiene el plan de acción guardado
// para un colaborador específico en un período específico.
app.get('/api/planes-accion/:id_colaborador/:id_periodo', async (req, res) => {

    const { id_colaborador, id_periodo } = req.params;

    // 1. Escribimos la consulta
    // Obtenemos los datos del plan Y la descripción del aspecto (con un JOIN)
    const query = `
        SELECT
            pa.id_plan,
            pa.id_aspecto,
            a.descripcion_aspecto,
            pa.accion,
            pa.tipo_accion,
            pa.estado,
            pa.temporalidad,
            pa.revision,
            pa.observaciones
        FROM
            Planes_Accion AS pa
        JOIN
            Aspectos AS a ON pa.id_aspecto = a.id_aspecto
        WHERE
            pa.id_colaborador = $1 AND pa.id_periodo = $2
        ORDER BY
            pa.id_aspecto;
    `;

    try {
        // 2. Ejecutamos la consulta
        const result = await pool.query(query, [id_colaborador, id_periodo]);

        // 3. Devolvemos los items del plan
        // (Si no existe un plan, solo devolverá un array vacío: [])
        res.status(200).json(result.rows);

    } catch (err) {
        console.error(`Error al obtener el plan de acción para ${id_colaborador}:`, err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- GET /api/usuarios/lista (Obtener lista simple de usuarios) ---
// Se usa en el panel de admin para poblar el dropdown de "Jefe Inmediato".
app.get('/api/usuarios/lista', async (req, res) => {

    // 1. Escribimos la consulta
    const query = `
        SELECT id_usuario, nombre_completo 
        FROM Usuarios 
        ORDER BY nombre_completo;
    `;

    try {
        // 2. Ejecutamos la consulta
        const result = await pool.query(query);
        // 3. Devolvemos la lista
        res.status(200).json(result.rows);

    } catch (err) {
        console.error('Error al obtener la lista de usuarios:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- GET /api/usuarios/detalles (Para el panel de Admin) ---
// Obtiene una lista completa de todos los usuarios con los
// detalles de su jefe inmediato (usando un self-join).
app.get('/api/usuarios/detalles', async (req, res) => {

    // 1. Escribimos la consulta.
    // "LEFT JOIN Usuarios AS jefe" es un "self-join":
    // unimos la tabla Usuarios (alias "u") con
    // ella misma (alias "jefe") para resolver el nombre del jefe.
    const query = `
        SELECT
            u.id_usuario,
            u.nombre_completo,
            u.email,
            u.departamento,
            u.sede_trabajo,
            u.rol,
            u.estado,
            u.id_jefe_inmediato,
            jefe.nombre_completo AS nombre_jefe_inmediato
        FROM
            Usuarios AS u
        LEFT JOIN
            Usuarios AS jefe ON u.id_jefe_inmediato = jefe.id_usuario
        ORDER BY
            u.id_usuario;
    `;
    // Usamos LEFT JOIN por si un usuario (como el CEO) no tiene jefe.

    try {
        // 2. Ejecutamos la consulta
        const result = await pool.query(query);
        // 3. Devolvemos la lista completa
        res.status(200).json(result.rows);

    } catch (err) {
        console.error('Error al obtener detalles de usuarios:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- PUT /api/usuarios/:id (Actualizar un usuario existente) ---
// Nota: Omitimos el cambio de contraseña a propósito,
// ya que es un flujo de seguridad más complejo (requeriría "contraseña actual").
app.put('/api/usuarios/:id', async (req, res) => {

    // El ID del usuario a editar
    const { id } = req.params;

    // Los nuevos datos que vienen del formulario
    const {
        nombre_completo,
        email,
        departamento,
        sede_trabajo,
        rol,
        id_jefe_inmediato
    } = req.body;

    const query = `
        UPDATE Usuarios
        SET 
            nombre_completo = $1,
            email = $2,
            departamento = $3,
            sede_trabajo = $4,
            rol = $5,
            id_jefe_inmediato = $6
        WHERE 
            id_usuario = $7
        RETURNING id_usuario, email, rol;
    `;

    const values = [
        nombre_completo,
        email,
        departamento,
        sede_trabajo,
        rol,
        id_jefe_inmediato ? parseInt(id_jefe_inmediato) : null,
        parseInt(id)
    ];

    try {
        const result = await pool.query(query, values);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado.' });
        }

        res.status(200).json({
            message: 'Usuario actualizado exitosamente',
            usuario: result.rows[0]
        });

    } catch (err) {
        console.error('Error al actualizar usuario:', err);
        // Manejar error de email duplicado
        if (err.code === '23505') {
            return res.status(400).json({ error: 'El email ya está en uso por otro usuario.' });
        }
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- PUT /api/usuarios/estado/:id (Desactivar o Activar un usuario) ---
app.put('/api/usuarios/estado/:id', async (req, res) => {

    const { id } = req.params;
    const { nuevo_estado } = req.body; // Esperamos 'Activo' o 'Inactivo'

    if (!nuevo_estado || (nuevo_estado !== 'Activo' && nuevo_estado !== 'Inactivo')) {
        return res.status(400).json({ error: 'Estado no válido. Solo se permite "Activo" o "Inactivo".' });
    }

    const query = `
        UPDATE Usuarios
        SET estado = $1
        WHERE id_usuario = $2
        RETURNING id_usuario, email, estado;
    `;

    try {
        const result = await pool.query(query, [nuevo_estado, parseInt(id)]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado.' });
        }

        res.status(200).json({
            message: `Usuario ${result.rows[0].email} actualizado a estado "${result.rows[0].estado}"`,
            usuario: result.rows[0]
        });

    } catch (err) {
        console.error('Error al cambiar estado de usuario:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// -----------------------------------------------------
// API ENDPOINTS - GESTIÓN DE CONTENIDO (ADMIN)
// -----------------------------------------------------

// --- POST /api/competencias (Crear una nueva competencia) ---
app.post('/api/competencias', async (req, res) => {

    const { nombre_competencia, peso } = req.body;

    if (!nombre_competencia || !peso) {
        return res.status(400).json({ error: 'Se requiere "nombre_competencia" y "peso".' });
    }

    const query = `
        INSERT INTO Competencias (nombre_competencia, peso)
        VALUES ($1, $2)
        RETURNING *;
    `;

    try {
        const result = await pool.query(query, [nombre_competencia, parseFloat(peso)]);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error al crear competencia:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- PUT /api/competencias/:id (Actualizar una competencia) ---
app.put('/api/competencias/:id', async (req, res) => {

    const { id } = req.params;
    const { nombre_competencia, peso } = req.body;

    if (!nombre_competencia || !peso) {
        return res.status(400).json({ error: 'Se requiere "nombre_competencia" y "peso".' });
    }

    const query = `
        UPDATE Competencias
        SET nombre_competencia = $1, peso = $2
        WHERE id_competencia = $3
        RETURNING *;
    `;

    try {
        const result = await pool.query(query, [nombre_competencia, parseFloat(peso), parseInt(id)]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Competencia no encontrada.' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error('Error al actualizar competencia:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- DELETE /api/competencias/:id (Eliminar una competencia) ---
app.delete('/api/competencias/:id', async (req, res) => {

    const { id } = req.params;

    const query = 'DELETE FROM Competencias WHERE id_competencia = $1 RETURNING *;';

    try {
        const result = await pool.query(query, [parseInt(id)]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Competencia no encontrada.' });
        }

        // ¡Devolvemos 200 OK!
        res.status(200).json({ message: `Competencia "${result.rows[0].nombre_competencia}" eliminada.` });

    } catch (err) {
        console.error('Error al eliminar competencia:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- POST /api/aspectos (Crear un nuevo aspecto/pregunta) ---
app.post('/api/aspectos', async (req, res) => {

    // Esperamos la descripción y el ID de la competencia a la que pertenece
    const { id_competencia, descripcion_aspecto } = req.body;

    if (!id_competencia || !descripcion_aspecto) {
        return res.status(400).json({ error: 'Se requiere "id_competencia" y "descripcion_aspecto".' });
    }

    const query = `
        INSERT INTO Aspectos (id_competencia, descripcion_aspecto)
        VALUES ($1, $2)
        RETURNING *;
    `;

    try {
        const result = await pool.query(query, [parseInt(id_competencia), descripcion_aspecto]);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        // Manejar error si el id_competencia no existe
        if (err.code === '23503') {
            return res.status(400).json({ error: 'La competencia con ese ID no existe.' });
        }
        console.error('Error al crear aspecto:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- PUT /api/aspectos/:id (Actualizar un aspecto) ---
app.put('/api/aspectos/:id', async (req, res) => {

    const { id } = req.params;
    const { id_competencia, descripcion_aspecto } = req.body;

    if (!id_competencia || !descripcion_aspecto) {
        return res.status(400).json({ error: 'Se requiere "id_competencia" y "descripcion_aspecto".' });
    }

    const query = `
        UPDATE Aspectos
        SET id_competencia = $1, descripcion_aspecto = $2
        WHERE id_aspecto = $3
        RETURNING *;
    `;

    try {
        const result = await pool.query(query, [parseInt(id_competencia), descripcion_aspecto, parseInt(id)]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Aspecto no encontrado.' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        // Manejar error si el id_competencia no existe
        if (err.code === '23503') {
            return res.status(400).json({ error: 'La competencia con ese ID no existe.' });
        }
        console.error('Error al actualizar aspecto:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- POST /api/asignaciones (Guardar las asignaciones - BULK) ---
// Recibe un array de asignaciones y usa el patrón DELETE/INSERT.
app.post('/api/asignaciones', async (req, res) => {

    // Esperamos: { id_periodo: 1, id_colaborador: 2, asignaciones: [...] }
    const { id_periodo, id_colaborador, asignaciones } = req.body;

    if (!id_periodo || !id_colaborador || !asignaciones) {
        return res.status(400).json({ error: 'Datos incompletos.' });
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1. (DELETE) Borramos las asignaciones ANTERIORES
        const deleteQuery = `
            DELETE FROM Evaluaciones_Asignadas
            WHERE id_periodo = $1 AND id_colaborador = $2;
        `;
        await client.query(deleteQuery, [id_periodo, id_colaborador]);

        // 2. (INSERT) Insertamos las nuevas asignaciones
        const insertQuery = `
            INSERT INTO Evaluaciones_Asignadas
            (id_periodo, id_evaluador, id_colaborador, tipo_relacion, estado)
        VALUES($1, $2, $3, $4, 'Pendiente');
        `;

        for (const asignacion of asignaciones) {
            const values = [
                id_periodo,
                asignacion.id_evaluador,
                id_colaborador,
                asignacion.tipo_relacion
            ];
            await client.query(insertQuery, values);
        }

        await client.query('COMMIT');
        res.status(201).json({ message: 'Asignaciones guardadas exitosamente.' });

    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Error al guardar asignaciones (ROLLBACK):', err);
        res.status(500).json({ error: 'Error interno del servidor.' });

    } finally {
        client.release();
    }
});

// --- DELETE /api/aspectos/:id (Eliminar un aspecto) ---
app.delete('/api/aspectos/:id', async (req, res) => {
    const { id } = req.params;

    const query = 'DELETE FROM Aspectos WHERE id_aspecto = $1 RETURNING *;';

    try {
        const result = await pool.query(query, [parseInt(id)]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Aspecto no encontrado.' });
        }

        res.status(200).json({ message: `Aspecto eliminado.` });

    } catch (err) {
        console.error('Error al eliminar aspecto:', err);
        // Manejar error si el aspecto está siendo usado
        if (err.code === '23503') {
            return res.status(400).json({ error: 'Este aspecto no se puede eliminar porque ya tiene resultados o planes de acción asociados.' });
        }
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// -----------------------------------------------------
// API ENDPOINTS - GESTIÓN DE PERÍODOS (ADMIN)
// -----------------------------------------------------

// --- GET /api/periodos (Obtener todos los períodos) ---
app.get('/api/periodos', async (req, res) => {
    const query = 'SELECT * FROM Periodos_Evaluacion ORDER BY fecha_apertura DESC;';
    try {
        const result = await pool.query(query);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error('Error al obtener períodos:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- POST /api/periodos (Crear un nuevo período) ---
app.post('/api/periodos', async (req, res) => {

    const { nombre_periodo, fecha_apertura, fecha_culminacion } = req.body;

    if (!nombre_periodo || !fecha_apertura || !fecha_culminacion) {
        return res.status(400).json({ error: 'Se requieren todos los campos.' });
    }

    // El estado por defecto es 'Activo' al crear
    const query = `
        INSERT INTO Periodos_Evaluacion(nombre_periodo, fecha_apertura, fecha_culminacion, estado)
        VALUES($1, $2, $3, 'Activo')
        RETURNING *;
        `;

    try {
        const result = await pool.query(query, [nombre_periodo, fecha_apertura, fecha_culminacion]);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error al crear período:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- PUT /api/periodos/:id (Actualizar un período) ---
// Útil para cambiar fechas o cerrar un período
app.put('/api/periodos/:id', async (req, res) => {

    const { id } = req.params;
    const { nombre_periodo, fecha_apertura, fecha_culminacion, estado } = req.body;

    if (!nombre_periodo || !fecha_apertura || !fecha_culminacion || !estado) {
        return res.status(400).json({ error: 'Se requieren todos los campos.' });
    }

    const query = `
        UPDATE Periodos_Evaluacion
        SET nombre_periodo = $1, fecha_apertura = $2, fecha_culminacion = $3, estado = $4
        WHERE id_periodo = $5
        RETURNING *;
    `;

    try {
        const result = await pool.query(query, [nombre_periodo, fecha_apertura, fecha_culminacion, estado, parseInt(id)]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Período no encontrado.' });
        }
        res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error('Error al actualizar período:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// -----------------------------------------------------
// API ENDPOINTS - GESTIÓN DE ASIGNACIONES (ADMIN)
// -----------------------------------------------------

// --- GET /api/asignaciones/:id_periodo/:id_colaborador ---
// Devuelve la lista de QUIÉN está asignado para evaluar a un colaborador.
app.get('/api/asignaciones/:id_periodo/:id_colaborador', async (req, res) => {
    const { id_periodo, id_colaborador } = req.params;

    const query = `
        SELECT
            eva.id_evaluador,
            u.nombre_completo AS nombre_evaluador,
            eva.tipo_relacion
        FROM
            Evaluaciones_Asignadas AS eva
        JOIN
            Usuarios AS u ON eva.id_evaluador = u.id_usuario
        WHERE
            eva.id_periodo = $1 AND eva.id_colaborador = $2;
    `;

    try {
        const result = await pool.query(query, [id_periodo, id_colaborador]);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error('Error al obtener asignaciones:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- GET /api/asignaciones (Obtener todas las asignaciones) ---
app.get('/api/asignaciones', async (req, res) => {
    const query = `
        SELECT
            eva.id_evaluacion_asignada,
            eva.id_periodo,
            eva.estado,
            p.estado as periodo_estado
        FROM
            Evaluaciones_Asignadas AS eva
        JOIN
            Periodos_Evaluacion AS p ON eva.id_periodo = p.id_periodo
    `;
    try {
        const result = await pool.query(query);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error('Error al obtener asignaciones:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- POST /api/asignaciones/individual (Crear asignación individual) ---
app.post('/api/asignaciones/individual', async (req, res) => {
    const { id_periodo, id_evaluador, id_colaborador, tipo_relacion } = req.body;
    const query = `
        INSERT INTO Evaluaciones_Asignadas (id_periodo, id_evaluador, id_colaborador, tipo_relacion, estado)
        VALUES ($1, $2, $3, $4, 'Pendiente')
        RETURNING *
    `;
    try {
        const result = await pool.query(query, [id_periodo, id_evaluador, id_colaborador, tipo_relacion]);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error al crear asignación:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// --- DELETE /api/asignaciones/:id (Eliminar asignación) ---
app.delete('/api/asignaciones/:id', async (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM Evaluaciones_Asignadas WHERE id_evaluacion_asignada = $1 RETURNING *';
    try {
        const result = await pool.query(query, [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Asignación no encontrada' });
        res.status(200).json({ message: 'Asignación eliminada' });
    } catch (err) {
        console.error('Error al eliminar asignación:', err);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});