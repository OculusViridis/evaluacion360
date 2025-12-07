# Documento Técnico: Plataforma de Evaluación de Desempeño 360°

## 1. Definición del Problema y Solución

### El Problema
En el entorno corporativo actual de Guatemala, las evaluaciones de desempeño tradicionales sufren de tres problemas críticos: subjetividad (dependen únicamente del juicio del jefe inmediato), ineficiencia operativa (procesos manuales en Excel o papel) y falta de trazabilidad (dificultad para comparar el crecimiento histórico de un colaborador). Esto resulta en planes de capacitación desconectados de las necesidades reales del personal y decisiones de promoción basadas en datos incompletos.

### La Solución
Una aplicación web integral de **Evaluación de Desempeño 360 Grados** que digitaliza y automatiza todo el flujo de retroalimentación organizacional. La plataforma permite:
1.  **Gestión de Ciclos:** El administrador configura períodos temporales y asigna múltiples evaluadores a un colaborador (Jefes, Pares, Subalternos y Autoevaluación).
2.  **Evaluación Multidireccional:** Los colaboradores responden cuestionarios estandarizados basados en competencias y comportamientos observables.
3.  **Inteligencia de Datos:** El sistema procesa las respuestas para generar reportes gráficos (Radar Charts) que visualizan las brechas de desempeño y facilitan la creación de Planes de Acción y seguimiento.

### Justificación
Esta propuesta aporta valor al transformar un proceso administrativo en una herramienta estratégica de talento humano. Al utilizar una arquitectura escalable, la empresa garantiza la integridad de los datos sensibles de RR.HH. y reduce el tiempo operativo del departamento en un 60%, permitiendo a los gestores enfocarse en el desarrollo del talento humano en lugar de la tabulación manual de datos.

---

## 2. Propuesta Técnica (Arquitectura)

### Frontend
* **Tecnología:** **React**.
* **Justificación:** Se eligió React frente a otras opciones como Angular o Vue debido a su arquitectura basada en componentes, lo cual es crítico para reutilizar elementos de la interfaz repetitivos en este sistema, como las escalas de calificación (Likert), las tarjetas de usuario y los modales de gestión. Además, su ecosistema permite una integración fluida con librerías de visualización de datos (ej. Chart.js) necesarias para los reportes de radar interactivos.

### Backend & Publicación
* **Lenguaje/Framework:** **Node.js** con **Express.js**.
* **Plataforma de Publicación:** Despliegue en **Render** o **Railway** (PaaS). Estas plataformas permiten gestionar tanto el servicio web como la base de datos en un mismo ecosistema, facilitando la implementación continua (CI/CD) desde el repositorio de GitHub.

### Persistencia de Datos
* **Tecnología:** **SQL (PostgreSQL)**.
* **Justificación:** La naturaleza de los datos de RR.HH. es altamente estructurada y relacional. Se requiere integridad referencial estricta (ACID compliance) para asegurar que ninguna respuesta de evaluación quede "huérfana" sin un evaluador o un período asignado. PostgreSQL maneja eficientemente las relaciones complejas requeridas para los reportes 360 (joins múltiples entre usuarios, jerarquías, competencias y resultados).

**Esquema de Base de Datos (Entidades Principales):**
* `Usuarios`: Almacena credenciales, roles (Admin/Jefe/Colaborador) y la jerarquía (Jefe Inmediato).
* `Competencias` y `Aspectos`: Define el modelo de preguntas y pesos porcentuales.
* `Periodos_Evaluacion`: Controla la vigencia de los ciclos de evaluación.
* `Evaluaciones_Asignadas`: Tabla pivote que define quién evalúa a quién y bajo qué rol (Par, Jefe, etc.).
* `Resultados_Evaluacion`: Almacena los puntajes numéricos por pregunta.
* `Planes_Accion`: Registra los compromisos de mejora post-evaluación.

---

## 3. Diseño de Interfaz de Programación (API)

A continuación, se documentan 3 endpoints principales que definen el contrato de comunicación, siguiendo estándares RESTful.

