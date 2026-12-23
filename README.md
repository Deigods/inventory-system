# Inventory System

Aplicación web de gestión de inventario desarrollada como proyecto práctico para aplicar conocimientos de desarrollo Full Stack, diseño de API REST, autenticación y pruebas automatizadas.

El sistema permite administrar productos, proveedores, categorías y movimientos de inventario mediante una interfaz web conectada a una API desarrollada con FastAPI.

## Características principales

- **Autenticación:** inicio y cierre de sesión mediante JWT.
- **Dashboard:** visualización de indicadores generales del inventario.
- **Productos:** creación, edición, consulta y desactivación de productos.
- **Categorías:** administración de categorías de productos.
- **Proveedores:** registro y administración de proveedores.
- **Entradas de inventario:** registro, modificación, confirmación y anulación de entradas.
- **Salidas de inventario:** registro, modificación, confirmación y anulación de salidas.
- **Ajustes de inventario:** registro de modificaciones manuales de stock.
- **Historial de movimientos:** consulta de entradas, salidas y ajustes por producto.
- **Historial de precios:** seguimiento de cambios en los precios de los productos.
- **Control de stock:** identificación de productos con stock bajo o agotado.

## Tecnologías utilizadas

| Área | Tecnologías |
|---|---|
| Backend | Python, FastAPI |
| ORM y base de datos | SQLAlchemy, SQLite |
| Validación de datos | Pydantic |
| Autenticación | JWT, PyJWT, pwdlib |
| Frontend | React, JavaScript |
| Navegación | React Router |
| Peticiones HTTP | Axios |
| Herramientas de testing | Playwright |
| Control de versiones | Git y GitHub |

## Arquitectura del proyecto

El proyecto está organizado en dos aplicaciones independientes:

```text
inventory-system/
│
├── backend/
│   ├── app/
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── security.py
│   ├── requirements.txt
│   └── .env.example
|
├── docs/
│   └── screenshots/
|
├── frontend/
│   ├── src/
│   ├── tests/
│   ├── package.json
│   ├── playwright.config.js
│   └── .env.example
│
├── .gitignore
└── README.md
```

### Permisos de acceso

El sistema utiliza actualmente un modelo de inventario compartido:

- Todos los usuarios autenticados pueden consultar los productos.
- Todos pueden registrar entradas, salidas y ajustes de inventario.
- Los movimientos quedan asociados al usuario que los registra.
- Actualmente no existen roles ni permisos diferenciados entre usuarios.

**Mejoras futuras:** Si el proyecto continúa desarrollándose, se contempla incorporar un sistema de roles y permisos para diferenciar los niveles de acceso y las responsabilidades de los usuarios, por ejemplo, administradores y operadores.

## Requisitos

Para ejecutar el proyecto localmente necesitas:

- Python 3.12.
- Node.js y npm.
- Git.

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/Deigods/inventory-system.git
cd inventory-system
```

### 2. Configurar el backend

Desde la raíz del proyecto:

```powershell
cd backend
```

Crear y activar un entorno virtual:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

Instalar las dependencias:

```powershell
python -m pip install -r requirements.txt
```

Crear el archivo `.env` a partir del ejemplo:

```powershell
Copy-Item .env.example .env
```

Configurar las variables de entorno:

```dotenv
SECRET_KEY=replace_with_a_long_random_secret
ALGORITHM=HS256
```

La clave secreta debe reemplazarse por una clave propia y segura.

Iniciar el servidor:

```powershell
$env:PYTHONPATH = "$PWD\app"
uvicorn app.main:app --reload
```

El backend estará disponible en:

`http://127.0.0.1:8000`

La documentación interactiva de la API estará disponible en:

`http://127.0.0.1:8000/docs`

### 3. Configurar el frontend

Abrir otra terminal y regresar a la raíz del proyecto:

```powershell
cd frontend
```

Instalar las dependencias:

```powershell
npm install
```

Crear el archivo `.env`:

```powershell
Copy-Item .env.example .env
```

Configurar la URL del backend:

```dotenv
VITE_API_URL=http://127.0.0.1:8000
```

Iniciar el servidor de desarrollo:

```powershell
npm run dev
```

El frontend estará disponible normalmente en:

`http://localhost:5173`

### 4. Ejecutar las pruebas

Desde la carpeta `frontend`:

```powershell
npx playwright install
npx playwright test
```

Para visualizar el reporte:

```powershell
npx playwright show-report
```

## Capturas de pantalla

### Inicio de sesión

![Inicio de sesión](docs/screenshots/login.png)

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Gestión de productos

![Listado de productos](docs/screenshots/products.png)

![Edición de productos](docs/screenshots/products_edit.png)

![Historial de precios](docs/screenshots/products_history.png)

### Movimientos de inventario

![Entradas](docs/screenshots/entries.png)

![Detalle de entrada](docs/screenshots/entries_detail.png)

![Salidas](docs/screenshots/exits.png)

![Historial de movimientos](docs/screenshots/history.png)


## Consideraciones

- El inventario es compartido entre los usuarios autenticados.
- Los registros de usuarios, productos y proveedores pueden desactivarse para conservar la información histórica.
- Las operaciones de entrada y salida modifican el stock cuando son confirmadas.
- La base de datos SQLite se utiliza para el entorno de desarrollo.
- Los archivos `.env` y la base de datos local no deben publicarse en el repositorio.

## Objetivo del proyecto

Este proyecto fue desarrollado como una experiencia de aprendizaje práctico para integrar tecnologías modernas de desarrollo web, aplicar conceptos de arquitectura cliente-servidor, gestionar operaciones de inventario y explorar la automatización de pruebas.

También permitió trabajar con autenticación, persistencia de datos, validación de información, manejo de errores y control de versiones mediante Git.

## Uso de herramientas de IA

Durante el desarrollo del proyecto se utilizaron herramientas de inteligencia artificial como apoyo en distintas etapas:

- **Revisión de código:** asistencia para identificar posibles errores, revisar implementaciones y resolver problemas técnicos.
- **Diseño visual:** apoyo en la adaptación y mejora de estilos CSS para los componentes e interfaces.
- **Aprendizaje:** explicación de conceptos y tecnologías utilizados durante el desarrollo.

La implementación, integración y validación de las funcionalidades se realizaron de forma práctica, utilizando estas herramientas como apoyo al proceso de aprendizaje y desarrollo.

## Autor

Desarrollado por [Diego González](https://github.com/Deigods).

GitHub: https://github.com/Deigods
