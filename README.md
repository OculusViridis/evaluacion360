# Evaluación 360 (Proyecto360)

Plataforma integral para la gestión de evaluaciones de desempeño 360 grados. Permite a las organizaciones administrar competencias, períodos de evaluación, asignaciones de evaluadores y generar reportes detallados y planes de acción.

## Características Principales

*   **Gestión de Usuarios y Roles:** Administrador, Jefe, Empleado, etc.
*   **Evaluaciones 360:** Autoevaluación, evaluaciones de jefes, pares y subalternos.
*   **Gestión de Competencias y Aspectos:** Configuración flexible de los criterios de evaluación.
*   **Reportes Detallados:** Generación de informes con gráficos de radar y promedios por competencia.
*   **Planes de Acción:** Seguimiento y mejora continua basada en los resultados.

## Tecnologías Utilizadas

### Backend
*   **Node.js** & **Express**
*   **PostgreSQL** (Base de datos)
*   **bcryptjs** (Seguridad/Hashing)
*   **cors** & **dotenv**

### Frontend
*   **React** (Vite)
*   **TypeScript**
*   **Tailwind CSS**
*   **Lucide React** (Iconos)
*   **React Router DOM**

## Requisitos Previos

*   Node.js (v18 o superior recomendado)
*   PostgreSQL
*   Git

## Instalación

1.  **Clonar el repositorio:**

    ```bash
    git clone https://github.com/OculusViridis/evaluacion360.git
    cd evaluacion360
    ```

2.  **Configurar Backend:**

    *   Ir a la carpeta raíz.
    *   Instalar dependencias:
        ```bash
        npm install
        ```
    *   Crear un archivo `.env` en la raíz con las credenciales de la base de datos y el puerto (ejemplo):
        ```env
        DB_HOST=localhost
        DB_PORT=5432
        DB_USER=tu_usuario
        DB_PASSWORD=tu_password
        DB_DATABASE=evaluacion_360_db
        PORT=3002
        ```
    *   Asegúrate de tener la base de datos PostgreSQL creada y el esquema importado.

3.  **Configurar Frontend:**

    *   Ir a la carpeta `frontend`:
        ```bash
        cd frontend
        ```
    *   Instalar dependencias:
        ```bash
        npm install
        ```

## Ejecución

Para iniciar el proyecto, necesitas correr tanto el backend como el frontend (en terminales separadas).

### Backend

Desde la raíz del proyecto:

```bash
npm run dev
```

El servidor iniciará en el puerto configurado (por defecto 3002).

### Frontend

Desde la carpeta `frontend`:

```bash
cd frontend
npm run dev
```

La aplicación estará disponible generalmente en `http://localhost:5173`.

## Estructura del Proyecto

*   `/` - Backend (Node.js/Express)
*   `/frontend` - Frontend (React/Vite)