### Endpoint 1: Obtener Tareas Pendientes
* **Método:** `GET`
* **Ruta:** `/api/evaluaciones-asignadas/mis-tareas/{id_usuario}`
* **Descripción:** Recupera el listado de evaluaciones que el usuario logueado tiene pendientes de realizar en el período activo, indicando a quién debe evaluar y bajo qué rol.

**Respuesta Exitosa (200 OK):**
```json
[
  {
    "id_evaluacion_asignada": 105,
    "nombre_colaborador_a_evaluar": "Maria Rodriguez",
    "tipo_relacion": "Par",
    "estado": "Pendiente",
    "periodo_estado": "Activo"
  },
  {
    "id_evaluacion_asignada": 106,
    "nombre_colaborador_a_evaluar": "Juan Perez",
    "tipo_relacion": "Jefe",
    "estado": "Finalizado",
    "periodo_estado": "Activo"
  }
]
```

### Endpoint 2: Guardar Resultados de Evaluación
* **Método:** `POST`
* **Ruta:** `/api/resultados`
* **Descripción:** Recibe el array de respuestas del formulario y las almacena transaccionalmente en la base de datos, actualizando automáticamente el estado de la tarea a "Finalizado".

**Cuerpo de la Petición (Body):**
```json
{
  "id_evaluacion_asignada": 105,
  "respuestas": [
    {
      "id_aspecto": 12,
      "puntaje": 5
    },
    {
      "id_aspecto": 13,
      "puntaje": 4
    },
    {
      "id_aspecto": 14,
      "puntaje": 3
    }
  ]
}
```

**Respuesta Exitosa (201 Created):**
```json
{
  "message": "Evaluación guardada exitosamente"
}
```

### Endpoint 3: Generar Reporte de Resultados
* **Método:** `GET`
* **Ruta:** `/api/reporte/{id_colaborador}/{id_periodo}`
* **Descripción:** Endpoint de análisis que agrega y calcula los promedios ponderados por competencia y tipo de relación para generar el reporte final del colaborador.

**Respuesta Exitosa (200 OK):**
```json
{
  "resultado_global": 85.50,
  "graficos_radar": {
    "Jefe": [
        { "competencia": "Liderazgo", "promedio": 4.5 },
        { "competencia": "Innovación", "promedio": 3.8 }
    ],
    "Autoevaluacion": [
        { "competencia": "Liderazgo", "promedio": 4.0 },
        { "competencia": "Innovación", "promedio": 4.2 }
    ]
  },
  "detalles_competencia": []
}
```

---

## 4. Planificación y Costos

### Estimación de Esfuerzo (Cronograma)
El proyecto se ha dimensionado para un ciclo de desarrollo profesional de aproximadamente **6 semanas** (240 horas), considerando fases de análisis, desarrollo robusto, pruebas y documentación técnica detallada. Se ha incluido un margen de seguridad (buffer) del 20% por incertidumbre técnica.

| Fase | Tareas Principales | Horas Estimadas |
| :--- | :--- | :--- |
| **1. Análisis y Diseño** | Definición de requerimientos, modelado ERD avanzado en PostgreSQL, prototipado UI/UX (Figma). | 40 horas |
| **2. Backend (API)** | Configuración Node/Express, Auth (JWT/Bcrypt), lógica de asignación masiva, algoritmos de cálculo de reportes, seguridad. | 80 horas |
| **3. Frontend (Cliente)** | Desarrollo de componentes React, integración de formularios dinámicos, dashboard interactivo, integración de Chart.js. | 80 horas |
| **4. QA y Despliegue** | Pruebas unitarias, pruebas de integración, configuración de servidor producción (Render), documentación final. | 40 horas |
| **Total** | | **240 Horas** |

### Presupuesto

Se utiliza una tarifa de mercado competitiva para **Arquitectura y Desarrollo de Software Senior en Guatemala**, justificada por la complejidad de la lógica de negocio (cálculos estadísticos y manejo de jerarquías).

* **Rol:** Ingeniero de Software Full Stack / Arquitecto.
* **Costo por Hora:** **$40.00 USD**.
* **Cálculo Total:** 240 Horas × $40.00/hr

**Costo Total del Proyecto: $9,600.00 USD**
